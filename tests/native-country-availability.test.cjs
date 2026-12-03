'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const part=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)+1));
const group=new Function(part('function fsAvailabilityCompare(','function fsHospitalShort(')+part('function fsAvailabilityCountryGroups(','function fsGroupNativeCountries(')+';return fsAvailabilityCountryGroups')();
test('availability-first preserves global hospital urgency and groups away players by country',()=>{
 const entry=(row,status,country,seconds,phase='present')=>({row,live:{status,hospital:{seconds}},place:{country,phase}});
 const rows=[entry('j1','away','Japan',null,'flight'),entry('slow','hospital','Torn',300),entry('c1','away','Canada'),entry('fast','hospital','Japan',20),entry('ready','ready','Torn'),entry('j2','away','Japan'),entry('return','away','Torn',null,'flight'),entry('unknown','unknown','Unknown')];
 const original=new Map(rows.map((e,i)=>[e.row,i]));
 assert.deepEqual(group(rows,'Torn',original).map(([country,members])=>[country,members.map(e=>e.row)]),[['Torn',['ready']],['Japan',['fast']],['Torn',['slow','return']],['Canada',['c1']],['Japan',['j2','j1']],['Unknown',['unknown']]]);
});
test('country headings coexist with default sorting and source stays PDA safe',()=>{
 assert.match(src,/else if\(!conflict&&fsCombatPref\('countries'\)&&official&&enemyRows/);
 assert.match(src,/first:visible\[0\]\?\.row/);
 assert.doesNotMatch(src,/[^\x00-\x7f]/);
 assert.doesNotThrow(()=>new Function(src));
});
