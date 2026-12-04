'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
test('personal defensive advice gates medical guidance and displays dated landing, revive and cooldown evidence',()=>{
 const code=src.slice(src.indexOf('function renderWarProtection('),src.indexOf('function renderWarComparison('));
 for(const t of ["defence?.selfHospitalise&&data.order==='turtle'","Repeated successful hits by the same enemy","defence?.activeDuty","medicalCooldown","incomingFlights","Preferred round-trip duration","fsEligibleTravelRoutes","No items are used automatically"])assert.ok(code.includes(t),t);
 assert.match(src.slice(src.indexOf("function fsEligibleTravelRoutes("),src.indexOf("function fsSharedWarDecision(")),/minutes\(r\)>30/);
 assert.doesNotThrow(()=>new Function(src));assert.doesNotMatch(src,/[^\x00-\x7f]/);
});
