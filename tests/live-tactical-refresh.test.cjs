'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const part=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i+1);assert.ok(i>=0&&j>i);return src.slice(i,j);};
test('native status, points and roster changes are observed but injected UI is ignored',()=>{
 const relevant=new Function(part('function fsNativeTacticalMutation(','function fsQueueLiveTacticalRefresh(')+'return fsNativeTacticalMutation')();
 const element=(matches=[],ancestors=[],descendants=false)=>({nodeType:1,matches:s=>matches.includes(s),closest:s=>ancestors.includes(s)?{}:null,querySelector:()=>descendants?{}:null});
 const row='ul.members-list > li.enemy,ul.members-list > li.your',field='div.status,.points',own='.fsnw-intel,.fsnw-skull-mark,.fs-page-bse,.fs-native-war-controls,#factionstaxx-root,#factionstaxx-status-host';
 const status=element([],[row,field]),injected=element([],[own,row,field]),other=element();
 assert.equal(relevant({type:'characterData',target:{nodeType:3,parentElement:status}}),true);
 assert.equal(relevant({type:'characterData',target:{nodeType:3,parentElement:injected}}),false);
 assert.equal(relevant({type:'characterData',target:other}),false);
 const list=element(['.faction-war,ul.members-list,li.enemy,li.your,div.status,.points']);
 assert.equal(relevant({type:'childList',target:other,addedNodes:[list],removedNodes:[]}),true);
 assert.equal(relevant({type:'childList',target:other,addedNodes:[],removedNodes:[list]}),true);
 assert.equal(relevant({type:'childList',target:other,addedNodes:[element()],removedNodes:[]}),false);
});
test('live events coalesce to one animation frame and repaint on data arrival',()=>{
 const callbacks=[],calls=[],document={hidden:false};
 const schedule=new Function('document','requestAnimationFrame','fsTickNativeCombat','paintStatusBar','fsAttackRuntimeNativeRefresh','panel','warViewNodes','let fsTacticalFrame=null,fsTacticalForce=false;'+part('function fsQueueLiveTacticalRefresh(','function fsTickNativeCombat(')+'return fsQueueLiveTacticalRefresh')(document,cb=>{callbacks.push(cb);return callbacks.length;},force=>{calls.push(['tick',force]);return true;},()=>calls.push(['bar']),()=>calls.push(['attack-refresh']),{hidden:false},{personalAdvice:{draw:()=>calls.push(['panel'])}});
 schedule(false);schedule(true);schedule(false);assert.equal(callbacks.length,1);
 callbacks.shift()();assert.deepEqual(calls,[['tick',true],['bar'],['attack-refresh'],['panel']]);
 schedule(false);callbacks.shift()();assert.deepEqual(calls.slice(4),[['tick',false],['bar'],['attack-refresh'],['panel']]);
 document.hidden=true;schedule(true);assert.equal(callbacks.length,0);
});
test('advice, resources and native changes share refresh path without increasing polling frequency',()=>{
 assert.match(src,/if\(adviceContext\(\)===key\)fsQueueLiveTacticalRefresh\(\)/);
 assert.match(src,/resourceCache=result;if\(warMode\(verified\?\.war\)==='war'\)fsQueueLiveTacticalRefresh\(\)/);
 assert.match(src,/records\.some\(fsNativeTacticalMutation\)/);
 assert.match(src,/setInterval\(fsTickNativeCombat,500\)/);
 assert.match(src,/now-warAdviceAt<fsWarAdviceInterval\(/);
 assert.match(src,/fsPersonalQueue\(data,now,live\)/);
 assert.doesNotThrow(()=>new Function(src));
});

test('accepted member-safe reservation updates queue one tactical refresh after cache commit',async()=>{
 const lane=part('async function fsPollNativeMember(){','function fsNativeEnemyKey(');
 for(const scenario of ['accepted','disabled','rejected','failed','changed-context','hidden']){
  let key='war:account',queued=0,synced=0,requests=0,records=0;
  const state={key,at:0,data:null},document={hidden:false,getElementById:()=>null};
  const response={phase:{warId:5},asOf:2000000000000,friendly:[],roster:{rosterFresh:true,rows:[{id:2,reservation:true}]}};
  const poll=new Function('fsNativeMemberKey','fsNativeMember','document','fsCombatPref','fsAttackCaptureNativeEvidence','fsAttackRecordNativeEvidence','v3','session','verified','validId','fsSharedPublicRoster','warMode','fsWarDisplayObserve','fsWarDisplayFlights','fsSyncNativeCombat','fsQueueLiveTacticalRefresh','Date','let fsNativeMemberBusy=false;'+lane+'return fsPollNativeMember;')(
   ()=>key,state,document,()=>true,()=>scenario==='disabled'?null:{},()=>{records++;return scenario!=='rejected'},
   async()=>{requests++;if(scenario==='failed')throw Error('unavailable');if(scenario==='changed-context')key='other';if(scenario==='hidden')document.hidden=true;return response},
   {token:'fixture'},{war:{warId:5,opponentId:9}},Number.isSafeInteger,()=>null,()=> 'war',()=>{},()=>{},
   ()=>{synced++},()=>{queued++;assert.equal(state.data.enemies.get(2).reservation,true)}, {now:()=>2000000000000}
  );
  await poll();assert.equal(requests,1);
  assert.equal(queued,scenario==='accepted'?1:0);
  assert.equal(synced,['disabled','rejected','failed','hidden'].includes(scenario)?1:0);
  assert.equal(records,['accepted','rejected','hidden'].includes(scenario)?1:0);
  if(scenario==='changed-context')assert.equal(state.data,null);
 }
});
