// Dominion v5.0 Phase VIII.2 — seeded solo battle regression suite.
// Boots the REAL production engine (v45-engine.js) headlessly in memory-isolated
// QA mode and drives the engine's own qaBalance() pipeline (apply() + aiTurn())
// across every preset deck, generated coverage decks that include all 60 cards,
// and three upgrade ranks. Every battle runs under a reproducible seed and the
// engine's per-turn board invariants. No player save is read or written.
//
// Usage: node tools/v50_seeded_battle_suite.mjs [--samples N] [--out path]
import fs from 'node:fs';

const args=process.argv.slice(2);
const opt=(name,def)=>{const i=args.indexOf(name);return i>=0?args[i+1]:def};
const samples=Math.max(1,Math.min(12,Number(opt('--samples',12))));
const outPath=opt('--out','qa-evidence/v50_seeded_battles.json');

const engine=fs.readFileSync('v45-engine.js','utf8');
const conquest=fs.readFileSync('v30-campaign-data.js','utf8');
const fakeEl=()=>({
 style:{},dataset:{},children:[],classList:{add(){},remove(){},contains(){return true},toggle(){}},
 addEventListener(){},appendChild(n){this.children.push(n)},focus(){},setAttribute(){},removeAttribute(){},
 getBoundingClientRect(){return{width:100,height:100}},
 querySelector(){return null},querySelectorAll(){return[]},
 getContext(){return{clearRect(){},drawImage(){}}},textContent:'',innerHTML:'',value:'',disabled:false
});
function boot(){
 const dom=new Map();
 const document={
  getElementById(id){if(!dom.has(id))dom.set(id,fakeEl());return dom.get(id)},
  createElement(){return fakeEl()},addEventListener(){},querySelectorAll(){return[]}
 };
 const data=new Map();
 const storage={getItem(k){return data.has(k)?data.get(k):null},
  setItem(k,v){data.set(k,String(v))},removeItem(k){data.delete(k)}};
 const window={AetherArt:{get(){return''},terrain(){return''}},
  DOMINION_V45_ART_RELEASE:true,DOMINION_V453_ART_RELEASE:true,
  __qaIsolatedStorage:true,addEventListener(){},innerWidth:390};
 const location={pathname:'/aether-tactics-dominion/qa-v39.html',search:'',origin:'http://localhost'};
 new Function('window','document','localStorage','location',conquest)(window,document,storage,location);
 // Read-only catalogue export appended in the harness only; the shipped engine is not modified.
 const probe=';window.__v50={D,PACKS,CARD_KEYS,checkDeck};';
 const end=engine.lastIndexOf('})();');
 if(end<0)throw Error('Engine wrapper not found');
 const src=engine.slice(0,end)+probe+engine.slice(end);
 new Function('window','document','localStorage','location','navigator','confirm','URLSearchParams',src)(
  window,document,storage,location,{},()=>true,URLSearchParams);
 return {G:window.AetherGame,X:window.__v50,storage};
}

const {G,X,storage}=boot();
const {D,PACKS,CARD_KEYS,checkDeck}=X;

// Coverage decks: every one of the catalogue's cards must appear in at least one
// legal tested deck. Fill each deck with unseen cards first (max 3 copies,
// <=2 mythics, >=12 units, >=3 distinct units), then pad with proven basics.
function coverageDecks(){
 const unseen=new Set(CARD_KEYS.filter(k=>!Object.values(PACKS).some(p=>p.includes(k))));
 const order=[...CARD_KEYS].sort((a,b)=>Number(!unseen.has(a))-Number(!unseen.has(b)));
 const decks=[];let guard=0;
 while(guard++<20){
  const pending=order.filter(k=>unseen.has(k));
  if(!pending.length&&decks.length)break;
  const deck=[];const add=k=>{deck.push(k)};
  const units=pending.filter(k=>!D[k].spell),spells=pending.filter(k=>D[k].spell);
  let myth=0;
  for(const k of units){if(deck.length>=16)break;if(D[k].tribute){if(myth>=2)continue;myth++}add(k);add(k)}
  for(const k of spells){if(deck.length>=22)break;add(k)}
  for(const k of ['v','b','r','s','f','a','h','e','v','b','r','s']){
   if(deck.length>=24)break;
   if(deck.filter(z=>z===k).length<3)add(k);
  }
  while(deck.length<24)add('v');
  const legal=deck.slice(0,24);
  if(!checkDeck(legal))throw Error('Generated coverage deck is illegal: '+legal.join(''));
  legal.forEach(k=>unseen.delete(k));
  decks.push(legal);
  if(!pending.length)break;
 }
 return decks;
}

const decks=[...Object.entries(PACKS).map(([name,cards])=>({name,cards:cards.slice()})),
 ...coverageDecks().map((cards,i)=>({name:'Coverage-'+(i+1),cards}))];
const ranks=[1,4,8];
const started=Date.now();
const runs=[];let games=0,wins=0;const errors=[];const invalid=[];
const perMission={};
for(const deck of decks){
 if(!checkDeck(deck.cards)){errors.push(deck.name+': illegal deck');continue}
 for(const rank of ranks){
  const r=G.qaBalance(samples,null,{testDeck:deck.cards,testRank:rank});
  games+=r.games;wins+=r.wins;
  r.errors.forEach(e=>errors.push(deck.name+'@'+rank+': '+e));
  for(const rep of r.reports){
   if(!rep.valid||!rep.ended)invalid.push({deck:deck.name,rank,mission:rep.id,plan:rep.plan,seed:rep.seed,valid:rep.valid,ended:rep.ended,rounds:rep.rounds});
   const m=perMission[rep.id]||(perMission[rep.id]={games:0,wins:0});m.games++;if(rep.win)m.wins++;
  }
  runs.push({deck:deck.name,rank,pass:r.pass,games:r.games,wins:r.wins,errors:r.errors.length,actions:r.actions});
 }
}
const covered=new Set(decks.flatMap(d=>d.cards));
const report={
 suite:'v50_seeded_battle_suite',engine:'v45-engine.js',
 engineSha256:(await import('node:crypto')).createHash('sha256').update(engine).digest('hex'),
 samplesPerPlan:samples,ranks,decks:decks.map(d=>({name:d.name,cards:d.cards.join(',')})),
 seedRule:'qaBalance sampleSeed=0x123ad+seed*137+id[0]*991+id[1]*163, seed=1..samples; deck and rank vary the state',
 games,wins,winRate:+(wins/Math.max(1,games)).toFixed(3),
 cardCoverage:{inTestedDecks:covered.size,catalogue:CARD_KEYS.length,missing:CARD_KEYS.filter(k=>!covered.has(k))},
 errors,invalidOrUnfinished:invalid,perMission,runs,
 storage:'fresh in-memory Map supplied by this harness (mirrors the qa-v39.html memory shim); no browser or player storage exists in this process',
 isolatedKeysWritten:['aether-dominion-profile-v21','aether-dominion-v04','aether-dominion-deck-v20','aether-dominion-loadouts-v452'].filter(k=>storage.getItem(k)!==null),
 seconds:+((Date.now()-started)/1000).toFixed(1)
};
fs.mkdirSync(outPath.split('/').slice(0,-1).join('/')||'.',{recursive:true});
fs.writeFileSync(outPath,JSON.stringify(report,null,1)+'\n');
const pass=games>=1000&&!errors.length&&!invalid.length&&report.cardCoverage.missing.length===0&&runs.every(r=>r.pass);
console.log(JSON.stringify({pass,games,wins,winRate:report.winRate,decks:decks.length,ranks,
 coverage:report.cardCoverage.inTestedDecks+'/'+report.cardCoverage.catalogue,
 errors:errors.slice(0,10),invalid:invalid.slice(0,10),seconds:report.seconds,evidence:outPath},null,1));
if(!pass)process.exitCode=1;
