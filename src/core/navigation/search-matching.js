const fsUiSearchAliases={
 '@home':'dashboard home command centre overview',circle_home:'faction overview leadership briefing',objectives:'daily goals tasks targets today',
 stats_all:'roster players members battle stats strength defense dexterity speed',circle_member:'member intel intelligence profile activity timeline',
 personal:'my activity logs history personal stats',leaderboard:'rankings leaderboard scores',
 '@war':'war warfare chain attacks targets stacking xanax readiness enemy black skulls',reports:'combat attacks hits respect fight history',
 development:'training gym growth gains trains',circle_development:'member review training performance development',
 my_oc:'my oc organised organized crime cpr role',circle_oc:'oc organised organized crime cpr roles planning readiness',circle_resources:'resources energy xanax drugs cooldown',
 competitions:'competition contest prizes gym war verification leaderboard',seasonal:'christmas town snow globe ornaments presents', '@event_archive':'seasonal christmas past events archive',
 circle_summary:'faction reports summary activity contribution',war_history:'historical ranked war comparison archive trends timeline conceded points',
 manage_faction:'leadership faction management administration schedule discord',case_management:'member cases review follow up', '@settings':'settings account integrations api connection preferences'
};
function fsUiSearchTools(){
 const routes=[{key:'@home'},...fsUiOptions().flatMap(g=>g[1].map(key=>({key}))),{key:'@settings',tab:'discord',label:'My Discord verification',aliases:'discord link verify bot'},{key:'@settings',tab:'cpr',label:'My CPR sharing',aliases:'share CPR role rates organised crime'},{key:'@settings',tab:'ffscouter',label:'FFScouter settings',aliases:'ffs combat score badges'},{key:'@settings',tab:'attack',label:'Attack Assistant settings',aliases:'attack next save chain mug retaliation preferences'}];
 return routes.filter(r=>fsUiAllowed(r.key));
}
function fsUiSearchMatches(query,now=Date.now()){
 const words=String(query).toLowerCase().trim().split(/\s+/).filter(Boolean);
 if(!words.length)return [];
 const tools=fsUiSearchTools(),records=[...fsUiIndex.values()].filter(r=>now-r.at<300000&&fsUiAllowed(r.key));
 const rows=[...tools,...records].map((r,i)=>{
  const label=(r.label||fsUiName(r,now)).toLowerCase(),id=String(r.id??''),aliases=r.id==null?(r.aliases||fsUiSearchAliases[r.key]||''):'',hay=[label,fsUiGroup(r.key),id,aliases].join(' ').toLowerCase();
  const score=words.every(w=>hay.includes(w))?words.reduce((n,w)=>n+(id===w?12:label===w?10:label.startsWith(w)?6:label.includes(w)?4:1),0):-1;
  return {r,score,i};
 }).filter(x=>x.score>=0).sort((a,b)=>b.score-a.score||a.i-b.i);
 return rows.map(x=>x.r);
}
