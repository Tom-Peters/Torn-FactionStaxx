'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
test('live strategy shows official scores, stale chain estimates and drafts only',()=>{
 const code=src.slice(src.indexOf('function renderLiveWarCommand('),src.indexOf('function renderWarComparison('));
 for(const t of ["drawStrategy()","Official score observed","Observed score momentum","age>120000","chain break not confirmed","Review suggested order","confirm.checked=false","Draft only","canViewWarCommand(verified)","r?.phase?.warId!==warId"])assert.ok(code.includes(t),t);
 assert.doesNotThrow(()=>new Function(src));assert.doesNotMatch(src,/[^\x00-\x7f]/);
});

test('live command prioritises official scores and chain, and expands member details without bypassing order validation',()=>{
 const w=src.slice(src.indexOf('function renderLiveWarCommand('),src.indexOf('function warLoadError('));
 assert.match(w,/strategyBox.insertBefore\(scores,reasoning\)/);
 assert.match(w,/strategyBox.insertBefore\(chain,pace\)/);
 assert.match(w,/fsRememberRow\(card,m.id,expandedMembers\)/);assert.match(src,/card.open=expanded.has\(id\)/);
 assert.match(w,/filterCounts\[k\]/);
 assert.match(w,/issue.disabled=true/);
 assert.match(w,/issue.disabled=!data\?\.summary/);
 assert.match(w,/!confirm.checked\|\|!order.value\|\|!reason.value.trim\(\)/);
 assert.match(w,/if\(!live\(\)\|\|mutating\|\|busy\|\|!data\?\.summary\)return/);
});
