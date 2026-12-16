const FS_WAR_BLOOD_TYPES=['O-','O+','A-','A+','B-','B+','AB-','AB+'];
const FS_WAR_MEDICAL_NAMES=['Ipecac Syrup','Morphine','First Aid Kit','Small First Aid Kit','Empty Blood Bag',...FS_WAR_BLOOD_TYPES.map(t=>'Blood Bag : '+t)];
const FS_WAR_DRUG_NAMES=['Xanax','Vicodin'];
const FS_WAR_MEDICAL_IDS={205:'Vicodin',206:'Xanax',66:'Morphine',67:'First Aid Kit',68:'Small First Aid Kit',731:'Empty Blood Bag',732:'Blood Bag : A+',733:'Blood Bag : A-',734:'Blood Bag : B+',735:'Blood Bag : B-',736:'Blood Bag : AB+',737:'Blood Bag : AB-',738:'Blood Bag : O+',739:'Blood Bag : O-',1363:'Ipecac Syrup'};
function fsWarMedName(value){return String(value||'').trim().replace(/\s*:\s*/g,' : ').toLowerCase();}
function fsWarMedicalCounts(rows,names=FS_WAR_MEDICAL_NAMES){
 const totals=Object.fromEntries(names.map(n=>[n,0]));
 for(const row of rows){
  const id=Number(row?.id??row?.item?.id??row?.item_id),key=FS_WAR_MEDICAL_IDS[id]||names.find(n=>fsWarMedName(n)===fsWarMedName(row?.name??row?.item?.name));
  if(!key){if(!Number.isSafeInteger(id)&&!row?.name&&!row?.item?.name)throw Error('Medical inventory identity unavailable');continue;}
  if(!names.includes(key)||row?.loaned)continue;
  const amount=row?.amount??row?.quantity;const n=Number(amount);if(amount==null||amount===''||!Number.isSafeInteger(n)||n<0)throw Error('Medical quantity unavailable');
  totals[key]+=n;
 }
 return totals;
}
async function fsWarMedicalCategory(cat,names){
 const rows=[];
 for(let offset=0,turn=0;turn<10;turn++,offset+=100){
  const body=await fsReadTornUrl('https://api.torn.com/v2/faction/inventory?cat='+cat+'&limit=100&offset='+offset);
  if(!Array.isArray(body?.inventory))throw Error('Medical inventory unavailable');
  rows.push(...body.inventory);
  const total=Number(body?._metadata?.total);if(body.inventory.length<100||Number.isFinite(total)&&rows.length>=total)return fsWarMedicalCounts(rows,names);
 }
 throw Error('Inventory pagination incomplete');
}
async function fsWarMedicalStock(){
 const medical=await fsWarMedicalCategory('medical',FS_WAR_MEDICAL_NAMES);
 const drugs=await fsWarMedicalCategory('drugs',FS_WAR_DRUG_NAMES).catch(()=>({Xanax:null,Vicodin:null}));
 return {...medical,...drugs};
}
// CoreStaxx owns the faction stock snapshot; missing or expired data is unknown.
// Batch only requested background sections; never prefetch private reports.
async function fsReadBackgroundSections(auth,sections){
 const access=fsDashboardReadScope(auth),revision=featureCacheRevision;
 if(!access||!sections.length)return null;
 try{
  const r=await v3('background-feed?sections='+[...new Set(sections)].sort().join(','),'GET',auth);
  const now=Date.now();
  if(access!==fsDashboardReadScope(auth)||revision!==featureCacheRevision||r?.version!==1||!Number.isSafeInteger(r.asOf)||r.asOf>now||now-r.asOf>60000||!r.sections||typeof r.sections!=='object')return null;
  return r.sections;
 }catch{return null;}
}
function fsSharedMedicalStock(overview,now=Date.now()){
 const at=overview?.at,summary=overview?.summary;
 if(!Number.isSafeInteger(at)||at<=0||at>now||now-at>1200000||!summary)return null;
 const evidence=overview.stockEvidence;
 if(evidence!==undefined&&(!evidence||!['fresh','partial'].includes(evidence.state)||evidence.at!==at))return null;
 const rows=[...(Array.isArray(summary.medicalStock)?summary.medicalStock:[]),...(Array.isArray(summary.bloodStock)?summary.bloodStock:[]),...(Array.isArray(summary.supply)?summary.supply:[])];
 const stock=new Map(rows.map(r=>[r.name,r.stock]));
 if(!FS_WAR_MEDICAL_NAMES.every(n=>Number.isSafeInteger(stock.get(n))&&stock.get(n)>=0))return null;
 return Object.fromEntries([...FS_WAR_MEDICAL_NAMES,...FS_WAR_DRUG_NAMES].map(n=>[n,Number.isSafeInteger(stock.get(n))&&stock.get(n)>=0?stock.get(n):null]));
}
function fsWarBloodCompatible(patient,donor){
 if(!FS_WAR_BLOOD_TYPES.includes(patient)||!FS_WAR_BLOOD_TYPES.includes(donor))return false;
 const p=patient.slice(0,-1),d=donor.slice(0,-1);return (d==='O'||p==='AB'||p===d)&&(patient.endsWith('+')||donor.endsWith('-'));
}
let fsWarMedicalViewCache=null;
let fsWarAvailabilityEvidence=null;
function fsWarAvailabilityState(player,warId){const r=fsWarAvailabilityEvidence;if(!r||r.player!==player||r.warId!==warId||Date.now()-r.at>180000)return 'unknown';return r.mine?.choice&&!r.mine?.stale?'ready':'action';}
function canViewWarMedical(member){return !!member?.groups?.some(g=>g==='inner_circle'||g==='leadership')&&member?.permissions?.includes('war')===true;}
const FS_MEDICAL_DEFAULTS={blood:10,morphine:10,firstAid:5,smallKit:5,ipecac:1,empty:0,xanax:4,vicodin:2,trainingDays:2,trainingXanaxDaily:2,stackingDays:2,energyCans:2,refillDays:2,notify:true};
const FS_MEDICAL_TARGET_FIELDS=[['Blood bags','blood'],['Morphine','morphine'],['First Aid Kit','firstAid'],['Small First Aid Kit','smallKit'],['Ipecac Syrup','ipecac'],['Empty Blood Bag','empty'],['Xanax war reserve','xanax'],['Vicodin','vicodin'],['Training Xanax / day','trainingXanaxDaily'],['Minimum training reserve days','trainingDays'],['Pre-war stacking days','stackingDays'],['Energy cans','energyCans'],['Energy refill days','refillDays']];
function fsMedicalBloodFromLogs(logs,allowed){
 const found=new Set();
 for(const row of Object.values(logs||{})){
  if(!allowed.includes(Number(row?.log??row?.type?.id)))continue;
  for(const raw of [row.data?.item,row.data?.item_id,row.data?.blood_bag,row.data?.blood_type]){
   const v=raw&&typeof raw==='object'?raw.id??raw.name:raw;
   const t=FS_WAR_MEDICAL_IDS[Number(v)]?.replace('Blood Bag : ','')??String(v??'').replace(/^Blood Bag\s*:\s*/i,'').trim().toUpperCase();
   if(FS_WAR_BLOOD_TYPES.includes(t))found.add(t);
  }
 }
 return found.size===1?[...found][0]:null;
}
async function fsDetectMedicalBlood(live=()=>true){
 const {body:catalog}=await fsReadPublicReference('bloodlogtypes',()=>fsReadTornUrl('https://api.torn.com/torn/?selections=logtypes'),live);
 const allowed=Object.entries(catalog?.logtypes||{}).filter(([,v])=>/^(?:blood bag (?:fill|filled|withdraw)|(?:fill|filled|withdraw) blood bag|blood (?:withdraw|withdrawal))$/i.test(String(v?.title??v?.name??v).trim())).map(([id])=>Number(id)).filter(Number.isSafeInteger);
 if(!allowed.length||!live())return null;
 const logs=await fsReadTornUrl('https://api.torn.com/user/?selections=log&log='+allowed.join(',')+'&limit=100');
 return fsMedicalBloodFromLogs(logs?.log,allowed);
}
function fsRenderPersonalMedical(host,live){
 const auth=session.token,box=make('section',null,host,'sx-card');
 make('h3','Your Torn medical profile',box);
 make('p','Share only your in-game blood type and Intravenous Therapy completion with authorised faction leadership. This is optional and can be removed here. No real-world medical information is requested.',box,'sx-caption');
 const blood=make('select',null,box),iv=make('select',null,box);blood.setAttribute('aria-label','In-game blood type');iv.setAttribute('aria-label','Intravenous Therapy completion');
 for(const t of ['',...FS_WAR_BLOOD_TYPES]){const o=make('option',t||'Blood type unknown',blood);o.value=t;}
 for(const [v,l] of [['','IV therapy unknown'],['yes','IV therapy completed'],['no','IV therapy not completed']]){const o=make('option',l,iv);o.value=v;}
 const status=make('p','Checking shared profile\u2026',box,'sx-caption');status.setAttribute('role','status');
 const controls=make('div',null,box,'sx-tabs');let busy=false,available=false;
 const save=button('Save and share',controls,()=>void write(true),'sx-primary');
 const remove=button('Remove shared profile',controls,()=>void write(false));
 const detect=button('Detect from Torn',controls,()=>void checkEducation());
 function enabled(){save.disabled=remove.disabled=busy||!available;detect.disabled=busy||!available;}
 function draw(m){blood.value=FS_WAR_BLOOD_TYPES.includes(m?.bloodType)?m.bloodType:'';iv.value=m?.iv===true?'yes':m?.iv===false?'no':'';status.textContent=m?.updatedAt?'Shared with leadership \u00b7 '+fsWarLocalTime(m.updatedAt):'No shared profile yet.';}
 async function checkEducation(){
  if(busy||!live())return;busy=true;enabled();status.textContent='Checking your Torn education (read-only)\u2026';
  try{
   const [mine,catalog,detected]=await Promise.all([fsReadTornUrl('https://api.torn.com/user/?selections=education').catch(()=>null),fsReadPublicReference('education',()=>fsReadTornUrl('https://api.torn.com/torn/?selections=education'),live).then(r=>r.body).catch(()=>null),fsDetectMedicalBlood(live).catch(()=>null)]);
   if(!live())return;const course=Object.entries(catalog?.education||{}).find(([,c])=>String(c?.name||'').trim().toLowerCase()==='intravenous therapy');
   if(course&&Array.isArray(mine?.education_completed))iv.value=mine.education_completed.map(Number).includes(Number(course[0]))?'yes':'no';if(detected&&!blood.value)blood.value=detected;status.textContent=(detected?'Blood withdrawal evidence found. ':'Blood type unverified; confirm manually. ')+(course&&Array.isArray(mine?.education_completed)?'Education checked. ':'Education unavailable. ')+'Review and save to share.';
  }catch{if(live())status.textContent='Education could not be verified. You can confirm it manually.';}
  finally{busy=false;if(live())enabled();}
 }
 async function write(share){
  if(busy||!available||!live())return;busy=true;enabled();try{
   const result=await v3('medical-profile','PUT',auth,share?{share:true,bloodType:blood.value||null,iv:iv.value===''?null:iv.value==='yes'}:{share:false});
   if(live()){draw(result.mine);fsWarMedicalViewCache=null;}
  }catch{if(live())status.textContent='Could not save medical profile. Retry later.';}finally{busy=false;if(live())enabled();}
 }
 enabled();void v3('medical-profile','GET',auth).then(r=>{if(live()){available=true;draw(r.mine);enabled();if(r.mine&&(!blood.value||!iv.value))void checkEducation();}}).catch(()=>{if(live())status.textContent='Shared medical profiles are not available yet. Retry after the faction server updates.';});
}
function fsMedicalPlan(totals,members,perMember=10){
 const demand=Object.fromEntries(FS_WAR_BLOOD_TYPES.map(t=>[t,members.filter(m=>m.bloodType===t&&m.iv===true).length*perMember]));
 const supply=Object.fromEntries(FS_WAR_BLOOD_TYPES.map(t=>[t,totals['Blood Bag : '+t]]));
 const nodes=['s',...FS_WAR_BLOOD_TYPES.map(t=>'d'+t),...FS_WAR_BLOOD_TYPES.map(t=>'p'+t),'z'];
 const cap=new Map(nodes.map(n=>[n,new Map()]));
 const edge=(a,b,c)=>{cap.get(a).set(b,c);cap.get(b).set(a,0);};
 for(const d of [...FS_WAR_BLOOD_TYPES].reverse()){edge('s','d'+d,supply[d]);for(const p of [d,...FS_WAR_BLOOD_TYPES.filter(t=>t!==d)])if(fsWarBloodCompatible(p,d))edge('d'+d,'p'+p,Number.MAX_SAFE_INTEGER);}
 for(const p of FS_WAR_BLOOD_TYPES)edge('p'+p,'z',demand[p]);
 let filled=0;
 for(;;){const seen=new Map([['s',null]]),queue=['s'];for(let i=0;i<queue.length&&!seen.has('z');i++)for(const [v,c] of cap.get(queue[i]))if(c>0&&!seen.has(v)){seen.set(v,queue[i]);queue.push(v);}
  if(!seen.has('z'))break;let amount=Infinity;for(let v='z';v!=='s';v=seen.get(v))amount=Math.min(amount,cap.get(seen.get(v)).get(v));
  for(let v='z';v!=='s';v=seen.get(v)){const u=seen.get(v);cap.get(u).set(v,cap.get(u).get(v)-amount);cap.get(v).set(u,cap.get(v).get(u)+amount);}filled+=amount;
 }
 const coverage=FS_WAR_BLOOD_TYPES.map(t=>({type:t,members:members.filter(m=>m.bloodType===t&&m.iv===true).length,stock:supply[t],target:demand[t],allocated:demand[t]-cap.get('p'+t).get('z'),missing:cap.get('p'+t).get('z'),donors:FS_WAR_BLOOD_TYPES.map(d=>({type:d,quantity:cap.get('p'+t).get('d'+d)||0})).filter(d=>d.quantity>0)}));
 return {filled,required:Object.values(demand).reduce((a,b)=>a+b,0),coverage,shortages:coverage.filter(r=>r.missing>0).map(({type,missing})=>({type,missing}))};
}
// Additive CoreStaxx diagnostics: never infer a provider failure from a lease.
function fsMedicalCollectionView(overview,now=Date.now()){
 const date=v=>Number.isSafeInteger(v)&&v>0&&v<=now?v:null;
 const count=v=>Number.isSafeInteger(v)&&v>=0?v:null;
 const e=overview?.stockEvidence,c=overview?.collection,b=c?.budget;
 const supported=!!e&&typeof e==='object';
 const at=date(supported?e.at:overview?.at);
 const state=!supported?'unsupported':!['fresh','partial','stale','invalid','unavailable'].includes(e.state)?'unavailable':['fresh','partial'].includes(e.state)?at===null||at!==overview.at?'invalid':now-at>1200000?'stale':!fsSharedMedicalStock(overview,now)?'invalid':e.state:e.state;
 const outcomes={'snapshot-recorded':'Snapshot recorded','partial-snapshot':'Partial stock recorded','local-rate-limit':'Local API limit','provider-rate-limit':'Torn rate limit','provider-failure':'Provider response failed','invalid-inventory':'Invalid stock response','faction-mismatch':'Faction verification mismatch','superseded':'Newer snapshot retained','unclassified-failure':'Unclassified collection failure','budget-deferred':'Deferred to protect API budget','partial-rate-limited':'Partial stock; rate limited'};
 const states={'snapshot-recorded':'Snapshot recorded','pending-or-unconfirmed':'Pending or unconfirmed','unconfirmed':'Unconfirmed attempt','not-recorded':'No attempt recorded','invalid':'Invalid attempt evidence','unavailable':'Attempt unavailable'};
 const attemptAt=date(c?.lastAttemptAt);
 const attempt=attemptAt!==null&&Object.hasOwn(outcomes,c?.outcome)?outcomes[c.outcome]:Object.hasOwn(states,c?.attemptState)?states[c.attemptState]:'Unknown';
 const budget=['disabled','unavailable','available','background-limit','cooldown'].includes(b?.state)?b.state:'unavailable';
 const used=count(b?.used),limit=count(b?.backgroundLimit),budgetAt=date(b?.observedAt);
 const retryAt=attemptAt!==null&&Number.isSafeInteger(c?.retryEligibleAt)&&c.retryEligibleAt===attemptAt+300000?c.retryEligibleAt:null;
 const unknown=state==='partial'&&Array.isArray(e?.unknown)?[...new Set(e.unknown.filter(n=>typeof n==='string'&&n.length>0&&n.length<=80))].slice(0,40):[];
 return {state,at,attempt,attemptAt,retryAt,budget,budgetAt,used:budgetAt!==null&&used!==null&&limit>0?used:null,limit:budgetAt!==null&&limit>0?limit:null,unknown};
}
