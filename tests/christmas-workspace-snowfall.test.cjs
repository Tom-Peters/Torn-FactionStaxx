const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const src=require('./support/readable-bundle.cjs').readReadableBundle();
const css=src.split('// BEGIN FESTIVE WORKSPACE SNOWFALL')[1].split('// END FESTIVE WORKSPACE SNOWFALL')[0];
test('fireworks paint only the opted-in workspace, sticky header, seasonal hero and status bar',()=>{
 for(const selector of ['#factionstaxx-root[data-open=true][data-ct-snow] .sx-panel','#factionstaxx-root[data-open=true][data-ct-snow] .sx-panel .sx-header','#factionstaxx-root[data-open=true][data-ct-snow] .sx-panel .fs-feature-body .fs-christmas-workspace .fs-seasonal-hero','#factionstaxx-status-host[data-ct-snow] .sx-bar'])assert.ok(css.includes(selector));
 const style={textContent:''};
 vm.runInNewContext(css,{style});
 assert.equal((style.textContent.match(/radial-gradient/g)||[]).length,56);
 assert.match(style.textContent,/@property --fs-radius-a/);
 assert.match(style.textContent,/--fs-drop-b:10px/);
 assert.match(style.textContent,/@keyframes fs-ct-fireworks/);
 assert.doesNotMatch(src,/@keyframes fs-ct-(?:workspace-snow|snowfall|snowbar)/);
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
 assert.match(css,/animation:none!important/);
 assert.doesNotMatch(css,/[{;]\s*(?:position|display|overflow|z-index|pointer-events|transform|height|width)\s*:/);
 assert.doesNotMatch(css,/\b(?:fetch|setInterval|setTimeout|createElement)\s*\(/);
});
test('fireworks default on but respect explicit opt-out, blocked storage and festive gate',()=>{
 const pref=src.match(/function fsChristmasSnowEnabled\(\)\{\s*try\{[^\n]+\}\s*\}/)[0];
 for(const [stored,wanted] of [[null,true],['1',true],['0',false]]){
  const ctx={localStorage:{getItem:()=>stored}};
  assert.equal(vm.runInNewContext(pref+';fsChristmasSnowEnabled()',ctx),wanted);
 }
 assert.equal(vm.runInNewContext(pref+';fsChristmasSnowEnabled()',{localStorage:{getItem(){throw Error('blocked')}}}),false);
 assert.ok(src.includes("node.toggleAttribute('data-ct-snow',enabled)"));
 assert.ok(src.includes("fsChristmasFestiveDay(Date.now(),allowedFeature('seasonal'),fsChristmasFestiveDisabled())"));
});

const sync=src.slice(src.indexOf('function syncChristmasFestive()'),src.indexOf('function renderChristmasAdvent('));
function render({at=Date.UTC(2026,11,29),mode='preparing',grant=true,disabled=false,optOut=false,permitted=false,subtitle}={}){
 const attributes=[];
 const node=()=>({querySelector:()=>subtitle,dataset:{},style:{setProperty(){}},hasAttribute:()=>false,toggleAttribute:(name,on)=>attributes.push([name,on])});
 const context={root:node(),barHost:node(),Date:class extends Date{static now(){return at;}},
  fsChristmasFestiveDisabled:()=>disabled,fsChristmasSnowEnabled:()=>!optOut,
  allowedFeature:()=>permitted,fsChristmasFestiveDay:(now,allowed,off)=>allowed&&!off?19:0,
  verified:{id:123,war:{mode}},identity:{id:123,member:true},warMode:w=>w.mode,
  session:{token:'fixture',expires:at+(grant?1000:0)}};
 vm.runInNewContext(sync+';syncChristmasFestive()',context);
 assert.deepEqual(attributes.map(a=>a[0]),['data-ct-snow','data-ct-snow']);
 assert.equal(attributes[0][1],attributes[1][1]);
 return {enabled:attributes[0][1],festive:context.root.dataset.ctFestive};
}
test('New Year fireworks cover preparation and stacking without reopening event tools',()=>{
 for(const mode of ['preparing','stacking'])assert.deepEqual(render({mode}),{enabled:true,festive:undefined});
 assert.equal(render({mode:'war'}).enabled,false);
 assert.equal(render({grant:false}).enabled,false);
});
test('late December through 1 January UTC includes both boundaries and stops at midnight',()=>{
 for(const [at,expected] of [[Date.UTC(2026,11,26)-1,false],[Date.UTC(2026,11,26),true],[Date.UTC(2027,0,2)-1,true],[Date.UTC(2027,0,2),false]])
  assert.equal(render({at}).enabled,expected);
});
test('both opt-outs still apply in and outside the seasonal workspace',()=>{
 for(const permitted of [true,false]){
  assert.equal(render({permitted,disabled:true}).enabled,false);
  assert.equal(render({permitted,optOut:true}).enabled,false);
  assert.equal(render({permitted}).enabled,true);
 }
});
test('New Year caption rolls over in TCT and restores the original workspace heading',()=>{
 const subtitle={textContent:'Original version caption',dataset:{}};
 render({subtitle,at:Date.UTC(2026,11,29,15,24)});
 assert.equal(subtitle.textContent,'2027 in 2d 8h 36m TCT');
 render({subtitle,at:Date.UTC(2026,11,31,23,59,59)});
 assert.equal(subtitle.textContent,'2027 in 0h 1m TCT');
 render({subtitle,at:Date.UTC(2027,0,1)});
 assert.equal(subtitle.textContent,'Happy New Year 2027!');
 render({subtitle,at:Date.UTC(2027,0,2)});
 assert.equal(subtitle.textContent,'Original version caption');
 for(const change of [{optOut:true},{mode:'war',permitted:true},{grant:false,permitted:true}]){
  render({subtitle});
  assert.equal(render({subtitle,...change}).enabled,false);
  assert.equal(subtitle.textContent,'Original version caption');
 }
});
