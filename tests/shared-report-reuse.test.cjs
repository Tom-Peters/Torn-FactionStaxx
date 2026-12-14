'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const slice=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i+a.length);assert.ok(i>=0&&j>i);return src.slice(i,j);};
const BG='background-feed?sections=medical,profiles&freshness=1',SC='war-opponent-history?includeRoster=1';
function fixture(){
 let now=1797208000000,calls=0,mode='valid',scope='scope-a',request=null;
 const session={token:'a'},verified={war:{warId:12,opponentId:34}};
 const requestFn=async route=>{calls++;if(request)await request;return route===BG?{version:1,asOf:now,sections:{medical:{status:'available',data:{stock:0}},profiles:{status:mode==='partial'?'unavailable':'available',data:{members:[]}}}}:{phase:{warId:12,opponentId:34},history:{opponentId:34,at:now,wars:[]},scoutingRoster:{version:1,warId:12,opponentId:34,observedAt:now-(mode==='stale'?360001:1000),members:[{id:1,name:'Fixture',level:10}]}};};
 const code=slice('function fsDashboardReadTTL(','// Reserve the fast lane').replace(/function fsDashboardReadScope\(auth,route=''\)\{[\s\S]*?\n\}/,'function fsDashboardReadScope(){return scopeFn()}');
 const scouting=slice('function fsScoutingSharedRoster(','function renderOpponentScouting(');
 const api=new Function('Date','session','verified','scopeFn','v3Request','fsApiMetric','clearPageCache','const dashboardReads=new Map(),inFlightReads=new Map();let featureCacheRevision=0;'+scouting+code+'return {v3,ttl:fsDashboardReadTTL,invalidate:()=>{featureCacheRevision++;dashboardReads.clear();inFlightReads.clear()}};')({now:()=>now},session,verified,()=>scope,requestFn,()=>{},()=>{});
 return {...api,calls:()=>calls,advance:ms=>now+=ms,mode:m=>mode=m,scope:x=>scope=x,war:x=>verified.war.warId=x,pause:x=>request=x};
}
test('only exact report queries gain ten second reuse; live war routes remain uncached',()=>{
 const f=fixture();assert.equal(f.ttl(BG),10000);assert.equal(f.ttl(SC),10000);
 for(const route of ['background-feed?sections=medical','background-feed?sections=medical,profiles&freshness=1&withAccess=1','background-feed?sections=medical,profiles&freshness=0','war-opponent-history?includeRoster=0','war-opponent-history?includeRoster=1&report=12','war-native-roster','war-native-combat','war-enemies','war-tactical','me','resources'])assert.equal(f.ttl(route),0,route);
});
test('completed reports reuse only within scope and TTL; force bypasses completed cache',async()=>{
 const f=fixture();let a=await f.v3(BG);a.sections.medical.data.stock=99;f.advance(100);
 assert.equal((await f.v3(BG)).sections.medical.data.stock,0);assert.equal(f.calls(),1);
 await f.v3(BG,'GET','a',null,true);assert.equal(f.calls(),2);
 f.advance(10000);await f.v3(BG);assert.equal(f.calls(),3);
 f.scope('scope-b');await f.v3(BG);assert.equal(f.calls(),4);
 f.invalidate();await f.v3(BG);assert.equal(f.calls(),5);
});
test('partial background, stale scouting and changed war do not reuse',async()=>{
 const f=fixture();f.mode('partial');await f.v3(BG);await f.v3(BG);assert.equal(f.calls(),2);
 f.mode('stale');await f.v3(SC);await f.v3(SC);assert.equal(f.calls(),4);
 f.mode('valid');await f.v3(SC);await f.v3(SC);assert.equal(f.calls(),5);
 f.war(13);await f.v3(SC);assert.equal(f.calls(),6);
});
test('forced refresh joins a live identical in-flight request rather than doubling it',async()=>{
 const f=fixture();let done;f.pause(new Promise(r=>done=r));
 const a=f.v3(BG),b=f.v3(BG,'GET','a',null,true);assert.equal(f.calls(),1);done();await Promise.all([a,b]);
});
test('manual medical and scouting refreshes explicitly bypass completed report cache',()=>{
 assert.match(src,/fsReadBackgroundSections\(auth,\['medical','profiles'\],force\)/);
 assert.match(src,/v3\('war-opponent-history\?includeRoster=1','GET',auth,null,force\)/);
 assert.match(src,/fsToolbar\(box,'Opponent scouting',\(\)=>void load\(true\)\)/);
});
