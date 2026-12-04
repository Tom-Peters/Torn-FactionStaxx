'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const part=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i+1);assert.ok(i>=0&&j>i);return src.slice(i,j);};
const api=new Function(part('function fsObserveTargetReleases(','async function pollWarAdvice(')+part('function fsPersonalQueue(','function renderPersonalWarAdvice(')+'return {observe:fsObserveTargetReleases,interval:fsWarAdviceInterval,queue:fsPersonalQueue}')();
const now=1000000,targets=[1,2,3,4].map(id=>({id,name:String(id)})),data={enemyAt:now,targets,upcoming:[{id:5}]};
test('personal dashboard uses the same ordered eligible queue as native war advice',()=>{
 const p=api.queue(data,now,{eligibleIds:[2,3,4],queueIds:[4,2,3]});
 assert.deepEqual(p.primary.map(t=>t.id),[4,2,3]);assert.equal(p.primary[0].queueRole,'Primary');assert.deepEqual(p.other.map(t=>t.id),[1]);
 assert.deepEqual(api.queue(data,now,{eligibleIds:[2],queueIds:[1,2]}).primary.map(t=>t.id),[2]);
 assert.equal(api.queue(data,now,{eligibleIds:[],queueIds:[]}).primary.length,0);
});
test('live confirmed queue can use older evidence without inventing a target',()=>{
 const p=api.queue(data,now+150000,{eligibleIds:[4,5],queueIds:[4,5]});
 assert.equal(p.fresh,true);assert.deepEqual(p.primary.map(t=>t.id),[4]);
 assert.equal(api.queue(data,now+150000).fresh,false);
});
test('hospital release prompts a bounded worker refresh only for explicitly unreserved targets',()=>{
 const cache={key:'',advice:null,seen:new Set(),due:0},rows=new Map([[5,{status:'hospital',reservation:{blocked:false}}]]);
 api.observe(cache,'war',data,rows,now);assert.equal(api.interval(cache,'war',now),60000);
 rows.get(5).status='ready';rows.get(5).reservation.blocked=true;
 api.observe(cache,'war',data,rows,now);assert.equal(api.interval(cache,'war',now),60000);
 rows.get(5).reservation.blocked=false;
 api.observe(cache,'war',data,rows,now);assert.equal(api.interval(cache,'war',now),30000);
 cache.due=0;api.observe(cache,'war',data,rows,now+1000);assert.equal(api.interval(cache,'war',now+1000),60000);
 api.observe(cache,'new-war',null,rows,now);assert.equal(cache.due,0);
});
test('release refresh expires and never overrides pending request guard',()=>{
 const cache={key:'war',advice:data,seen:new Set(),due:now+120000};
 assert.equal(api.interval(cache,'war',now+120001),60000);
 assert.equal(api.interval(cache,'other',now),60000);
 assert.match(src,/warAdvicePending===key\|\|!force&&now-warAdviceAt<fsWarAdviceInterval/);
 assert.doesNotThrow(()=>new Function(src));
});
