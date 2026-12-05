const test=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'../FactionStaxx.user.js'),'utf8');
test('OC plan expiry and unavailable data suppress recommendations',()=>{
 const body=source.slice(source.indexOf('function ocPlanFresh('),source.indexOf('function ocReadinessSignature('));
 const fresh=new Function(body+';return ocPlanFresh')();
 assert.equal(fresh({optimisation:{status:'ok',asOf:100,validUntil:200}},150),true);
 assert.equal(fresh({optimisation:{status:'ok',asOf:100,validUntil:200}},200),false);
 assert.equal(fresh({optimisation:{status:'stale',asOf:100,validUntil:200}},150),false);
 assert.equal(fresh({},150),false);
});
test('OC optimiser presents advisory placements and unresolved positions',()=>{
 const body=source.slice(source.indexOf("if(ocView==='optimise')"),source.indexOf("if(ocView==='members')",source.indexOf("if(ocView==='optimise')")));
 assert.match(body,/Recommended placements/);assert.match(body,/Unfilled positions/);
 assert.match(body,/ocPlanFresh/);assert.match(body,/verify in Torn before joining/);
 assert.doesNotMatch(body,/v3\(|fetch\(|XMLHttpRequest/);
});

test('OC signature retains old format for reports without optimisation and detects plan expiry',()=>{
 const body=source.slice(source.indexOf('function ocPlanFresh('),source.indexOf('function renderOCIntel('));
 const end=body.indexOf('\n',body.indexOf('function ocReadinessSignature('));
 const sig=new Function('const ocSnapshotFresh=()=>true;const ocReadiness=()=>({state:"ready"});'+body.slice(0,end)+';return ocReadinessSignature')();
 assert.equal(sig({crimes:[{}]},150),'[true,"ready"]');
 const data={crimes:[{}],optimisation:{status:'ok',asOf:100,validUntil:200}};
 assert.notEqual(sig(data,150),sig(data,200));
});
