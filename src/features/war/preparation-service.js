function fsSharedPrepKey(){const w=verified?.war;return session?.token&&verified?.permissions?.includes('war')&&validId(w?.warId)&&validId(w?.opponentId)?session.token+':'+verified.id+':'+w.warId+':'+w.opponentId:'';}
function fsSharedPrepValid(data,w){return data?.warId===w?.warId&&data?.opponentId===w?.opponentId&&Number.isSafeInteger(data.revision)&&data.revision>=0&&['auto','frying','day','reduced','standard'].includes(data.template)&&Number.isSafeInteger(data.energyTarget)&&data.energyTarget>=0&&data.energyTarget<=5000;}
function fsCentralWarTemplate(){const d=fsSharedPrepCurrent(),t=d?.officialTemplate;return t&&typeof t.mode==='string'&&t.mode.trim()&&Array.isArray(t.rules)&&t.rules.every(x=>typeof x==='string')&&Number.isFinite(d.templateObserved)&&Date.now()-d.templateObserved<=600000&&d.templateObserved<=Date.now()?t:null;}
function fsSharedPrepCurrent(){const key=fsSharedPrepKey();return key&&fsSharedWarPrep.key===key&&Date.now()-fsSharedWarPrep.at<=180000?fsSharedWarPrep.data:null;}
async function fsReadSharedPrep(force=false){
 const key=fsSharedPrepKey();if(!key)return null;
 if(fsSharedWarPrep.key!==key)fsSharedWarPrep={key,at:0,data:null,busy:false,error:''};
 const state=fsSharedWarPrep;if(state.busy||!force&&Date.now()-state.at<60000)return fsSharedPrepCurrent();
 state.busy=true;const auth=session.token;
 try{const data=await v3('war-preparation','GET',auth);if(fsSharedPrepKey()!==key||fsSharedWarPrep!==state)return null;if(!fsSharedPrepValid(data,verified.war))throw Error('Invalid shared settings');if(!state.data||data.revision>=state.data.revision)state.data=data;state.at=Date.now();state.error='';return state.data;}
 catch(e){if(fsSharedWarPrep===state){state.data=null;state.at=Date.now();state.error=e?.status===404?'Shared settings Worker not yet available':'Shared settings unavailable';}return null;}
 finally{state.busy=false;}
}
async function fsRefreshOfficialPrep(){
 const key=fsSharedPrepKey(),w=verified?.war,state=fsSharedWarPrep;
 if(!key||!canViewWarReadiness(verified)||!fsSharedPrepCurrent())throw Error('Shared settings unavailable');
 const data=await v3('war-preparation','PUT',session.token,{warId:w.warId,opponentId:w.opponentId,refresh:true});
 if(fsSharedPrepKey()!==key||fsSharedWarPrep!==state||!fsSharedPrepValid(data,w))throw Error('War changed');
 if(!state.data||data.revision>=state.data.revision)state.data=data;
 state.at=Date.now();state.error='';return state.data;
}
async function fsPublishSharedPrep(template,energyTarget,revision){
 const key=fsSharedPrepKey(),w=verified?.war,auth=session.token,state=fsSharedWarPrep;
 if(!key||!canViewWarReadiness(verified)||!fsSharedPrepCurrent()||state.data.revision!==revision)throw Error('Refresh shared settings before publishing');
 const data=await v3('war-preparation','PUT',auth,{warId:w.warId,opponentId:w.opponentId,revision,template,energyTarget});
 if(fsSharedPrepKey()!==key||fsSharedWarPrep!==state||!fsSharedPrepValid(data,w))throw Error('War or account changed');
 state.data=data;state.at=Date.now();state.error='';return data;
}
function fsWarPrepEnergyTarget(raw){
 if(raw==null||String(raw).trim()==='')return 1000;
 const n=Number(raw);return Number.isSafeInteger(n)&&n>=0&&n<=5000?n:1000;
}
function fsWarPrepEquipmentState(kind,equipment,check){
 if(kind==='unknown')return 'unknown';
 if(kind!=='frying')return 'na';
 if(!equipment)return 'unknown';
 if(check==='owned')return equipment.owned===true?'ready':equipment.owned===false?'action':'unknown';
 if(equipment.state==='unverified')return 'unknown';
 if(check==='equipped')return equipment.equipped===true?'ready':equipment.equipped===false?'action':'unknown';
 if(check==='conflicts')return 'na';
 if(check==='temporary')return equipment.temporary.some(x=>x.classification==='damage')?'action':equipment.temporary.some(x=>x.classification==='unknown')?'unknown':'ready';
 return 'unknown';
}
async function fsWarPrepOfficialMatch(warId,opponentId){
 let best=null;
 for(const route of ['wars','rankedwars?limit=5']){
  try{
   const match=fsOfficialMatchedWar(await fsOfficialFactionRead(faction,route),warId,faction,true);
   if(!match||match.opponentId&&match.opponentId!==Number(opponentId))continue;
   if(match.template.rules.length)return match;
   if(!best||match.template.mode&&!best.template.mode)best=match;
  }catch{/* Try the alternate official endpoint. */}
 }
 return best;
}
function fsWarPrepSelectTemplate(official,sessionTemplate){
 if(fsSharedPrepCurrent())return fsCentralWarTemplate()??{mode:null,rules:[],source:'Shared official template unverified'};
 const fallback=fsWarTemplate(sessionTemplate,'session');
 return [official,fallback].find(t=>t?.rules?.length)||[official,fallback].find(t=>t?.mode)||fallback;
}
function fsWarPrepSlot(player,warId){return 'factionstaxx-war-prep-v1:'+player+':'+warId;}
function fsWarPrepManual(player,warId){
 try{const v=JSON.parse(localStorage.getItem(fsWarPrepSlot(player,warId))||'{}');return v&&typeof v==='object'?v:{}}catch{return {}}
}
function fsWarPrepSave(player,warId,value){try{localStorage.setItem(fsWarPrepSlot(player,warId),JSON.stringify(value));return true}catch{return false}}
async function fsFactionPanInventory(){
 const rows=[];
 for(let offset=0,turn=0;turn<10;turn++,offset+=100){
  const body=await fsReadTornUrl('https://api.torn.com/v2/faction/inventory?cat=weapons&limit=100&offset='+offset);if(!Array.isArray(body?.inventory))throw Error('Unverified armoury inventory response');const page=body.inventory;
  rows.push(...page);const total=Number(body?._metadata?.total);if(page.length<100||Number.isFinite(total)&&rows.length>=total)break;
 }
 return fsFactionPanStock(rows);
}
function fsWarTemplateStrategy(kind,energyTarget){
 if(kind==='unknown')return ['War template not verified. Confirm the matched war rules before attacking.','Prepare to '+energyTarget+' E unless leadership overrides it.'];
 if(kind==='frying')return ['Only winning attacks where every damaging hit uses a frying pan score.','Keep primary and secondary weapons for defence if desired. On attacks you initiate, use only the frying pan for damage; non-damaging temporary items are permitted. Defends do not score.','Normal target is halved. Preserve the leadership energy target of '+energyTarget+' E unless Inner Circle changes it.'];
 if(kind==='day')return ['The highest score after 24 hours wins if neither side reaches target.','Prioritise coverage across the full 24-hour window and the strongest observed activity overlap.','Keep '+energyTarget+' E as the preparation target unless leadership overrides it.'];
 if(kind==='reduced')return ['The score requirement is reduced by 50%.','Do not automatically lower energy preparation; opening pace and finish forecasts should use the official target.','Keep '+energyTarget+' E as the preparation target unless leadership overrides it.'];
 return ['Use the normal ranked-war plan and official target.','Verify equipment, cooldown and attendance before start. Leadership manages medical supplies.','Prepare to '+energyTarget+' E unless leadership overrides it.'];
}
let fsWarPrepMonitor={key:'',busy:false,equipmentAt:0,templateAt:0,template:null};
let fsWarPrepEquipmentCache=null;
function fsWarPrepEquipmentSnapshot(player,warId){
 const key=player+':'+warId,storageKey='factionstaxx-war-equipment-v2:'+key;
 if(fsWarPrepEquipmentCache?.key===key)return fsWarPrepEquipmentCache;
 let saved=null;try{saved=JSON.parse(sessionStorage.getItem(storageKey)||'null');}catch{}
 const validAt=at=>Number.isFinite(at)&&at>0&&at<=Date.now()&&Date.now()-at<86400000;
 return fsWarPrepEquipmentCache={key,storageKey,equipmentBody:validAt(saved?.equipmentAt)&&Array.isArray(saved?.equipmentBody?.equipment)?saved.equipmentBody:null,equipmentAt:validAt(saved?.equipmentAt)?saved.equipmentAt:0,inventoryBody:validAt(saved?.inventoryAt)&&Array.isArray(saved?.inventoryBody?.inventory?.items)?saved.inventoryBody:null,inventoryAt:validAt(saved?.inventoryAt)?saved.inventoryAt:0,pending:null,next:0,error:''};
}
function fsWarPrepEquipmentResult(m,now=Date.now()){
 const fresh=!!m.equipmentBody&&now-m.equipmentAt<=900000,invFresh=!!m.inventoryBody&&now-m.inventoryAt<=900000;
 const result=fsWarEquipmentReadiness(fresh?m.equipmentBody:null,invFresh?m.inventoryBody:null);
 return {...result,checkedAt:m.equipmentAt,cached:!!m.error||!fresh,error:m.error,lastKnown:m.equipmentBody?fsWarEquipmentReadiness(m.equipmentBody,m.inventoryBody):null};
}
async function fsReadWarPrepEquipment(player,warId,force=false){
 const m=fsWarPrepEquipmentSnapshot(player,warId),now=Date.now();
 if(m.pending)return m.pending;
 if(now<m.next||!force&&m.equipmentBody&&now-m.equipmentAt<60000)return fsWarPrepEquipmentResult(m);
 if(staxxTornUntil()){m.next=staxxTornUntil();m.error='API cooldown; retaining last verified equipment if available.';return fsWarPrepEquipmentResult(m);}
 m.pending=(async()=>{
  const failure=e=>{m.next=Math.max(m.next,Date.now()+Math.max(30000,Number(e?.retryDelayMs)||0));m.error=Number(e?.apiCode)===16||e?.status===403?'Equipment API access unavailable.':e?.retryable||e?.status===429?'API budget or cooldown; retry automatically.':'Equipment refresh unavailable; retry automatically.';};
  try{
   const body=await tornRead('equipment');
   if(!Array.isArray(body?.equipment))throw Error('Unverified equipment response');
   m.equipmentBody={equipment:body.equipment.map(x=>({id:Number(x?.id??x?.item?.id),slot:Number(x?.slot),name:String(x?.name??x?.item?.name??'')}))};m.equipmentAt=Date.now();m.error='';m.next=m.equipmentAt+15000;
  }catch(e){failure(e);}
  if(!fsWarEquipmentReadiness(m.equipmentBody,null).equipped&&(!m.inventoryBody||Date.now()-m.inventoryAt>=900000)&&!staxxTornUntil()&&!m.error){
   try{
    const body=await tornRead('inventory?cat=Melee&limit=250');if(!Array.isArray(body?.inventory?.items))throw Error('Unverified inventory response');
    m.inventoryBody={inventory:{items:body.inventory.items.filter(x=>Number(x?.id??x?.item?.id)===FS_FRYING_PAN_ID).map(x=>({id:FS_FRYING_PAN_ID,amount:Number(x?.amount)||0}))}};m.inventoryAt=Date.now();
   }catch(e){failure(e);}
  }
  try{sessionStorage.setItem(m.storageKey,JSON.stringify({equipmentBody:m.equipmentBody,equipmentAt:m.equipmentAt,inventoryBody:m.inventoryBody,inventoryAt:m.inventoryAt}));}catch{}
  return fsWarPrepEquipmentResult(m);
 })();
 try{return await m.pending;}finally{m.pending=null;}
}
async function fsPollWarPrepMonitor(){
 const war=verified?.war,key=warWorkspaceActive()&&verified?.permissions?.includes('war')&&validApiKey(PDA_KEY)?verified.id+':'+war.warId:'';
 if(!key||document.hidden){if(!key)fsWarPrepBarState=null;return;}
 if(fsWarPrepMonitor.key!==key)fsWarPrepMonitor={key,busy:false,equipmentAt:0,templateAt:0,template:null};
 const now=Date.now(),m=fsWarPrepMonitor;if(m.busy||now-m.equipmentAt<60000)return;m.busy=true;m.equipmentAt=now;
 try{
  const equipment=await fsReadWarPrepEquipment(verified.id,war.warId);
  if(fsWarPrepMonitor!==m||m.key!==key)return;
  if(!fsSharedPrepCurrent()&&now-m.templateAt>=300000&&!staxxTornUntil()){m.templateAt=now;try{m.template=(await fsWarPrepOfficialMatch(war.warId,war.opponentId))?.template??m.template;}catch{}}
  if(fsWarPrepMonitor!==m||m.key!==key)return;
  const override=fsSharedPrepCurrent()?.template??'auto';
  const effective=fsWarTemplateEffective(fsWarPrepSelectTemplate(m.template,war.template),override),frying=fsWarTemplateKind(effective)==='frying';
  fsWarPrepBarState={warId:war.warId,frying,state:equipment.state,message:equipment.message+(equipment.cached?' (last verified equipment)':'')};
  if(!barHost.hidden&&frying)paintWarBar(warMode(war),Date.now());
 }finally{m.busy=false;}
}
