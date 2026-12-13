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
 assert.equal(route,'background-feed?sections=medical,profiles');
 mode='old';assert.equal(await get.read('token',['medical']),null);
 mode='changed';assert.equal(await get.read('token',['medical']),null);
 mode='revoked';assert.equal(await get.read('token',['medical']),null);
});
