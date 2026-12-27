'use strict';
const {readReadableBundle}=require('../readable-bundle.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {execFileSync}=require('node:child_process'),os=require('node:os');
const {splitUserscript,compact,measure,parseArgs}=require('./compact-installer.cjs');
const header='// ==UserScript==\n// @version 1.0.0\n// @updateURL https://example.invalid/FactionStaxx.user.js\n// @downloadURL https://example.invalid/FactionStaxx.user.js\n// @run-at document-end\n// ==/UserScript==\n';
test('preserves exact metadata, names, values and lexical scope while removing comments',async()=>{
 const source=header+'// old release note\n(function(){ "use strict"; function evidence(longLocalValue){ const item={observed:longLocalValue, label:"\u2603"};return [evidence.name,item.observed,item.label]; } globalThis.result=evidence(42); })();\n';
 const output=await compact(source);
 assert.equal(splitUserscript(output).header,header);
 assert.doesNotMatch(output,/old release note/);
 assert.doesNotMatch(output,/[^\x00-\x7f]/);
 const a={},b={};vm.runInNewContext(source,a);vm.runInNewContext(output,b);
 assert.equal(JSON.stringify(a.result),JSON.stringify(b.result));
 assert.ok(output.length<source.length);
});
test('fails closed on absent, duplicated or malformed metadata and invalid executable code',async()=>{
 for(const source of ['',header,header+'// ==/UserScript==\n0;',header.replace('// @version 1.0.0','')+'0;',header.replace('// @version 1.0.0','// @version 1.0.0\n// @version 1.0.1')+'0;',header+'const invalid=;'])await assert.rejects(compact(source));
});
test('exact current installer compact output is deterministic, valid, smaller and metadata-identical',async()=>{
 const source=readReadableBundle();
 const first=await compact(source),second=await compact(source);
 assert.equal(first,second);
 assert.equal(splitUserscript(first).header,splitUserscript(source).header);
 const dictionaryNotice=fs.readFileSync(path.join(__dirname,'../../docs/licenses/SCOWL.txt'),'utf8').trim();
 assert.ok(first.includes(dictionaryNotice),'Compact output retains the full bundled dictionary attribution');
 const metrics=measure(source,first);
 assert.ok(metrics.sourceBytes>metrics.compactBytes);
 assert.ok(metrics.sourceLines>metrics.compactLines);
 assert.ok(metrics.reductionPercent>10);
});
test('explicit readable source and preview output are independent, with no overwrite',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'fs-compact-'));
 try{
  const sourcePath=path.join(dir,'readable.user.js'),dest=path.join(dir,'output.preview.user.js');
  const source=header+'// readable comment\n(function(){globalThis.testValue=42;})();\n';
  fs.writeFileSync(sourcePath,source);
  const run=(...args)=>execFileSync(process.execPath,[path.join(__dirname,'compact-installer.cjs'),...args],{encoding:'utf8',stdio:['ignore','pipe','pipe']});
  const metrics=JSON.parse(run('--source',sourcePath,'--out',dest));
  assert.deepEqual(metrics,measure(source,await compact(source)));
  assert.equal(fs.readFileSync(dest,'utf8'),await compact(source));
  assert.equal(fs.readFileSync(sourcePath,'utf8'),source);
  assert.throws(()=>run('--source',sourcePath,'--out',dest),/EEXIST/);
  assert.throws(()=>run('--source',sourcePath,'--out',sourcePath),/Preview output must end/);
  assert.equal(fs.readFileSync(sourcePath,'utf8'),source);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('argument parser retains the original default and rejects malformed or duplicate flags',()=>{
 assert.equal(parseArgs([]).sourcePath,path.resolve(__dirname,'../FactionStaxx.readable.user.js'));
 assert.equal(parseArgs(['--out','example.preview.user.js']).dest,path.resolve('example.preview.user.js'));
 for(const args of [['--source'],['--source','--out'],['--unknown','source'],['--source','a','--source','b'],['--out','FactionStaxx.user.js']])assert.throws(()=>parseArgs(args));
});


// Compression is now an explicit release candidate. These fixtures execute the
// actual optimized output, in addition to comparing the complete offline UI.
async function differential(body){
 const source=header+body+'\n',out=await compact(source),a={},b={};
 vm.runInNewContext(source,a);vm.runInNewContext(out,b);
 // Await an explicit observable promise; optimizer may discard an unused IIFE return.
 assert.equal(Boolean(a.fixtureDone),Boolean(b.fixtureDone));
 await a.fixtureDone;await b.fixtureDone;
 const expected=JSON.stringify(a.result);
 assert.notEqual(expected,undefined,'fixture must produce an observable result');
 assert.equal(JSON.stringify(b.result),expected);
 return JSON.parse(expected);
}
test('guarded compression preserves observable property reads, effects, names, arity, errors and asynchronous ordering',async()=>{
 const result=await differential(`globalThis.fixtureDone=(async function(){
  "use strict";
  const trace=[];
  const observed={get value(){trace.push('get');return 0;}};
  observed.value;
  const absent=null;absent?.missing;
  function named(first,second,third){trace.push('call');return first??second;}
  class NamedClass {method(){return this instanceof NamedClass;}}
  const instance=new NamedClass();
  try{trace.push('try');throw new Error('fixture');}catch(e){trace.push(e.message);}finally{trace.push('finally');}
  const promise=Promise.resolve().then(()=>trace.push('microtask'));
  trace.push('before await');await promise;
  function* sequence(){yield 0;yield undefined;yield 2;}
  globalThis.result={trace,value:named(0,7,9),name:named.name,arity:named.length,className:NamedClass.name,method:instance.method(),sequence:Array.from(sequence()),after:trace.slice()};
 })();`);
 assert.deepEqual(result.trace,['get','try','fixture','finally','before await','microtask','call']);
 assert.equal(result.value,0);assert.equal(result.name,'named');assert.equal(result.arity,3);assert.equal(result.className,'NamedClass');assert.equal(result.method,true);
});
function actualSection(source,begin,end){
 const first=source.indexOf(begin),last=source.indexOf(end,first+begin.length);
 assert.ok(first>=0&&last>first,'missing actual source section '+begin);
 return source.slice(first,last);
}
test('optimized actual navigation-cache model preserves verified scope, zero, unknown and expiry boundaries',async()=>{
 const source=readReadableBundle(),part=actualSection(source,'function fsNavFresh(','function fsNavForVerified(');
 const result=await differential('(function(){"use strict";\n'+part+`
 const now=1760000000000,id=123,warId=45,opponentId=67,expires=now+600000;
 const scope={v:1,id,warId,opponentId,expires},session={id,expires},resume={id,warId,opponentId,activeWar:true,bar:true,at:now-1000};
 const sample=(value,age=0)=>({at:now-age,value}),old={at:now-1000,value:5};
 globalThis.result={valid:fsNavMatches(scope,id,session,resume,now),wrongAccount:fsNavMatches({...scope,id:124},id,session,resume,now),expired:fsNavMatches(scope,id,session,resume,expires),zero:fsNavScore(sample({ours:0,theirs:0,gap:0}),now),bad:fsNavScore(sample({ours:1,theirs:2,gap:0}),now),stale:fsNavScore(sample({ours:0,theirs:0,gap:0},120001),now),future:fsNavFresh(sample(0,-1),now,100),unknown:fsNavEnergy(sample({ours:null,theirs:null}),now),retains:fsNavSample(old,null,now,now,90000)===old,radar:fsNavRadar(sample({ready:2,unknown:1,hosp:[now+10000,now+600000,null]}),now)};
 })();`);
 assert.equal(result.valid,true);assert.equal(result.wrongAccount,false);assert.equal(result.expired,false);assert.equal(result.zero.value.ours,0);assert.equal(result.bad,null);assert.equal(result.stale,null);assert.equal(result.future,null);assert.equal(result.unknown,null);assert.equal(result.retains,true);assert.match(result.radar,/^Cached: 2 ready/);
});
test('optimized actual war-energy model retains deduplication and opposing-faction scope',async()=>{
 const source=readReadableBundle(),part=actualSection(source,'function fsWarEnergyFromSummary(','const fsNativeEnergyTitle=');
 const result=await differential('(function(){"use strict";const validId=n=>Number.isSafeInteger(n)&&n>0;\n'+part+`
 const a=(id,af,df,at=100,result='Attacked')=>({id,attacker_id:af+10,defender_id:df+10,attacker_faction_id:af,defender_faction_id:df,timestamp_ended:at,result});
 const r=fsNativeDirectCombat({attacks:[a(1,1,2),a(2,1,3),a(3,2,1,101,'Lost'),a(3,2,1,101,'Lost'),a(4,2,1,5),a(5,3,1)]},1,2,10000,110000);
 globalThis.result={energy:r.energy,last:r.lastRecorded,enemy:Array.from(r.enemies),shared:fsWarEnergyFromSummary({energy:{ours:500,theirs:25},warEnergy:{ours:50,theirs:25}}),unknown:fsWarEnergyFromSummary({friendly:[{outgoing:0}],rows:[]})};
 })();`);
 assert.deepEqual(result.energy,{ours:25,theirs:25});assert.deepEqual(result.last,{ours:100000,theirs:101000});assert.equal(result.enemy[0][1].outgoing,1);assert.equal(result.enemy[0][1].recentHits,0);assert.deepEqual(result.shared,{ours:50,theirs:25});assert.deepEqual(result.unknown,{ours:null,theirs:null});
});

const {stripRuleComments,normalizeStyleComments}=require('./strip-style-comments.cjs');
test('CSS cleanup only strips rule-boundary comments and preserves every other byte',()=>{
 const input='/* old revision */\n.a{/* internal */color:red;content:"/* string */"}\n/* old pass */\n.b/* selector */.c{color:blue}\n/*! license */\n/* @preserve keep */\n/*# sourceMappingURL=file.css */\n.c{color:green}/*adjacent*/.d{color:black}';
 const cleaned=stripRuleComments(input);
 assert.equal(cleaned.complete,true);assert.equal(cleaned.removed,2);
 assert.equal(cleaned.css,input.replace('/* old revision */','').replace('/* old pass */',''));
 assert.equal(stripRuleComments(cleaned.css).css,cleaned.css);
});
test('ambiguous styles, escapes, partial fragments, URL comment-like data and malformed quotes are unchanged',()=>{
 for(const css of ['/* old */\n.a{color:red','/* old */\n.a{content:"broken}', '/* old */\n.a{background:url(data:/*keep*/thing)}','/* old */\n.a\\+{color:red}', '/* old */\n.a{color:red;/* unterminated', '/* old */\n.a{color:rgb([1)}']){
  const result=stripRuleComments(css);assert.equal(result.complete,false);assert.equal(result.css,css);assert.equal(result.removed,0);
 }
 assert.equal(stripRuleComments('/* comment-only */').removed,0);
});
test('style cleanup only rewrites direct static boot stylesheet writes, never other strings or dynamic bindings',async()=>{
 const initial='/* old revision */\n.a{color:red}',next='/* append revision */\n.b{color:blue}',conditional='/* dynamic revision */\n.c{color:green}';
 const body='(function(){function boot(){const style=document.createElement("style");style.textContent='+JSON.stringify(initial)+';style.textContent+='+JSON.stringify(next)+';const fake={textContent:""};fake.textContent='+JSON.stringify(initial)+';const dynamic=document.createElement("style");dynamic.textContent='+JSON.stringify(conditional)+';dynamic.textContent+=suffix;function nested(){const innerStyle=document.createElement("style");innerStyle.textContent='+JSON.stringify(initial)+';return innerStyle.textContent;}globalThis.result={fake:fake.textContent,dynamic:dynamic.textContent,nested:nested()};}boot();})();';
 const context=()=>{const created=[];return {created,document:{createElement:()=>{const element={textContent:''};created.push(element);return element;}},suffix:'\n.d{}'};};
 const source=header+body+'\n',out=await compact(source),a=context(),b=context();
 vm.runInNewContext(source,a);vm.runInNewContext(out,b);
 assert.equal(b.created[0].textContent,initial.replace('/* old revision */','')+next.replace('/* append revision */',''));
 for(const k of ['fake','dynamic','nested'])assert.equal(b.result[k],a.result[k]);
 assert.equal(normalizeStyleComments('const text='+JSON.stringify(initial)+';').removed,0);
});
test('stylesheet text reads, computed writes and nested textContent access opt out; unknown make helpers are untouched',()=>{
 const css=JSON.stringify('/* old */\n.a{}');
 for(const code of [
  'const style=document.createElement("style");style.textContent='+css+';globalThis.read=style.textContent;',
  'const style=document.createElement("style");style.textContent='+css+';style["textContent"]+=suffix;',
  'const style=document.createElement("style");style.textContent='+css+';function later(){style.textContent+=suffix;}',
  'const make=()=>({textContent:""});const style=make("style",null,document.head);style.textContent='+css+';'
 ]){
  const body='(function(){function boot(){'+code+'}boot();})();';
  assert.equal(normalizeStyleComments(body).body,body);
 }
});
test('actual source has stripped distributed stylesheet notes while readable source remains intact and no runtime data changes',()=>{
 const source=readReadableBundle(),body=splitUserscript(source).body,normalized=normalizeStyleComments(body);
 assert.ok(normalized.removed>0);assert.ok(normalized.fragments>0);
 const fixture='/* UI polish pass 1:';
 assert.ok(body.includes(fixture));assert.ok(!normalized.body.includes(fixture));
 assert.equal(normalizeStyleComments(normalized.body).body,normalized.body);
 assert.doesNotThrow(()=>new vm.Script(normalized.body));
 assert.ok(body.includes('const fsModuleCatalog='));
 assert.equal(normalized.body.match(/^const fsModuleCatalog=(.+);$/m)[1],body.match(/^const fsModuleCatalog=(.+);$/m)[1]);
});

const {packStaticStyles,locateStaticWrites}=require('./pack-static-styles.cjs');
const acorn=require('acorn');
const packedDecoderName='fsUnpackStaticStyle';
function inspectPacked(program){
 const ast=acorn.parse(program,{ecmaVersion:'latest'}),defs=[],calls=[];
 function walk(node){
  if(!node?.type)return;
  if(node.type==='FunctionDeclaration'&&node.id?.name===packedDecoderName)defs.push(node);
  if(node.type==='CallExpression'&&node.callee.type==='Identifier'&&node.callee.name===packedDecoderName)calls.push(node);
  for(const value of Object.values(node)){if(Array.isArray(value))value.forEach(walk);else if(value?.type)walk(value);}
 }
 walk(ast);assert.equal(defs.length,1);
 const helper=program.slice(defs[0].start,defs[0].end);
 // The generated function is a literal dictionary plus a string replacement,
 // not a loader, evaluator or executable payload.
 assert.doesNotMatch(helper,/\beval\b|\bFunction\b|\bfetch\b|import\(|atob\(|document\.|window\./);
 const decode=vm.runInNewContext(helper+';'+packedDecoderName);
 return calls.sort((a,b)=>a.start-b.start).map(call=>{
  assert.equal(call.arguments.length,1);assert.equal(call.arguments[0].type,'Literal');assert.equal(typeof call.arguments[0].value,'string');
  return {start:call.start,end:call.end,css:decode(call.arguments[0].value)};
 });
}
const packedFixture=Array.from({length:36},(_,i)=>'#factionstaxx-root .sx-panel .item'+i+'{display:grid;grid-template-columns:minmax(0,1fr) auto;border-radius:12px;color:#fff!important;background:rgba(0,0,0,.2);font-size:12px!important;}').join('\n');
test('lossless stylesheet packing handles repeated tokens without altering a single CSS byte',()=>{
 const original='#factionstaxx-root .sx-panel{content:"!important #factionstaxx-root";white-space:pre-wrap}\n'+packedFixture;
 const body='(function(){function boot(){const style=document.createElement("style");style.textContent='+JSON.stringify(original)+';globalThis.result=style.textContent;}boot();})();';
 const packed=packStaticStyles(body);
 assert.equal(packed.fragments,1);assert.ok(packed.savedBytes>1000);assert.ok(packed.entries>5);
 const decoded=inspectPacked(packed.body);
 assert.deepEqual(decoded.map(x=>x.css),[original]);assert.equal(packStaticStyles(packed.body).body,packed.body);
 const context=()=>({document:{createElement:()=>({textContent:''})}});
 const a=context(),b=context();vm.runInNewContext(body,a);vm.runInNewContext(packed.body,b);
 assert.equal(b.result,a.result);
});
test('only direct, statically identified boot style writes are packed; marker, dynamic and non-style strings stay untouched',()=>{
 const quoted=JSON.stringify(packedFixture),marker=JSON.stringify(packedFixture+'\n.a{content:"~!a"}');
 const body='(function(){function boot(){const style=document.createElement("style");style.textContent='+quoted+';style.textContent+='+marker+';style.textContent+=suffix;const other={textContent:'+quoted+'};function nested(){const style=document.createElement("style");style.textContent='+quoted+';return style.textContent;}globalThis.result=[style.textContent,other.textContent,nested()];}boot();})();';
 const packed=packStaticStyles(body);assert.equal(packed.fragments,1);assert.equal(inspectPacked(packed.body)[0].css,packedFixture);
 const context=()=>({document:{createElement:()=>({textContent:''})},suffix:'\n.dynamic{color:red}'});
 const a=context(),b=context();vm.runInNewContext(body,a);vm.runInNewContext(packed.body,b);
 assert.equal(JSON.stringify(a.result),JSON.stringify(b.result));
 assert.equal(packStaticStyles(body.replace('function boot()','function otherBoot()').replace('}boot();','}otherBoot();')).fragments,0);
 assert.equal(packStaticStyles(body+'\n// fsUnpackStaticStyle').fragments,0);
 const fake='(function(){function boot(){const make=()=>({textContent:""});const style=make("style",null,document.head);style.textContent='+quoted+';}boot();})();';
 assert.equal(packStaticStyles(fake).body,fake);
});
test('packed stylesheet reconstruction survives guarded minification and retains append/read order',async()=>{
 const literal=JSON.stringify(packedFixture),append=JSON.stringify(packedFixture.replace(/\.item/g,'.second'));
 const code='(function(){function boot(){"use strict";const style=document.createElement("style");style.textContent='+literal+';globalThis.first=style.textContent;style.textContent+='+append+';globalThis.result=style.textContent;}boot();})();';
 const out=await compact(header+code+'\n'),decoded=inspectPacked(splitUserscript(out).body);
 assert.equal(decoded.length,2);
 const context=()=>({document:{createElement:()=>({textContent:''})}});
 const a=context(),b=context();vm.runInNewContext(header+code,a);vm.runInNewContext(out,b);
 assert.equal(b.first,a.first);assert.equal(b.result,a.result);assert.ok(out.length<code.length);
});
test('actual full normalized stylesheet sequence is byte-identical after packing and compact release minification',()=>{
 const source=readReadableBundle(),normalized=normalizeStyleComments(splitUserscript(source).body).body;
 const before=locateStaticWrites(normalized).writes.map(w=>w.css),packed=packStaticStyles(normalized);
 assert.ok(packed.fragments>100);assert.ok(packed.savedBytes>100000);assert.ok(packed.entries>30);
 const decoded=inspectPacked(packed.body);assert.equal(decoded.length,packed.fragments);
 // Reverse only the generated calls, retaining every direct write and its order.
 let restored=packed.body;
 for(const w of [...decoded].reverse())restored=restored.slice(0,w.start)+JSON.stringify(w.css)+restored.slice(w.end);
 assert.deepEqual(locateStaticWrites(restored).writes.map(w=>w.css),before);
 // The shipped installer must contain exactly the same decoded sequence.
 const release=fs.readFileSync(path.resolve(__dirname,'../../FactionStaxx.user.js'),'utf8');
 assert.equal(splitUserscript(release).header,splitUserscript(source).header);
 assert.deepEqual(inspectPacked(splitUserscript(release).body).map(w=>w.css),decoded.map(w=>w.css));
 // The source is never overwritten with packed data.
 assert.doesNotMatch(source,/\bfsUnpackStaticStyle\b/);
});

function observeStyleWrites(script){
 const elements=[],writes=[],context={document:{createElement(tag){
  const id=elements.length;
  let value='';
  const node={get textContent(){return value;},set textContent(next){writes.push([id,next]);value=next;}};
  elements.push(node);
  return node;
 }}};
 vm.runInNewContext(script,context);
 return {writes,final:elements.map(n=>n.textContent),checkpoint:context.checkpoint};
}

test('compact boot batches adjacent static style writes but respects reads, resets, dynamic inputs and other nodes',async()=>{
 const css=JSON.stringify(packedFixture);
 const code='(function(){function boot(){const a=document.createElement("style"),b=document.createElement("style");'+
  'a.textContent='+css+'; // adjacent\na.textContent+='+css+';a.textContent+='+css+';'+
  'globalThis.checkpoint=a.textContent;a.textContent+='+css+';b.textContent='+css+';'+
  'a.textContent+='+css+';a.textContent="reset";a.textContent+=String(42);a.textContent+='+css+';'+
  'a.textContent='+css+';a.textContent+='+css+';}boot();})();';
 const before=observeStyleWrites(code),after=observeStyleWrites(await compact(header+code));
 assert.deepEqual(after.final,before.final);
 assert.equal(after.checkpoint,packedFixture.repeat(3));
 assert.deepEqual(after.writes,[before.writes[2],...before.writes.slice(3,9),before.writes.at(-1)]);
});

test('compact boot leaves nested, computed, parenthesised and non-style writes alone',async()=>{
 const css=JSON.stringify(packedFixture);
 const code='(function(){function boot(){const a=document.createElement("style"),b=document.createElement("div");'+
  'a.textContent='+css+';a["textContent"]+='+css+';a.textContent+=('+css+');'+
  'b.textContent='+css+';b.textContent+='+css+';'+
  'function nested(){a.textContent+='+css+';a.textContent+='+css+';}nested();}boot();})();';
 assert.deepEqual(observeStyleWrites(await compact(header+code)),observeStyleWrites(code));
});
