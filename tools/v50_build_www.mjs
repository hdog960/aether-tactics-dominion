// Build the self-contained web bundle for the native iOS app (roadmap 6.1).
// Copies only what index.html actually loads — scripts, styles, every art file those
// reference, the cosmetic art, the bundled transport — so the app is a complete game,
// not a website shortcut. QA pages, tools, docs and historical sources are excluded.
//   node tools/v50_build_www.mjs [outDir=www]
import fs from 'node:fs';
import path from 'node:path';
const out=process.argv[2]||'www';
const read=f=>fs.readFileSync(f,'utf8');
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
const files=new Set(['manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png']);
let html=read('index.html');
// The app bundles its files; it does not need (or register) the PWA service worker.
html=html.replace(/<script>if\('serviceWorker' in navigator\)[^<]*<\/script>/,'<script>window.DOMINION_NATIVE_BUNDLE=true</script>');
if(html.includes("navigator.serviceWorker.register"))throw Error('service worker registration not removed');
const refs=[...html.matchAll(/(?:src|href)="\.\/([^"?#]+)/g)].map(m=>m[1]);
refs.forEach(f=>files.add(f));
// Follow references inside scripts and styles: ./art/..., url(...), module imports.
const queue=[...files];const seen=new Set();
while(queue.length){
 const f=queue.shift();if(seen.has(f)||!fs.existsSync(f))continue;seen.add(f);
 if(!/\.(m?js|css)$/.test(f))continue;
 const s=read(f);
 for(const m of s.matchAll(/['"`(]\.?\/?((?:art|vendor)\/[A-Za-z0-9_\-./]+\.(?:png|jpe?g|webp|svg|mjs|js|json))/g)){if(!files.has(m[1])){files.add(m[1]);queue.push(m[1])}}
 for(const m of s.matchAll(/import\(\s*['"]\.\/([^'"]+)['"]\s*\)/g)){if(!files.has(m[1])){files.add(m[1]);queue.push(m[1])}}
}
// Everything the cosmetic catalogue and manifests may load at runtime.
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
walk('art/cosmetics').forEach(f=>files.add(f));
walk('vendor').forEach(f=>files.add(f));
// art files referenced with template prefixes (e.g. './art/ui-'+name) — include the family
for(const f of fs.readdirSync('art'))if(/^(ui-|units|cards|spells|battlefield|terrain|rift|riftfront|reference|panorama)/.test(f))files.add('art/'+f);
const missing=[];let bytes=0;
for(const f of [...files].sort()){
 if(!fs.existsSync(f)){missing.push(f);continue}
 const dst=path.join(out,f);fs.mkdirSync(path.dirname(dst),{recursive:true});
 if(f==='index.html')fs.writeFileSync(dst,html);else fs.copyFileSync(f,dst);
 bytes+=fs.statSync(dst).size;
}
fs.writeFileSync(path.join(out,'index.html'),html);
const report={out,files:files.size-missing.length,MB:+(bytes/1e6).toFixed(1),missing};
console.log(JSON.stringify(report));
if(missing.filter(f=>!/^art\/ui-$/.test(f)).length)process.exitCode=1;
