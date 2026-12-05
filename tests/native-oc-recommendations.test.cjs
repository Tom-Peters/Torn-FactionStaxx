const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'../FactionStaxx.user.js'),'utf8');
test('personal recommendation UI uses authenticated read only, explicit load and no auto join',()=>{
 const body=source.slice(source.indexOf("make('h4','My recommended OC roles'"),source.indexOf("make('h4','My shared rates'"));
 assert.match(body,/v3\('oc-cpr\?view=recommendations','GET',auth\)/);
 assert.match(body,/if\(!current\(\)\)return/);
 assert.match(body,/Find my best OC roles/);
 assert.match(body,/required item availability is not confirmed/);
 assert.match(body,/No reservation or automatic join/);
 assert.doesNotMatch(body,/\.click\(|'PUT'|'POST'|setInterval/);
});