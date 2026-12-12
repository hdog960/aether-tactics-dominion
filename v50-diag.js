// Dominion v5.0 — on-device diagnostics (roadmap 6.4, 9.2).
// A small ring buffer of technical events: script errors, purchase/ad/cosmetic
// failures, network state changes. It never leaves the device unless the player
// copies it from the profile screen. It contains no names, saves, codes, tokens,
// payment details or URLs with query strings.
(function(){
'use strict';
const KEY='aether-dominion-diag-v50',MAX=200;
let buf=[];try{const b=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(b))buf=b.slice(-MAX)}catch(e){}
let dirty=false;
const clean=v=>String(v==null?'':v).replace(/https?:\/\/[^\s)]+/g,u=>{try{const x=new URL(u);return x.origin+x.pathname.split('/').slice(-1)[0]}catch(e){return'[url]'}})
 .replace(/DOMINION5:[A-Za-z0-9_\-.]+/g,'[transfer-code]').replace(/[A-Za-z0-9+/_-]{40,}/g,'[redacted]').slice(0,180);
function record(area,kind,detail){
 buf.push({t:Date.now(),a:clean(area).slice(0,16),k:clean(kind).slice(0,40),d:clean(detail)});
 if(buf.length>MAX)buf=buf.slice(-MAX);
 if(!dirty){dirty=true;setTimeout(()=>{dirty=false;try{localStorage.setItem(KEY,JSON.stringify(buf))}catch(e){}},500)}
}
function report(){
 let ver='5.0';const nav=navigator||{};
 const head=['Aether Tactics: Dominion '+ver+' diagnostics',
  'Generated: '+new Date().toISOString(),
  'Platform: '+(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform()?'iOS app':'web')+' · '+clean((nav.userAgent||'').replace(/\([^)]*\)/,'(device)')),
  'Screen: '+innerWidth+'×'+innerHeight+' @'+(window.devicePixelRatio||1)+'x','Events: '+buf.length,''];
 return head.concat(buf.map(e=>new Date(e.t).toISOString().slice(5,19)+' '+e.a+' '+e.k+(e.d?' · '+e.d:''))).join('\n');
}
window.addEventListener('error',e=>record('script','error',(e.message||'')+' @'+clean((e.filename||'').split('/').pop())+':'+(e.lineno||0)));
window.addEventListener('unhandledrejection',e=>record('script','rejection',e.reason&&(e.reason.message||e.reason)));
window.addEventListener('online',()=>record('net','online'));window.addEventListener('offline',()=>record('net','offline'));
document.addEventListener('visibilitychange',()=>record('app',document.hidden?'background':'foreground'));
window.DominionDiag={record,report,clear(){buf=[];try{localStorage.removeItem(KEY)}catch(e){}},count:()=>buf.length};
record('app','launch');
})();
