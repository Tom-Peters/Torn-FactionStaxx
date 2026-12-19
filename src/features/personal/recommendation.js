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
async function refreshRecommendation(d,attempt){
 const phase=d.war?.phase||'unknown';
 if(phase==='war'&&d.war?.warId)return;
 const live=()=>attempt===connectionEpoch&&verified?.id===d.id;
 const render=(energy,objectives)=>{if(!live())return;const rec=phaseRecommendation(phase,d.groups||[],energy,d.stats,objectives);current.textContent=rec.title;note.textContent=rec.detail;};
 render(null,null);
 if(!['training','peace','recovery','preparation'].includes(phase))return;
 if(recommendationCache?.id===d.id&&recommendationCache.phase===phase&&Date.now()-recommendationAt<300000){render(recommendationCache.energy,recommendationCache.objectives);return}
 const [bars,objectives]=await Promise.all([readLiveResources(d.id).catch(()=>null),d.permissions.includes('objectives')?v3('objectives?period=today').catch(()=>null):null]);
 if(!live())return;
 recommendationAt=Date.now();recommendationCache={id:d.id,phase,energy:bars?.energy,objectives};if(objectives){barObjectives=objectives;barObjectiveAt=barObjectiveObservedAt=Date.now()}render(recommendationCache.energy,objectives);paintStatusBar();
}
