function phaseRecommendation(phase,role,energy,stats,objectives){
 if(objectives?.absent)return {title:showAbsenceApprovals?'Approved absence':'Objectives paused',detail:showAbsenceApprovals?'No ranked objectives today. Follow agreed absence guidance.':'No ranked objectives today.'};
 if(phase==='war')return {title:role.includes('skull')?'Review Black Skull assignments':'Review your war orders',detail:'Keep energy available for assigned duties; do not train unless cleared.'};
 if(phase==='preparation')return {title:'Prepare for ranked war',detail:'Check orders, medical supplies and energy stacking instructions.'};
 if(phase==='recovery')return {title:'Recover and review cooldowns',detail:'Check personal recovery objectives before committing energy.'};
 if(!['peace','training'].includes(phase))return {title:'Verify faction phase',detail:'Do not assume training or war instructions while phase evidence is unknown.'};
 const fields=Array.isArray(objectives?.fields)?objectives.fields:[],gym=fields.find(f=>f.key==='gym'),refill=fields.find(f=>f.key==='energyRefill');
 const available=Number.isFinite(energy?.current)&&energy.current>=0?energy.current:null;
 const knownStats=['strength','defense','speed','dexterity'].filter(k=>Number.isFinite(stats?.[k])&&stats[k]>=0).sort((a,b)=>stats[a]-stats[b]);
 const focus=knownStats.length===4?' Lowest recorded stat: '+knownStats[0]+'. Check gym ratios and your training plan.':'';
 if(available!==null&&available>=5&&gym&&!gym.met)return {title:'Review gym training plan',detail:'Available energy: '+available+' E. '+(gym.actual===null?'Training progress not yet verified.':'Recorded target: '+gym.actual+' / '+gym.target+' E.')+focus};
 if(refill?.known&&refill.actual===0&&refill.target>0)return {title:'Review daily energy refill',detail:'Refill not recorded as used. Check points, current energy and cooldowns before deciding.'};
 if(gym?.met)return {title:'Training target reached',detail:'Review remaining phase objectives and your next planned session.'};
 return {title:'Review training objectives',detail:(available===null?'Current energy unavailable.':'Available energy: '+available+' E.')+focus};
}
let recommendationAt=0,recommendationCache=null;
function fsRecommendationScope(d){
 return d&&identity?.member===true&&d.id===identity.id&&session?.id===d.id&&session?.token&&session.expires>Date.now()&&
  Array.isArray(d?.permissions)&&!d.war?.warId?JSON.stringify([accessSignature(d),d.war?.phase,Math.floor(Date.now()/86400000)]):'';
}
function fsPruneRecommendation(){
 const saved=recommendationCache;
 if(!saved||saved.scope===fsRecommendationScope(verified))return;
 recommendationCache=null;recommendationAt=0;
 // The same two nodes can now belong to a live order.
 if(current.textContent===saved.title&&note.textContent===saved.detail){
  current.textContent='Faction connected';note.textContent='Checking current guidance';
 }
}
async function refreshRecommendation(d,attempt){
 const phase=d.war?.phase||'unknown',scope=fsRecommendationScope(d);
 const live=()=>scope&&attempt===connectionEpoch&&scope===fsRecommendationScope(verified);
 if(!live())return;
 fsPruneRecommendation();
 const personal=d.permissions.includes('personal'),goals=d.permissions.includes('objectives');
 const render=rec=>{current.textContent=rec.title;note.textContent=rec.detail;};
 if(recommendationCache?.scope===scope&&Date.now()-recommendationAt<300000){render(recommendationCache);return;}
 render(phaseRecommendation(phase,d.groups||[],null,null,null));
 if(!['training','peace','recovery','preparation'].includes(phase)||!personal&&!goals)return;
 const [bars,objectives]=await Promise.all([personal?readLiveResources(d.id).catch(()=>null):null,goals?v3('objectives?period=today').catch(()=>null):null]);
 if(!live())return;
 const rec=phaseRecommendation(phase,d.groups||[],bars?.energy,personal?d.stats:null,objectives);
 recommendationAt=Date.now();recommendationCache={scope,...rec};
 if(objectives){barObjectives=objectives;barObjectiveAt=barObjectiveObservedAt=Date.now();}
 render(rec);paintStatusBar();
}
