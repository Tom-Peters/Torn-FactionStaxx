// Central FactionStaxx design primitives. Generated into the standalone userscript.
// Keep this module free of account, API and feature state.
function fsDsSwitch(parent,{label,hint='',checked=false,id='',onChange=null}){
 const row=make('label',null,parent,'fs-setting-row fs-ds-row');row.dataset.fsUi='switch-row';
 const copy=make('span',null,row,'fs-pref-copy');
 make('strong',label,copy);if(hint)make('small',hint,copy,'sx-caption');
 const control=make('input',null,row);control.type='checkbox';control.setAttribute('role','switch');
 control.setAttribute('aria-label',label);control.checked=Boolean(checked);if(id)control.id=id;
 if(onChange)control.onchange=()=>onChange(control.checked,control);
 return control;
}
function fsDsButton(parent,label,action,tone='secondary'){
 const control=button(label,parent,action,tone==='danger'?'fs-settings-danger':tone==='primary'?'sx-primary':'');
 control.dataset.fsUi='button';control.dataset.fsTone=tone;
 return control;
}
function fsDsField(parent,label,{type='text',placeholder=''}={}){
 const field=make('label',label,parent,'sx-field');
 const control=make('input',null,field);control.type=type;control.placeholder=placeholder;control.dataset.fsUi='field';
 return control;
}
function fsDsDisclosure(parent,label){
 const details=make('details',null,parent,'fs-ds-disclosure');details.dataset.fsUi='disclosure';
 make('summary',label,details);return details;
}
function fsDsInstall(){
 const existing=document.getElementById('fs-design-system');if(existing)return existing;
 const skin=document.createElement('style');skin.id='fs-design-system';document.head.append(skin);
 skin.textContent=`
/* @fs-ui-css */
`;
 return skin;
}
