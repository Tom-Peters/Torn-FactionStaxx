'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
test('background read scopes results to access revision and validates envelope age',async()=>{
 const start=src.indexOf('async function fsReadBackgroundSections('),end=src.indexOf('function fsSharedMedicalStock(',start);
 assert.ok(start>=0&&end>start);
 let access='member-a',revision=1,mode='fresh',route;
 const get=new Function('fsDashboardReadScope','v3','revision','let featureCacheRevision=revision;'+src.slice(start,end)+'return {read:fsReadBackgroundSections,invalidate:()=>featureCacheRevision++}')(
 ()=>access,async r=>{route=r;if(mode==='changed')access='member-b';if(mode==='revoked')get.invalidate();return {version:1,asOf:Date.now()-(mode==='old'?61000:0),sections:{medical:{status:'available',data:{}}}};},revision);
 assert.ok(await get.read('token',['profiles','medical','profiles']));
 assert.equal(route,'background-feed?sections=medical,profiles&freshness=1');
 mode='old';assert.equal(await get.read('token',['medical']),null);
 mode='changed';assert.equal(await get.read('token',['medical']),null);
 mode='revoked';assert.equal(await get.read('token',['medical']),null);
});

test('optional freshness is validated and scoped without changing legacy data or making new requests',async()=>{
 const start=src.indexOf('async function fsReadBackgroundSections('),end=src.indexOf('function fsSharedMedicalStock(',start);
 let calls=0,mode='valid';
 const read=new Function('fsDashboardReadScope','v3','let featureCacheRevision=1;'+src.slice(start,end)+'return fsReadBackgroundSections')(
 ()=> 'member-a',async()=>{
  calls++;
  const asOf=Date.now(),e={kind:'snapshot',status:'incomplete',freshness:'recent',coverage:'incomplete',observedAt:asOf-1000,ageMs:1000,maxAgeMs:1200000};
  if(mode==='future')e.observedAt=asOf+1000;
  if(mode==='wrong-age')e.ageMs=999;
  if(mode==='bad-coverage')e.coverage='verified';
  if(mode==='wrong-status')e.status='stale';
  return {version:1,asOf,sections:{medical:{status:mode==='failed'?'unavailable':'available',data:{stock:0}},profiles:{status:'available',data:{members:[]}}},...(mode==='legacy'?{}:{freshness:{version:1,asOf:asOf-(mode==='wrong-envelope'?1:0),sections:{medical:e,profiles:e}}})};
 });
 let r=await read('token',['medical']);
 assert.deepEqual(Object.keys(r),['medical']);assert.equal(r.medical.data.stock,0);assert.equal(r.medical.evidence.coverage,'incomplete');
 for(const m of ['legacy','future','wrong-age','bad-coverage','wrong-status','wrong-envelope','failed']){
  mode=m;r=await read('token',['medical']);assert.equal(Object.hasOwn(r.medical,'evidence'),false);assert.equal(r.medical.data.stock,0);
 }
 assert.equal(calls,8);
});
