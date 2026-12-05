'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const competition=src.slice(src.indexOf('function competitionMoney('),src.indexOf('function fsCompetitionChallenge('));
const {fsCompetitionDisplayPrizes,competitionCreateBody}=new Function(competition+';return {fsCompetitionDisplayPrizes,competitionCreateBody}')();
const manager=src.slice(src.indexOf('function renderCompetitions('),src.indexOf('function featureRoute('));

test('all practice competition previews use a simulated $10m podium, regular prizes unchanged',()=>{
 assert.deepEqual(fsCompetitionDisplayPrizes({practice:true,prizes:[]}),[5000000,3000000,2000000]);
 assert.deepEqual(fsCompetitionDisplayPrizes({practice:false,prizes:[2,1]}),[2,1]);
 const mock=fsCompetitionDisplayPrizes({practice:true,prizes:[]});mock[0]=999;
 assert.deepEqual(fsCompetitionDisplayPrizes({practice:true,prizes:[]}),[5000000,3000000,2000000]);
});
test('new practice competition persists no money or prize obligations, even with a $10m preview',()=>{
 const now=Date.parse('2026-12-05T12:00:00Z'),id='e'.repeat(32);
 const payload=competitionCreateBody({id,title:'Test practice',date:'2026-12-06',time:'16:00',duration:'7',customDays:'7',mode:'standard',prizes:'',practice:true,metric:'ranked_war',warId:54055,timingPolicy:'now-war-end'},now);
 assert.equal(payload.practice,true);
 assert.equal(payload.type,'create');
 assert.equal(payload.timingPolicy,'now-war-end');
 assert.deepEqual(payload.prizes,[]);
 assert.equal(payload.itemPrizes,undefined);
 assert.equal(payload.warId,54055);
});
test('practice UI labels mock money and never instructs payment or transfers',()=>{
 assert.match(src,/Prize pool \(SIMULATED\)/);
 assert.match(src,/SIMULATED \$10,000,000 - no payouts/);
 assert.match(src,/PRACTICE ONLY - pretend Torn dollars/);
 assert.match(src,/No money is reserved, transferred, owed or added to career earnings/);
 assert.match(manager,/Actual prize funding and payments: \$0/);
 assert.match(manager,/Practice complete - nothing to transfer or mark as paid/);
 assert.match(manager,/SIMULATED '\+competitionMoney/);
 assert.match(manager,/actual prizes \$0/);
 assert.doesNotThrow(()=>new Function(src));
});
