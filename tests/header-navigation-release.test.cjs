'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const {createAttackAccountConsent}=require('../development/attack-assistant/account-consent.cjs');
function fixture(){
 const permissions=['personal','status_bar','war'],id=123,token='a'.repeat(64),expires=100000;
 const state={identity:{id,member:true},verified:{id,permissions,attackAssistantPilot:{version:1,enabled:true,audience:'member',playerId:id,modules:['feature.attack-assistant']}},session:{id,token,expires},connectionConsent:true,connectionEpoch:1};
 let stored={...state.session};
 const ctx={readSession:()=>structuredClone(stored),writeSession:(_k,v)=>{stored=structuredClone(v);},sessionCache:'session'};
 const src=read('src/features/settings/combat.js');
 const functions=src.slice(src.indexOf('function fsAttackGrantMatches'),src.indexOf('var fsAttackResumeChecked'));
 const api=vm.runInNewContext(functions+'\n({read:fsAttackReadSavedChoices,save:fsAttackSaveChoices,clear:fsAttackClearSavedChoices})',ctx);
 const create=()=>createAttackAccountConsent({readAuthority:()=>state,now:()=>1000,readSaved:api.read,saveChoices:api.save});
 return {state,create,api,stored:()=>stored};
}
test('explicit choices survive a same-session document reload, never restore an admission',()=>{
 const f=fixture(),first=f.create();
 assert.equal(first.snapshot().featureConsent,false);
 assert(first.setChoice(first.openSettings(),'featureConsent',true));
 assert(first.setChoice(first.openSettings(),'attackDeveloperOptIn',true));
 assert.deepEqual(Object.keys(f.stored().attackChoices).sort(),['attackDeveloperOptIn','featureConsent','permissions']);
 first.transition();assert.equal(first.snapshot().featureConsent,false);
 const next=f.create();assert.equal(next.snapshot().featureConsent,true);assert.equal(next.snapshot().attackDeveloperOptIn,true);
 assert(next.setChoice(next.openSettings(),'featureConsent',false));
 assert.equal(f.create().snapshot().featureConsent,false);
});
test('changed account, credentials, expiry, permissions or missing exact grant cannot replay choices',()=>{
 for(const change of [s=>s.session.token='b'.repeat(64),s=>s.session.expires++,s=>s.verified.permissions.push('extra'),s=>delete s.verified.attackAssistantPilot,s=>{s.identity.id=456;s.verified.id=456;s.session.id=456;}]) {
  const f=fixture(),c=f.create();c.setChoice(c.openSettings(),'featureConsent',true);c.setChoice(c.openSettings(),'attackDeveloperOptIn',true);change(f.state);
  assert.equal(f.create().snapshot().featureConsent,false);
  assert.equal(f.stored().attackChoices,undefined);
 }
});
test('verified and cached header read the same local style, no change to live authority gate',()=>{
 const s=read('src/ui/shell/status-lifecycle.js'),body=s.slice(s.indexOf('function fsNormalizeHeaderPrefs'),s.indexOf('function fsSyncCompactHeaderStickiness'));
 const values=new Map([['fs-header-display-v1:123',JSON.stringify({mode:'minimal'})]]),ctx={identity:{id:123},statusBarAllowed:()=>false,localStorage:{getItem:k=>values.get(k)}};
 const api=vm.runInNewContext(body+'\n({live:fsHeaderDisplayPrefs,cached:fsReadLocalHeaderDisplay})',ctx);
 assert.equal(api.live().mode,'compact');assert.equal(api.cached(123).mode,'minimal');assert.equal(api.cached(456).mode,'compact');
 const resume=read('src/ui/shell/status-resume.js');assert.match(resume,/headerPrefs=fsPageHeaderPrefs\(fsReadLocalHeaderDisplay\(resume\.id\),resume\.id\);barHost\.dataset\.headerDisplay=headerPrefs\.mode;fsHeaderStyleSelect\.value=fsHeaderStyleChoice\(headerPrefs\)/);assert.match(resume,/barPlan.textContent='';/);
});
test('native gym toolbar uses existing registration and scope, never enables dormant preference transport',()=>{
 const s=read('src/features/training/gym-summary.js').split('// Production contextual toolbar:')[1];
 assert.match(s,/fsCreateTrainingContextRegistration/);assert.match(s,/fsCreateBrowserActivationBoundary/);assert.match(s,/verified.permissions.includes\('personal'\)/);assert.match(s,/location.pathname==='\/gym.php'/);
 assert.doesNotMatch(s,/tornRead\(|v3Request\(|fsModulePilotTransportEnabled/);
});

test('Static is a compact preset that preserves chain warnings and honours save failures and resume locks',()=>{
 const source=read('src/ui/shell/status-structure.js'),select={};
 const prefs={mode:'minimal',sticky:true,chainWarning:45};
 let writes=0,painted=0,refreshed=0,save=true;
 const ctx={fsHeaderStyleSelect:select,barResuming:false,statusBarAllowed:()=>true,fsHeaderDisplayPrefs:()=>({...prefs}),
  fsSaveHeaderDisplayPrefs:v=>{writes++;if(save)Object.assign(prefs,v);return save;},
  barHost:{style:{removeProperty(){}}},paintStatusBar:()=>painted++,fsRefreshHeaderDisplaySettings:()=>refreshed++};
 const choice=vm.runInNewContext(source.slice(source.indexOf('function fsHeaderStyleChoice'),source.indexOf('const barData='))+'\nfsHeaderStyleChoice',ctx);
 const pick=value=>{select.value=value;select.onchange();};
 pick('static');
 assert.deepEqual(prefs,{mode:'compact',sticky:false,chainWarning:45});
 assert.equal(choice(prefs),'static');
 assert.deepEqual([writes,painted,refreshed],[1,1,1]);
 ctx.barResuming=true;pick('compact');assert.equal(select.value,'static');
 ctx.barResuming=false;ctx.statusBarAllowed=()=>false;pick('full');assert.equal(select.value,'static');
 assert.equal(writes,1);
 ctx.statusBarAllowed=()=>true;save=false;pick('compact');assert.equal(select.value,'static');
 assert.deepEqual([writes,painted,refreshed],[2,1,1]);
 save=true;pick('full');assert.equal(choice(prefs),'full');assert.equal(prefs.sticky,false);
 pick('compact');assert.equal(choice(prefs),'compact');assert.equal(prefs.sticky,true);
 assert.equal(prefs.chainWarning,45);
});

test('Attack page layout is temporary and scoped to a single player and destination',()=>{
 const source=read('src/ui/shell/status-structure.js'),style={mode:'compact',sticky:false,chainWarning:60};
 const ctx={URLSearchParams,location:{pathname:'/page.php',search:'?user2ID=456&sid=attack'},identity:{id:123},
  barResuming:false,statusBarAllowed:()=>true,fsHeaderDisplayPrefs:()=>style,fsHeaderStyleSelect:{value:'full'},
  fsSaveHeaderDisplayPrefs:()=>assert.fail('attack page wrote a global preference'),
  barHost:{style:{removeProperty(){}}},paintStatusBar(){},fsRefreshHeaderDisplaySettings(){}};
 const page=vm.runInNewContext(source.slice(source.indexOf('function fsHeaderStyleChoice'),source.indexOf('const barData='))+'\nfsPageHeaderPrefs',ctx);
 const current=()=>page(style,ctx.identity.id);
 assert.deepEqual({...current()},{...style,mode:'minimal'});
 ctx.fsHeaderStyleSelect.onchange();assert.equal(current().mode,'full');
 ctx.identity.id=124;assert.equal(current().mode,'minimal');
 ctx.fsHeaderStyleSelect.onchange();assert.equal(current().mode,'full');
 ctx.location.search='?sid=attack&user2ID=457';assert.equal(current().mode,'minimal');
 for(const search of ['?sid=attackLog','?sid=attack&sid=other','']){
  ctx.location.search=search;assert.equal(current(),style);
 }
 ctx.location={pathname:'/gym.php',search:'?sid=attack'};assert.equal(current(),style);
});
