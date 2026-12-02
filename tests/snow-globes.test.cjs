'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const block=src.split('// BEGIN SNOW GLOBE CATALOG\n')[1].split('// END SNOW GLOBE CATALOG')[0];
const summary=new Function(block+'return fsGlobeSummary')();
test('historical catalog, missing targets and no duplicate ownership',()=>{
 const empty=summary([]);assert.equal(empty.total,17);assert.equal(empty.remaining,15);assert.equal(empty.next.id,'tree');
 assert.equal(summary(['tree','tree','fake']).bonus,1);assert.equal(summary(['jail']).remaining,15);
 const all=summary(empty.rows.map(g=>g.id));assert.equal(all.bonus,17);assert.equal(all.next,null);
 assert.equal(new Set(empty.rows.map(g=>g.id)).size,17);
});
test('collection persists across years, only manual local storage',()=>{
 assert.ok(src.includes("factionstaxx-christmas-globes-v1:'+verified.id"));
 assert.ok(src.includes("renderSeasonalGlobes(parent,fresh)"));assert.doesNotThrow(()=>new Function(src));
});
