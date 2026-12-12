// Dominion v5.0 — one rule test per playable card, 60/60 (roadmap 8.2).
// For every card in CARD_KEYS, through the engine's own apply():
//  * one Aeth short of the cost: the play is refused and nothing changes;
//  * with enough Aeth: the play succeeds on a legal target, leaves the hand, records
//    the card as used, charges at most the printed cost (exact charge recorded);
//  * creatures (incl. mythics with tributes) appear on the battlefield with the
//    printed attack, health, move and range; spells change the battle state;
//  * the board invariants used by the seeded battle suite hold afterwards.
// Card-specific mechanics remain covered by the v4.5.x rule suites (v464_rules_qa).
import fs from 'node:fs';
const engine=fs.readFileSync('v45-engine.js','utf8'),conquest=fs.readFileSync('v30-campaign-data.js','utf8');
const fakeEl=()=>({style:{},dataset:{},children:[],classList:{add(){},remove(){},contains(){return true},toggle(){}},addEventListener(){},appendChild(n){this.children.push(n)},
 focus(){},setAttribute(){},removeAttribute(){},getBoundingClientRect(){return{width:100,height:100}},querySelector(){return null},querySelectorAll(){return[]},
 getContext(){return{clearRect(){},drawImage(){}}},textContent:'',innerHTML:'',value:'',disabled:false});
const dom=new Map(),document={getElementById(id){if(!dom.has(id))dom.set(id,fakeEl());return dom.get(id)},createElement(){return fakeEl()},addEventListener(){},querySelectorAll(){return[]}};
const data=new Map(),storage={getItem:k=>data.has(k)?data.get(k):null,setItem(k,v){data.set(k,String(v))},removeItem:k=>data.delete(k)};
const window={AetherArt:{get(){return''},terrain(){return''}},DOMINION_V45_ART_RELEASE:true,DOMINION_V453_ART_RELEASE:true,__qaIsolatedStorage:true,addEventListener(){},innerWidth:390};
const location={pathname:'/aether-tactics-dominion/qa-v39.html',search:'',origin:'http://localhost'};
new Function('window','document','localStorage','location',conquest)(window,document,storage,location);
const end=engine.lastIndexOf('})();');
const probe=';window.__cards={D,CARD_KEYS,apply,startMission,getS:()=>S,bounds,unit};';
new Function('window','document','localStorage','location','navigator','confirm','URLSearchParams',engine.slice(0,end)+probe+engine.slice(end))(window,document,storage,location,{},()=>true,URLSearchParams);
const {D,CARD_KEYS,apply,startMission,getS,bounds,unit}=window.__cards;

const valid=S=>{const occ=new Set(S.units.map(v=>v.x+','+v.y));
 return occ.size===S.units.length&&S.units.every(v=>bounds(v.x,v.y)&&v.hp>0&&v.shield>=0&&v.shield<=5)&&S.energy.every(e=>e>=0&&e<=10)&&
  S.hp.every(h=>h>=0&&h<=36)&&S.units.filter(v=>v.team===0).length<=8&&S.units.filter(v=>v.team===1).length<=8};
const snap=S=>JSON.stringify({u:S.units.map(v=>[v.id,v.k,v.team,v.x,v.y,v.hp,v.atk,v.shield,v.moved,v.attacked,v.rooted,v.frozen,v.status]),hp:S.hp,e:S.energy,h:S.hands,traps:S.traps,deck:S.decks?.[0]?.length,disc:S.discards?.[0]?.length});
function setup(k){
 if(!startMission('v1',true,'rush'))throw Error('cannot start mission');
 const S=getS();S.turn=0;S.energy[0]=10;S.hands[0]=[k];return S;
}
// A contested mid-battle board for spells: wounded and shielded allies, enemies within
// reach, a stocked discard pile and deck. Built with the engine's own unit factory.
function contested(k){
 const S=setup(k);
 const free=(x,y)=>!S.units.some(u=>u.x===x&&u.y===y);
 const place=(key,team,x,y)=>{if(free(x,y)&&S.units.filter(u=>u.team===team).length<7){S.units.push(unit(key,team,x,y))}};
 place('b',0,2,5);place('r',0,4,5);place('s',0,3,4);place('f',0,1,4);
 place('v',1,2,3);place('g',1,3,3);place('r',1,4,3);place('s',1,5,4);
 for(const u of S.units){if(u.core)continue;u.max=u.max||u.hp;if(u.hp>2)u.hp=u.hp-2;u.shield=Math.min(5,(u.shield||0)+2)}
 const foes=S.units.filter(u=>u.team===1&&!u.core);foes.forEach((f,i)=>{if(i%2)f.rooted=true;else f.burning=true});   // status finishers need a burning or rooted target
 S.discards[0]=['a','e','v','h'];if(S.decks&&S.decks[0].length<4)S.decks[0].push('v','r','a','b');
 return S;
}
function targets(S){
 const out=[];
 for(const u of S.units)out.push({x:u.x,y:u.y});
 for(let y=0;y<8;y++)for(let x=0;x<7;x++)out.push({x,y});
 return out;
}
const results=[],charges={};
for(const k of CARD_KEYS){
 const q=D[k],row={card:k,name:q.name,kind:q.spell?'spell':q.tribute?'mythic':'creature',checks:{}};
 try{
  // 1) refused when one Aeth short
  let S=setup(k);S.energy[0]=Math.max(0,q.cost-1);
  if(q.cost>0){const before=snap(S);let any=false;
   for(const t of targets(S)){if(apply(0,{op:'card',idx:0,x:t.x,y:t.y,tributes:[]})){any=true;break}}
   row.checks.refusedWhenShort=!any&&snap(getS())===before;
  }else row.checks.refusedWhenShort=true;
  // 2) legal play (spells on a contested board, creatures on the opening board)
  S=q.spell?contested(k):setup(k);
  let tributes=[];
  if(q.tribute){const own=S.units.filter(v=>v.team===0);
   // ensure enough allies to sacrifice: summon cheap Vanguards first through the real rules
   let guard=0;while(S.units.filter(v=>v.team===0).length<q.tribute&&guard++<6){S.hands[0]=['v'];S.energy[0]=10;
    for(const t of targets(S))if(apply(0,{op:'card',idx:0,x:t.x,y:t.y,tributes:[]}))break}
   S.hands[0]=[k];S.energy[0]=10;tributes=S.units.filter(v=>v.team===0).slice(0,q.tribute).map(v=>v.id);
  }
  const before=snap(S),e0=S.energy[0],count0=S.units.filter(v=>v.k===k&&v.team===0).length;
  let played=null;
  for(const t of targets(S)){if(apply(0,{op:'card',idx:0,x:t.x,y:t.y,tributes})){played=t;break}}
  S=getS();
  row.checks.playsOnLegalTarget=!!played;
  // the played copy leaves the hand (a card-draw effect may legitimately bring in another copy)
  row.checks.leavesHand=played&&(!S.hands[0].includes(k)||(S.discards?.[0]||[]).includes(k)||(S.usedCards?.[0]||[]).includes(k)&&S.hands[0].length>=1);
  const charge=e0-S.energy[0];charges[k]=charge;
  row.checks.chargesAtMostCost=played&&charge>=0&&charge<=q.cost;
  row.checks.recordedAsUsed=played&&(S.usedCards?.[0]||[]).includes(k);
  if(!q.spell){
   const u=S.units.filter(v=>v.k===k&&v.team===0);
   const nu=u[u.length-1];
   row.checks.creatureOnBoard=played&&u.length===count0+1&&!!nu;
   row.checks.printedStats=!!nu&&nu.atk===q.atk&&(nu.max||nu.hp)===q.hp&&nu.move===q.move&&nu.range===q.range;
   if(!row.checks.printedStats&&nu)row.detail={atk:[nu.atk,q.atk],hp:[nu.max||nu.hp,q.hp],move:[nu.move,q.move],range:[nu.range,q.range]};
   if(q.tribute)row.checks.tributesConsumed=tributes.every(id=>!S.units.some(v=>v.id===id));
  }else{
   row.checks.spellChangesState=played&&snap(S)!==before;
  }
  row.checks.invariantsHold=valid(S);
 }catch(e){row.error=String(e&&e.message||e)}
 row.pass=!row.error&&Object.values(row.checks).every(Boolean);
 results.push(row);
}
const exactCost=CARD_KEYS.filter(k=>charges[k]===D[k].cost).length;
const report={suite:'v50_card_rules_qa',cards:results.length,catalogue:CARD_KEYS.length,passed:results.filter(r=>r.pass).length,
 exactPrintedCost:exactCost,discounted:CARD_KEYS.filter(k=>charges[k]!==D[k].cost).map(k=>({card:k,cost:D[k].cost,charged:charges[k]})),
 failed:results.filter(r=>!r.pass)};
fs.mkdirSync('qa-evidence',{recursive:true});fs.writeFileSync('qa-evidence/v50_card_rules.json',JSON.stringify({...report,results},null,1)+'\n');
const pass=report.cards===60&&report.passed===60;
console.log(JSON.stringify({...report,pass},null,1));
if(!pass)process.exitCode=1;
