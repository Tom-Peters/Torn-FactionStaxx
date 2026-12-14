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
 const begin=src.indexOf("const sections=await fsReadBackgroundSections(auth,['medical','profiles'],force)");
 assert.ok(begin>=0);
 const load=src.slice(begin,src.indexOf('})();try{await c.pending;}',begin));
 assert.ok(load.includes("read('medical','medical-readiness')"));
 assert.ok(load.includes("read('profiles','medical-profile?scope=all')"));
 assert.ok(!load.includes('fsWarMedicalStock('));
 assert.ok(!load.includes('fsOfficialFactionRead('));
});

test('explicit shared stock evidence must match a current valid snapshot',()=>{
 for(const state of ['invalid','unavailable','stale'])assert.equal(select({at,summary,stockEvidence:{state,at}},at),null);
 assert.equal(select({at,summary,stockEvidence:{state:'fresh',at:at-1}},at),null);
 assert.equal(select({at,summary,stockEvidence:null},at),null);
 assert.equal(select({at,summary,stockEvidence:{state:'partial',at}},at).Vicodin,null);
});
const health=new Function('fsSharedMedicalStock',src.slice(src.indexOf('function fsMedicalCollectionView('),src.indexOf('function fsRenderWarMedical('))+'return fsMedicalCollectionView')(select);
test('medical diagnostic preserves partial evidence, local reservations and retry eligibility',()=>{
 const v=health({at,summary,stockEvidence:{state:'partial',at,unknown:['Vicodin']},collection:{lastAttemptAt:at,attemptState:'snapshot-recorded',outcome:'partial-rate-limited',retryEligibleAt:at+300000,budget:{state:'cooldown',used:25,backgroundLimit:25,observedAt:at}}},at+1000);
 assert.equal(v.state,'partial');assert.equal(v.attempt,'Partial stock; rate limited');assert.equal(v.retryAt,at+300000);assert.equal(v.used,25);assert.deepEqual(v.unknown,['Vicodin']);
});
test('medical diagnostic does not infer failures or usable stock from unknown evidence',()=>{
 assert.equal(health({at},at).state,'unsupported');
 assert.equal(health({at,stockEvidence:{state:'fresh',at}},at+1200001).state,'stale');
 assert.equal(health({at:at+1,stockEvidence:{state:'fresh',at:at+1}},at).state,'invalid');
 const v=health({stockEvidence:{state:'unavailable'},collection:{lastAttemptAt:at,attemptState:'unconfirmed',retryEligibleAt:at+1,budget:{state:'unavailable',used:null}}},at);
 assert.equal(v.attempt,'Unconfirmed attempt');assert.equal(v.used,null);assert.equal(v.retryAt,null);
 assert.doesNotThrow(()=>new Function(src));
});

test('medical status cannot label mismatched or incomplete snapshots verified',()=>{
 for(const stockEvidence of [{state:'fresh',at:at-1},{state:'fresh'},{state:'partial',at:at-1}])assert.equal(health({at,summary,stockEvidence},at).state,'invalid');
 assert.equal(health({at,summary:null,stockEvidence:{state:'fresh',at}},at).state,'invalid');
 assert.equal(health({at,summary,stockEvidence:{state:'fresh',at}},at).state,'fresh');
});
