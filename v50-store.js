// Dominion v5.0 — in-app purchase layer (roadmap 3.8, 3.9, 6.2, 6.3).
//
// Source of truth for paid ownership is StoreKit 2 on the device, reached through
// the native plugin `DominionStoreKit` (ios/App/App/DominionStoreKitPlugin.swift).
// StoreKit verifies each transaction's signature, excludes refunded/revoked ones
// and keeps entitlements available offline. This layer never trusts local storage
// for paid items: a modified save cannot grant a purchase.
//
// Modes:
//   native       — running inside the iOS app with the plugin present
//   mock         — ONLY on the isolated QA page with an explicit test flag; in memory, never persisted
//   unavailable  — the web/PWA build: purchases are not offered; all gameplay remains free
(function(){
'use strict';
const DATA=window.DOMINION_COSMETICS_DATA||{products:[],prefix:''};
const products={};for(const p of DATA.products)products[p.id]=p;
const listeners=new Set();
const emit=()=>{for(const f of listeners){try{f()}catch(e){}}};
const plugin=()=>{try{const C=window.Capacitor;if(!C||!C.isNativePlatform||!C.isNativePlatform())return null;
 if(C.isPluginAvailable&&!C.isPluginAvailable('DominionStoreKit'))return null;
 return(C.Plugins&&C.Plugins.DominionStoreKit)||(C.registerPlugin?C.registerPlugin('DominionStoreKit'):null)}catch(e){return null}};
const mockAllowed=()=>window.__qaIsolatedStorage===true&&window.DOMINION_STOREKIT_MOCK===true&&/qa-v39\.html$/.test(location.pathname);
let mode=plugin()?'native':mockAllowed()?'mock':'unavailable';
let entitled=new Set(),catalogue={},busy=null,lastError=null,ready=false;

// ---------------------------------------------------------------- mock (QA only)
const mock={owned:new Set(),next:[],pending:new Map(),
 async getProducts({ids}){return{products:ids.filter(id=>products[id]).map(id=>({id,displayName:products[id].name,description:'',displayPrice:'$'+products[id].price.toFixed(2),price:products[id].price,currencyCode:'USD',type:'nonConsumable'}))}},
 async purchase({id}){
  const r=mock.next.shift()||'purchased';
  if(r==='purchased'){mock.owned.add(id);return{status:'purchased',id,transactionId:'mock-'+Date.now()}}
  if(r==='pending'){mock.pending.set(id,true);return{status:'pending',id}}
  if(r==='throw')throw Error('StoreKit unavailable');
  return{status:r,id};
 },
 async currentEntitlements(){return{entitlements:[...mock.owned].map(id=>({id,transactionId:'mock'}))}},
 async restore(){return mock.currentEntitlements()},
 approvePending(id){if(mock.pending.delete(id)){mock.owned.add(id);refresh()}},
 refund(id){mock.owned.delete(id);refresh()},
 addListener(){return{remove(){}}}
};
const api=()=>mode==='native'?plugin():mode==='mock'?mock:null;

async function refresh(){
 const P=api();if(!P){entitled=new Set();emit();return}
 try{
  const r=await P.currentEntitlements();
  const next=new Set();
  for(const e of (r&&r.entitlements)||[])if(e&&products[e.id]&&!e.revocationDate)next.add(e.id);
  entitled=next;lastError=null;
 }catch(e){lastError='Could not read purchases: '+(e&&e.message||e);diag('entitlements-failed')}
 emit();
}
async function loadCatalogue(){
 const P=api();if(!P)return;
 try{
  const r=await P.getProducts({ids:Object.keys(products)});
  catalogue={};for(const p of (r&&r.products)||[])if(products[p.id])catalogue[p.id]=p;
  const missing=Object.keys(products).filter(id=>!catalogue[id]);
  if(missing.length)diag('products-missing',missing.length+' of '+Object.keys(products).length);
 }catch(e){lastError='Store unavailable';diag('products-failed')}
 emit();
}
async function init(){
 if(ready)return;ready=true;
 const P=api();if(!P){emit();return}
 if(P.addListener)try{P.addListener('entitlementsChanged',()=>refresh())}catch(e){}
 await Promise.all([refresh(),loadCatalogue()]);
}

// ---------------------------------------------------------------- purchases
function isEntitled(id){return entitled.has(id)}
function grantedBy(itemId){for(const id of entitled){const p=products[id];if(p&&p.grants.includes(itemId))return true}return false}
function price(id){return catalogue[id]?catalogue[id].displayPrice:null}
function available(id){return!!catalogue[id]}
async function buy(id){
 if(!products[id])return{status:'failed',message:'Unknown product'};
 if(mode==='unavailable')return{status:'unavailable',message:'Purchases are available in the iPhone app. Everything that affects gameplay is free.'};
 if(entitled.has(id))return{status:'owned',message:'You already own this.'};   // never charge twice for a permanent item
 if(busy)return{status:'busy',message:'A purchase is already in progress.'};
 if(!catalogue[id])return{status:'failed',message:'This item is not available from the App Store right now.'};
 busy=id;emit();
 try{
  const r=await api().purchase({id});
  const status=(r&&r.status)||'failed';
  if(status==='purchased')await refresh();
  if(status==='unverified')diag('purchase-unverified',id);
  if(status==='failed')diag('purchase-failed',id);
  return{status,message:({purchased:'Thank you! Your item is ready to equip.',pending:'Your purchase is waiting for approval. It will appear automatically once approved.',
   cancelled:'Purchase cancelled. You were not charged.',unverified:'The App Store could not verify this purchase, so nothing was unlocked. If you were charged, use Restore Purchases or contact Apple support.',
   failed:'The purchase did not complete. You were not charged.'})[status]||'The purchase did not complete.'};
 }catch(e){diag('purchase-error',id);return{status:'failed',message:'The App Store is unavailable. Please try again later.'}}
 finally{busy=null;emit()}
}
async function restore(){
 if(mode==='unavailable')return{status:'unavailable',message:'Restore Purchases is available in the iPhone app.'};
 try{const P=api();if(P.restore)await P.restore();await refresh();return{status:'ok',message:entitled.size?'Purchases restored.':'No previous purchases were found for this Apple Account.'}}
 catch(e){return{status:'failed',message:'Could not reach the App Store. Please try again.'}}
}
function diag(kind,detail){try{window.DominionDiag&&window.DominionDiag.record('store',kind,detail)}catch(e){}}

window.DominionStore={
 get mode(){return mode},products,entitled:isEntitled,grantedBy,price,available,buy,restore,refresh,init,
 busy:()=>busy,lastError:()=>lastError,ownedProducts:()=>[...entitled],
 grantsOf:id=>(products[id]?products[id].grants.slice():[]),
 onChange(f){listeners.add(f);return()=>listeners.delete(f)},
 _mock:mockAllowed()?mock:undefined
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
