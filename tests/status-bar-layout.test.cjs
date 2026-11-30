'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
test('status bar anchors in normal page flow and never overlays the native header',()=>{
 const fn=src.slice(src.indexOf('function statusBarAnchor('),src.indexOf('function syncLauncher('));
 const host=()=>({isConnected:true,closest:()=>null,getClientRects:()=>[{}],prepend(bar){bar.parentElement=this;bar.isConnected=true;}});
 let current=host(),syncs=0;
 const bar={parentElement:null,isConnected:false,remove(){this.parentElement=null;this.isConnected=false;}};
 const doc={querySelectorAll:s=>s==='#mainContainer .content-wrapper'&&current?[current]:[]};
 const mount=new Function('document','barHost','syncLauncher',fn+'return mountStatusBar')(doc,bar,()=>syncs++);
 assert.equal(mount(),true);assert.equal(bar.parentElement,current);
 const old=current;current=host();assert.equal(mount(),true);assert.notEqual(bar.parentElement,old);
 current=null;assert.equal(mount(),false);assert.equal(bar.isConnected,false);assert.equal(syncs,3);
 assert.doesNotMatch(src,/document\.body\.prepend\(barHost\)/);
 assert.match(src,/#factionstaxx-status-host\{position:relative;top:auto;z-index:auto/);
});
