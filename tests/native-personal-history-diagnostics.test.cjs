'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const start=source.indexOf('function fsPersonalFightError(');
const end=source.indexOf('function fsPersonalHistoryText(',start);
assert.ok(start>=0&&end>start,'diagnostic helpers are present');
const helpers=new Function('fsPersonalFightKey',source.slice(start,end)+';return {error:fsPersonalFightError,status:fsPersonalFightStatus}')( ()=>'war-current');

test('Torn error 16 explains the required Limited/custom permission, not missing fights',()=>{
 const info=helpers.error({apiCode:16});
 assert.match(info,/Limited access/);
 assert.match(info,/user\/attacksfull/);
 assert.doesNotMatch(info,/no matching|zero/i);
});
test('temporary API limits and normal loading are shown accurately',()=>{
 assert.match(helpers.error({apiCode:5}),/rate-limited/);
 assert.match(helpers.error({message:'Staxx API budget temporarily reserved'}),/rate-limited/);
 assert.match(helpers.status({key:'war-current',busy:true,at:0},null),/Loading personal fight history/);
 assert.match(helpers.status({key:'war-current',error:'Testing permission failure'},null),/Testing permission failure/);
 assert.doesNotMatch(helpers.status({key:'war-other',error:'Old failure'},null),/Old failure/);
});
test('a successful bounded history shows the actual coverage window',()=>{
 assert.match(helpers.status({key:'war-current'}, {count:1000}),/1000 recent personal records checked/);
 assert.match(helpers.status({key:'war-current'}, {count:0}),/0 recent personal records checked/);
});
test('expanded native war card displays diagnostic information without expanding compact rows',()=>{
 assert.match(source,/fsPersonalFightStatus\(fsPersonalFights,personal\)/);
 assert.match(source,/const note=enemy\?\(historyStatus\?\?/);
 assert.match(source,/catch\(e\)\{if\(cache===fsPersonalFights\)\{cache.error=fsPersonalFightError\(e\)/);
 assert.match(source,/li.fsnw-enhanced:not\(\.fsnw-expanded\)\{height:56px/);
 assert.doesNotMatch(source,/[^\x00-\x7f]/);
 assert.doesNotThrow(()=>new Function(source));
});
