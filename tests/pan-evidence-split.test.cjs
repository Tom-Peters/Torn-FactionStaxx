'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const split=new Function(src.slice(src.indexOf('function fsPanEvidenceSplit('),src.indexOf('function fsPanAuditMember('))+'return fsPanEvidenceSplit')();
test('unavailable evidence is separate from pending and never deducted from outgoing',()=>{
 assert.deepEqual(split({unresolved:64},{unavailable:60,unresolved:62}),{unavailable:60,awaiting:4});
 assert.deepEqual(split({unresolved:64},{unresolved:64}),{unavailable:null,awaiting:64});
 assert.deepEqual(split({unresolved:64},{unavailable:65,unresolved:64}),{unavailable:null,awaiting:64});
 assert.deepEqual(split({unresolved:null},null),{unavailable:null,awaiting:null});
});
test('four categories are available in frying pan mode',()=>{
 assert.ok(src.includes("['valid','VALID'],['panunavailable','N/A'],['panpending','PENDING']"));
 assert.ok(src.includes("setChip('panunavailable'"));
});

test('summary uses the same partition as member rows, separating queued from recovery',()=>{
 const count=new Function(src.slice(src.indexOf('function fsPanSummaryCounts('),src.indexOf('function fsPanAuditMember('))+'return fsPanSummaryCounts')();
 const a={version:2,rows:new Map([[1,{total:70,valid:14,nonPan:1,unresolved:55,unavailable:5,pending:2}],[2,{total:67,valid:6,nonPan:0,unresolved:61,unavailable:21,pending:0}]]),outgoing:new Map([[1,70],[2,67],[3,3]])};
 assert.deepEqual(count(a),{valid:20,nonPan:1,unavailable:26,awaiting:93,queued:2,recovery:91});
 assert.deepEqual(count({version:2,rows:new Map(),outgoing:new Map()}),{valid:0,nonPan:0,unavailable:0,awaiting:0,queued:0,recovery:0});
});

test('reconciled backend counts supersede legacy arithmetic and reject inconsistent evidence',()=>{
 const project=new Function(src.slice(src.indexOf('function fsPanPartition('),src.indexOf('function fsPanEvidenceSplit('))+'return fsPanContributionCounts')();
 const raw={total:10,valid:5,nonPan:2,unresolved:3};
 const panContribution={attempts:10,confirmedValid:5,confirmedNonPan:2,unresolved:3,afterConfirmedDeductions:8,verifiedAdjustedOutgoing:null};
 assert.deepEqual(project({panContribution},raw,10,true),{nonPan:2,valid:5,unresolved:3,afterConfirmedDeductions:8,verifiedAdjustedOutgoing:null});
 assert.deepEqual(project({},raw,11,true),{nonPan:2,valid:5,unresolved:4});
 const unknown={nonPan:null,valid:null,unresolved:null};
 assert.deepEqual(project({panContribution:null},raw,10,true),unknown);
 assert.deepEqual(project({panContribution},raw,11,true),unknown);
 assert.deepEqual(project({panContribution:{...panContribution,verifiedAdjustedOutgoing:8}},raw,10,true),unknown);
 assert.deepEqual(project({panContribution:{...panContribution,confirmedValid:8,unresolved:0,verifiedAdjustedOutgoing:8}},raw,10,true).verifiedAdjustedOutgoing,8);
 assert.doesNotThrow(()=>new Function(src));
});
