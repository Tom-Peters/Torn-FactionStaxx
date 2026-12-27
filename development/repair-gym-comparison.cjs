'use strict';
const assert=require('node:assert/strict');
const trials=20;
function summary(rows,key){
 assert.equal(rows.length,trials);
 const values=rows.map(x=>x[key]).sort((a,b)=>a-b);
 assert.ok(values.every(x=>Number.isFinite(x)&&x>0),'Invalid '+key+' sample');
 return {median:values[9],p95:values[18],overLimit:values.filter(n=>n>500).length};
}
async function compareGym(read,log=console.log){
 let passed=true;
 for(const width of [320,390]){
  const samples=[[],[]];
  for(let i=0;i<trials;i++){
   for(const index of [i%2,1-i%2]){
    const result=await read(width,index);
    samples[index].push(result);
    log('Gym sample',width,i+1,index?'candidate':'baseline',JSON.stringify(result));
   }
  }
  for(const key of ['bar','planner']){
   const before=summary(samples[0],key),after=summary(samples[1],key);
   const delta=after.p95-before.p95;
   log('Gym comparison',width,key,JSON.stringify({before,after,delta,reviewSlowdown:delta>0}));
   if(after.p95>500)passed=false;
  }
 }
 assert.ok(passed,'Cold Gym candidate p95 exceeded 500 ms');
}
module.exports={compareGym,summary};
