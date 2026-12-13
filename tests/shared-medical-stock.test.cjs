'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const medical=['Morphine','Blood Bag : O-'],drugs=['Xanax','Vicodin'];
const select=new Function('FS_WAR_MEDICAL_NAMES','FS_WAR_DRUG_NAMES',src.slice(src.indexOf('function fsSharedMedicalStock('),src.indexOf('function fsWarBloodCompatible('))+'return fsSharedMedicalStock')(medical,drugs);
const at=1797174600000,summary={medicalStock:[{name:'Morphine',stock:0}],bloodStock:[{name:'Blood Bag : O-',stock:4}],supply:[{name:'Xanax',stock:12},{name:'Vicodin',stock:null}]};
test('medical view preserves known zero and unknown drug stock from central observation',()=>{
 assert.deepEqual(select({at,summary},at+1000),{'Morphine':0,'Blood Bag : O-':4,Xanax:12,Vicodin:null});
 assert.equal(select({at,summary},at+1200001),null);
 assert.equal(select({at,summary},at-1),null);
 assert.equal(select({at,summary:{...summary,bloodStock:[]}},at),null);
 assert.equal(select({at,summary:null},at),null);
});
test('medical view reads shared profiles and readiness without direct Torn inventory or roster',()=>{
 const begin=src.indexOf("const sections=await fsReadBackgroundSections(auth,['medical','profiles'])");
 assert.ok(begin>=0);
 const load=src.slice(begin,src.indexOf('})();try{await c.pending;}',begin));
 assert.ok(load.includes("read('medical','medical-readiness')"));
 assert.ok(load.includes("read('profiles','medical-profile?scope=all')"));
 assert.ok(!load.includes('fsWarMedicalStock('));
 assert.ok(!load.includes('fsOfficialFactionRead('));
});
