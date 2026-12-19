'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {observeCombatPage,createCombatPageSampler,routeTarget}=require('./combat-page.cjs');
const {createNativeEvidenceBuffer}=require('./native-evidence-buffer.cjs');
const {projectCombatSources}=require('./combat-sources.cjs');
const actor=12,target=42,now=1700000000000,href='https://www.torn.com/page.php?sid=attack&user2ID=42';
function fixture(labels=['START FIGHT']){
 const css={display:'block',visibility:'visible',opacity:'1'};
 const root={isConnected:true,children:[],querySelectorAll:()=>root.children,contains:n=>root.children.includes(n)};
 const make=(innerText,attrs={})=>({innerText,isConnected:true,parentElement:root,disabled:false,getAttribute:()=>null,closest:()=>null,getClientRects:()=>[{}],getBoundingClientRect:()=>({left:10,right:100,top:10,bottom:50,width:90,height:40}),contains:()=>false,css,...attrs});
 root.children=labels.map(v=>typeof v==='string'?make(v):make(v.label,v.attrs));
 const doc={visibilityState:'visible',hasFocus:()=>true,querySelectorAll:()=>[root],documentElement:{clientWidth:800,clientHeight:600},elementFromPoint:()=>root.children[0]};
 return {root,doc,read:(url=href)=>observeCombatPage({document:doc,href:url,actorId:actor,readStyle:n=>n.css??css})};
}
test('current attack route requires official origin, exact unique query and numeric opponent',()=>{
 assert.equal(routeTarget(href),target);assert.equal(routeTarget(href.replace('/page.php','/loader.php')),target);
 for(const url of [href.replace('www.torn.com','example.com'),href+'&user2ID=43',href+'&sid=attack',href.replace('user2ID=42','user2ID=0'),href.replace('page.php','profiles.php'),href+'#x','https://torn.com@evil.invalid/page.php?sid=attack&user2ID=42'])assert.equal(routeTarget(url),null);
});
test('only focused, exposed native Start Fight control yields page-local preflight',()=>{
 const f=fixture();assert.deepEqual(f.read(),{state:'idle',marker:'native-idle-confirmed',reason:'current-page-preflight'});
 for(const alter of [f=>{f.doc.hasFocus=()=>false;},f=>{f.doc.visibilityState='hidden';},f=>{f.root.children[0].disabled=true;},f=>{f.root.children[0].css={display:'none'};},f=>{f.doc.elementFromPoint=()=>({});},f=>{f.doc.querySelectorAll=()=>[];},f=>{f.doc.querySelectorAll=()=>[f.root,f.root];},f=>{f.root.children[0].getClientRects=()=>[];}]){const g=fixture();alter(g);assert.equal(g.read().state,'unknown');}
 assert.equal(f.read('https://www.torn.com/index.php').state,'unknown');assert.equal(f.read(href.replace('42','12')).state,'unknown');
});
test('fight and pending finish take precedence over start; unknown is not inferred finished',()=>{
 for(const label of ['ESCAPE','LEAVE','MUG','HOSPITALIZE','HOSPITALISE']){
  assert.deepEqual(fixture(['START FIGHT',label]).read(),{state:'active',targetId:target,marker:'native-active-confirmed',reason:'fight-or-finish-pending'});
 }
 for(const labels of [[],['JOIN FIGHT'],['CONTINUE'],['START FIGHT','START FIGHT'],['START FIGHT','JOIN FIGHT'],['ATTACK AGAIN'],['VIEW ATTACK LOG']])assert.equal(fixture(labels).read().state,'unknown');
});
test('actual producer buffer and projection revoke positive evidence on ambiguous or unfocused page',()=>{
 let s={actorId:actor,epoch:'1',pageToken:'p',auth:'a'.repeat(64),warId:null,foreground:true,now};
 const buffer=createNativeEvidenceBuffer({current:()=>s}),f=fixture();
 const sampler=createCombatPageSampler({current:()=>s,capture:buffer.capture,record:buffer.record,readPage:()=>f.read()});
 const project=()=>projectCombatSources({scope:{actorId:actor,epoch:s.epoch,pageToken:s.pageToken,factionId:10},now:s.now,limits:{fightMs:5000},combat:buffer.snapshot().combat});
 assert.equal(sampler.sample(),'current-page-preflight');assert.equal(project().combat.state,'idle');
 s={...s,now:now+1};f.root.children=[];assert.equal(sampler.sample(),'native-state-unconfirmed');assert.equal(project().combat,undefined);
 s={...s,now:now+2};const g=fixture(['MUG']);f.doc.querySelectorAll=()=>[g.root];assert.equal(sampler.sample(),'fight-or-finish-pending');assert.equal(project().combat.state,'active');
 s={...s,pageToken:'other'};assert.equal(project().combat,undefined);assert.equal(sampler.status(),null);
});
test('scope change during DOM read cannot publish; no reader can mint finished state',()=>{
 let s={actorId:actor,epoch:'1',pageToken:'p',auth:'a'.repeat(64),warId:null,foreground:true,now};let calls=0;
 const sampler=createCombatPageSampler({current:()=>s,capture:()=>({}),record:()=>{calls++;},readPage:()=>{s={...s,pageToken:'new'};return fixture().read();}});
 assert.equal(sampler.sample(),null);assert.equal(calls,0);
 let observed=null;const bad=createCombatPageSampler({current:()=>s,capture:()=>({}),record:(_k,_t,input)=>{observed=input;},readPage:()=>({state:'finished',marker:'native-finished-confirmed',targetId:target,reason:'current-page-preflight'})});
 bad.sample();assert.equal(observed.state,'unknown');assert.equal('targetId' in observed,false);bad.close();assert.equal(bad.status(),null);
});

test('native handoff evaluates original evidence at the post-read clock and rejects a changed scope',()=>{
 const {createNativeHandoff}=require('./native-handoff.cjs');let s={actorId:actor,epoch:'1',pageToken:'p',auth:'a'.repeat(64),foreground:true,now};
 let change=false;
 const handoff=createNativeHandoff({runtime:{current:()=>s},signals:{publish(){},pulse:async()=>true},readInput:before=>{s={...s,now:s.now+1,...(change?{pageToken:'other'}:{})};return {actorId:actor,epoch:before.epoch,pageToken:before.pageToken,session:{token:s.auth},combatAt:s.now};},project:x=>({...x,verified:x.combatAt<=x.now})});
 assert.equal(handoff.readObservations().verified,true);change=true;assert.equal(handoff.readObservations(),null);
});

test('ordinary focused recognised page enables navigation-only without combat evidence',()=>{
 const {ordinaryPage}=require('./combat-page.cjs');
 let s={actorId:actor,epoch:'1',pageToken:'p',auth:'a'.repeat(64),warId:null,foreground:true,now};
 const f=fixture(),url='https://www.torn.com/gym.php';let currentUrl=url;
 f.doc.querySelectorAll=()=>[];
 const observations=[];
 const sampler=createCombatPageSampler({current:()=>s,capture:()=>({}),record:(_k,_t,r)=>observations.push(r),readPage:()=>f.read(currentUrl)});
 assert.equal(ordinaryPage(url),true);
 for(const a of [href,'https://www.torn.com/page.php?sid=unknown','https://www.torn.com/gym.php?sid=attack','https://evil.invalid/gym.php','https://www.torn.com/page.php?sid=gym&sid=attack'])assert.equal(ordinaryPage(a),false);
 assert.equal(sampler.sample(),'outside-attack-page');assert.equal(sampler.navigationAvailable(),true);assert.equal(observations.at(-1).state,'unknown');
 s={...s,now:now+5001};assert.equal(sampler.navigationAvailable(),false);
 sampler.sample();s={...s,pageToken:'other'};assert.equal(sampler.navigationAvailable(),false);
 currentUrl=href;sampler.sample();assert.equal(sampler.navigationAvailable(),false);
 currentUrl=url;f.doc.querySelectorAll=()=>[f.root];sampler.sample();assert.equal(sampler.navigationAvailable(),false);
 f.doc.querySelectorAll=()=>[];f.doc.hasFocus=()=>false;sampler.sample();assert.equal(sampler.navigationAvailable(),false);
});
test('navigation-only queues preserve recent target filtering and never override combat evidence',()=>{
 const {prepareCombatQueues}=require('./combat-evidence.cjs'),{topBarModel}=require('./top-bar.cjs');
 const input={now,actor:{id:actor,authorized:true,authorizationAt:now,energyKnown:true,energy:50,energyAt:now},limits:{fightMs:5000,authorizationMs:60000,energyMs:10000,orderMs:90000},preferences:{enabled:true,showTopBar:true,preferredMode:'chain'},war:{active:false,at:now},targets:{chain:[{id:target,statusAt:now-5},{id:43,statusAt:now}]},recent:[{actorId:actor,targetId:target,endedAt:now-1,verified:true}],navigationOnly:true,separateRetaliation:true};
 const q=prepareCombatQueues(input);assert.equal(q.state,'navigation-only');assert.equal(q.fight,null);assert.deepEqual(q.targets.chain.map(t=>t.id),[43]);
 const plan=({mode,targets})=>({mode,state:'prepared',queue:(targets||[]).map(t=>({id:t.id,ff:1}))});
 const view=topBarModel({...input,...q},plan);assert.equal(view.state,'confirm');assert.equal(view.canOpen,true);assert.equal(view.retaliation,null);
 assert.equal(topBarModel({...input,...q,actor:{...input.actor,energy:24}},plan).canOpen,false);
 const active=prepareCombatQueues({...input,combat:{actorId:actor,state:'active',verified:true,at:now,targetId:43}});
 assert.equal(active.state,'preparing');assert.equal(active.navigationOnly,undefined);
 assert.equal(topBarModel({...input,...active},plan).canOpen,false);
 assert.equal(prepareCombatQueues({...input,navigationOnly:false}).state,'checking');
});
