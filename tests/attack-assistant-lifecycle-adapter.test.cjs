'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createAttackLifecycleAdapter}=require('../development/attack-assistant/lifecycle-adapter.cjs');
async function fixtures(factory,check){
 function node(name){return {name,id:'',hidden:false,isConnected:true,parentElement:null,children:[],classList:{contains:x=>x==='sx-bar'},setAttribute(){},get nextSibling(){const a=this.parentElement?.children||[];return a[a.indexOf(this)+1]||null},insertBefore(n,b){n.remove();const i=this.children.indexOf(b);this.children.splice(i<0?this.children.length:i,0,n);n.parentElement=this;},remove(){if(this.parentElement){const a=this.parentElement.children;a.splice(a.indexOf(this),1);this.parentElement=null;}}};}
 function bars(){const host=node('host');host.id='factionstaxx-status-host';const bar=node('bar'),main=node('main'),retry=node('retry'),fs=node('FS');host.insertBefore(bar,null);for(const n of [fs,main,retry])bar.insertBefore(n,null);return {barHost:host,bar,barMain:main};}
 function setup(over={}){
  let s={...bars(),actorId:1,epoch:'e1',pageToken:'p1',enabled:true,permitted:true,consent:true,foreground:true,...over},live=true,subs=[],ticks=[],cleanups=[],modules=[],bridges=[],styles=0;
  const scope={isCurrent:()=>live,guard:f=>(...a)=>live?f(...a):undefined,own:f=>cleanups.push(f)};
  const adapter=factory({document:{createElement:()=>node('slot')},readShell:()=>s,subscribe:f=>{subs.push(f);return ()=>subs.splice(subs.indexOf(f),1)},subscribeTick:f=>{ticks.push(f);return ()=>ticks.splice(ticks.indexOf(f),1)},installStyles:()=>{styles++;return ()=>styles--},createModule:o=>{const m={o,attached:0,refreshes:0,destroyed:0,attach(){this.attached++},refresh(){this.refreshes++},destroy(){this.destroyed++}};modules.push(m);return m;},createBridge:o=>{const b={o,ticks:0,disposed:0,async tick(){this.ticks++},dispose(){this.disposed++}};bridges.push(b);return b;},required:['core.registry']});
  adapter.initialize(scope);adapter.activate(scope);
  return {adapter,modules,bridges,subs,ticks,get s(){return s},get styles(){return styles},set:v=>s={...s,...v},sync:()=>subs[0]?.(),tick:()=>ticks[0]?.(),close:async()=>{live=false;for(const f of cleanups.reverse())await f();}};
 }
 const cases=[
 ['stable module ID',()=>setup().adapter.id==='feature.attack-assistant'],
 ['declared dependencies preserved',()=>setup().adapter.required.join()==='core.registry'],
 ['mount after existing phase group',()=>setup().s.bar.children.map(n=>n.name).join()==='FS,main,slot,retry'],
 ['one module and bridge',()=>{const x=setup();return x.modules.length===1&&x.bridges.length===1&&x.modules[0].attached===1}],
 ['no verification on mount',()=>setup().bridges[0].ticks===0],
 ['same shell refresh no remount',()=>{const x=setup();x.sync();return x.modules.length===1&&x.modules[0].refreshes===1}],
 ['explicit shared tick only',async()=>{const x=setup();await x.tick();return x.bridges[0].ticks===1}],
 ['disabled not mounted',()=>setup({enabled:false}).modules.length===0],
 ['missing consent not mounted',()=>setup({consent:false}).modules.length===0],
 ['hidden document not mounted',()=>setup({foreground:false}).modules.length===0],
 ['wrong host rejected',()=>{const x=setup();x.s.barHost.id='other';x.sync();return x.modules[0].destroyed===1}],
 ['hidden bar tears down',()=>{const x=setup();x.s.barHost.hidden=true;x.sync();return x.modules[0].destroyed===1&&x.s.bar.children.length===3}],
 ['revoked permission tears down',()=>{const x=setup();x.set({permitted:false});x.sync();return x.modules[0].destroyed===1&&x.bridges[0].disposed===1}],
 ['account switch destroys previous scope',()=>{const x=setup();x.set({actorId:2});x.sync();return x.modules.length===2&&x.modules[0].destroyed===1&&!x.modules[0].o.isCurrent()}],
 ['page change rebinds',()=>{const x=setup();x.set({pageToken:'p2'});x.sync();return x.modules.length===2&&x.bridges[0].disposed===1}],
 ['epoch change rebinds',()=>{const x=setup();x.set({epoch:'e2'});x.sync();return x.modules.length===2}],
 ['replaced Torn content rebinds',()=>{const x=setup(),old=x.s.bar;x.set(bars());x.sync();return old.children.length===3&&x.s.bar.children.length===4}],
 ['stale bridge refresh ignored',()=>{const x=setup();x.set({actorId:2});x.sync();x.bridges[0].o.onRefresh();return x.modules[0].refreshes===0&&x.modules[1].refreshes===0}],
 ['current bridge refresh allowed',()=>{const x=setup();x.bridges[0].o.onRefresh();return x.modules[0].refreshes===1}],
 ['tick after revocation never dispatches',async()=>{const x=setup();x.set({consent:false});await x.tick();return x.bridges[0].ticks===0&&x.bridges[0].disposed===1}],
 ['cleanup subscriptions style and owned slot',async()=>{const x=setup();await x.close();return x.subs.length===0&&x.ticks.length===0&&x.styles===0&&x.s.bar.children.length===3&&x.modules[0].destroyed===1}],
 ['late scheduler callback blocked',async()=>{const x=setup(),f=x.ticks[0];await x.close();await f();return x.bridges[0].ticks===0}]
 ];for(const [n,f] of cases)await check(n,f);
}
test('attack lifecycle adapter',async t=>{await fixtures(createAttackLifecycleAdapter,async(n,f)=>{await t.test(n,async()=>assert.equal(await f(),true));});});
