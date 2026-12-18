'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createAttackController}=require('../development/attack-assistant/controller.cjs');
async function fixtures(create,check){
 function setup(){
  let s={actor:{id:1,energyKnown:true,energy:25,energyAt:1000},now:1000,pageToken:'p1',limits:{energyMs:1000},preferences:{skipMinutes:15},war:{active:true,id:5},target:20,saveTarget:40,canOpen:true,visible:true};
  let actions=[],mounts=0,destroys=0,verify=async r=>({...r,allowed:true}),nav=()=>true,prepare=()=>null,intents=[];
  const c=create({mount:()=>{mounts++;return {render(){},destroy:()=>destroys++}},readSnapshot:()=>s,buildPlan:()=>{},topBarModel:x=>({targetId:x.target,queueMode:'war',canOpen:x.canOpen,canSkip:true}),chainSaveModel:x=>({targetId:x.saveTarget,visible:true,canOpen:x.canOpen}),presentation:x=>({visible:x.visible,canOpen:x.view.canOpen,dropdown:{modes:['war','mug'].map(id=>({id}))}}),compactLayout:()=>({showName:false}),skipRecommendation:(x,v,d)=>[{targetId:v.targetId,mode:v.queueMode,until:x.now+d}],skipDurationMs:x=>x===15?900000:null,verifyOpen:r=>{actions.push(['verify',r]);return verify(r)},navigate:r=>{actions.push(['navigate',r]);return nav(r)},saveSkips:r=>actions.push(['skip',r]),saveMode:r=>actions.push(['mode',r]),openSettings:r=>actions.push(['settings',r]),intentTracker:{prepare:r=>prepare(r),markDispatched:i=>intents.push(['dispatched',i]),cancel:i=>intents.push(['cancel',i])},makeAbort:()=>{const signal={aborted:false};return {signal,abort(){signal.aborted=true;}}}});
  const slot={};c.attach({actorId:1,pageToken:'p1'},slot);
  return {c,slot,get s(){return s},patch:x=>s={...s,...x},setVerify:f=>verify=f,setNav:f=>nav=f,setPrepare:f=>prepare=f,intents,actions,counts:()=>[mounts,destroys],next:{kind:'open',source:'next',mode:'war',actorId:1,targetId:20},save:{kind:'open',source:'chain-save',mode:'chain-save',actorId:1,targetId:40}};
 }
 const cases=[
 ['mount once',async()=>{const a=setup();a.c.attach({actorId:1,pageToken:'p1'},a.slot);return a.counts()[0]===1}],
 ['no navigation on render',async()=>setup().actions.length===0],
 ['explicit next exact target',async()=>{const a=setup();return await a.c.dispatch(a.next)&&a.actions.at(-1)[1].targetId===20}],
 ['chain save distinct mode',async()=>{const a=setup();return await a.c.dispatch(a.save)&&a.actions.at(-1)[1].mode==='chain-save'}],
 ['duplicate tap blocked',async()=>{const a=setup();await a.c.dispatch(a.next);return !await a.c.dispatch(a.next)&&a.actions.filter(x=>x[0]==='navigate').length===1}],
 ['concurrent tap blocked',async()=>{const a=setup();let release;a.setVerify(r=>new Promise(resolve=>release=()=>resolve({...r,allowed:true})));const p=a.c.dispatch(a.next);const second=await a.c.dispatch(a.save);release();return !second&&await p}],
 ['changed target before click',async()=>{const a=setup();a.patch({target:21});return !await a.c.dispatch(a.next)&&a.actions.length===0}],
 ['changed target during recheck',async()=>{const a=setup();a.setVerify(async r=>{a.patch({target:21});return {...r,allowed:true}});return !await a.c.dispatch(a.next)&&a.actions.every(x=>x[0]!=='navigate')}],
 ['energy below 25',async()=>{const a=setup();a.patch({actor:{...a.s.actor,energy:24}});return !await a.c.dispatch(a.next)&&a.actions.length===0}],
 ['stale energy',async()=>{const a=setup();a.patch({now:2001});return !await a.c.dispatch(a.next)}],
 ['lost eligibility during verification',async()=>{const a=setup();a.setVerify(async r=>{a.patch({canOpen:false});return {...r,allowed:true}});return !await a.c.dispatch(a.next)}],
 ['wrong proof target',async()=>{const a=setup();a.setVerify(async r=>({...r,allowed:true,targetId:21}));return !await a.c.dispatch(a.next)}],
 ['wrong proof page',async()=>{const a=setup();a.setVerify(async r=>({...r,allowed:true,pageToken:'other'}));return !await a.c.dispatch(a.next)}],
 ['negative proof',async()=>{const a=setup();a.setVerify(async r=>({...r,allowed:false}));return !await a.c.dispatch(a.next)}],
 ['war changes',async()=>{const a=setup();a.setVerify(async r=>{a.patch({war:{active:true,id:6}});return {...r,allowed:true}});return !await a.c.dispatch(a.next)}],
 ['account mismatch',async()=>{const a=setup();a.patch({actor:{...a.s.actor,id:2}});return !await a.c.dispatch(a.next)}],
 ['page mismatch',async()=>{const a=setup();a.patch({pageToken:'p2'});return !await a.c.dispatch(a.next)}],
 ['detach cancels pending proof',async()=>{const a=setup();let release;a.setVerify(r=>new Promise(resolve=>release=()=>resolve({...r,allowed:true})));const p=a.c.dispatch(a.next);a.c.detach();release();return !await p&&a.actions[0][1].signal.aborted&&a.counts()[1]===1}],
 ['new page unlocks',async()=>{const a=setup();await a.c.dispatch(a.next);a.patch({pageToken:'p2'});a.c.attach({actorId:1,pageToken:'p2'},a.slot);return await a.c.dispatch(a.next)&&a.actions.filter(x=>x[0]==='navigate').length===2}],
 ['outside skip separate',async()=>{const a=setup();return await a.c.dispatch({...a.save,kind:'skip'})&&a.actions[0][1].skips[0].mode==='chain-save'&&a.actions.length===1}],
 ['skip configured duration',async()=>{const a=setup();return await a.c.dispatch({...a.next,kind:'skip'})&&a.actions[0][1].skips[0].until===901000}],
 ['mode only persists',async()=>{const a=setup();return await a.c.dispatch({kind:'mode',actorId:1,mode:'mug'})&&a.actions.length===1&&a.actions[0][0]==='mode'}],
 ['settings only opens settings',async()=>{const a=setup();return await a.c.dispatch({kind:'settings',actorId:1})&&a.actions[0][0]==='settings'}],
 ['navigation failure releases lock',async()=>{const a=setup();a.setNav(()=>false);const first=await a.c.dispatch(a.next);a.setNav(()=>true);return !first&&await a.c.dispatch(a.next)}],
 ['verification failure releases lock',async()=>{const a=setup();a.setVerify(async()=>{throw Error('failed')});const first=await a.c.dispatch(a.next);a.setVerify(async r=>({...r,allowed:true}));return !first&&await a.c.dispatch(a.next)}],
 ['energy falls during verification',async()=>{const a=setup();a.setVerify(async r=>{a.patch({actor:{...a.s.actor,energy:24}});return {...r,allowed:true}});return !await a.c.dispatch(a.next)&&a.actions.every(x=>x[0]!=='navigate')}],
 ['intent preparation invalidates eligibility before navigation',async()=>{const a=setup();a.setPrepare(()=>{a.patch({canOpen:false});return 'i1'});return !await a.c.dispatch(a.next)&&a.actions.every(x=>x[0]!=='navigate')&&JSON.stringify(a.intents)===JSON.stringify([['cancel','i1']])}],
 ['intent preparation changes war or page and cancels exact intent',async()=>{for(const patch of [{war:{active:true,id:6}},{pageToken:'p2'},{visible:false},{target:21}]){const a=setup();a.setPrepare(()=>{a.patch(patch);return 'i1'});if(await a.c.dispatch(a.next)||a.actions.some(x=>x[0]==='navigate')||a.intents[0]?.[0]!=='cancel')return false}return true}],
 ['intent preparation detaches page and cannot dispatch stale navigation',async()=>{const a=setup();a.setPrepare(()=>{a.c.detach();return 'i1'});return !await a.c.dispatch(a.next)&&a.actions[0][1].signal.aborted&&a.actions.every(x=>x[0]!=='navigate')&&a.intents[0]?.[0]==='cancel'}],
 ['verified unchanged intent dispatches once with immutable request',async()=>{const a=setup();a.setPrepare(r=>Object.isFrozen(r)?'i1':null);return await a.c.dispatch(a.next)&&a.actions.filter(x=>x[0]==='navigate').length===1&&JSON.stringify(a.intents)===JSON.stringify([['dispatched','i1']])}],
 ['destroy removes and denies',async()=>{const a=setup();a.c.destroy();a.c.destroy();return !await a.c.dispatch(a.next)&&a.counts()[1]===1}]
 ];for(const [n,f] of cases)await check(n,f);
}
test('controller lifecycle and manual dispatch',async t=>{await fixtures(createAttackController,async(name,fn)=>{await t.test(name,async()=>assert.equal(await fn(),true));});});

test('separate retaliation uses existing manual next intent, recheck and duplicate-click fence',async()=>{
 let s={actor:{id:1,energyKnown:true,energy:25,energyAt:1000},now:1000,pageToken:'p',limits:{energyMs:1000},war:{active:false},target:20,retal:40};
 const seen=[];let rendered,mutate=false;
 const c=createAttackController({commandStrip:true,mount:()=>({render:m=>rendered=m,destroy(){}}),readSnapshot:()=>s,buildPlan(){},topBarModel:x=>({targetId:x.target,queueMode:'mug',canOpen:true,retaliation:x.retal?{targetId:x.retal,queueMode:'retaliation',canOpen:true}:null}),chainSaveModel:()=>({visible:false}),presentation:()=>({visible:true,canOpen:true,dropdown:{modes:[]}}),compactLayout:()=>({placement:'split'}),skipRecommendation(){},skipDurationMs(){},verifyOpen:async r=>{seen.push(['verify',r]);if(mutate)s={...s,retal:null};return {...r,allowed:true};},navigate:r=>{seen.push(['navigate',r]);return true;},saveSkips(){},saveMode(){},openSettings(){}});
 c.attach({actorId:1,pageToken:'p'},{});assert.equal(rendered.view.targetId,20);assert.equal(rendered.retaliation.targetId,40);assert.equal(seen.length,0);
 const a={kind:'open',source:'next',actorId:1,targetId:40,mode:'retaliation'};
 mutate=true;assert.equal(await c.dispatch(a),false);assert.equal(seen.filter(x=>x[0]==='navigate').length,0);
 s={...s,retal:40};mutate=false;assert.equal(await c.dispatch(a),true);assert.equal(seen.at(-1)[1].mode,'retaliation');assert.equal(await c.dispatch(a),false);assert.equal(seen.filter(x=>x[0]==='navigate').length,1);c.destroy();
});
