'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {mountAttackBar}=require('../development/attack-assistant/top-bar-renderer.cjs');
function fixture(mount,check){
 class N{
  constructor(tag){this.tag=tag;this.children=[];this.events=new Map();this.attributes={};this.dataset={};this.hidden=false;this.disabled=false;this.focused=false;}
  append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n);}}
  replaceChildren(...nodes){this.children=[];this.append(...nodes);}
  setAttribute(k,v){this.attributes[k]=v;}
  addEventListener(k,f){const a=this.events.get(k)||[];a.push(f);this.events.set(k,a);}
  removeEventListener(k,f){this.events.set(k,(this.events.get(k)||[]).filter(x=>x!==f));}
  fire(k,e={}){if(k==='click'&&this.disabled)return;for(const f of this.events.get(k)||[])f(e);}
  focus(){this.focused=true;}
  contains(n){return n===this||this.children.some(x=>x.contains(n));}
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(n=>n!==this);}
 }
 const doc=new N('document');doc.createElement=t=>new N(t);doc.createElementNS=(_,t)=>new N(t);
 const host=new N('host'),actions=[],a=mount({document:doc,host,onAction:x=>actions.push(x)});
 const find=(n,c)=>n.className===c?n:n.children.map(x=>find(x,c)).find(Boolean);
 const next=find(a.root,'fs-aa-next'),save=find(a.root,'fs-aa-save'),drop=find(a.root,'fs-aa-drop'),menu=find(a.root,'fs-aa-menu'),name=find(a.root,'fs-aa-name'),order=find(a.root,'fs-aa-order'),mode=find(a.root,'fs-aa-mode');
 const menuButtons=menu.children.filter(x=>x.tag==='button'),menuNext=menuButtons[0],menuSave=menuButtons[1],skip=menuButtons[2],skipSave=menuButtons[3];
 const view={state:'ready',targetId:20,queueMode:'war',canOpen:true,canSkip:true};
 const p={visible:true,canOpen:true,count:4,ff:2.84,name:'Player <example>',accessibleName:'Player <example>',showName:true,tone:'war',icon:'swords',orderIcon:'clipboard-list',dropdown:{modes:[{id:'war',preferred:true,active:true}]}};
 const cs={visible:true,targetId:40,canOpen:true,ff:1,tone:'red',urgent:true};
 const l={placement:'split',showName:true,inlineSave:true};
 const model={actorId:1,view,presentation:p,chainSave:cs,layout:l};
 const cases=[
 ['starts hidden without evidence',()=>a.root.hidden],
 ['render displays both independent controls',()=>{a.render(model);return !a.root.hidden&&!next.hidden&&!save.hidden&&!next.disabled&&!save.disabled}],
 ['name rendered as text',()=>name.textContent==='Player <example>'&&!name.hidden],
 ['war and chain tones',()=>next.dataset.tone==='war'&&save.dataset.tone==='red'],
 ['order icon',()=>!order.hidden],
 ['next dispatch only explicit click',()=>{next.fire('click');return actions.at(-1).targetId===20&&actions.at(-1).source==='next'}],
 ['chain save distinct target',()=>{save.fire('click');return actions.at(-1).targetId===40&&actions.at(-1).mode==='chain-save'}],
 ['dropdown does not attack',()=>{const count=actions.length;drop.fire('click');return !menu.hidden&&actions.length===count&&drop.attributes['aria-expanded']==='true'}],
 ['menu skip not navigation',()=>{skip.fire('click');return actions.at(-1).kind==='skip'&&actions.at(-1).targetId===20}],
 ['outside skip distinct',()=>{drop.fire('click');skipSave.fire('click');return actions.at(-1).kind==='skip'&&actions.at(-1).targetId===40}],
 ['mode dispatch no attack',()=>{drop.fire('click');mode.fire('click');return actions.at(-1).kind==='mode'&&actions.at(-1).mode==='war'}],
 ['narrow fallback keeps save accessible',()=>{a.render({...model,layout:{placement:'split',showName:false,inlineSave:false}});return name.hidden&&save.hidden&&!menuSave.hidden}],
 ['extreme fallback keeps next accessible',()=>{a.render({...model,layout:{placement:'dropdown'}});return next.hidden&&!menuNext.hidden&&!menuNext.disabled}],
 ['fallback next explicitly dispatches',()=>{drop.fire('click');menuNext.fire('click');return actions.at(-1).targetId===20}],
 ['hidden inline next cannot dispatch',()=>{const n=actions.length;next.fire('click');return next.hidden&&actions.length===n}],
 ['closed menu cannot dispatch',()=>{const n=actions.length;menuNext.fire('click');return menu.hidden&&actions.length===n}],
 ['no space hides entire extension',()=>{a.render({...model,layout:{placement:'hidden'}});const n=actions.length;drop.fire('click');return a.root.hidden&&actions.length===n}],
 ['disabled next cannot dispatch',()=>{a.render({...model,view:{...view,canOpen:false}});const n=actions.length;next.fire('click');return next.disabled&&actions.length===n}],
 ['disabled save cannot dispatch',()=>{a.render({...model,chainSave:{...cs,canOpen:false}});const n=actions.length;save.fire('click');return save.disabled&&actions.length===n}],
 ['retaliation accessibility',()=>{a.render({...model,presentation:{...p,tone:'retaliation',icon:'hospital'}});return next.attributes['aria-label'].includes('Hospitalise manually')}],
 ['escape closes and restores focus',()=>{drop.fire('click');a.root.fire('keydown',{key:'Escape',preventDefault(){},stopPropagation(){}});return menu.hidden&&drop.focused}],
 ['outside pointer closes',()=>{drop.fire('click');doc.fire('pointerdown',{target:new N('other')});return menu.hidden}],
 ['account change closes menu',()=>{drop.fire('click');a.render({...model,actorId:2});return menu.hidden}],
 ['hidden state suppresses actions',()=>{a.render({...model,presentation:{...p,visible:false}});const n=actions.length;next.fire('click');return a.root.hidden&&actions.length===n}],
 ['destroy removes root and global listener',()=>{a.destroy();a.destroy();return host.children.length===0&&(doc.events.get('pointerdown')||[]).length===0}],
 ['destroy blocks stale events',()=>{const n=actions.length;next.fire('click');return actions.length===n}]
 ];for(const [n,f] of cases)check(n,f);
}
fixture(mountAttackBar,(name,fn)=>test(name,()=>assert.equal(fn(),true)));
