'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {mountModuleSettingsControls}=require('./module-settings-controls.cjs');
class Node extends EventTarget{
 constructor(tag,doc){super();this.tag=tag;this.ownerDocument=doc;this.children=[];this.attrs={};this.disabled=false;this.checked=false;}
 append(...children){for(const child of children){child.parent=this;this.children.push(child);}}
 replaceChildren(...children){if(this.children.some(child=>child.contains(this.ownerDocument.activeElement)))this.ownerDocument.activeElement=null;for(const child of this.children)child.parent=null;this.children=[];this.append(...children);}
 contains(node){return this===node||this.children.some(child=>child.contains(node));}
 focus(){if(!this.disabled)this.ownerDocument.activeElement=this;}
 setAttribute(k,v){this.attrs[k]=v;}
 remove(){if(this.parent){this.parent.children=this.parent.children.filter(x=>x!==this);this.parent=null;}}
}
const doc={activeElement:null,createElement:tag=>new Node(tag,doc)};
function find(node,tag){return [ ...(node.tag===tag?[node]:[]),...node.children.flatMap(n=>find(n,tag))];}
function fixture(){
 doc.activeElement=null;
 const host=doc.createElement('div'),calls=[];
 let s={status:'READY',busy:false,groups:[{label:'Training',rows:[{id:'gym',label:'Gym summary',description:'Show available trains',checked:true,editable:true},{id:'core',label:'Required',description:'Essential',checked:true,editable:false,reason:'MANDATORY'}]}]};
 let release;
 const controller={snapshot:()=>s,load:async()=>{calls.push('load');},change:(id,value)=>{calls.push([id,value]);s={...s,status:'SAVING',busy:true};return new Promise(resolve=>{release=()=>{s={...s,status:'CONFLICT',busy:false};resolve();};});}};
 return {host,calls,controller,set:snapshot=>{s=snapshot;},release:()=>release()};
}
test('module controls mount without requests and render labelled native checkboxes',()=>{
 const f=fixture(),mount=mountModuleSettingsControls(f.host,f.controller);
 const [gym,core]=find(f.host,'input');assert.equal(gym.type,'checkbox');assert.equal(gym.checked,true);assert.equal(core.disabled,true);
 assert.equal(find(f.host,'legend')[0].textContent,'Training');assert.equal(find(f.host,'p')[0].attrs.role,'status');assert.deepEqual(f.calls,[]);
 core.dispatchEvent(new Event('change'));assert.deepEqual(f.calls,[]);
 mount.dispose();assert.equal(f.host.children.length,0);
});
test('explicit edit disables controls until settled and renders authoritative conflict',async()=>{
 const f=fixture(),mount=mountModuleSettingsControls(f.host,f.controller),old=find(f.host,'input')[0];
 old.checked=false;old.dispatchEvent(new Event('change'));
 assert.deepEqual(f.calls,[['gym',false]]);assert.ok(find(f.host,'input').every(n=>n.disabled));
 old.dispatchEvent(new Event('change'));assert.equal(f.calls.length,1);
 f.release();await Promise.resolve();await Promise.resolve();
 assert.equal(find(f.host,'input')[0].checked,true);assert.match(find(f.host,'p')[0].textContent,/changed elsewhere/);
 mount.dispose();
});
test('refresh removes restricted rows and stale detached events cannot trigger a write',()=>{
 const f=fixture(),mount=mountModuleSettingsControls(f.host,f.controller),old=find(f.host,'input')[0];
 f.set({status:'UNAVAILABLE',busy:false,groups:[]});mount.refresh();old.dispatchEvent(new Event('change'));
 assert.equal(find(f.host,'input').length,0);assert.equal(find(f.host,'button')[0].disabled,true);assert.deepEqual(f.calls,[]);
 mount.dispose();old.dispatchEvent(new Event('change'));assert.deepEqual(f.calls,[]);
});
test('disposal during pending operation never remounts content',async()=>{
 const f=fixture(),mount=mountModuleSettingsControls(f.host,f.controller),old=find(f.host,'input')[0];old.dispatchEvent(new Event('change'));
 mount.dispose();f.release();await Promise.resolve();await Promise.resolve();assert.equal(f.host.children.length,0);
});

test('keyboard focus returns to the edited checkbox when the pending operation settles',async()=>{
 const f=fixture(),mount=mountModuleSettingsControls(f.host,f.controller),old=find(f.host,'input')[0];
 old.focus();old.checked=false;old.dispatchEvent(new Event('change'));
 assert.equal(doc.activeElement,find(f.host,'p')[0]);
 f.release();await Promise.resolve();await Promise.resolve();
 assert.equal(doc.activeElement,find(f.host,'input')[0]);
 assert.notEqual(doc.activeElement,old);mount.dispose();
});
test('completion does not steal focus from another control outside the view',async()=>{
 const f=fixture(),mount=mountModuleSettingsControls(f.host,f.controller),old=find(f.host,'input')[0],outside=doc.createElement('button');
 old.focus();old.dispatchEvent(new Event('change'));outside.focus();
 f.release();await Promise.resolve();await Promise.resolve();
 assert.equal(doc.activeElement,outside);mount.dispose();
});
test('refresh restores focus on a retained row without a write',()=>{
 const f=fixture(),mount=mountModuleSettingsControls(f.host,f.controller),old=find(f.host,'input')[0];
 old.focus();mount.refresh();
 assert.equal(doc.activeElement,find(f.host,'input')[0]);assert.notEqual(doc.activeElement,old);
 assert.deepEqual(f.calls,[]);mount.dispose();
});
