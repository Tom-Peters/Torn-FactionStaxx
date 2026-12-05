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

test('personal progression distinguishes captured history from current eligible roles',()=>{
 const body=source.slice(source.indexOf('function renderPersonalOC('),source.indexOf('function renderOCIntel('));
 assert.match(body,/My OC progression/);
 assert.match(body,/valid&&Number\.isInteger\(p\.highestSuccessful\)/);
 assert.match(body,/r\.cpr>=60/);
 assert.match(body,/r\.level>p\.highestSuccessful/);
 assert.match(body,/not vacant slots or joining recommendations/);
 assert.match(body,/not a Torn OC XP measurement/);
 assert.doesNotThrow(()=>new Function(source));
});

test('personal profitability is explicitly hypothetical, private and does not override the allocation',()=>{
 const body=source.slice(source.indexOf('function renderPersonalOC('),source.indexOf('function renderOCIntel('));
 assert.match(body,/My OC profitability/);
 assert.match(body,/data\.profitability/);
 assert.match(body,/Not actual income or net profit/);
 assert.match(body,/minimum 60% current role CPR still applies/);
 assert.match(body,/Reward records/);
 assert.doesNotMatch(body,/\b(fetch|XMLHttpRequest|v3)\s*\(/);
 assert.doesNotThrow(()=>new Function(source));
});

test('personal recommendation explains faction priority before individual returns',()=>{
 const body=source.slice(source.indexOf('function renderPersonalOC('),source.indexOf('function renderOCIntel('));
 assert.match(body,/a\.priority==='final-vacancy'/);
 assert.ok(body.indexOf('Faction priority')<body.indexOf('What this means for you'));
 assert.match(body,/Personal earnings and progression explain this allocation, not replace it/);
 assert.doesNotThrow(()=>new Function(source));
});
