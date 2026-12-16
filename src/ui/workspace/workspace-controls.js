function fsToolbar(parent,title,refresh=null,{topLevel=false}={}){
 const bar=make('div',null,parent,'sx-row fs-workspace-toolbar'+(topLevel?' fs-section-heading':''));
 const heading=make(topLevel?'strong':'h3',title,bar);if(topLevel){heading.setAttribute('role','heading');heading.setAttribute('aria-level','2');}
 const actions=make('div',null,bar,'fs-heading-actions fs-toolbar-actions');
 let control=null;
 if(refresh){control=button('Refresh',actions,refresh);fsControlIcon(control,'refresh');}
 return {bar,heading,actions,refresh:control};
}
function fsSelectTab(nav,key){
 for(const b of nav.querySelectorAll('button[data-tab]')){const active=b.dataset.tab===key;b.setAttribute('aria-pressed',String(active));if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}
}
function fsSubnav(parent,label,classes='sx-tabs'){
 const row=make('nav',null,parent,classes+' fs-workspace-subnav');row.setAttribute('aria-label',label);return row;
}
function fsSetWorkspaceState(host,state){host.dataset.workspaceState=state;host.setAttribute('aria-busy',String(state==='loading'));}

// Preserve legacy heading tag and container styling; callers own extra controls.
function fsHeadingRow(parent,title,tag='strong',classes='sx-row'){
 const row=make('div',null,parent,classes);row.dataset.fsUiHeading='true';make(tag,title,row);return row;
}
// Shared legacy action container: no automatic tab or click semantics.
function fsActionGroup(parent){const group=make('div',null,parent,'sx-tabs');group.dataset.fsUiActionGroup='true';return group;}

// Preserve existing action creation, handlers, visible glyph and accessible name.
function fsActionButton(parent,label,action,{classes,ariaLabel,icon}={}){
 const control=button(label,parent,action,classes);control.dataset.fsUiAction='true';
 if(ariaLabel!==undefined)control.setAttribute('aria-label',ariaLabel);
 if(icon!==undefined)fsControlIcon(control,icon);
 return control;
}
// Compact touchscreen action uses the exact minimum height of migrated callers.
function fsTouchButton(label,parent,action,classes){
 const control=button(label,parent,action,classes);control.dataset.fsUiAction='true';control.style.minHeight='44px';return control;
}
// Caller owns the selected state and activation. No implicit clicks or toggling.
function fsSetPressed(control,selected){control.setAttribute('aria-pressed',String(selected));}
