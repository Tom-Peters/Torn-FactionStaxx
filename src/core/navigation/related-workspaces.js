function fsUiRelatedLabel(r){return r.id&&r.key==='circle_member'?'Member profile':r.id&&r.key==='reports'?'Member combat':r.id&&r.key==='circle_development'?'Member growth review':r.id&&r.key==='case_management'?'Member cases':fsUiLabels[r.key]||r.key;}
function fsUiDrawRelatedStrip(host,route,go=fsUiGo,allowed=fsUiRouteAllowed){
 host.replaceChildren();const routes=fsUiRelatedRoutes(route).filter(allowed);host.hidden=!routes.length;if(!routes.length)return;
 make('span','Related',host,'fs-ui-related-label');
 for(const r of routes){const b=button(fsUiRelatedLabel(r),host,()=>{if(allowed(r))void go(r)},'fs-ui-related-link');b.setAttribute('aria-label','Open '+fsUiRelatedLabel(r));}
}
function fsUiShowRelated(){
 const routes=fsUiRelatedRoutes(fsUiSnapshot());if(!routes.length)return;
 const o=fsUiOpenOverlay('Related workspaces');
 for(const r of routes){const b=button(null,o,()=>{if(fsUiOverlay===o&&fsUiAllowed(r.key))void fsUiGo(r)},'fs-ui-result');make('strong',fsUiRelatedLabel(r),b);make('small',fsUiGroup(r.key),b,'sx-caption');}
}
