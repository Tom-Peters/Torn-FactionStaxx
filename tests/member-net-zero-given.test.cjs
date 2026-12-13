'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
function part(a,b){const i=src.indexOf(a),j=src.indexOf(b,i+1);assert(i>=0&&j>i,'Missing '+a);return src.slice(i,j);}
const projection=part('function fsNativeMemberCombat(','// Frying-pan roster audit:');
const row={classList:{contains:()=>false}},id=123,side=42;
function fixture({source='CoreStaxx',member,legacy,audit}={}){
 const data={source,memberCombat:new Map(member?[[side+':'+id,member]]:[]),friendly:new Map(legacy?[[id,legacy]]:[])};
 const rows=new Map([[row,id]]);
 return new Function('fsNativeCombatData','verified','faction','fsSharedPanAudit','fsCombatRows',projection+part('function fsNativeFriendlyMetric(','function fsNativeFriendlyCompare(')+'return {member:fsNativeMemberCombat,net:fsNativeFriendlyNet,metric:fsNativeFriendlyMetric,earned:fsNativeEarned};')(()=>data,{war:{opponentId:7}},side,()=>audit?{rows:new Map([[id,audit]])}:null,rows);
}
test('CoreStaxx explicit zero given preserves a verified 21 net',()=>{
 const f=fixture({member:{earned:21,given:0,net:21,outgoing:9}});
 assert.deepEqual(f.net(row),{value:21,assumed:false});
 assert.equal(f.metric(row,null,'given'),0);
});
test('CoreStaxx supplied net takes precedence over local impact',()=>{
 const f=fixture({member:{earned:21,given:3,net:18}});
 assert.deepEqual(f.net(row,{conceded:{respect:99}}),{value:18,assumed:false});
 assert.equal(f.metric(row,null,'net'),18);
});
test('Missing net evidence remains unknown rather than assuming zero given',()=>{
 const f=fixture({member:{earned:21,outgoing:9}});
 assert.deepEqual(f.net(row,{conceded:{respect:0}}),{value:null,assumed:false});
 assert.equal(f.earned(row),21);
 assert.equal(f.metric(row,null,'net'),undefined);
});
test('Zero net is distinct from missing or non-CoreStaxx evidence',()=>{
 assert.equal(fixture({member:{net:0}}).net(row).value,0);
 assert.equal(fixture().net(row).value,null);
 assert.equal(fixture({source:'Torn',member:{net:21}}).net(row).value,null);
});
test('Fallback outgoing evidence does not fabricate respect or net',()=>{
 const f=fixture({legacy:{outgoing:9,net:99},audit:{total:10}});
 assert.equal(f.member(id).outgoing,10);
 assert.equal(f.net(row).value,null);
 assert.equal(f.earned(row),null);
});
test('Native row, sorting and expanded detail use the shared projection',()=>{
 assert.match(src,/if\(key==='net'\)return p\?\.net/);
 assert.match(src,/const net=fsNativeFriendlyNet\(row,impact\)/);
 assert.match(src,/net:enemy\?null:fsNativeFriendlyNet\(row,impact\)/);
 const summary=new Function(part('function fsNativeImpactNumber(','function fsNativeFriendlyNet(')+part('function fsExpandedCombatSummary(','function fsExpandedRightInset(')+'return fsExpandedCombatSummary')();
 const f=fixture({member:{earned:21,given:0,net:21,outgoing:9}});
 const m=summary({enemy:false,earned:f.earned(row),impact:{conceded:{respect:0}},net:f.net(row),outgoing:9,place:{country:'Torn'},last:null});
 assert.equal(m.metrics.find(x=>x[0]==='Net')[1],'21');
 assert.doesNotMatch(m.note,/Provisional/);
 assert.doesNotThrow(()=>new Function(src));
 assert.doesNotMatch(src,/[^\x00-\x7f]/);
});
