async function renderCompetitionHome(parent,auth,fresh){
 const host=make('section',null,parent,'sx-card fs-member-section fs-competition-home');host.hidden=true;
 try{
  const data=await v3('competition-home','GET',auth);
  if(!fresh()||!host.isConnected||!Array.isArray(data?.competitions))return;
  host.hidden=false;const heading=fsHeadingRow(host,'Faction competitions','h3');
  if(allowedFeature('competitions'))button('View competitions',heading,()=>{if(fresh())void selectFeature('competitions')});
  const openLanes=openCompetitionLanes(data.competitions).filter(c=>!c.awaitingResults);
  const pendingCount=data.competitions.filter(c=>c.awaitingResults).length;
  if(pendingCount)make('p',pendingCount+' completed competition'+(pendingCount===1?' is':'s are')+' awaiting verification. See History.',host,'sx-caption');
  const queue=data.competitions.filter(c=>c.status==='scheduled');
  // A single authorised standings request serves all active lanes.
  let standingsTask=null;
  for(const current of openLanes){
   const card=make('div',null,host,'sx-action');
   make('p',competitionLaneName(current),card,'sx-caption');
   card.style.cssText='border-radius:10px;padding:10px 12px;background:#19191f;border:1px solid #45404f';
   make('h3',current.title,card,'fs-competition-title');fsCompetitionTiming(card,current);
   if(current.pauseReason)make('p',current.pauseReason==='ranked-war'?'Ranked war matched - scoring paused.':'Awaiting verified faction phase.',card,'sx-warn');
   if(current.pilot)make('p','Inner Circle practice pilot - not open to general enrolment.',card,'sx-caption');
   fsCompetitionChallenge(card,competitionChallengeName(current.metric),competitionScoringName(current.mode,current.metric));
   const cash=Array.isArray(current.prizes)&&current.prizes.every(n=>Number.isSafeInteger(n)&&n>=0)?current.prizes.reduce((a,b)=>a+b,0):null;
   const itemCount=Array.isArray(current.itemPrizes)?current.itemPrizes.filter(Boolean).reduce((n,p)=>n+(Number.isSafeInteger(p.quantity)?p.quantity:0),0):0;
   const prizeLabel=current.practice?'SIMULATED $10,000,000 - no payouts':itemCount?fmt(itemCount)+' items':Number.isSafeInteger(cash)?competitionMoney(cash):'Unavailable';
   const prizes=make('section',null,card,'fs-competition-prize-visible');prizes.setAttribute('aria-label','Prize pool / '+prizeLabel);competitionPrizeBreakdown(prizes,current);if(prizeLabel==='Unavailable')make('small','Prize allocation unavailable',prizes,'sx-caption');
   if(allowedFeature('competitions')){
    const board=make('div',null,card);make('p','Loading leaderboard\u2026',board,'sx-caption');
    standingsTask??=v3('competitions','GET',auth);void standingsTask.then(result=>{
     if(!fresh()||!board.isConnected||!allowedFeature('competitions'))return;
     board.replaceChildren();
     if(!result?.competitions?.some(c=>c.id===current.id&&['active','paused'].includes(c.status))){make('p','Competition changed. Refresh to see current standings.',board,'sx-caption');return}
     if(current.metric==='gym_energy'&&verified?.gymStandingsPending===true)make('p','Score refresh unconfirmed. Check the last update and retry in Competitions.',board,'sx-warn');
     competitionHomeLeaderboard(board,competitionStandingsFor(result,current.id),verified?.id);
    }).catch(()=>{if(fresh()&&board.isConnected){board.replaceChildren();make('p','Leaderboard unavailable. Refresh to try again.',board,'sx-caption');}});
   }
  }
  if(!queue.length&&!openLanes.length){make('p','No active or upcoming competitions.',host,'sx-caption');return;}
  const upcoming=queue.length?fsVisualDetails(host,'Upcoming competitions ('+queue.length+')'):null;
  if(queue.length)make('p','Next: '+queue[0].title+' / '+stamp(queue[0].startAt),host,'sx-caption');
  for(const item of queue){
   const row=make('div',null,upcoming,'sx-row'),left=make('div',null,row);
   make('strong',item.title,left);
   make('p',stamp(item.startAt)+' / '+competitionDuration(item.durationMs)+' / '+competitionChallengeName(item.metric),left,'sx-caption');
   if(item.pilot)make('span','Inner Circle pilot',row,'sx-caption');
   competitionPrizeBreakdown(upcoming,item);
  }
  if(!queue.length)make('p','No upcoming competitions scheduled.',host,'sx-caption');
  if(!openLanes.length)make('p','No active competition.',host,'sx-caption');
 }catch{if(host.isConnected)host.remove();}
}
