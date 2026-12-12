// Dominion v5.0 — Chronicle qualification (roadmap 4.x, 8.4).
// Real engine + v5 modules in a headless window with a controlled clock.
import fs from 'node:fs';
import {boot,settle} from './v50_harness.mjs';

const results=[];const check=(name,ok,detail)=>results.push({name,pass:!!ok,detail:ok?undefined:detail});
const DATA=(()=>{const w={};new Function('window',fs.readFileSync('v50-cosmetics-data.js','utf8'))(w);return w.DOMINION_COSMETICS_DATA})();
const ids=new Set(DATA.items.map(i=>i.id));
const T0=Date.UTC(2027,0,10,12);

// ---- static configuration ---------------------------------------------------
{const h=boot({clock:T0});await settle();const C=h.window.DominionChronicle;
 check('Twelve seasons, one per calendar month',C.SEASONS.length===12&&C.SEASONS.every((s,i)=>s.month===i+1));
 const names=['The Frozen Dominion','The Crimson Covenant','Awakening of the Ancients','The Emerald Rebellion','War of the Celestials','The Eternal Inferno','The Sunken Kingdom','Rise of the Stormlords','The Hollow Crusade','Reign of the Forgotten','The Gilded Empire','The Astral Reckoning'];
 check('Season names match the roadmap table',C.SEASONS.map(s=>s.name).join('|')===names.join('|'));
 let tiers=0,bad=[];
 for(const s of C.SEASONS)for(let t=1;t<=30;t++){
  const f=C.freeReward(s.theme,t),p=C.premiumReward(s.theme,t);tiers++;
  if(!f||!Object.keys(f).length||!p||!Object.keys(p).length)bad.push(s.theme+t);
  for(const r of[f,p])if(r.cosmetic&&!ids.has(r.cosmetic))bad.push('missing '+r.cosmetic);
  if(p.gold||p.xp||p.copies)bad.push('premium grants power '+s.theme+t);
 }
 check('360 tiers, each with free and premium rewards defined',tiers===360&&!bad.length,bad.slice(0,5));
 check('Premium track never grants gold, XP or cards (no pay-to-win)',!bad.some(b=>b.startsWith('premium grants')));
 const passItems=DATA.items.filter(i=>i.pass);
 check('Every premium cosmetic is reachable on its season track',passItems.every(i=>C.tierOfPremiumItem(i.id)),passItems.filter(i=>!C.tierOfPremiumItem(i.id)).map(i=>i.id));
 check('Challenge library: 50 daily, 30 weekly, 12 seasonal collections',C.DAILY.length===50&&C.WEEKLY.length===30&&C.SEASONS.every(s=>C.seasonObjectives(s.theme).length===5));
 check('Daily and weekly template ids are unique',new Set(C.DAILY.map(d=>d[0])).size===50&&new Set(C.WEEKLY.map(d=>d[0])).size===30);
 const cardKeys=new Set(fs.readFileSync('v45-engine.js','utf8').match(/CARD_KEYS=\[([^\]]+)\]/)?.[1]?.match(/'([^']+)'/g)?.map(x=>x.slice(1,-1))||[]);
 const cardRefs=[...C.DAILY,...C.WEEKLY].filter(t=>t[2].startsWith('card:')).map(t=>t[2].slice(5));
 check('Card challenges only name real cards',cardKeys.size<10||cardRefs.every(k=>cardKeys.has(k)),cardRefs.filter(k=>!cardKeys.has(k)));
 check('No challenge requires purchases, ads or multiplayer',![...C.DAILY,...C.WEEKLY].some(t=>/buy|purchase|ad\b|advert|duel|online|multiplayer/i.test(t[1])));
 const v=C.view();
 check('Daily set has 3 challenges measuring different things',v.daily.length===3&&new Set(v.daily.map(d=>d.metric.split(':')[0]==='card'?'card':d.metric)).size===3,v.daily);
 check('Region challenges only offered for reached regions (new profile: Verdant only)',v.daily.concat(v.weekly).every(d=>!d.metric.startsWith('region:')||d.metric==='region:verdant'),v.daily.concat(v.weekly).map(d=>d.metric));
 check('Plural wording reads naturally',![...v.daily,...v.weekly].some(d=>/\b1 times\b|\(s\)/.test(d.text)),v.daily.map(d=>d.text));
 const cal=C.calendar(Date.UTC(2027,10,15),26).map(c=>c.cycle+':'+c.theme);
 check('Calendar rotates automatically across years (Nov 2027 → Dec 2029)',cal[0]==='2027-11:gilded'&&cal[1]==='2027-12:astral'&&cal[2]==='2028-01:frozen'&&cal[25]==='2029-12:astral',cal.slice(0,3));
 h.restoreClock();}

// ---- month, year and leap-day transitions, UTC resets ---------------------------
{const h=boot({clock:Date.UTC(2027,11,31,23,59)});await settle();const C=h.window.DominionChronicle;
 check('Dec 31 23:59 UTC is still The Astral Reckoning',C.view().theme==='astral');
 h.clock.now=Date.UTC(2028,0,1,0,0,1);check('Jan 1 00:00 UTC rolls to The Frozen Dominion',C.view().theme==='frozen'&&C.view().cycle==='2028-01');
 const hist=C._state().history;check('Finished season is recorded in history',hist[0]&&hist[0].cycle==='2027-12'&&hist[0].theme==='astral',hist);
 h.clock.now=Date.UTC(2028,1,29,12);check('Leap day 2028-02-29 is The Crimson Covenant',C.view().theme==='crimson');
 h.clock.now=Date.UTC(2028,2,1,0,0,0);check('Mar 1 after a leap day is Awakening of the Ancients',C.view().theme==='ancients');
 const d1=C.view().daily.map(d=>d.id).join();h.clock.now+=3600e3;
 check('Daily challenges stay fixed within a UTC day',C.view().daily.map(d=>d.id).join()===d1);
 h.clock.now=Date.UTC(2028,2,2,0,0,1);check('Daily challenges change at the next UTC midnight',C.view().daily.map(d=>d.id).join()!==d1);
 check('Next daily reset is the following UTC midnight',C.view().dailyReset===Date.UTC(2028,2,3));
 check('Weekly reset is the next Monday 00:00 UTC',new Date(C.view().weeklyReset).getUTCDay()===1);
 h.restoreClock();}

// ---- clock manipulation and trusted time ----------------------------------------
{const h=boot({clock:Date.UTC(2027,5,15,12)});await settle();const C=h.window.DominionChronicle;
 C._setServerOffset(0);C.view();
 const st=JSON.parse(h.storage.get('aether-dominion-trusted-time-v50')||'{}');
 // simulate a successful time sync storing the floor
 h.storage.set('aether-dominion-trusted-time-v50',JSON.stringify({lastTrusted:Date.UTC(2027,5,15,12)}));C.reload();C._clearServer();
 h.clock.now=Date.UTC(2027,2,1,12);   // user rewinds the device three months
 check('Rewinding the device clock cannot move back to an earlier season',C.view().theme==='inferno',C.view().theme);
 check('Rewound clock is detected',C.view().clock==='rewound',C.view().clock);
 C._setServerOffset(Date.UTC(2027,5,15,13)-Date.now());
 check('Server time overrides a wrong device clock',C.view().theme==='inferno'&&C.view().clock==='corrected');
 h.restoreClock();}

// ---- progress, claims, duplicate protection --------------------------------------
let seq=0;const match=(o={})=>({matchId:'qa'+(++seq),victory:true,drawn:false,rounds:10,missionId:null,storyClear:false,stars:0,gauntlet:null,gauntletRun:false,
 played:['v','v','r','a','c','b'],spells:1,summons:5,springTurns:3,masteryRewards:0,contractRewards:0,...o});
{const h=boot({clock:T0});await settle();const C=h.window.DominionChronicle,G=h.G,CO=h.window.DominionCosmetics,ST=h.window.DominionStore;
 const m=match();C.onMatch(m);const xp1=C.view().xp;C.onMatch(m);
 check('A finished match grants Chronicle XP once (same matchId ignored)',xp1>0&&C.view().xp===xp1,{xp1,xp2:C.view().xp});
 for(let i=0;i<14;i++)C.onMatch(match({victory:false}));
 check('Match XP is capped at 10 matches per UTC day',C._state().days[C.dayKey(h.clock.now)].matchXp===10);
 // reach tier 12 quickly through the internal grant path (simulated many days)
 for(let d=0;d<40;d++){h.clock.now+=864e5*.5;for(let i=0;i<6;i++)C.onMatch(match({summons:8,spells:4,springTurns:6,stars:3,missionId:'v1'}))}
 const v=C.view();check('Progress advances tiers and caps at 30',v.tier>=1&&v.tier<=30,v.tier);
 const goldBefore=G.profile().gold;const r1=C.claim(v.theme,'free',1);const goldAfter=G.profile().gold;
 check('Claiming free tier 1 pays its reward',r1.ok&&goldAfter>goldBefore,{r1,goldBefore,goldAfter});
 const r2=C.claim(v.theme,'free',1);check('Claiming the same tier twice is refused',!r2.ok&&G.profile().gold===goldAfter,r2);
 // wipe the Chronicle claim record: the engine grant ledger still blocks a second payment
 const s=JSON.parse(h.storage.get('aether-dominion-chronicle-v50'));delete s.tracks[v.theme].claimedFree['1'];h.storage.set('aether-dominion-chronicle-v50',JSON.stringify(s));C.reload();
 const r3=C.claim(v.theme,'free',1);check('Engine grant ledger blocks a repeat payment even if claim state is lost',G.profile().gold===goldAfter,{r3,gold:G.profile().gold});
 check('Cannot claim an unreached tier',!C.claim(v.theme,'free',30).ok||v.best>=30);
 if(v.best>=5){C.claim(v.theme,'free',5);check('Tier 5 free reward unlocks the season emblem',CO.owns('em.s.'+v.theme))}
 const premCb='cb.s.'+v.theme;
 check('Premium card back is not owned without the pass even after tier 5',!CO.owns(premCb));
 check('Premium tier claim refused without the pass',!C.claim(v.theme,'premium',2).ok);
 ST._mock.next.push('purchased');const buy=await ST.buy(DATA.prefix+'pass.'+v.theme);await settle();
 check('Buying the pass after progressing unlocks already-reached premium rewards',buy.status==='purchased'&&(v.best<5||CO.owns(premCb)),{buy,best:v.best});
 const again=await ST.buy(DATA.prefix+'pass.'+v.theme);check('Buying an owned pass again is refused (no duplicate charge)',again.status==='owned',again);
 ST._mock.refund(DATA.prefix+'pass.'+v.theme);await settle();
 check('Refunded pass removes premium ownership',!CO.owns(premCb));
 h.restoreClock();}

// ---- 1,000+ randomized seasonal transitions ------------------------------------------
{const h=boot({clock:Date.UTC(2027,0,1)});await settle();const C=h.window.DominionChronicle,G=h.G,CO=h.window.DominionCosmetics,ST=h.window.DominionStore;
 let x=20261211;const rnd=()=>{x=(x*1664525+1013904223)>>>0;return x/4294967296};
 const owned=new Set();let transitions=0,monthTransitions=0,violations=[];const seenCycles=new Set();let lastCycle=C.view().cycle,lastDay=C.dayKey(h.clock.now);
 const grantsBefore=()=>Object.keys(JSON.parse(h.storage.get('aether-dominion-profile-v21')||'{}').v50Grants||{}).length;
 for(let step=0;step<3000;step++){
  const r=rnd();
  if(r<.35)h.clock.now+=Math.floor(rnd()*36)*3600e3;               // hours
  else if(r<.5)h.clock.now+=Math.floor(rnd()*20+1)*864e5;          // days (offline gaps)
  else if(r<.53)h.clock.now+=Math.floor(rnd()*5+2)*30*864e5;       // returning after months
  else if(r<.56)h.clock.now-=Math.floor(rnd()*3)*864e5;            // small device rewind
  const view=C.view();const dk=C.dayKey(C.now());if(dk!==lastDay){transitions++;lastDay=dk}if(view.cycle!==lastCycle){monthTransitions++;lastCycle=view.cycle}seenCycles.add(view.cycle);
  const nm=Math.floor(rnd()*4);for(let i=0;i<nm;i++)C.onMatch(match({victory:rnd()<.6,summons:Math.floor(rnd()*12),spells:Math.floor(rnd()*6),springTurns:Math.floor(rnd()*10),stars:rnd()<.2?3:1,missionId:rnd()<.4?'v1':null}));
  if(rnd()<.2)C.claimAll(view.theme);
  if(rnd()<.03){const th=C.SEASONS[Math.floor(rnd()*12)].theme;ST._mock.next.push(rnd()<.8?'purchased':'cancelled');await ST.buy(DATA.prefix+'pass.'+th);await settle()}
  if(rnd()<.02){const arch=C.view().archive.find(a=>a.premium);if(arch)C.setArchiveFocus(arch.theme)}
  // invariants
  const st=C._state();
  for(const [th,t] of Object.entries(st.tracks)){
   if(t.best>30||t.best<0)violations.push('tier out of range '+th);
   for(const k of Object.keys(t.claimedFree))if(+k>t.best)violations.push('claimed above best '+th+k);
  }
  for(const it of DATA.items.filter(i=>i.pass))if(CO.owns(it.id)&&!ST.entitled(DATA.prefix+'pass.'+it.pass))violations.push('premium without pass '+it.id);
  for(const id of owned)if(!CO.owns(id))violations.push('lost earned cosmetic '+id);
  for(const it of DATA.items.filter(i=>i.free&&i.unlock&&i.unlock.seasonFree))if(CO.owns(it.id))owned.add(it.id);
  if(violations.length)break;
 }
 // every free claim id paid at most once: compare grant ledger with claimed tiers carrying resources
 const st=C._state();let resourceClaims=0;
 for(const [th,t] of Object.entries(st.tracks))for(const k of Object.keys(t.claimedFree)){const r=C.freeReward(th,+k);if(r.gold||r.xp||r.copies)resourceClaims++}
 check('1,000+ simulated seasonal transitions with zero invariant violations',transitions>=1000&&!violations.length,{transitions,monthTransitions,violations:violations.slice(0,5)});
 check('Simulation includes 100+ season (month) rollovers',monthTransitions>=100,monthTransitions);
 check('Grant ledger entries equal resource-bearing claims (no duplicate payouts)',grantsBefore()===resourceClaims,{ledger:grantsBefore(),resourceClaims});
 check('Simulation crossed many seasons and years',seenCycles.size>=12,seenCycles.size);
 check('Earned seasonal cosmetics are never lost across transitions',!violations.some(v=>v.startsWith('lost')));
 h.restoreClock();}

// ---- archive pathway ------------------------------------------------------------
{const h=boot({clock:Date.UTC(2027,0,15)});await settle();const C=h.window.DominionChronicle,ST=h.window.DominionStore;
 check('Archive focus refused for an unowned season',!C.setArchiveFocus('crimson').ok);
 ST._mock.next.push('purchased');await ST.buy(DATA.prefix+'pass.crimson');await settle();
 check('Archive focus allowed for an owned past or future season',C.setArchiveFocus('crimson').ok);
 const before=C._state().tracks.crimson?.cycleXp?.archive||0;C.onMatch(match());const after=C._state().tracks.crimson.cycleXp.archive;
 check('Archive season advances while focused',after>before,{before,after});
 h.restoreClock();}

const pass=results.every(r=>r.pass);
console.log(JSON.stringify({suite:'v50_chronicle_qa',pass,count:results.length,failed:results.filter(r=>!r.pass)},null,1));
if(!pass)process.exitCode=1;
