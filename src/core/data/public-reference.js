// Fixed public reference kinds only. Personal evidence still comes from Torn.
function fsReferenceData(kind,response,now=Date.now()){
 const at=response?.observedAt,d=response?.data;
 if(response?.version!==1||response.kind!==kind||response.status!=='fresh'||!Number.isSafeInteger(at)||at<=0||at>now||now-at>=86400000||!d||typeof d!=='object')return null;
 const name=v=>typeof v==='string'&&v.trim().length>0&&v.length<=200;
 const id=v=>Number.isSafeInteger(v)&&v>0;
 const entries=(v,max)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length>0&&Object.keys(v).length<=max?Object.entries(v):null;
 let valid=false;
 if(kind==='gyms'){
  const rows=d.gyms;
  valid=Array.isArray(rows)&&rows.length>0&&rows.length<=200&&rows.every(g=>id(g?.id)&&name(g.name)&&id(g.energy_cost))&&new Set(rows.map(g=>g.id)).size===rows.length;
 }else if(kind==='education'){
  const rows=entries(d.education,1000);
  valid=!!rows&&rows.every(([k,v])=>/^\d+$/.test(k)&&id(Number(k))&&name(v?.name));
 }else if(kind==='bloodlogtypes'){
  const rows=entries(d.logtypes,100);
  valid=!!rows&&rows.every(([k,v])=>/^\d+$/.test(k)&&id(Number(k))&&name(v?.title)&&/^(?:blood bag (?:fill|filled|withdraw)|(?:fill|filled|withdraw) blood bag|blood (?:withdraw|withdrawal))$/i.test(v.title.trim()));
 }else if(kind==='rankedwartemplates'){
  const r=d.rankedwartemplates;
  valid=Array.isArray(r?.modes)&&Array.isArray(r.rules)&&r.modes.length>0&&r.modes.length+r.rules.length<=200&&[...r.modes,...r.rules].every(x=>name(x?.name)&&typeof x.description==='string'&&x.description.length<=4000);
 }
 return valid?{body:d,observedAt:at}:null;
}
async function fsReadPublicReference(kind,fallback,live=()=>true,read=v3){
 if(!['gyms','education','bloodlogtypes','rankedwartemplates'].includes(kind))throw Error('Unsupported public reference');
 const auth=session?.token,permission=kind==='rankedwartemplates'?'war':'personal';
 const medical=kind==='education'||kind==='bloodlogtypes';
 const sharedAllowed=()=>verified?.permissions?.includes(permission);
 const current=()=>live()&&!!auth&&session?.token===auth&&session.expires>Date.now()&&(sharedAllowed()||medical&&verified?.permissions?.includes('war'));
 if(!current())throw Error('Reference access changed');
 // The existing server grants these two public catalogues to personal
 // access. War-only medical profiles retain their original direct lookup.
 if(sharedAllowed())try{
  const result=await read('reference-data?kind='+kind,'GET',auth);
  if(!current()||!sharedAllowed())throw Error('Reference access changed');
  const valid=fsReferenceData(kind,result);
  if(valid)return valid;
 }catch(e){if(!current()||[401,403].includes(e?.status))throw e;}
 if(!current())throw Error('Reference access changed');
 const observedAt=Date.now(),body=await fallback();
 if(!current())throw Error('Reference access changed');
 return {body,observedAt};
}
