const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const src=fs.readFileSync(require('node:path').join(__dirname,'../FactionStaxx.user.js'),'utf8');
const css=src.split('// BEGIN FESTIVE WORKSPACE SNOWFALL')[1].split('// END FESTIVE WORKSPACE SNOWFALL')[0];
test('snowfall paints only the opted-in workspace, sticky header, seasonal hero and status bar',()=>{
 for(const selector of ['#factionstaxx-root[data-open=true][data-ct-snow] .sx-panel','#factionstaxx-root[data-open=true][data-ct-snow] .sx-panel .sx-header','#factionstaxx-status-host[data-ct-snow][data-ct-festive] .sx-bar'])assert.ok(css.includes(selector));
 assert.match(css,/@property --fs-ct-snow-progress/);
 assert.match(css,/background-position:calc/);
 assert.match(css,/@keyframes fs-ct-workspace-snow/);
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
 assert.match(css,/animation:none!important/);
 assert.doesNotMatch(css,/[{;]\s*(?:position|display|overflow|z-index|pointer-events|transform|height|width)\s*:/);
 assert.doesNotMatch(css,/\b(?:fetch|setInterval|setTimeout|createElement)\s*\(/);
});
test('snow defaults on but respects explicit opt-out, blocked storage and festive gate',()=>{
 const pref=src.match(/function fsChristmasSnowEnabled\(\)\{\s*try\{[^\n]+\}\s*\}/)[0];
 for(const [stored,wanted] of [[null,true],['1',true],['0',false]]){
  const ctx={localStorage:{getItem:()=>stored}};
  assert.equal(vm.runInNewContext(pref+';fsChristmasSnowEnabled()',ctx),wanted);
 }
 assert.equal(vm.runInNewContext(pref+';fsChristmasSnowEnabled()',{localStorage:{getItem(){throw Error('blocked')}}}),false);
 assert.ok(src.includes("node.toggleAttribute('data-ct-snow',enabled)"));
 assert.ok(src.includes("fsChristmasFestiveDay(Date.now(),allowedFeature('seasonal'),fsChristmasFestiveDisabled())"));
});

const model=vm.runInNewContext(src.split('// BEGIN FESTIVE SNOW INTENSITY')[1].split('// END FESTIVE SNOW INTENSITY')[0]+';({intensity:fsChristmasSnowIntensity,scale:fsChristmasSnowScale})');
const at=(day,hour=0)=>Date.UTC(2026,11,day,hour);
test('snow ramps daily from December 14 and only reaches full strength at confirmed opening',()=>{
 const event={year:2026,startMs:at(19,12),confirmed:true};
 assert.deepEqual([14,15,16,17,18].map(d=>model.intensity(at(d),event)),[25,40,55,70,85]);
 assert.equal(model.intensity(at(19,11),event),95);
 assert.equal(model.intensity(at(19,12),event),100);
 assert.equal(model.intensity(at(25),event),100);
 assert.equal(model.intensity(at(19),{...event,confirmed:false}),95);
 assert.equal(model.intensity(at(25),undefined),95);
 assert.equal(model.intensity(Date.UTC(2027,0,1),event),0);
 assert.equal(model.intensity(NaN,event),0);
});
test('changed official calendar adjusts daily progression and earlier openings reach full intensity',()=>{
 const late={year:2026,startMs:at(24),confirmed:true};
 assert.equal(model.intensity(at(18),late),55);
 assert.equal(model.intensity(at(24),late),100);
 assert.equal(model.intensity(at(16),{year:2026,startMs:at(13),confirmed:true}),100);
 assert.equal(model.intensity(at(14),{year:2025,startMs:at(19),confirmed:true}),25);
});
test('snow scale preserves the original 25 percent appearance and quadruples tile density at full strength',()=>{
 const first=model.scale(25),last=model.scale(100);
 assert.equal(first.size,1);assert.equal(first.spacing,1);
 assert.equal(last.size,2);assert.equal(last.spacing,.5);
 for(const level of [40,55,70,85,95]){const s=model.scale(level);assert.ok(s.size>1&&s.size<2);assert.ok(Math.abs(1/(s.spacing*s.spacing)-level/25)<1e-10)}
 assert.match(css,/var\(--fs-ct-snow-size,1\)/);
 assert.match(css,/var\(--fs-ct-snow-spacing,1\)/);
 assert.ok(src.includes("node.style.removeProperty('--fs-ct-snow-size')"));
 assert.ok(src.includes("node.style.removeProperty('--fs-ct-snow-spacing')"));
});
