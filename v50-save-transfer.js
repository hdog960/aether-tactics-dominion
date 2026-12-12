// Dominion v5.0 — save guard, export and import (roadmap 1.3, 8.7).
//
// 1. Boot guard: runs BEFORE the engine. If any player save key holds data that
//    no longer parses, its raw text is copied to a recovery list before the
//    engine can replace it with a fresh profile. Nothing is ever deleted.
// 2. Export: a portable "DOMINION5" transfer code (checksummed, versioned) of
//    the ordinary game saves. Paid entitlements are NEVER part of it.
// 3. Import: validates the code, keeps a recovery copy of the current saves,
//    strips anything that could look like paid ownership, then writes.
(function(){
'use strict';
const PLAYER_KEYS=['aether-dominion-profile-v21','aether-dominion-v04','aether-dominion-deck-v20','aether-dominion-loadouts-v452'];
// v5 keys that hold ordinary, earnable progress (no money involved).
const V50_KEYS=['aether-dominion-cosmetics-v50','aether-dominion-chronicle-v50','aether-dominion-onboarding-v50'];
// Never exported, never imported, never written by this module.
const PROTECTED_KEYS=['aether-dominion-entitlements-v50','aether-dominion-ads-v50','aether-dominion-trusted-time-v50'];
const RECOVERY_KEY='aether-dominion-recovery-v50';
const PREFIX='DOMINION5:';
const FORMAT='dominion-save-transfer';
const MAX_CODE=600000;     // characters; a full late-game save is ~40 KB
const MAX_RECOVERIES=8;

function store(){try{return window.localStorage}catch(e){return null}}
function get(k){const s=store();try{return s?s.getItem(k):null}catch(e){return null}}
function put(k,v){const s=store();if(!s)throw Error('Storage is unavailable');s.setItem(k,v)}
function parses(raw){if(raw==null)return true;try{JSON.parse(raw);return true}catch(e){return false}}

// FNV-1a 32-bit over UTF-16 code units: detects typing and copy errors.
// Not a security boundary: a transfer code can only carry free progress.
function checksum(text){let h=0x811c9dc5;for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}return h.toString(16).padStart(8,'0')}
function b64encode(text){const bytes=new TextEncoder().encode(text);let bin='';for(let i=0;i<bytes.length;i+=0x8000)bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+0x8000));return btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function b64decode(code){const b=code.replace(/-/g,'+').replace(/_/g,'/');const bin=atob(b+'='.repeat((4-b.length%4)%4));const bytes=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);return new TextDecoder('utf-8',{fatal:true}).decode(bytes)}

function recoveries(){try{const r=JSON.parse(get(RECOVERY_KEY));return Array.isArray(r)?r:[]}catch(e){return[]}}
function addRecovery(entry){
 const list=recoveries();list.unshift({...entry,at:new Date().toISOString()});
 // Keep the newest entries; never drop an unreadable-save copy in favour of a routine backup.
 const keep=list.filter(e=>e.reason==='unreadable').concat(list.filter(e=>e.reason!=='unreadable')).slice(0,Math.max(MAX_RECOVERIES,list.filter(e=>e.reason==='unreadable').length));
 try{put(RECOVERY_KEY,JSON.stringify(keep))}catch(e){/* storage full: the original key is still untouched */}
 return keep.length;
}

// ---- 1. boot guard -------------------------------------------------------
function guard(){
 const found=[];
 for(const k of PLAYER_KEYS.concat(V50_KEYS)){
  const raw=get(k);
  if(raw!=null&&!parses(raw)){found.push(k);addRecovery({reason:'unreadable',key:k,raw})}
 }
 // The engine treats a profile with an unknown version as missing; keep a copy first.
 try{const p=JSON.parse(get(PLAYER_KEYS[0]));if(p&&typeof p==='object'&&p.version!==1&&!found.includes(PLAYER_KEYS[0])){found.push(PLAYER_KEYS[0]);addRecovery({reason:'unreadable',key:PLAYER_KEYS[0],raw:get(PLAYER_KEYS[0])})}}catch(e){}
 return found;
}

// ---- 2. export -----------------------------------------------------------
function snapshot(){const data={};for(const k of PLAYER_KEYS.concat(V50_KEYS)){const raw=get(k);if(raw!=null)data[k]=raw}return data}
function exportCode(meta){
 const payload={format:FORMAT,version:1,created:new Date().toISOString(),game:'5.0',meta:meta||{},data:snapshot()};
 const body=b64encode(JSON.stringify(payload));
 return PREFIX+body+'.'+checksum(body);
}

// ---- 3. import -----------------------------------------------------------
const finite=(n,lo,hi)=>Number.isFinite(n)&&n>=lo&&n<=hi;
function validateProfile(raw){
 let p;try{p=JSON.parse(raw)}catch(e){return'Profile is unreadable'}
 if(!p||typeof p!=='object'||Array.isArray(p))return'Profile is not an object';
 if(p.version!==1)return'Profile version '+p.version+' is not supported';
 if(!finite(p.level,1,999)||!finite(p.xp,0,1e9)||!finite(p.gold,0,1e9))return'Profile level, XP or gold is out of range';
 for(const f of['copies','levels','claimed'])if(p[f]!=null&&(typeof p[f]!=='object'||Array.isArray(p[f])))return'Profile field '+f+' is malformed';
 for(const v of Object.values(p.levels||{}))if(!finite(v,1,8))return'A card level is out of range';
 for(const v of Object.values(p.copies||{}))if(!finite(v,0,1e6))return'A card copy count is out of range';
 return null;
}
// Remove anything paid from imported v5 progress. Cosmetics and Chronicle
// modules may register stricter sanitisers; these defaults are always applied.
const sanitisers={
 'aether-dominion-cosmetics-v50'(o){
  if(!o||typeof o!=='object')return{};
  const out={version:1,earned:{},equipped:{}};
  const catalogue=window.DominionCosmetics&&window.DominionCosmetics.catalogue;
  for(const [id,v] of Object.entries(o.earned||{})){
   if(v!==true)continue;
   const item=catalogue&&catalogue[id];
   // Only items that can be earned for free survive an import.
   if(item&&item.free)out.earned[id]=true;
   else if(!catalogue&&/^free\./.test(id))out.earned[id]=true;
  }
  for(const [slot,id] of Object.entries(o.equipped||{}))if(typeof id==='string'&&id.length<80)out.equipped[slot]=id;
  return out;
 },
 'aether-dominion-chronicle-v50'(o){
  if(!o||typeof o!=='object')return{};
  const c={...o};delete c.premium;delete c.purchases;delete c.entitlements;
  return c;
 },
 'aether-dominion-onboarding-v50'(o){return o&&typeof o==='object'?{version:1,done:!!o.done,steps:typeof o.steps==='object'&&o.steps?o.steps:{}}:{}}
};

function parseCode(code){
 if(typeof code!=='string')return{error:'Paste a transfer code.'};
 code=code.trim().replace(/\s+/g,'');
 if(code.length>MAX_CODE)return{error:'That code is too long to be a Dominion save.'};
 if(!code.startsWith(PREFIX))return{error:'This is not a Dominion v5 transfer code.'};
 const rest=code.slice(PREFIX.length),dot=rest.lastIndexOf('.');
 if(dot<1)return{error:'The code is incomplete.'};
 const body=rest.slice(0,dot),sum=rest.slice(dot+1);
 if(checksum(body)!==sum)return{error:'The code is damaged or incomplete (checksum mismatch). Copy it again.'};
 let payload;try{payload=JSON.parse(b64decode(body))}catch(e){return{error:'The code could not be decoded.'}}
 if(!payload||payload.format!==FORMAT)return{error:'Unknown save format.'};
 if(payload.version!==1)return{error:'This code comes from a newer version of Dominion. Update the game first.'};
 if(!payload.data||typeof payload.data!=='object')return{error:'The code holds no save data.'};
 const data={},dropped=[];
 for(const [k,raw] of Object.entries(payload.data)){
  if(PROTECTED_KEYS.includes(k)||!PLAYER_KEYS.concat(V50_KEYS).includes(k)){dropped.push(k);continue}
  if(typeof raw!=='string'||!parses(raw))return{error:'Part of the save ('+k+') is unreadable.'};
  data[k]=raw;
 }
 if(data[PLAYER_KEYS[0]]){const bad=validateProfile(data[PLAYER_KEYS[0]]);if(bad)return{error:bad}}
 for(const [k,fn] of Object.entries(sanitisers))if(data[k])data[k]=JSON.stringify(fn(JSON.parse(data[k])));
 let summary=null;try{const p=JSON.parse(data[PLAYER_KEYS[0]]||'null');if(p)summary={level:p.level,gold:p.gold,wins:p.wins||0,missions:(p.campaign&&p.campaign.completed||[]).length}}catch(e){}
 return{ok:true,created:payload.created,data,dropped,summary};
}

function importCode(code){
 const parsed=parseCode(code);if(!parsed.ok)return parsed;
 // Keep the current saves recoverable before replacing anything.
 addRecovery({reason:'before-import',data:snapshot()});
 const written=[];
 try{for(const [k,raw] of Object.entries(parsed.data)){put(k,raw);written.push(k)}}
 catch(e){
  // Roll back the keys already written from the recovery copy.
  const back=recoveries().find(r=>r.reason==='before-import');
  if(back)for(const k of written){try{back.data[k]!=null?put(k,back.data[k]):store().removeItem(k)}catch(_){}}
  return{error:'Storage is full or unavailable; nothing was changed.'};
 }
 return{ok:true,written,summary:parsed.summary};
}

function restoreRecovery(index){
 const r=recoveries()[index];if(!r)return{error:'No such recovery copy.'};
 if(r.reason==='unreadable')return{error:'This copy is the original unreadable data; it is kept for support and cannot be loaded.',raw:r.raw};
 addRecovery({reason:'before-restore',data:snapshot()});
 for(const [k,raw] of Object.entries(r.data||{}))if(PLAYER_KEYS.concat(V50_KEYS).includes(k))put(k,raw);
 return{ok:true};
}

const api={PLAYER_KEYS,V50_KEYS,PROTECTED_KEYS,RECOVERY_KEY,PREFIX,guard,exportCode,parseCode,importCode,recoveries,restoreRecovery,checksum,sanitisers,
 registerSanitiser(key,fn){if(V50_KEYS.includes(key))sanitisers[key]=fn}};
window.DominionSave=api;
api.bootReport=guard();
})();
