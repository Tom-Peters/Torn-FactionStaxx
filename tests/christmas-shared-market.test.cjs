'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const src=require('./support/readable-bundle.cjs').readReadableBundle();
const now=1797173400000,raw={version:1,source:'Torn market value',status:'fresh',observedAt:now-1000,items:[{id:206,name:'Xanax',price:800000}],missing:[]};
const code=src.slice(src.indexOf('function fsChristmasSharedPrices('),src.indexOf('function renderChristmasLootValuation('));
const make=(worker,direct)=>new Function('v3','fsReadTornUrl','fsChristmasMarketCatalog','Date','validId',`let session={token:'fixture'},featureCacheRevision=0;const fsDashboardReadScope=auth=>auth?'scope':'';`+code+'return {load:fsChristmasLoadPrices,expire:()=>{session=null;},change:()=>{featureCacheRevision++;},project:fsChristmasSharedPrices}')(worker,direct,r=>Object.values(r.items),{now:()=>now},n=>Number.isSafeInteger(n)&&n>0);
test('Christmas estimator reuses one shared request with original observation time',async()=>{
 let shared=0,direct=0;
 const c=make(async route=>{shared++;assert.equal(route,'item-prices');return raw;},async()=>{direct++;throw Error('Unexpected direct request');});
 const r=await Promise.all([c.load(),c.load()]);assert.equal(shared,1);assert.equal(direct,0);assert.equal(r[0].at,raw.observedAt);assert.equal(r[0].source,'CoreStaxx');
 assert.equal((await c.load()).items[0].price,800000);assert.equal(shared,1);
});
test('stale or incomplete catalogue uses existing direct fallback',async()=>{
 let direct=0;const c=make(async()=>({...raw,observedAt:now-86400000}),async()=>{direct++;return {items:[{id:1,name:'Item',price:1}]};});
 assert.equal((await c.load()).source,'Torn API');assert.equal(direct,1);
 assert.equal(c.project({...raw,missing:[1]},now),null);
 assert.equal(c.project({...raw,items:[raw.items[0],raw.items[0]]},now),null);
});
test('access revision changes reject late observations and prevent fallback',async()=>{
 let release;const c=make(()=>new Promise(r=>release=r),async()=>{throw Error('Unexpected fallback');});
 const pending=c.load();c.change();release(raw);await assert.rejects(pending,/context changed/);
});

test('explicit market denial blocks direct reads, including concurrent callers',async()=>{
 for(const status of [401,403]){
  let shared=0,direct=0;
  const c=make(async()=>{shared++;throw Object.assign(Error('denied'),{status});},async()=>{direct++;return {items:raw.items};});
  await Promise.all([assert.rejects(c.load(),{status}),assert.rejects(c.load(),{status})]);
  assert.equal(shared,1);assert.equal(direct,0);
 }
});
test('a missing price route retains one manual fallback for a current viewer',async()=>{
 let direct=0;
 const c=make(async()=>{throw Object.assign(Error('old route'),{status:404});},async()=>{direct++;return {items:raw.items};});
 const [a,b]=await Promise.all([c.load(),c.load()]);
 assert.equal(a.source,'Torn API');assert.deepEqual(a,b);assert.equal(direct,1);
});

test('an expired session cannot start or reuse a price read',async()=>{
 let shared=0,direct=0;
 const c=make(async()=>{shared++;return raw;},async()=>{direct++;return {items:raw.items};});
 await c.load();c.expire();await assert.rejects(c.load(),/context changed/);
 assert.equal(shared,1);assert.equal(direct,0);
});

test('market access changes invalidate completed observations and reject future or stale evidence',async()=>{
 let reads=0;
 const c=make(async()=>{reads++;return raw;},async()=>assert.fail('Unexpected direct read'));
 await c.load();c.change();await c.load();
 assert.equal(reads,2);
 assert.equal(c.project({...raw,observedAt:now+1},now),null);
 assert.equal(c.project({...raw,status:'stale'},now),null);
});
