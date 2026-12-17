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
 for(const [name,keys] of fsUiOptions()){
  const allowed=keys.filter(fsUiAllowed);if(!allowed.length)continue;
  const g=group(name==='Home'?'Overview & personal':name);
  const row=(label,r)=>appendRow(g,label,r);
  for(const key of allowed)if(fsUiAllowed(key))row(fsUiLabels[key],{key});
 }
}
function fsUiOpenAllTools(){fsUiSearch();}
