'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createWarPolicySession}=require('../development/attack-assistant/war-policy-panel.cjs');
async function fixtures(factory,check){
 const now=100000,permissions=['war','orders','stats_all','activity_all','reports','review'];
 function setup(){
  let scope={available:true,permitted:true,consent:true,actorId:1,factionId:9,warId:5,activeWar:true,auth:'session',epoch:'e1',now,warAt:now,maxAge:1000,groups:['inner_circle'],permissions},remote={warId:5,revision:0,policy:null,canEdit:true},hook=null,calls=[];
  const session=factory({readScope:()=>scope,request:async(route,method,auth,body,fence)=>{calls.push({route,method,body});if(hook)await hook(method,fence);if(!fence())throw Error('Retired before dispatch');if(method==='PUT'){if(body.expectedRevision!==remote.revision)throw Object.assign(Error(),{status:409});remote={...remote,revision:remote.revision+1,policy:body.policy};}return remote;}});
  return {session,calls,set:v=>scope={...scope,...v},remote:v=>remote=v,hook:f=>hook=f};
 }
 const edit=(revision,policy)=>({warId:5,expectedRevision:revision,policy});
 const cases=[
 ['no request on construction',()=>setup().calls.length===0],
 ['missing record never grants',async()=>{const x=setup();await x.session.load();return x.session.snapshot().projection===null&&x.session.snapshot().canEdit}],
 ['member may load read only',async()=>{const x=setup();x.set({groups:['member'],permissions:['war']});await x.session.load();return !x.session.snapshot().canEdit}],
 ['member cannot write',async()=>{const x=setup();x.set({groups:['member'],permissions:['war']});await x.session.load();await x.session.save(edit(0,{mode:'always'}));return x.calls.length===1}],
 ['server canEdit false respected',async()=>{const x=setup();x.remote({warId:5,revision:0,policy:null,canEdit:false});await x.session.load();return !x.session.snapshot().canEdit}],
 ['explicit save war scoped',async()=>{const x=setup();await x.session.load();await x.session.save(edit(0,{mode:'below',maxSeconds:60}));return x.session.snapshot().projection.maxSeconds===60&&x.calls.at(-1).route==='attack-war-policy'&&x.calls.at(-1).body.warId===5}],
 ['threshold invalid no write',async()=>{const x=setup();await x.session.load();await x.session.save(edit(0,{mode:'below',maxSeconds:301}));return x.calls.length===1}],
 ['foreign war edit blocked',async()=>{const x=setup();await x.session.load();await x.session.save({...edit(0,{mode:'always'}),warId:6});return x.calls.length===1}],
 ['revision changed no write',async()=>{const x=setup();await x.session.load();x.remote({warId:5,revision:1,policy:{mode:'never'},canEdit:true});await x.session.save(edit(0,{mode:'always'}));return x.session.snapshot().status==='CONFLICT'&&!x.calls.some(c=>c.method==='PUT')}],
 ['409 reread no retry',async()=>{const x=setup();await x.session.load();x.hook(m=>{if(m==='PUT')x.remote({warId:5,revision:1,policy:{mode:'never'},canEdit:true})});await x.session.save(edit(0,{mode:'always'}));return x.session.snapshot().status==='CONFLICT'&&x.calls.filter(c=>c.method==='PUT').length===1}],
 ['old policy expires without re-stamping',async()=>{const x=setup();x.remote({warId:5,revision:1,policy:{mode:'always'},canEdit:true});await x.session.load();x.set({now:now+1001,warAt:now+1001});return x.session.snapshot().projection===null}],
 ['policy timestamp from request start',async()=>{const x=setup();x.remote({warId:5,revision:1,policy:{mode:'always'},canEdit:true});x.hook(()=>x.set({now:now+100}));await x.session.load();return x.session.snapshot().projection.at===now}],
 ['war change invalidates pending load',async()=>{const x=setup();x.hook(()=>x.set({warId:6}));await x.session.load();return x.session.snapshot().projection===null}],
 ['role revocation invalidates pending read',async()=>{const x=setup();x.hook(()=>x.set({groups:['member']}));await x.session.load();return !x.session.snapshot().canEdit}],
 ['consent revocation invalidates record',async()=>{const x=setup();await x.session.load();x.set({consent:false});return !x.session.snapshot().permitted}],
 ['inactive war denies requests',async()=>{const x=setup();x.set({activeWar:false});await x.session.load();return x.calls.length===0}],
 ['stale war denies requests',async()=>{const x=setup();x.set({warAt:now-1001});await x.session.load();return x.calls.length===0}],
 ['duplicate save blocked',async()=>{const x=setup();await x.session.load();let done;x.hook(()=>new Promise(r=>done=r));const p=x.session.save(edit(0,{mode:'always'}));await x.session.save(edit(0,{mode:'always'}));x.hook(null);done();await p;return x.calls.filter(c=>c.method==='PUT').length===1}],
 ['disposed cannot load',async()=>{const x=setup();x.session.dispose();await x.session.load();return x.calls.length===0}],
 ['snapshot mutation cannot authorize or change stored policy',async()=>{const x=setup();x.remote({warId:5,revision:1,policy:{mode:'never'},canEdit:true});await x.session.load();const v=x.session.snapshot();v.record.policy.mode='always';v.record.canEdit=false;return x.session.snapshot().projection.mode==='never'&&x.session.snapshot().canEdit}],
 ['faction switch retires pending operation',async()=>{const x=setup();let allowed;x.hook((m,fence)=>{x.set({factionId:10});allowed=fence()});await x.session.load();return allowed===false&&x.session.snapshot().record===null}],
 ['explicit transition retires restored scope before queue dispatch',async()=>{const x=setup();let allowed;x.hook((m,fence)=>{x.session.transition();allowed=fence()});await x.session.load();return allowed===false&&x.session.snapshot().record===null}],
 ['delayed response beyond freshness cannot authorize',async()=>{const x=setup();x.remote({warId:5,revision:1,policy:{mode:'always'},canEdit:true});x.hook(()=>x.set({now:now+1001,warAt:now+1001}));await x.session.load();return x.session.snapshot().record===null&&x.session.snapshot().projection===null}],
 ['revision regression rejected on refresh',async()=>{const x=setup();x.remote({warId:5,revision:2,policy:{mode:'never'},canEdit:true});await x.session.load();x.remote({warId:5,revision:1,policy:{mode:'always'},canEdit:true});await x.session.load();return x.session.snapshot().projection===null}],
 ['equal revision contradictory policy rejected',async()=>{const x=setup();x.remote({warId:5,revision:2,policy:{mode:'never'},canEdit:true});await x.session.load();x.remote({warId:5,revision:2,policy:{mode:'always'},canEdit:true});await x.session.load();return x.session.snapshot().projection===null}],
 ['older revision remains rejected after failed refresh',async()=>{const x=setup();x.remote({warId:5,revision:2,policy:{mode:'never'},canEdit:true});await x.session.load();x.remote({warId:5,revision:1,policy:{mode:'always'},canEdit:true});await x.session.load();await x.session.load();return x.session.snapshot().projection===null}],
 ['missing faction denies request',async()=>{const x=setup();x.set({factionId:null});await x.session.load();return x.calls.length===0}],
 ['wrong server war rejected',async()=>{const x=setup();x.remote({warId:6,revision:1,policy:{mode:'always'},canEdit:true});await x.session.load();return x.session.snapshot().projection===null}]
 ];for(const [n,f] of cases)await check(n,f);
}
test('war policy session',async t=>{await fixtures(createWarPolicySession,async(n,f)=>{await t.test(n,async()=>assert.equal(await f(),true));});});

test('policy panel ignores untrusted synthetic requests',async()=>{
 const {mountWarPolicyPanel}=require('../development/attack-assistant/war-policy-panel.cjs');
 const make=tag=>({tag,children:[],listeners:{},append(n){this.children.push(n)},setAttribute(){},addEventListener(e,f){this.listeners[e]=f},removeEventListener(e){delete this.listeners[e]},remove(){},value:'',checked:false});
 const host=make('host');let loads=0,saves=0;
 const session={snapshot:()=>({permitted:true,warId:5,record:{revision:1,policy:{mode:'never'},canEdit:true},canEdit:true,busy:false,status:'READY'}),load:async()=>{loads++},save:async()=>{saves++}};
 const panel=mountWarPolicyPanel({document:{createElement:make},host,session});
 const button=panel.root.children.find(n=>n.tag==='button'),f=panel.root.children.find(n=>n.tag==='form');
 const checkbox=f.children.flatMap(n=>n.children).find(n=>n.type==='checkbox');checkbox.checked=true;checkbox.listeners.change();
 button.listeners.click({isTrusted:false});f.listeners.submit({isTrusted:false,preventDefault(){}});
 assert.equal(loads,0);assert.equal(saves,0);
 button.listeners.click({isTrusted:true});await Promise.resolve();await Promise.resolve();assert.equal(loads,1);
 panel.destroy();
});
