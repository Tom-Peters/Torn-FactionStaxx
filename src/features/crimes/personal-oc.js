function renderPersonalOC(parent,data,player,fresh){
 if(data?.version!==1||data.player!==player||!Number.isFinite(data.validUntil)){fsUiStatus(parent,'error','My OC unavailable','This feature requires the updated Worker.');return;}
 const body=make('div',null,parent,'fs-member-section');
 const go=()=>{if(!fresh())return;void fsUiGo({key:'@settings',tab:'cpr'});};
 function draw(){
  if(!fresh())return;
  body.replaceChildren();
  const now=Date.now()/1000,valid=Number.isFinite(data.asOf)&&now>=data.asOf&&now<data.validUntil;
  const status=valid?data.status:'stale',a=data.recommendation,c=data.current;
  const card=make('section',null,body,'sx-card');
  const headings={assigned:'Your current OC',recommended:'Your recommended OC','no-placement':'No suitable allocation','no-cpr':'Share your CPR',unavailable:'You are not currently available',unknown:'OC status needs checking',stale:'Refresh for current OC advice'};
  make('h3',headings[status]||'OC status unavailable',card);
  if(status==='assigned'&&c){
   make('strong',c.name+' / Level '+c.level,card);make('p',c.role+' / Crime #'+c.crime,card);
   const g=make('div',null,card,'fs-member-grid');
   memberTile(g,'Recorded CPR',Number.isFinite(c.cpr)?c.cpr+'%':'--',Number.isFinite(c.cpr)&&c.cpr>=60?'#4ade80':'#fbbf24');
   memberTile(g,'Scheduled ready',Number.isFinite(c.ready)?stamp(c.ready*1000):'Unknown','#38bdf8');
   if(c.item)make('p','Required item #'+c.item+': '+(c.available===true?'Reported available':c.available===false?'Missing':'Check availability'),card,c.available===true?'sx-good':'sx-warn');
   if(Number.isFinite(c.cpr)&&c.cpr<60)make('p','Below faction CPR guidance. Review with OC leadership; do not leave automatically.',card,'sx-warn');
  }else if(status==='recommended'&&a&&Number.isInteger(a.cpr)&&a.cpr>=60&&a.cpr<=100&&(!a.expires||a.expires>now)){
   make('strong',a.name+' / Level '+a.level,card);make('p',a.role+' / Crime #'+a.crime+' / Slot '+(a.slot+1),card);
   memberTile(card,'Your shared role CPR',a.cpr+'%','#4ade80');
   make('h4','Faction priority',card);
   make('p',a.priority==='final-vacancy'?'Fill the last vacancy in an otherwise eligible OC team.':'Fill a role selected by the faction-wide allocation, without competing for the same slot.',card,'sx-good');
   const ctx=a.personalContext;
   if(ctx&&Number.isInteger(ctx.samples)&&ctx.samples>=0){
    make('h4','What this means for you',card);
    const moneyText=v=>Number.isSafeInteger(v)&&v>=0?'$'+v.toLocaleString('en-US'):'Not enough data';
    const grid=make('div',null,card,'fs-member-grid');
    memberTile(grid,'Estimated share per attempt',moneyText(ctx.averageShare),'#38bdf8');
    memberTile(grid,'Estimated share per joined day',moneyText(ctx.sharePerDay),'#c084fc');
    if(ctx.higherLevel===true)make('p','Higher level than your recorded successful OCs.',card,'sx-good');
    make('p',ctx.samples+' recorded attempts of this crime type. Equal-share estimates, not actual payout. History may be incomplete.',card,'sx-caption');
   }
   make('p','Faction needs come first. Personal earnings and progression explain this allocation, not replace it. Verify your current CPR, vacancy and eligibility in Torn before joining.',card,'sx-caption');
  }else{
   const messages={'no-placement':'No safe placement was allocated to you. Other members may be better matched, or roles may require item checks.', 'no-cpr':'Share your own current role CPR to receive suitable allocations. No additional API key.',unavailable:'Wait until you are available in Torn.',unknown:'Check your OC participation and current status in Torn.',stale:'The current OC or roster evidence has expired. Refresh before acting.'};
   make('p',messages[status]||'No current verified recommendation. Refresh before acting.',card,'sx-warn');
  }
  const p=data.progression;
  if(p&&p.days===30&&Number.isInteger(p.attempts)&&p.attempts>=0&&Number.isInteger(p.successful)&&p.successful>=0&&p.successful<=p.attempts){
   const progress=make('section',null,body,'sx-card');
   make('h3','My OC progression',progress);
   const grid=make('div',null,progress,'fs-member-grid');
   memberTile(grid,'Recorded attempts',String(p.attempts),'#38bdf8');
   memberTile(grid,'Successful',String(p.successful),'#4ade80');
   memberTile(grid,'Highest successful level',Number.isInteger(p.highestSuccessful)?'Level '+p.highestSuccessful:'Not recorded','#c084fc');
   memberTile(grid,'Highest level with shared CPR at least 60%',valid&&Number.isInteger(p.highestQualified)?'Level '+p.highestQualified:'Not verified','#4ade80');
   make('p','Last 30 days of captured faction outcomes. '+(p.truncated?'The history read reached its limit; figures may omit older records. ':'History may be incomplete. ')+'This is not a Torn OC XP measurement.',progress,'sx-caption');
   const higher=valid&&Number.isInteger(p.highestSuccessful)&&Array.isArray(p.higherRoles)?p.higherRoles.filter(r=>Number.isInteger(r.cpr)&&r.cpr>=60&&r.cpr<=100&&Number.isInteger(r.level)&&r.level>p.highestSuccessful&&r.level<=10&&typeof r.crime==='string'&&typeof r.role==='string').slice(0,5):[];
   if(higher.length){
    make('h4','Higher-level roles to consider',progress);
    for(const r of higher){
     const line=make('div',null,progress,'sx-row');
     make('strong','Level '+r.level+' / '+r.crime+' / '+r.role,line);
     make('span',r.cpr+'% CPR',line,'sx-good');
    }
    make('p','Shared CPR only. These are progression indicators, not vacant slots or joining recommendations. Follow your current faction allocation.',progress,'sx-caption');
   }else if(valid)make('p',p.highestSuccessful===null?'No successful level recorded yet; more captured outcomes are needed for a level comparison.':'No higher-level role with current shared CPR of at least 60% was recorded.',progress,'sx-caption');
   else make('p','Refresh for current higher-level suitability.',progress,'sx-warn');
  }else if(p===null)make('p','Personal OC history is temporarily unavailable. Current advice is unaffected.',body,'sx-caption');
  const money=data.profitability;
  if(money&&money.days===30&&Number.isInteger(money.attempts)&&Number.isInteger(money.known)&&money.known>=0&&money.known<=money.attempts){
   const earnings=make('section',null,body,'sx-card');
   make('h3','My OC profitability',earnings);
   const cash=v=>Number.isSafeInteger(v)&&v>=0?'$'+v.toLocaleString('en-US'):'Not enough data';
   const grid=make('div',null,earnings,'fs-member-grid');
   memberTile(grid,'Estimated gross share (30d)',cash(money.grossShare),'#4ade80');
   memberTile(grid,'Average per attempt',cash(money.averageShare),'#38bdf8');
   memberTile(grid,'Per joined day',cash(money.sharePerDay),'#c084fc');
   memberTile(grid,'Reward records',money.known+' / '+money.attempts,'#38bdf8');
   make('p','Equal split of captured faction cash rewards before faction cuts, item costs or payout rules. Not actual income or net profit. History may be incomplete'+(money.truncated?' (archive read limit reached).':'.'),earnings,'sx-caption');
   make('p','Averages need at least five attempts with known rewards; daily rates also need valid joining times for every attempt.',earnings,'sx-caption');
   const types=Array.isArray(money.types)?money.types.filter(t=>typeof t.name==='string'&&Number.isInteger(t.level)&&t.level>=1&&t.level<=10&&Number.isInteger(t.attempts)&&t.attempts>0).slice(0,10):[];
   if(types.length){
    make('h4','My crime types',earnings);
    for(const t of types){
     const line=make('div',null,earnings,'sx-row');
     make('strong',t.name+' / Level '+t.level,line);
     make('span',t.attempts+' attempts / '+cash(t.sharePerDay)+(Number.isSafeInteger(t.sharePerDay)?' per joined day':''),line,'sx-caption');
    }
   }
   make('p','Historical comparison only. Do not change your faction allocation based on these estimates; minimum 60% current role CPR still applies.',earnings,'sx-caption');
  }else if(money===null)make('p','Personal OC profitability is temporarily unavailable.',body,'sx-caption');
  else make('p','OC profitability requires a server update.',body,'sx-caption');
  const dev=data.development;
  if(valid&&dev?.minimum===60&&Array.isArray(dev.targets)){
   const section=make('section',null,body,'sx-card');make('h3','My OC development plan',section);
   make('p','Faction needs first: improve the roles below while continuing your safe current allocation.',section,'sx-caption');
   const tips={
    muscle:'Train Strength and Defence in the gym.',enforcer:'Train Strength and Defence in the gym.',
    negotiator:'Build Hustling and Scamming skills in Crimes 2.0; consider Intelligence work stat.',
    impersonator:'Develop Hustling and Scamming in Crimes 2.0; consider Intelligence work stat.',
    hustler:'Build Hustling and Scamming skills in Crimes 2.0.',
    hacker:'Develop the Cracking crime skill in Crimes 2.0.',techie:'Develop the Cracking crime skill in Crimes 2.0.',
    thief:'Develop Shoplifting and Burglary skills in Crimes 2.0; train Dexterity.',
    picklock:'Develop theft-related crime skills in Crimes 2.0; train Dexterity.',
    robber:'Develop theft-related crime skills in Crimes 2.0; train Speed.',
    driver:'Build Racing skill through Torn races.',hijacker:'Build Racing skill through Torn races.',
    reviver:'Build Reviving skill through in-game revives.',
    assassin:'Build Hunting skill in Torn.',sniper:'Train Speed in the gym.',
    engineer:'Develop the Forgery crime skill in Crimes 2.0.',bomber:'Develop the Forgery crime skill in Crimes 2.0.',
    arsonist:'Develop the Arson crime skill in Crimes 2.0.'
   };
   const targets=dev.targets.filter(t=>typeof t.name==='string'&&typeof t.role==='string'&&Number.isInteger(t.level)&&t.level>=1&&t.level<=10&&(t.cpr===null||Number.isInteger(t.cpr)&&t.cpr>=0&&t.cpr<60)).slice(0,5);
   for(const t of targets){
    const card=make('div',null,section,'sx-card'),row=make('div',null,card,'sx-row');
    make('strong',t.name+' / Level '+t.level+' / '+t.role,row);
    make('span',t.cpr===null?'CPR unknown':t.cpr+'% / 60%',row,'sx-warn');
    if(t.currentReview)make('p','Current role below guidance: review with OC leadership, do not leave automatically.',card,'sx-warn');
    else if(t.shortages>0)make('p',t.shortages+' faction vacancies without a free member with suitable known CPR.',card,'sx-caption');
    if(t.cpr===null)make('p','Check and share your current CPR before choosing a training target.',card,'sx-warn');
    else make('p',(60-t.cpr)+' percentage points needed to reach faction minimum.',card,'sx-caption');
    const role=t.role.trim().toLowerCase().replace(/\s*#?\d+$/,'').trim(),tip=Object.prototype.hasOwnProperty.call(tips,role)?tips[role]:null;
    make('strong','How to improve',card);
    make('p','Build general crime experience through successful in-game crimes and suitable OCs.',card);
    if(tip)make('p',tip,card);
    else make('p','No reliable role-specific skill mapping recorded yet.',card,'sx-caption');
    if(tip)make('small',role==='arsonist'?'Role skill link confirmed in Torn staff update, 11 Aug 2026.':'Community-researched role factors; exact scaling unconfirmed.',card,'sx-caption');
    make('p','Recheck your displayed CPR in Torn and share the updated value. Never join below 60%.',card,'sx-caption');
   }
   if(!targets.length)make('p','No current personal development targets identified. Continue your faction allocation and keep CPR up to date.',section,'sx-caption');
   link('Role CPR research','https://www.torn.com/forums.php?p=threads&t=16438960',section);
   link('Arsonist CPR staff update','https://www.torn.com/forums.php?f=2&p=threads&start=5440&t=16428538',section);
   make('p','Training guidance is not a guaranteed CPR increase or a joining recommendation. No predicted gains or training times.',section,'sx-caption');
  }else if(!valid)make('p','Refresh for current faction development priorities.',body,'sx-caption');
  const actions=make('div',null,body,'sx-tabs');
  link('Open Torn organised crimes','/factions.php?step=your#/tab=crimes',actions);
  button('Manage my CPR',actions,go);
  if(status==='stale')button('Refresh advice',actions,()=>{if(fresh())void selectFeature('my_oc',true);});
  make('p','Faction minimum: 60% role CPR. Shared CPR is not an overall crime success probability. No automatic joining, leaving or execution.',body,'sx-caption');
 }
 draw();
 if(data.validUntil>Date.now()/1000)setTimeout(()=>{if(fresh()&&body.isConnected)draw();},Math.max(0,data.validUntil*1000-Date.now()+50));
}
