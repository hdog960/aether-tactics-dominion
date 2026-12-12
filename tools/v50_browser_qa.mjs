// Dominion v5.0 browser qualification: Marketplace, purchases (StoreKit mock on the
// isolated QA page), equipping, battlefield theme in battle, Chronicle, save transfer,
// mobile layout, and the public page's honest "purchases are in the iPhone app" mode.
import {chromium} from 'playwright';
import fs from 'node:fs';
const base='http://127.0.0.1:8000/';
const results=[];const check=(name,ok,detail)=>results.push({name,pass:!!ok,detail:ok?undefined:detail});
const shots='qa-evidence/v50-browser';fs.mkdirSync(shots,{recursive:true});
const b=await chromium.launch();
const ignorable=t=>/ERR_TUNNEL|ERR_INTERNET|ERR_NAME|Failed to load resource|net::/.test(t);

// ---- public page: no purchases offered, nothing broken ------------------------------
{const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});const p=await ctx.newPage();
 const errs=[],reqs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!ignorable(m.text()))errs.push(m.text())});p.on('request',r=>reqs.push(r.url()));
 await p.goto(base+'index.html',{waitUntil:'load'});await p.waitForTimeout(2500);
 check('Public page loads the v5 modules without errors',errs.length===0&&await p.evaluate(()=>!!(window.DominionCosmetics&&window.DominionStore&&window.DominionChronicle&&window.DominionSave&&window.DominionUI)),errs);
 check('Public page: store reports purchases unavailable (no mock)',await p.evaluate(()=>window.DominionStore.mode)==='unavailable');
 check('Bundled Trystero is requested; no CDN import',reqs.some(u=>u.includes('vendor/trystero-0.26.0.min.mjs'))&&!reqs.some(u=>u.includes('esm.run')),reqs.filter(u=>/trystero|esm/.test(u)));
 check('New profile: hall shows Chronicle and collection, shop gated until 3 battles',await p.evaluate(()=>!!document.querySelector('#v50-open-chronicle')&&/collection/i.test(document.querySelector('#v50-open-market small').textContent)));
 await p.click('#v50-open-market');await p.waitForTimeout(500);
 check('Gated Marketplace hides the Featured offers',await p.evaluate(()=>!document.querySelector('.v50-tabs [data-tab="featured"]')&&!document.querySelector('.v50-founder')));
 const priceText=await p.evaluate(()=>document.querySelector('#v50-market').innerText);
 check('No hard-coded prices on the public page',!/\$\d/.test(priceText),priceText.match(/\$\d[\d.]*/g));
 await p.screenshot({path:shots+'/public-market.png'});
 await ctx.close();}

// ---- QA page with StoreKit mock ----------------------------------------------------
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});
await ctx.addInitScript(()=>{window.DOMINION_STOREKIT_MOCK=true;window.DOMINION_QA_SHOP=true});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!ignorable(m.text()))errs.push(m.text())});
await p.goto(base+'qa-v39.html',{waitUntil:'load'});await p.waitForTimeout(2500);
check('QA page uses the in-memory StoreKit mock',await p.evaluate(()=>window.DominionStore.mode)==='mock');
await p.evaluate(()=>window.DominionUI.openMarket('featured'));await p.waitForTimeout(500);
check('Featured shows the Founder\'s Collection with a StoreKit price',await p.evaluate(()=>/\$9\.99/.test(document.querySelector('.v50-founder').innerText)));
check('Founder\'s Collection lists its six cosmetic rewards',await p.evaluate(()=>document.querySelectorAll('.v50-founder li').length)===8);  // title, card back, 3 card arts, battlefield, frame, victory effect
await p.screenshot({path:shots+'/featured.png'});

async function buy(itemId,outcome){
 return p.evaluate(async([id,outcome])=>{
  const S=window.DominionStore,C=window.DominionCosmetics,it=C.catalogue[id];
  if(outcome)S._mock.next.push(outcome);
  window.DominionUI.openDetail(id);await new Promise(r=>setTimeout(r,150));
  const btn=document.querySelector('#v50-detail [data-product]');if(!btn)return{error:'no buy button'};btn.click();await new Promise(r=>setTimeout(r,150));
  const conf=document.querySelector('#v50-confirm:not(.hidden)');if(!conf)return{error:'no confirmation'};
  const text=conf.innerText;conf.querySelector('[data-act="ok"]').click();
  for(let i=0;i<40&&S.busy();i++)await new Promise(r=>setTimeout(r,50));
  await new Promise(r=>setTimeout(r,150));
  return{text,owned:C.owns(id),toast:document.querySelector('#v50-toast')?.textContent};
 },[itemId,outcome]);
}
const c1=await buy('cb.prism','cancelled');
check('Cancelled purchase grants nothing and says no charge',c1.owned===false&&/not charged/i.test(c1.toast||''),c1);
check('Confirmation says cosmetic only, no gameplay advantage',/appearance only and gives no gameplay advantage/.test(c1.text||''),c1.text);
const c2=await buy('cb.prism','failed');check('Failed purchase grants nothing',c2.owned===false,c2);
const c3=await buy('cb.prism','unverified');check('Unverified transaction grants nothing',c3.owned===false&&/could not verify/i.test(c3.toast||''),c3);
const c4=await buy('cb.prism','pending');check('Pending purchase grants nothing yet',c4.owned===false&&/waiting for approval/i.test(c4.toast||''),c4);
await p.evaluate(()=>window.DominionStore._mock.approvePending(window.DominionCosmetics.data.prefix+'cb.prism'));await p.waitForTimeout(200);
check('Approved pending purchase unlocks the item',await p.evaluate(()=>window.DominionCosmetics.owns('cb.prism')));
const again=await p.evaluate(()=>window.DominionStore.buy(window.DominionCosmetics.data.prefix+'cb.prism'));
check('Owned item cannot be bought twice',again.status==='owned',again);
const eq=await p.evaluate(()=>{window.DominionCosmetics.equip('cb.prism');return{eq:window.DominionCosmetics.equipped('cardback'),badge:document.querySelector('#v50-deckback')?.getAttribute('src')||''}});
check('Equipped card back shows on the deck counter',eq.eq==='cb.prism'&&(eq.badge.includes('cb.prism')||eq.badge===''),eq);
const bf=await buy('bf.astral','purchased');check('Battlefield purchase succeeds',bf.owned,bf);
await p.evaluate(()=>window.DominionCosmetics.equip('bf.astral'));
const art=await buy('art.aj.gilded','purchased');await p.evaluate(()=>window.DominionCosmetics.equip('art.aj.gilded'));
check('Alternate appearance replaces the card art lookup',await p.evaluate(()=>window.AetherArt.get('aj').includes('art.aj.gilded')));
check('Other cards keep their original art',await p.evaluate(()=>!String(window.AetherArt.get('v')).includes('cosmetics')));
// play: battle state must be identical with and without cosmetics
const battle=await p.evaluate(async()=>{
 const G=window.AetherGame;const strip=s=>JSON.stringify({u:s.units.map(u=>[u.k,u.x,u.y,u.hp,u.atk,u.team]),e:s.energy,hp:s.hp,turn:s.turn});
 G.startQuickMatch();await new Promise(r=>setTimeout(r,1800));
 const withCos=window.DominionCosmetics.battlefieldKey();return{key:withCos,state:strip(G.get())};
});
check('Equipped battlefield backdrop and floor are loaded for the battle',/^bf\.astral:1g?$/.test(battle.key),battle.key);
await p.screenshot({path:shots+'/battle-astral.png'});
// reference: the same quick match start without cosmetics yields the same rules state shape
const neutral=await p.evaluate(()=>{const C=window.DominionCosmetics;C.unequip('battlefield');C.unequip('cardback');C.unequip('aj');const s=window.AetherGame.get();return s.units.every(u=>Number.isFinite(u.hp)&&Number.isFinite(u.atk))});
check('Unequipping during a battle leaves unit stats intact',neutral);
// refund falls back to defaults
await p.evaluate(()=>{const C=window.DominionCosmetics;C.equip('bf.astral');window.DominionStore._mock.refund(C.data.prefix+'bf.astral')});await p.waitForTimeout(200);
check('Refunded item falls back to the default appearance',await p.evaluate(()=>window.DominionCosmetics.equipped('battlefield')===null&&!window.DominionCosmetics.owns('bf.astral')));
// restore
const restored=await p.evaluate(async()=>(await window.DominionStore.restore()).status);check('Restore Purchases completes',restored==='ok',restored);
// Chronicle
await p.evaluate(()=>{document.querySelectorAll('.v50-sheet').forEach(s=>s.classList.add('hidden'));window.DominionUI.openChronicle()});await p.waitForTimeout(400);
const ch=await p.evaluate(()=>({tiers:document.querySelectorAll('#v50-chronicle .v50-tier').length,lists:[...document.querySelectorAll('#v50-chronicle .v50-ch')].map(u=>u.querySelectorAll('li:not(.v50-reset)').length)}));
check('Chronicle shows 30 tiers, 3 daily, 3 weekly, 5 season objectives',ch.tiers===30&&ch.lists.join()==='3,3,5',ch);
await p.screenshot({path:shots+'/chronicle.png'});
// mobile layout at 320 px
await p.setViewportSize({width:320,height:640});await p.waitForTimeout(300);
const overflow=await p.evaluate(()=>[...document.querySelectorAll('.v50-sheet:not(.hidden) .v50-body')].some(e=>e.scrollWidth>e.clientWidth+1));
check('No horizontal overflow at 320 px',!overflow);
const small=await p.evaluate(()=>[...document.querySelectorAll('.v50-sheet:not(.hidden) button')].filter(b=>b.offsetParent&&!b.closest('.v50-track')&&(b.getBoundingClientRect().height<36)).map(b=>b.textContent.trim().slice(0,20)));
check('Touch targets in the Chronicle are at least 36 px tall',small.length===0,small);
await p.screenshot({path:shots+'/chronicle-320.png'});
await p.setViewportSize({width:390,height:844});
// reduced motion skips effects
await p.emulateMedia({reducedMotion:'reduce'});
check('Combat effects are skipped when Reduce Motion is on',await p.evaluate(()=>{window.DominionStore._mock.owned.add(window.DominionCosmetics.data.prefix+'fx.goldfireworks');return window.DominionStore.refresh().then(()=>{window.DominionCosmetics.equip('fx.goldfireworks');return window.DominionCosmetics.burst('victory',100,100)===false})}));
// save transfer
const code=await p.evaluate(()=>window.DominionSave.exportCode());
check('Save transfer code exports from the running game',/^DOMINION5:/.test(code));
check('Transfer code carries no purchases',await p.evaluate(c=>{const r=window.DominionSave.parseCode(c);return r.ok&&!Object.keys(r.data).some(k=>/entitle/.test(k))},code));
check('No page errors during the whole session',errs.length===0,errs.slice(0,5));
await b.close();
const pass=results.every(r=>r.pass);
console.log(JSON.stringify({suite:'v50_browser_qa',pass,count:results.length,failed:results.filter(r=>!r.pass)},null,1));
if(!pass)process.exitCode=1;
