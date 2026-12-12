// Dominion v5.0 — save guard / export / import qualification (roadmap 1.3, 8.7).
import fs from 'node:fs';
const src=fs.readFileSync('v50-save-transfer.js','utf8');
function load(initial={},opts={}){
 const data=new Map(Object.entries(initial));let full=false;
 const localStorage={getItem:k=>data.has(k)?data.get(k):null,
  setItem(k,v){if(full&&!k.includes('recovery'))throw Error('QuotaExceededError');data.set(k,String(v))},removeItem:k=>data.delete(k)};
 const window={localStorage,...(opts.window||{})};
 new Function('window',src)(window);
 return {S:window.DominionSave,data,window,setFull(v){full=v}};
}
const results=[];const check=(name,ok,detail)=>results.push({name,pass:!!ok,detail});
const profile=(o={})=>JSON.stringify({version:1,level:7,xp:120,gold:880,matches:30,wins:19,copies:{v:9,r:4},levels:{v:3},claimed:{},campaign:{completed:['v1','v2'],stars:{},best:{}},...o});
const full={'aether-dominion-profile-v21':profile(),'aether-dominion-v04':JSON.stringify({mode:'ai',round:3}),
 'aether-dominion-deck-v20':JSON.stringify(['v','v','r']),'aether-dominion-loadouts-v452':JSON.stringify({slots:[]})};

// Round trip
{const a=load(full);const code=a.S.exportCode();
 const b=load({});const r=b.S.importCode(code);
 check('Round trip restores all four player save keys byte-for-byte',r.ok&&a.S.PLAYER_KEYS.every(k=>b.data.get(k)===full[k]),r);
 check('Import summary reports level, gold and missions',r.summary&&r.summary.level===7&&r.summary.gold===880&&r.summary.missions===2,r.summary);
 check('Export code has prefix and checksum',code.startsWith('DOMINION5:')&&/\.[0-9a-f]{8}$/.test(code));
 check('Code survives line breaks and spaces added by messaging apps',load({}).S.importCode(code.replace(/(.{60})/g,'$1\n ')).ok);}
// Damage
{const a=load(full);const code=a.S.exportCode();const mid=code.length>>1;
 const broken=code.slice(0,mid)+(code[mid]==='A'?'B':'A')+code.slice(mid+1);
 const b=load(full);const r=b.S.importCode(broken);
 check('One changed character is rejected by checksum',!r.ok&&/checksum/.test(r.error),r.error);
 check('Rejected import changes nothing',a.S.PLAYER_KEYS.every(k=>b.data.get(k)===full[k])&&!b.data.has(b.S.RECOVERY_KEY));
 check('Truncated code is rejected',!load({}).S.importCode(code.slice(0,40)).ok);
 check('Foreign text is rejected',/not a Dominion/.test(load({}).S.importCode('hello world').error));
 check('Oversized input is rejected',!load({}).S.importCode('DOMINION5:'+'A'.repeat(700000)+'.00000000').ok);}
// Version and validation
{const forge=(payload)=>{const S=load({}).S;const body=Buffer.from(JSON.stringify(payload)).toString('base64url');return'DOMINION5:'+body+'.'+S.checksum(body)};
 const newer=forge({format:'dominion-save-transfer',version:2,data:{}});
 check('Code from a newer format asks the player to update',/newer version/.test(load({}).S.importCode(newer).error));
 const badGold=forge({format:'dominion-save-transfer',version:1,data:{'aether-dominion-profile-v21':profile({gold:-5})}});
 check('Out-of-range gold is rejected',!load({}).S.importCode(badGold).ok);
 const badLevel=forge({format:'dominion-save-transfer',version:1,data:{'aether-dominion-profile-v21':profile({levels:{v:99}})}});
 check('Card level above the cap (8) is rejected',!load({}).S.importCode(badLevel).ok);
 const oldVer=forge({format:'dominion-save-transfer',version:1,data:{'aether-dominion-profile-v21':JSON.stringify({version:0,level:1,xp:0,gold:0})}});
 check('Unsupported profile version is rejected',!load({}).S.importCode(oldVer).ok);
 const missing=forge({format:'dominion-save-transfer',version:1,data:{'aether-dominion-profile-v21':JSON.stringify({version:1,level:2,xp:0,gold:10})}});
 check('Older profile without optional fields is accepted (engine fills defaults)',load({}).S.importCode(missing).ok);
 // Paid entitlements must never arrive through a save import.
 const sneaky=forge({format:'dominion-save-transfer',version:1,data:{
  'aether-dominion-profile-v21':profile(),
  'aether-dominion-entitlements-v50':JSON.stringify({founder:true}),
  'aether-dominion-cosmetics-v50':JSON.stringify({earned:{'premium.founder.cardback':true,'free.cardback.verdant':true},equipped:{cardback:'premium.founder.cardback'}}),
  'aether-dominion-chronicle-v50':JSON.stringify({season:'2027-01',tier:30,premium:{'2027-01':true},purchases:['x']})}});
 const s=load({});const r=s.S.importCode(sneaky);
 const cos=JSON.parse(s.data.get('aether-dominion-cosmetics-v50')||'{}');const chr=JSON.parse(s.data.get('aether-dominion-chronicle-v50')||'{}');
 check('Entitlement ledger in a code is dropped, never written',r.ok&&!s.data.has('aether-dominion-entitlements-v50'),r);
 check('Premium cosmetic ownership is stripped; free earned item kept',!cos.earned['premium.founder.cardback']&&cos.earned['free.cardback.verdant']===true,cos);
 check('Chronicle premium/purchase fields are stripped; free progress kept',!chr.premium&&!chr.purchases&&chr.tier===30,chr);}
// Recovery before import, rollback on full storage
{const b=load(full);const code=load({'aether-dominion-profile-v21':profile({gold:5})}).S.exportCode();
 b.S.importCode(code);const rec=b.S.recoveries();
 check('Current saves are copied to the recovery list before import',rec[0]&&rec[0].reason==='before-import'&&rec[0].data['aether-dominion-profile-v21']===full['aether-dominion-profile-v21']);
 const back=b.S.restoreRecovery(0);
 check('Recovery copy restores the pre-import profile',back.ok&&b.data.get('aether-dominion-profile-v21')===full['aether-dominion-profile-v21']);
 const c=load(full);const code2=load(full).S.exportCode().replace;c.setFull(true);
 const r=c.S.importCode(load({'aether-dominion-profile-v21':profile({gold:1})}).S.exportCode());
 check('Full storage: import fails cleanly and the existing save is untouched',!r.ok&&c.data.get('aether-dominion-profile-v21')===full['aether-dominion-profile-v21'],r);}
// Boot guard
{const g=load({...full,'aether-dominion-profile-v21':'{"version":1,"gold":9','aether-dominion-deck-v20':'not json'});
 const rec=g.S.recoveries();
 check('Boot guard detects unreadable profile and deck',g.S.bootReport.length===2,g.S.bootReport);
 check('Unreadable raw text is preserved verbatim in recovery',rec.some(r=>r.key==='aether-dominion-profile-v21'&&r.raw==='{"version":1,"gold":9'));
 check('Boot guard never modifies or deletes the original keys',g.data.get('aether-dominion-deck-v20')==='not json');
 const v=load({'aether-dominion-profile-v21':JSON.stringify({version:7,gold:5})});
 check('Profile with unknown version is preserved before engine resets it',v.S.recoveries().some(r=>r.reason==='unreadable'));
 const ok=load(full);check('Healthy saves produce no recovery entries',ok.S.bootReport.length===0&&!ok.data.has(ok.S.RECOVERY_KEY));
 let many=load(full);for(let i=0;i<20;i++)many.S.importCode(many.S.exportCode());
 check('Recovery list stays bounded under repeated imports',many.S.recoveries().length<=8,many.S.recoveries().length);}

const pass=results.every(r=>r.pass);
console.log(JSON.stringify({suite:'v50_save_transfer_qa',pass,count:results.length,failed:results.filter(r=>!r.pass)},null,1));
if(!pass)process.exitCode=1;
