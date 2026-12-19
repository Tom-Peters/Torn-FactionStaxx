function competitionMoney(n){return Number.isSafeInteger(n)&&n>=0?String.fromCharCode(36)+n.toLocaleString('en-GB'):'--'}
function competitionDuration(ms){
 if(!Number.isFinite(ms)||ms<0)return '--';
 const mins=Math.ceil(ms/60000),days=Math.floor(mins/1440),hours=Math.floor(mins%1440/60),rest=mins%60;
 return [days?days+'d':'',hours?hours+'h':'',rest?rest+'m':''].filter(Boolean).join(' ')||'0m';
}
function competitionChallengeName(metric){return ({gym_energy:'Energy used at the gym',ranked_war:'Successful ranked-war attacks',ranked_war_respect:'Recorded ranked-war respect',ranked_war_energy:'Ranked-war energy spent'})[metric]||'Unknown challenge'}
function competitionScoringName(mode,metric){if(mode==='standard'&&['ranked_war','ranked_war_respect','ranked_war_energy'].includes(metric))return competitionChallengeName(metric);return ({standard:'Total energy trained (E)',handicap:'Gym energy with handicap',percentage:'Percentage of expected gym energy',improvement:'Improvement against gym baseline'})[mode]||mode}
function competitionItemText(items){return (items||[]).filter(Boolean).map(p=>p.quantity+' x '+p.name).join(', ');}
function parseCompetitionItemPrizes(text){
 const rows=text.trim()?text.trim().split(/\r?\n/):[];
 if(rows.length>20)throw Error('Enter up to 20 item prize positions.');
 const items=rows.map(row=>{row=row.trim();if(row==='-'||!row)return null;const m=row.match(/^(\d+)\s*[xX]\s*([A-Za-z0-9][A-Za-z0-9 .&'()+/-]{0,79})$/);if(!m||!Number.isSafeInteger(Number(m[1]))||Number(m[1])<1||Number(m[1])>1000000)throw Error('Use quantity x item name, e.g. 10 x Xanax.');return {name:m[2].trim(),quantity:Number(m[1])};});
 while(items.length&&items.at(-1)===null)items.pop();return items;
}
function competitionCreateBody({id,title,date,time,duration,customDays,mode,prizes,practice=false,metric='gym_energy',itemText='',warId=null,timingPolicy='scheduled'},now=Date.now()){
 const ranked=['ranked_war','ranked_war_respect','ranked_war_energy'].includes(metric);
 if(metric!=='gym_energy'&&!ranked)throw Error('This challenge is not yet supported by verified scoring.');
 if(ranked&&(!Number.isSafeInteger(warId)||warId<=0||mode!=='standard'))throw Error('Choose a verified ranked war and raw scoring.');
 const immediate=timingPolicy==='now-24h'||timingPolicy==='now-war-end';
 if(timingPolicy!=='scheduled'&&(!ranked||!immediate))throw Error('Choose a competition timing option.');
 const startAt=Date.parse(date+'T'+time+':00Z'),days=duration==='custom'?Number(customDays):Number(duration);
 const values=prizes.trim()?prizes.split(/[\n,]/).map(x=>x.trim()):[],itemPrizes=parseCompetitionItemPrizes(itemText);
 if(itemPrizes.length&&(practice||values.some(v=>Number(v)!==0)))throw Error('Item prizes require a regular competition with no cash prizes.');
 if(typeof id!=='string'||!/^[a-f0-9]{32}$/.test(id)||!title.trim()||title.trim().length>100)throw Error('Enter a competition title of 1-100 characters.');
 if(!immediate&&(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^\d{2}:\d{2}$/.test(time)||!Number.isFinite(startAt)||new Date(startAt).toISOString().slice(0,16)!==date+'T'+time||startAt<now||startAt>now+365*86400000))throw Error('Choose a future TCT start date within one year.');
 if(!immediate&&(!['1','7','30','custom'].includes(duration)||!Number.isInteger(days)||days<1||days>90))throw Error('Choose 1-90 whole days.');
 if(!['standard','handicap','percentage','improvement'].includes(mode))throw Error('Choose a scoring mode.');
 if(values.length>20||values.some(v=>!/^\d+$/.test(v)||!Number.isSafeInteger(Number(v)))||!Number.isSafeInteger(values.reduce((n,v)=>n+Number(v),0)))throw Error('Enter up to 20 whole-dollar prizes, one per line, without currency symbols or thousands separators.');
 if(typeof practice!=='boolean'||(practice&&(title.trim().length>89||values.some(v=>Number(v)!==0))))throw Error('Practice competitions require a title of up to 89 characters and no cash prizes.');
 return {type:'create',id,title:title.trim(),metric,mode,...(immediate?{timingPolicy}:{startAt,durationMs:days*86400000}),...(ranked?{warId}:{}),prizes:practice?[]:values.map(Number),...(practice?{practice:true}:{}),...(itemPrizes.length?{itemPrizes}:{})};
}
const competitionReadinessLabels={
 'lifecycle-disabled':'Automatic competition lifecycle is disabled',
 'scoring-disabled':'Scoring is disabled',
 'collection-disabled':'Gym data collection is disabled',
 'roster-unverified':'Current faction roster is not verified',
 'phase-unverified':'Current faction phase is not verified',
 'ranked-war':'Ranked war matched or in progress: training pauses',
 'recent-evidence-missing':'Some members have no recent verified gym coverage',
 'baseline-missing':'Some members lack a verified positive baseline',
 'settlement-disabled':'Automatic result settlement is disabled',
 'discord-disabled':'Competition Discord announcements are disabled',
 'extra-prize-positions':'More prize positions than current roster members',
 'ranked-coverage-pending':'Final attack-log coverage will be verified after scoring closes',
 'ranked-coverage-disabled':'Ranked combat coverage collection disabled',
 'ranked-settlement-disabled':'Ranked prize settlement disabled'
};
// Illustrative values never enter create requests, prize tables, settlement or payment accounting.
const fsPracticeMockPrizes=Object.freeze([5000000,3000000,2000000]);
function fsCompetitionDisplayPrizes(competition){return competition?.practice===true?fsPracticeMockPrizes.slice():competition?.prizes;}

// Captured raw gym energy is not an adjusted score and has no rank.
function competitionCapturedGymEnergy(competition,standings){
 if(competition?.metric!=='gym_energy'||competition.mode==='standard'||!Array.isArray(standings?.capturedEnergyPending))return [];
 return standings.capturedEnergyPending.filter(e=>Number.isSafeInteger(e?.id)&&e.id>0&&typeof e.name==='string'&&Number.isFinite(e.energy)&&e.energy>0);
}
