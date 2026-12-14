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
 const skin=make('style',null,document.head);skin.id='fs-design-system';
 skin.textContent=`
#factionstaxx-root .sx-panel {
 --fs-ds-canvas:#101014;--fs-ds-surface:#19191f;--fs-ds-raised:#24232b;--fs-ds-border:#3c3945;
 --fs-ds-text:#f5f3fa;--fs-ds-muted:#bdb7cb;--fs-ds-accent:#cbbaff;--fs-ds-primary:#7254b5;
 --fs-ds-danger:#fecdd3;--fs-ds-danger-bg:#35212a;--fs-ds-control-radius:8px;--fs-ds-touch:44px;
}
#factionstaxx-root[data-open=true] .sx-panel #fs-account-settings [data-fs-ui=button] {
 box-sizing:border-box;min-height:var(--fs-ds-touch)!important;border-radius:var(--fs-ds-control-radius)!important;
 color:var(--fs-ds-text)!important;background:var(--fs-ds-raised)!important;border:1px solid var(--fs-ds-border)!important;
 box-shadow:none!important;white-space:normal;overflow-wrap:anywhere;font-weight:650;
}
#factionstaxx-root[data-open=true] .sx-panel #fs-account-settings [data-fs-ui=button][data-fs-tone=primary] {background:var(--fs-ds-primary)!important;border-color:var(--fs-ds-accent)!important;color:#fff!important}
#factionstaxx-root[data-open=true] .sx-panel #fs-account-settings [data-fs-ui=button][data-fs-tone=danger] {background:var(--fs-ds-danger-bg)!important;color:var(--fs-ds-danger)!important;border-color:#a85d6d!important}
#factionstaxx-root[data-open=true] .sx-panel #fs-account-settings [data-fs-ui=field] {box-sizing:border-box;background:var(--fs-ds-raised)!important;color:var(--fs-ds-text)!important;border:1px solid var(--fs-ds-border)!important;border-radius:var(--fs-ds-control-radius)!important;min-height:var(--fs-ds-touch)!important;width:100%;max-width:100%;font-size:16px!important;box-shadow:none!important}
#factionstaxx-root[data-open=true] .sx-panel #fs-account-settings [data-fs-ui=field]::placeholder {color:var(--fs-ds-muted)!important;opacity:1}
#factionstaxx-root[data-open=true] .sx-panel #fs-account-settings [data-fs-ui=disclosure] {background:transparent!important;border:0!important;border-bottom:1px solid var(--fs-ds-border)!important;box-shadow:none!important;padding:4px 0!important}
#factionstaxx-root[data-open=true] .sx-panel #fs-account-settings [data-fs-ui=disclosure]>summary {color:var(--fs-ds-accent)!important;min-height:var(--fs-ds-touch)!important;display:list-item;align-content:center;cursor:pointer}
#factionstaxx-root[data-open=true] .sx-panel #fs-account-settings [data-fs-ui=switch-row] {min-height:56px!important;color:var(--fs-ds-text)!important;border-bottom:1px solid var(--fs-ds-border)!important}
#factionstaxx-root[data-open=true] .sx-panel #fs-account-settings [data-fs-ui=switch-row] .fs-pref-copy>small {color:var(--fs-ds-muted)!important}
#factionstaxx-root[data-open=true] .sx-panel #fs-account-settings :is([data-fs-ui=button],[data-fs-ui=field],[data-fs-ui=disclosure]>summary):focus-visible {outline:2px solid var(--fs-ds-accent)!important;outline-offset:2px}
#factionstaxx-root[data-open=true] .sx-panel #fs-account-settings [data-fs-ui=button]:disabled {opacity:.5;cursor:not-allowed}
#factionstaxx-root[data-open=true] .sx-panel #fs-account-settings [data-fs-ui][hidden] {display:none!important}
#factionstaxx-root[data-open=true] .sx-panel #fs-account-settings [data-fs-ui=switch-row]>input[type=checkbox][role=switch] {appearance:none!important;-webkit-appearance:none!important;flex:0 0 44px!important;width:44px!important;min-width:44px!important;height:26px!important;min-height:26px!important;padding:0!important;margin:0!important;border:1px solid #777080!important;border-radius:20px!important;background:#3d3945!important;position:relative;box-shadow:none!important;cursor:pointer}
#factionstaxx-root[data-open=true] .sx-panel #fs-account-settings [data-fs-ui=switch-row]>input[type=checkbox][role=switch]::before {content:'';position:absolute;left:3px;top:3px;width:18px;height:18px;border-radius:50%;background:#eeeaf3!important;pointer-events:none}
#factionstaxx-root[data-open=true] .sx-panel #fs-account-settings [data-fs-ui=switch-row]>input[type=checkbox][role=switch]:checked {background:var(--fs-ds-primary)!important;border-color:var(--fs-ds-accent)!important}
#factionstaxx-root[data-open=true] .sx-panel #fs-account-settings [data-fs-ui=switch-row]>input[type=checkbox][role=switch]:checked::before {left:21px}
#factionstaxx-root[data-open=true] .sx-panel #fs-account-settings [data-fs-ui=switch-row]>input[type=checkbox][role=switch]:focus-visible {outline:2px solid #e3d7ff!important;outline-offset:3px}
#factionstaxx-root[data-open=true] .sx-panel #fs-account-settings [data-fs-ui=switch-row]>input[type=checkbox][role=switch]:disabled {opacity:.5;cursor:not-allowed}
`;
 return skin;
}
