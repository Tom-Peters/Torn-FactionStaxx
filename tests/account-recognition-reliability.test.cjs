'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
function section(from,to){
 const a=src.indexOf(from),b=src.indexOf(to,a+from.length);
 assert.ok(a>=0&&b>a,'Required auth source section must exist');
 return src.slice(a,b);
}
const classify=new Function(section('function tornApiError(res,body){','async function tornRead(selection,apiKey=PDA_KEY){')+'return tornApiError')();

test('Torn 200 + API error 5 is a rate limit, not invalid permissions',()=>{
 const e=classify({ok:true,status:200},{error:{code:5,error:'Too many requests'}});
 assert.equal(e.apiCode,5);
 assert.equal(e.retryable,true);
 assert.equal(e.retryDelayMs,90000);
 assert.match(e.message,/rate limit/);
 assert.doesNotMatch(e.message,/key permissions/);
});
test('genuine incorrect keys and insufficient permissions remain terminal',()=>{
 for(const code of [1,2,7,13,16,18]){
  const e=classify({ok:true,status:200},{error:{code,error:'Permission denied'}});
  assert.equal(e.retryable,false,'code '+code+' must not preserve access');
 }
});
test('temporary Torn API failures are recognised and given backoff',()=>{
 for(const code of [5,8,9,12,14,15,17]){
  const e=classify({ok:true,status:200},{error:{code,error:'Temporary error'}});
  assert.equal(e.retryable,true,'code '+code);
 }
 assert.equal(classify({ok:true,status:200},{error:{code:14,error:'Daily limit'}}).retryDelayMs,600000);
 assert.equal(classify({ok:false,status:429},null).retryDelayMs,90000);
 assert.equal(classify({ok:false,status:503},null).retryable,true);
 assert.equal(classify({ok:false,status:401},null).retryable,false);
 assert.equal(classify({ok:true,status:200},null).retryable,true);
 assert.equal(classify({ok:true,status:200},{profile:{id:123}}),null);
});
test('a temporary failure retains only an existing unexpired verified server session',()=>{
 const verify=section('async function recognize(force=false){','async function enableConnection(){');
 assert.match(verify,/liveSession=retryable&&identity\?\.member&&verified\?\.id===identity\.id&&session\?\.expires>Date\.now\(\)/);
 assert.match(verify,/if\(liveSession\)/);
 assert.match(verify,/if\(!retryable\)writeSession\(identityCache,null\)/);
 assert.match(verify,/invalidateConnection\(\)/);
 assert.match(verify,/identityRetryAt=Date\.now\(\)/);
});
test('resume restores server-authorised access before rechecking stale Torn identity',()=>{
 const resume=section('async function resumeOrRecognize(){','compactSkin.textContent+=');
 assert.match(resume,/identityKeyProof===resume\.proof/);
 assert.match(resume,/await connect\(\);if\(!recent\)void recognize\(\)/);
 assert.doesNotThrow(()=>new Function(src));
});
