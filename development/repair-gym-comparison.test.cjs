'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {compareGym,summary}=require('./repair-gym-comparison.cjs');
const silent=()=>{};
test('20 paired cold loads per build and width alternate first position and accept equality',async()=>{
 const calls=[];
 await compareGym(async(width,index)=>{calls.push([width,index]);return {bar:500,planner:500};},silent);
 assert.equal(calls.length,80);
 for(const width of [320,390])assert.deepEqual(calls.filter(x=>x[0]===width).map(x=>x[1]),Array(10).fill([0,1,1,0]).flat());
 const rows=Array.from({length:20},(_,i)=>({planner:20-i}));
 assert.deepEqual(summary(rows,'planner'),{median:10,p95:19,overLimit:0});
 assert.throws(()=>summary(rows.slice(1),'planner'));
});
test('slow, invalid or failed observations cannot be dropped or averaged across widths',async()=>{
 for(const field of ['bar','planner']){
  let n=0;
  await assert.rejects(compareGym(async(width,index)=>({bar:40,planner:70,
   ...(width===390&&index&&++n<=2?{[field]:501}:{})}),silent),/p95/);
  await assert.rejects(compareGym(async()=>({bar:40,planner:70,[field]:NaN}),silent),/Invalid/);
 }
 await assert.rejects(compareGym(async()=>{throw Error('navigation failed');},silent),/navigation failed/);
});
