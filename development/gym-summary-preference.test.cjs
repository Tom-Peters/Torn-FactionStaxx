'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.resolve(__dirname,'../src/features/training/gym-summary.js'),'utf8');
function fixture(){
 const now=Date.now(),calls=[],classes=new Set();
 const store=()=>{const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};};
 const localStorage=store(),sessionStorage=store();
 const barTrainCell={hidden:false,title:'',setAttribute(){}},barData={classList:{toggle:(k,v)=>v?classes.add(k):classes.delete(k)}};
 let release,signalStarted;
 const gymStarted=new Promise(resolve=>{signalStarted=resolve;});
 const env={Date,localStorage,sessionStorage,barTrainCell,barData,barValues:{trains:{textContent:'',style:{}}},
  identity:{id:123},connectionEpoch:1,verified:{permissions:['personal','status_bar'],war:{phase:'training'}},
  location:{pathname:'/gym.php'},statusBarAllowed:()=>true,warWorkspaceActive:()=>false,fsChristmasDisplayMode:()=>'',fsOtherActiveEvent:()=>false,
  fsWarEnergy:()=>100,paintStatusBar:()=>calls.push('paint'),
  fsReadPublicReference:async()=>{calls.push('catalog');return {body:{gyms:[{id:1,name:'Gym',energy_cost:10}]},observedAt:now};},
  fsReadTornUrl:()=>{throw Error('Unexpected provider request');},
  tornRead:()=>{calls.push('gym');return new Promise(resolve=>{release=resolve;signalStarted();});}
 };
 const api=vm.runInNewContext(source+'\n({bind:fsBindGymSummaryPreference,enabled:fsGymSummaryEnabled,paint:fsPaintGymTrains,refresh:fsRefreshGymReading,read:fsGymReadingFor})',env);
 return {api,env,now,calls,classes,barTrainCell,gymStarted,release:()=>release({gym:{id:1}})};
}
test('unbound and unavailable preferences preserve existing display; only explicit false suppresses it',()=>{
 const f=fixture();f.api.paint(f.now,'training');assert.equal(f.barTrainCell.hidden,false);
 let value=false;const dispose=f.api.bind(()=>value);
 f.api.paint(f.now,'training');assert.equal(f.barTrainCell.hidden,true);assert.equal(f.classes.has('fs-has-trains'),false);
 value=null;f.api.paint(f.now,'training');assert.equal(f.barTrainCell.hidden,false);
 dispose();f.api.paint(f.now,'war');assert.equal(f.barTrainCell.hidden,true);
});
test('disabled module skips its dedicated catalog and gym requests without clearing shared storage',async()=>{
 const f=fixture();f.env.localStorage.setItem('unrelated','retained');
 const dispose=f.api.bind(()=>false);
 await f.api.refresh(f.now);assert.deepEqual(f.calls,[]);
 assert.equal(f.env.localStorage.getItem('unrelated'),'retained');dispose();
});
test('in-flight gym result is ignored after preference changes, even when re-enabled before completion',async()=>{
 const f=fixture();let enabled=true;f.api.bind(()=>enabled);
 const pending=f.api.refresh(f.now);await f.gymStarted;assert.deepEqual(f.calls,['catalog','gym']);
 enabled=false;f.api.paint(f.now,'training');enabled=true;f.api.paint(f.now,'training');
 f.release();await pending;assert.equal(f.api.read(123,f.now),null);assert.deepEqual(f.calls,['catalog','gym']);
});
test('old binding disposal cannot clear a replacement, and preferences never grant personal permission',()=>{
 const f=fixture(),old=f.api.bind(()=>true),current=f.api.bind(()=>false);old();assert.equal(f.api.enabled(),false);
 current();assert.equal(f.api.enabled(),true);f.env.verified.permissions=[];f.api.paint(f.now,'training');assert.equal(f.barTrainCell.hidden,true);
});
