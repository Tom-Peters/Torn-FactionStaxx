'use strict';
// Invoke with two client checkout roots. Uses only an injected local service.
const path=require('node:path'),assert=require('node:assert/strict');
async function verify(root){
 const {createCoreOutsideClient}=require(path.resolve(root,'development/attack-assistant/outside-core-client.cjs'));
 const now=1700000000000;
 const scope={actorId:12,epoch:'1',pageToken:'p',auth:'a'.repeat(64),revision:1,mode:'chain',warId:null,now,authorizationAt:now,foreground:true,enabled:true,location:'Torn',travelling:false};
 for(const payload of [null,{version:42,actorId:12},{actorId:13,at:now,profiles:[],policy:[]},{actorId:12,at:now,profiles:[],policy:null},new Error('service unavailable')]){
  const requests=[];
  const client=createCoreOutsideClient({readContext:()=>scope,request:async(route,method,auth,body)=>{
   requests.push(body.action);
   if(payload instanceof Error)throw payload;
   return payload;
  }});
  assert.equal(await client.read([42]),false);
  assert.equal(client.snapshot(),null);
  assert.equal(await client.claim(42,'chain'),false);
  assert.equal(client.hasClaim(42,'chain'),false);
  assert.deepEqual(requests,['read']);
  client.close();
 }
}
(async()=>{
 const roots=process.argv.slice(2);assert.equal(roots.length,2);
 for(const [i,root] of roots.entries()){
  await verify(root);
  console.log('PASS '+(i?'candidate':'baseline')+' rejected all five invalid responses without dispatching a claim');
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
