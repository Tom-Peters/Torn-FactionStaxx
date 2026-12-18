'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const source=fs.readFileSync(path.join(root,'src/core/navigation/workspace-picker.js'),'utf8');
const code=source.slice(source.indexOf('function fsHubPinnedKeys('));
function fixture(){
 const state={verified:{id:7},faction:57819,epoch:1,valid:true,allowed:['personal','objectives','leaderboard','development','circle_member','circle_home','@war','my_oc','competitions','seasonal']};
 const storage=new Map();
 const factory=new Function('s','storage',`const fsUiValid=()=>s.valid,validId=n=>Number.isSafeInteger(n)&&n>0,fsUiOptions=()=>[['tools',s.allowed]],fsUiAllowed=k=>s.allowed.includes(k),accessSignature=v=>JSON.stringify([v.id,s.allowed]),localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};let verified,faction,connectionEpoch; ${code}; const sync=()=>{verified=s.verified;faction=s.faction;connectionEpoch=s.epoch};return {sync,context:fsHubPinContext,read:fsHubReadPins,save:fsHubSavePins,move:fsHubMovePin,home:fsHubHomeRoutes,clean:fsHubPinnedKeys};`);
 const f=factory(state,storage);f.sync();return {state,storage,...f};
}
test('pins are unique, authorised, bounded, and contain tool keys only',()=>{
 const f=fixture(),c=f.context();assert.ok(!c.allowed.includes('circle_member'));assert.ok(!c.allowed.includes('@war'));
 assert.deepEqual(f.clean(['personal','personal',{},'other','objectives'],c.allowed),['personal','objectives']);
 assert.equal(f.clean(c.allowed,c.allowed).length,6);
});
test('one account and faction preference namespace; stale scopes and revoked routes fail closed',()=>{
 const f=fixture(),c=f.context();assert.equal(c.slot,'factionstaxx-pinned-tools-v1:57819:7');
 assert.ok(f.save(c,['personal','circle_home']));assert.deepEqual(f.read(c),['personal','circle_home']);
 f.state.allowed=f.state.allowed.filter(k=>k!=='circle_home');f.sync();
 const next=f.context();assert.deepEqual(f.read(next),['personal']);assert.equal(f.save(c,['personal','circle_home']),false);
 f.state.verified={id:8};f.sync();assert.deepEqual(f.read(f.context()),[]);assert.equal(f.save(next,['personal']),false);
 f.state.verified={id:7};f.state.faction=123;f.sync();assert.deepEqual(f.read(f.context()),[]);
 f.state.valid=false;f.sync();assert.equal(f.context(),null);assert.equal(f.save(c,[]),false);
});
test('invalid storage, reorder, reset and mandatory status routes',()=>{
 const f=fixture(),c=f.context();f.storage.set(c.slot,'invalid');assert.deepEqual(f.read(c),[]);
 const pins=['personal','objectives'];assert.deepEqual(f.move(pins,'objectives',-1),['objectives','personal']);assert.deepEqual(pins,['personal','objectives']);
 assert.deepEqual(f.home(['personal','seasonal','@war'],['@war','seasonal','personal','my_oc'],true,true),{pinned:['personal'],quick:['@war','seasonal','my_oc']});
 assert.ok(f.save(c,pins));assert.ok(f.save(c,[]));assert.deepEqual(f.read(c),[]);
});
test('home and directory share the same guarded pin store; no top-bar integration',()=>{
 const home=fs.readFileSync(path.join(root,'src/features/dashboard/home-renderer.js'),'utf8'),directory=fs.readFileSync(path.join(root,'src/core/navigation/workspace-directory.js'),'utf8');
 assert.match(home,/fsHubReadPins\(fsHubPinContext\(\)\)/);assert.match(directory,/fsHubSavePins\(context,next\)/);
 assert.match(home,/draw\('Quick tools',routes.quick\);draw\('Pinned tools',routes.pinned\)/);
 assert.match(directory,/fsHubDrawPinEditor\(host,pinContext,live\)/);
});
