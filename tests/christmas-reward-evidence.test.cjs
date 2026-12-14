'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const start=src.indexOf('// BEGIN CHRISTMAS REWARD EVIDENCE LEDGER'),end=src.indexOf('// END CHRISTMAS REWARD EVIDENCE LEDGER');
assert.ok(start>=0&&end>start);
const ui=src.slice(start,end);
const {category,windowFor,merge,cursor,url}=new Function(ui+'\nreturn {category:fsCtEvidenceCategory,windowFor:fsCtEvidenceWindow,merge:fsCtEvidenceMerge,cursor:fsCtEvidenceCursor,url:fsCtEvidenceUrl};')();
const event={confirmed:true,year:2026,startMs:Date.UTC(2026,11,19),endMs:Date.UTC(2027,0,2)};
const w=windowFor(event,event.endMs);
const row=(id='log-1',timestamp=w.from)=>({id,timestamp,details:{id:100,title:'Fixture activity',category:'Christmas Town'},data:{private:'not saved'},params:{unused:true}});
test('category is discovered exactly, never guessed or broadened',()=>{
 assert.equal(category({logcategories:[{id:14,title:'Christmas Town'}]}),14);
 assert.equal(category({logcategories:[{id:14,title:'Christmas Town'},{id:15,title:'christmas town'}]}),null);
 assert.equal(category({logcategories:[{id:14,title:'Christmas purchases'}]}),null);
 assert.equal(category({logcategories:[{id:'14',title:'Christmas Town'}]}),null);
});
test('confirmed season only with inclusive API seconds and exclusive event ending',()=>{
 assert.equal(windowFor({...event,confirmed:false},event.endMs),null);
 assert.equal(windowFor(event,event.startMs-1),null);
 assert.equal(w.from,event.startMs/1000);
 assert.equal(w.to,event.endMs/1000-1);
 assert.equal(windowFor(event,event.startMs+1000).to,event.startMs/1000+1);
});
test('stable identifiers deduplicate across pages, not by title or second',()=>{
 const a=row(),b=row('log-2');
 const result=merge([a],[a,b],w);
 assert.equal(result.length,2);
 assert.equal(result[0].data,undefined);assert.equal(result[0].params,undefined);
 assert.deepEqual(merge(result,[a,b],w),result);
 assert.equal(merge([a],[{...a,details:{...a.details,title:'Changed'}}],w),null);
 assert.equal(merge([], [row('bad',w.to+1)],w),null);
 assert.equal(merge([], [{...a,details:{...a.details,category:'Gym'}}],w),null);
 assert.equal(merge([],Array(101).fill(a),w),null);
 assert.equal(merge(null,[a],w),null);
 assert.equal(merge(Array.from({length:3000},(_,i)=>row('id-'+i)),[a],w),null);
});
test('explicit cursor pagination never uses timestamp guessing or arbitrary API links',()=>{
 assert.match(url(14,w),/&to=\d+$/);
 assert.match(url(14,w,'1234567890123456789'),/&nanostamp=1234567890123456789$/);
 assert.doesNotMatch(url(14,w,'123'),/&to=/);
 assert.equal(url(14,w,'https://example.com'),null);
 assert.equal(cursor({log:Array(100).fill(row()),_metadata:{nanostamp:'123'}}),'123');
 assert.equal(cursor({log:[row()],_metadata:{nanostamp:'123'}}),null);
 assert.equal(cursor({log:Array(100).fill(row()),_metadata:{nanostamp:123}}),null);
});
test('ledger requires user action, key ownership and unchanged access; stays private and separate from scoring',()=>{
 assert.match(ui,/!e\.isTrusted\|\|pending\|\|!canRead\(\)/);
 assert.match(ui,/owner\?\.profile\?\.id!==member/);
 assert.match(ui,/PDA_KEY===apiKey&&session\?\.token===auth&&connectionEpoch===epoch&&featureCacheRevision===revision/);
 assert.match(ui,/evidence-v1:'\+member\+':'\+year/);
 assert.match(ui,/Reward totals unknown/);
 assert.match(src,/renderChristmasRewardEvidence\(card,fresh\)/);
 assert.doesNotMatch(ui,/\b(?:setInterval|setTimeout|MutationObserver|GM_xmlhttpRequest|dispatchEvent)\s*\(/);
 assert.equal((ui.match(/\bv3\(/g)||[]).length,1);
 assert.match(ui,/v3\('item-prices','GET',auth\)/);
});
