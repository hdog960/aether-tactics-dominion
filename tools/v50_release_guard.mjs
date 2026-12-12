// Dominion v5.0 release guard: hard stops for the release-candidate rules.
import fs from 'node:fs';
import crypto from 'node:crypto';
const read=f=>fs.readFileSync(f,'utf8');
const checks=[],check=(name,pass,detail)=>checks.push({name,pass:!!pass,detail:pass?undefined:detail});
const html=read('index.html'),alt=read('v30.html'),qa=read('qa-v39.html'),sw=read('sw.js');
const eng=read('v45-engine.js'),store=read('v50-store.js'),cos=read('v50-cosmetics.js'),ui=read('v50-ui.js'),chron=read('v50-chronicle.js'),net=read('v30-net.js');
// Scripts the public entrypoints actually load (historical files stay in the repo but never ship).
const prodJs=[...new Set([...html.matchAll(/src="\.\/([^"?]+\.(?:m?js))/g),...alt.matchAll(/src="\.\/([^"?]+\.(?:m?js))/g)].map(m=>m[1]))];

check('Production and QA engines byte-identical',eng===read('v45-qa-engine.js'));
check('Production and QA renderers byte-identical',read('v45-scene.js')===read('v45-qa-scene.js'));
const remote=prodJs.filter(f=>/import\(\s*['"`]https?:/.test(read(f)));
check('No production script imports code from the network (App Review 2.5.2, D-001)',!remote.length,remote);
check('Duel transport loads the bundled, checksummed Trystero',net.includes("import('./vendor/trystero-0.26.0.min.mjs')")&&fs.existsSync('vendor/TRYSTERO_LICENSE.txt')&&
 read('vendor/SHA256SUMS').split('\n').filter(Boolean).every(l=>{const [h,f]=l.trim().split(/\s+/);return crypto.createHash('sha256').update(fs.readFileSync('vendor/'+f)).digest('hex')===h}));
check('All entrypoints load the v5 modules, save guard before the engine',[html,alt,qa].every(h=>{
 const g=h.indexOf('v50-save-transfer.js'),e=Math.max(h.indexOf('v45-engine.js'),h.indexOf('v45-qa-engine.js'));
 return g>0&&e>g&&['v50-diag.js','v50-cosmetics-data.js','v50-store.js','v50-cosmetics.js','v50-chronicle.js','v50-ads.js','v50-ui.js','v50-ui.css'].every(t=>h.includes(t))}));
check('No public page enables the purchase mock',![html,alt].some(h=>/DOMINION_STOREKIT_MOCK/.test(h)));
check('Purchase mock is locked to the isolated QA page and an explicit flag',/__qaIsolatedStorage===true&&window\.DOMINION_STOREKIT_MOCK===true&&\/qa-v39\\\.html\$\/\.test\(location\.pathname\)/.test(store));
check('Paid ownership is never read from local storage',!/localStorage/.test(store)&&!/entitlements-v50/.test(cos));
check('Prices are shown only from StoreKit (no catalogue prices in the UI)',!/\.price\b(?!Of)/.test(ui.replace(/S\.price\(/g,'').replace(/v50-price/g,'')),'v50-ui.js references a catalogue price');
check('Shop is hidden until the player has finished early battles',/MIN_MATCHES_FOR_SHOP=3/.test(ui)&&/shopOpen\(\)/.test(ui));
check('Purchase confirmation states cosmetic-only and one-time',/changes appearance only and gives no gameplay advantage/.test(ui)&&/not a subscription/.test(ui));
check('Restore Purchases is offered',/Restore Purchases/.test(ui)&&/restore\(\)/.test(store));
check('Owned permanent products are never purchased again',/if\(entitled\.has\(id\)\)return\{status:'owned'/.test(store));
check('Cosmetics module never touches battle rules',!/\.apply\(|S\.units|\.hp\s*=|\.atk\s*=|energy\[/.test(cos.replace(/prevSync\.apply\(this,arguments\)|prevGet\.apply\(this,arguments\)|prevCard\.apply\(this,arguments\)/g,'')));
check('Chronicle grants only through the bounded idempotent engine API',/v50Grant\('chron:'/.test(chron)&&/function v50Grant\(grantId,g\)/.test(eng)&&/Math\.min\(1000/.test(eng));
check('Premium Chronicle track carries no gold, XP or cards',!/premiumReward[\s\S]{0,600}(gold|xp|copies):/.test(chron.slice(chron.indexOf('function premiumReward'),chron.indexOf('function tierOfPremiumItem'))));
for(const k of['aether-dominion-profile-v21','aether-dominion-v04','aether-dominion-deck-v20','aether-dominion-loadouts-v452'])
 check('Player save key preserved: '+k,eng.includes(k));
// cosmetics data and assets
const w={};new Function('window',read('v50-cosmetics-data.js'))(w);const D=w.DOMINION_COSMETICS_DATA;
const count=c=>D.items.filter(i=>i.cat===c).length;
const targets={cardback:24,cardart:30,battlefield:8,portrait:20,frame:24,effect:12};
check('Launch cosmetic targets met (118 minimum)',Object.entries(targets).every(([c,n])=>count(c)>=n),Object.fromEntries(Object.keys(targets).map(c=>[c,count(c)])));
const allowed=new Set(['id','cat','name','free','unlock','pass','season','founder','product','price','card','theme','slot','img','thumb','sprite','ground','fx','animated']);
const extra=D.items.flatMap(i=>Object.keys(i).filter(k=>!allowed.has(k)).map(k=>i.id+'.'+k));
check('Cosmetic entries carry no gameplay fields',!extra.length,extra.slice(0,5));
const man=JSON.parse(read('art/cosmetics/manifest.json'));
const bad=Object.values(man.assets).filter(a=>!fs.existsSync(a.path)||crypto.createHash('sha256').update(fs.readFileSync(a.path)).digest('hex').slice(0,16)!==a.sha);
check('Every cosmetic asset exists and matches its manifest hash',!bad.length,bad.slice(0,5).map(a=>a.path));
check('Every image referenced by the catalogue exists',D.items.filter(i=>i.img).every(i=>fs.existsSync(i.img.split('?')[0])));
const ids=new Set(D.items.map(i=>i.id));
check('Every product grants existing items and ids are unique',D.products.every(p=>p.grants.length&&p.grants.every(g=>ids.has(g)))&&new Set(D.products.map(p=>p.id)).size===D.products.length);
check('Founder\'s Collection contains the six roadmap rewards',(()=>{const f=D.products.find(p=>p.kind==='founder');const cats=f.grants.map(g=>D.items.find(i=>i.id===g).cat);
 return['title','cardback','battlefield','frame','effect'].every(c=>cats.includes(c))&&cats.filter(c=>c==='cardart').length===3})());
check('Twelve season passes, one per season',D.products.filter(p=>p.kind==='pass').length===12);
// service worker
const assets=JSON.parse(sw.match(/const ASSETS=(\[.*?\]);/s)[1].replace(/'/g,'"'));
check('PWA cache renamed for v5.0',/const CACHE='aether-dominion-v500-rc/.test(sw));
check('PWA precaches every v5 module and the bundled transport',['v50-diag.js','v50-save-transfer.js','v50-cosmetics-data.js','v50-store.js','v50-cosmetics.js','v50-chronicle.js','v50-ui.js','v50-ui.css','vendor/trystero-0.26.0.min.mjs','v45-engine.js?v=500','v45-scene.js?v=500','v30-net.js?v=500'].every(t=>assets.some(a=>a.includes(t))));
check('Every precached file exists',assets.every(a=>fs.existsSync(a.replace(/^\.\//,'').split('?')[0]||'index.html')));
const ads=read('v50-ads.js');
check('Ads: player-initiated only, capped at 5 per day, never in battle or duel',/DAILY_CAP=5/.test(ads)&&/Ads are never shown during a battle/.test(ads)&&/s\.mode==='online'\|\|s\.mode==='duel'/.test(ads)&&!/interstitial|banner/i.test(ads.replace(/no banners, no interstitials/,'')));
check('Ads: reward only after the SDK reports it earned, idempotent grant id',/r\.rewarded!==true/.test(ads)&&/v50Grant\(gid/.test(ads));
check('Ads: the web build never shows or simulates ads',/mode=plugin\(\)\?'native':mockAllowed\(\)\?'mock':'unavailable'/.test(ads)&&/qa-v39\\\.html\$/.test(ads));
const pass=checks.every(c=>c.pass);
console.log(JSON.stringify({guard:'v50_release_guard',pass,count:checks.length,failed:checks.filter(c=>!c.pass)},null,1));
if(!pass)process.exitCode=1;
