'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const start=src.indexOf('// BEGIN CHRISTMAS MANUAL GARLAND'),end=src.indexOf('// END CHRISTMAS MANUAL GARLAND');
assert.ok(start>=0&&end>start);
const {solve,tiles,neighbour,verify}=new Function(src.slice(start,end)+'\nreturn {solve:fsGarlandSolve,tiles:fsGarlandTiles,neighbour:fsGarlandNeighbour,verify:fsGarlandVerify};')();
const board=()=>Array.from({length:25},()=>({kind:'empty',rotation:0}));
const put=(b,i,kind,rotation=0)=>{b[i]={kind,rotation};};
test('straight tiles rotate to match two open ends, including an end adjoining an empty tile',()=>{
 const b=board();put(b,0,'straight');put(b,1,'straight');
 const e=[{cell:0,side:3},{cell:1,side:1}],before=JSON.stringify(b),r=solve(b,e);
 assert.equal(r.state,'matched');assert.deepEqual(r.clicks.slice(0,2),[1,1]);
 assert.equal(JSON.stringify(b),before);
});
test('angle rotations follow clockwise orientation and include matching neighbours',()=>{
 const b=board();put(b,0,'angle',0);put(b,1,'angle',0);
 const r=solve(b,[{cell:0,side:2},{cell:1,side:2}]);
 assert.equal(r.state,'matched');assert.deepEqual(r.rotations.slice(0,2),[1,2]);assert.deepEqual(r.clicks.slice(0,2),[1,2]);
});
test('invalid ends, occupied adjacent end cells and malformed tile types fail closed',()=>{
 const b=board();put(b,0,'straight');put(b,1,'straight');
 for(const e of [[{cell:0,side:1},{cell:1,side:1}],[{cell:0,side:3},{cell:0,side:3}],[{cell:2,side:2},{cell:1,side:1}],[{cell:0,side:9},{cell:1,side:1}]])assert.equal(solve(b,e).state,'invalid');
 assert.equal(solve([],[]).state,'invalid');b[0].kind='constructor';assert.equal(solve(b,[{cell:0,side:3},{cell:1,side:1}]).state,'invalid');
});
test('unsatisfiable shapes are not represented as a game win',()=>{
 const b=board();put(b,0,'straight');assert.equal(solve(b,[{cell:0,side:0},{cell:0,side:3}]).state,'no-match');
});
test('Garland editor stays manual, access checked and separate from game requests',()=>{
 const ui=src.slice(src.indexOf('function renderChristmasGarland('),src.indexOf('function renderChristmasManualAssistant('));
 assert.match(ui,/if\(!active\(\)\)return/);
 assert.match(ui,/edge-matching candidate, not a verified game win/);
 assert.match(src,/renderChristmasGarland\(card,\(\)=>enabled\('garland'\)\)/);
 assert.doesNotMatch(ui,/\b(?:fetch|XMLHttpRequest|GM_xmlhttpRequest|dispatchEvent|setInterval)\s*\(/);
 assert.doesNotMatch(src,/[^\x00-\x7f]/);
});

test('independent verification rejects wrong orientations, phantom edges and invalid endpoints',()=>{
 const b=board();put(b,0,'straight');put(b,1,'straight');
 const ends=[{cell:0,side:3},{cell:1,side:1}],r=solve(b,ends);
 assert.equal(verify(b,ends,r.rotations),true);
 assert.equal(verify(b,ends,Array(25).fill(0)),false);
 const invalid=r.rotations.slice();invalid[1]=2;
 assert.equal(verify(b,ends,invalid),false);
 assert.equal(verify(b,[ends[0],ends[0]],r.rotations),false);
 assert.equal(verify(b,[ends[0],{cell:2,side:1}],r.rotations),false);
});
test('solution board shows target orientations as well as turn counts',()=>{
 const ui=src.slice(src.indexOf('function renderChristmasGarland('),src.indexOf('function renderChristmasManualAssistant('));
 assert.match(ui,/result\.rotations\[i\]/);
 assert.match(ui,/glyphs\[target\]/);
 assert.match(ui,/target orientation/);
 assert.match(src,/if\(!fsGarlandVerify\(tiles,ends,rotations\)\)/);
});

test('rotation instructions enumerate changed cells in row order and reject malformed data',()=>{
 const start=src.indexOf('function fsGarlandRotationList('),end=src.indexOf('function renderChristmasGarland(',start);
 const list=new Function(src.slice(start,end)+'return fsGarlandRotationList')();
 const turns=Array(25).fill(0);turns[0]=1;turns[7]=2;turns[24]=3;
 assert.deepEqual(list(turns),[{row:1,column:1,turns:1},{row:2,column:3,turns:2},{row:5,column:5,turns:3}]);
 assert.deepEqual(list(Array(25).fill(0)),[]);
 assert.deepEqual(list([1,2]),[]);
 assert.deepEqual(list(Array(25).fill(4)),[]);
 assert.deepEqual(list(Array(25).fill('1')),[]);
});
test('Garland shows input completeness, protects reset and invalidates closed results',()=>{
 const ui=src.slice(src.indexOf('function renderChristmasGarland('),src.indexOf('// BEGIN CHRISTMAS VISUAL GAME AIDS'));
 assert.ok(ui.includes("non-empty tiles | "));
 assert.ok(ui.includes('Clear the entered Garland grid and endpoints?'));
 assert.ok(ui.includes("if(!detail.open)invalidate()"));
 assert.ok(ui.includes('fsGarlandRotationList(result.clicks)'));
});
test('Typocalypse snapshot is cleared by board mutations and visual aids have explicit scope legends',()=>{
 const typo=src.slice(src.indexOf('function renderChristmasTypocalypse('),src.indexOf('function renderChristmasManualAssistant('));
 assert.ok(typo.includes("observer.observe(board,{subtree:true,childList:true,attributes:true,characterData:true})"));
 assert.ok(typo.includes("observer?.disconnect();observer=null"));
 assert.ok(typo.includes('visible words | bottom of screen first'));
 const visual=src.slice(src.indexOf('function renderChristmasVisualGames('),src.indexOf('function renderChristmasVisualGames(')+7000);
 assert.ok(visual.includes('Contrast only - not prize identification'));
 assert.ok(visual.includes('Visible labelled wreath images'));
 assert.ok(visual.includes('Visible labelled Santa images'));
});
