// Task launcher: categories contain only already permitted destinations.
function fsTaskGroups(available){
 const byKey=new Map(available),used=new Set();
 const definitions=[
 ['Personal','personal','#60a5fa',['objectives','personal','development','leaderboard']],
 ['Faction','stats_all','#38bdf8',['circle_home','stats_all','circle_member','circle_development','circle_resources']],
 ['Warfare','reports','#f87171',['reports']],
 ['Organised crime','circle_oc','#c084fc',['my_oc','circle_oc']],
 ['Competitions & events','competitions','#fbbf24',['competitions','seasonal']],
 ['Reports','circle_summary','#2dd4bf',['circle_summary','war_history']],
 ['Management','manage_faction','#a5b4fc',['manage_faction','case_management']]
 ];
 const groups=definitions.map(([label,icon,colour,keys])=>[label,icon,colour,keys.filter(k=>byKey.has(k)).map(k=>{used.add(k);return [k,byKey.get(k)]})]).filter(g=>g[3].length);
 const remaining=available.filter(([k])=>!used.has(k));if(remaining.length)groups.push(['Other tools','circle_home','#94a3b8',remaining]);return groups;
}
function fsTaskStage(group=null,key=null){
 if(!featureTabs.classList.contains('fs-task-nav'))return;
 const home=featureTabs.querySelector('.fs-task-home'),trail=featureTabs.querySelector('.fs-task-trail'),label=trail?.querySelector('.fs-task-trail-label');
 if(!home||!trail||!label)return;
 const groups=[...featureTabs.querySelectorAll('.fs-task-group')];
 const chosen=key?groups.find(g=>[...g.querySelectorAll('button[data-feature]')].some(b=>b.dataset.feature===key)):groups.find(g=>g.dataset.navGroup===group);
 home.hidden=!!chosen||!!key;trail.hidden=!chosen&&!key;label.textContent=chosen?chosen.dataset.navGroup:'Tools';trail.dataset.group=chosen?.dataset.navGroup||'';
 for(const g of groups)g.hidden=g!==chosen||!!key;
 featureTabs.dataset.taskStage=key?'tool':chosen?'category':'home';
 featureBody.hidden=!key;
}
function fsTaskLeaveTool(group=null){
 if(panel.hidden||document.hidden||!session?.token||session.expires<=Date.now())return;
 featureEpoch++;activeFeature=null;memberLogView=null;memberActivityView=null;memberCoachView=null;ocReadinessView=null;clearTimeout(featurePrefetchTimer);featurePrefetchTimer=null;
 featureBody.replaceChildren();panel.scrollTop=0;fsTaskStage(group);
}
// Remember only the last ordinary member section in this page session, never private content.
let lastMemberWorkspace=null;
