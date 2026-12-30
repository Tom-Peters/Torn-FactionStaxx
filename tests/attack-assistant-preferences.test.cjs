'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createAttackPreferencePolicy}=require('../development/attack-assistant/preferences.cjs');
const {mountAttackSettings}=require('../development/attack-assistant/settings-renderer.cjs');
function fixtures(policyFactory,mount,check){
 const p=policyFactory(),base={actorId:1,version:1,revision:2,values:{}};
 const cases=[
 ['outside defaults',()=>{const t=p.runtime({}).outsideTargets;return t.chainInactiveDays===21&&t.mugActiveDays===7&&t.minLevel===1&&t.blacklist===''&&t.preferWins}],
 ['outside preferences editable',()=>p.prepare(base,base,{'outsideTargets.chainInactiveDays':35,'outsideTargets.mugActiveDays':3,'outsideTargets.minLevel':15,'outsideTargets.blacklist':'12, 34','outsideTargets.preferWins':false,'modes.mug.maxFF':2},1).status==='READY'],
 ['invalid outside values rejected',()=>[['outsideTargets.chainInactiveDays',13],['outsideTargets.mugActiveDays',14],['outsideTargets.minLevel',101],['outsideTargets.blacklist','1, 1'],['outsideTargets.blacklist','0'],['outsideTargets.blacklist','1,'],['outsideTargets.preferWins',1]].every(([k,v])=>{try{p.resolve({[k]:v});return false}catch{return true}})],
 ['default disabled',()=>!p.runtime({}).enabled],
 ['FF1 exact default',()=>p.runtime({}).chainSave.minFF===1&&p.runtime({}).chainSave.maxFF===1],
 ['threshold defaults',()=>p.runtime({}).chainSave.redSeconds===30&&p.runtime({}).chainSave.amberSeconds===60],
 ['separate mode values',()=>p.runtime({'modes.war.minFF':2}).modes.chain.minFF===1],
 ['reject invalid FF pair',()=>{try{p.resolve({'chainSave.minFF':2});return false}catch{return true}}],
 ['reject invalid threshold pair',()=>{try{p.resolve({'chainSave.redSeconds':90});return false}catch{return true}}],
 ['reject unknown leadership edit',()=>{try{p.prepare(base,base,{'leadership.mode':'always'},1);return false}catch{return true}}],
 ['reject wrong actor record',()=>{try{p.record(base,2);return false}catch{return true}}],
 ['reject revision regression',()=>{try{p.prepare(base,{...base,revision:1},{enabled:true},1);return false}catch{return true}}],
 ['write only intended fields',()=>{let a=p.prepare(base,base,{enabled:true},1);return a.write.expectedRevision===2&&Object.keys(a.write.patch).join()==='enabled'}],
 ['no-op does not write defaults',()=>p.prepare(base,base,{enabled:false},1).status==='UNCHANGED'],
 ['nonoverlap rebase',()=>p.prepare(base,{...base,revision:3,values:{skipMinutes:30}},{enabled:true},1).write.expectedRevision===3],
 ['same field conflict',()=>p.prepare(base,{...base,revision:3,values:{skipMinutes:30}},{skipMinutes:60},1).status==='CONFLICT'],
 ['same value converged',()=>p.prepare(base,{...base,revision:3,values:{enabled:true}},{enabled:true},1).status==='UNCHANGED'],
 ['combined edits validated',()=>{let a=p.prepare(base,base,{'chainSave.minFF':2,'chainSave.maxFF':2},1);return a.status==='READY'}],
 ['merged pair validated',()=>{try{p.prepare({...base,values:{'chainSave.maxFF':3}}, {...base,revision:3,values:{'chainSave.maxFF':1}}, {'chainSave.minFF':2},1);return false}catch{return true}}],
 ['no unknown values surfaced',()=>!Object.hasOwn(p.record({...base,values:{secret:'x'}},1).values,'secret')],
 ['strict numeric values',()=>{try{p.prepare(base,base,{skipMinutes:'15'},1);return false}catch{return true}}],
 ['invalid mode rejected',()=>{try{p.prepare(base,base,{preferredMode:'invalid'},1);return false}catch{return true}}],
 ['default mode and opt-in haptic',()=>p.runtime({}).preferredMode==='chain'&&!p.runtime({}).vibrateRetaliation]
 ];
 for(const [n,f] of cases)check(n,f);
 class N{constructor(tag){this.tag=tag;this.children=[];this.events={};this.value='';this.checked=false;this.hidden=false;}append(n){this.children.push(n);n.parent=this;}setAttribute(){}addEventListener(k,f){this.events[k]=f;}removeEventListener(k){delete this.events[k];}remove(){this.parent.children=this.parent.children.filter(x=>x!==this);}}
 const document={createElement:t=>new N(t)},host=new N('host'),sent=[],ui=mount({document,host,policy:p,onSave:x=>sent.push(x)});
 const all=n=>[n,...n.children.flatMap(all)],nodes=all(ui.root),form=nodes.find(n=>n.tag==='form'),inputs=nodes.filter(n=>n.tag==='input'||n.tag==='select'),submit=()=>form.events.submit?.({isTrusted:true,preventDefault(){}});
 check('settings hidden before verified account',()=>ui.root.hidden);
 ui.render({permitted:true,actorId:1,record:base});
 check('verified settings shown',()=>!ui.root.hidden&&inputs.length===p.fields().length);
 check('no change no save',()=>{submit();return sent.length===0});
 check('explicit edit sends only changed field',()=>{inputs[0].checked=true;submit();return sent.length===1&&sent[0].edits.enabled===true&&Object.keys(sent[0].edits).length===1});
 check('busy blocks submission',()=>{ui.render({permitted:true,actorId:1,record:base,busy:true});submit();return sent.length===1&&inputs[0].disabled});
 check('account switch resets draft',()=>{ui.render({permitted:true,actorId:2,record:{...base,actorId:2}});return inputs[0].checked===false});
 check('high minimum enables hard matches without overwriting the switch or default maximum',()=>{
  const field=k=>inputs[p.fields().findIndex(f=>f.key==='modes.war.'+k)];
  const low=field('minFF'),high=field('maxFF'),hard=field('allowHard');
  if(high.value!=='2')return false;
  low.value='2';low.events.input();submit();
  if(!hard.checked||!hard.disabled||high.value!=='3'||Object.keys(sent.at(-1).edits).join()!=='modes.war.minFF')return false;
  high.value='2';high.events.input();submit();
  if(sent.at(-1).edits['modes.war.maxFF']!==2)return false;
  low.value='1';low.events.input();return !hard.checked&&!hard.disabled&&high.value==='2';
 });
 check('mismatched record hides',()=>{ui.render({permitted:true,actorId:2,record:base});return ui.root.hidden});
 check('destroy removes form and listener',()=>{ui.destroy();return host.children.length===0&&!form.events.submit});
}
// The fixture changes the same DOM between checks. Capture each result at
// registration rather than deferring observations until node:test runs them.
fixtures(createAttackPreferencePolicy,mountAttackSettings,(name,fn)=>{
 let result,failure;
 try{result=fn();}catch(error){failure=error;}
 test(name,()=>{if(failure)throw failure;assert.equal(result,true);});
});
