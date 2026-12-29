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
 assert.match(style.textContent,/data-fs-new-year=finale/);
 assert.match(style.textContent,/@keyframes fs-ct-finale/);
 assert.match(style.textContent,/--fs-radius-e:1\.5/);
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

const local=(...parts)=>new Date(...parts).getTime();
const sync=src.slice(src.indexOf('const fsChainBonuses='),src.indexOf('function renderChristmasAdvent('));
function render({at=local(2026,11,29),mode='preparing',grant=true,disabled=false,optOut=false,permitted=false,subtitle,stages}={}){
 const attributes=[];
 const node=(dataset={})=>({querySelector:()=>subtitle,dataset,style:{setProperty(){}},hasAttribute:()=>false,toggleAttribute:(name,on)=>attributes.push([name,on])});
 const context={root:node(stages?.root),barHost:node(stages?.bar),Date:class extends Date{static now(){return at;}},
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
test('late December through 1 January local time includes both boundaries and stops at midnight',()=>{
 for(const [at,expected] of [[local(2026,11,26)-1,false],[local(2026,11,26),true],[local(2027,0,2)-1,true],[local(2027,0,2),false]])
  assert.equal(render({at}).enabled,expected);
});
test('both opt-outs still apply in and outside the seasonal workspace',()=>{
 for(const permitted of [true,false]){
  assert.equal(render({permitted,disabled:true}).enabled,false);
  assert.equal(render({permitted,optOut:true}).enabled,false);
  assert.equal(render({permitted}).enabled,true);
 }
});
test('New Year caption rolls over at local midnight and restores the original workspace heading',()=>{
 const subtitle={textContent:'Original version caption',dataset:{}};
 render({subtitle,at:local(2026,11,29,15,24)});
 assert.equal(subtitle.textContent,'2027 in 2d 8h 36m local');
 render({subtitle,at:local(2026,11,31,23,59,59)});
 assert.equal(subtitle.textContent,'2027 in 0h 1m local');
 render({subtitle,at:local(2027,0,1)});
 assert.equal(subtitle.textContent,'Happy New Year 2027!');
 render({subtitle,at:local(2027,0,2)});
 assert.equal(subtitle.textContent,'Original version caption');
 for(const change of [{optOut:true},{mode:'war',permitted:true},{grant:false,permitted:true}]){
  render({subtitle});
  assert.equal(render({subtitle,...change}).enabled,false);
  assert.equal(subtitle.textContent,'Original version caption');
 }
});
test('both headers switch to the finale at 22:00 local, then clear at the end of 1 January',()=>{
 const stages={root:{},bar:{}},subtitle={textContent:'Original',dataset:{}};
 const check=(at,stage,change={})=>{
  render({at,stages,subtitle,...change});
  for(const node of Object.values(stages))assert.equal(node.fsNewYear,stage);
 };
 const start=local(2026,11,31,22),end=local(2027,0,2);
 check(local(2026,11,30,23),'true');
 check(start-1,'true');
 check(start,'finale');
 assert.equal(subtitle.textContent,'2027 in 2h 0m local');
 for(const change of [{mode:'war'},{optOut:true},{disabled:true},{grant:false}]){
  check(start,undefined,change);check(start,'finale');
 }
 check(local(2027,0,1),'finale');
 assert.equal(subtitle.textContent,'Happy New Year 2027!');
 check(end-1,'finale');
 check(end,undefined);
 assert.equal(subtitle.textContent,'Original');
});
test('the same instant has different New Year stages on devices east and west of UTC',()=>{
 const original=process.env.TZ;
 try{
  const at=Date.UTC(2026,11,31,20);
  for(const [zone,stage,label] of [
   ['America/New_York','true','2027 in 9h 0m local'],
   ['Europe/London','true','2027 in 4h 0m local'],
   ['Asia/Kathmandu','finale','Happy New Year 2027!'],
   ['Africa/Johannesburg','finale','2027 in 2h 0m local']
  ]){
   process.env.TZ=zone;
   const stages={root:{},bar:{}},subtitle={textContent:'Original',dataset:{}};
   render({at,stages,subtitle});
   assert.equal(stages.bar.fsNewYear,stage,zone);
   assert.equal(subtitle.textContent,label,zone);
  }
 }finally{if(original===undefined)delete process.env.TZ;else process.env.TZ=original}
});

function moments(){
 const at=Date.UTC(2027,0,5,12);
 const node=()=>({dataset:{},toggleAttribute(){},hasAttribute:()=>false});
 const ctx={root:node(),barHost:node(),document:{hidden:false},barResuming:false,barEnabled:()=>true,
  statusBarAllowed:()=>true,identity:{id:7,member:true},verified:{id:7,permissions:['war']},connectionEpoch:1,
  faction:20,fsNavHydrated:{chain:false},fsOfficialRows:v=>Array.isArray(v)?v:[],
  fsChristmasFestiveDay:()=>0,allowedFeature:()=>false,fsChristmasFestiveDisabled:()=>false,fsChristmasSnowEnabled:()=>true,
  now:at,Date:class extends Date{static now(){return ctx.now;}}};
 const api=vm.runInNewContext(sync+';({chain:fsCelebrateChain,win:fsObserveRankedWin,paint:syncChristmasFestive,moment:()=>fsMoment})',ctx);
 return {ctx,api,at,observe:(count,urgent=false,source='native')=>api.chain({count,source,remaining:180,cooldown:0},ctx.now,urgent)};
}
test('chain celebrations require a live crossing, skip urgent warnings and expire',()=>{
 for(const milestone of [10,25,50,100,250,500,1000,2500,5000,10000,25000,50000,100000]){
  const {ctx,api,observe}=moments();
  observe(milestone-1);
  assert.equal(api.moment(),null);
  observe(milestone+1);api.paint();
  assert.equal(ctx.barHost.dataset.fsMoment,'chain');
  assert.equal(ctx.root.dataset.fsMoment,'chain');
  ctx.now+=6000;api.paint();
  observe(milestone-1);observe(milestone+1);
  assert.equal(api.moment(),null);
  assert.equal(ctx.barHost.dataset.fsMoment,undefined);
 }
 const {ctx,api,observe}=moments();
 observe(10);observe(25,true);
 ctx.fsNavHydrated.chain=true;observe(50,false,'api');
 ctx.connectionEpoch++;observe(100);
 assert.equal(api.moment(),null);
 observe(250);ctx.fsChristmasSnowEnabled=()=>false;api.paint();
 assert.equal(api.moment(),null);
});
test('a recent completed ranked win must match the current war, winner and participants',()=>{
 const {ctx,api,at}=moments(),w={warId:32,opponentId:9};
 const row={id:32,winner:20,end:at/1000-60,factions:[{id:20},{id:9}]};
 for(const change of [{end:null},{end:at/1000+1},{end:at/1000-901},{winner:9},{winner:null},{id:33},{factions:[{id:20},{id:10}]}]){
  api.win({rankedwars:[{...row,...change}]},w,at);assert.equal(api.moment(),null);
 }
 api.win({rankedwars:[row]},w,at);api.paint();
 assert.equal(ctx.barHost.dataset.fsMoment,'win');
 ctx.now+=6000;api.paint();api.win({rankedwars:[row]},w,ctx.now);
 assert.equal(api.moment(),null);
});
