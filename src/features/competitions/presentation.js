function competitionPrizeBreakdown(parent,competition){
 const simulated=competition?.practice===true,prizes=fsCompetitionDisplayPrizes(competition),section=make('section',null,parent,'fs-prize-pool');
 const header=make('div',null,section,'fs-prize-heading');make('h3',simulated?'Prize pool (SIMULATED)':'Prize pool',header);
 const ordinal=['1st','2nd','3rd'],place=i=>ordinal[i]||'#'+(i+1);
 if(!competition.practice&&Array.isArray(competition.itemPrizes)&&competition.itemPrizes.some(Boolean)){
  const items=competition.itemPrizes;make('strong',items.filter(Boolean).reduce((n,p)=>n+p.quantity,0).toLocaleString('en-GB')+' items',header,'sx-accent');
  const grid=make('div',null,section,'fs-prize-grid');
  for(const [i,p] of items.entries()){if(!p)continue;const cell=make('div',null,grid,'fs-prize-place');make('small',place(i),cell);make('strong',competitionItemText([p]),cell);}
  make('p','Ties share whole items equally; indivisible remainders remain unallocated.',section,'sx-caption');return;
 }
 if(!Array.isArray(prizes)||!prizes.every(n=>Number.isSafeInteger(n)&&n>=0)||!Number.isSafeInteger(prizes.reduce((a,b)=>a+b,0))){make('span','Unavailable',header,'sx-caption');return}
 const total=prizes.reduce((a,b)=>a+b,0);
 make('strong',total?competitionMoney(total)+(simulated?' mock':''):'No prizes',header,'sx-accent');
 if(simulated)make('p','PRACTICE ONLY - pretend Torn dollars. No money is reserved, transferred, owed or added to career earnings.',section,'sx-caption');
 if(!total)return;
 const colours=['#38bdf8','#a78bfa','#94a3b8'],bar=make('div',null,section,'fs-prize-segments');bar.setAttribute('aria-hidden','true');
 const grid=make('div',null,section,'fs-prize-grid');
 for(const [i,n] of prizes.entries()){const colour=colours[i]||'#64748b';const seg=make('span',null,bar);seg.style.background=colour;seg.style.width=(100*n/total)+'%';const cell=make('div',null,grid,'fs-prize-place');cell.style.setProperty('--fs-prize-colour',colour);make('small',place(i),cell);make('strong',competitionMoney(n),cell);}
 make('p',simulated?'Example prize positions only; no payouts or settlement.':'Tied positions share their combined cash prizes.',section,'sx-caption');
}
function fsCompetitionChallenge(parent,challenge,scoring){
 fsReadableMetrics(parent,[['Challenge',challenge],['Scoring',scoring]],'fs-comp-challenge-grid');
}
function fsCompetitionTiming(parent,c){
 const line=make('div',null,parent,'fs-competition-timing');const paused=c.status==='paused';
 const state=make('strong',c.awaitingResults?'Awaiting verification':paused?'Paused':'Active',line,'fs-competition-state');state.dataset.state=c.awaitingResults?'pending':c.status;
 make('strong',c.awaitingResults?'Scoring complete':c.timingPolicy==='now-war-end'?'Until war ends':Number.isFinite(c.remainingMs)&&c.remainingMs>=0?competitionDuration(c.remainingMs)+' remaining':'Time unavailable',line);
 const total=c.durationMs,left=c.remainingMs;
 if(Number.isFinite(total)&&total>0&&Number.isFinite(left)&&left>=0&&left<=total){const progress=make('div',null,parent,'fs-visual-line fs-comp-time-track');make('span','Scoring window',progress);make('strong',Math.round(100*(total-left)/total)+'% elapsed',progress);fsVisualTrack(progress,total-left,total,paused?'#fbbf24':'#38bdf8');}
 make('small',c.awaitingResults?'Scoring has ended':paused?'Paused at last verified update':'At last verified update',parent,'sx-caption');
}
function competitionHomeLeaderboard(parent,standings,memberId){
 const rows=Array.isArray(standings?.rankings)?standings.rankings.slice(0,5):[];
 const partial=new Set(standings?.provisionalIds||[]);
 const section=make('section',null,parent,'fs-comp-home-board');
 const h=fsHeadingRow(section,'Leaderboard','h3','fs-comp-board-heading');make('span',standings?.asOf?'Updated '+stamp(standings.asOf):'Awaiting logs',h,'sx-caption');
 if(!Array.isArray(standings?.rankings)){make('p','Leaderboard unavailable. Refresh to try again.',section,'sx-caption');return}
 const awaiting=Number.isSafeInteger(standings.unrankedCount)&&standings.unrankedCount>=0?standings.unrankedCount+' awaiting verification':'Verification count unavailable';
 if(!rows.length){make('p','No ranked scores yet. Missing logs are not zero.',section,'sx-caption');make('p',awaiting,section,'sx-caption');return}
 const max=Math.max(0,...rows.map(r=>Number.isFinite(r.score)?r.score:0));
 for(const r of rows){
  const line=make('div',null,section,'fs-visual-rank fs-comp-home-rank');line.dataset.mine=String(r.id===memberId);line.dataset.place=String(r.rank);
  const top=make('div',null,line,'sx-row');top.style.cssText='display:flex;align-items:center;gap:8px;justify-content:space-between';
  const identity=make('span',null,top,'fs-comp-rank-identity');
  const place=make('span','#'+r.rank,identity,'fs-comp-place');place.dataset.place=String(r.rank);
  const name=make('span',r.name+(r.id===memberId?' (you)':''),identity);name.style.cssText='min-width:0;overflow-wrap:anywhere;font-weight:600';
  const score=make('strong',Number.isFinite(r.score)?r.score.toLocaleString('en-GB',{maximumFractionDigits:2}):'Unranked',top,'sx-accent');score.style.cssText='white-space:nowrap;font-variant-numeric:tabular-nums;font-size:1em';
  if(partial.has(r.id))make('small','Partial logs',line,'sx-caption');
  fsVisualTrack(line,r.score,max,r.rank===1?'#4ade80':r.id===memberId?'#38bdf8':'#7893aa');
 }
 const mine=standings?.mine;
 if(mine?.rank&&(mine.id===undefined||mine.id===memberId)&&!rows.some(r=>r.id===memberId))make('p','Your position: #'+mine.rank+' / '+(Number.isFinite(mine.score)?mine.score.toLocaleString('en-GB',{maximumFractionDigits:2}):'Unranked')+(partial.has(memberId)?' (partial logs)':''),section,'sx-caption');
 make('p',(standings.rankings.length>5?'Top 5 of '+standings.rankings.length+' ranked \u00b7 ':'')+awaiting+' \u00b7 provisional standings',section,'sx-caption');
}
// Never borrow the primary leaderboard for a different competition.
function competitionStandingsFor(data,id,memberId){
 const lane=data?.standingsByCompetition;
 const board=lane&&Object.hasOwn(lane,id)?lane[id]:data?.standings;
 if(board?.competitionId!==id||!Array.isArray(board.rankings))return null;
 if(memberId!==undefined&&board.mine?.id!==undefined&&board.mine.id!==memberId)return null;
 // Both views consume these arrays. An incompatible snapshot is unavailable,
 // while a verified empty ranking is valid and can still show pending evidence.
 for(const field of ['rankings','capturedPending','capturedEnergyPending','dailyTop10','unranked']){
  const rows=board[field];
  if(rows!=null&&(!Array.isArray(rows)||rows.some(row=>!row||typeof row!=='object'||Array.isArray(row))))return null;
 }
 if(board.provisionalIds!=null&&!Array.isArray(board.provisionalIds))return null;
 return board;
}
function openCompetitionLanes(competitions){
 const priority=c=>c.awaitingResults?4:c.status==='active'?(c.warId||['ranked_war','ranked_war_respect','ranked_war_energy'].includes(c.metric)?0:1):(c.warId||['ranked_war','ranked_war_respect','ranked_war_energy'].includes(c.metric)?2:3);
 return competitions.filter(c=>['active','paused'].includes(c.status)).sort((a,b)=>priority(a)-priority(b));
}
function competitionLaneName(c){return ['ranked_war','ranked_war_respect','ranked_war_energy'].includes(c.metric)?'Ranked-war competition':'Ordinary competition'}
