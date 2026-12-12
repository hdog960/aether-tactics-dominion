// Dominion v5.0 — Marketplace, Chronicle, commander identity and save transfer screens.
// Honest presentation rules (roadmap 3.8, principle 13): prices come only from StoreKit,
// every paid item says it is cosmetic, owned items are never offered again, nothing
// suggests that gameplay needs a purchase, and no purchase prompt appears before the
// player has finished a few battles.
(function(){
'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const C=()=>window.DominionCosmetics,ST=()=>window.DominionStore,CH=()=>window.DominionChronicle,SV=()=>window.DominionSave;
const MIN_MATCHES_FOR_SHOP=3;
const CAT_LABEL={cardback:'Card Back',cardart:'Card Appearance',battlefield:'Battlefield',portrait:'Portrait',frame:'Frame',effect:'Combat Effect',title:'Title',emblem:'Emblem',banner:'Banner'};
const TABS=[['featured','Featured'],['cardback','Card Backs'],['cardart','Card Art'],['battlefield','Battlefields'],['commander','Commander'],['effect','Effects'],['owned','Owned']];
let tab='featured',sheetEl=null,chronEl=null,detailEl=null,toastT=0;

function matches(){try{return window.AetherGame.profile().matches||0}catch(e){return 0}}
function shopOpen(){if(window.__qaIsolatedStorage===true&&window.DOMINION_QA_SHOP===true)return true;return matches()>=MIN_MATCHES_FOR_SHOP}
function priceOf(productId){const S=ST();if(!S)return null;if(S.mode==='unavailable')return null;return S.price(productId)}
function cardName(k){try{return window.AetherGame.cardName(k)}catch(e){return null}}

function el(tag,cls,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
function toast(msg){let t=$('#v50-toast');if(!t){t=el('div','v50-toast');t.id='v50-toast';t.setAttribute('role','status');($('#game')||document.body).appendChild(t)}
 t.textContent=msg;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),3200)}

// ---------------------------------------------------------------- hall entries
function hall(){
 const home=$('#home-screen');if(!home||$('#v50-hall'))return;
 const box=el('div','v50-hall');box.id='v50-hall';
 box.innerHTML=`<div class="hall-section-title">THE DOMINION</div>
 <div class="hall-shortcuts v50-hall-grid">
  <button type="button" id="v50-open-chronicle">📜 <strong>CHRONICLE</strong><small id="v50-hall-season">Monthly season</small></button>
  <button type="button" id="v50-open-market">◆ <strong>MARKETPLACE</strong><small>Cosmetics &amp; your collection</small></button>
 </div>`;
 const foot=home.querySelector('.hall-footnote');home.insertBefore(box,foot||null);
 box.querySelector('#v50-open-chronicle').onclick=openChronicle;
 box.querySelector('#v50-open-market').onclick=()=>openMarket(shopOpen()?'featured':'owned');
 refreshHall();
}
function refreshHall(){
 const s=$('#v50-hall-season');if(!s||!CH())return;
 try{const v=CH().view();s.textContent=v.season.name+' · Tier '+v.tier+'/30'+(v.claimable?' · '+v.claimable+' to claim':'')}catch(e){}
 const m=$('#v50-open-market small');if(m)m.textContent=shopOpen()?'Cosmetics & your collection':'Your collection';
}

// ---------------------------------------------------------------- shared sheet
function sheet(id,title,onClose){
 const game=$('#game')||document.body;let s=document.getElementById(id);
 if(!s){s=el('section','v50-sheet hidden');s.id=id;s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');s.setAttribute('aria-label',title);
  s.innerHTML=`<div class="v50-panel"><header class="v50-head"><h2>${esc(title)}</h2><button type="button" class="v50-close" aria-label="Close">✕</button></header><div class="v50-body"></div></div>`;
  s.querySelector('.v50-close').onclick=()=>{s.classList.add('hidden');onClose&&onClose()};
  s.addEventListener('click',e=>{if(e.target===s){s.classList.add('hidden');onClose&&onClose()}});
  game.appendChild(s)}
 return s;
}

// ---------------------------------------------------------------- marketplace
function itemStatus(it){
 const c=C();if(!c)return{label:'',kind:''};
 if(c.owns(it.id)){
  const eq=it.cat==='cardart'?c.equippedArt(it.card)===it.id:c.equipped(it.cat==='effect'?'effect.'+it.slot:it.cat)===it.id;
  return{label:eq?'Equipped':'Owned',kind:eq?'equipped':'owned'};
 }
 if(it.free)return{label:'Earn free',kind:'free'};
 if(it.pass)return{label:'Season',kind:'pass'};
 if(it.founder)return{label:"Founder's",kind:'founder'};
 const p=priceOf(it.product);return{label:p||(ST()&&ST().mode==='unavailable'?'iPhone app':'—'),kind:'price'};
}
function thumb(it){
 const img=it.thumb||it.img;
 if(!img){
  if(it.cat==='title')return`<div class="v50-thumb v50-title-thumb">“${esc(it.name)}”</div>`;
  return`<div class="v50-thumb"></div>`;
 }
 return`<div class="v50-thumb v50-t-${it.cat}"><img loading="lazy" decoding="async" alt="" src="${esc(img)}"></div>`;
}
function tile(it){
 const st=itemStatus(it);const isNew=C()&&C().isNew(it.id);
 return`<button type="button" class="v50-tile" data-id="${esc(it.id)}">${thumb(it)}<span class="v50-name">${esc(it.name)}</span>
  <span class="v50-badge v50-${st.kind}">${esc(st.label)}</span>${isNew?'<span class="v50-new">NEW</span>':''}</button>`;
}
function grid(list){return`<div class="v50-grid">${list.map(tile).join('')}</div>`}
function storeNote(){
 const S=ST();if(!S)return'';
 if(S.mode==='unavailable')return`<p class="v50-note">Purchases are available in the iPhone app. Every card, mission and mode in Dominion is free; the Marketplace only changes how things look.</p>`;
 if(S.lastError())return`<p class="v50-note">The App Store is not reachable right now. Your owned items still work.</p>`;
 return`<p class="v50-note">Everything here is cosmetic: it never changes cards, battles or rewards.</p>`;
}
function founderCard(){
 const S=ST(),D=C().data,pid=D.prefix+'founders';const items=S?S.grantsOf(pid).map(id=>C().catalogue[id]).filter(Boolean):[];
 const owned=S&&S.entitled(pid);const price=priceOf(pid);
 return`<article class="v50-feature v50-founder"><div class="v50-feature-art"><img alt="" src="${esc((C().catalogue['cb.founder']||{}).img||'')}"></div>
  <div><h3>Founder's Collection</h3><p>A one-time thank-you for supporting Dominion. Cosmetic only.</p>
  <ul>${items.map(i=>`<li>${esc(i.name)} <small>${esc(CAT_LABEL[i.cat]||'')}</small></li>`).join('')}</ul>
  ${owned?'<span class="v50-badge v50-owned">Owned — thank you!</span>':`<button type="button" class="v50-buy" data-product="${esc(pid)}" ${shopOpen()&&price?'':'disabled'}>${esc(price?price:(S&&S.mode==='unavailable'?'Available in the iPhone app':'Unavailable'))}</button>`}</div></article>`;
}
function bundleCards(){
 const S=ST(),D=C().data;
 return D.products.filter(p=>p.kind==='bundle').map(p=>{
  const items=p.grants.map(id=>C().catalogue[id]).filter(Boolean),ownedN=items.filter(i=>C().owns(i.id)).length,owned=S&&S.entitled(p.id);const price=priceOf(p.id);
  return`<article class="v50-feature"><div class="v50-bundle-row">${items.map(i=>thumb(i)).join('')}</div><div><h3>${esc(p.name)}</h3>
   <ul>${items.map(i=>`<li>${esc(i.name)} <small>${esc(CAT_LABEL[i.cat])}${C().owns(i.id)?' · owned':''}</small></li>`).join('')}</ul>
   ${ownedN&&!owned?`<p class="v50-warn">You already own ${ownedN} of ${items.length} items in this bundle. The bundle price does not change.</p>`:''}
   ${owned?'<span class="v50-badge v50-owned">Owned</span>':`<button type="button" class="v50-buy" data-product="${esc(p.id)}" ${shopOpen()&&price?'':'disabled'}>${esc(price||'—')}</button>`}</div></article>`}).join('');
}
function renderMarket(){
 const s=sheetEl,body=s.querySelector('.v50-body'),c=C();if(!c)return;
 const tabs=(shopOpen()?TABS:TABS.filter(t=>t[0]==='owned'||t[0]!=='featured')).map(([k,l])=>`<button type="button" role="tab" aria-selected="${k===tab}" data-tab="${k}" class="${k===tab?'on':''}">${l}</button>`).join('');
 let content='';
 const all=c.data.items;
 if(tab==='featured'&&shopOpen()){
  const v=CH()&&CH().view();
  content=founderCard()+(v?`<article class="v50-feature v50-season-feature"><img alt="" src="${esc((c.catalogue['bn.s.'+v.theme]||{}).img||'')}"><div><h3>${esc(v.season.name)}</h3><p>This month's Chronicle. Free rewards for everyone; the premium track adds cosmetics.</p><button type="button" class="v50-secondary" data-open="chronicle">Open the Chronicle</button></div></article>`:'')+bundleCards();
 }else if(tab==='owned'){
  const groups=['cardback','cardart','battlefield','portrait','frame','title','emblem','banner','effect'];
  content=groups.map(g=>{const l=all.filter(i=>i.cat===g&&c.owns(i.id));return l.length?`<h3 class="v50-group">${esc(CAT_LABEL[g])}s</h3>`+grid(l):''}).join('')+
   `<div class="v50-restore"><button type="button" class="v50-secondary" id="v50-restore">Restore Purchases</button><small>${esc(ownedReference())}</small></div>`;
 }else if(tab==='commander'){
  content=['portrait','frame','title','emblem','banner'].map(g=>`<h3 class="v50-group">${esc(CAT_LABEL[g])}s</h3>`+grid(all.filter(i=>i.cat===g))).join('');
 }else{
  content=grid(all.filter(i=>i.cat===tab));
 }
 body.innerHTML=`<nav class="v50-tabs" role="tablist">${tabs}</nav>${storeNote()}<div class="v50-content">${content}</div>`;
 body.querySelectorAll('.v50-tabs button').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;renderMarket()});
 body.querySelectorAll('.v50-tile').forEach(b=>b.onclick=()=>openDetail(b.dataset.id));
 body.querySelectorAll('.v50-buy').forEach(b=>b.onclick=()=>confirmBuy(b.dataset.product));
 body.querySelectorAll('[data-open="chronicle"]').forEach(b=>b.onclick=()=>{s.classList.add('hidden');openChronicle()});
 const r=body.querySelector('#v50-restore');if(r)r.onclick=async()=>{r.disabled=true;const res=await ST().restore();toast(res.message);r.disabled=false;renderMarket()};
}
function ownedReference(){const S=ST();if(!S||S.mode==='unavailable')return'Purchases made in the iPhone app are restored from your Apple Account.';
 const n=S.ownedProducts().length;return n?n+' purchase'+(n>1?'s':'')+' on this Apple Account. Your full purchase history is in Settings › Apple Account › Media & Purchases.':'No purchases on this Apple Account.'}
function openMarket(t){sheetEl=sheet('v50-market','Dominion Marketplace',refreshHall);tab=t||tab;renderMarket();sheetEl.classList.remove('hidden');sheetEl.querySelector('.v50-close').focus()}

// ---------------------------------------------------------------- item detail
function preview(it){
 const c=C();
 if(it.cat==='cardart'){const nm=cardName(it.card)||'';return`<div class="v50-card-preview"><img alt="" src="${esc(it.img)}"><span>${esc(nm)}</span></div><p class="v50-small">Changes how ${esc(nm||'this card')} looks in your hand, deck and Grimoire. Its rules and stats are unchanged.</p>`}
 if(it.cat==='cardback')return`<div class="v50-back-preview${it.animated?' v50-anim':''}"><img alt="" src="${esc(it.img)}"></div>`;
 if(it.cat==='battlefield')return`<div class="v50-bf-preview"><img alt="" src="${esc(it.img)}"></div><p class="v50-small">Replaces the painted backdrop behind the board. Tiles, terrain, hazards and units are unchanged.</p>`;
 if(it.cat==='portrait'||it.cat==='frame'){
  const p=it.cat==='portrait'?it:c.catalogue[c.equipped('portrait')],f=it.cat==='frame'?it:c.catalogue[c.equipped('frame')];
  return`<div class="v50-id-preview"><img class="p" alt="" src="${esc(p&&p.img||'')}"><img class="f" alt="" src="${esc(f&&f.img||'')}"></div>`;
 }
 if(it.cat==='effect')return`<div class="v50-fx-preview"><img alt="" src="${esc(it.img)}"></div><p class="v50-small">Plays briefly ${({summon:'when you summon a creature',spell:'when you cast a spell',defeat:'when you defeat an enemy creature',victory:'when you win a battle'})[it.slot]}. It never covers the board for long and is skipped when Reduce Motion is on.</p>`;
 if(it.cat==='title')return`<div class="v50-title-preview">“${esc(it.name)}”</div>`;
 if(it.img)return`<div class="v50-misc-preview v50-t-${it.cat}"><img alt="" src="${esc(it.img)}"></div>`;
 return'';
}
function openDetail(id){
 const c=C(),it=c.catalogue[id];if(!it)return;c.markSeen(id);
 const owned=c.owns(id),st=itemStatus(it);
 let action='';
 if(owned){
  const eq=st.kind==='equipped';
  action=(eq&&!(it.unlock&&it.unlock.default))?`<button type="button" class="v50-secondary" data-act="unequip">Unequip</button>`:eq?'':`<button type="button" class="v50-buy" data-act="equip">Equip</button>`;
 }else if(it.product&&shopOpen()){
  const p=priceOf(it.product);action=`<button type="button" class="v50-buy" data-product="${esc(it.product)}" ${p?'':'disabled'}>${esc(p||(ST().mode==='unavailable'?'Available in the iPhone app':'Unavailable'))}</button>`;
 }else{action=''}
 detailEl=sheet('v50-detail',it.name);
 detailEl.querySelector('h2').textContent=it.name;
 detailEl.querySelector('.v50-body').innerHTML=`<div class="v50-detail">${preview(it)}<p class="v50-kind">${esc(CAT_LABEL[it.cat]||'')} · ${esc(st.label)}</p><p class="v50-source">${esc(c.unlockText(it))}</p><div class="v50-actions">${action}</div></div>`;
 const b=detailEl.querySelector('[data-act="equip"]');if(b)b.onclick=()=>{const r=c.equip(id);toast(r.ok?it.name+' equipped':r.error);openDetail(id);sheetEl&&!sheetEl.classList.contains('hidden')&&renderMarket()};
 const u=detailEl.querySelector('[data-act="unequip"]');if(u)u.onclick=()=>{c.unequip(it.cat==='cardart'?it.card:it.cat==='effect'?'effect.'+it.slot:it.cat);toast(it.name+' unequipped');openDetail(id);sheetEl&&renderMarket()};
 const p=detailEl.querySelector('[data-product]');if(p)p.onclick=()=>confirmBuy(p.dataset.product);
 detailEl.classList.remove('hidden');
}

// ---------------------------------------------------------------- purchase confirmation
let confirming=false;
function confirmBuy(productId){
 const S=ST(),prod=S&&S.products[productId];if(!prod||confirming)return;
 if(S.entitled(productId)){toast('You already own this.');return}
 const price=S.price(productId);if(!price){toast(S.mode==='unavailable'?'Purchases are available in the iPhone app.':'This item is not available right now.');return}
 const items=prod.grants.map(id=>C().catalogue[id]).filter(Boolean);
 const d=sheet('v50-confirm','Confirm purchase');
 d.querySelector('.v50-body').innerHTML=`<div class="v50-confirm"><h3>${esc(prod.name)}</h3><p class="v50-price">${esc(price)}</p>
  <p>${items.length>1?'Includes '+items.length+' cosmetic items.':'Cosmetic item.'} It changes appearance only and gives no gameplay advantage. ${prod.kind==='pass'?'One-time purchase, not a subscription: this season’s premium rewards stay unlocked whenever it returns.':'One-time purchase. You can restore it on a new device with Restore Purchases.'}</p>
  <div class="v50-actions"><button type="button" class="v50-secondary" data-act="cancel">Cancel</button><button type="button" class="v50-buy" data-act="ok">Continue to App Store</button></div></div>`;
 d.querySelector('[data-act="cancel"]').onclick=()=>d.classList.add('hidden');
 d.querySelector('[data-act="ok"]').onclick=async e=>{
  if(confirming)return;confirming=true;e.target.disabled=true;e.target.textContent='Waiting for the App Store…';
  const r=await S.buy(productId);confirming=false;d.classList.add('hidden');toast(r.message);
  if(sheetEl&&!sheetEl.classList.contains('hidden'))renderMarket();if(detailEl&&!detailEl.classList.contains('hidden'))detailEl.classList.add('hidden');
  if(chronEl&&!chronEl.classList.contains('hidden'))renderChronicle();
 };
 d.classList.remove('hidden');
}

// ---------------------------------------------------------------- Chronicle
function rewardText(r){
 if(!r)return'';const c=C(),p=[];
 if(r.cosmetic){const it=c.catalogue[r.cosmetic];p.push(it?it.name:r.cosmetic)}
 if(r.gold)p.push(r.gold+' gold');if(r.xp)p.push(r.xp+' XP');
 if(r.copies)for(const [k,n] of Object.entries(r.copies))p.push(n+'× '+(cardName(k)||'card'));
 if(r.lustre)p.push(r.lustre+' lustre');return p.join(' + ');
}
function rewardIcon(r){const it=r&&r.cosmetic&&C().catalogue[r.cosmetic];if(it&&it.img)return`<img alt="" src="${esc(it.thumb||it.img)}">`;if(it)return'<b>“”</b>';return r&&r.gold?'<b>◈</b>':r&&r.xp?'<b>✦</b>':r&&r.copies?'<b>▤</b>':'<b>✧</b>'}
function countdown(ms,now){const s=Math.max(0,ms-now)/1000,d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);return d?d+'d '+h+'h':h?h+'h '+m+'m':m+'m'}
function challengeRows(list,now,reset){return list.map(ch=>`<li class="${ch.done?'done':''}"><span>${esc(ch.text)}</span><b>${ch.done?'✓':Math.min(ch.have,ch.need)+'/'+ch.need}</b><em>+${ch.xp}</em></li>`).join('')+(reset?`<li class="v50-reset">New challenges in ${countdown(reset,now)}</li>`:'')}
function renderChronicle(){
 const ch=CH(),c=C();if(!ch||!c)return;const v=ch.view();
 const banner=c.catalogue['bn.s.'+v.theme],days=countdown(v.end,v.now);
 const pid=c.data.prefix+'pass.'+v.theme,price=priceOf(pid);
 const col=(n)=>{const f=v.free[n-1],p=v.premiumTrack[n-1],reached=v.best>=n;
  return`<div class="v50-tier${reached?' reached':''}"><span class="v50-tn">${n}</span>
   <button type="button" class="v50-rw free${f.claimed?' claimed':''}" data-claim="free" data-tier="${n}" ${reached&&!f.claimed?'':'disabled'} title="${esc(rewardText(f.reward))}">${rewardIcon(f.reward)}<small>${esc(rewardText(f.reward))}</small></button>
   <button type="button" class="v50-rw prem${p.claimed?' claimed':''}${v.premium?'':' locked'}" data-claim="premium" data-tier="${n}" ${reached&&v.premium&&!p.claimed&&!p.reward.cosmetic?'':'disabled'} title="${esc(rewardText(p.reward))}">${rewardIcon(p.reward)}<small>${esc(rewardText(p.reward))}${p.reward.cosmetic&&reached&&v.premium?' ✓':''}</small></button></div>`};
 const body=chronEl.querySelector('.v50-body');
 body.innerHTML=`<div class="v50-season-banner" style="background-image:url('${esc(banner&&banner.img||'')}')"><span class="v50-kicker">THE DOMINION CHRONICLE</span><h3>${esc(v.season.name)}</h3><p>Ends in ${days} · ${new Date(v.end).toLocaleDateString(undefined,{month:'long',day:'numeric'})}</p></div>
  ${v.clock==='rewound'?'<p class="v50-note">Your device clock looks earlier than the last confirmed time. Seasons follow the last confirmed date until your clock is corrected.</p>':''}
  <div class="v50-progress"><div><b>Tier ${v.tier}</b> / 30</div><div class="v50-bar"><i style="width:${v.tier>=30?100:Math.round((v.xp%v.tierXp)/v.tierXp*100)}%"></i></div><small>${v.tier>=30?'Track complete!':(v.tierXp-v.xp%v.tierXp)+' XP to tier '+(v.tier+1)} · Battle XP left today: ${v.matchXpLeft} battles</small></div>
  ${v.claimable?`<button type="button" class="v50-buy v50-claimall" id="v50-claimall">Claim ${v.claimable} reward${v.claimable>1?'s':''}</button>`:''}
  <div class="v50-track-labels"><span>FREE</span><span>PREMIUM${v.premium?' ✓':''}</span></div>
  <div class="v50-track" tabindex="0" aria-label="Season reward track">${Array.from({length:30},(_,i)=>col(i+1)).join('')}</div>
  ${v.premium?'':(shopOpen()?`<div class="v50-pass"><p><b>Premium track</b> — ${esc(v.season.premiumTitle)} title, card back, card appearance and more. Cosmetic only, one-time purchase (not a subscription); unlocks every premium tier you have already reached.</p><button type="button" class="v50-buy" data-product="${esc(pid)}" ${price?'':'disabled'}>${esc(price||(ST()&&ST().mode==='unavailable'?'Available in the iPhone app':'Unavailable'))}</button></div>`:'')}
  <h3 class="v50-group">Daily challenges</h3><ul class="v50-ch">${challengeRows(v.daily,v.now,v.dailyReset)}</ul>
  <h3 class="v50-group">Weekly challenges</h3><ul class="v50-ch">${challengeRows(v.weekly,v.now,v.weeklyReset)}</ul>
  <h3 class="v50-group">Season objectives</h3><ul class="v50-ch">${challengeRows(v.objectives.map(o=>({...o,have:o.have||0})),v.now,0)}</ul>
  <h3 class="v50-group">Archive</h3><p class="v50-small">Seasons return every year. Owned premium seasons can keep progressing here: focus one and it earns half of your Chronicle XP.</p>
  <ul class="v50-archive">${v.archive.map(a=>`<li><span>${esc(a.name)}</span><small>Best tier ${a.best}${a.premium?' · Premium':''}</small>${a.claimable?`<button type="button" class="v50-secondary" data-arch-claim="${esc(a.theme)}">Claim ${a.claimable}</button>`:''}${a.premium?`<button type="button" class="v50-secondary" data-focus="${esc(a.theme)}">${v.archiveFocus&&v.archiveFocus.theme===a.theme?'Focused ✓':'Focus'}</button>`:''}</li>`).join('')}</ul>
  ${v.history.length?`<h3 class="v50-group">Your seasons</h3><ul class="v50-archive">${v.history.slice(0,12).map(h=>`<li><span>${esc(h.cycle)} · ${esc((ch.SEASONS.find(s=>s.theme===h.theme)||{}).name)}</span><small>Tier ${h.tier}</small></li>`).join('')}</ul>`:''}`;
 body.querySelectorAll('[data-claim]').forEach(b=>b.onclick=()=>{const r=ch.claim(v.theme,b.dataset.claim,+b.dataset.tier);toast(r.ok?'Claimed: '+rewardText(r.reward):r.error);renderChronicle()});
 const all=body.querySelector('#v50-claimall');if(all)all.onclick=()=>{const r=ch.claimAll(v.theme);toast('Claimed '+r.length+' reward'+(r.length===1?'':'s'));renderChronicle()};
 body.querySelectorAll('[data-product]').forEach(b=>b.onclick=()=>confirmBuy(b.dataset.product));
 body.querySelectorAll('[data-focus]').forEach(b=>b.onclick=()=>{const r=ch.setArchiveFocus(v.archiveFocus&&v.archiveFocus.theme===b.dataset.focus?null:b.dataset.focus);if(r.error)toast(r.error);renderChronicle()});
 body.querySelectorAll('[data-arch-claim]').forEach(b=>b.onclick=()=>{const r=ch.claimAll(b.dataset.archClaim);toast('Claimed '+r.length);renderChronicle()});
 const tr=body.querySelector('.v50-track');if(tr){const cur=tr.children[Math.max(0,v.tier-1)];if(cur)tr.scrollLeft=Math.max(0,cur.offsetLeft-40)}
}
function openChronicle(){chronEl=sheet('v50-chronicle','Dominion Chronicle',refreshHall);renderChronicle();chronEl.classList.remove('hidden');chronEl.querySelector('.v50-close').focus()}

// ---------------------------------------------------------------- commander identity + save transfer (profile panel)
function profileSections(){
 const body=$('#player-profile .profile-body');if(!body||$('#v50-identity'))return;
 const id=el('section','v50-identity');id.id='v50-identity';
 const st=el('section','v50-transfer');st.id='v50-transfer';
 const first=body.firstElementChild;body.insertBefore(id,first?first.nextSibling:null);body.appendChild(st);
 renderIdentity();renderTransfer();
}
function renderIdentity(){
 const box=$('#v50-identity'),c=C();if(!box||!c)return;
 const g=s=>c.catalogue[c.equipped(s)]||{};const lv=c.lustreLevel();
 box.innerHTML=`<div class="v50-id-card" style="background-image:url('${esc(g('banner').img||'')}')"><div class="v50-id-preview small lustre-${lv}"><img class="p" alt="" src="${esc(g('portrait').img||'')}"><img class="f" alt="" src="${esc(g('frame').img||'')}"></div>
  <div><span class="v50-kicker">${esc(g('title').name||'Commander')}</span><img class="v50-emblem" alt="" src="${esc(g('emblem').img||'')}"><small>Lustre ${lv}/10</small></div>
  <button type="button" class="v50-secondary" id="v50-customize">Customize</button></div>`;
 box.querySelector('#v50-customize').onclick=()=>openMarket('owned');
}
function renderTransfer(){
 const box=$('#v50-transfer');if(!box||!SV())return;
 const rec=SV().recoveries();
 box.innerHTML=`<h3 class="v50-group">Save transfer</h3><p class="v50-small">Copy a transfer code to move your progress to another device (for example from the web version to the iPhone app). Purchases are not part of the code; they restore from your Apple Account.</p>
  <div class="v50-actions"><button type="button" class="v50-secondary" id="v50-export">Create transfer code</button><button type="button" class="v50-secondary" id="v50-import">Enter a code</button></div>
  <div class="v50-actions"><button type="button" class="v50-secondary" id="v50-diag">Copy diagnostics</button></div>
  <textarea id="v50-code" class="v50-code hidden" rows="4" spellcheck="false" aria-label="Transfer code"></textarea><div id="v50-transfer-msg" class="v50-small" role="status"></div>
  ${rec.length?`<details class="v50-small"><summary>Recovery copies (${rec.length})</summary><ul>${rec.map((r,i)=>`<li>${esc(new Date(r.at).toLocaleString())} · ${esc(r.reason==='unreadable'?'unreadable save kept for support':'before '+r.reason.replace('before-',''))}${r.reason!=='unreadable'?` <button type="button" class="v50-link" data-restore="${i}">Restore</button>`:''}</li>`).join('')}</ul></details>`:''}`;
 const code=box.querySelector('#v50-code'),msg=box.querySelector('#v50-transfer-msg');
 box.querySelector('#v50-export').onclick=async()=>{code.classList.remove('hidden');code.readOnly=true;code.value=SV().exportCode({level:(window.AetherGame.profile()||{}).level});code.select();
  try{await navigator.clipboard.writeText(code.value);msg.textContent='Code copied. Paste it into Dominion on your other device.'}catch(e){msg.textContent='Select the code and copy it.'}};
 box.querySelector('#v50-diag').onclick=async()=>{const t=window.DominionDiag?window.DominionDiag.report():'Diagnostics unavailable';code.classList.remove('hidden');code.readOnly=true;code.value=t;code.select();
  try{await navigator.clipboard.writeText(t);msg.textContent='Diagnostics copied. They contain no personal data or saves.'}catch(e){msg.textContent='Select the text and copy it.'}};
 box.querySelector('#v50-import').onclick=()=>{
  if(code.classList.contains('hidden')||code.readOnly){code.classList.remove('hidden');code.readOnly=false;code.value='';code.focus();msg.textContent='Paste a code, then press “Enter a code” again.';return}
  const p=SV().parseCode(code.value);if(!p.ok){msg.textContent=p.error;return}
  const s=p.summary?`Level ${p.summary.level}, ${p.summary.gold} gold, ${p.summary.missions} missions`:'this save';
  if(!window.confirm('Replace the progress on this device with '+s+'? A recovery copy of your current progress is kept.'))return;
  const r=SV().importCode(code.value);msg.textContent=r.ok?'Imported. Reloading…':r.error;if(r.ok)setTimeout(()=>location.reload(),700)};
 box.querySelectorAll('[data-restore]').forEach(b=>b.onclick=()=>{if(!window.confirm('Restore this recovery copy? Your current progress will be kept as another recovery copy.'))return;const r=SV().restoreRecovery(+b.dataset.restore);msg.textContent=r.ok?'Restored. Reloading…':r.error;if(r.ok)setTimeout(()=>location.reload(),700)});
}

// ---------------------------------------------------------------- optional rewarded ads (iPhone app only)
const AD=()=>window.DominionAds;
function adsOn(){return AD()&&AD().mode!=='unavailable'&&shopOpen()}
function adButton(slot,label){const c=AD().canOffer(slot);return`<button type="button" class="v50-ad" data-ad="${slot}" ${c.ok?'':'disabled'} title="${esc(c.ok?'':c.reason)}">▶ <strong>${esc(label)}</strong><small>${esc(c.ok?'Optional ad · '+AD().REWARDS[slot].text:c.reason)}</small></button>`}
async function runAd(slot,btn){if(btn)btn.disabled=true;const r=await AD().watch(slot);toast(r.message);renderAds()}
function renderAds(){
 const home=$('#home-screen');let row=$('#v50-ads');
 if(!adsOn()){if(row)row.remove();const v=$('#v50-ad-victory');if(v)v.remove();const f=$('#v50-ad-forge');if(f)f.remove();return}
 if(home&&!row){row=el('div','v50-ads');row.id='v50-ads';const anchor=$('#v50-hall');home.insertBefore(row,anchor?anchor.nextSibling:null)}
 if(row){row.innerHTML=`<div class="hall-section-title">OPTIONAL BONUSES · ${AD().left()} LEFT TODAY</div><div class="v50-ad-row">${adButton('daily','Daily bonus')}${adButton('chest','Reward chest')}${adButton('lustre','Lustre')}</div>`;
  row.querySelectorAll('[data-ad]').forEach(b=>b.onclick=()=>runAd(b.dataset.ad,b))}
 const go=$('#gameover:not(.hidden) .modal');let v=$('#v50-ad-victory');
 if(go&&AD().canOffer('victory').ok){if(!v){v=el('div','v50-ad-victory');v.id='v50-ad-victory';go.appendChild(v)}
  const g=Math.max(10,Math.min(300,Math.round((AD().lastVictory().gold||0)*.5)));
  v.innerHTML=`<button type="button" class="v50-ad" data-ad="victory">▶ <strong>Optional: +${g} gold</strong><small>Watch a short ad. Your victory rewards are already yours.</small></button>`;
  v.querySelector('button').onclick=e=>runAd('victory',e.currentTarget)}
 else if(v)v.remove();
 const forge=$('#player-profile .profile-body');let f=$('#v50-ad-forge');
 if(forge){if(!f){f=el("div","v50-ad-forge");f.id="v50-ad-forge";const idc=$("#v50-identity");forge.insertBefore(f,idc?idc.nextSibling:forge.firstChild)}f.innerHTML=adButton('forge','Forge bonus');f.querySelector('button').onclick=e=>runAd('forge',e.currentTarget)}
}

// ---------------------------------------------------------------- card back on the deck counter
function deckBadge(){
 const label=$('.hand-label');if(!label||!C())return;
 let b=$('#v50-deckback');if(!b){b=el('img','v50-deckback');b.id='v50-deckback';b.alt='';b.setAttribute('aria-hidden','true');label.prepend(b)}
 const it=C().catalogue[C().equipped('cardback')];if(it&&b.src.indexOf(it.img)<0)b.src=it.img;
 b.classList.toggle('v50-anim',!!(it&&it.animated));
}

function boot(){
 hall();profileSections();deckBadge();renderAds();
 AD()&&AD().onChange(renderAds);
 const go=$('#gameover');if(go&&window.MutationObserver)new MutationObserver(renderAds).observe(go,{attributes:true,attributeFilter:['class']});
 C()&&C().onChange(()=>{deckBadge();renderIdentity();refreshHall()});
 ST()&&ST().onChange(()=>{renderIdentity();if(sheetEl&&!sheetEl.classList.contains('hidden'))renderMarket()});
 CH()&&CH().onChange(()=>{refreshHall();if(chronEl&&!chronEl.classList.contains('hidden'))renderChronicle()});
 const prof=$('#profile-open');if(prof)prof.addEventListener('click',()=>setTimeout(()=>{renderIdentity();renderTransfer()},0));
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshHall()});
 setInterval(refreshHall,60000);
}
window.DominionUI={openMarket,openChronicle,openDetail,renderMarket,renderChronicle};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else setTimeout(boot,0);
})();
