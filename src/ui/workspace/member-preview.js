function fsUiMemberLink(parent,id,name,fresh,label=null){
 const m=fsUiIndex.get('circle_member:'+String(id));
 if(!fsUiAllowed('circle_member')||!validId(Number(id))){if(label==='Member preview')return;return make('span',label||name,parent);}
 const display=m&&Date.now()-m.at<300000?m.name:String(name||id);
 const b=button(label||display,parent,()=>{if(fresh()&&fsUiAllowed('circle_member'))fsUiPreview(id,display)},'fs-ui-member-link');
 b.setAttribute('aria-label','Open authorised member preview for '+display);return b;
}
function fsUiPreview(id,name){
 if(!fsUiAllowed('circle_member')||!validId(Number(id)))return;
 const o=fsUiOpenOverlay('Member preview');make('h3',name+' ['+id+']',o);const evidence=make('div',null,o,'sx-grid fs-ui-evidence-grid');evidence.setAttribute('role','group');evidence.setAttribute('aria-label','Member evidence summary');fsUiStatus(evidence,'loading','Loading member evidence','Checking the existing verified profile.');
 const auth=session.token,owner=fsUiOwner,live=()=>fsUiOverlay===o&&o.isConnected&&fsUiValid()&&fsUiOwner===owner&&session?.token===auth&&fsUiAllowed('circle_member');
 void(async()=>{try{const d=await v3('profile?player='+Number(id)+'&days=7','GET',auth);if(!live())return;if(d?.id!==Number(id)||!Array.isArray(d.sections))throw Error('Profile unavailable');evidence.replaceChildren();const sections=new Set(d.sections);if(sections.has('activity')&&verified.permissions.includes('activity_all')){const a=fsIntelExternalModel(d);featureCard(evidence,'Last Torn action',a.elapsed);featureCard(evidence,'Recorded activity',a.level);}if(sections.has('stats')&&verified.permissions.includes('stats_all')){const total=profileStatModel(d.stats,d.gymGains).total;featureCard(evidence,'Verified stats',fmt(total));if(Number.isFinite(d.scouter?.bse))featureCard(evidence,'FFScouter estimate','~'+fmt(d.scouter.bse));}if(!evidence.children.length)fsUiStatus(evidence,'empty','No preview evidence','No authorised preview metrics available.');}catch{if(live()){evidence.replaceChildren();fsUiStatus(evidence,'error','Preview unavailable','Open the full profile or retry this preview.',()=>{if(live())fsUiPreview(id,name)});}}})();
 button('Full member profile',o,()=>void fsUiGo({key:'circle_member',id:Number(id)}),'sx-primary');link('Torn profile','profiles.php?XID='+id,o);
}
