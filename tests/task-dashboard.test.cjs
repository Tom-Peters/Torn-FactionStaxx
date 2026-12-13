'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const groups=new Function(src.slice(src.indexOf('function fsTaskGroups('),src.indexOf('function fsTaskStage('))+';return fsTaskGroups')();
test('task categories preserve each permitted tool exactly once, including future tools',()=>{
 const defs=new Function(src.slice(src.indexOf('const featureDefs='),src.indexOf('let featureEpoch='))+';return featureDefs')();
 for(const available of [defs,defs.filter(([k])=>['personal','objectives','leaderboard','competitions'].includes(k)),[['future','New tool']],[]]){
  const result=groups(available);assert.ok(result.every(g=>g[3].length));
  assert.deepEqual(result.flatMap(g=>g[3].map(([k])=>k)).sort(),available.map(([k])=>k).sort());
 }
});
test('dashboard does not automatically mount a category report; leaving invalidates pending private reads',()=>{
 const access=src.slice(src.indexOf('function renderFeatureAccess('),src.indexOf('function canViewWarReadiness('));
 const leave=src.slice(src.indexOf('function fsTaskLeaveTool('),src.indexOf('let lastMemberWorkspace='));
 if(src.includes('function fsUiOptions(){')){
  const shell=src.slice(src.indexOf('function fsUiOptions('),src.indexOf('function canViewWarReadiness('));
  assert.ok(shell.includes('keys.filter(fsUiAllowed)'));
  if(src.includes('function fsUiLanding(')){
   assert.ok(access.includes('fsUiGo(fsUiLanding(prior),true)'));
   const landing=src.slice(src.indexOf('function fsUiLanding('),src.indexOf('function fsUiPhaseLabel('));
   assert.ok(landing.includes('fsUiRouteAllowed(prior)'));
   const choose=(warAllowed,choice,prior=null,priorAllowed=false,warId=7)=>new Function('fsUiRouteAllowed','fsUiAllowed','verified','fsUiDashboardChoice',landing+';return fsUiLanding')(
    r=>priorAllowed&&r===prior,k=>k==='@war'&&warAllowed,{id:42,war:{warId}},choice)(prior);
   assert.deepEqual(choose(true,null),{key:'@war'});
   assert.deepEqual(choose(false,null),{key:'@home'});
   assert.deepEqual(choose(true,{context:'42:7',key:'@home'}),{key:'@home'});
   assert.deepEqual(choose(true,{context:'42:6',key:'@home'}),{key:'@war'});
   const previous={key:'personal'};
   assert.equal(choose(true,null,previous,true),previous);
   assert.deepEqual(choose(true,null,previous,false),{key:'@war'});
  }else{
   assert.ok(access.includes("prior&&fsUiAllowed(prior.key)?prior:"));
   assert.ok(access.includes("?'@war':'@home'"));
  }
  assert.ok(shell.includes("if(k==='@home')fsUiDrawHome()"));
  assert.ok(shell.includes('featureEpoch++;activeFeature=null;featureBody.replaceChildren()'));
 }else{
  assert.ok(access.includes('featureDefs.filter(([k])=>allowedFeature(k))'));
  assert.ok(access.includes('fsTaskLeaveTool(label)'));
  assert.ok(access.includes('fsTaskStage();'));
  assert.ok(access.includes('if(previous&&allowedFeature(previous)&&!panel.hidden)void selectFeature(previous)'));
  assert.ok(!access.includes('void selectFeature(landing'));
 }
 assert.ok(leave.includes('featureEpoch++;activeFeature=null'));
 assert.ok(leave.includes('featureBody.replaceChildren()'));
 assert.ok(src.includes('fsTaskStage(null,k)'));
 assert.doesNotThrow(()=>new Function(src));
});
