'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const src=require('./support/readable-bundle.cjs').readReadableBundle();
const a=src.indexOf('// BEGIN CHRISTMAS MANUAL COORDINATE GUIDE'),b=src.indexOf('// END CHRISTMAS MANUAL COORDINATE GUIDE');
assert.ok(a>=0&&b>a);
const {parse,dir,targets}=new Function(src.slice(a,b)+'\nreturn {parse:fsCtCoordinate,dir:fsCtCoordinateDirection,targets:fsCtCoordinateTargets};')();
test('coordinate pairs are explicit signed integers with bounds',()=>{
 assert.deepEqual(parse(' -12, 34 '),{x:-12,y:34});
 for(const v of [null,'','1.5,2','1,2,3','1000000,0','1e2,0','0,Infinity'])assert.equal(parse(v),null);
});
test('direction depends on same map and explicitly selected axis convention',()=>{
 const from=parse('70,20'),to=parse('73,24');
 assert.deepEqual(dir(from,to,'down',true),{dx:3,dy:4,direction:'Down + Right',horizontal:3,vertical:4,gridDistance:7});
 assert.equal(dir(from,to,'up',true).direction,'Up + Right');
 assert.equal(dir(to,from,'down',true).direction,'Up + Left');
 assert.equal(dir(from,from,'down',true).direction,'Same coordinates');
 assert.equal(dir(from,to,'down',false),null);
 assert.equal(dir(from,to,'unknown',true),null);
});
test('targets sort by grid distance, reject duplicate coordinates and invalid entries',()=>{
 const from=parse('70,20');
 const list=targets('Gift | 73,24\nChest | 68,20',from,'down',true);
 assert.deepEqual(list.map(x=>x.label),['Chest','Gift']);
 assert.equal(targets('Gift | 73,24\nChest | 73,24',from,'down',true),null);
 assert.equal(targets('Gift | invalid',from,'down',true),null);
 assert.equal(targets(Array(21).fill('Gift | 1,1').join('\n'),from,'down',true),null);
});
test('manual coordinate tool does not claim live routes or read game data',()=>{
 const ui=src.slice(a,b);
 assert.match(ui,/sameMap\.checked/);
 assert.match(ui,/if\(!e\.isTrusted\|\|!active\(\)\)return/);
 assert.match(ui,/not route length/);
 assert.match(src,/renderChristmasCoordinateGuide\(locations,active\)/);
 assert.doesNotMatch(ui,/\b(?:fetch|v3|fsReadTornUrl|querySelector|setInterval|localStorage)\s*\(/);
});
test('radar mutation observer invalidates without rescanning and expires normally',()=>{
 const radar=src.slice(src.indexOf('function renderChristmasVisibleRadar('),src.indexOf('// BEGIN CHRISTMAS MANUAL WORD GAMES'));
 assert.match(radar,/observer=new MutationObserver\(changes=>\{if\(changes\.some\(change=>!otherPlayerMotion\(change\)\)\)clear\('Map changed\. Scan again\.',true\);/);
 assert.match(radar,/observer\?\.disconnect\(\);observer=null/);
 assert.match(radar,/attributeFilter:\['style','class','src','transform','viewBox','x','y','hidden'\]/);
 assert.match(radar,/setTimeout\(\(\)=>clear\('Snapshot expired\. Scan again\.',true\),10000\)/);
});
