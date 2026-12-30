'use strict';
// Typed, disconnected preference policy.
function createAttackPreferencePolicy({memberDefaults=false}={}){
 const modes=['war','chain','mug','overseas','retaliation','manual'];
 const fields=new Map();
 const boolean=(key,label,value)=>fields.set(key,{key,label,type:'boolean',value});
 const number=(key,label,value,min,max,step=1)=>fields.set(key,{key,label,type:'number',value,min,max,step});
 boolean('enabled','Enable Attack Assistant',false);
 boolean('showTopBar','Show in FS top bar',true);
 boolean('vibrateRetaliation','Vibrate for new retaliation',false);
 number('skipMinutes','Skipped opponent cooldown (minutes)',15,1,1440);
 boolean('chainSave.enabled','Show Chain Save during ranked war',true);
 number('chainSave.minFF','Chain Save minimum FF',1,1,3,.01);
 number('chainSave.maxFF','Chain Save maximum FF',1,1,3,.01);
 number('chainSave.amberSeconds','Amber warning (seconds)',60,1,300);
 number('chainSave.redSeconds','Red warning (seconds)',30,1,300);
 number('chainSave.queueSize','Chain Save queue size',5,1,5);
 fields.set('preferredMode',{key:'preferredMode',label:'Preferred attack mode',type:'select',value:'chain',options:modes});
 for(const m of modes){
  number('modes.'+m+'.minFF','Minimum FF',1,1,3,.01);
  number('modes.'+m+'.maxFF','Maximum FF',3,1,3,.01);
  const outside=m==='chain'||m==='mug';
  number('modes.'+m+'.queueSize','Prepared targets',outside?20:5,1,outside?50:5);
  boolean('modes.'+m+'.allowHard','Allow hard targets',false);
  boolean('modes.'+m+'.allowRecentLoss','Allow previous losses',false);
 }
 number('outsideTargets.chainInactiveDays','Chain: minimum inactive days',21,14,365);
 number('outsideTargets.mugActiveDays','Mug: maximum days since last action',7,1,13);
 number('outsideTargets.minLevel','Minimum target level',1,1,100);
 boolean('outsideTargets.preferWins','Prioritise verified previous wins',true);
 fields.set('outsideTargets.blacklist',{key:'outsideTargets.blacklist',label:'Excluded player IDs (comma-separated, max 50)',type:'text',value:'',maxLength:600});
 const validBlacklist=v=>typeof v==='string'&&v.length<=600&&(v===''||/^[1-9][0-9]{0,9}(?:, ?[1-9][0-9]{0,9})*$/.test(v)&&v.split(',').length<=50&&new Set(v.split(',').map(x=>x.trim())).size===v.split(',').length);
 const own=(o,k)=>Object.hasOwn(o,k);
 function validateValue(f,v){
  if(f.type==='boolean')return typeof v==='boolean';
  if(f.type==='text')return validBlacklist(v);
  if(f.type==='select')return f.options.includes(v);
  return typeof v==='number'&&Number.isFinite(v)&&v>=f.min&&v<=f.max&&Math.abs((v-f.min)/f.step-Math.round((v-f.min)/f.step))<1e-7;
 }
 function resolve(values={}){
  if(!values||typeof values!=='object'||Array.isArray(values))throw Error('Invalid preferences');
  const out=Object.create(null);
  for(const [k,f] of fields){const v=own(values,k)?values[k]:f.value;if(!validateValue(f,v))throw Error('Invalid field: '+k);out[k]=v;}
  for(const key of ['chainSave',...modes.map(m=>'modes.'+m)])if(out[key+'.minFF']>out[key+'.maxFF'])throw Error('Minimum FF exceeds maximum');
  if(out['chainSave.redSeconds']>out['chainSave.amberSeconds'])throw Error('Red threshold exceeds amber');
  return out;
 }
 function record(raw,actorId){
  if(!Number.isSafeInteger(actorId)||actorId<=0||raw?.actorId!==actorId||raw.version!==1||!Number.isSafeInteger(raw.revision)||raw.revision<0||!raw.values||typeof raw.values!=='object'||Array.isArray(raw.values))throw Error('Invalid account record');
  const values=Object.create(null);
  for(const k of fields.keys())if(own(raw.values,k))values[k]=raw.values[k];
  // A confirmed owner record may omit the preference. Never enable from
  // a missing response, or replace an explicit false with the default.
  if(memberDefaults&&!own(values,'enabled'))values.enabled=true;
  resolve(values);return {actorId,version:1,revision:raw.revision,values};
 }
 function prepare(base,latest,edits,actorId){
  const a=record(base,actorId),b=record(latest,actorId);
  if(b.revision<a.revision||!edits||typeof edits!=='object'||Array.isArray(edits))throw Error('Invalid revision or edits');
  const patch=Object.create(null),conflicts=[];
  for(const [k,v] of Object.entries(edits)){
   const f=fields.get(k);if(!f||!validateValue(f,v))throw Error('Unknown or invalid preference: '+k);
   if((b.values[k]??f.value)===v)continue;
   if((a.values[k]??f.value)!==(b.values[k]??f.value))conflicts.push(k);
   else patch[k]=v;
  }
  if(conflicts.length)return {status:'CONFLICT',conflicts,write:null};
  if(!Object.keys(patch).length)return {status:'UNCHANGED',conflicts:[],write:null};
  resolve({...b.values,...patch});
  return {status:'READY',conflicts:[],write:{actorId,version:1,expectedRevision:b.revision,patch}};
 }
 function runtime(values){
  const f=resolve(values),out={modes:{},chainSave:{},outsideTargets:{}};
  for(const [k,v] of Object.entries(f)){
   const parts=k.split('.');
   if(parts[0]==='modes'){out.modes[parts[1]]??={};out.modes[parts[1]][parts[2]]=v;}
   else if(parts[0]==='outsideTargets')out.outsideTargets[parts[1]]=v;
   else if(parts[0]==='chainSave')out.chainSave[parts[1]]=v;
   else out[k]=v;
  }
  // Selecting a range starting in the hard band is itself the member's
  // choice. Never change saved switches, explicit ceilings or Chain Save.
  for(const m of ['war','chain','mug']){
   if(out.modes[m].minFF>=2)out.modes[m].allowHard=true;
  }
  return out;
 }
 return {fields:()=>[...fields.values()].map(f=>({...f,options:f.options?.slice()})),record,resolve,prepare,runtime};
}
module.exports={createAttackPreferencePolicy};
