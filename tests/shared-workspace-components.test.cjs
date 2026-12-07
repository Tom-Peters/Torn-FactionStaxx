'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
function segment(name){const i=src.indexOf('function '+name+'('),j=src.indexOf('\nfunction ',i+1);return src.slice(i,j<0?src.length:j);}
function make(tag,text,parent,cls){const n={tag,textContent:text,className:cls||'',children:[],dataset:{},attrs:{},style:{setProperty(k,v){this[k]=v;}},classList:{add(k){n.className+=' '+k;}},setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this.attrs[k];},querySelectorAll(){return this.children.filter(c=>c.tag==='button'&&c.dataset.tab);}};if(parent)parent.children.push(n);return n;}
function button(text,parent,fn,cls){const b=make('button',text,parent,cls);b.onclick=fn;return b;}
test('shared metric cards preserve zero, notes, actions and unknown labels',()=>{
 const metric=new Function('make','button',segment('fsMetricCard')+'\n;return fsMetricCard')(make,button);
 const parent=make('div'),m=metric(parent,'Energy',0,{note:'Captured',color:'#38bdf8'});
 assert.equal(m.value.textContent,0);assert.equal(m.note.textContent,'Captured');assert.equal(m.card.style['--fs-tile-accent'],'#38bdf8');
 const a=metric(parent,'Review','Unknown',{action:()=>42});assert.equal(a.card.tag,'button');assert.equal(a.card.onclick(),42);assert.equal(a.value.textContent,'Unknown');assert.equal(a.note,null);
});
test('shared toolbar and selected subnavigation preserve actions and accessibility',()=>{
 const toolbar=new Function('make','button','fsControlIcon',segment('fsToolbar')+'\n;return fsToolbar')(make,button,(n,k)=>{n.icon=k;});
 const parent=make('div'),t=toolbar(parent,'War readiness',()=>42,{topLevel:true});
 assert.equal(t.heading.textContent,'War readiness');assert.equal(t.refresh.onclick(),42);assert.equal(t.refresh.icon,'refresh');
 const nav=make('nav'),a=button('A',nav),b=button('B',nav);a.dataset.tab='a';b.dataset.tab='b';
 const select=new Function(segment('fsSelectTab')+'\n;return fsSelectTab')();select(nav,'a');select(nav,'b');assert.equal(a.attrs['aria-pressed'],'false');assert.equal(a.attrs['aria-current'],undefined);assert.equal(b.attrs['aria-current'],'page');
});
test('workspace loading remains access checked and cached pages avoid skeletons',()=>{
 const state=new Function(segment('fsSetWorkspaceState')+'\n;return fsSetWorkspaceState')();const host=make('div');state(host,'loading');assert.equal(host.attrs['aria-busy'],'true');state(host,'ready');assert.equal(host.attrs['aria-busy'],'false');
 const code=segment(src.includes('function selectFeatureLegacy(')?'selectFeatureLegacy':'selectFeature');assert.ok(code.includes("if(!allowedFeature(k)){clearFeatureAccess();return}"));assert.ok(code.includes("if(!cached)loadingState(output"));assert.ok(code.includes("if(!fresh())return"));assert.ok(code.includes("fsSetWorkspaceState(output,'error')"));assert.ok(code.includes("if(e.status===401||e.status===403)"));
 assert.doesNotThrow(()=>new Function(src));assert.doesNotMatch(src,/[^\x00-\x7f]/);
});
