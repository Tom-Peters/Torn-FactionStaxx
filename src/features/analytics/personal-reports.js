function renderOwnItemUsage(parent,days,fresh,yesterday=false,onData=null){
 const card=make('div',null,parent,'sx-card fs-item-list');card.style.margin='8px 0';
 const head=fsHeadingRow(card,parent.tagName==='DETAILS'?'Usage breakdown':'Items used');const load=fsActionButton(head,'\u21bb',()=>void run(true),{ariaLabel:'Refresh item usage'});
 const subtitle=make('div',yesterday?'Yesterday \u00b7 TCT':days===1?'Today \u00b7 TCT':days+' days \u00b7 TCT',card,'sx-caption');
 const output=make('div',null,card);let busy=false,lastRead=0;
 async function run(force=false){
  if(busy||!fresh())return;busy=true;lastRead=Date.now();load.disabled=true;output.replaceChildren();loadingState(output,'Reading item-use logs');
  try{
   const data=await readOwnItemUsage(days,identity.id,yesterday,force);if(!fresh()||!card.isConnected)return;
   output.replaceChildren();const total=data.items.reduce((sum,item)=>sum+item.quantity,0);
   make('div',data.items.length?fmt(total):data.partial?'\u2014':'0',output,'fs-item-total');
   if(!data.items.length)make('p',data.partial?'No matching entries in scanned pages; older logs may be missing.':'No matching item-use entries found.',output,'sx-caption');
   for(const item of data.items){
    const row=make('div',null,output,'sx-row'),left=make('div',null,row);make('strong',item.label,left);
    const breakdown=[item.personal?'Own '+fmt(item.personal):'',item.faction?'Faction '+fmt(item.faction):'',item.unknown?'Source unknown '+fmt(item.unknown):''].filter(Boolean);
    make('div',breakdown.join(' \u00b7 '),left,'sx-caption');make('strong',fmt(item.quantity),row,'sx-accent');
   }
   make('div',(data.partial?'Partial coverage \u00b7 ':'')+fmt(data.scanned)+' log entries scanned'+(data.skipped?' \u00b7 '+data.skipped+' unsupported entries':''),output,data.partial?'sx-warn':'sx-caption');
   make('div','Own/faction source shown only when recorded by Torn. Server sharing follows your settings.',output,'sx-caption');
   if(onData)onData(data);if(memberActivityView?.live())memberActivityView.update(data);
  }catch(e){if(fresh()&&card.isConnected){output.replaceChildren();make('p','Item logs unavailable \u2014 check Torn API key log permissions or retry.',output,'sx-warn')}}
  finally{busy=false;load.disabled=false}
 }
 memberLogView={live:()=>fresh()&&card.isConnected,tick:()=>{if(memberPref('autoRefresh')&&!document.hidden&&!busy&&Date.now()-lastRead>=120000)void run(true)},refresh:()=>{if(memberPref('autoRefresh')&&!busy&&Date.now()-lastRead>=30000)void run(true)}};
 void run();
}
function renderLoggedGains(parent,data,details=true){
 const card=make('div',null,parent,'sx-card');card.style.margin='8px 0';
 make('div','ACTUAL GYM LOG GAINS',card,'sx-caption');
 make('strong',Number.isFinite(data?.total)?'+'+fmt(data.total):'No captured gains',card,'sx-number');
 if(!Number.isFinite(data?.total)){
  make('p',data?.health?'No usable gym entries in this period. This is not proof of zero training.':'Gym log sharing not yet synced, or no eligible entries.',card,'sx-caption');
  if(data?.health)make('p','Last sync: '+stamp(data.health.at)+' \u00b7 '+gymHealthLabel(data.health).label,card,'sx-caption');
  return card;
 }
 make('p',fmt(data.sessions)+' unique Torn gym logs \u00b7 captured gains only',card,'sx-caption');
 const grid=make('div',null,card,'sx-grid');
 for(const [key,label] of [['strength','STR'],['defense','DEF'],['speed','SPD'],['dexterity','DEX']]){
  const value=data.gains?.[key],tile=featureCard(grid,label,Number.isFinite(value)?'+'+fmt(value):'Unknown');
  if(value>0)tile.lastChild.classList.add('sx-good');
 }
 if(Number.isFinite(data.energy))make('p','Gym energy: '+fmt(data.energy)+' \u00b7 '+fmt(data.energyKnown)+'/'+fmt(data.sessions)+' logs',card,'sx-caption');
 if(Number.isFinite(data.trains))make('p','Trains: '+fmt(data.trains)+' \u00b7 '+fmt(data.trainsKnown)+'/'+fmt(data.sessions)+' logs',card,'sx-caption');
 if(data.health)make('p','Last sync: '+stamp(data.health.at)+' \u00b7 '+gymHealthLabel(data.health).label,card,'sx-caption');
 const eff=data.efficiency;
 if(eff){
  const e=make('div',null,card,'sx-card');e.style.marginTop='8px';make('strong','Training efficiency',e);
  const g=make('div',null,e,'sx-grid');
  featureCard(g,'Matched actual',Number.isFinite(eff.actual)?'+'+fmt(eff.actual):'Unknown');
  featureCard(g,'Historical expected',Number.isFinite(eff.expected)?'+'+fmt(eff.expected):'Unknown');
  featureCard(g,'Personal benchmark',Number.isFinite(eff.ratio)?Math.round(eff.ratio*100)+'%':'Insufficient evidence');
  featureCard(g,'Comparable logs',fmt(eff.matched)+' / '+fmt(eff.logs));
  make('p','Compared with your own preceding 28-day, same-stat gains per energy. Gym, happiness, perks and stat growth may change the result; not proof of wasted energy.',e,'sx-caption');
 }
 if(details&&Array.isArray(data.days)&&data.days.length){
  fsDailyLine(card,'Daily captured gym gains',data.days.map(d=>({day:d.day,value:d.total})),fmt,'#4ade80');
  const history=make('details',null,card);make('summary','Daily logged gains ('+data.days.length+' days)',history);
  for(const d of data.days){
   const row=make('div',null,history,'sx-row'),left=make('div',null,row);
   make('strong',tctDate(d.day),left);make('div',fmt(d.sessions)+' logs',left,'sx-caption');
   make('strong','+'+fmt(d.total),row,'sx-good');
  }
 }
 make('p','Gym-only gains; other stat changes and missing log pages are not included.',card,'sx-caption');
 return card;
}
function renderGrowth(parent,data){
 const changes=observedStatChanges(data);
 if(changes){
  const grid=make('div',null,parent,'sx-grid');
  for(const [k,label] of [['strength','Strength'],['defense','Defense'],['speed','Speed'],['dexterity','Dexterity']]){
   const n=changes[k],c=featureCard(grid,label,Number.isFinite(n)?(n>0?'+':'')+fmt(n):'Unknown');
   if(Number.isFinite(n))c.lastChild.classList.add(n>0?'sx-good':n<0?'sx-warn':'sx-caption');
  }
 }
 const history=Array.isArray(data?.history)?data.history:[];
 if(!history.length)return;
 fsDailyLine(parent,'Observed battle-stat total',history.map(d=>({day:d.day,value:d.last?.total})),fmt);
 const detail=make('details',null,parent,'sx-card');detail.style.marginTop='8px';
 make('summary','Daily observed stat history ('+history.length+' days with readings)',detail);
 make('p','TCT days. A single reading is not proof of zero growth.',detail,'sx-caption');
 for(const d of [...history].reverse()){
  if(!Number.isFinite(d.day)||!Number.isFinite(d.last?.total))continue;
  const row=make('div',null,detail,'sx-row'),left=make('div',null,row);
  make('strong',new Date(d.day).toISOString().slice(0,10),left);
  make('div','Total '+fmt(d.last.total),left,'sx-caption');
  const delta=Number.isFinite(d.first?.total)&&Number.isFinite(d.first?.at)&&d.last.at>d.first.at?d.last.total-d.first.total:null;
  make('strong',Number.isFinite(delta)?(delta>0?'+':'')+fmt(delta):'One reading',row,delta>0?'sx-good':'sx-caption');
 }
}
function showStats(parent,stats){
 if(!stats||typeof stats.total!=='number'){make('p','No verified battle-stat snapshot is available.',parent,'sx-caption');return}
 const evidence=statEvidence(stats);
 make('p','Observed '+stamp(stats.at)+' \u00b7 '+evidence.label,parent,evidence.key==='fresh'?'sx-good':'sx-warn');
 const grid=make('div',null,parent,'sx-grid');
 for(const [k,label] of [['total','Total'],['strength','Strength'],['defense','Defense'],['speed','Speed'],['dexterity','Dexterity']])featureCard(grid,label,fmt(stats[k]));
}
