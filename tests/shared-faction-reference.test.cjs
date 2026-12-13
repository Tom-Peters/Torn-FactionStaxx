const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync('FactionStaxx.user.js','utf8');
const section=(name,next)=>src.slice(src.indexOf('function '+name+'('),src.indexOf(next,src.indexOf('function '+name+'(')));
const project=new Function(section('fsSharedReferenceData','\nasync function fsReadFactionReference')+';return fsSharedReferenceData')();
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
