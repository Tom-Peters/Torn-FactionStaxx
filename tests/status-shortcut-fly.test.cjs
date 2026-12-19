'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../src/ui/shell/status-shortcuts.js'),'utf8');
test('Fly follows Faction drugs, remains a manual travel-agency shortcut and follows normal context permission',()=>{
 let allowed=true,war=false,event=null,phase='training';const buttons=[];
 const node=(cls='')=>({cls,hidden:false,children:[],setAttribute(){},append(n){if(n.parent)n.parent.children=n.parent.children.filter(x=>x!==n);this.children.push(n);n.parent=this;}});const host=node(),metric=node(),chain=node('chain');host.append(metric);metric.append(chain);const make=(tag,label,parent,cls)=>{const n=node(cls);parent?.append(n);return n;},button=(label,host,action)=>{const n={label,hidden:false,action,classList:{add(){}},style:{},setAttribute(){}};buttons.push(n);return n;};
 let opened=0,barEnabled=true,resuming=false;const location={href:'https://www.torn.com/gym.php'},verified={id:123,permissions:['personal','status_bar','war'],attackAssistantPilotHint:1,war:{phase}};
 const api=new Function('make','button','barHost','barResuming','fsCombatAllowed','warWorkspaceActive','fsChristmasDisplayMode','fsOtherActiveEvent','verified','location','fsChainCell','statusBarAllowed','barEnabled','fsAttackGrantMatches','fsAttackOpenCombatSettings',source+'\nreturn {sync:fsSyncStatusShortcuts,controls:fsCombatControls,command:fsCommandHost,actionHost:fsAttackCommandHost,fallback:fsAttackCommandFallback};')(make,button,host,false,()=>allowed,()=>war,()=>event,()=>null,verified,location,chain,()=>allowed,()=>barEnabled,()=>false,()=>opened++);
 assert.equal(host.children.at(-1),api.command);assert.equal(api.command.children[0],chain);assert.equal(api.command.children[1],api.actionHost);assert.equal(metric.children.length,0);assert.equal(chain.parent,api.command);
 const fly=buttons.find(b=>b.label==='Fly'),drug=buttons.findIndex(b=>b.label==='Faction drugs');assert.equal(buttons[drug+1],fly);
 assert.equal(fly.hidden,true);fly.action();assert.match(location.href,/gym\.php$/);
 api.sync();assert.equal(api.fallback.hidden,false);assert.equal(buttons.find(b=>b.label==='Attack Next').disabled,true);assert.equal(buttons.find(b=>b.label==='Save Chain').disabled,true);buttons.find(b=>b.label==='Settings').action();assert.equal(opened,1);assert.equal(fly.hidden,false);fly.action();assert.equal(location.href,'https://www.torn.com/travelagency.php');
 location.href='https://www.torn.com/gym.php';war=true;api.sync();assert.equal(fly.hidden,true);fly.action();assert.match(location.href,/gym\.php$/);
 war=false;allowed=false;api.sync();assert.equal(fly.hidden,true);assert.equal(api.controls.hidden,true);assert.equal(api.fallback.hidden,true);buttons.find(b=>b.label==='Settings').action();assert.equal(opened,1);fly.action();assert.match(location.href,/gym\.php$/);
 allowed=true;event='event';api.sync();assert.equal(fly.hidden,true);
 event=null;for(const p of ['peace','recovery']){verified.war.phase=p;api.sync();assert.equal(fly.hidden,false);assert.equal(api.fallback.hidden,false);}barEnabled=false;api.sync();assert.equal(api.fallback.hidden,true);barEnabled=true;verified.attackAssistantPilotHint=0;api.sync();assert.equal(api.fallback.hidden,true);
});
