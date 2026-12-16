const FS_FRYING_PAN_ID=439;
const FS_WAR_TEMPLATE_OVERRIDES={
 standard:{mode:'Tug of War',rules:[]},
 frying:{mode:'Tug of War',rules:['Frying Pans']},
 day:{mode:'Tug of War',rules:['Day War']},
 reduced:{mode:'Tug of War',rules:['50% Reduced score requirement']}
};
function fsWarTemplate(raw,source='official'){
 const label=x=>typeof x==='string'?x.trim():typeof x?.name==='string'?x.name.trim():typeof x?.title==='string'?x.title.trim():'';
 const mode=label(raw?.mode)||null;
 const list=Array.isArray(raw?.rules)?raw.rules:typeof raw?.rules==='string'?[raw.rules]:raw?.rules&&typeof raw.rules==='object'?Object.values(raw.rules):[];
 const rules=[...new Set(list.map(label).filter(Boolean))];
 return {mode,rules,source};
}
function fsOfficialMatchedWar(body,warId,ownId=faction,exact=false){
 const candidates=[];
 for(const root of [body?.wars?.ranked,body?.rankedwars,body?.warfareranked,body?.rankedwar,body?.ranked]){
  if(!root||typeof root!=='object')continue;
  if(!Array.isArray(root)&&(root.id!=null||root.war_id!=null||root.war||root.start!=null||root.template))candidates.push(root);
  else candidates.push(...fsOfficialRows(root));
 }
 const normalise=row=>{
  const detail=row?.war??row,id=Number(row?.war_id??row?.id??detail?.war_id??detail?.id),end=detail?.end;
  const factions=fsOfficialRows(row?.factions??detail?.factions),opponent=factions.find(x=>Number(x?.id??x?.faction_id)!==ownId);
  const template=fsWarTemplate(detail?.template??row?.template??detail?.war_template??row?.war_template??{mode:detail?.mode??row?.mode,rules:detail?.rules??row?.rules});
  return {id:Number.isSafeInteger(id)&&id>0?id:null,start:Number(detail?.start)||null,end:end===null?null:Number(end)||null,target:Number(detail?.target)||null,template,opponentId:Number(opponent?.id??opponent?.faction_id)||null,opponentName:String(opponent?.name||'')};
 };
 const wars=candidates.map(normalise).filter(x=>x.id),matches=wars.filter(x=>x.id===Number(warId));
 return matches.find(x=>x.template.rules.length)||matches[0]||(!exact?wars.find(x=>x.end===null):null)||null;
}
function fsWarTemplateKind(template){
 const text=[template?.mode,...(template?.rules||[])].filter(Boolean).join(' ').toLowerCase();
 if(/frying\s*pans?/.test(text))return 'frying';
 if(/day\s*war/.test(text))return 'day';
 if(/50%|reduced\s+score/.test(text))return 'reduced';
 if(template?.mode||template?.rules?.length)return 'standard';
 return 'unknown';
}
function fsWarTemplateEffective(template,override){
 return override&&override!=='auto'&&FS_WAR_TEMPLATE_OVERRIDES[override]?{...FS_WAR_TEMPLATE_OVERRIDES[override],source:'Inner Circle override'}:template;
}
function fsWarTemplateName(template){
 const kind=fsWarTemplateKind(template);
 return ({frying:'Frying Pans',day:'Day War',reduced:'50% Reduced score',standard:template?.mode||'Standard ranked war',unknown:'Template unverified'})[kind];
}
const FS_WAR_TEMP_SAFE=['Bolas','Concussion Grenade','Flash Grenade','Pepper Spray','Smoke Grenade','Stygian Darkness','Tear Gas','Epinephrine','Melatonin','Serotonin','Tyrosine','Glitter Bomb','Party Popper'];
const FS_WAR_TEMP_DAMAGE=['Book','Brick','Claymore Mine','Fireworks','Grenade','HEG','Molotov Cocktail','Nail Bomb','Ninja Star','Snowball','Stick Grenade','Throwing Knife','Trout','Wrench'];
function fsWarTempClass(name){
 const key=String(name||'').trim().toLowerCase();
 return FS_WAR_TEMP_SAFE.some(x=>x.toLowerCase()===key)?'safe':FS_WAR_TEMP_DAMAGE.some(x=>x.toLowerCase()===key)?'damage':'unknown';
}
function fsWarEquipmentReadiness(equipmentBody,inventoryBody){
 const equipment=Array.isArray(equipmentBody?.equipment)?equipmentBody.equipment:null;
 const items=Array.isArray(inventoryBody?.inventory?.items)?inventoryBody.inventory.items:null;
 const id=x=>Number(x?.id??x?.item?.id),slot=x=>Number(x?.slot),name=x=>String((x?.name??x?.item?.name)||'Item #'+id(x));
 if(!equipment)return {state:'unverified',equipped:null,owned:items?items.some(x=>id(x)===FS_FRYING_PAN_ID&&Number(x?.amount)>0):null,conflicts:[],temporary:[],message:'Equipment could not be verified.'};
 const equipped=equipment.some(x=>id(x)===FS_FRYING_PAN_ID&&slot(x)===3);
 const owned=equipped?true:items?items.some(x=>id(x)===FS_FRYING_PAN_ID&&Number(x?.amount)>0):null;
 const conflicts=equipment.filter(x=>[1,2].includes(slot(x))).map(x=>({id:id(x),name:name(x),slot:slot(x)}));
 const temporary=equipment.filter(x=>slot(x)===5).map(x=>({id:id(x),name:name(x),slot:5,classification:fsWarTempClass(name(x))}));
 const unsafe=temporary.some(x=>x.classification==='damage'),unknown=temporary.some(x=>x.classification==='unknown');
 const state=!equipped||unsafe?'action':unknown?'verify':'ready';
 const message=!equipped?'Equip a frying pan in the melee slot.':unsafe?'Do not use damaging temporary items in scoring attacks.':unknown?'Temporary item damage is unverified.':'Frying-pan equipment verified. Other weapons may remain equipped for defence.';
 return {state,equipped,owned,conflicts,temporary,message};
}
function fsWarLocalTime(at){
 if(!Number.isFinite(at)||at<=0)return 'Start time unavailable';
 return new Intl.DateTimeFormat(undefined,{weekday:'long',year:'numeric',month:'long',day:'numeric',hour:'2-digit',minute:'2-digit',timeZoneName:'short'}).format(new Date(at));
}
function fsFactionPanStock(body){
 const rows=Array.isArray(body)?body:Array.isArray(body?.inventory)?body.inventory:[];
 const pans=rows.filter(x=>Number(x?.id)===FS_FRYING_PAN_ID),loaned=pans.filter(x=>x?.loaned&&Number(x.loaned.id)>0),available=pans.filter(x=>!x?.loaned).reduce((sum,x)=>sum+Math.max(1,Number(x?.amount)||0),0);
 return {available,loaned:loaned.length,total:available+loaned.length,loans:loaned.map(x=>({id:Number(x.loaned.id),name:String(x.loaned.name||'#'+x.loaned.id)}))};
}
function fsSharedPanStock(preparation,now=Date.now()){
 const p=preparation?.panStock;
 if(!p||!Number.isSafeInteger(p.at)||p.at<=0||p.at>now||now-p.at>1200000||![p.available,p.loaned,p.total].every(n=>Number.isSafeInteger(n)&&n>=0)||p.total!==p.available+p.loaned||!Array.isArray(p.loans)||p.loans.length!==p.loaned)return null;
 return p;
}
function fsFryingAttackCompliance(attack,body){
 const attacker=Number(attack?.attacker?.id??attack?.attacker_id),entries=Array.isArray(body?.attacklog?.log)?body.attacklog.log:[];
 const hits=entries.filter(x=>Number(x?.attacker?.id)===attacker&&['hit','critical hit'].includes(String(x?.action||'')));
 if(!validId(attacker)||!hits.length)return {state:'unverified',hits:0,wrong:[],message:'No damaging-hit evidence returned.'};
 const wrong=hits.filter(x=>Number(x?.attacker?.item?.id)!==FS_FRYING_PAN_ID).map(x=>String(x?.attacker?.item?.name||'Unarmed or unknown damaging hit'));
 return wrong.length?{state:'noncompliant',hits:hits.length,wrong,message:wrong.length+' damaging hit(s) did not use a frying pan.'}:{state:'compliant',hits:hits.length,wrong:[],message:'All recorded damaging hits used a frying pan.'};
}
