'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../src/ui/shell/status-shortcuts.js'),'utf8');
test('Fly follows Faction drugs, remains a manual travel-agency shortcut and follows normal context permission',()=>{
 let allowed=true,war=false,event=null,phase='training';const buttons=[];
 const make=()=>({hidden:false}),button=(label,host,action)=>{const n={label,hidden:false,action,classList:{add(){}},style:{},setAttribute(){}};buttons.push(n);return n;};
 const location={href:'https://www.torn.com/gym.php'},verified={war:{phase}};
 const api=new Function('make','button','barHost','barResuming','fsCombatAllowed','warWorkspaceActive','fsChristmasDisplayMode','fsOtherActiveEvent','verified','location',source+'\nreturn {sync:fsSyncStatusShortcuts,controls:fsCombatControls};')(make,button,{},false,()=>allowed,()=>war,()=>event,()=>null,verified,location);
 const fly=buttons.find(b=>b.label==='Fly'),drug=buttons.findIndex(b=>b.label==='Faction drugs');assert.equal(buttons[drug+1],fly);
 assert.equal(fly.hidden,true);fly.action();assert.match(location.href,/gym\.php$/);
 api.sync();assert.equal(fly.hidden,false);fly.action();assert.equal(location.href,'https://www.torn.com/travelagency.php');
 location.href='https://www.torn.com/gym.php';war=true;api.sync();assert.equal(fly.hidden,true);fly.action();assert.match(location.href,/gym\.php$/);
 war=false;allowed=false;api.sync();assert.equal(fly.hidden,true);assert.equal(api.controls.hidden,true);fly.action();assert.match(location.href,/gym\.php$/);
 allowed=true;event='event';api.sync();assert.equal(fly.hidden,true);
 event=null;for(const p of ['peace','recovery']){verified.war.phase=p;api.sync();assert.equal(fly.hidden,false);}
});
