function innerCircleMember(member){
 return member?.groups?.includes('inner_circle')===true;
}
function innerCircleStart(available){
 if(!innerCircleMember(verified)||verified.id!==identity?.id)return null;
 let preferred;
 try{preferred=localStorage.getItem('factionstaxx-circle-start-'+verified.id)}catch{}
 return [preferred,'circle_home','stats_all','reports','case_management'].find(key=>available.some(([id])=>id===key));
}
const CIRCLE_NAV_GROUPS=[
 ['Faction',['circle_home','stats_all','circle_member','circle_summary','circle_development','circle_resources']],
 ['Operations',['reports','my_oc','circle_oc','competitions','seasonal','case_management','manage_faction']],
 ['Personal',['objectives','personal','development','leaderboard']]
];
function circleNavGroups(available){
 const byKey=new Map(available),used=new Set();
 const groups=CIRCLE_NAV_GROUPS.map(([label,keys])=>[label,keys.filter(k=>byKey.has(k)).map(k=>{used.add(k);return [k,byKey.get(k)]})]).filter(([,items])=>items.length);
 const extra=available.filter(([k])=>!used.has(k));if(extra.length)groups.push(['Other',extra]);
 return groups;
}
function sectionLabel(key,label,circle){return circle&&key==='manage_faction'?'Management':label}
// Group larger permission sets; retain direct access for small menus.
function fsNavigationGroups(available,circle){
 if(circle)return circleNavGroups(available);
 if(available.length<=5)return [];
 const byKey=new Map(available),used=new Set();
 const sections=[['Personal',['objectives','personal','development','leaderboard']],['Faction',['manage_faction','circle_home','stats_all','circle_member','circle_summary','circle_development','circle_resources']],['Operations',['competitions','seasonal','reports','my_oc','circle_oc','case_management']]];
 const groups=sections.map(([label,keys])=>[label,keys.filter(k=>byKey.has(k)).map(k=>{used.add(k);return [k,byKey.get(k)]})]).filter(([,items])=>items.length);
 const rest=available.filter(([k])=>!used.has(k));if(rest.length)groups.push(['Other',rest]);return groups;
}
function circleGroupFor(groups,key){return groups.find(([,items])=>items.some(([id])=>id===key))?.[0]||null;}
function syncCircleSectionNav(key){
 const groups=featureTabs.querySelectorAll('.fs-circle-nav-group');
 for(const group of groups){const current=[...group.querySelectorAll('button[data-feature]')].some(b=>b.dataset.feature===key);group.hidden=!current;if(current)group.dataset.last=key;}
 for(const b of featureTabs.querySelectorAll('button[data-nav-group]')){const group=[...groups].find(g=>g.dataset.navGroup===b.dataset.navGroup);b.setAttribute('aria-pressed',String(!!group&&!group.hidden));b.setAttribute('aria-expanded',String(!!group&&!group.hidden));}
}
