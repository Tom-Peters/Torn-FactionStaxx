const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'../FactionStaxx.user.js'),'utf8');
test('OC planner is explicit read-only leadership view with stale plan and search limit warnings',()=>{
 const body=source.slice(source.indexOf("if(ocView==='plan'){"),source.indexOf("if(ocView==='coverage'){"));
 assert.match(source,/\['plan','OC planner'\]/);
 assert.match(body,/v3\('oc-cpr\?view=plan','GET',auth\)/);
 assert.match(body,/connectionEpoch===epoch/);
 assert.match(body,/age>300\|\|age<0/);
 assert.match(body,/Search limit reached/);
 assert.match(body,/Individual CPR values are not shown/);
 assert.doesNotMatch(body,/\.click\(|'PUT'|'POST'|setInterval/);
});