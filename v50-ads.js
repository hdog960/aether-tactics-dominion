// Dominion v5.0 — optional rewarded advertisements (roadmap Phase V).
//
// Rules enforced here:
//  * every ad is started by the player pressing a clearly labelled button;
//  * never during a battle, never in a private duel, never between ordinary screens,
//    no banners, no interstitials, nothing required for gameplay;
//  * at most 5 completed ads per player per UTC day (trusted Chronicle clock);
//  * a reward is paid only after the ad SDK reports the reward was earned, exactly
//    once per ad (idempotent grant id), and never for a skipped or failed ad;
//  * the web/PWA build has no ads and never simulates one.
// Native bridge: Capacitor plugin `DominionAds` (ios/App/App/DominionAdsPlugin.swift,
// Google Mobile Ads rewarded format, non-personalized requests, no tracking prompt).
(function(){
'use strict';
const KEY='aether-dominion-ads-v50',DAILY_CAP=5;
let state;
const REWARDS={
 daily:{label:'Daily bonus',text:'+50 gold',grant:{gold:50},once:true},
 victory:{label:'Victory bonus',text:'+50% of this battle\'s gold',grant:null},
 lustre:{label:'Cosmetic progress',text:'+25 lustre',lustre:25},
 forge:{label:'Forge bonus',text:'+25 commander XP',grant:{xp:25},once:true},
 chest:{label:'Daily reward chest',text:'30 gold, 20 lustre and 1 card copy',grant:{gold:30},lustre:20,copy:true,once:true}
};
const CHEST_CARDS=['v','r','b','s','a','f','c','j','p','k','e','h','o','y','z','B'];
const listeners=new Set();const emit=()=>{for(const f of listeners){try{f()}catch(e){}}};
const plugin=()=>{try{const C=window.Capacitor;if(!C||!C.isNativePlatform||!C.isNativePlatform())return null;
 if(C.isPluginAvailable&&!C.isPluginAvailable('DominionAds'))return null;
 return(C.Plugins&&C.Plugins.DominionAds)||(C.registerPlugin?C.registerPlugin('DominionAds'):null)}catch(e){return null}};
const mockAllowed=()=>window.__qaIsolatedStorage===true&&window.DOMINION_ADS_MOCK===true&&/qa-v39\.html$/.test(location.pathname);
let mode=plugin()?'native':mockAllowed()?'mock':'unavailable';
let lastVictory=null,showing=false,loaded=false,lastError=null;

function now(){try{return window.DominionChronicle.now()}catch(e){return Date.now()}}
function rawDay(){const d=new Date(now());return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0')}
// The ad day never moves backwards: rewinding the device clock cannot reset the daily cap.
function day(){const d=rawDay();if(!state.lastDay||d>state.lastDay){state.lastDay=d;save()}return state.lastDay}
function load(){let s=null;try{s=JSON.parse(localStorage.getItem(KEY))}catch(e){}return s&&typeof s==='object'&&s.version===1?s:{version:1,days:{},victories:{}}}
state=load();
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}}
function today(){const k=day();if(!state.days[k]){state.days[k]={count:0,used:{}};const ks=Object.keys(state.days).sort();while(ks.length>10)delete state.days[ks.shift()];save()}return state.days[k]}

const mock={next:[],async load(){return{loaded:true}},async show(){const r=mock.next.shift()||'rewarded';if(r==='throw')throw Error('no fill');return{rewarded:r==='rewarded',status:r,rewardId:'mock-'+Math.random().toString(36).slice(2)}}};
const api=()=>mode==='native'?plugin():mode==='mock'?mock:null;

function inBattle(){
 try{const s=window.AetherGame.get();if(!s)return false;
  if(s.mode==='online'||s.mode==='duel')return s.phase!=='over';
  return s.phase&&s.phase!=='over'&&document.getElementById('game')?.dataset.tab==='battle';
 }catch(e){return false}
}
function canOffer(slot){
 if(mode==='unavailable'||!REWARDS[slot])return{ok:false,reason:'Rewarded ads are not available here.'};
 if(inBattle())return{ok:false,reason:'Ads are never shown during a battle.'};
 const t=today();if(t.count>=DAILY_CAP)return{ok:false,reason:'You have watched today\'s 5 optional ads. Thanks! They reset at 00:00 UTC.'};
 if(REWARDS[slot].once&&t.used[slot])return{ok:false,reason:'Already collected today.'};
 if(slot==='victory'&&!(lastVictory&&!state.victories[lastVictory.matchId]))return{ok:false,reason:'Win a solo battle to earn a victory bonus.'};
 return{ok:true,left:DAILY_CAP-t.count};
}
async function watch(slot){
 const c=canOffer(slot);if(!c.ok)return{status:'unavailable',message:c.reason};
 if(showing)return{status:'busy',message:'An ad is already open.'};
 showing=true;emit();
 const victory=slot==='victory'?lastVictory:null;
 try{
  const P=api();
  if(P.load&&!loaded){try{await P.load({})}catch(e){}}
  const r=await P.show({slot});
  loaded=false;
  if(!r||r.rewarded!==true){diag('not-rewarded',slot);return{status:'skipped',message:'The ad was closed before it finished, so no reward was given. Nothing else changed.'}}
  const t=today();
  if(t.count>=DAILY_CAP)return{status:'capped',message:'Daily limit reached.'};
  const n=t.count+1,gid='ad:'+day()+':'+slot+':'+n;
  const R=REWARDS[slot],G=window.AetherGame;let grant=R.grant?{...R.grant}:{};
  if(slot==='victory'){grant={gold:Math.max(10,Math.min(300,Math.round((victory.gold||0)*.5)))}}
  if(R.copy){const k=CHEST_CARDS[(Date.parse(day())/864e5)%CHEST_CARDS.length|0];grant.copies={[k]:1}}
  const res=(grant.gold||grant.xp||grant.copies)?G.v50Grant(gid,grant):{ok:true};
  if(res.error)return{status:'failed',message:'The reward could not be added. Please try again.'};
  if(res.duplicate)return{status:'duplicate',message:'This reward was already collected.'};
  if(R.lustre&&window.DominionCosmetics)window.DominionCosmetics.addLustre(R.lustre);
  t.count=n;t.used[slot]=(t.used[slot]||0)+1;if(victory)state.victories[victory.matchId]=Date.now();
  const vk=Object.keys(state.victories);if(vk.length>50)for(const k of vk.slice(0,vk.length-50))delete state.victories[k];
  save();
  return{status:'rewarded',message:'Reward added: '+describe(grant,R)+'.'};
 }catch(e){lastError='No ad is available right now.';diag('show-failed',slot);return{status:'failed',message:'No ad is available right now. Your game and rewards are unaffected; try again later.'}}
 finally{showing=false;emit()}
}
function describe(g,R){const p=[];if(g.gold)p.push(g.gold+' gold');if(g.xp)p.push(g.xp+' XP');if(g.copies)for(const [k,n] of Object.entries(g.copies))p.push(n+'× '+((window.AetherGame.cardName&&window.AetherGame.cardName(k))||'card'));if(R.lustre)p.push(R.lustre+' lustre');return p.join(', ')}
function diag(kind,detail){try{window.DominionDiag&&window.DominionDiag.record('ads',kind,detail)}catch(e){}}

// Remember the latest solo victory so the result screen can offer an optional bonus.
window.addEventListener('dominion-match-finished',e=>{const m=e.detail;if(m&&m.victory&&m.gold>0){lastVictory={matchId:m.matchId,gold:m.gold};emit()}});

window.DominionAds={get mode(){return mode},REWARDS,DAILY_CAP,canOffer,watch,left:()=>Math.max(0,DAILY_CAP-today().count),
 lastVictory:()=>lastVictory,onChange(f){listeners.add(f);return()=>listeners.delete(f)},_mock:mockAllowed()?mock:undefined,_state:()=>JSON.parse(JSON.stringify(state))};
})();
