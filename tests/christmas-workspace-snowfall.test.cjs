const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const src=fs.readFileSync(require('node:path').join(__dirname,'../FactionStaxx.user.js'),'utf8');
const css=src.split('// BEGIN CHRISTMAS WORKSPACE SNOWFALL')[1].split('// END CHRISTMAS WORKSPACE SNOWFALL')[0];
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
 assert.ok(src.includes("node.toggleAttribute('data-ct-snow',!!day&&fsChristmasSnowEnabled())"));
 assert.ok(src.includes("fsChristmasFestiveDay(Date.now(),allowedFeature('seasonal'),fsChristmasFestiveDisabled())"));
});
