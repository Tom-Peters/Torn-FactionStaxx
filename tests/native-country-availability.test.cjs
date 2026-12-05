'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const part=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)+1));
const group=new Function(part('function fsAvailabilityCompare(','function fsHospitalShort(')+part('function fsAvailabilityCountryGroups(','function fsGroupNativeCountries(')+';return fsAvailabilityCountryGroups')();
test('availability-first keeps a single heading per country and prioritises ready members',()=>{
 const entry=(row,status,country,seconds,phase='present')=>({row,live:{status,hospital:{seconds}},place:{country,phase}});
 const rows=[entry('j1','away','Japan',null,'flight'),entry('slow','hospital','Torn',300),entry('c1','away','Canada'),entry('fast','hospital','Japan',20),entry('ready','ready','Torn'),entry('j2','away','Japan'),entry('return','away','Torn',null,'flight'),entry('unknown','unknown','Unknown')];
 const original=new Map(rows.map((e,i)=>[e.row,i]));
 assert.deepEqual(group(rows,'Torn',original).map(([country,members])=>[country,members.map(e=>e.row)]),[['Torn',['ready','slow','return']],['Japan',['fast','j1','j2']],['Canada',['c1']],['Unknown',['unknown']]]);
});
test('each country appears once, with Torn first and members ordered by availability',()=>{
 const entry=(row,status,country,seconds,phase='present')=>({row,live:{status,hospital:{seconds}},place:{country,phase}});
 const rows=[entry('awayJapan','away','Japan',null,'flight'),entry('readyJapan','ready','Japan'),entry('hTorn','hospital','Torn',110),entry('readyTorn','ready','Torn'),entry('tornFlight','away','Torn',null,'flight'),entry('hJapan','hospital','Japan',20),entry('hTorn2','hospital','Torn',20)];
 const original=new Map(rows.map((e,i)=>[e.row,i])),groups=group(rows,'Torn',original);
 assert.equal(groups.length,new Set(groups.map(([country])=>country)).size,'duplicate country heading must never be produced');
 assert.deepEqual(groups.map(([country])=>country),['Torn','Japan']);
 assert.deepEqual(groups[0][1].map(e=>e.row),['readyTorn','hTorn2','hTorn','tornFlight']);
 assert.deepEqual(groups[1][1].map(e=>e.row),['readyJapan','hJapan','awayJapan']);
});
test('mobile enemy rows are readable and Torn Okay is distinct from recent activity',()=>{
 assert.ok(src.includes("status==='ready'?'OKAY'"));
 assert.ok(src.includes("ready+' okay'"));
 assert.ok(src.includes('fsnw-presence-stale'));
 assert.ok(src.includes('grid-template-columns:repeat(3,minmax(0,1fr))!important'));
 assert.ok(src.includes('padding-bottom:calc(105px'));
});
test('country headings coexist with default sorting and source stays PDA safe',()=>{
 assert.match(src,/else if\(!conflict&&fsCombatPref\('countries'\)&&official&&enemyRows/);
 assert.match(src,/first:visible\[0\]\?\.row/);
 assert.doesNotMatch(src,/[^\x00-\x7f]/);
 assert.doesNotThrow(()=>new Function(src));
});
