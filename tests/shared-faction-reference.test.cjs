const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync('FactionStaxx.user.js','utf8');
const section=(name,next)=>src.slice(src.indexOf('function '+name+'('),src.indexOf(next,src.indexOf('function '+name+'(')));
const project=new Function(section('fsSharedReferenceData','\nasync function fsReadFactionReference')+section('fsIsBloodWithdrawalTitle','\nasync function fsDetectMedicalBlood')+';return fsSharedReferenceData')();
const now=100000000,base={version:1,status:'fresh',observedAt:now-1000};
test('shared references validate freshness, exact kind and projected shape',()=>{
 const gyms={gyms:[{id:1,name:'Gym',energy_cost:5}]};
 assert.deepEqual(project({...base,kind:'gyms',data:gyms},'gyms',now),{data:gyms,observedAt:base.observedAt,source:'CoreStaxx'});
 for(const patch of [{status:'stale'},{observedAt:now+1},{observedAt:now-86400000},{kind:'education'},{data:{gyms:[...gyms.gyms,...gyms.gyms]}},{data:{gyms:[{id:1,name:'Gym'}]}}])assert.equal(project({...base,kind:'gyms',data:gyms,...patch},'gyms',now),null);
 assert.ok(project({...base,kind:'education',data:{education:{12:{name:'Intravenous Therapy'}}}},'education',now));
 assert.equal(project({...base,kind:'education',data:{education:{abc:{name:'Course'}}}},'education',now),null);
 assert.ok(project({...base,kind:'rankedwartemplates',data:{rankedwartemplates:{modes:[{name:'Normal',description:'Rules'}],rules:[]}}},'rankedwartemplates',now));
});
test('shared first uses bounded fallback and preserves personal API reads',()=>{
 const read=section('fsReadFactionReference','\nasync function fsRefreshGymReading');
 assert.match(read,/Promise.race/);assert.match(read,/2000/);assert.match(read,/if\(shared\)return shared/);
 assert.match(read,/fsReadTornUrl\(urls\[kind\],key\)/);
 assert.match(src,/fsReadFactionReference\('gyms',fresh\)/);
 assert.match(src,/catalog=\{at:reference.observedAt/);
 assert.match(src,/tornRead\('gym'\)/);
 assert.match(src,/fsReadFactionReference\('education',live\)/);
 assert.match(src,/user\/\?selections=education/);
 assert.match(src,/fsReadFactionReference\('rankedwartemplates',live\)/);
 assert.doesNotThrow(()=>new Function(src));
});

test('public medical log types reject mismatched kinds, stale data and unrelated titles',()=>{
 const data={logtypes:{12:{title:'Blood withdrawal'}}};
 assert.deepEqual(project({...base,kind:'bloodlogtypes',data},'bloodlogtypes',now),{data,observedAt:base.observedAt,source:'CoreStaxx'});
 for(const logtypes of [{12:{title:'Gym train'}},{bad:{title:'Blood withdrawal'}},{0:{title:'Blood withdrawal'}},{}])assert.equal(project({...base,kind:'bloodlogtypes',data:{logtypes}},'bloodlogtypes',now),null);
 assert.equal(project({...base,kind:'bloodlogtypes',observedAt:now-86400000,data},'bloodlogtypes',now),null);
});
test('medical detection reads shared public IDs but only the captured personal key reads logs',async()=>{
 const code=section('fsIsBloodWithdrawalTitle','\nfunction fsRenderPersonalMedical');
 const calls=[];let release;
 const make=new Function('fsReadFactionReference','fsReadTornUrl','fsMedicalBloodFromLogs',`let session={token:'s'},connectionEpoch=1,PDA_KEY='fixture-personal';const fsDashboardReadScope=()=> 'scope';`+code+';return {detect:fsDetectMedicalBlood,change:()=>{connectionEpoch++;}}');
 const c=make(async(kind,live)=>{assert.equal(kind,'bloodlogtypes');assert.equal(live(),true);return {data:{logtypes:{12:{title:'Blood withdrawal'},13:'Gym train'}}};},async(url,key)=>{calls.push({url,key});return {log:{}};},(logs,ids)=>ids);
 assert.deepEqual(await c.detect(()=>true),[12]);
 assert.deepEqual(calls,[{url:'https://api.torn.com/user/?selections=log&log=12&limit=100',key:'fixture-personal'}]);
 const changed=make(()=>new Promise(r=>release=r),async()=>{throw Error('Unexpected personal read');},()=>null);
 const pending=changed.detect(()=>true);changed.change();release({data:{logtypes:{12:{title:'Blood withdrawal'}}}});
 await assert.rejects(pending,/context changed/);
});
