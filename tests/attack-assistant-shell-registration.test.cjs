'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createAttackShellSignals,createAttackShellRegistration}=require('../development/attack-assistant/shell-registration.cjs');
const {createAttackLifecycleAdapter}=require('../development/attack-assistant/lifecycle-adapter.cjs');
async function fixtures(signalsFactory,registration,life,check){
 function node(name){return {name,id:'',hidden:false,isConnected:true,parentElement:null,children:[],classList:{contains:x=>x==='sx-bar'||x===name},setAttribute(){},get nextSibling(){const a=this.parentElement?.children||[];return a[a.indexOf(this)+1]||null},insertBefore(n,b){n.remove();const i=this.children.indexOf(b);this.children.splice(i<0?this.children.length:i,0,n);n.parentElement=this;},remove(){if(this.parentElement){const a=this.parentElement.children;a.splice(a.indexOf(this),1);this.parentElement=null;}}};}
 function setup(commandStrip=false){
  const now=200000000,auth='fixture-token',scopeKey={actorId:1,epoch:'e1',pageToken:'p1'},host=node('host'),bar=node('bar'),main=node('main'),retry=node('retry');host.id='factionstaxx-status-host';host.insertBefore(bar,null);bar.insertBefore(main,null);bar.insertBefore(retry,null);
  let s={...scopeKey,auth,now,foreground:true},r={...scopeKey,preferenceRecord:{actorId:1,values:{enabled:true}},leadership:{warId:5,mode:'always'},historicalSeeds:{warId:5}},h={...scopeKey,verified:true,barHost:host,bar,barMain:main},o={...scopeKey,identity:{id:1},verified:{id:1},session:{id:1,token:auth,expires:now+1000},scope:{actorId:1,pageToken:'p1',at:now},limits:{authorizationMs:60000,locationMs:60000},location:{actorId:1,verified:true,at:now},attackEvidence:{actorId:1},skips:[{actorId:2},{actorId:1}]},providers={...scopeKey,maxStatus:2,maxFF:2},modules=[],bridges=[],styles=0,live=true,clean=[];
  if(commandStrip){const row=node('fs-command-strip'),commandHost=node('fs-command-actions');host.insertBefore(row,null);row.insertBefore(commandHost,null);Object.assign(h,{commandStrip:true,commandHost});}
  const signals=signalsFactory(),runtime={current:()=>s,snapshot:()=>r};
  const adapter=registration({document:{createElement:()=>node('slot')},runtime,signals,readHost:()=>h,readObservations:()=>o,helpers:{},readGeometry:()=>({valid:true}),readProviders:()=>providers,offerStatus(){},offerFF(){},installStyles(){styles++;return ()=>styles--},verifyOpen(){},navigate(){},saveSkips(){},saveMode(){},openSettings(){},parts:{createAttackLifecycleAdapter:life,createUnifiedAttackAssistant:opts=>{const m={opts,attach(){},refresh(){},destroy(){this.destroyed=true},diagnostics:()=>({statusDemand:[9],ffDemand:[8]})};modules.push(m);return m},createVerificationBridge:opts=>{const b={opts,count:0,async tick(){this.count++},dispose(){this.disposed=true}};bridges.push(b);return b},adaptExistingFS:raw=>({state:'available',actor:{id:raw.identity.id,authorizationAt:raw.scope.at},war:{active:true,id:5},location:raw.location}),measureProtectedBar:g=>({protected:true,valid:g.valid,commandStrip:g.commandStrip,commandHost:g.commandHost})}});
  const scope={isCurrent:()=>live,guard:f=>(...a)=>live?f(...a):undefined,own:f=>clean.push(f)};
  adapter.activate(scope);
  return {signals,bar,modules,bridges,read:()=>modules.at(-1)?.opts.readServices(),setState:v=>s={...s,...v},setRecord:v=>r={...r,...v},setHost:v=>h={...h,...v},setObs:v=>o={...o,...v},setProviders:v=>providers={...providers,...v},close:async()=>{live=false;for(const f of clean.reverse())await f();signals.dispose()},get styles(){return styles}};
 }
 const cases=[
 ['registered slot preserves main and retry',()=>setup().bar.children.map(n=>n.name).join()==='main,slot,retry'],
 ['compact mode and command geometry passed to candidate only for verified host',()=>{const x=setup(true);return x.modules[0].opts.commandStrip===true&&x.read().measurement.commandStrip===true&&x.read().measurement.commandHost.name==='fs-command-actions'&&x.bar.children.map(n=>n.name).join()==='main,retry'}],
 ['no verification request on mount',()=>setup().bridges[0].count===0],
 ['shared pulse invokes bridge',async()=>{const x=setup();await x.signals.pulse();return x.bridges[0].count===1}],
 ['snapshot includes protected measurement',()=>setup().read().measurement.protected===true],
 ['scoped preferences and leadership',()=>{const r=setup().read();return r.preferenceRecord.actorId===1&&r.leadership.warId===5}],
 ['cross-account skips filtered',()=>setup().read().skips.length===1],
 ['scope mismatch blocks input',()=>{const x=setup();x.setObs({actorId:2});return x.read()===null}],
 ['stale observation auth blocks input',()=>{const x=setup();x.setObs({scope:{actorId:1,pageToken:'p1',at:1}});return x.read()===null}],
 ['unverified location not passed',()=>{const x=setup();x.setObs({location:{actorId:1,verified:false,at:200000000}});return x.read().location===null}],
 ['no false combat state inferred',()=>!Object.hasOwn(setup().read(),'combat')],
 ['wrong war policy omitted',()=>{const x=setup();x.setRecord({leadership:{warId:6,mode:'always'}});return x.read().leadership===null}],
 ['provider account mismatch blocks verification',()=>{const x=setup();x.setProviders({actorId:2});return x.bridges[0].opts.read()===null}],
 ['resuming bar tears down',()=>{const x=setup();x.setHost({resuming:true});x.signals.publish();return x.modules[0].destroyed&&x.bar.children.length===2}],
 ['feature disable tears down',()=>{const x=setup();x.setRecord({preferenceRecord:{actorId:1,values:{enabled:false}}});x.signals.publish();return x.modules[0].destroyed}],
 ['scope invalidated suppresses old input',()=>{const x=setup();x.setState({epoch:'e2'});return x.read()===null}],
 ['cleanup owned slot styles and bridge',async()=>{const x=setup();await x.close();return x.styles===0&&x.bridges[0].disposed&&x.bar.children.length===2}],
 ['parallel scheduler pulses coalesce',async()=>{const s=signalsFactory();let finish,count=0;s.subscribeTick(()=>{count++;return new Promise(r=>finish=r)});const p=s.pulse();const q=await s.pulse();finish();await p;return q===false&&count===1}]
 ];for(const [n,f] of cases)await check(n,f);
}
test('attack shell registration',async t=>{await fixtures(createAttackShellSignals,createAttackShellRegistration,createAttackLifecycleAdapter,async(n,f)=>{await t.test(n,async()=>assert.equal(await f(),true));});});
