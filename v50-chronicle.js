// Dominion v5.0 — The Dominion Chronicle: monthly seasons, 30-tier free and premium
// tracks, daily/weekly/seasonal challenges, automatic scheduling (roadmap Phase IV).
//
// Design decisions (see V50_CHRONICLE_DESIGN.md):
//  * Calendar: one season per calendar month, UTC. Month N always shows SEASONS[N-1];
//    the twelve seasons return every year with no app update. Resets at 00:00 UTC.
//  * Money is never time-based: each season's premium track is a permanent
//    non-consumable purchase. Owning it unlocks that season's premium rewards for the
//    best tier ever reached, now or when the season returns, and the archive lets
//    owners keep progressing it after the month ends. Clock tricks cannot unlock paid items.
//  * Free-track resources (gold, commander XP, copies of existing cards) are paid
//    through AetherGame.v50Grant with one grant id per tier, so a reward is never paid twice.
//  * Trusted time: when online, the server's HTTP Date header; offline, the device clock,
//    never allowed to move the season backwards past the last trusted time.
(function(){
'use strict';
const DATA=window.DOMINION_COSMETICS_DATA;if(!DATA)return;
const KEY='aether-dominion-chronicle-v50',TIME_KEY='aether-dominion-trusted-time-v50';
const TIERS=30,TIER_XP=250,MATCH_XP=20,WIN_XP=20,MATCH_XP_DAILY_CAP=10,ARCHIVE_SHARE=.5;
const SEASONS=DATA.seasons;           // [{month,theme,name,sigil,freeTitle,premiumTitle}]
const CYCLE_OVERRIDES={};             // optional future events: {'2028-02':'crimson'}
const items={};for(const it of DATA.items)items[it.id]=it;
const listeners=new Set();const emit=()=>{for(const f of listeners){try{f()}catch(e){}}};

// ---------------------------------------------------------------- trusted time
let serverOffset=null;          // serverMs - Date.now() measured this session
function loadTime(){try{const t=JSON.parse(localStorage.getItem(TIME_KEY));return t&&typeof t==='object'?t:{}}catch(e){return{}}}
let timeState=loadTime();
function saveTime(){try{localStorage.setItem(TIME_KEY,JSON.stringify(timeState))}catch(e){}}
function now(){
 if(serverOffset!==null)return Date.now()+serverOffset;
 const device=Date.now(),floor=Number(timeState.lastTrusted)||0;
 return Math.max(device,floor);   // offline: never earlier than the last trusted moment
}
function clockStatus(){
 const floor=Number(timeState.lastTrusted)||0;
 if(serverOffset!==null)return Math.abs(serverOffset)>10*60e3?'corrected':'trusted';
 return Date.now()+36e5<floor?'rewound':'device';
}
async function syncTime(){
 try{
  const ctrl=typeof AbortController!=='undefined'?new AbortController():null;
  const t=setTimeout(()=>ctrl&&ctrl.abort(),4000);
  // Web: the page's own server answers with its Date header. Native app: the bundle has no
  // server, so the public site (GitHub Pages, free) is asked instead.
  const native=!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());
  const origin=window.DOMINION_TIME_URL||(native||!/^https?:$/.test(location.protocol)?'https://hdog960.github.io/aether-tactics-dominion/manifest.webmanifest':new URL('manifest.webmanifest',location.href).href);
  const t0=Date.now();const r=await fetch(origin+'?t='+t0,{method:'HEAD',cache:'no-store',signal:ctrl&&ctrl.signal});clearTimeout(t);
  const d=Date.parse(r.headers.get('date')||'');
  if(Number.isFinite(d)){const rtt=Date.now()-t0;serverOffset=d+rtt/2-Date.now();
   timeState.lastTrusted=Math.max(Number(timeState.lastTrusted)||0,d);saveTime();rollover();emit()}
 }catch(e){/* offline: device clock with the floor above */}
}

// ---------------------------------------------------------------- calendar (UTC)
const pad=n=>String(n).padStart(2,'0');
function cycleOf(ms){const d=new Date(ms);return d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1)}
function themeOf(cycle){if(CYCLE_OVERRIDES[cycle])return CYCLE_OVERRIDES[cycle];return SEASONS[(Number(cycle.slice(5))-1+12)%12].theme}
function seasonOf(theme){return SEASONS.find(s=>s.theme===theme)}
function cycleBounds(cycle){const y=+cycle.slice(0,4),m=+cycle.slice(5);return{start:Date.UTC(y,m-1,1),end:Date.UTC(y,m,1)}}
function dayKey(ms){const d=new Date(ms);return d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1)+'-'+pad(d.getUTCDate())}
function dayNumber(ms){return Math.floor(ms/864e5)}
function weekKey(ms){const dn=dayNumber(ms),monday=dn-((new Date(ms).getUTCDay()+6)%7);return'w'+monday}
function nextReset(ms){const d=new Date(ms);return Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()+1)}
function nextWeekReset(ms){const d=new Date(ms),dow=(d.getUTCDay()+6)%7;return Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()+7-dow)}

// ---------------------------------------------------------------- reward tables (deterministic)
const THEME_CARDS={frozen:['aj','e','O','b'],crimson:['Z','y','A','P'],ancients:['aa','g','N','B'],emerald:['ai','j','r','N'],celestial:['ab','f','b','H'],
 inferno:['R','c','g','i'],sunken:['Q','p','l','J'],storm:['T','k','M','V'],hollow:['Y','y','D','ac'],forgotten:['S','o','C','B'],gilded:['ag','z','K','ad'],astral:['ah','d','f','H']};
function freeReward(theme,tier){
 const cards=THEME_CARDS[theme]||['v'];
 if(tier===5)return{cosmetic:'em.s.'+theme};
 if(tier===15)return{cosmetic:'fr.s.'+theme};
 if(tier===25)return{cosmetic:'ti.s.'+theme};
 if(tier===30)return{gold:300,lustre:100};
 if(tier===10||tier===20)return{copies:{[cards[(tier/10)%cards.length]]:2},gold:80};
 const r=tier%4;
 if(r===1)return{gold:60+tier*3};
 if(r===2)return{xp:50+tier*2};
 if(r===3)return{copies:{[cards[tier%cards.length]]:1},lustre:20};
 return{gold:40+tier*2,xp:30+tier};
}
function premiumReward(theme,tier){
 const has=id=>!!items[id];
 const plan={1:'ti.p.'+theme,5:'cb.s.'+theme,10:has('pt.s.'+theme)?'pt.s.'+theme:null,15:'art.'+(DATA.items.find(i=>i.cat==='cardart'&&i.pass===theme)||{}).card+'.'+theme,
  20:DATA.items.find(i=>i.cat==='effect'&&i.pass===theme)?.id||null,25:'bn.s.'+theme};
 const id=plan[tier];
 if(id&&items[id])return{cosmetic:id};
 return{lustre:tier===30?200:30+(tier%5)*6};
}
function tierOfPremiumItem(id){
 const it=items[id];if(!it||!it.pass)return null;
 for(let t=1;t<=TIERS;t++){const r=premiumReward(it.pass,t);if(r.cosmetic===id)return t}
 return null;
}

// ---------------------------------------------------------------- challenge library
// [id, text, metric, [easy, normal, hard], xp]  — every metric is earnable in free solo play
const DAILY=[
 ['d01','Win {n} solo battle(s)','win',[1,2,3],100],['d02','Finish {n} solo battle(s)','match',[2,3,4],80],
 ['d03','Summon {n} creatures','summons',[6,10,14],90],['d04','Cast {n} spells','spells',[3,5,8],90],
 ['d05','Hold Aeth springs for {n} turn(s)','springTurns',[4,8,12],100],['d06','Win a campaign mission','campaignWin',[1,1,2],110],
 ['d07','Win a Quick Battle','quickWin',[1,1,2],90],['d08','Earn a 3-star mission rating','stars3',[1,1,1],130],
 ['d09','Play 5 different cards in one battle','distinct5',[1,1,2],80],['d10','Win within 12 rounds','fastWin12',[1,1,2],120],
 ['d11','Play {n} mythic creature(s)','mythic',[1,2,3],110],['d12','Play Aeth Vanguard {n} times','card:v',[2,3,4],70],
 ['d13','Play Dawn Ranger {n} times','card:r',[2,3,4],70],['d14','Play Rift Barrage {n} times','card:a',[1,2,3],70],
 ['d15','Play Prism Bulwark {n} times','card:b',[1,2,3],70],['d16','Play Sky Manta {n} times','card:f',[1,2,3],70],
 ['d17','Play Ember Adept {n} times','card:c',[1,2,3],80],['d18','Play Thorn Warden {n} times','card:j',[1,2,3],80],
 ['d19','Play Tidecaller {n} times','card:p',[1,2,3],80],['d20','Play Storm Lancer {n} times','card:k',[1,2,3],80],
 ['d21','Play Frostbind {n} times','card:e',[1,2,3],80],['d22','Play Quickstep {n} times','card:q',[1,2,3],80],
 ['d23','Play Rallying Cry {n} times','card:n',[1,2,3],80],['d24','Play Planar Meteor {n} times','card:m',[1,2,3],80],
 ['d25','Play Aeth Renewal {n} times','card:h',[1,2,3],80],['d26','Play Prismatic Ward {n} times','card:w',[1,2,3],80],
 ['d27','Play Echo Scribe {n} times','card:o',[1,2,3],80],['d28','Play Crypt Keeper {n} times','card:y',[1,2,3],80],
 ['d29','Play Rune Conductor {n} times','card:z',[1,2,3],80],['d30','Play Oath Sentinel {n} times','card:B',[1,2,3],80],
 ['d31','Play Verdant Bastion {n} times','card:N',[1,2,3],80],['d32','Play Cinderjaw Prowler {n} times','card:Z',[1,2,3],80],
 ['d33','Play Tideglass Oracle {n} times','card:Q',[1,2,3],80],['d34','Play Gloam Bellkeeper {n} times','card:Y',[1,2,3],80],
 ['d35','Play Aether Lanternist {n} times','card:ag',[1,2,3],80],['d36','Play Vesper Kestrel {n} times','card:ah',[1,2,3],80],
 ['d37','Play Rimeshard Sentinel {n} times','card:aj',[1,2,3],80],['d38','Play Gale Step {n} times','card:V',[1,2,3],80],
 ['d39','Play Starfall Lattice {n} times','card:H',[1,2,3],80],['d40','Play Cinder Bloom {n} times','card:ae',[1,2,3],80],
 ['d41','Win a battle in the Verdant region','region:verdant',[1,1,1],110],['d42','Win a battle in the Frost region','region:frost',[1,1,1],110],
 ['d43','Win a battle in the Ember region','region:ember',[1,1,1],110],['d44','Win a battle in the Rift region','region:rift',[1,1,1],110],
 ['d45','Play a Rift Gauntlet battle','gauntletMatch',[1,1,2],100],['d46','Earn a card mastery reward','mastery',[1,1,1],120],
 ['d47','Summon {n} creatures in winning battles','winSummons',[4,8,12],110],['d48','Cast {n} spells in winning battles','winSpells',[2,4,6],110],
 ['d49','Defeat a signature boss','bossWin',[1,1,1],140],['d50','Hold springs for {n} turns in winning battles','winSprings',[3,6,9],120]
];
const WEEKLY=[
 ['w01','Win {n} solo battles','win',[5,8,12],400],['w02','Finish {n} solo battles','match',[8,12,18],350],
 ['w03','Summon {n} creatures','summons',[30,45,60],380],['w04','Cast {n} spells','spells',[15,25,35],380],
 ['w05','Hold Aeth springs for {n} turns','springTurns',[25,40,60],400],['w06','Win {n} campaign missions','campaignWin',[3,5,8],420],
 ['w07','Earn {n} 3-star ratings','stars3',[2,3,5],450],['w08','Win {n} Quick Battles','quickWin',[3,5,7],380],
 ['w09','Play {n} mythic creatures','mythic',[4,6,9],420],['w10','Win {n} battles within 12 rounds','fastWin12',[2,4,6],450],
 ['w11','Play 5 different cards in {n} battles','distinct5',[4,6,9],360],['w12','Clear a Rift Gauntlet run','gauntletClear',[1,1,1],500],
 ['w13','Play {n} Rift Gauntlet battles','gauntletMatch',[3,5,7],420],['w14','Earn {n} card mastery rewards','mastery',[2,3,5],450],
 ['w15','Defeat {n} signature bosses','bossWin',[1,2,3],480],['w16','Win in {n} different regions','regionsDistinct',[2,3,4],460],
 ['w17','Summon {n} creatures in winning battles','winSummons',[20,30,45],420],['w18','Cast {n} spells in winning battles','winSpells',[10,16,24],420],
 ['w19','Hold springs for {n} turns in winning battles','winSprings',[15,25,40],440],['w20','Win a Crown Trial','trialWin',[1,1,1],520],
 ['w21','Earn {n} career contract reward(s)','contract',[1,2,3],460],['w22','Finish {n} campaign missions','campaignMatch',[4,6,9],380],
 ['w23','Win {n} battles in the Verdant region','region:verdant',[2,3,4],420],['w24','Win {n} battles in the Frost region','region:frost',[2,3,4],420],
 ['w25','Win {n} battles in the Ember region','region:ember',[2,3,4],420],['w26','Win {n} battles in the Rift region','region:rift',[2,3,4],420],
 ['w27','Play {n} different cards across the week','distinctWeek',[12,18,25],400],['w28','Win {n} battles without losing in between','streak',[2,3,4],480],
 ['w29','Summon {n} mythic creatures in winning battles','winMythic',[2,3,5],460],['w30','Finish battles on {n} different days','daysPlayed',[3,4,5],400]
];
function seasonObjectives(theme){
 const c=THEME_CARDS[theme]||['v','r','b','s'],n=k=>items['art.'+k+'.'+theme]?.name;
 const name=k=>({aj:'Rimeshard Sentinel',Z:'Cinderjaw Prowler',aa:'Oathmoss Devourer',ai:'Hollowroot Collector',ab:'Tidebreak Herald',R:'Ashen Harrier',Q:'Tideglass Oracle',T:'Stormvault Artificer',Y:'Gloam Bellkeeper',S:'Gravebloom Warden',ag:'Aether Lanternist',ah:'Vesper Kestrel'})[k]||k;
 return[
  ['s1:'+theme,'Play '+name(c[0])+' 15 times this season','card:'+c[0],15,600],
  ['s2:'+theme,'Win 20 solo battles this season','win',20,800],
  ['s3:'+theme,'Complete 15 daily challenges this season','dailiesDone',15,800],
  ['s4:'+theme,'Complete 6 weekly challenges this season','weekliesDone',6,800],
  ['s5:'+theme,'Summon 120 creatures this season','summons',120,700]
 ];
}

// ---------------------------------------------------------------- state
function fresh(){return{version:1,tracks:{},days:{},weeks:{},season:{},history:[],archiveFocus:null,claimLog:[],seenCycle:null,streak:0,lastLoss:false}}
function load(){
 let s=null;try{s=JSON.parse(localStorage.getItem(KEY))}catch(e){}
 const f=fresh();if(!s||typeof s!=='object'||s.version!==1)return f;
 for(const k of Object.keys(f))if(s[k]===undefined)s[k]=f[k];
 return s;
}
let state=load();
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}}
function track(theme){
 const t=state.tracks[theme]||(state.tracks[theme]={xp:0,best:0,cycleXp:{},claimedFree:{},claimedPremium:{}});
 for(const k of['claimedFree','claimedPremium','cycleXp'])if(!t[k]||typeof t[k]!=='object')t[k]={};
 return t;
}
function phrase(text,n){return text.replace('{n} times',n===1?'once':n===2?'twice':n+' times').replace('{n}',n).replace(/\(s\)/g,n===1?'':'s')}
const tierFor=xp=>Math.min(TIERS,Math.floor(Math.max(0,xp)/TIER_XP));

// ---------------------------------------------------------------- active cycle and rollover
function current(){const ms=now(),cycle=cycleOf(ms);return{ms,cycle,theme:themeOf(cycle),season:seasonOf(themeOf(cycle)),...cycleBounds(cycle)}}
function rollover(){
 const c=current();
 if(state.seenCycle!==c.cycle){
  if(state.seenCycle){
   const prevTheme=themeOf(state.seenCycle),t=track(prevTheme);
   state.history=[{cycle:state.seenCycle,theme:prevTheme,xp:t.cycleXp[state.seenCycle]||0,tier:tierFor(t.cycleXp[state.seenCycle]||0)},
    ...state.history.filter(h=>h.cycle!==state.seenCycle)].slice(0,48);
  }
  state.seenCycle=c.cycle;
  state.season={cycle:c.cycle,progress:{}};
  save();
 }
 ensureDay(c.ms);ensureWeek(c.ms);
}
// Pick challenges once per day and keep them; avoid repeating a template within a week
// and never two challenges measuring the same thing on the same day.
function pick(lib,count,seed,recent,filter){
 const pool=lib.filter(t=>filter(t));let x=seed>>>0;const out=[],metrics=new Set();
 const rnd=()=>{x=(x*1664525+1013904223)>>>0;return x/4294967296};
 const order=pool.map(t=>({t,r:rnd()+(recent.has(t[0])?2:0)})).sort((a,b)=>a.r-b.r).map(o=>o.t);
 for(const t of order){const m=t[2].split(':')[0]==='card'?'card':t[2];if(metrics.has(m))continue;metrics.add(m);out.push(t);if(out.length===count)break}
 return out;
}
function available(t){
 const m=t[2];
 try{
  const c=window.AetherGame&&window.AetherGame.campaign();if(!c)return!/^region:|bossWin|trialWin/.test(m);
  const reached=new Set([...(c.available||[]),...(c.completed||[])]);
  if(m.startsWith('region:')){const r=m.slice(7);return(c.missions||[]).some(x=>x.region===r&&reached.has(x.id))}
  if(m==='bossWin')return['v3','f3','e3','r3','t1','t2','t3'].some(id=>reached.has(id));
  if(m==='trialWin')return['t1','t2','t3'].some(id=>reached.has(id));
  if(m==='gauntletClear'||m==='gauntletMatch')return(c.completed||[]).length>=3||((window.AetherGame.gauntletStatus()||{}).attempts||0)>0;
 }catch(e){}
 return true;
}
function difficulty(){try{const lv=window.AetherGame.profile().level||1;return lv<8?0:lv<20?1:2}catch(e){return 0}}
function ensureDay(ms){
 const k=dayKey(ms);if(state.days[k])return;
 const recent=new Set();for(const d of Object.values(state.days))for(const c of d.list||[])recent.add(c.id);
 const lv=difficulty();
 const list=pick(DAILY,3,dayNumber(ms)*2654435761,recent,available).map(t=>({id:t[0],text:phrase(t[1],t[3][lv]),metric:t[2],need:t[3][lv],xp:t[4]+lv*20,have:0,done:false}));
 state.days[k]={list,matchXp:0};
 const keys=Object.keys(state.days).sort();while(keys.length>8)delete state.days[keys.shift()];
 save();
}
function ensureWeek(ms){
 const k=weekKey(ms);if(state.weeks[k])return;
 const recent=new Set();for(const w of Object.values(state.weeks))for(const c of w.list||[])recent.add(c.id);
 const lv=difficulty();
 const list=pick(WEEKLY,3,(+k.slice(1))*40503,recent,available).map(t=>({id:t[0],text:phrase(t[1],t[3][lv]),metric:t[2],need:t[3][lv],xp:t[4]+lv*60,have:0,done:false,seen:{}}));
 state.weeks[k]={list};
 const keys=Object.keys(state.weeks).sort();while(keys.length>4)delete state.weeks[keys.shift()];
 save();
}

// ---------------------------------------------------------------- progress from a finished solo match
const BOSSES=new Set(['v3','f3','e3','r3','t1','t2','t3']),TRIALS=new Set(['t1','t2','t3']);
const MYTHIC=new Set(['t','l']);
function regionOf(id){try{return(window.AetherGame.campaign().missions||[]).find(m=>m.id===id)?.region||null}catch(e){return null}}
function measure(metric,m,ctx){
 const v=m.victory?1:0,played=m.played||[];
 switch(metric){
  case'match':return 1;case'win':return v;case'campaignWin':return v&&m.missionId?1:0;case'campaignMatch':return m.missionId?1:0;
  case'quickWin':return v&&!m.missionId&&!m.gauntletRun?1:0;case'stars3':return m.stars===3?1:0;
  case'summons':return m.summons||0;case'spells':return m.spells||0;case'springTurns':return m.springTurns||0;
  case'winSummons':return v*(m.summons||0);case'winSpells':return v*(m.spells||0);case'winSprings':return v*(m.springTurns||0);
  case'distinct5':return new Set(played).size>=5?1:0;case'fastWin12':return v&&m.rounds<=12?1:0;
  case'mythic':return played.filter(k=>MYTHIC.has(k)).length;case'winMythic':return v*played.filter(k=>MYTHIC.has(k)).length;
  case'gauntletMatch':return m.gauntletRun?1:0;case'gauntletClear':return m.gauntlet==='cleared'?1:0;
  case'mastery':return m.masteryRewards||0;case'contract':return m.contractRewards||0;
  case'bossWin':return v&&BOSSES.has(m.missionId)?1:0;case'trialWin':return v&&TRIALS.has(m.missionId)?1:0;
  case'streak':return null;case'regionsDistinct':return null;case'distinctWeek':return null;case'daysPlayed':return null;
 }
 if(metric.startsWith('card:'))return played.filter(k=>k===metric.slice(5)).length;
 if(metric.startsWith('region:'))return v&&m.missionId&&regionOf(m.missionId)===metric.slice(7)?1:0;
 return 0;
}
function addXp(amount,reason){
 if(!(amount>0))return;
 const c=current(),t=track(c.theme);
 t.xp+=amount;t.cycleXp[c.cycle]=(t.cycleXp[c.cycle]||0)+amount;t.best=Math.max(t.best,tierFor(t.cycleXp[c.cycle]));
 // Archive pathway: an owned, past premium season also advances while focused.
 const f=state.archiveFocus;
 if(f&&f.theme!==c.theme&&premiumOwned(f.theme)){
  const at=track(f.theme),key='archive';
  at.cycleXp[key]=(at.cycleXp[key]||0)+Math.floor(amount*ARCHIVE_SHARE);at.best=Math.max(at.best,tierFor(at.cycleXp[key]));
 }
 state.claimLog=[{at:c.ms,xp:amount,reason},...state.claimLog].slice(0,40);
}
const seenMatches=new Set();
function onMatch(m){
 if(!m||typeof m.matchId!=='string')return;
 rollover();
 const c=current();
 state.season.matches=state.season.matches||{};
 if(seenMatches.has(m.matchId)||state.season.matches[m.matchId])return;   // never count a match twice
 seenMatches.add(m.matchId);state.season.matches[m.matchId]=1;
 const mk=Object.keys(state.season.matches);if(mk.length>400)for(const k of mk.slice(0,mk.length-400))delete state.season.matches[k];
 const day=state.days[dayKey(c.ms)],week=state.weeks[weekKey(c.ms)];
 // match XP, capped per UTC day
 if(day&&day.matchXp<MATCH_XP_DAILY_CAP){day.matchXp++;addXp(MATCH_XP+(m.victory?WIN_XP:0),'match')}
 if(m.victory)state.streak=(state.streak||0)+1;else state.streak=0;
 const step=(ch,extra)=>{
  if(ch.done)return;
  let inc=measure(ch.metric,m,extra);
  if(inc===null){
   if(ch.metric==='streak'){ch.have=Math.max(ch.have,state.streak);inc=0}
   else{ch.seen=ch.seen||{};
    if(ch.metric==='regionsDistinct'&&m.victory&&m.missionId){const r=regionOf(m.missionId);if(r)ch.seen[r]=1}
    if(ch.metric==='distinctWeek')for(const k of m.played||[])ch.seen[k]=1;
    if(ch.metric==='daysPlayed')ch.seen[dayKey(c.ms)]=1;
    ch.have=Object.keys(ch.seen).length;inc=0}
  }
  ch.have=Math.min(ch.need,ch.have+inc);
  if(ch.have>=ch.need){ch.done=true;addXp(ch.xp,ch.id);return true}
  return false;
 };
 let dailies=0,weeklies=0;
 for(const ch of day?day.list:[])if(step(ch))dailies++;
 for(const ch of week?week.list:[])if(step(ch))weeklies++;
 // seasonal objectives
 const sp=state.season.progress||(state.season.progress={});
 for(const [id,,metric,need,xp] of seasonObjectives(c.theme)){
  const o=sp[id]||(sp[id]={have:0,done:false});if(o.done)continue;
  const inc=metric==='dailiesDone'?dailies:metric==='weekliesDone'?weeklies:(measure(metric,m)||0);
  o.have=Math.min(need,o.have+inc);if(o.have>=need){o.done=true;addXp(xp,id)}
 }
 save();emit();
}

// ---------------------------------------------------------------- premium ownership and claims
function premiumOwned(theme){const S=window.DominionStore;return!!(S&&S.entitled(DATA.prefix+'pass.'+theme))}
function premiumReached(id){const t=tierOfPremiumItem(id);if(!t)return false;return(track(items[id].pass).best||0)>=t}
function claimable(theme){
 const t=track(theme),best=t.best||0,out=[];
 for(let n=1;n<=best;n++){
  if(!t.claimedFree[n])out.push({track:'free',tier:n});
  if(premiumOwned(theme)&&!t.claimedPremium[n]&&!premiumReward(theme,n).cosmetic)out.push({track:'premium',tier:n});
 }
 return out;
}
function claim(theme,which,tier){
 const t=track(theme);tier=Math.floor(tier);
 if(!(tier>=1&&tier<=TIERS)||tier>(t.best||0))return{error:'Tier not reached yet'};
 if(which==='free'){
  if(t.claimedFree[tier])return{error:'Already claimed'};
  const r=freeReward(theme,tier);const C=window.DominionCosmetics;
  if(r.gold||r.xp||r.copies){
   const G=window.AetherGame;if(!G||!G.v50Grant)return{error:'Game not ready'};
   const g=G.v50Grant('chron:'+theme+':free:'+tier,{gold:r.gold,xp:r.xp,copies:r.copies});
   if(g.error)return{error:g.error};
  }
  if(r.cosmetic&&C)C.grantFree(r.cosmetic);
  if(r.lustre&&C)C.addLustre(r.lustre);
  t.claimedFree[tier]=Date.now();save();emit();return{ok:true,reward:r};
 }
 if(which==='premium'){
  if(!premiumOwned(theme))return{error:'Premium track not owned'};
  if(t.claimedPremium[tier])return{error:'Already claimed'};
  const r=premiumReward(theme,tier);
  if(r.lustre&&window.DominionCosmetics)window.DominionCosmetics.addLustre(r.lustre);
  t.claimedPremium[tier]=Date.now();save();emit();return{ok:true,reward:r};   // cosmetics unlock automatically
 }
 return{error:'Unknown track'};
}
function claimAll(theme){const out=[];for(const c of claimable(theme)){const r=claim(theme,c.track,c.tier);if(r.ok)out.push(r.reward)}return out}
function setArchiveFocus(theme){
 if(theme===null){state.archiveFocus=null;save();emit();return{ok:true}}
 if(!premiumOwned(theme))return{error:'Only owned premium seasons can be continued in the archive.'};
 if(theme===current().theme)return{error:'That season is already active.'};
 state.archiveFocus={theme,since:now()};save();emit();return{ok:true};
}

// ---------------------------------------------------------------- views for the UI
function view(){
 rollover();
 const c=current(),t=track(c.theme),cxp=t.cycleXp[c.cycle]||0;
 return{cycle:c.cycle,theme:c.theme,season:c.season,start:c.start,end:c.end,now:c.ms,clock:clockStatus(),
  tier:tierFor(cxp),xp:cxp,tierXp:TIER_XP,tiers:TIERS,best:t.best||0,premium:premiumOwned(c.theme),
  daily:(state.days[dayKey(c.ms)]||{list:[]}).list,dailyReset:nextReset(c.ms),matchXpLeft:MATCH_XP_DAILY_CAP-((state.days[dayKey(c.ms)]||{}).matchXp||0),
  weekly:(state.weeks[weekKey(c.ms)]||{list:[]}).list,weeklyReset:nextWeekReset(c.ms),
  objectives:seasonObjectives(c.theme).map(([id,text,,need,xp])=>({id,text,need,xp,...((state.season.progress||{})[id]||{have:0,done:false})})),
  free:Array.from({length:TIERS},(_,i)=>({tier:i+1,reward:freeReward(c.theme,i+1),claimed:!!t.claimedFree[i+1]})),
  premiumTrack:Array.from({length:TIERS},(_,i)=>({tier:i+1,reward:premiumReward(c.theme,i+1),claimed:!!t.claimedPremium[i+1]})),
  claimable:claimable(c.theme).length,archiveFocus:state.archiveFocus,history:state.history.slice(),
  archive:SEASONS.filter(s=>s.theme!==c.theme).map(s=>({...s,best:track(s.theme).best||0,premium:premiumOwned(s.theme),claimable:claimable(s.theme).length}))};
}
function calendar(fromMs,months=12){
 const out=[];const d=new Date(fromMs||now());let y=d.getUTCFullYear(),m=d.getUTCMonth();
 for(let i=0;i<months;i++){const cycle=y+'-'+pad(m+1);out.push({cycle,theme:themeOf(cycle),name:seasonOf(themeOf(cycle)).name,...cycleBounds(cycle)});m++;if(m===12){m=0;y++}}
 return out;
}

window.DominionChronicle={TIERS,TIER_XP,SEASONS,DAILY,WEEKLY,seasonObjectives,freeReward,premiumReward,tierOfPremiumItem,
 now,syncTime,cycleOf,themeOf,dayKey,weekKey,calendar,view,onMatch,claim,claimAll,claimable,premiumReached,premiumOwned,setArchiveFocus,
 onChange(f){listeners.add(f);return()=>listeners.delete(f)},reload(){state=load();timeState=loadTime();rollover();emit()},
 _state:()=>JSON.parse(JSON.stringify(state)),_setServerOffset:o=>{serverOffset=o},_clearServer:()=>{serverOffset=null}};
if(window.DominionSave)window.DominionSave.registerSanitiser(KEY,o=>{
 const s=o&&typeof o==='object'&&o.version===1?o:fresh();
 const out=fresh();out.tracks={};
 for(const [th,t] of Object.entries(s.tracks||{}))if(SEASONS.some(x=>x.theme===th)&&t&&typeof t==='object'){
  out.tracks[th]={xp:Math.max(0,Number(t.xp)||0),best:Math.max(0,Math.min(TIERS,Number(t.best)||0)),cycleXp:{},claimedFree:{},claimedPremium:{}};
  for(const [k,v] of Object.entries(t.cycleXp||{}))out.tracks[th].cycleXp[k]=Math.max(0,Number(v)||0);
  for(const [k,v] of Object.entries(t.claimedFree||{}))out.tracks[th].claimedFree[k]=v;
  for(const [k,v] of Object.entries(t.claimedPremium||{}))out.tracks[th].claimedPremium[k]=v;
 }
 out.history=Array.isArray(s.history)?s.history.slice(0,48):[];
 return out;
});
function boot(){rollover();syncTime()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
document.addEventListener('visibilitychange',()=>{if(!document.hidden){rollover();emit()}});
})();
