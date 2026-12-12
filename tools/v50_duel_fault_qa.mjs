// Dominion v5.0 — private-duel fault injection (roadmap 2.1, 8.9).
// Two REAL engine instances (host + guest), each with the REAL v30-net.js transport,
// joined by an in-memory relay that can drop, duplicate, delay and reorder packets,
// disconnect/reconnect peers, reload the guest, inject malformed and stale commands.
// Players issue random orders (legal and illegal) through the engine's own intent().
// Each scenario must end with the guest's battlefield identical to the host's,
// valid board invariants, no crash, and real card play having occurred.
// Timers run on a virtual clock, so retry/ack timeouts are exercised quickly.
import fs from 'node:fs';
const N=Number(process.argv[2]||120);
const engine=fs.readFileSync('v45-engine.js','utf8'),conquest=fs.readFileSync('v30-campaign-data.js','utf8');
const netSrc=fs.readFileSync('v30-net.js','utf8').replace("await import('./vendor/trystero-0.26.0.min.mjs')",'window.__trystero');
if(!netSrc.includes('window.__trystero'))throw Error('transport injection failed');

// ---------------------------------------------------------------- virtual clock
let vnow=0,timers=[],tid=0;
globalThis.setTimeout=(f,ms=0)=>{const id=++tid;timers.push({id,at:vnow+Math.max(0,ms),f});return id};
globalThis.clearTimeout=id=>{timers=timers.filter(t=>t.id!==id)};
globalThis.setInterval=(f,ms)=>{const id=++tid;const tick=()=>{timers.push({id,at:vnow+ms,f:()=>{f();tick()}})};tick();return id};
globalThis.clearInterval=globalThis.clearTimeout;
function advance(ms){const end=vnow+ms;for(let guard=0;guard<5000;guard++){timers.sort((a,b)=>a.at-b.at);const t=timers[0];if(!t||t.at>end)break;timers.shift();vnow=t.at;try{t.f()}catch(e){errors.push('timer: '+e.message)}}vnow=end}
const realNow=Date.now;Date.now=()=>1.8e12+vnow;

// ---------------------------------------------------------------- relay with faults
let wire=[],rooms={},policy={},rnd=Math.random,errors=[];
function rng(seed){let x=seed>>>0||1;return()=>{x^=x<<13;x>>>=0;x^=x>>17;x^=x<<5;x>>>=0;return x/4294967296}}
function deliverOne(p){const r=rooms[p.to];if(!r||r.left||!r.handlers)return;try{r.handlers.get(p.name)?.onMessage?.(p.payload,{peerId:p.from})}catch(e){errors.push('deliver '+p.name+': '+e.message)}}
function pump(steps=40){
 for(let s=0;s<steps&&wire.length;s++){
  let batch=wire;wire=[];
  if(policy.reorder)batch.sort(()=>rnd()-.5);
  for(const p of batch){
   if(policy.delay&&rnd()<policy.delay&&!p.delayed){p.delayed=true;wire.push(p);continue}
   if(rnd()<(policy.drop||0))continue;
   deliverOne(p);
   if(rnd()<(policy.dup||0))deliverOne(p);
  }
 }
}
function settle(ms=200,rounds=8){for(let i=0;i<rounds;i++){pump();advance(ms)}pump()}

// ---------------------------------------------------------------- peers
const fakeEl=()=>({style:{},dataset:{},children:[],classList:{add(){},remove(){},contains(){return false},toggle(){}},addEventListener(){},appendChild(n){this.children.push(n)},
 focus(){},setAttribute(){},removeAttribute(){},getBoundingClientRect(){return{width:100,height:100}},querySelector(){return null},querySelectorAll(){return[]},
 getContext(){return{clearRect(){},drawImage(){}}},textContent:'',innerHTML:'',value:'',disabled:false,remove(){}});
function makePeer(id){
 const dom=new Map();const document={getElementById(n){if(!dom.has(n))dom.set(n,fakeEl());return dom.get(n)},createElement(){return fakeEl()},addEventListener(){},querySelectorAll(){return[]},hidden:false,body:fakeEl()};
 const data=new Map();const localStorage={getItem:k=>data.has(k)?data.get(k):null,setItem(k,v){data.set(k,String(v))},removeItem:k=>data.delete(k)};
 const joinRoom=(options,roomId,callbacks)=>{
  const room={id,handlers:new Map(),left:false,onPeerJoin:null,onPeerLeave:null,
   makeAction(name){const a={onMessage:null,send:(payload,settings)=>{if(room.left)return Promise.resolve();const to=settings?.target||(id==='host'?'guest':'host');wire.push({from:id,to,name,payload:JSON.parse(JSON.stringify(payload))});return Promise.resolve()}};room.handlers.set(name,a);return a},
   ping:async()=>30,leave:async()=>{room.left=true},getPeers:()=>({})};
  rooms[id]=room;return room;
 };
 const window={__trystero:{joinRoom},AetherArt:{get(){return''},terrain(){return''}},DOMINION_V45_ART_RELEASE:true,DOMINION_V453_ART_RELEASE:true,
  addEventListener(){},removeEventListener(){},dispatchEvent(){return true},innerWidth:390,innerHeight:844,location:{pathname:'/index.html',search:'',origin:'http://localhost',href:'http://localhost/index.html'}};
 const location=window.location;
 new Function('window','document','localStorage','location',conquest)(window,document,localStorage,location);
 const end=engine.lastIndexOf('})();');
 const probe=';window.__duel={join,intent,startOnline,getS:()=>S,seat:()=>localSeat,rev:()=>revision,isConnected:()=>connected,pending:()=>duelOrderPending,started:()=>duelStarted};';
 new Function('window','document','localStorage','location','navigator','confirm','URLSearchParams',engine.slice(0,end)+probe+engine.slice(end))(window,document,localStorage,location,{onLine:true},()=>true,URLSearchParams);
 const net=new Function('window','document','Event','return '+netSrc.slice(netSrc.indexOf('(async()=>')));
 return{id,window,load:()=>net(window,document,class{constructor(t){this.type=t}}),D:window.__duel};
}
function openLink(){rooms.host?.onPeerJoin?.('guest');rooms.guest?.onPeerJoin?.('host')}
function dropLink(){rooms.host?.onPeerLeave?.('guest');rooms.guest?.onPeerLeave?.('host')}

// ---------------------------------------------------------------- orders
function randomOrder(S,seat){
 const r=rnd();const mine=S.units.filter(u=>u.team===seat&&!u.core),foes=S.units.filter(u=>u.team!==seat);
 if(r<.38&&S.hands[seat]?.length){const rows=seat===0?[5,6,7]:[0,1,2];return{op:'card',idx:Math.floor(rnd()*S.hands[seat].length),x:Math.floor(rnd()*7),y:rows[Math.floor(rnd()*3)],tributes:[]}}
 if(r<.62&&mine.length){const u=mine[Math.floor(rnd()*mine.length)];return{op:'move',id:u.id,x:Math.max(0,Math.min(6,u.x+Math.floor(rnd()*5)-2)),y:Math.max(0,Math.min(7,u.y+(seat===0?-1:1)*Math.floor(rnd()*3)))}}
 if(r<.84&&mine.length&&foes.length){const u=mine[Math.floor(rnd()*mine.length)],f=foes[Math.floor(rnd()*foes.length)];return{op:'attack',id:u.id,x:f.x,y:f.y,target:f.id}}
 if(r<.88)return{op:'nonsense',x:99};                       // malformed command
 return{op:'end'};
}
const strip=S=>JSON.stringify({u:S.units.map(u=>[u.id,u.k,u.team,u.x,u.y,u.hp,u.shield||0]).sort(),hp:S.hp,e:S.energy,turn:S.turn,round:S.round,phase:S.phase});
const validBoard=S=>{const occ=new Set(S.units.map(u=>u.x+','+u.y));return occ.size===S.units.length&&S.units.every(u=>u.x>=0&&u.x<7&&u.y>=0&&u.y<8&&u.hp>0)&&S.energy.every(e=>e>=0&&e<=10)&&S.hp.every(h=>h>=0&&h<=36)};

const KINDS=['clean','drop','duplicate','delay','reorder','drop+dup','chaos','reconnect','guest-reload','host-interrupt','network-switch','malformed','stale-callback'];
async function scenario(i){
 const kind=KINDS[i%KINDS.length],seed=0x5eed+i*7919;rnd=rng(seed);errors=[];wire=[];rooms={};timers=[];vnow=0;
 policy={clean:{},drop:{drop:.18},duplicate:{dup:.35},delay:{delay:.3},reorder:{reorder:true},'drop+dup':{drop:.12,dup:.25},chaos:{drop:.1,dup:.2,delay:.2,reorder:true}}[kind]||{drop:.05};
 let host=makePeer('host'),guest=makePeer('guest');await host.load();await guest.load();
 host.D.startOnline();guest.D.startOnline();host.D.join('PEER47',true);guest.D.join('PEER47',false);openLink();
 // the deck handshake retries every 4 s up to 5 times: allow its full window
 for(let w=0;w<15&&!(host.D.getS().phase==='playing'&&host.D.started());w++)settle(500,4);
 const started=host.D.getS().phase==='playing'&&host.D.started();
 let cards=0,accepted=0,orders=0,eventDone=false;
 for(let step=0;step<70&&host.D.getS().phase==='playing';step++){
  const HS=host.D.getS(),actor=HS.turn===0?host:guest;const S=actor.D.getS();
  if(S.phase!=='playing'||S.turn!==actor.D.seat()){settle(300,3);if(step<20)continue}
  else{
  var before=strip(HS);const o=randomOrder(S,actor.D.seat());orders++;
  try{actor.D.intent(o)}catch(e){errors.push('intent: '+e.message)}
  settle(250,4);
  if(strip(host.D.getS())!==before){accepted++;if(o.op==='card')cards++}
  }
  // scenario events mid-match
  if(step>=20&&!eventDone){eventDone=true;
   if(kind==='reconnect'){dropLink();settle(800,3);openLink();settle(600,8)}
   if(kind==='network-switch'){rooms.guest.left=true;dropLink();settle(300,2);const g=rooms.guest;g.left=false;openLink();settle(600,8)}
   if(kind==='host-interrupt'){dropLink();advance(5000);openLink();settle(600,8)}
   if(kind==='guest-reload'){const old=guest;dropLink();guest=makePeer('guest');await guest.load();guest.D.startOnline();guest.D.join('PEER47',false);openLink();settle(600,10);
    if(kind==='guest-reload'&&old)old.window.__stale=true}
   if(kind==='malformed'){for(const name of ['intent','state','loadout','ack','zzz']){wire.push({from:'guest',to:'host',name,payload:{rev:-1,cmd:{op:'card',idx:999,x:-5,y:'a'},s:null,seq:'NaN'}});wire.push({from:'host',to:'guest',name,payload:'garbage'})}settle(300,3)}
   if(kind==='stale-callback'){wire.push({from:'host',to:'guest',name:'state',payload:{rev:1,s:JSON.parse(JSON.stringify(host.D.getS())),stale:true}});settle(300,3)}
  }
 }
 // heal the network and let retries / resync finish
 policy={};settle(2000,14);   // 28 s of healed network: retries, resync and the idle watchdog finish
 const H=host.D.getS(),G=guest.D.getS();
 const converged=strip(H)===strip(G);
 const eventsOk=['clean','drop','duplicate','delay','reorder','drop+dup','chaos'].includes(kind)||eventDone;
 const ok=started&&converged&&validBoard(H)&&errors.length===0&&accepted>0&&eventsOk;
 return{i,kind,seed,started,converged,eventFired:eventDone,valid:validBoard(H),cards,accepted,orders,phase:H.phase,round:H.round,errors:errors.slice(0,3),pass:ok};
}
const out=[];for(let i=0;i<N;i++)out.push(await scenario(i));
Date.now=realNow;
const byKind={};for(const r of out){const k=byKind[r.kind]||(byKind[r.kind]={n:0,pass:0});k.n++;if(r.pass)k.pass++}
const report={suite:'v50_duel_fault_qa',scenarios:out.length,passed:out.filter(r=>r.pass).length,byKind,
 totals:{orders:out.reduce((a,r)=>a+r.orders,0),accepted:out.reduce((a,r)=>a+r.accepted,0),cardsPlayed:out.reduce((a,r)=>a+r.cards,0)},
 failed:out.filter(r=>!r.pass).slice(0,12)};
fs.mkdirSync('qa-evidence',{recursive:true});fs.writeFileSync('qa-evidence/v50_duel_faults.json',JSON.stringify({...report,results:out},null,1)+'\n');
const pass=report.scenarios>=100&&report.passed===report.scenarios&&report.totals.cardsPlayed>=report.scenarios*2;
console.log(JSON.stringify({...report,pass},null,1));
if(!pass)process.exitCode=1;
