'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');

test('member-safe hit polling continues after native roster status has populated',()=>{
 const a=src.indexOf('function fsSyncCombat(fetchData=true)'),b=src.indexOf('const fsCombatCSS=',a);
 assert.ok(a>=0&&b>a);
 const sync=src.slice(a,b);
 assert.match(sync,/void fsPollNativeMember\(\);void fsPollNativeImpact\(\);/);
 assert.doesNotMatch(sync,/if\s*\(\s*!fsNativeMemberData\(/);
 assert.ok(src.includes("const scope=all?'all':'members',shared=await fsReadOperationalFeed(auth,scope)"));
 assert.ok(src.includes("v3('war-contribution?scope='+scope,'GET',auth)"));
 assert.ok(src.includes('now-fsNativeImpact.at<60000'),'polling remains throttled');
 assert.doesNotThrow(()=>new Function(src));
 assert.doesNotMatch(src,/[^\x00-\x7f]/);
});

test('member-safe hit projection enriches a basic roster without losing members',()=>{
 const i=src.indexOf('function fsNativeImpactRows('),j=src.indexOf('async function fsPollNativeImpact(',i);
 assert.ok(i>=0&&j>i);
 const roster=new Map([[101,{id:101,name:'One',state:'Okay'}],[102,{id:102,name:'Two',state:'Okay'}]]);
 const contribution=new Map([[101,{id:101,name:'One',war:{hits:7},conceded:{respect:20,wins:2},netRespect:5}]]);
 const rows=new Function('fsNativeMemberData','fsNativeImpactKey','fsNativeImpact',src.slice(i,j)+'return fsNativeImpactRows')(
   ()=>({friendly:roster}),()=> 'war:members',{key:'war:members',at:100000,rows:contribution})(100100);
 assert.equal(rows.size,2);
 assert.equal(rows.get(101).war.hits,7);
 assert.equal(rows.get(101).conceded.respect,20);
 assert.equal(rows.get(102).name,'Two');
 assert.equal(roster.get(101).war,undefined,'status roster stays unmodified');
});

test('member contribution projection never reads privileged all-scope cache',()=>{
 const i=src.indexOf('function fsNativeImpactRows('),j=src.indexOf('async function fsPollNativeImpact(',i);
 const roster=new Map([[101,{id:101,name:'One'}]]);
 const projected=new Map([[101,{id:101,war:{hits:99}}]]);
 const factory=new Function('fsNativeMemberData','fsNativeImpactKey','fsNativeImpact',src.slice(i,j)+'return fsNativeImpactRows');
 const rows=factory(()=>({friendly:roster}),()=> 'war:members',{key:'war:all',at:100000,rows:projected})(100100);
 assert.strictEqual(rows,roster);
});
