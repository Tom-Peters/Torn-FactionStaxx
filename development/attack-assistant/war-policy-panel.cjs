'use strict';
// Unregistered leadership/member war policy session and view.
function createWarPolicySession({readScope,request,onChange=()=>{}}={}){
 if(typeof readScope!=='function'||typeof request!=='function')throw TypeError('War policy services required');
 let owner=null,record=null,watermark=null,observedAt=null,pending=null,status='IDLE',disposed=false;
 const retire=()=>{owner=null;record=null;watermark=null;observedAt=null;pending=null;status='UNAVAILABLE';};
 const id=v=>Number.isSafeInteger(v)&&v>0;
 function capture(){
  const s=readScope();
  if(disposed||s?.available!==true||s.permitted!==true||s.consent!==true||!id(s.actorId)||!id(s.factionId)||!id(s.warId)||s.activeWar!==true||typeof s.auth!=='string'||!s.auth||typeof s.epoch!=='string'||!s.epoch||!Number.isFinite(s.now)||!Number.isFinite(s.warAt)||s.warAt<=0||!Number.isFinite(s.maxAge)||s.maxAge<=0||s.warAt>s.now||s.now-s.warAt>s.maxAge)return null;
  const canEdit=!!s.groups?.some(g=>g==='inner_circle'||g==='leadership')&&['war','orders','stats_all','activity_all','reports','review'].every(p=>s.permissions?.includes(p));
  if(!s.permissions?.includes('war'))return null;
  return {actorId:s.actorId,factionId:s.factionId,warId:s.warId,auth:s.auth,epoch:s.epoch,now:s.now,maxAge:s.maxAge,warAt:s.warAt,canEdit};
 }
 const same=(a,b)=>!!a&&!!b&&a.actorId===b.actorId&&a.factionId===b.factionId&&a.warId===b.warId&&a.auth===b.auth&&a.epoch===b.epoch&&a.canEdit===b.canEdit;
 function reconcile(){
  const s=capture();
  if(!same(owner,s)){owner=s;record=null;watermark=null;observedAt=null;pending=null;status=s?'IDLE':'UNAVAILABLE';}
  return s;
 }
 function cleanPolicy(p){
  if(!p||typeof p!=='object'||Array.isArray(p)||!['never','always','below'].includes(p.mode))throw Error('Invalid policy');
  if(p.mode==='below'){if(Object.keys(p).length!==2||!Number.isSafeInteger(p.maxSeconds)||p.maxSeconds<1||p.maxSeconds>300)throw Error('Invalid threshold');return {mode:p.mode,maxSeconds:p.maxSeconds};}
  if(Object.keys(p).length!==1)throw Error('Invalid policy fields');
  return {mode:p.mode};
 }
 function decode(r,s){
  if(r?.warId!==s.warId||!Number.isSafeInteger(r.revision)||r.revision<0||typeof r.canEdit!=='boolean'||(r.revision===0)!==(r.policy===null))throw Error('Invalid policy record');
  return {warId:r.warId,revision:r.revision,policy:r.policy===null?null:cleanPolicy(r.policy),canEdit:r.canEdit===true&&s.canEdit};
 }
 function snapshot(){
  const s=reconcile();
  const fresh=!!s&&!!record&&Number.isFinite(observedAt)&&observedAt<=s.now&&s.now-observedAt<=s.maxAge;
  return {permitted:!!s,warId:s?.warId??null,record:fresh?{...record,policy:record.policy&&{...record.policy}}:null,busy:!!pending,status:record&&!fresh?'STALE':status,canEdit:fresh&&record.canEdit===true,projection:fresh&&!pending&&record.policy&&['READY','SAVED','CONFLICT','UNCHANGED'].includes(status)?{verified:true,warId:s.warId,at:Math.min(observedAt,s.warAt),...record.policy}:null};
 }
 const notify=()=>{try{onChange(snapshot());}catch{}};
 const live=(s,op)=>pending===op&&same(s,reconcile());
 async function run(kind,edit){
  const s=reconcile(),view=snapshot();
  if(!s||pending||kind==='save'&&!view.canEdit)return snapshot();
  let desired;
  if(kind==='save'){
   try{if(edit?.warId!==s.warId||edit.expectedRevision!==record.revision)throw Error();desired=cleanPolicy(edit.policy);}
   catch{status='INVALID';notify();return snapshot();}
  }
  const op={},base=record;pending=op;status=kind==='load'?'LOADING':'SAVING';notify();
  try{
   // The eventual shared scheduler must call this fence at actual dispatch.
   // It also guards response acceptance; queued callers must not bypass it.
   const fence=()=>live(s,op);
   const get=async()=>{const at=capture()?.now;if(!fence())return null;const r=await request('attack-war-policy','GET',s.auth,null,fence);if(!fence())return null;const current=capture();if(!current||!Number.isFinite(at)||at>current.now||current.now-at>current.maxAge)throw Error('Stale policy response');const next=decode(r,s);if(watermark&&(next.revision<watermark.revision||next.revision===watermark.revision&&JSON.stringify(next.policy)!==JSON.stringify(watermark.policy)))throw Error('Conflicting policy revision');return {record:next,at};};
   const latest=await get();if(!latest||!live(s,op))return snapshot();
   record=latest.record;watermark=record;observedAt=latest.at;
   if(kind==='load'){status='READY';return snapshot();}
   if(!record.canEdit){status='ACCESS_REQUIRED';return snapshot();}
   if(record.revision!==base.revision){status='CONFLICT';return snapshot();}
   if(JSON.stringify(record.policy)===JSON.stringify(desired)){status='UNCHANGED';return snapshot();}
   const at=capture()?.now;if(!live(s,op))return snapshot();
   try{
    const expectedRevision=record.revision;
    if(expectedRevision>=Number.MAX_SAFE_INTEGER)throw Error('Policy revision exhausted');
    const saved=await request('attack-war-policy','PUT',s.auth,{warId:s.warId,expectedRevision,policy:desired},fence);
    if(!live(s,op))return snapshot();
    const verified=decode(saved,s);
    const current=capture();
    if(!current||!Number.isFinite(at)||at>current.now||current.now-at>current.maxAge||!verified.canEdit||verified.revision!==expectedRevision+1||JSON.stringify(verified.policy)!==JSON.stringify(desired))throw Error('Unverified policy save');
    record=verified;watermark=record;observedAt=at;status='SAVED';
   }catch(e){
    if(!live(s,op))return snapshot();
    if(e?.status!==409)throw e;
    const latest=await get();if(!latest||!live(s,op))return snapshot();
    record=latest.record;watermark=record;observedAt=latest.at;status='CONFLICT';
   }
  }catch(e){if(live(s,op)){record=null;observedAt=null;status=[401,403].includes(e?.status)?'ACCESS_REQUIRED':[404,503].includes(e?.status)?'UNAVAILABLE':'FAILED';}}
  finally{if(pending===op){pending=null;notify();}}
  return snapshot();
 }
 return {snapshot,load:()=>run('load'),save:e=>run('save',e),transition(){retire();},dispose(){disposed=true;retire();}};
}
function mountWarPolicyPanel({document,host,session}={}){
 if(!document?.createElement||!host?.append||typeof session?.snapshot!=='function')throw TypeError('Policy view services required');
 const add=(p,tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;p.append(n);return n;};
 const root=add(host,'section');root.className='sx-card fs-aa-war-policy';
 add(root,'h3','Chain Save policy');
 add(root,'p','Controls outside-ranked-war hits for this war. Current attack orders and target eligibility still apply.');
 const status=add(root,'p');status.setAttribute('role','status');
 const effective=add(root,'p');
 const reload=add(root,'button','Load / refresh policy');reload.type='button';reload.setAttribute('data-fs-ui','button');
 const form=add(root,'form'),modeWrap=add(form,'label','Policy'),mode=add(modeWrap,'select');
 modeWrap.className='fs-aa-field';mode.setAttribute('data-fs-ui','field');
 for(const [v,t] of [['','Choose policy'],['never','Never permit'],['always','Permit during war'],['below','Threshold (unavailable)']]){const o=add(mode,'option',t);o.value=v;}
 const threshold=add(form,'label','Remaining chain time (seconds)'),seconds=add(threshold,'input');seconds.type='number';seconds.min='1';seconds.max='300';seconds.step='1';threshold.className='fs-aa-field';seconds.setAttribute('data-fs-ui','field');
 const warning=add(form,'p','Threshold saving is unavailable. A saved limit cannot authorise an outside hit until the countdown can be verified.');
 warning.setAttribute('role','status');
 const confirmWrap=add(form,'label'),confirm=add(confirmWrap,'input');confirm.type='checkbox';confirmWrap.className='fs-aa-toggle';add(confirmWrap,'span',' Confirm change for this ranked war');
 const save=add(form,'button','Save policy');save.type='submit';save.setAttribute('data-fs-ui','button');save.setAttribute('data-fs-tone','primary');
 let key=null,disposed=false,busy=false;
 const messages={IDLE:'Load current policy.',LOADING:'Loading policy…',SAVING:'Saving policy…',READY:'Policy loaded.',SAVED:'Policy saved.',CONFLICT:'Policy changed elsewhere. Review latest policy.',UNCHANGED:'No changes.',INVALID:'Check the selected policy.',STALE:'Policy expired. Refresh before editing.',ACCESS_REQUIRED:'Permission required.',UNAVAILABLE:'Policy unavailable.',FAILED:'Could not verify policy.'};
 function update(){
  threshold.hidden=mode.value!=='below';warning.hidden=threshold.hidden;seconds.required=!threshold.hidden;
  save.disabled=busy||!confirm.checked||!['always','never','below'].includes(mode.value)||mode.value==='below'&&(!Number.isInteger(Number(seconds.value))||Number(seconds.value)<1||Number(seconds.value)>300);
 }
 function render(){
  if(disposed)return;
  const s=session.snapshot(),r=s.record;
  root.hidden=!s.permitted;status.textContent=messages[s.status]||messages.FAILED;busy=s.busy;
  reload.disabled=busy||!s.permitted;
  effective.textContent=!r||!r.policy?'No verified policy — Chain Save not authorised.':r.policy.mode==='never'?'Outside hits disabled.':r.policy.mode==='always'?'Outside hits permitted, subject to orders.':'Saved limit '+r.policy.maxSeconds+' s. Save Chain unavailable: countdown cannot be verified.';
  const nextKey=r?s.warId+':'+r.revision+':'+r.canEdit:null;
  if(key!==nextKey){key=nextKey;mode.value=r?.policy?.mode||'';seconds.value=String(r?.policy?.maxSeconds??60);confirm.checked=false;}
  if(busy||!s.canEdit)confirm.checked=false;
  form.hidden=!s.canEdit;mode.disabled=seconds.disabled=confirm.disabled=busy||!s.canEdit;update();if(!s.canEdit)save.disabled=true;
 }
 async function perform(fn){if(disposed||busy)return;busy=true;try{const task=fn();render();await task;}catch{}finally{if(!disposed){busy=false;render();}}}
 const change=()=>{confirm.checked=false;update();};
 const load=e=>{if(e?.isTrusted===true&&!reload.disabled)void perform(()=>session.load());};
 const submit=e=>{e.preventDefault();const s=session.snapshot();if(e.isTrusted!==true||disposed||save.disabled||!s.canEdit||!s.record||!confirm.checked)return;const policy=mode.value==='below'?{mode:'below',maxSeconds:Number(seconds.value)}:{mode:mode.value};confirm.checked=false;void perform(()=>session.save({warId:s.warId,expectedRevision:s.record.revision,policy}));};
 reload.addEventListener('click',load);form.addEventListener('submit',submit);mode.addEventListener('change',change);seconds.addEventListener('input',change);confirm.addEventListener('change',update);
 render();
 return {root,refresh:render,destroy(){if(disposed)return;disposed=true;reload.removeEventListener('click',load);form.removeEventListener('submit',submit);mode.removeEventListener('change',change);seconds.removeEventListener('input',change);confirm.removeEventListener('change',update);root.remove();}};
}
module.exports={createWarPolicySession,mountWarPolicyPanel};
