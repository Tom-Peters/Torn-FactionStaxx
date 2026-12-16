'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const src=require('./support/readable-bundle.cjs').readReadableBundle();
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
test('plain metric tiles preserve legacy tag/class shape, explicit unknowns, zero and live value handles',()=>{
 const render=new Function('make',segment('fsPlainMetricValue')+'\n;return fsPlainMetricValue')(make);
 const actual=make('div'),expected=make('div');
 function legacy(parent,label,value,cls){
  const tile=make('div',null,parent,'sx-card');make('small',label,tile,'sx-caption');return make('strong',value,tile,cls);
 }
 for(const [label,value,cls] of [['Energy',0,'sx-number'],['Coverage','Unknown','sx-number'],['Status','Unavailable',''],['Live value',null,'sx-number']]){
  const a=cls?render(actual,label,value):render(actual,label,value,'');
  const b=legacy(expected,label,value,cls);
  assert.equal(a,actual.children.at(-1).children[1]);
  if(value===null){a.textContent='Updated';b.textContent='Updated';}
 }
 const shape=n=>[n.tag,n.textContent,n.className,n.children.map(shape)];
 assert.deepEqual(shape(actual),shape(expected));
});
test('shared definition lists preserve each workspace class, ordering, unformatted evidence and tone',()=>{
 const render=new Function('make',segment('fsReadableMetrics')+'\n;return fsReadableMetrics')(make);
 const items=[['Observed',0,'sx-good'],['Missing','Unknown'],['Coverage','0 / 10','sx-warn']];
 for(const cls of ['fs-readable-metrics','fs-profile-facts','fs-comp-challenge-grid','fs-ui-comparison-values']){
  const parent=make('div'),grid=render(parent,items,cls);
  assert.equal(parent.children[0],grid);assert.equal(grid.tag,'dl');assert.equal(grid.className,cls);
  assert.deepEqual(grid.children.map(c=>c.children.map(n=>[n.tag,n.textContent,n.className])),items.map(([label,value,tone])=>[['dt',label,''],['dd',value,tone||'']]));
 }
 assert.equal(render(make('div'),[]).className,'fs-readable-metrics');
});
test('legacy metric and fact grid callers use the shared workspace sources',()=>{
 assert.equal((src.match(/\bfsPlainMetricValue\(/g)||[]).length,22);
 for(const cls of ['fs-profile-facts','fs-comp-challenge-grid','fs-ui-comparison-values']){
  assert.match(src,new RegExp("fsReadableMetrics\\([^\\n]+,'"+cls+"'\\)"));
 }
});
