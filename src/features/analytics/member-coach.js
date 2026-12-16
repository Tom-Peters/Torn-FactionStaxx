function memberAlertText(o,resources,now=Date.now()){
 if(!o||o.absent||!['training','peace'].includes(o.phase))return '';
 const fields=(o.fields||[]).filter(f=>f.target>0&&!f.met),x=fields.find(f=>f.key==='xanax');
 if(x&&Number.isFinite(x.actual)&&Number.isFinite(resources?.drugReadyAt)&&resources.drugReadyAt<=now)return 'Drug cooldown ready; Xanax target outstanding.';
 if(fields.length&&tctResetAt(now)-now<=3600000)return 'Less than one hour until daily reset; '+fields.length+' targets not yet confirmed.';
 return '';
}
function chooseNextAction(o,resources){
 const phase=o?.phase||'unknown',fields=o?.fields||[],get=k=>fields.find(f=>f.key===k&&f.target>0),remaining=k=>{const f=get(k);return f&&Number.isFinite(f.actual)&&!f.met?Math.max(0,f.target-f.actual):null};
 if(o?.absent)return {title:showAbsenceApprovals?'Approved absence':'Objectives paused',detail:'No ranked targets today.',route:'faction'};
 if(phase==='war'||phase==='preparation')return {title:phase==='war'?'Review your war orders':'Prepare for war',detail:'Follow leadership instructions. Do not spend stacked energy on gym targets.',route:'war'};
 if(phase==='recovery')return {title:'Review recovery instructions',detail:'Check the faction plan before spending resources.',route:'faction'};
 if(!['peace','training'].includes(phase))return {title:'Check current faction phase',detail:'Training instructions are not verified yet.',route:'faction'};
 if(remaining('xanax')>0&&Number.isFinite(resources?.drugReadyAt)&&resources.drugReadyAt<=Date.now())return {title:'Review your next Xanax',detail:remaining('xanax')+' remaining / drug cooldown ready. Check energy stacking and inventory first.',route:'inventory'};
 if(remaining('gym')>0&&resources?.energy?.current>=5)return {title:'Train available energy',detail:fmt(remaining('gym'))+' E remaining against target. Review your gym plan.',route:'gym'};
 if(remaining('energyRefill')>0)return {title:'Review energy refill',detail:'Daily refill not recorded as used. Check available points and energy first.',route:'points'};
 if(remaining('nerveRefill')>0)return {title:'Review nerve refill',detail:'Daily nerve refill still outstanding.',route:'points'};
 if(remaining('hits')>0)return {title:'Review attack objective',detail:remaining('hits')+' wins remaining; choose a suitable target manually.',route:'faction'};
 if(fields.length&&fields.every(f=>f.met))return {title:'Daily targets complete',detail:'Check tomorrow and any leadership instructions.',route:'faction'};
 return {title:'Review remaining objectives',detail:'Unknown evidence is not a missed target.',route:'faction'};
}
function renderMemberCoach(parent,data,fresh){
 const card=make('div',null,parent,'sx-card fs-member-summary fs-coach-card'),title=make('div','YOUR NEXT ACTION',card,'sx-caption'),headline=make('strong','Reading your progress...',card,'fs-summary-value'),desc=make('p','',card,'sx-caption'),links=make('div',null,card,'fs-coach-actions');
 let resources=null,last=0;
 function draw(){
  if(!fresh()||!card.isConnected)return;
  const plan=chooseNextAction(data,resources);headline.textContent=plan.title;desc.textContent=plan.detail;links.replaceChildren();
  if(plan.route==='war'&&allowedFeature('war'))button('Open war orders',links,()=>{ordersBox.hidden=false;ordersBox.open=true;refresh.scrollIntoView({block:'center'});void load(true)},'sx-primary');
  else if(['inventory','gym','points'].includes(plan.route))link(({inventory:'Open inventory',gym:'Open gym',points:'Open points building'})[plan.route],({inventory:'item.php',gym:'gym.php',points:'points.php'})[plan.route],links);
  if(memberPref('alerts')){const alert=memberAlertText(data,resources);if(alert)make('p',alert,links,'sx-warn')}
 }
 if(data.instructions?.length)fsReadableNotes(card,'Leadership instructions',data.instructions);
 draw();
 const tick=()=>{if(!fresh()||!card.isConnected)return false;const now=Date.now();if(resourceCache?.player===identity.id&&now-resourceCache.at<180000){resources=resourceCache;const ready=resources.drugReadyAt<=now,key=resources.at+':'+ready+':'+Math.floor(now/60000);if(last!==key){last=key;draw()}}else if(resources){resources=null;draw()}return true};
 void readLiveResources(identity.id).then(r=>{if(fresh()){resources=r;draw()}}).catch(()=>{});
 memberCoachView={tick,draw};
}
let memberCoachView=null,memberLogView=null,memberActivityView=null;
function renderTomorrowBrief(parent,plan){
 const card=make('div',null,parent,'sx-card fs-member-summary');make('div','TOMORROW / 00:00 TCT',card,'sx-caption');
 const phase=make('strong',plan?phaseName(plan.phase):'Awaiting schedule',card,'fs-summary-value');phase.style.color=phaseColor(plan?.phase);
 if(!plan){make('p','Server schedule not available.',card,'sx-caption');return}
 if(plan.absent&&showAbsenceApprovals)make('p','Approved absence',card,'sx-good');
 const training=['training','peace'].includes(plan.phase);
 if(!training)make('p','Training targets paused. Follow leadership instructions.',card,'sx-warn');
 if(!plan.targets)make('p','Detailed targets are awaiting the updated faction server.',card,'sx-caption');
 for(const [k,label] of [['gym','Gym energy'],['xanax','Xanax'],['energyRefill','Energy refill'],['nerveRefill','Nerve refill'],['hits','Attack wins']])if((training||k==='hits')&&Number.isFinite(plan.targets?.[k])&&plan.targets[k]>0){const row=make('div',null,card,'sx-row');make('span',label,row);make('strong',fmt(plan.targets[k]),row,'sx-accent')}
 if(plan.instructions?.length)fsReadableNotes(card,'Leadership instructions',plan.instructions);
 make('p','Planned targets may change if war status changes.',card,'sx-caption');
}
