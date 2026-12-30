'use strict';
// Explicit save intents only; no persistence or network.
function mountAttackSettings({document,host,policy,onSave,showDefaults=false}){
 const root=document.createElement('section');root.className='fs-aa-settings';root.hidden=true;host.append(root);
 const add=(parent,tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;parent.append(n);return n;};
 const note=add(root,'p','War defaults to Balanced and online first. Orders are advisory. Chain Save follows faction policy.');note.className='sx-caption';
 const status=add(root,'p','');status.setAttribute('role','status');
 const form=add(root,'form'),sections=new Map(),controls=new Map();
 function section(key,title){if(sections.has(key))return sections.get(key);const box=add(form,'fieldset');add(box,'legend',title);const fields=add(box,'div');fields.className='fs-aa-fields';sections.set(key,fields);return fields;}
 for(const f of policy.fields()){
  const parts=f.key.split('.'),g=parts[0]==='modes'?'mode-'+parts[1]:parts[0]==='chainSave'?'save':parts[0]==='outsideTargets'?'outside':'general';
  const parent=section(g,g==='general'?'General':g==='save'?'Chain Save':g==='outside'?'Outside targets (Chain, Save Chain and Mug)':parts[1][0].toUpperCase()+parts[1].slice(1));
  const label=add(parent,'label');label.className=f.type==='boolean'?'fs-aa-toggle':'fs-aa-field';add(label,'span',f.label);
  const input=add(label,f.type==='select'?'select':'input');
  if(f.type!=='boolean')input.setAttribute('data-fs-ui','field');
  if(f.type==='select'){for(const value of f.options){const option=add(input,'option',value[0].toUpperCase()+value.slice(1));option.value=value;}}
  else if(f.type==='boolean')input.type='checkbox';
  else if(f.type==='text'){input.type='text';input.maxLength=f.maxLength;input.placeholder='12345, 67890';}
  else{input.type='number';input.min=String(f.min);input.max=String(f.max);input.step=String(f.step);input.required=true;}
  controls.set(f.key,{f,input});
 }
 // Do not write a derived default as a user edit. The hard-target switch
 // resumes its saved value if the member later lowers the minimum.
 let implicitWar=false,warUnset=false;
 const ranges=['war','chain','mug'].map(m=>{
  const field=k=>controls.get('modes.'+m+'.'+k)?.input;
  const min=field('minFF'),max=field('maxFF'),hard=field('allowHard');
  if(!min||!max||!hard)return null;
  const hint=add(sections.get('mode-'+m),'small','');hint.className='sx-caption';
  let savedHard;
  const update=(reset=false)=>{
   if(reset===true)savedHard=undefined;
   const low=Number(min.value);
   const forced=low>=2&&low<=3;
   if(m==='war'&&implicitWar)max.value=forced?'3':'2';
   const high=Number(max.value);
   if(!forced&&savedHard!==undefined){hard.checked=savedHard;savedHard=undefined;}
   hint.textContent=low>high?'Minimum exceeds maximum':low===high?'Only exact FF '+high.toFixed(2)+' matches':
    forced?'FF '+low.toFixed(2)+' to '+high.toFixed(2)+' includes hard targets':!hard.checked&&high>2?'Allow hard targets to include FF over 2.00':'';
   hint.hidden=!hint.textContent;
   if(forced){
    if(savedHard===undefined)savedHard=hard.checked;
    hard.checked=true;
   }
   controls.get('modes.'+m+'.allowHard').saved=savedHard;
   hard.disabled=busy||!baseline||forced;
  };
  min.addEventListener('input',update);
  max.addEventListener('input',()=>{if(m==='war')implicitWar=false;update();});
  hard.addEventListener('change',update);
  return update;
 }).filter(Boolean);
 const save=add(form,'button','Save settings');save.type='submit';save.setAttribute('data-fs-ui','button');save.setAttribute('data-fs-tone','primary');
 let baseline=null,actorId=null,revision=null,destroyed=false,busy=false;
 function setDisabled(value){save.disabled=value;for(const {input,saved} of controls.values())input.disabled=value||saved!==undefined;}
 function render(view){
  if(destroyed)return;
  try{
   if(view?.permitted!==true||!Number.isSafeInteger(view.actorId)||view.actorId<=0)throw Error();
   const rec=policy.record(view.record,view.actorId),same=actorId===rec.actorId&&revision===rec.revision;
   actorId=rec.actorId;revision=rec.revision;busy=view.busy===true;root.hidden=false;
   if(!same||!baseline){baseline=policy.resolve(rec.values);implicitWar=warUnset=rec.values['modes.war.maxFF']===undefined;if(implicitWar)baseline['modes.war.maxFF']=baseline['modes.war.minFF']>=2?3:2;for(const [k,{f,input}] of controls){if(f.type==='boolean')input.checked=baseline[k];else input.value=String(baseline[k]);}}
   status.textContent=typeof view.message==='string'?view.message:'';
   setDisabled(busy);for(const update of ranges)update(!same);
  }catch{
   root.hidden=!showDefaults;baseline=null;actorId=null;revision=null;busy=false;setDisabled(true);
   if(showDefaults){const defaults=policy.resolve({});defaults['modes.war.maxFF']=2;for(const [k,{f,input}] of controls){if(f.type==='boolean')input.checked=defaults[k];else input.value=String(defaults[k]);}status.textContent=typeof view?.message==='string'&&view.message?view.message:'Default values shown until your saved preferences are verified.';}
  }
 }
 function submit(event){
  event.preventDefault();if(event.isTrusted!==true||destroyed||root.hidden||busy||!baseline)return;
  const edits=Object.create(null);
  for(const [k,{f,input,saved}] of controls){const v=f.type==='boolean'?(saved??input.checked):f.type==='number'?(input.value.trim()===''?NaN:Number(input.value)):input.value;if(k==='modes.war.maxFF'&&implicitWar)continue;
   const explicitLimit=k==='modes.war.maxFF'&&warUnset&&v===2;
   if(v!==baseline[k]||explicitLimit)edits[k]=v;
  }
  try{const next={...baseline,...edits};if(implicitWar)delete next['modes.war.maxFF'];policy.resolve(next);if(!Object.keys(edits).length){status.textContent='No changes';return;}busy=true;setDisabled(true);const task=onSave({actorId,expectedRevision:revision,edits});if(task&&typeof task.then==='function')void Promise.resolve(task).catch(()=>{if(!destroyed){busy=false;setDisabled(false);status.textContent='Could not save settings. Reload to try again.';}});else{busy=false;setDisabled(false);}}catch{busy=false;setDisabled(false);status.textContent='Check FF ranges, thresholds, level and excluded player IDs.';}
 }
 form.addEventListener('submit',submit);setDisabled(true);
 return {root,render,destroy(){if(destroyed)return;destroyed=true;baseline=null;actorId=null;form.removeEventListener('submit',submit);root.remove();}};
}
module.exports={mountAttackSettings};
