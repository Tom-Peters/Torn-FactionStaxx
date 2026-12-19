'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=p=>fs.readFileSync(require('node:path').join(__dirname,'..',p),'utf8');
test('display cooldown is owner/proof/session bound, expires without pretending ready',()=>{
 const now=1000000,record={id:7,expires:now+86400000,proof:'proof',at:now-200000,readyAt:now+50000};
 const context={identity:{id:7},session:{expires:record.expires},identityKeyProof:'proof',readSession:()=>record};
 const source=read('src/features/personal/live-resources.js');
 const api=vm.runInNewContext(source.slice(0,source.indexOf('async function readLiveResources'))+'\n({read:fsReadHeaderDrug,sample:fsHeaderDrugSample})',context);
 assert.equal(api.read(now).readyAt,record.readyAt);
 assert.equal(api.read(now,8),null);assert.equal(api.read(now,7,record.expires+1),null);
 assert.equal(api.read(now+50001),null);context.identityKeyProof='different';assert.equal(api.read(now),null);
});
test('gym planner only estimates from positive recent owner-specific captured logs and known gym dots',()=>{
 const now=1000000,s=read('src/features/training/gym-summary.js'),ctx={ownItemCache:new Map([
 ['7:x',{at:now,activity:{timeline:[{kind:'gym',stat:'strength',at:now-1000,gain:500,energy:25},{kind:'gym',stat:'defense',at:now-1000,gain:500,energy:0}]}}],
 ['8:x',{at:now,activity:{timeline:[{kind:'gym',stat:'speed',at:now,gain:9000,energy:25}]}}]
 ])};
 const api=vm.runInNewContext(s.slice(0,s.indexOf('function fsAvailableGymTrains'))+'\n({dots:fsGymDots,rates:fsGymRecentRates})',ctx);
 assert.equal(api.dots({strength:7,defense:0,speed:null}).strength,7);
 assert.equal(api.dots({strength:7,defense:0,speed:null}).defense,0);
 assert.equal(api.dots({speed:null}).speed,undefined);
 assert.equal(api.rates(7,now).strength.rate,20);assert.equal(api.rates(7,now).speed,undefined);assert.equal(api.rates(7,now).defense,undefined);
});
test('default assistant usage requires an explicit consent choice and preserves existing saved opt-out',()=>{
 const {createAttackAccountConsent}=require('../development/attack-assistant/account-consent.cjs');
 const authority={identity:{id:7,member:true},verified:{id:7,permissions:['personal','status_bar','war']},session:{id:7,token:'a'.repeat(64),expires:100000},connectionConsent:true,connectionEpoch:1};
 const newAccount=createAttackAccountConsent({readAuthority:()=>authority,now:()=>1000,defaultUseOnConsent:true});
 assert.equal(newAccount.snapshot().featureConsent,false);assert.equal(newAccount.snapshot().attackDeveloperOptIn,false);
 newAccount.setChoice(newAccount.openSettings(),'featureConsent',true);
 assert.equal(newAccount.snapshot().featureConsent,true);assert.equal(newAccount.snapshot().attackDeveloperOptIn,true);
 newAccount.setChoice(newAccount.openSettings(),'attackDeveloperOptIn',false);
 newAccount.setChoice(newAccount.openSettings(),'featureConsent',false);newAccount.setChoice(newAccount.openSettings(),'featureConsent',true);
 assert.equal(newAccount.snapshot().attackDeveloperOptIn,false);
 const existing=createAttackAccountConsent({readAuthority:()=>authority,now:()=>1000,defaultUseOnConsent:true,readSaved:()=>({featureConsent:false,attackDeveloperOptIn:false})});
 existing.setChoice(existing.openSettings(),'featureConsent',true);assert.equal(existing.snapshot().attackDeveloperOptIn,false);
});
