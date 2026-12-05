const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
test('personal OC is available through personal permissions and not leadership reports',()=>{
 assert.match(source,/if\(k==='my_oc'\)return verified\?\.permissions\?\.includes\('personal'\)===true/);
 assert.match(source,/my_oc:'oc-cpr\?view=assistant'/);
 assert.match(source,/\['Organised crime','circle_oc','#c084fc',\['my_oc','circle_oc'\]\]/);
});
test('personal OC renders own id and refuses expired advice or rates below 60',()=>{
 const body=source.slice(source.indexOf('function renderPersonalOC('),source.indexOf('function renderOCIntel('));
 assert.match(body,/data\.player!==player/);
 assert.match(body,/now<data\.validUntil/);
 assert.match(body,/a\.cpr>=60/);
 assert.match(body,/setTimeout/);
 assert.doesNotMatch(body,/\b(fetch|XMLHttpRequest|v3)\s*\(/);
 assert.doesNotThrow(()=>new Function(source));
});
