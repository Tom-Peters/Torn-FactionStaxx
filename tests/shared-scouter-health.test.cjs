'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const start=src.indexOf('function fsScouterCollectionView('),end=src.indexOf('function renderApiHealth(',start);
assert.ok(start>=0&&end>start);
const view=new Function(src.slice(start,end)+'return fsScouterCollectionView')();
const now=1797208000000;
test('scouter health distinguishes unsupported, disabled and unavailable',()=>{
 assert.equal(view(undefined,now).status,'unsupported');
 assert.equal(view({status:'disabled'},now).status,'disabled');
 assert.equal(view({status:'unavailable'},now).status,'unavailable');
 assert.deepEqual(view({status:'available',friendly:null},now).rows,[{label:'Friendly roster',status:'unavailable',at:null,covered:null,missing:null,total:null,percent:null}]);
});
test('last attempt coverage is explicit, with no invented total for legacy records',()=>{
 const result=view({status:'available',friendly:{status:'success',observedAt:now,covered:80,missing:0,total:80},war:{status:'partial',observedAt:now-1000,covered:150,missing:10,total:160}},now);
 assert.equal(result.rows[0].percent,100);assert.equal(result.rows[1].percent,93.8);
 assert.equal(result.rows[1].missing,10);
 const legacy=view({status:'available',friendly:{status:'success',observedAt:now,covered:80,missing:null,total:null}},now).rows[0];
 assert.equal(legacy.covered,80);assert.equal(legacy.percent,null);assert.equal(legacy.total,null);
});
test('malformed, future and nonterminal attempts never present false coverage',()=>{
 for(const raw of [{status:'pending',observedAt:now,covered:5,missing:0,total:5},{status:'success',observedAt:now+1,covered:5,missing:0,total:5},{status:'success',observedAt:now,covered:5,missing:-1,total:4},{status:'partial',observedAt:now,covered:5,missing:1,total:100}]){
  assert.equal(view({status:'available',friendly:raw},now).rows[0].percent,null);
 }
 assert.equal(view({status:'available',friendly:{status:'partial',observedAt:now,covered:0,missing:0,total:0}},now).rows[0].percent,null);
 assert.match(src,/fsScouterCollectionView\(report\.overview\?\.ffscouter\?\.collection\)/);
 assert.match(src,/Last collection attempt only\. Not live roster coverage/);
 assert.doesNotThrow(()=>new Function(src));
});
