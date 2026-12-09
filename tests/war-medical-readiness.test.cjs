'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'../FactionStaxx.user.js'),'utf8');
const start=source.indexOf('const FS_WAR_BLOOD_TYPES='),end=source.indexOf('function fsRenderWarMedical(',start);
assert.ok(start>=0&&end>start);
const {fsMedicalPlan,fsWarBloodCompatible,fsWarMedicalCounts}=new Function(source.slice(start,end)+';return {fsMedicalPlan,fsWarBloodCompatible,fsWarMedicalCounts};')();
test('Torn blood types: direction, Rh and universal donor/recipient',()=>{
 assert.equal(fsWarBloodCompatible('AB+','O-'),true);
 assert.equal(fsWarBloodCompatible('O-','AB+'),false);
 assert.equal(fsWarBloodCompatible('A-','A+'),false);
 assert.equal(fsWarBloodCompatible('B+','A-'),false);
 assert.equal(fsWarBloodCompatible('AB-','O+'),false);
});
test('same-type stock preserves O-negative for members who need it',()=>{
 const t=fsWarMedicalCounts([{id:739,amount:10},{id:732,amount:10}]);
 const p=fsMedicalPlan(t,[{bloodType:'O-',iv:true},{bloodType:'A+',iv:true}]);
 assert.equal(p.filled,20);
 assert.equal(p.required,20);
 assert.deepEqual(p.shortages,[]);
 assert.deepEqual(p.coverage.find(r=>r.type==='O-').donors,[{type:'O-',quantity:10}]);
});
test('one bag cannot cover two people; unknown IV and empty bags never count',()=>{
 const t=fsWarMedicalCounts([{id:739,amount:10},{id:731,amount:500}]);
 const p=fsMedicalPlan(t,[{bloodType:'O-',iv:true},{bloodType:'A+',iv:true},{bloodType:'AB+',iv:null},{bloodType:'B-',iv:false}]);
 assert.equal(p.required,20);
 assert.equal(p.filled,10);
 assert.equal(p.shortages.reduce((n,r)=>n+r.missing,0),10);
 assert.equal(p.coverage.reduce((n,r)=>n+r.allocated,0),10);
});
test('loaned items and invalid quantities cannot inflate stock',()=>{
 assert.equal(fsWarMedicalCounts([{id:66,amount:20,loaned:{id:42}},{id:66,amount:5}]).Morphine,5);
 assert.throws(()=>fsWarMedicalCounts([{id:66,amount:null}]));
 assert.throws(()=>fsWarMedicalCounts([{id:66,amount:-1}]));
});

test('drug stock counts separately and never includes other drugs or loaned inventory',()=>{
 const drugs=fsWarMedicalCounts([{id:206,amount:4},{id:205,amount:3},{id:204,amount:200},{id:205,amount:90,loaned:{id:1}}],['Xanax','Vicodin']);
 assert.deepEqual(drugs,{Xanax:4,Vicodin:3});
 assert.throws(()=>fsWarMedicalCounts([{id:206,amount:null}],['Xanax','Vicodin']));
 assert.deepEqual(fsWarMedicalCounts([],['Xanax','Vicodin']),{Xanax:0,Vicodin:0});
});
