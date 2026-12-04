'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const part=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)+1));
const api=new Function('validId',part('function fsWarEnergyFromSummary(','const fsNativeEnergyTitle=')+'return {summary:fsWarEnergyFromSummary,direct:fsNativeDirectCombat}')(n=>Number.isSafeInteger(n)&&n>0);
test('backend and older server projection use only opposing-faction attempts',()=>{
 assert.deepEqual(api.summary({energy:{ours:500,theirs:25},warEnergy:{ours:50,theirs:25}}),{ours:50,theirs:25});
 assert.deepEqual(api.summary({energy:{ours:500,theirs:25},friendly:[{outgoing:2}],rows:[{outgoing:1}]}),{ours:50,theirs:25});
 assert.deepEqual(api.summary({friendly:[{outgoing:0}],rows:[]}),{ours:null,theirs:null});
});
test('direct fallback excludes outside attacks, duplicates and out-of-window records',()=>{
 const a=(id,af,df,at=100,result='Attacked')=>({id,attacker_id:af+10,defender_id:df+10,attacker_faction_id:af,defender_faction_id:df,timestamp_ended:at,result});
 const r=api.direct({attacks:[a(1,1,2),a(2,1,3),a(3,2,1,101,'Lost'),a(3,2,1,101,'Lost'),a(4,2,1,5),a(5,3,1)]},1,2,10000,110000);
 assert.deepEqual(r.energy,{ours:25,theirs:25});assert.deepEqual(r.lastRecorded,{ours:100000,theirs:101000});assert.equal(r.enemies.get(12).outgoing,1);assert.equal(r.enemies.get(12).recentHits,0);
});
