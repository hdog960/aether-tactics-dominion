// Shared headless harness for v5.0 suites: boots the real engine plus the v5
// modules in one fake window with in-memory storage and a controllable clock.
import fs from 'node:fs';

export function boot({storage=new Map(),clock=Date.UTC(2027,0,10,12),mock=true,adsMock=false,modules=['v50-save-transfer.js','v50-cosmetics-data.js','v50-store.js','v50-cosmetics.js','v50-chronicle.js']}={}){
 const t={now:clock};
 const realNow=Date.now.bind(Date);
 Date.now=()=>t.now;
 globalThis.fetch=async()=>{throw Error('offline in harness')};
 const fakeEl=()=>({style:{},dataset:{},children:[],classList:{add(){},remove(){},contains(){return true},toggle(){}},
  addEventListener(){},appendChild(n){this.children.push(n)},focus(){},setAttribute(){},removeAttribute(){},
  getBoundingClientRect(){return{width:100,height:100,left:0,top:0}},querySelector(){return null},querySelectorAll(){return[]},
  getContext(){return{clearRect(){},drawImage(){}}},textContent:'',innerHTML:'',value:'',disabled:false});
 const dom=new Map();
 const document={readyState:'complete',documentElement:{dataset:{}},body:{contains(){return false},appendChild(){}},
  getElementById(id){if(!dom.has(id))dom.set(id,fakeEl());return dom.get(id)},createElement(){return fakeEl()},addEventListener(){},querySelectorAll(){return[]},hidden:false};
 const localStorage={getItem:k=>storage.has(k)?storage.get(k):null,setItem(k,v){storage.set(k,String(v))},removeItem:k=>storage.delete(k)};
 const location={pathname:'/aether-tactics-dominion/qa-v39.html',search:'',origin:'http://localhost'};
 class Img{constructor(){this.complete=false;this.naturalWidth=0}set src(v){this._src=v}get src(){return this._src}}
 const window={localStorage,AetherArt:{get(){return''},terrain(){return''}},DOMINION_V45_ART_RELEASE:true,DOMINION_V453_ART_RELEASE:true,
  __qaIsolatedStorage:true,DOMINION_STOREKIT_MOCK:mock,DOMINION_ADS_MOCK:adsMock,CustomEvent:class{constructor(t,o){this.type=t;this.detail=o&&o.detail}},_l:{},addEventListener(t,f){(this._l[t]||(this._l[t]=[])).push(f)},dispatchEvent(e){for(const f of this._l[e.type]||[])f(e);return true},innerWidth:390,innerHeight:844,Image:Img,location};
 const args=['window','document','localStorage','location','navigator','confirm','URLSearchParams','Image','matchMedia','requestAnimationFrame','innerWidth','innerHeight','CustomEvent'];
 const vals=[window,document,localStorage,location,{},()=>true,URLSearchParams,Img,()=>({matches:false}),()=>0,390,844,window.CustomEvent];
 const run=f=>new Function(...args,fs.readFileSync(f,'utf8'))(...vals);
 run('v30-campaign-data.js');run('v45-engine.js');
 for(const m of modules)run(m);
 return{window,document,G:window.AetherGame,storage,clock:t,restoreClock(){Date.now=realNow}};
}
export async function settle(){for(let i=0;i<5;i++)await new Promise(r=>setImmediate(r))}
