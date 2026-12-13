'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const code=src.slice(src.indexOf('function fsHubPinnedKeys('),src.indexOf('function fsUiDrawDirectory('));
test('Hub pins are limited to authorised unique tool keys, not member records',()=>{
 const keys=new Function(code+'return fsHubPinnedKeys')();
 assert.deepEqual(keys(['a','a','b','secret',{},'c','d','e','f','g'],['a','b','c','d','e','f','g']),['a','b','c','d','e','f']);
 assert.deepEqual(keys(null,['a']),[]);
});
test('pins are account scoped and filter revoked routes on read and save',()=>{
 const data=new Map(),verified={id:2},access=new Set(['personal','objectives','circle_member']);
 const store={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 const f=new Function('fsUiValid','faction','verified','fsUiOptions','fsUiAllowed','localStorage',code+'return {context:fsHubPinContext,read:fsHubReadPins,save:fsHubSavePins}')(()=>true,57819,verified,()=>[['Home',[...access]]],k=>access.has(k),store);
 const c=f.context();assert.ok(f.save(c,['personal','objectives','circle_member']));assert.deepEqual(f.read(c),['personal','objectives']);access.delete('objectives');assert.deepEqual(f.read(f.context()),['personal']);verified.id=3;assert.equal(f.save(c,['personal']),false);assert.deepEqual(f.read(f.context()),[]);
});
test('All tools no longer depends on the external Hub launcher',()=>{assert.ok(src.includes("function fsUiOpenAllTools(){fsUiSearch();}"));assert.ok(!src.includes("getElementById('staxx-hub-home-bridge')"));assert.ok(src.includes("group('Pinned tools',true)"));assert.doesNotThrow(()=>new Function(src));});

test('home pinned shortcuts do not duplicate quick tools or displace war priority',()=>{
 const select=new Function(code+'return fsHubHomeRoutes')();
 assert.deepEqual(select(['personal','@war','objectives'],['@war','personal','competitions','my_oc'],true),{pinned:['personal','objectives'],quick:['@war','competitions','my_oc']});
 assert.deepEqual(select(['personal'],['personal','objectives'],false),{pinned:['personal'],quick:['objectives']});
 assert.deepEqual(select([],['personal','objectives'],false),{pinned:[],quick:['personal','objectives']});
 assert.ok(src.includes("homeTools.dataset.fsHubHomeTools='1'"));assert.ok(src.includes("fsUiDrawDirectory(parent,o);fsHubPaintHomeTools();"));
});
