// Dominion v5.0 — rewarded-ad qualification (roadmap 5.x, 8.6). Uses the QA-only ad mock;
// production placements and real ad networks are never contacted by automated tests.
import {boot,settle} from './v50_harness.mjs';
const results=[];const check=(name,ok,detail)=>results.push({name,pass:!!ok,detail:ok?undefined:detail});
const mods=['v50-save-transfer.js','v50-cosmetics-data.js','v50-store.js','v50-cosmetics.js','v50-chronicle.js','v50-ads.js'];
const T0=Date.UTC(2027,3,10,12);

{const h=boot({clock:T0,modules:mods});await settle();const A=h.window.DominionAds;
 check('Without the native SDK (web build) ads are unavailable',A.mode==='unavailable'&&!A.canOffer('daily').ok);
 const r=await A.watch('daily');check('Web build never simulates an ad or pays a reward',r.status==='unavailable'&&h.G.profile().gold===0,r);h.restoreClock()}

const storage=new Map();
let h=boot({clock:T0,modules:mods,adsMock:true,storage});await settle();let A=h.window.DominionAds,G=h.G;
check('QA mock active only with explicit flag on the QA page',A.mode==='mock');
let g0=G.profile().gold;let r=await A.watch('daily');
check('Completed daily-bonus ad pays 50 gold',r.status==='rewarded'&&G.profile().gold===g0+50,{r,gold:G.profile().gold});
r=await A.watch('daily');check('Daily bonus cannot be collected twice in a day',r.status==='unavailable'&&G.profile().gold===g0+50);
A._mock.next.push('closed');g0=G.profile().gold;const left0=A.left();r=await A.watch('lustre');
check('Ad closed early pays nothing and uses no daily allowance',r.status==='skipped'&&G.profile().gold===g0&&A.left()===left0,{r});
A._mock.next.push('throw');r=await A.watch('lustre');
check('Load failure or no fill: clear message, nothing changes',r.status==='failed'&&A.left()===left0&&/unaffected/.test(r.message),r);
const p1=A.watch('lustre'),p2=A.watch('lustre');const [a1,a2]=await Promise.all([p1,p2]);
check('Two taps at once start only one ad (no duplicate reward)',[a1.status,a2.status].sort().join()==='busy,rewarded',[a1,a2]);
r=await A.watch('victory');check('Victory bonus needs a real solo win',r.status==='unavailable');
h.window.dispatchEvent(new h.window.CustomEvent('dominion-match-finished',{detail:{matchId:'m-77',victory:true,gold:120}}));
g0=G.profile().gold;r=await A.watch('victory');
check('Victory bonus pays 50% of that battle\'s gold',r.status==='rewarded'&&G.profile().gold===g0+60,{r,delta:G.profile().gold-g0});
r=await A.watch('victory');check('One victory bonus per battle',r.status==='unavailable');
r=await A.watch('chest');const chestOk=r.status==='rewarded';
r=await A.watch('forge');
check('Daily cap: five completed ads, then refusal',chestOk&&r.status==='rewarded'&&A.left()===0&&!A.canOffer('lustre').ok&&/5 optional ads/.test(A.canOffer('lustre').reason),{left:A.left(),r});
// restart: limits survive
h.restoreClock();h=boot({clock:T0+3600e3,modules:mods,adsMock:true,storage});await settle();A=h.window.DominionAds;G=h.G;
check('Daily limit survives an app restart',A.left()===0&&!A.canOffer('lustre').ok);
// device clock rewound to yesterday
h.clock.now=T0-864e5;check('Rewinding the device clock does not reset the cap',A.left()===0,A.left());
h.clock.now=T0+864e5;check('Cap resets at the next UTC day',A.left()===5&&A.canOffer('daily').ok);
// battles and duels
const S=G.get();const old={phase:S.phase,mode:S.mode};
h.document.getElementById('game').dataset.tab='battle';S.phase='play';S.mode='ai';
check('No ad can start during a solo battle',!A.canOffer('lustre').ok&&/never shown during a battle/.test(A.canOffer('lustre').reason));
S.mode='online';h.document.getElementById('game').dataset.tab='duel';
check('No ad can start during a private duel',!A.canOffer('lustre').ok);
S.phase=old.phase;S.mode=old.mode;h.document.getElementById('game').dataset.tab='home';
// grant ledger
const ledger=Object.keys(G.profile().v50Grants||JSON.parse(storage.get('aether-dominion-profile-v21')).v50Grants||{}).filter(k=>k.startsWith('ad:'));
check('Every paid ad has exactly one ledger entry',ledger.length===new Set(ledger).size&&ledger.length>=4,ledger);
// invalid replay: reuse a grant id directly
const replay=G.v50Grant(ledger[0],{gold:50});check('Replaying a reward event pays nothing',replay.duplicate===true,replay);
// tracking: the module never asks for tracking permission
const src=(await import('node:fs')).readFileSync('v50-ads.js','utf8');
check('No tracking permission request in the ad layer',!/requestTrackingAuthorization|AppTrackingTransparency|IDFA/i.test(src));
h.restoreClock();
const pass=results.every(r=>r.pass);
console.log(JSON.stringify({suite:'v50_ads_qa',pass,count:results.length,failed:results.filter(r=>!r.pass)},null,1));
if(!pass)process.exitCode=1;
