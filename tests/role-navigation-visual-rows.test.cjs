'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
function segment(name){const i=src.indexOf('function '+name+'('),j=src.indexOf('\nfunction ',i+1);return src.slice(i,j<0?src.length:j);}
test('role navigation never adds features outside the available permission set',()=>{
 const groups=new Function('circleNavGroups',segment('fsNavigationGroups')+';return fsNavigationGroups')((a)=>[['Faction',a]]);
 const small=[['objectives','Today'],['personal','Activity']];assert.equal(groups(small,false).length,0);
 const available=[...small,['development','Growth'],['leaderboard','Rankings'],['competitions','Competitions'],['manage_faction','Overview'],['future','Future']];
 const result=groups(available,false),keys=result.flatMap(([,rows])=>rows.map(([key])=>key));
 assert.deepEqual([...keys].sort(),available.map(([key])=>key).sort());assert.equal(new Set(keys).size,available.length);
 assert.equal(groups(small,true)[0][0],'Faction');
 const taskGroups=new Function(segment('fsTaskGroups')+';return fsTaskGroups')();
 const taskKeys=taskGroups(available).flatMap(g=>g[3].map(([k])=>k));assert.deepEqual(taskKeys.sort(),available.map(([k])=>k).sort());
 const nav=segment('renderFeatureAccess');
 if(src.includes('function fsUiOptions(){')){
  if(src.includes('function fsUiLanding(')){assert.ok(nav.includes('fsUiGo(fsUiLanding(prior),true)'));assert.ok(segment('fsUiLanding').includes('fsUiRouteAllowed(prior)'));assert.ok(segment('fsUiRouteAllowed').includes('fsUiAllowed(r.key)'));}else assert.ok(nav.includes('fsUiAllowed(prior.key)'));
  assert.ok(segment('fsUiOptions').includes('keys.filter(fsUiAllowed)'));
  if(src.includes('function fsUiQuickRoutes(){')){assert.ok(segment('fsUiQuickRoutes').includes('keys.filter(fsUiAllowed)'));const home=segment('fsUiDrawHome'),renderer=src.includes('function fsHubPaintHomeTools(){')?segment('fsHubPaintHomeTools'):home;if(renderer!==home)assert.ok(home.includes('fsHubPaintHomeTools()'));assert.ok(renderer.includes('fsUiQuickRoutes()'));assert.ok(renderer.includes('fsUiAllowed(key)'));assert.ok(segment('fsUiDrawDirectory').includes('fsUiOptions()'));assert.ok(segment('fsUiDrawDirectory').includes('fsUiAllowed(key)'));}else if(src.includes('function fsUiOpenCategory(')){assert.ok(segment('fsUiDrawHome').includes('fsUiOptions()'));assert.ok(segment('fsUiOpenCategory').includes('fsUiOptions()'));assert.ok(segment('fsUiOpenCategory').includes('fsUiAllowed(key)'));}else assert.ok(segment('fsUiPaintNav').includes('fsUiOptions()'));
 }else{
  assert.ok(nav.includes('items.some(([k])=>allowedFeature(k))'));assert.ok(nav.includes('activeFeature!==k&&allowedFeature(k)'));
 }
 assert.ok(src.includes('.fs-feature-nav.fs-grouped-nav[hidden]'));
});
test('player summaries preserve unknown values and text status',()=>{
 function make(tag,text,parent,cls){const n={tag,textContent:text,className:cls,dataset:{},children:[]};if(parent)parent.children.push(n);return n;}
 const summary=new Function('make',segment('fsPlayerSummary')+'\n;return fsPlayerSummary')(make);
 const card=make('details'),head=summary(card,'Member','Unknown','BSE unknown','Hospital','unknown');
 assert.equal(head.tag,'summary');assert.equal(head.dataset.tone,'unknown');assert.equal(head.children[0].children[1].textContent,'Unknown');assert.equal(head.children[1].children[0].textContent,'BSE unknown');
});
test('visual matchup evidence is cleared on refresh, failure and close',()=>{
 const code=segment('renderWarMatchups');assert.ok(code.includes('if(force){openId=null;detailSerial++'));assert.ok(code.includes('detailSerial++;openId=null;data=null;coverage.replaceChildren();drawRows()'));assert.ok(code.includes('requestSerial++;detailSerial++;busy=false;data=null;openId=null'));assert.ok(code.includes('serial!==detailSerial||openId!==target.id'));assert.ok(code.includes("list.replaceChildren();updateQuick(data?.enemies||null"));
 assert.ok(segment('renderCircleSummary').includes("totalsByKey.get('hitE')"));
 assert.doesNotThrow(()=>new Function(src));assert.doesNotMatch(src,/[^\x00-\x7f]/);
});
