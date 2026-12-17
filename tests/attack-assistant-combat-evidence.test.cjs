'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {combatHistory,reconcileCombatIntent,prepareCombatQueues}=require('../development/attack-assistant/combat-evidence.cjs');
function fixtures(history,reconcile,prepare,check){
 const now=100000,actorId=1,actor={id:1},limits={historyMs:1000,fightMs:1000};
 const row=(attackId,attackerId,defenderId,result,endedAt=now-10)=>({attackId,attackerId,defenderId,result,endedAt});
 const win=row(1,1,20,'Hospitalized'),loss=row(2,1,21,'Lost'),incoming=row(3,20,1,'Attacked'),draw=row(4,1,22,'Stalemate'),interrupt=row(5,1,23,'Escape');
 const input={now,actorId,limits,evidence:{actorId,verified:true,at:now,complete:true,records:[win,loss,incoming,draw,interrupt]}};
 const h=x=>history(x);
 const intent={id:'intent-a',actorId,targetId:20,mode:'chain-save',warId:5,openedAt:now-100};
 const link={verified:true,source:'explicit-combat-id-link',actorId,targetId:20,intentId:'intent-a',attackId:1,warId:5,startedAt:now-50};
 const r={now,actorId,intent,link,history:h(input),waitMs:1000};
 const combat={actorId,verified:true,at:now,state:'active',targetId:20,recent:[{actorId,verified:true,targetId:21,endedAt:now-20}]};
 const q={now,actor,limits,combat,targets:{war:[{id:20,statusAt:now},{id:21,statusAt:now-20},{id:22,statusAt:now}],chain:[{id:20,statusAt:now},{id:23,statusAt:now}]}};
 const cases=[
 ['attack cannot postdate source snapshot',()=>{const a=h({...input,evidence:{...input.evidence,at:now-100,records:[win]}});return a.records.length===0&&a.state==='partial'}],
 ['duplicate linked records never settle intent',()=>reconcile({...r,history:{...r.history,records:[...r.history.records,r.history.records.find(x=>x.attackId===1)]}}).state==='pending'],
 ['conflicting linked ID never settles intent',()=>reconcile({...r,history:{...r.history,conflicts:[1]}}).state==='pending'],
 ['unrecognised linked outcome never settles intent',()=>reconcile({...r,history:{...r.history,records:r.history.records.map(x=>x.attackId===1?{...x,outcome:'arbitrary'}:x)}}).state==='pending'],
 ['missing history rows fail closed',()=>reconcile({...r,history:{state:'partial'}}).state==='pending'],
 ['draw can settle exact linked intent',()=>reconcile({...r,intent:{...intent,targetId:22},link:{...link,targetId:22,attackId:4}}).state==='draw'],
 ['escape can settle exact linked intent',()=>reconcile({...r,intent:{...intent,targetId:23},link:{...link,targetId:23,attackId:5}}).state==='interrupted'],
 ['invalid recent timestamps cannot retire target',()=>prepare({...q,combat:{...combat,recent:[{actorId,verified:true,targetId:22,endedAt:0}]},targets:{war:[{id:22,statusAt:0}]}}).targets.war.length===1],
 ['confirmed win',()=>h(input).history[20].lastResult==='win'],
 ['confirmed loss',()=>h(input).history[21].lastResult==='loss'],
 ['incoming excluded from personal result',()=>!h({...input,evidence:{...input.evidence,records:[incoming]}}).history[20]],
 ['draw not loss',()=>h(input).records.find(x=>x.attackId===4).outcome==='draw'&&!h(input).history[22]],
 ['escape not loss',()=>h(input).records.find(x=>x.attackId===5).outcome==='interrupted'&&!h(input).history[23]],
 ['unknown outcome partial',()=>h({...input,evidence:{...input.evidence,records:[win,row(6,1,20,'unknown')]}}).state==='partial'],
 ['partial coverage not verified history',()=>!h({...input,evidence:{...input.evidence,complete:false}}).history[20]],
 ['duplicate counted once',()=>h({...input,evidence:{...input.evidence,records:[win,win]}}).records.length===1],
 ['conflicting duplicate removed',()=>h({...input,evidence:{...input.evidence,records:[win,{...win,result:'Lost'}]}}).records.length===0],
 ['wrong account envelope unavailable',()=>h({...input,evidence:{...input.evidence,actorId:2}}).state==='unavailable'],
 ['stale envelope unavailable',()=>h({...input,evidence:{...input.evidence,at:now-1001}}).state==='unavailable'],
 ['unverified envelope unavailable',()=>h({...input,evidence:{...input.evidence,verified:false}}).state==='unavailable'],
 ['future end not trusted',()=>h({...input,evidence:{...input.evidence,records:[{...win,endedAt:now+1}]}}).records.length===0],
 ['last decisive loss supersedes win',()=>h({...input,evidence:{...input.evidence,records:[win,row(6,1,20,'Lost',now)]}}).history[20].lastResult==='loss'],
 ['interruption does not overwrite decisive outcome',()=>h({...input,evidence:{...input.evidence,records:[win,row(6,1,20,'Escape',now)]}}).history[20].lastResult==='win'],
 ['exact linked intent wins',()=>reconcile(r).state==='win'&&reconcile(r).matchedIntent.mode==='chain-save'],
 ['URL and unspecified link provenance cannot settle intent',()=>[undefined,'attack-url','target-match'].every(source=>reconcile({...r,link:{...link,source}}).state==='pending')],
 ['different war or missing war cannot settle linked intent',()=>[undefined,null,6].every(warId=>reconcile({...r,link:{...link,warId}}).state==='pending')],
 ['combat must start within the intent window and before completion',()=>[undefined,now-101,now-5,now+1].every(startedAt=>reconcile({...r,link:{...link,startedAt}}).state==='pending')],
 ['chain save requires a real war identity',()=>reconcile({...r,intent:{...intent,warId:null},link:{...link,warId:null}}).state==='unavailable'],
 ['non-war intent requires an explicit null war link',()=>{const q={...r,intent:{...intent,mode:'chain',warId:null},link:{...link,warId:null}};return reconcile(q).state==='win'&&reconcile({...q,link:{...q.link,warId:5}}).state==='pending'}],
 ['no link no inference',()=>reconcile({...r,link:null}).state==='pending'],
 ['wrong attack link pending',()=>reconcile({...r,link:{...link,attackId:3}}).state==='pending'],
 ['wrong actor link pending',()=>reconcile({...r,link:{...link,actorId:2}}).state==='pending'],
 ['wrong intent ID pending',()=>reconcile({...r,link:{...link,intentId:'other'}}).state==='pending'],
 ['old attack not attributable',()=>reconcile({...r,intent:{...intent,openedAt:now-5}}).state==='pending'],
 ['timeout unconfirmed not loss',()=>reconcile({...r,now:now+1000,link:null}).state==='unconfirmed'],
 ['active target removed across queues',()=>prepare(q).targets.war.every(x=>x.id!==20)&&prepare(q).targets.chain.every(x=>x.id!==20)],
 ['recent fight requires newer status',()=>prepare(q).targets.war.length===1&&prepare(q).targets.war[0].id===22],
 ['fresh status permits reconsideration',()=>prepare({...q,targets:{war:[{id:21,statusAt:now-19}]}}).targets.war.length===1],
 ['active prepares but fight state stays active',()=>prepare(q).state==='preparing'&&prepare(q).fight.state==='active'],
 ['wrong actor combat blocks queues',()=>prepare({...q,combat:{...combat,actorId:2}}).state==='checking'],
 ['stale combat blocks queues',()=>prepare({...q,combat:{...combat,at:now-1001}}).state==='checking'],
 ['unknown active target blocks',()=>prepare({...q,combat:{...combat,targetId:null}}).state==='checking'],
 ['finished permits ready state',()=>prepare({...q,combat:{...combat,state:'finished'}}).state==='ready'],
 ['no source not invented',()=>!Object.hasOwn(prepare(q).targets,'mug')]
 ];for(const [n,f] of cases)check(n,f);
}
fixtures(combatHistory,reconcileCombatIntent,prepareCombatQueues,(name,fn)=>test(name,()=>assert.equal(fn(),true)));
