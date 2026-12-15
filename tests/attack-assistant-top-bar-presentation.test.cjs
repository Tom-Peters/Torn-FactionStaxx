'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {presentation,skipDurationMs,retaliationHaptic}=require('../development/attack-assistant/top-bar-presentation.cjs');
function fixtures(present,duration,haptic,check){
 const now=100000,actor={id:10,authorized:true,authorizationAt:now},war={id:5,active:true};
 const view={state:'ready',mode:'war',queueMode:'war',targetId:20,ff:2.84,count:4,canOpen:true,icon:'swords'};
 const input={now,actor,war,view,preferences:{enabled:true,showTopBar:true,preferredMode:'chain',vibrateRetaliation:true},limits:{authorizationMs:1000,orderMs:1000,retaliationMs:1000},identity:{targetId:20,name:'Opponent 01'},layout:{availableNamePx:100,measuredNamePx:85},assignment:{actorId:10,targetId:20,warId:5,verified:true,at:now,expiresAt:now+1000},capability:{vibration:true,foreground:true}};
 const retal={...input,view:{...view,queueMode:'retaliation',icon:'hospital'},opportunity:{id:'retal-1',actorId:10,targetId:20,verified:true,at:now,until:now+5000}};
 const cases=[
 ['name fits',()=>present(input).name==='Opponent 01'],
 ['no room hides name',()=>present({...input,layout:{availableNamePx:60,measuredNamePx:85}}).name===null],
 ['missing layout hides name',()=>!present({...input,layout:null}).showName],
 ['name retained for accessibility',()=>present({...input,layout:null}).accessibleName==='Opponent 01'],
 ['wrong target name ignored',()=>present({...input,identity:{targetId:21,name:'Other'}}).accessibleName===null],
 ['FF and count always retained',()=>{const v=present({...input,layout:null});return v.ff===2.84&&v.count===4}],
 ['verified assignment shows icon',()=>present(input).orderIcon==='clipboard-list'],
 ['wrong actor assignment ignored',()=>present({...input,assignment:{...input.assignment,actorId:11}}).orderIcon===null],
 ['expired assignment ignored',()=>present({...input,assignment:{...input.assignment,expiresAt:now}}).orderIcon===null],
 ['wrong war assignment ignored',()=>present({...input,assignment:{...input.assignment,warId:6}}).orderIcon===null],
 ['dropdown separate and preferred retained',()=>{const d=present(input).dropdown;return d.separateControl&&d.modes.find(m=>m.id==='chain').preferred&&d.modes.find(m=>m.id==='war').active}],
 ['hidden removes controls',()=>present({...input,view:{...view,state:'hidden'}}).dropdown===null],
 ['unauthorized cannot open',()=>!present({...input,actor:{...actor,authorized:false}}).canOpen],
 ['retal hospital takes visual priority',()=>present(retal).icon==='hospital'&&present(retal).tone==='retaliation'],
 ['skip min',()=>duration(1)===60000],
 ['skip max',()=>duration(1440)===86400000],
 ['skip invalid',()=>[0,1441,1.2,'5',null].every(x=>duration(x)===null)],
 ['new verified retal vibrates',()=>haptic(retal).effect?.type==='vibrate'],
 ['same opportunity no repeat',()=>!haptic({...retal,previous:haptic(retal).state}).effect],
 ['different opportunity alerts',()=>haptic({...retal,previous:haptic(retal).state,opportunity:{...retal.opportunity,id:'retal-2'}}).effect?.type==='vibrate'],
 ['unsupported device no vibration',()=>!haptic({...retal,capability:{vibration:false,foreground:true}}).effect],
 ['background no vibration',()=>!haptic({...retal,capability:{vibration:true,foreground:false}}).effect],
 ['disabled preference no vibration',()=>!haptic({...retal,preferences:{...input.preferences,vibrateRetaliation:false}}).effect],
 ['baseline silent',()=>!haptic({...retal,baseline:true}).effect],
 ['baseline remembers event',()=>!haptic({...retal,previous:haptic({...retal,baseline:true}).state}).effect],
 ['other actor event ignored',()=>!haptic({...retal,opportunity:{...retal.opportunity,actorId:11}}).effect],
 ['expired event ignored',()=>!haptic({...retal,opportunity:{...retal.opportunity,until:now}}).effect],
 ['unverified event ignored',()=>!haptic({...retal,opportunity:{...retal.opportunity,verified:false}}).effect],
 ['hold suppresses vibration',()=>!haptic({...retal,view:{...retal.view,state:'hold'}}).effect],
 ['other account dedup isolated',()=>haptic({...retal,previous:{actorId:11,seen:[{id:'retal-1',until:now+5000}]}}).effect?.type==='vibrate']
 ]; for(const [n,f] of cases)check(n,f);
}
fixtures(presentation,skipDurationMs,retaliationHaptic,(name,fn)=>test(name,()=>assert.equal(fn(),true)));
