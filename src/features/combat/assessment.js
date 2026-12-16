function fsIntelActivityHeatmap(parent,data,daysRange){
 fsIntelActivityCalendar(parent,data,daysRange);
 make('h3','Usual active hours (TCT)',parent);
 const hours=data.externalActivity?.hours;
 if(!Array.isArray(hours)||!hours.length){make('p','Hourly observations unavailable.',parent,'sx-caption');return;}
 const grid=make('div',null,parent,'fs-intel-day-strip');grid.style.gridTemplateColumns='repeat(6,minmax(0,1fr))';
 const byHour=new Map(hours.filter(h=>Number.isInteger(h?.hour)&&h.hour>=0&&h.hour<24).map(h=>[h.hour,h]));
 for(const h of Array.from({length:24},(_,hour)=>byHour.get(hour)||{hour})){
  const known=Number.isFinite(h.observed)&&h.observed>0,percent=known?Math.round(100*Math.max(0,Math.min(1,h.recent/h.observed))):null;
  const cell=make('div',null,grid,'fs-intel-day');cell.dataset.state=percent>0?'trained':known?'zero':'unknown';
  make('span',String(h.hour).padStart(2,'0')+':00',cell);make('strong',known?percent+'%':'?',cell);
  cell.title=known?h.recent+' of '+h.observed+' sampled hours had a recent action':'No samples';cell.setAttribute('aria-label',cell.textContent+' '+cell.title);
  if(percent>0)cell.style.backgroundColor='rgba(34,197,94,'+(0.12+0.5*percent/100)+')';
 }
 make('p','Percentage of sampled hours with a Torn action in the previous 15 minutes. Not continuous online time. Selected period.',parent,'sx-caption');
}
function fsIntelAssessmentModel(data,range,now=Date.now()){
 const external=fsIntelExternalModel(data,now),today=Math.floor(now/86400000)*86400,days=Array.isArray(data.activity)?data.activity:[];
 const pattern=trainingPattern(days,today,range),gym=fsProfileDailyRows(days,today,range,'gym').filter(r=>Number.isFinite(r.value));
 const active=(external.activity.days||[]).filter(d=>d.active===true).length,observed=(external.activity.days||[]).filter(d=>d.active===true||d.observed>0).length;
 const avg=gym.length?gym.reduce((n,r)=>n+r.value,0)/gym.length:null;
 const assessment=external.absent?'Approved absence':external.age!==null&&external.age>=48?'Needs review':external.age!==null&&external.age>=24?'Monitor':external.age===null?'Activity unknown':'Activity current';
 return {external,pattern,avg,active,observed,assessment,gymDays:gym.length};
}
function fsIntelAssessmentTone(external,canViewActivity){
 if(!canViewActivity||external.age===null)return 'unknown';
 if(external.absent)return 'normal';
 return external.age>=24?'warn':'normal';
}
function fsIntelAssessment(parent,data,range,access,go){
 const m=fsIntelAssessmentModel(data,range),e=m.external,card=make('section',null,parent,'sx-card fs-intel-assessment');
 make('h3','Leadership assessment',card);
 const headline=make('strong',access.activity?m.assessment:'Limited evidence',card,'fs-intel-assessment-head');headline.dataset.tone=fsIntelAssessmentTone(e,access.activity);
 const grid=make('div',null,card,'fs-intel-grid');
 const metric=(label,value,note,tone)=>{const tile=make('div',null,grid,'fs-intel-metric');make('span',label,tile);const v=make('strong',value,tile);v.dataset.tone=tone||'normal';make('small',note,tile)};
 if(access.activity){
  metric('Last Torn action',e.elapsed,e.activity.status||'Status unknown',fsIntelAssessmentTone(e,true));
  metric('Active days',m.observed?m.active+' / '+m.observed:'Unknown','Observed days / '+range+'d');
  metric('Training consistency',m.pattern.observed?Math.round(100*m.pattern.trained/m.pattern.observed)+'%':'Unknown',m.pattern.trained+' / '+m.pattern.observed+' observed days');
  metric('Average gym energy',m.avg===null?'Unknown':fmt(m.avg)+' E/day',m.gymDays+' observed days');
 }
 if(access.stats){const exact=profileStatModel(data.stats,data.gymGains).total,estimate=data.scouter?.bse;metric('Battle stats',Number.isFinite(exact)?fmt(exact):Number.isFinite(estimate)?'~'+fmt(estimate):'Unknown',Number.isFinite(exact)?'Verified snapshot':Number.isFinite(estimate)?'FFScouter estimate':'No reading');}
 if(access.activity&&data.contribution){
  const oc=data.contribution.oc,combat=data.contribution.combat;
  metric('Ranked attacks',Number.isFinite(combat?.rankedAttacks)?fmt(combat.rankedAttacks):'Unknown','Captured archive only');
  metric('Organised crimes',oc?.completed?oc.successful+' / '+oc.completed:'Unknown','Successful / captured completed');
 }
 if(access.objectives){const fields=data.objectives?.phase!=='war'&&Array.isArray(data.objectives?.fields)?data.objectives.fields.filter(f=>Number.isFinite(f.target)&&f.target>0):[];metric('Today\u2019s targets',fields.length?fields.filter(f=>f.met===true).length+' / '+fields.length:'Unknown','Recorded as met; not a period score');}
 make('p',!access.activity?'Activity evidence is not accessible.':e.absent?'Approved absence: defer inactivity escalation.':e.age>=48?'Check planned absence or contact the member before escalating. Review captured training and contribution separately.':e.age===null?'Check current Torn activity before assessing performance.':'Review training and contribution against available evidence; missing data is not poor performance.',card,'sx-caption');
}
