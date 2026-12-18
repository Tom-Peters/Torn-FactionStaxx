function fsUiDrawDirectory(parent,o){
 const current=fsUiSnapshot(),related=fsUiRelatedRoutes(current).filter(r=>r.id!=null);
 const layout=make('div',null,parent,'fs-ui-directory-grid');
 const group=(label,wide=false)=>{const g=make('section',null,layout,'fs-ui-directory-group'+(wide?' fs-ui-directory-wide':''));g.setAttribute('aria-label',label);make('h4',label,g);return make('div',null,g,'fs-ui-directory-links');};
 const appendRow=(host,label,r)=>{
  const b=button(label,host,()=>{if(fsUiOverlay===o&&fsUiRouteAllowed(r)){if(fsUiSame(fsUiSnapshot(),r)){fsUiCloseOverlay();return;}void fsUiGo(r)}},'fs-ui-category-link');
  b.dataset.fsUiResult=JSON.stringify([r.key,r.id??null,r.tab??null]);
  if(fsUiSame(current,r)||(current?.key===r.key&&r.id==null&&r.tab==null))b.setAttribute('aria-current','page');
 };
 if(related.length){const g=group('Related to this member',true);for(const r of related)appendRow(g,fsUiRelatedLabel(r),r);}
 const action=button('Needs attention',group('Actions',true),()=>{if(fsUiOverlay===o&&fsUiValid())fsUiActions()},'fs-ui-category-link');
 action.dataset.fsUiResult='actions';
 const pinContext=fsHubPinContext();
 if(pinContext){
  const host=group('Pinned tools',true);
  const live=()=>fsUiOverlay===o&&host.isConnected&&fsUiValid()&&fsHubPinContext()?.scope===pinContext.scope;
  fsHubDrawPinEditor(host,pinContext,live);
 }
 for(const [name,keys] of fsUiOptions()){
  const allowed=keys.filter(fsUiAllowed);if(!allowed.length)continue;
  const g=group(name==='Home'?'Overview & personal':name);
  const row=(label,r)=>appendRow(g,label,r);
  for(const key of allowed)if(fsUiAllowed(key))row(fsUiLabels[key],{key});
 }
}
function fsUiOpenAllTools(){fsUiSearch();}

function fsHubDrawPinEditor(host,context,live){
 let message='';
 const draw=()=>{
  if(!live())return;
  host.replaceChildren();
  const current=fsHubPinContext(),pins=fsHubReadPins(current);
  const status=make('p',message||'Choose up to six shortcuts. Saved on this device.',host,'sx-caption');status.setAttribute('role','status');
  const update=(change,focusKey)=>{
   if(!live())return;
   const now=fsHubPinContext(),next=change(fsHubReadPins(now));
   if(!fsHubSavePins(context,next)){status.textContent='Unable to save shortcuts. Reopen Tools and try again.';return;}
   message='Shortcuts saved.';draw();
   const target=[...host.querySelectorAll('[data-fs-hub-pin]')].find(b=>b.dataset.fsHubPin===focusKey&&!b.disabled)||host.querySelector('[data-fs-hub-pin-pick], [data-fs-hub-pin-reset]');
   target?.focus({preventScroll:true});
   const home=featureBody.querySelector('[data-fs-hub-home-tools]');if(home)fsHubPaintHomeTools(home);
  };
  for(const [index,key] of pins.entries()){
   const row=make('div',null,host,'fs-ui-directory-group');make('strong',fsUiLabels[key],row);
   const actions=make('div',null,row,'sx-tabs fs-toolbar-actions');
   const control=(label,action,disabled=false)=>{const b=button(label,actions,action);b.disabled=disabled;b.setAttribute('aria-label',label+' '+fsUiLabels[key]);b.dataset.fsHubPin=key;return b;};
   control('Move up',()=>update(list=>fsHubMovePin(list,key,-1),key),index===0);
   control('Move down',()=>update(list=>fsHubMovePin(list,key,1),key),index===pins.length-1);
   control('Remove',()=>update(list=>list.filter(k=>k!==key),key));
  }
  const choices=current.allowed.filter(k=>!pins.includes(k));
  if(pins.length<6&&choices.length){
   const select=make('select',null,host);select.setAttribute('aria-label','Choose shortcut');select.dataset.fsHubPinPick='1';
   const empty=make('option','Choose a tool...',select);empty.value='';
   for(const key of choices){const opt=make('option',fsUiLabels[key],select);opt.value=key;}
   const add=button('Pin tool',host,()=>{if(choices.includes(select.value)&&fsUiAllowed(select.value))update(list=>[...list,select.value],select.value);});add.disabled=true;
   select.onchange=()=>{add.disabled=!choices.includes(select.value);};
  }
  if(pins.length){const reset=button('Reset shortcuts',host,()=>update(()=>[]));reset.dataset.fsHubPinReset='1';}
 };
 draw();
}
