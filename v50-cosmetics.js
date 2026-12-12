// Dominion v5.0 — cosmetic ownership, equipping and presentation (roadmap Phase III).
//
// Appearance only. Nothing here reads or writes battle rules, unit stats, tiles,
// decks or match state, and nothing is sent to the duel opponent: an equipped
// cosmetic is visible on the local device only.
//
// Ownership sources:
//   free    — earnable; unlocked from real progress (level, regions, trials, gauntlet, season free track)
//   pass    — premium Chronicle track: requires the verified season pass AND the tier reached
//   product / founder — verified StoreKit entitlement (native app only; never from local storage)
(function(){
'use strict';
const DATA=window.DOMINION_COSMETICS_DATA;
if(!DATA){console.warn('Dominion cosmetics data missing');return}
const KEY='aether-dominion-cosmetics-v50';
const items={};for(const it of DATA.items)items[it.id]=it;
const byCat=c=>DATA.items.filter(i=>i.cat===c);
const SLOTS=['cardback','portrait','frame','battlefield','title','banner','emblem','effect.summon','effect.spell','effect.defeat','effect.victory'];
const DEFAULTS={cardback:'cb.aether',portrait:'pt.ag.aether',frame:'fr.plain',title:'ti.default',banner:'bn.default',emblem:'em.default'};
const listeners=new Set();
function emit(){for(const f of listeners){try{f()}catch(e){}}}

function load(){
 let s=null;try{s=JSON.parse(localStorage.getItem(KEY))}catch(e){}
 if(!s||typeof s!=='object')s={};
 return{version:1,earned:s.earned&&typeof s.earned==='object'?s.earned:{},equipped:s.equipped&&typeof s.equipped==='object'?s.equipped:{},
  cardart:s.cardart&&typeof s.cardart==='object'?s.cardart:{},seen:s.seen&&typeof s.seen==='object'?s.seen:{},lustre:Number.isFinite(s.lustre)?Math.max(0,s.lustre):0};
}
let state=load();
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}}

// ---- progress readers (read-only views of the existing engine) -------------
function progress(){
 const G=window.AetherGame;const out={level:1,regions:{},trials:0,gauntletClears:0};
 try{const p=G.profile();out.level=p.level||1;out.gauntletClears=(p.gauntlet&&p.gauntlet.clears)||0}catch(e){}
 try{const c=G.campaign();out.trials=c.trialsDone||0;
  const done=new Set(c.completed||[]),reg={};
  for(const m of c.missions||[]){if(!m.region||m.region==='crown')continue;(reg[m.region]||(reg[m.region]=[])).push(m.id)}
  for(const [r,ids] of Object.entries(reg))out.regions[r]=ids.length>0&&ids.every(id=>done.has(id));
 }catch(e){}
 return out;
}
function freeUnlocked(it,p){
 const u=it.unlock||{};
 if(u.default)return true;
 if(u.level)return p.level>=u.level;
 if(u.region)return!!p.regions[u.region];
 if(u.trials)return p.trials>=u.trials;
 if(u.gauntletClears)return p.gauntletClears>=u.gauntletClears;
 if(u.seasonFree)return!!state.earned[it.id];   // granted by the Chronicle free track
 return false;
}
function unlockText(it){
 const u=it.unlock||{};
 if(u.default)return'Owned by every commander';
 if(u.level)return'Reach commander level '+u.level;
 if(u.region)return'Complete every '+u.region[0].toUpperCase()+u.region.slice(1)+' story mission';
 if(u.trials)return'Win all three Crown Trials';
 if(u.gauntletClears)return'Clear the Rift Gauntlet once';
 if(u.seasonFree){const s=DATA.seasons.find(x=>x.theme===u.seasonFree);return'Free reward: '+(s?s.name:'Chronicle season')}
 if(it.pass){const s=DATA.seasons.find(x=>x.theme===it.pass);return'Premium Chronicle: '+(s?s.name:it.pass)}
 if(it.founder)return"Founder's Collection";
 return'Marketplace';
}

// ---- ownership -----------------------------------------------------------
function store(){return window.DominionStore||null}
function chronicle(){return window.DominionChronicle||null}
function owns(id){
 const it=items[id];if(!it)return false;
 if(it.free)return freeUnlocked(it,progress());
 const S=store();
 if(it.pass){
  if(!S||!S.entitled(DATA.prefix+'pass.'+it.pass))return false;
  const C=chronicle();return!!(C&&C.premiumReached(it.id));
 }
 if(it.founder)return!!(S&&(S.entitled(DATA.prefix+'founders')||S.grantedBy(id)));
 if(it.product)return!!(S&&S.grantedBy(id));
 return false;
}
function ownedList(cat){return byCat(cat).filter(i=>owns(i.id))}

// ---- equipping -----------------------------------------------------------
function slotOf(it){return it.cat==='effect'?'effect.'+it.slot:it.cat}
function equipped(slot){
 const id=state.equipped[slot];
 if(id&&items[id]&&owns(id))return id;      // a refunded or revoked item silently falls back
 return DEFAULTS[slot]||null;
}
function equip(id){
 const it=items[id];if(!it)return{error:'Unknown item'};
 if(!owns(id))return{error:'Not owned'};
 if(it.cat==='cardart'){state.cardart[it.card]=id;save();refreshArt();emit();return{ok:true}}
 state.equipped[slotOf(it)]=id;save();
 if(it.cat==='battlefield')loadBattlefield();
 emit();return{ok:true};
}
function unequip(slotOrCard){
 if(state.cardart[slotOrCard]){delete state.cardart[slotOrCard];save();refreshArt();emit();return{ok:true}}
 delete state.equipped[slotOrCard];save();if(slotOrCard==='battlefield')loadBattlefield();emit();return{ok:true};
}
function equippedArt(card){const id=state.cardart[card];return id&&items[id]&&owns(id)?id:null}

// ---- presentation hooks ------------------------------------------------------
// Alternate card appearances: wrap the existing art chain; unknown keys pass through.
const artFailures=new Set();
function hookArt(){
 const A=window.AetherArt;if(!A||A.__v50)return;
 const prevGet=A.get,prevCard=A.card;
 const alt=k=>{const id=equippedArt(k);if(!id||artFailures.has(id))return null;return items[id].img};
 A.get=function(k){return alt(k)||prevGet.apply(this,arguments)};
 if(prevCard)A.card=function(k){return alt(k)||prevCard.apply(this,arguments)};
 A.__v50=true;
 // Missing-asset recovery: probe each equipped alternate once; failures fall back to the original.
 for(const id of Object.values(state.cardart)){const it=items[id];if(!it)continue;const im=new Image();im.onerror=()=>{artFailures.add(id);refreshArt();diag('art-missing',id)};im.src=it.img}
}
function refreshArt(){try{window.dispatchEvent(new Event('aether-card-art-ready'))}catch(e){}}

let bfImage=null,bfId=null,gdImage=null;
function loadBattlefield(){
 const id=equipped('battlefield');
 if(id===bfId)return;bfId=id;bfImage=null;gdImage=null;
 if(!id)return;
 if(items[id].ground){const g=new Image();g.decoding='async';g.onload=()=>{if(bfId===id){gdImage=g;emit()}};g.onerror=()=>diag('ground-missing',id);g.src=items[id].ground}
 const im=new Image();im.decoding='async';
 im.onload=()=>{if(bfId===id){bfImage=im;emit()}};
 im.onerror=()=>{diag('battlefield-missing',id);if(bfId===id){bfImage=null}};
 im.src=items[id].img;
}
function battlefieldImage(){return bfImage&&bfImage.complete&&bfImage.naturalWidth?bfImage:null}
function groundImage(){return gdImage&&gdImage.complete&&gdImage.naturalWidth?gdImage:null}
function battlefieldKey(){return(bfId||'')+(battlefieldImage()?':1':':0')+(groundImage()?'g':'')}

// ---- combat effects (short, input-transparent, never during reduced motion) ----
let fxCanvas=null,fxCtx=null,parts=[],raf=0;const sprites={};
function reduced(){try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}}
function ensureCanvas(){
 if(fxCanvas&&document.body.contains(fxCanvas))return true;
 fxCanvas=document.createElement('canvas');fxCanvas.className='v50-fx-layer';fxCanvas.setAttribute('aria-hidden','true');
 document.body.appendChild(fxCanvas);fxCtx=fxCanvas.getContext('2d');return!!fxCtx;
}
function sprite(it){
 if(!it||!it.sprite)return null;
 if(!sprites[it.id]){const im=new Image();im.src=it.sprite;sprites[it.id]=im}
 const im=sprites[it.id];return im.complete&&im.naturalWidth?im:null;
}
function burst(slot,x,y){
 const id=equipped('effect.'+slot);if(!id||reduced())return false;
 const it=items[id];if(!ensureCanvas())return false;
 const dpr=Math.min(2,window.devicePixelRatio||1);
 if(fxCanvas.width!==Math.round(innerWidth*dpr)){fxCanvas.width=Math.round(innerWidth*dpr);fxCanvas.height=Math.round(innerHeight*dpr)}
 const n=slot==='victory'?40:22,cols=it.fx.colors,now=performance.now();
 for(let i=0;i<n&&parts.length<80;i++){
  const a=Math.random()*Math.PI*2,sp=(slot==='victory'?180:90)*(.4+Math.random());
  parts.push({it,x:x*dpr,y:y*dpr,vx:Math.cos(a)*sp*dpr,vy:(Math.sin(a)*sp-(slot==='summon'||slot==='victory'?90:20))*dpr,
   born:now+Math.random()*120,life:(slot==='victory'?1300:780)+Math.random()*240,size:(10+Math.random()*16)*dpr,col:cols[i%cols.length],rot:Math.random()*6});
 }
 if(!raf)raf=requestAnimationFrame(tick);return true;
}
function tick(now){
 raf=0;if(!fxCtx)return;const c=fxCtx;c.clearRect(0,0,fxCanvas.width,fxCanvas.height);
 parts=parts.filter(p=>now-p.born<p.life);
 c.globalCompositeOperation='lighter';
 for(const p of parts){
  const t=Math.max(0,(now-p.born)/1000);if(now<p.born)continue;
  const k=1-(now-p.born)/p.life,x=p.x+p.vx*t,y=p.y+p.vy*t+60*t*t;
  c.globalAlpha=Math.max(0,k)*.9;
  const im=sprite(p.it);
  if(im){c.save();c.translate(x,y);c.rotate(p.rot+t*2);c.drawImage(im,-p.size/2,-p.size/2,p.size,p.size);c.restore()}
  else{c.fillStyle=p.col;c.beginPath();c.arc(x,y,p.size*.18,0,7);c.fill()}
 }
 c.globalAlpha=1;c.globalCompositeOperation='source-over';
 if(parts.length)raf=requestAnimationFrame(tick);else c.clearRect(0,0,fxCanvas.width,fxCanvas.height);
}
// Watch the scene's state feed for the local player's summons, spells and defeats.
function hookScene(){
 const SC=window.AetherScene;if(!SC||SC.__v50)return;
 const prevSync=SC.sync;let seen=null,fxSeen=0,overSeen=false;
 SC.sync=function(s,my){
  const r=prevSync.apply(this,arguments);
  try{
   const ids=new Set((s.units||[]).map(u=>u.id));
   if(seen&&s.phase!=='over'){
    for(const u of s.units||[])if(!seen.has(u.id)&&u.team===my&&!u.core)at(u.x,u.y,my,'summon');
    for(const e of (s.fxEvents||[]).filter(e=>e.id>fxSeen)){
     if(e.type==='spell'&&e.from&&e.from.team===my&&e.to)at(e.to.x,e.to.y,my,'spell');
     if(e.lethal&&e.to&&e.to.team!==my&&!e.to.core)at(e.to.x,e.to.y,my,'defeat');
    }
   }
   if(s.phase==='over'&&!overSeen&&seen){overSeen=true;if(s.winner===my)setTimeout(()=>burst('victory',innerWidth/2,innerHeight*.42),350)}
   if(s.phase!=='over')overSeen=false;
   seen=ids;fxSeen=s.fxSeq||0;
  }catch(e){}
  return r;
 };
 SC.__v50=true;
}
function at(x,y,my,slot){
 const SC=window.AetherScene;if(!SC||!SC.tileScreen)return;
 const dx=my===0?x:6-x,dy=my===0?y:7-y;const p=SC.tileScreen(dx,dy);if(p)burst(slot,p.x,p.y);
}

// ---- diagnostics (no personal data) ------------------------------------------
function diag(kind,detail){try{window.DominionDiag&&window.DominionDiag.record('cosmetic',kind,detail)}catch(e){}}

// ---- free track grants (called by the Chronicle) -------------------------------
function grantFree(id){
 const it=items[id];if(!it||!it.free)return false;
 if(state.earned[id])return false;state.earned[id]=true;save();emit();return true;
}
function addLustre(n){if(!(n>0))return;state.lustre=Math.min(1000,state.lustre+Math.floor(n));save();emit()}
function markSeen(id){if(items[id]&&!state.seen[id]){state.seen[id]=1;save()}}

window.DominionCosmetics={
 data:DATA,catalogue:items,SLOTS,DEFAULTS,items:byCat,owns,ownedList,equip,unequip,equipped,equippedArt,unlockText,
 battlefieldImage,groundImage,battlefieldKey,burst,grantFree,addLustre,markSeen,
 lustre:()=>state.lustre,lustreLevel:()=>Math.min(10,Math.floor(state.lustre/100)),
 isNew:id=>!state.seen[id]&&owns(id)&&!(items[id].unlock&&items[id].unlock.default),
 onChange(f){listeners.add(f);return()=>listeners.delete(f)},
 reload(){state=load();loadBattlefield();refreshArt();emit()},
 // QA: confirm that appearance never feeds rules.
 _state:()=>JSON.parse(JSON.stringify(state))
};
// Only items that can be earned for free survive a save import.
if(window.DominionSave)window.DominionSave.registerSanitiser(KEY,o=>{
 const out={version:1,earned:{},equipped:{},cardart:{},seen:{},lustre:Math.max(0,Math.min(1000,Number(o&&o.lustre)||0))};
 for(const [id,v] of Object.entries((o&&o.earned)||{}))if(v===true&&items[id]&&items[id].free)out.earned[id]=true;
 for(const [s,id] of Object.entries((o&&o.equipped)||{}))if(SLOTS.includes(s)&&items[id])out.equipped[s]=id;
 for(const [c,id] of Object.entries((o&&o.cardart)||{}))if(items[id]&&items[id].card===c)out.cardart[c]=id;
 return out;
});
function boot(){hookArt();hookScene();loadBattlefield();applyBodyTheme()}
function applyBodyTheme(){try{document.documentElement.dataset.v50Cardback=equipped('cardback')||''}catch(e){}}
listeners.add(applyBodyTheme);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.addEventListener('load',boot);
})();
