'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const src=require('./support/readable-bundle.cjs').readReadableBundle();
const start=src.indexOf('// BEGIN CHRISTMAS MANUAL WORD GAMES'),end=src.indexOf('// END CHRISTMAS MANUAL WORD GAMES');
assert.ok(start>=0&&end>start);
const m=new Function(src.slice(start,end)+'\nreturn {fix:fsChristmasWordFix,hang:fsChristmasHangman,bank:fsChristmasWordCandidates,english:fsChristmasEnglishMatches};')();
test('Word Fixer matches exact letter multiplicities, case and multi-word answers',()=>{
 assert.deepEqual(m.fix('WONS').words.slice(0,3),['snow','owns','sown']);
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
test('Word Fixer exact blank count ranks known phrases first and rejects mismatched spaces',()=>{
 assert.equal(m.fix('SKOFCRTA_J').words[0],'jack frost');
 assert.equal(m.fix('_JSKOFCRTA').words[0],'jack frost');
 assert.equal(m.fix('SKOFCRTAJ_', '', 1).words[0],'jack frost');
 assert.ok(!m.fix('SKOFCRTAJ','',0).words.includes('jack frost'));
 assert.ok(!m.fix('SKOFCRTAJ__').words.includes('jack frost'));
 assert.ok(m.fix('RDEGFIT_').words.includes('red gift'));
 assert.ok(m.fix('RDEGFIT_').words.includes('gift red'));
 assert.equal(m.fix('A___').valid,false);
 assert.equal(m.fix('AB_', '', 2).valid,false);
});
test('all positive ordered length compositions for 9/10 tiles with up to three blanks',()=>{
 const compositions=(length,count)=>count===1?[[length]]:Array.from({length:length-count+1},(_,i)=>i+1).flatMap(first=>compositions(length-first,count-1).map(rest=>[first,...rest]));
 const bank=Array.from({length:9},(_,i)=>'a'.repeat(i+1)).join(',');
 for(const tiles of [9,10])for(const blanks of [1,2,3]){
  const letters=tiles-blanks;
  const result=m.fix('a'.repeat(letters)+'_'.repeat(blanks),bank);
  const expected=compositions(letters,blanks+1).map(parts=>parts.map(n=>'a'.repeat(n)).join(' '));
  assert.equal(result.truncated,false);
  assert.deepEqual([...result.words].sort(),expected.sort());
  assert.ok(result.words.every(w=>w.split(' ').length===blanks+1&&w.replaceAll(' ','')==='a'.repeat(letters)));
 }
});
test('multiword search preserves repeated letters and bounds ambiguous output',()=>{
 const result=m.fix('aabb__','a,b,ab,ba,aa,bb');
 assert.ok(result.words.includes('a a bb'));
 assert.ok(result.words.includes('ab a b'));
 assert.ok(result.words.every(w=>w.split(' ').length===3&&w.replaceAll(' ','').split('').sort().join('')==='aabb'));
 const many=m.fix('aaaaaaaaaaaaaaa_____','a,aa,aaa,aaaa,aaaaa,aaaaaa');
 assert.ok(many.truncated);
 assert.ok(many.words.length<=200);
});
test('bundled English dictionary finds ordinary words, inflections and exact anagrams',()=>{
 assert.equal(m.fix('ICNE','',0).words[0],'nice');
 assert.equal(m.fix('IISPTR','',0).words[0],'spirit');
 for(const w of ['nice','spirit','computer','running','packages','friendship','celebrations','decorating','zebra','pencils']){
  const key=w.split('').sort().join('');
  assert.ok(m.english(key,key.length,true).words.includes(w),w);
 }
 const r=m.english('aabclst',7,false);
 assert.ok(r.words.includes('cat'));
 assert.ok(r.words.includes('cats'));
 assert.ok(r.words.every(w=>{const letters=[...'aabclst'];return [...w].every(ch=>{const i=letters.indexOf(ch);if(i<0)return false;letters.splice(i,1);return true;});}));
 assert.ok(m.fix('TAZCERB_').words.includes('cat zebra')===false); // wrong letter inventory cannot form the phrase
 assert.ok(m.fix('ATAZCERB_').words.includes('cat zebra'));
});
test('bundled dictionary graph is acyclic, complete, compact and carries source attribution',()=>{
 const fs=require('node:fs'),path=require('node:path');
 const graph=new Function(src.slice(start,end)+'\nreturn {data:fsChristmasEnglishGraphData,count:fsChristmasEnglishGraphCount,root:fsChristmasEnglishGraphRoot};')();
 const data=Buffer.from(graph.data,'base64'),sizes=[];
 let pos=0;
 for(let i=0;i<graph.count;i++){
  const header=data[pos++],edges=header&31;
  let total=(header&128)?1:0,previous=-1;
  for(let j=0;j<edges;j++){
   const ch=data[pos++],child=data[pos++]+256*data[pos++];
   assert.ok(ch>previous&&ch<26&&child<i);
   previous=ch;total+=sizes[child];
  }
  sizes.push(total);
 }
 assert.equal(pos,data.length);
 assert.equal(sizes[graph.root],96191);
 assert.ok(graph.data.length<400000);
 const notice=fs.readFileSync(path.join(__dirname,'../docs/licenses/SCOWL.txt'),'utf8').trim();
 assert.ok(src.includes(notice));
});
test('custom words are local, bounded, normalized and deduplicated',()=>{
 assert.equal(m.bank('SNOW, snow, Snow').filter(w=>w==='snow').length,1);
 assert.ok(m.fix('BANANA','banana').words.includes('banana'));
 assert.ok(!m.bank('<script>,123').includes('<script>'));
 assert.ok(!m.bank('a'.repeat(41)).includes('a'.repeat(41)));
});
test('Hangman respects positions, repeated revealed letters and word boundaries',()=>{
 assert.equal(m.hang('?N?W').words[0],'snow');
 assert.ok(m.hang('le??e?','','letter').words.includes('letter'));
 assert.ok(!m.hang('le????','','letter').words.includes('letter'));
 assert.ok(m.hang('????? ????').words.includes('candy cane'));
 assert.ok(!m.hang('?????????').words.includes('candy cane'));
 assert.ok(m.hang('?????','e','letter').words.every(w=>!w.includes('e')));
});
test('Hangman uses shared English lexicon with exact positions and all-copy exclusion',()=>{
 const spirit=m.hang('S?IRI?','A E O');
 assert.equal(spirit.words[0],'spirit');
 assert.ok(spirit.words.every(w=>w.length===6&&w[0]==='s'&&w[2]==='i'&&w[3]==='r'&&w[4]==='i'&&!/[aeo]/.test(w)&&!/[sir]/.test(w[1]+w[5])));
 assert.ok(spirit.suggestions.every(s=>!/[aeosir]/.test(s.letter)));
 assert.ok(m.hang('?OMPU?ER','a').words.includes('computer'));
 assert.ok(m.hang('??????','a').words.includes('spirit'));
 assert.ok(m.hang('L?TT?R').words.includes('letter'));
 assert.ok(!m.hang('LETT?R').words.includes('letter')); // revealed E must appear twice
 const broad=m.hang('??????');
 assert.ok(broad.words.length>1000);
 assert.equal(broad.truncated,false);
});
test('Hangman keeps known phrases first and uses individual word matches otherwise',()=>{
 assert.ok(m.hang('J?CK FR?ST').words.includes('jack frost'));
 const r=m.hang('Z?BR? C?T');
 assert.equal(r.words.length,0);
 assert.equal(r.groups.length,2);
 assert.ok(r.groups[0].words.includes('zebra'));
 assert.ok(r.groups[1].words.includes('cat'));
 assert.ok(r.suggestions.length>0);
 assert.ok(r.suggestions.every(x=>!/[zbrct]/.test(x.letter)&&x.percent>=0&&x.percent<=100&&x.count===null));
});
test('Hangman rejects conflicting clues and never invents suggestions for no matches',()=>{
 assert.equal(m.hang('?N?W','N').valid,false);
 assert.equal(m.hang('????','2').valid,false);
 assert.deepEqual(m.hang('zzzzzz').suggestions,[]);
 const r=m.hang('????','','mama, papa');
 for(const suggestion of r.suggestions){
  const expected=r.recommended.filter(w=>w.includes(suggestion.letter)).length;
  assert.equal(suggestion.count,expected);
  assert.equal(suggestion.percent,Math.round(expected/r.recommended.length*100));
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

test('Hangman prioritises Christmas terms instead of letting unrelated English words dominate guesses',()=>{
 const r=m.hang('?I?E','A N O R');
 assert.equal(r.tier,'Christmas');
 assert.ok(r.recommended.includes('give'));
 assert.ok(r.recommended.includes('wise'));
 assert.ok(r.words.includes('bike'));
 assert.ok(!r.recommended.includes('bike'));
 assert.ok(!r.recommended.includes('nice'));
 assert.ok(r.suggestions.every(x=>r.recommended.some(w=>w.includes(x.letter))));
 assert.equal(m.hang('?I?E','A N O R W S').recommended[0],'give');
 assert.equal(m.hang('?I?E','A N O R G V').recommended[0],'wise');
 const fallback=m.hang('?OMPU?ER','a');
 assert.equal(fallback.tier,'English');
 assert.ok(fallback.recommended.includes('computer'));
 assert.equal(m.hang('????','').tier,'Christmas');
});
