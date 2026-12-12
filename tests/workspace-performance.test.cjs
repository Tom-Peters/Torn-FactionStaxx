'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
function segment(name){const i=src.indexOf('function '+name+'('),j=src.indexOf('\nfunction ',i+1);return src.slice(i,j<0?src.length:j);}
test('workspace UI state is bounded and isolated by permissions, connection and war',()=>{
 const factory=new Function("let verified={id:1,war:{warId:7},permissions:['war']},connectionEpoch=1;const accessSignature=a=>JSON.stringify([a.id,a.permissions]);const fsViewStates=new Map();let fsViewStateOwner=null;\n"+['fsClearViewStates','fsViewOwner','fsViewState'].map(segment).join('\n')+"\nreturn {state:fsViewState,clear:fsClearViewStates,change:()=>verified.permissions=[],war:()=>verified.war.warId++,reconnect:()=>connectionEpoch++,size:()=>fsViewStates.size};");
 const v=factory(),a=v.state('enemy',()=>({limit:20}));a.limit=40;assert.equal(v.state('enemy',()=>({limit:20})).limit,40);
 v.change();assert.equal(v.state('enemy',()=>({limit:20})).limit,20);v.state('enemy',()=>({})).limit=50;v.war();assert.equal(v.state('enemy',()=>({limit:20})).limit,20);v.reconnect();assert.equal(v.size(),1);v.state('new',()=>({}));assert.equal(v.size(),1);
 for(let i=0;i<40;i++)v.state(String(i),()=>({}));assert.equal(v.size(),24);v.clear();assert.equal(v.size(),0);
});
test('lazy details build once, only while connected and authorised',()=>{
 let render=0,allowed=false;const handlers={};const card={open:false,isConnected:true,addEventListener(k,fn){handlers[k]=fn}};
 const lazy=new Function(segment('fsLazyDetails')+'\n;return fsLazyDetails')();lazy(card,()=>allowed,()=>render++);
 card.open=true;handlers.toggle();assert.equal(render,0);allowed=true;card.isConnected=false;handlers.toggle();assert.equal(render,0);card.isConnected=true;handlers.toggle();handlers.toggle();assert.equal(render,1);
});
test('bounded lists preserve all matches and guard refresh against stale access',()=>{
 const roster=segment(src.includes('function selectFeatureLegacy(')?'selectFeatureLegacy':'selectFeature'),enemy=segment('renderEnemyRoster'),war=segment('renderWarContribution');
 assert.ok(roster.includes('filtered.slice(0,rosterLimit)'));assert.ok(roster.includes('fsMoreRows(rows,filtered.length,rosterLimit'));
 assert.ok(roster.includes('activityReads.get(key)'));if(src.includes('function fsUiRestoreScroll(')){
  assert.ok(roster.includes("previousFeature===k&&fresh()&&output.dataset.workspaceState==='ready'"));
  assert.ok(roster.includes('fsUiRestoreScroll(previousScroll,fresh)'));
  assert.ok(segment('fsUiRestoreScroll').includes('if(live())panel.scrollTop=top'));
 }else assert.ok(roster.includes('force&&previousFeature===k&&fresh()'));
 assert.ok(enemy.includes('if(summaryData!==data)'));assert.ok(war.includes('if(summaryData!==data)'));
 assert.ok(enemy.includes('fsLazyDetails(item,live'));assert.ok(war.includes('fsLazyDetails(card,live'));
 assert.ok(src.includes("if(!keepUi||!session?.token||session.expires<=Date.now()||fsViewStateOwner!==fsViewOwner())fsClearViewStates()"));
 assert.doesNotThrow(()=>new Function(src));assert.doesNotMatch(src,/[^\x00-\x7f]/);
});

test('dashboard request cache excludes access verification, readiness and writes',()=>{
 const ttl=new Function(segment('fsDashboardReadTTL')+'\nreturn fsDashboardReadTTL')();
 assert.equal(ttl('competition-home'),30000);
 assert.equal(ttl('roster?xanax=7&energy=1'),15000);
 for(const route of ['me','session','war-stacking','medical-readiness','resources','admin','leaderboard?withAccess=1','roster?days=7'])assert.equal(ttl(route),0,route);
});
test('persistent leaderboard cache is scoped, short-lived and never stores credentials',()=>{
 const i=src.indexOf('const PAGE_CACHE_MS='),j=src.indexOf('function featureCacheKey(',i),source=src.slice(i,j);
 const store=new Map(),local={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 const now=Date.now(),session={token:'session-secret',expires:now+100000},identity={id:7},verified={id:7,permissions:['leaderboard']};
 const api=new Function('localStorage','session','identity','verified','faction','allowedFeature','accessSignature',source+'return {load:fsDashboardLocalLoad,save:fsDashboardLocalSave,clear:fsDashboardLocalClear}')(local,session,identity,verified,3,()=>verified.permissions.includes('leaderboard'),v=>JSON.stringify(v.permissions));
 const result={kind:'objective-completion',rows:[{name:'Player',score:2}]};
 api.save('leaderboard','leaderboard?period=today',result,now);
 assert.equal(store.size,1);assert.ok(![...store.values()][0].includes(session.token));
 assert.deepEqual(api.load('leaderboard','leaderboard?period=today',session.token,now+1).data,result);
 assert.equal(api.load('leaderboard','leaderboard?period=today',session.token,now+30000),null);
 assert.equal(api.load('leaderboard','leaderboard?period=today','wrong-token',now+1),null);
 api.save('personal','history',result,now);assert.equal(store.size,1);
 verified.permissions=[];assert.equal(api.load('leaderboard','leaderboard?period=today',session.token,now+1),null);
 api.clear();assert.equal(store.size,0);
});
