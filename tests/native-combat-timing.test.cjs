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
