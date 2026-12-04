'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const part=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i+1);assert.ok(i>=0&&j>i);return src.slice(i,j);};
const energySrc=part('const fsNativeEnergyScope=','function setWarBarCell(');
const api=new Function(energySrc+'return {parse:fsParseNativeEnergy,read:fsReadNativeEnergy,mutation:fsNativeEnergyMutation,scope:fsNativeEnergyScope,bar:fsNativeEnergyBarSelector,value:fsNativeEnergyValueSelector}')();
const node=(text,visible=true)=>({textContent:text,getClientRects:()=>visible?[{}]:[]});
const bar=(nodes,injected=false)=>({closest:()=>injected?{}:null,querySelectorAll:selector=>selector===api.value?nodes:[]});
const root=bars=>({querySelectorAll:selector=>selector===api.bar?bars:[]});
const doc=roots=>({querySelectorAll:selector=>selector===api.scope?roots:[]});
test('native energy accepts zero and stacked values without confusing percentages or malformed text',()=>{
 for(const [s,current,maximum] of [['0 / 150',0,150],['24/150',24,150],['1,000 / 150',1000,150]])assert.deepEqual(api.parse(s),{current,maximum});
 for(const s of ['24%','Energy 24/150','24/0','-1/150','2,4/150','24/150 30s','24.5/150'])assert.equal(api.parse(s),null);
});
test('only visible native sidebar energy is used, conflicting bars fall back',()=>{
 assert.equal(api.read(doc([])),null);
 assert.deepEqual(api.read(doc([root([bar([node('20/150')]),bar([node('100/150',false)]),bar([node('150/150')],true)])])),{current:20,maximum:150});
 assert.equal(api.read(doc([root([bar([node('24/150')]),bar([node('25/150')])])])),null);
 assert.deepEqual(api.read(doc([root([bar([node('25/150'),node('25/150')])])])),{current:25,maximum:150});
});
test('verified native energy overrides cached API, unavailable native value falls back, permission remains enforced',()=>{
 const make=(roots,permissions=['personal'])=>new Function('document','verified','identity','freshWarResources','warStackSummary',energySrc+'return fsWarEnergy')(doc(roots),{id:1,permissions},{id:1},()=>({energy:{current:150}}),data=>({energy:data.energy.current}));
 assert.equal(make([root([bar([node('0/150')])])])(0),0);
 assert.equal(make([])(0),150);
 assert.equal(make([root([bar([node('24/150')])])],[])(0),null);
 const order=new Function(part('function effectiveWarOrder(','function fsSharedWarDecision(')+'return effectiveWarOrder')();
 assert.equal(order({order:'attack'},24).order,'hold');
 assert.equal(order({order:'attack'},25).order,'attack');
 assert.equal(order({order:'turtle'},150).order,'turtle');
});
test('energy value mutations trigger refresh while other sidebar bars and countdowns do not',()=>{
 const el=(...selectors)=>({nodeType:1,closest:s=>selectors.includes(s)?{}:null});
 for(const [e,expected] of [[el(api.scope,api.bar,api.value),true],[el(api.scope,api.bar),false],[el(api.scope,api.value),false],[el(api.bar,api.value),false]])assert.equal(api.mutation({target:{nodeType:3,parentElement:e},type:'characterData'}),expected);
 assert.match(src,/records\.some\(fsNativeEnergyMutation\)\)\{fsQueueLiveTacticalRefresh\(\)/);
 assert.match(src,/fsSharedWarDecision\(currentWarAdvice\(now\),fsWarEnergy\(now\),now\)/);
 assert.doesNotThrow(()=>new Function(src));
});
