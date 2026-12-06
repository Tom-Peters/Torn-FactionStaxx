const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../FactionStaxx.user.js'),'utf8');
test('historical report owns its table colours, sticky name and isolated scrolling',()=>{
 assert.match(source,/\.fs-history-table :is\(td,th\)\{[^}]*color:#edf5ff!important/);
 assert.match(source,/\.fs-history-table :is\(td,th\):first-child\{[^}]*position:sticky/);
 assert.match(source,/\.fs-history-scroll\{[^}]*overflow-x:auto/);
 assert.match(source,/\.fs-history-table \[data-tone=negative\]\{color:#fda4af!important/);
 assert.match(source,/\.fs-history-table \[data-tone=unknown\]\{color:#aab9cb!important/);
});
test('compact overview retains evidence details and separates timeline and wars',()=>{
 assert.match(source,/overview:\[\['officialHits','Hits'\],\['officialScore','Score'\],\['given','Given'\],\['net','Net'\]\]/);
 assert.match(source,/Official score coverage /);
 assert.match(source,/make\('details',null,syncInfo,'fs-history-import'\)/);
 assert.match(source,/\['timeline','Timeline','officialScore'\],\['wars','Wars','officialScore'\]/);
 assert.match(source,/if\(view==='wars'\)\{drawWarHistory\(results\);return;\}/);
 assert.match(source,/if\(view!=='timeline'\)/);
 assert.match(source,/detail\.scrollIntoView\(\{block:'nearest'\}\)/);
 assert.doesNotThrow(()=>new Function(source));
});