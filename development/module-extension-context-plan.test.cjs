'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createExtensionIndex}=require('./module-extension-index.cjs');
const {planExtensionContext}=require('./module-extension-context-plan.cjs');
const a='widget.training',b='header.war';
const gym={contexts:['gym'],foreground:true},war={contexts:['faction','war'],foreground:true};
function fixture(){
 const allowed=new Set([a,b]);
 const index=createExtensionIndex({registry:{list:()=>[{id:'feature.fixture',extensions:[a,b],capabilities:['personal.read']}]},contributions:[{id:a,surface:'widget'},{id:b,surface:'header'}].map(row=>({...row,moduleId:'feature.fixture',capability:'personal.read'})),authorize:row=>allowed.has(row.id)});
 const rules=[{id:a,surface:'widget',contexts:['gym'],available:true,enabled:true},{id:b,surface:'header',contexts:['war'],available:true,enabled:true}];
 const hosts=new Map([[a,{}],[b,{}]]);
 const plan=(s,changes={})=>planExtensionContext({index,snapshot:s,rules,hosts,...changes});
 return {plan,rules,hosts,index,allowed};
}
test('only applicable context selects extension and exclusive host',()=>{
 const f=fixture();
 assert.deepEqual(f.plan(gym),[{id:a,host:f.hosts.get(a)}]);
 assert.deepEqual(f.plan(war),[{id:b,host:f.hosts.get(b)}]);
 assert.equal(f.plan({contexts:['inventory'],foreground:true}).length,0);
 assert.equal(f.plan({contexts:[],foreground:true}).length,0);
 assert.ok(Object.isFrozen(f.plan(gym)));assert.ok(Object.isFrozen(f.plan(gym)[0]));
 assert.equal(Object.isFrozen(f.hosts.get(a)),false);
});
test('foreground, permission, preference and availability must all be explicitly positive',()=>{
 const f=fixture();
 assert.equal(f.plan({...gym,foreground:false}).length,0);
 for(const change of [{enabled:false},{enabled:1},{available:false},{available:undefined},{surface:'header'}]){
  assert.equal(f.plan(gym,{rules:[{...f.rules[0],...change}]}).length,0);
 }
 f.allowed.delete(a);assert.equal(f.plan(gym).length,0);
});
test('missing hosts and revoked admission between discovery and planning are excluded',()=>{
 const f=fixture();assert.equal(f.plan(gym,{hosts:new Map()}).length,0);
 let reads=0;const row=f.index.get(a);
 assert.equal(f.plan(gym,{index:{get:()=>++reads===1?row:null},rules:[f.rules[0]]}).length,0);
 assert.equal(f.plan(gym,{index:{get:()=>{throw Error('private');}}}).length,0);
});
test('duplicate rules, conflicting hosts and unsupported invocation surfaces reject the entire plan',()=>{
 const f=fixture(),combined={contexts:['gym','war'],foreground:true},host={};
 assert.throws(()=>f.plan(gym,{rules:[f.rules[0],f.rules[0]]}),/rule/);
 assert.throws(()=>f.plan(combined,{hosts:new Map([[a,host],[b,host]])}),/Conflicting/);
 assert.throws(()=>f.plan(gym,{rules:[{...f.rules[0],surface:'command'}]}),/rule/);
 assert.throws(()=>f.plan(gym,{rules:[{...f.rules[0],contexts:['gym','gym']}]}),/rule/);
});

test('real Torn page classification feeds the same extension planner',()=>{
 const {classifyTornPage}=require('./torn-page-context.cjs'),f=fixture();
 const snap=href=>({contexts:classifyTornPage(href),foreground:true});
 assert.equal(f.plan(snap('https://www.torn.com/gym.php'))[0].id,a);
 assert.equal(f.plan(snap('https://www.torn.com/factions.php#/war'))[0].id,b);
 assert.equal(f.plan(snap('https://example.com/gym.php')).length,0);
});
