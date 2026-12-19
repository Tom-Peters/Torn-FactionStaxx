'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const src=require('./support/readable-bundle.cjs').readReadableBundle();
const start=src.indexOf('// BEGIN CHRISTMAS MANUAL WORD GAMES'),end=src.indexOf('// END CHRISTMAS MANUAL WORD GAMES');
assert.ok(start>=0&&end>start);
const m=new Function(src.slice(start,end)+'\nreturn {fix:fsChristmasWordFix,hang:fsChristmasHangman,bank:fsChristmasWordCandidates};')();
test('Word Fixer matches exact letter multiplicities, case and multi-word answers',()=>{
 assert.deepEqual(m.fix('WONS').words,['snow','owns','sown']);
 assert.equal(m.fix('RIF').words[0],'fir');
 assert.equal(m.fix('RAUWNP').words[0],'unwrap');
 assert.equal(m.fix('GEPAACK').words[0],'package');
 assert.ok(m.fix('LCPARE').words.includes('parcel'));
 assert.ok(m.fix('PRAIWNPG').words.includes('wrapping'));
 assert.ok(!m.fix('GEPAACKK').words.includes('package'));
 assert.ok(m.fix('EANC YDNAC').words.includes('candy cane'));
 assert.ok(!m.fix('SNOWW').words.includes('snow'));
 assert.equal(m.fix('12snow').valid,false);
 assert.deepEqual(m.fix('QZX').words,[]);
});
test('custom words are local, bounded, normalized and deduplicated',()=>{
 assert.equal(m.bank('SNOW, snow, Snow').filter(w=>w==='snow').length,1);
 assert.ok(m.fix('BANANA','banana').words.includes('banana'));
 assert.ok(!m.bank('<script>,123').includes('<script>'));
 assert.ok(!m.bank('a'.repeat(41)).includes('a'.repeat(41)));
});
test('Hangman respects positions, repeated revealed letters and word boundaries',()=>{
 assert.deepEqual(m.hang('?N?W').words,['snow']);
 assert.ok(m.hang('le??e?','','letter').words.includes('letter'));
 assert.ok(!m.hang('le????','','letter').words.includes('letter'));
 assert.ok(m.hang('????? ????').words.includes('candy cane'));
 assert.ok(!m.hang('?????????').words.includes('candy cane'));
 assert.ok(m.hang('?????','e','letter').words.every(w=>!w.includes('e')));
});
test('Hangman rejects conflicting clues and never invents suggestions for no matches',()=>{
 assert.equal(m.hang('?N?W','N').valid,false);
 assert.equal(m.hang('????','2').valid,false);
 assert.deepEqual(m.hang('zzzzzz').suggestions,[]);
 const r=m.hang('????','','mama, papa');
 for(const suggestion of r.suggestions){
  const expected=r.words.filter(w=>w.includes(suggestion.letter)).length;
  assert.equal(suggestion.count,expected);
  assert.equal(suggestion.percent,Math.round(expected/r.words.length*100));
 }
 assert.ok(r.suggestions.length<=5);
});
test('manual helpers are integrated without game transport or automatic inputs',()=>{
 const ui=src.slice(src.indexOf('function renderChristmasWordGames('),src.indexOf('function renderChristmasManualAssistant('));
 assert.match(ui,/if\(!active\(\)\)return/);
 assert.match(src,/renderChristmasWordGames\(card,active,enabled\)/);
 assert.match(ui,/if\(!active\(\)\|\|!enabled\('word'\)\)return/);
 assert.match(ui,/if\(!active\(\)\|\|!enabled\('hang'\)\)return/);
 assert.doesNotMatch(ui,/\b(?:fetch|XMLHttpRequest|GM_xmlhttpRequest|setInterval|dispatchEvent)\s*\(/);
 assert.doesNotMatch(src,/[^\x00-\x7f]/);
});
