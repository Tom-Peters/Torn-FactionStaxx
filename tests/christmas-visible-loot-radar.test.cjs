'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const start=src.indexOf('// BEGIN CHRISTMAS VISIBLE LOOT RADAR'),end=src.indexOf('// END CHRISTMAS VISIBLE LOOT RADAR');
assert.ok(start>=0&&end>start);
const radar=new Function(src.slice(start,end)+'\nreturn {kind:fsChristmasVisibleLootKind,allowed:fsChristmasRadarAllowed,point:fsChristmasRadarPoint};')();
test('loot classifier recognises known chest and key types without inventing unknown tiers',()=>{
 assert.equal(radar.kind('/images/chests/1.gif'),'Gold chest');
 assert.equal(radar.kind('/images/chests/2.gif'),'Silver chest');
 assert.equal(radar.kind('/images/chests/3.gif'),'Bronze chest');
 assert.equal(radar.kind('/images/chests/4.gif'),'Unknown chest');
 assert.equal(radar.kind('/images/combinationChest/1.gif'),'Combination chest');
 for(const tier of ['Gold','Silver','Bronze'])assert.equal(radar.kind('/images/keys/'+tier.toLowerCase()+'.png'),tier+' key');
 assert.equal(radar.kind('/images/keys/other.png'),'Unknown key');
 assert.equal(radar.kind('/images/gift.png'),'Gift / other item');
 assert.equal(radar.kind(null),null);
});
test('all three foreground, verified season and user gesture gates are mandatory',()=>{
 for(const a of [false,true])for(const b of [false,true])for(const c of [false,true])assert.equal(radar.allowed(a,b,c),a&&b&&c);
 assert.equal(radar.allowed(1,true,true),false);
});
test('viewport geometry clips partial images and rejects invalid or offscreen items',()=>{
 assert.deepEqual(radar.point({left:-20,top:10,right:20,bottom:30},100,100),{x:10,y:20});
 assert.equal(radar.point({left:100,top:0,right:120,bottom:20},100,100),null);
 assert.equal(radar.point({left:NaN,top:0,right:20,bottom:20},100,100),null);
 assert.equal(radar.point(null,100,100),null);
});
test('radar is a native overlay tool, not a new game transport',()=>{
 const section=src.slice(src.indexOf('function renderChristmasVisibleRadar('),src.indexOf('function renderChristmasManualAssistant('));
 assert.match(section,/if\(!e\.isTrusted\)return/);
 assert.match(section,/document\.elementFromPoint/);
 assert.match(section,/url\.origin!==location\.origin/);
 assert.doesNotMatch(section,/\b(?:fetch|XMLHttpRequest|GM_xmlhttpRequest|setInterval)\s*\(/);
 assert.match(src,/fsChristmasRadarClear=renderChristmasVisibleRadar\(body,/);
 assert.match(src,/function closeChristmasManualOverlay\(\)\{fsChristmasRadarClear\?\.\(\)/);
});
