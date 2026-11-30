'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
test('leadership layout preserves ordered subsets and rejects malformed data',()=>{
 const code=src.slice(src.indexOf('const LEADERSHIP_WIDGETS='),src.indexOf('function renderLeadershipHome('));
 const order=new Function(code+';return leadershipWidgetOrder')();
 assert.deepEqual(order({widgets:['reports','overview']}),['reports','overview']);
 assert.deepEqual(order({widgets:[]}),[]);
 for(const widgets of [['bad'],['overview','overview'],null])assert.deepEqual(order({widgets}),['overview','weekly','attention','goals','reports']);
});
test('script version and PDA syntax are valid',()=>{
 assert.match(src,/@version\s+0\.3\.44/);
 assert.doesNotMatch(src,/[^\x00-\x7f]/);
 assert.doesNotThrow(()=>new Function(src.replaceAll('###PDA-APIKEY###','0123456789abcdef')));
});
