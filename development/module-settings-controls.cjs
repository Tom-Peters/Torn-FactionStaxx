'use strict';
// Isolated native DOM view for the module settings controller.
// Explicit mounting only; no automatic load, styles, storage, or runtime activation.
const MESSAGES=Object.freeze({
 IDLE:'Load your module preferences.',UNAVAILABLE:'Module preferences are unavailable.',
 LOADING:'Loading preferences…',SAVING:'Saving preference…',READY:'Preferences loaded.',
 SAVED:'Preference saved.',UNCHANGED:'No changes needed.',
 CONFLICT:'Settings changed elsewhere. Review the latest values before editing again.',
 ACCESS_REQUIRED:'Reconnect your account to manage preferences.',
 STALE:'Account changed. Reload preferences.',BUSY:'An operation is in progress.',
 FAILED:'Preferences could not be synchronised. Reload to try again.',
 SETTING_UNAVAILABLE:'This setting is no longer available.'
});
function mountModuleSettingsControls(host,controller,onPreferenceChange){
 const notify=()=>{try{onPreferenceChange?.();}catch{}};
 if(!host?.ownerDocument||typeof controller?.snapshot!=='function'||typeof controller.load!=='function'||typeof controller.change!=='function')throw Error('Invalid module settings mount');
 const doc=host.ownerDocument,root=doc.createElement('section'),heading=doc.createElement('h2'),status=doc.createElement('p'),load=doc.createElement('button'),groups=doc.createElement('div');
 let disposed=false,pending=false,generation=0,focusKey=null;
 const controls=new Map(),reloadKey=Symbol('reload');
 heading.textContent='Modules';status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.tabIndex=-1;
 load.type='button';load.textContent='Reload preferences';
 root.append(heading,status,load,groups);host.append(root);
 function render(){
  if(disposed)return;
  const epoch=++generation,s=controller.snapshot(),busy=pending||s.busy===true;
  // Keep the keyboard position through replacement and disabled pending controls.
  // The status is a temporary focus anchor; never steal focus from outside it.
  const active=doc.activeElement;
  if(active!==status){
   focusKey=active===load?reloadKey:null;
   for(const [id,control] of controls)if(active===control)focusKey=id;
  }
  const preserve=focusKey!==null;
  controls.clear();
  root.setAttribute('aria-busy',String(busy));status.textContent=MESSAGES[s.status]||MESSAGES.FAILED;
  load.disabled=busy||s.status==='UNAVAILABLE';groups.replaceChildren();
  for(const group of s.groups){
   const fieldset=doc.createElement('fieldset'),legend=doc.createElement('legend');legend.textContent=group.label;fieldset.append(legend);
   for(const row of group.rows){
    const label=doc.createElement('label'),control=doc.createElement('input'),name=doc.createElement('span'),description=doc.createElement('small');
    control.type='checkbox';control.checked=row.checked===true;control.disabled=busy||row.editable!==true;
    name.textContent=row.label;description.textContent=row.description;
    label.append(control,name,description);
    if(row.editable!==true){const note=doc.createElement('small');note.textContent=row.reason==='MANDATORY'?'Required':'Unavailable';label.append(note);}
    control.addEventListener('change',()=>{
     if(disposed||epoch!==generation||pending||control.disabled)return;
     const value=control.checked;
     // Revalidate in the controller before any write; only render authoritative snapshots.
     void perform(()=>controller.change(row.id,value));
    });
    controls.set(row.id,control);
    fieldset.append(label);
   }
   groups.append(fieldset);
  }
  if(preserve){
   const target=focusKey===reloadKey?load:controls.get(focusKey);
   if(target&&!target.disabled){target.focus({preventScroll:true});}
   else{
    if(!target||!busy)focusKey=null;
    status.focus({preventScroll:true});
   }
  }
 }
 async function perform(operation){
  if(disposed||pending)return;
  pending=true;
  try{const task=operation();notify();render();await task;}catch{
   // Never display raw provider or credential-containing errors.
  }finally{pending=false;notify();if(!disposed)render();}
 }
 const reload=()=>{if(!disposed&&!load.disabled)void perform(()=>controller.load());};
 load.addEventListener('click',reload);
 render();
 return Object.freeze({refresh:render,dispose(){if(disposed)return;disposed=true;generation++;load.removeEventListener('click',reload);root.remove();}});
}
module.exports={mountModuleSettingsControls};
