function fsIntelExternalModel(data,now=Date.now()){
 const activity=data.externalActivity||{},last=activity.lastAction;
 const age=Number.isSafeInteger(last)&&last>0&&last*1000<=now?(now-last*1000)/3600000:null;
 const level=age===null?'Unknown':age<24?'Normal':age<48?'Monitor':age<72?'Inactivity concern':age<168?'Leadership review':'Critical inactivity';
 const elapsed=age===null?'Unknown':age<1?Math.floor(age*60)+'m ago':age<24?Math.floor(age)+'h ago':Math.floor(age/24)+'d '+Math.floor(age%24)+'h ago';
 const observed=Number.isFinite(activity.adoption?.lastAt)&&activity.adoption.lastAt>0&&activity.adoption.lastAt<=now;
 return {activity,age,level,elapsed,observed,absent:data.objectives?.absent===true};
}
function fsIntelActivityCalendar(parent,data,range){
 const {activity}=fsIntelExternalModel(data),days=Array.isArray(activity.days)?activity.days.slice(-range):[];
 make('h3','Last '+range+' days of Torn activity',parent);
 if(!days.length){make('p','No external activity history available yet.',parent,'sx-caption');return;}
 const grid=make('div',null,parent,'fs-intel-day-strip');
 for(const d of days){
  if(!Number.isSafeInteger(d.day)||d.day<=0)continue;
  const date=new Date(d.day*1000),label=date.toISOString().slice(8,10),state=d.active?'trained':'unknown';
  const cell=make('div',null,grid,'fs-intel-day');cell.dataset.state=state;
  make('span',label,cell);make('strong',d.active?'Yes':d.observed>0?'-':'?',cell);
  const detail=date.toISOString().slice(0,10)+': '+(d.active?'Torn activity observed':d.observed>0?'No activity captured':'No samples');
  cell.title=detail;cell.setAttribute('aria-label',detail);
 }
 make('p','Yes = activity observed; - = no activity captured; ? = no samples. Today is partial. No captured activity is not proof of inactivity.',parent,'sx-caption');
}
