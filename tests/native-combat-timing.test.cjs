'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const part=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)+1));
const p=new Function(part('function fsNativeHospitalSeconds(','function fsNativeHospitalSources(')+part('function fsNativeHospitalDeadline(','function fsNativeHospitalRadar(')+part('function fsAvailabilityCompare(','function fsHospitalShort(')+';return {parse:fsNativeHospitalSeconds,deadline:fsNativeHospitalDeadline,compare:fsAvailabilityCompare}')();
test('native hospital countdown uses exact seconds and does not reset on static tooltip',()=>{
 const now=1000000,node={};
 assert.equal(p.parse('In hospital for 45 seconds'),45);
 assert.equal(p.parse('In hospital for 1 hour 2 minutes 3 seconds'),3723);
 assert.equal(p.parse('In hospital for 8 minutes'),null);
 assert.equal(p.parse('Last action: 45 seconds'),null);
 const x=p.deadline(null,{node,seconds:45},now+48000,now);
 assert.equal(x.until,now+45000);
 assert.equal(p.deadline(x,{node,seconds:45},now+48000,now+1000).until,x.until);
 assert.equal(p.deadline(x,{node,seconds:44},now+48000,now+1000).until,x.until);
 assert.equal(p.deadline(x,null,now+120000,now+1000),null);
});
test('availability is default, with shortest hospital release next',()=>{
 assert.match(src,/fsNativeSort='ready'/);
 assert.ok(p.compare({status:'ready'},{status:'hospital',hospital:{seconds:2}},0)<0);
 assert.ok(p.compare({status:'hospital',hospital:{seconds:2}},{status:'hospital',hospital:{seconds:30}},0)<0);
 assert.ok(p.compare({status:'hospital',hospital:{seconds:null}},{status:'hospital',hospital:{seconds:30}},0)>0);
});
test('own player excluded at lookup and rendering boundaries',()=>{
 const target=new Function('identity',part('function fsCombatTarget(','function fsCombatName(')+';return fsCombatTarget')({id:42});
 assert.equal(target(42),false);assert.equal(target(43),true);assert.equal(target(null),false);
 assert.match(src,/if\(!fsCombatTarget\(id\)\)return false/);
 assert.match(src,/fsCombatTarget\(fsCombatPlayerId\(a\)\)/);
});

test('FFScouter device cache restores values immediately and isolates them by member and key',()=>{
 const a=src.indexOf('const fsFFDeviceRefreshMs='),b=src.indexOf('function fsFFStale(',a);
 assert.ok(a>0&&b>a,'device cache helpers present');
 const code=src.slice(a,b);
 const disk=new Map(),owner={id:57819},cacheKey={value:'AAAAAAAAAAAAAAAA'},clock={now:()=>200000000};
 const mock=(member=owner,key=cacheKey)=>{
  const memory=new Map();
  const create=new Function('fsFFCache','identity','fsFFKey','validApiKey','fsCombatTarget','GM_getValue','GM_setValue','localStorage','Date',
   code+';return {slot:fsFFDeviceSlot,load:fsFFDeviceLoad,save:fsFFDeviceSave,estimate:fsFFEstimate,cache:fsFFCache,refresh:fsFFDeviceRefreshMs};');
  return create(memory,member,()=>key.value,v=>/^[A-Z]{16}$/.test(v),id=>Number.isSafeInteger(id)&&id>0,
   (k,def)=>disk.get(k)??def,(k,val)=>disk.set(k,val),{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v)},clock);
 };
 const first=mock(),now=clock.now();
 assert.equal(first.estimate(99,now),null);
 first.cache.set(99,{ff:2.45,total:123456789,at:now-3600000,updatedAt:now-10000,source:'premium'});
 first.cache.set(100,{ff:null,total:null,at:now-3600000,updatedAt:null,source:'public'});
 first.save();
 const recovered=mock();
 assert.equal(recovered.estimate(99,now).ff,2.45);
 assert.equal(recovered.estimate(99,now).total,123456789);
 assert.equal(recovered.estimate(100,now).ff,null,'unknown values remain unknown');
 assert.equal(recovered.refresh,86400000);
 assert.ok(recovered.slot(owner.id,cacheKey.value));
 assert.equal(recovered.slot(owner.id,cacheKey.value),first.slot(owner.id,cacheKey.value));
 assert.equal(mock({id:57820}).estimate(99,now),null,'other member cannot read saved estimates');
 assert.equal(mock(owner,{value:'BBBBBBBBBBBBBBBB'}).estimate(99,now),null,'different scouter key cannot read saved estimates');
 assert.ok(!JSON.stringify([...disk]).includes(cacheKey.value),'never serialize an API key');
});
test('FFScouter shows stored older data without treating expired or corrupt records as current',()=>{
 const a=src.indexOf('const fsFFDeviceRefreshMs='),b=src.indexOf('function fsFFStale(',a),code=src.slice(a,b);
 const disk=new Map(),now=2000000000,key='CCCCCCCCCCCCCCCC',owner={id:42};
 const make=()=>new Function('fsFFCache','identity','fsFFKey','validApiKey','fsCombatTarget','GM_getValue','GM_setValue','localStorage','Date',
  code+';return {slot:fsFFDeviceSlot,save:fsFFDeviceSave,estimate:fsFFEstimate,cache:fsFFCache,needsRefresh:fsFFNeedsRefresh};')
  (new Map(),owner,()=>key,()=>true,id=>Number.isSafeInteger(id)&&id>0,(k,def)=>disk.get(k)??def,(k,v)=>disk.set(k,v),
   {getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v)},{now:()=>now});
 const initial=make();initial.estimate(91,now);
 initial.cache.set(91,{ff:3.4,total:345000,at:now-2*86400000,updatedAt:now-2*86400000,source:'bss'});
 initial.cache.set(92,{ff:4.4,total:445000,at:now-8*86400000,updatedAt:now-8*86400000,source:'bss'});
 initial.save();
 const restored=make();
 assert.equal(restored.estimate(91,now).ff,3.4,'old value should remain visible while a refresh is pending');
 assert.equal(restored.estimate(92,now),null,'cache must not preserve values beyond retention');
 disk.set(restored.slot(owner.id,key),'{bad-json');
 assert.equal(make().estimate(91,now),null,'corrupt cache is ignored');
 const day=86400000,old={ff:3.4,total:345000,at:now-day};
 assert.equal(initial.needsRefresh(91,{...old,at:now-day+1},now),false,'fresh estimates must not trigger another request');
 assert.equal(initial.needsRefresh(91,old,now),true,'refresh becomes due at one day');
 assert.equal(initial.needsRefresh(91,{...old,checkedAt:now-1},now),false,'recent empty retry is throttled');
 assert.equal(initial.needsRefresh(91,{...old,at:now+1},now),true,'future-dated record is invalid');
 const reader=src.slice(src.indexOf('async function fsFFReadEstimates('),src.indexOf('async function fsFetchCombatFF('));
 assert.ok(reader.length>0);
 assert.match(reader,/fsFFTrimDeviceCache\(fsFFCache,observedAt\);fsFFDeviceSave\(\)/,'successful lookups must be saved');
 assert.ok(src.includes("fsFFDeviceScope='';fsFFNext=0"),'switching account must reset the cache scope');
});
