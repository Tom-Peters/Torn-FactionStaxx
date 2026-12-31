'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const src=require('./support/readable-bundle.cjs').readReadableBundle();
test('status bar anchors in normal page flow and never overlays the native header',()=>{
 const fn=src.slice(src.indexOf('function statusBarAnchor('),src.indexOf('function syncLauncher('));
 const host=()=>({isConnected:true,closest:()=>null,getClientRects:()=>[{}],prepend(bar){bar.parentElement=this;bar.isConnected=true;}});
 let current=host(),syncs=0;
 const bar={hidden:true,dataset:{},style:{removeProperty(){}},before(anchor){anchor.nextElementSibling=this;},parentElement:null,isConnected:false,remove(){this.parentElement=null;this.isConnected=false;}};
 const doc={createElement:()=>({style:{},setAttribute(){},remove(){this.nextElementSibling=null;}}),querySelectorAll:s=>s==='#mainContainer .content-wrapper'&&current?[current]:[]};
 const pagePrefs=src.slice(src.indexOf('let fsAttackHeaderOverride='),src.indexOf('fsHeaderStyleSelect.onchange='));
 const mount=new Function('document','barHost','syncLauncher','barResuming','statusBarAllowed','identity',pagePrefs+fn+'return mountStatusBar')(doc,bar,()=>syncs++,false,()=>false,null);
 assert.equal(mount(),true);assert.equal(bar.parentElement,current);
 const old=current;current=host();assert.equal(mount(),true);assert.notEqual(bar.parentElement,old);
 current=null;assert.equal(mount(),false);assert.equal(bar.isConnected,false);assert.equal(syncs,3);
 assert.doesNotMatch(src,/document\.body\.prepend\(barHost\)/);
 assert.match(src,/#factionstaxx-status-host\{position:relative;top:auto;z-index:auto/);
});

test('competition status bar uses member rank only, expires stale data and handles absent contests',()=>{
 const fn=src.slice(src.indexOf('function competitionBarSummary('),src.indexOf('function paintStatusBar('));
 const summary=new Function('competitionChallengeName',fn+';return competitionBarSummary')(()=> 'Energy used at the gym');
 const now=1000000,c={id:'a',title:'Test',status:'active',metric:'gym_energy'};
 const data={receivedAt:now,competitions:[c],position:{competitionId:'a',rank:1,rankedCount:3,partial:true,asOf:now}};
 assert.equal(summary(data,now).text,'#1 / 3*');
 assert.equal(summary(data,now).color,'#fbbf24');
 assert.match(summary(data,now).title,/partial logs/);
 assert.equal(summary({...data,position:{...data.position,rank:null}},now).text,'Unranked');
 assert.equal(summary({...data,competitions:[]},now),null);
 assert.equal(summary({...data,position:{...data.position,competitionId:'b'}},now),null);
 assert.equal(summary(data,now+600001),null);
 assert.match(src,/barCompCell\.onclick=\(\)=>openCompetitionLeaderboardFromBar\(\)/);
 assert.match(src,/competitionLeaderboardJump=competitionId\|\|''/);
 assert.match(src,/void selectFeature\('competitions'\)/);
 assert.match(src,/host\.querySelector\('\.fs-comp-rank-list'\)\|\|host\.querySelector\('\.fs-competition-feature'\)/);
 assert.match(src,/needComp\?v3\('competition-home','GET',auth\)/);
});
