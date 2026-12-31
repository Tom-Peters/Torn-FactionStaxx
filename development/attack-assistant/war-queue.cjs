'use strict';
const {retaliationHaptic}=require('./top-bar-presentation.cjs');
// Advisory page links only. Keep FF, settings and tab history private to the viewer.
const id=n=>Number.isSafeInteger(n)&&n>0&&n<=9999999999;
const fresh=(t,n,ms)=>Number.isSafeInteger(t)&&t>0&&t<=n&&n-t<ms;
const choices={efficiency:['On','Off'],wins:['On','Off'],strategy:['Balanced','Easy','Respect'],activity:['Online first','Offline first','Any activity'],lead:[10,5,15,30,0],overflow:['Auto','Off'],spread:['On','Off'],hospital:['Off','On']};
const modes=['war','chain','mug'];
// Respect is already the member's mean per recorded attempt. Multiplying
// by the win probability again would penalise unsuccessful attempts twice.
function estimateWar(t,summary,tips){
 const count=t.wins+t.losses;
 const past=count<3?tips?.matchup?.(t.id):null;
 const wins=past?.wins??t.wins,losses=past?.losses??t.losses,n=wins+losses;
 const chance=Number.isSafeInteger(n)&&n>=3?Math.min(99,Math.max(1,Math.round(100*(wins+1)/(n+2)))):null;
 const complete=Number.isSafeInteger(summary?.attempts)&&summary.attempts>=count&&summary.measured===summary.attempts;
 const history=tips?.respect?.(t.id);
 const respect=complete&&count>=3&&Number.isFinite(t.respect)&&t.respect>=0?t.respect:
  Number.isFinite(history)&&history>=0?history:null;
 return {chance,wins,losses,past:!!past,respect};
}
function eligibility(t,f,s,excluded){
 if(excluded.has(t.id))return 'Excluded';
 if(!Number.isFinite(f?.ff)||!fresh(f.at,s.now,86400000)||!fresh(f.updatedAt,s.now,2419200000)||f.updatedAt>f.at)return 'FF unconfirmed';
 const p=s.preferences.modes.war,low=p.minFF,high=s.maxFF??(low>=2?p.maxFF:2);
 const proven=t.wins>0||t.priorWin===true;
 if(f.ff<low||f.ff>3||f.ff>high&&!(low<2&&s.maxFF==null&&proven)||f.ff>2&&!proven&&!p.allowHard)return 'Outside FF range';
 if((s.tips?.previous(t.id)||t.losses>0||t.previousLoss)&&!p.allowRecentLoss)return 'Previous loss';
 if(t.until&&(!Number.isSafeInteger(t.until)||t.until<=s.now))return 'Release unconfirmed';
 return '';
}
function rankWar(rows,ff,s,config,blocked){
 const ready=[],soon=[];
 const excluded=new Set(String(s.preferences.outsideTargets?.blacklist||'').split(',').map(Number));
 for(const t of rows){
  if(!id(t.id)||t.id===s.actorId||blocked.has(t.id))continue;
  const f=ff.get(t.id);
  if(eligibility(t,f,s,excluded))continue;
  const proven=t.wins>0||t.priorWin===true;
  const recentLoss=s.tips?.lost(t.id)===true;
  const preference=config.activity==='Any activity'?0:Number((config.activity==='Online first')===t.online);
  const reliability=(t.wins+1)/(t.wins+t.losses+2);
  const yieldValue=Number.isFinite(t.respect)?Math.min(5,t.respect):f.ff;
  const score=config.strategy==='Easy'?-f.ff:config.strategy==='Respect'?yieldValue:
   2*reliability+Number(proven)*0.4+yieldValue*0.35-Math.max(0,f.ff-1.6)*0.8+Math.min(t.hits,3)*0.1;
  const finish=t.hits>=2||t.online&&t.hits>0||s.order==='suppression'?'Hospitalise':
   !t.online&&!t.hits&&config.strategy!=='Respect'&&!['push','chain'].includes(s.order)?'Mug':'Leave';
  const estimate=estimateWar(t,s.summary,s.tips);
  // Only direct results can mark a win. Similar FF samples are forecasts.
  const regular=!t.losses&&s.tips?.regular?.(t.id,f.ff)===true;
  const beaten=regular||proven||estimate.wins>0||s.tips?.matchup?.(t.id)?.wins>0;
  if(estimate.chance===null){
   const peers=s.tips?.similar?.(t.id,f.ff,ff);
   if(peers)Object.assign(estimate,{...peers,viaFF:true});
  }
  const total=Number.isFinite(f.total)&&f.total>0?f.total:null;
  const perEnergy=estimate.respect===null?null:estimate.respect/25;
  (t.until?soon:ready).push({...t,beaten,regular,recentLoss,ff:f.ff,total,perEnergy,preference,score,finish,estimate});
 }
 // In a coordinated pool, a repeat hitter who is neither this member's
 // first choice nor their reserve can be handled by another teammate.
 // This is a ranking preference, never proof that anyone has claimed them.
 const spread=config.spread==='On'&&config.overflow==='Auto'&&config.strategy==='Balanced'&&
  config.activity==='Online first'&&s.order!=='suppression'&&
  rows.some(t=>t.online&&t.firstChoice===true)&&rows.some(t=>t.online&&t.reserveChoice===true)&&
  !ready.some(t=>t.assigned||t.allocated);
 const priority=t=>t.hits>=2&&(!spread||!t.online||t.firstChoice===true||t.reserveChoice===true||!!t.until);
 // Prefer the assigned starting point and its local backup in a busy pool.
 // A blocked or unsuitable first choice falls back to personal scores.
 let useReserve=false;
 function preferred(t){
  // When the shared online slot is likely contested, fall back to the
  // member-specific distribution if the reserve is also unavailable.
  if(useReserve&&t.online&&!t.until)return t.reserveChoice===true?2:Number(!!t.preferred);
  return config.strategy==='Balanced'&&config.activity!=='Any activity'&&typeof t.firstChoice==='boolean'?
   (t.firstChoice?2:t.reserveChoice===true?1:0):Number(!!t.preferred);
 }
 // Auto moves one eligible, uncontested offline opponent up only under
 // estimated pressure. Keep explicit orders, allocations and repeat threats.
 if(config.overflow==='Auto'&&config.activity==='Online first'&&config.strategy==='Balanced'&&
    ready.some(t=>t.online)&&!ready.some(t=>t.assigned||t.allocated||t.online&&priority(t))){
  const spare=ready.find(t=>!t.online&&t.firstChoice===true&&t.overflow===true);
  if(spare){spare.preference=2;spare.fallback=true;}
  // An overflow member shares their first online slot with a teammate.
  // If the offline pick was filtered, try the existing online reserve.
  else useReserve=rows.some(t=>!t.online&&t.firstChoice===true&&t.overflow===true);
 }
 const winRank=t=>config.wins==='On'&&config.strategy==='Balanced'?(t.estimate.chance??-1):0;
 // Respect is already averaged over attempts, including zeroes. Leave
 // unmeasured players eligible and respect explicit assignments and Easy.
 const efficiency=t=>config.strategy==='Respect'||config.strategy==='Balanced'&&config.efficiency==='On'?
  (t.perEnergy===null?0:t.perEnergy===0?-1:t.perEnergy):0;
 const compare=(a,b)=>Number(!!b.assigned)-Number(!!a.assigned)||Number(a.recentLoss)-Number(b.recentLoss)||
  efficiency(b)-efficiency(a)||winRank(b)-winRank(a)||b.preference-a.preference||
  Number(priority(b))-Number(priority(a))||(priority(b)&&priority(a)?b.hits-a.hits:0)||
  Number(!!b.allocated)-Number(!!a.allocated)||Number(preferred(b))-Number(preferred(a))||b.score-a.score||a.id-b.id;
 ready.sort(compare);soon.sort((a,b)=>a.until-b.until||compare(a,b));
 return {ready,soon};
}
function createWarQueue({results,current,io,request,readFF,prepare,verify,offer,openPage,page,refresh,readSkips=()=>[]}){
 // A display-only snapshot can survive a short budget wait or a renewed
 // admission in the same tab. It never populates ready, target or proof.
 const memory=io?.memory||{};
 const scopeKeys=['actorId','auth','connectionEpoch','consentEpoch','pageToken','warId','opponentId','kickoff','preview','revision'];
 function remember(s,ff,rows,observed){
  if(!rows.length){memory.previous=null;return;}
  memory.previous={scope:Object.fromEntries(scopeKeys.map(k=>[k,s[k]])),key:ff.cacheScope,epoch:ff.combatEpoch,observed,
   rows:rows.slice(0,3).map(({id,name,ff})=>({id,name,ff}))};
 }
 function lastSeen(s,base,wait){
  const saved=memory.previous;
  if(!saved||!wait)return base;
  const f=readFF();
  if(!f?.enabled||!f.consent||f.cacheScope!==saved.key||f.combatEpoch!==saved.epoch||
     !fresh(saved.observed,s.now,180000)||!scopeKeys.every(k=>saved.scope[k]===s[k])){
   memory.previous=null;return base;
  }
  return {...base,safe:false,previous:saved.rows,age:Math.floor((s.now-saved.observed)/1000)};
 }
 let viewerWait=null,rosterWait=null;
 function waiting(wait,now){
  if(!wait||wait.until<=now)return '';
  return wait.label+' '+Math.ceil((wait.until-now)/1000)+'s';
 }
 let backup=null,cursor=null,lastChecked=null,hospitalWatch=null,shown=null,changed=null;
 let muted=new Set(),owner=null,board=null,nextRead=0,op=null,config={},mode,trail=[],proof=null,ffDue=0,error='',lastOpen=0;
 const get=(key,tab=false)=>{try{return io.read(key,tab);}catch{return null;}};
 const set=(key,value,tab=false)=>{try{io.write(key,value,tab);}catch{}};
 const slot=(s,kind)=>'fs-aa-war-'+kind+'-'+s.actorId;
 function sync(){
  const s=current();
  if(!s||!id(s.warId)||!id(s.opponentId)||!fresh(s.warAt,s.now,s.preview?360000:600000)||
     s.preview&&(!Number.isSafeInteger(s.kickoff)||s.kickoff<=s.now))return null;
  if(!owner||['actorId','warId','opponentId','auth','epoch','revision','preview','kickoff','pageToken'].some(k=>owner[k]!==s[k])){
   owner={...s};viewerWait=rosterWait=null;backup=cursor=shown=changed=lastChecked=hospitalWatch=null;nextRead=ffDue=lastOpen=0;board=op=proof=null;error='';
   const local=get(slot(s,'settings'))||{},saved=get(slot(s,'mode')),last=get(slot(s,'trail'),true);
   const hidden=get(slot(s,'hidden'));
   muted=new Set(hidden?.war===s.warId&&Array.isArray(hidden.ids)?hidden.ids.filter(id).slice(0,250):[]);
   mode=!s.preview&&saved?.war===s.warId&&modes.includes(saved.mode)?saved.mode:'war';
   config=Object.fromEntries(Object.entries(choices).map(([k,v])=>[k,v.includes(local[k])?local[k]:v[0]]));
   trail=!s.preview&&last?.war===s.warId&&Array.isArray(last.rows)?last.rows.slice(-25):[];
   // A stored opponent never supplies a target or authorises a reservation.
  }
  return s;
 }
 function update(key,value){
  const s=sync();if(!s)return false;
  backup=shown=changed=null;memory.previous=null;
  if(s.preview){
   if(key==='cycle'){
    const v=view(s.actorId,value?.skips);
    if(value?.war!==s.warId||v?.target?.id!==value?.target||v.ready.length<2)return false;
    cursor=v.ready[1].id;return true;
   }
   if(!['strategy','activity','wins','hospital','efficiency'].includes(key))return false;
   cursor=null;
  }
  if(key==='hide'||key==='restore'){
   if(mode!=='war'||value?.war!==s.warId)return false;
   if(key==='hide'){
    if(!id(value.target)||view(s.actorId,value.skips).target?.id!==value.target)return false;
    muted.add(value.target);
   }else muted.clear();
   set(slot(s,'hidden'),{war:s.warId,ids:[...muted]});return true;
  }
  if(key==='mode'){
   if(!modes.includes(value))return false;
   hospitalWatch=null;mode=value;set(slot(s,'mode'),{war:s.warId,mode});nextRead=0;
  }else{
   if(!Object.hasOwn(choices,key))return false;
   if(key==='hospital')hospitalWatch=null;
   const values=choices[key];config={...config,[key]:values[(values.indexOf(config[key])+1)%values.length]};
   if(!s.preview)set(slot(s,'settings'),config);
   else if(key==='hospital'||key==='wins'||key==='efficiency')set(slot(s,'settings'),{...get(slot(s,'settings')),[key]:config[key]});
  }
  return true;
 }
 const live=(s,token)=>{const a=sync();return !!a&&owner===token&&s.pageToken===a.pageToken;};
 const send=(s,action,fields,ok)=>request('attack-outside-targets','POST',s.auth,{version:1,action,warId:s.warId,...fields},ok);
 function valid(b,s){
  return !!s&&b?.version===1&&b.actorId===s.actorId&&b.warId===s.warId&&b.opponentId===s.opponentId&&
   fresh(b.at,s.now,s.preview?90000:60000)&&fresh(b.observed,s.now,s.preview?120000:360000)&&Array.isArray(b.rows)&&b.rows.length<=250&&
   b.rows.every(r=>id(r?.id)&&r.id!==s.actorId&&typeof r.name==='string'&&typeof r.online==='boolean'&&
    [r.hits,r.wins,r.losses,r.until].every(n=>Number.isSafeInteger(n)&&n>=0))&&new Set(b.rows.map(r=>r.id)).size===b.rows.length;
 }
 function held(s){
  const target=page().target;
  const item=trail.findLast(r=>r?.id===target&&fresh(r.at,s.now,30000));
  return item&&/^[a-f0-9]{32}$/.test(item.ticket)?item:null;
 }
 function finish(s){
  const item=held(s);
  if(!item||item.done||page().state!=='finished')return;
  item.done=true;
  const token=owner;
  void send(s,'war-finish',{target:item.id,ticket:item.ticket},()=>live(s,token)).catch(()=>{});
  nextRead=0;
 }
 // The first successful snapshot sets a silent baseline. Later alerts require
 // current eligibility, a focused page and durable deduplication before vibration.
 function checkRetal(s){
  if(mode!=='war'||!valid(board,s)||lastChecked===board.at)return;
  const baseline=lastChecked===null||s.now-lastChecked>60000;
  const r=view(s.actorId,readSkips())?.retal;
  lastChecked=board.at;
  if(!r)return;
  const key=slot(s,'buzz'),actorId=s.actorId,targetId=r.id;
  const opportunity={id:[s.warId,targetId,r.retaliationUntil].join('-'),actorId,targetId,verified:true,at:board.at,until:r.retaliationUntil};
  const previous=io.read(key);
  if(previous?.seen?.some(v=>v?.id===opportunity.id))return;
  const {state,effect}=retaliationHaptic({now:s.now,actor:{id:actorId,authorized:true,authorizationAt:s.authorizationAt},
   opportunity,preferences:s.preferences,baseline,previous,limits:{authorizationMs:60000,retaliationMs:60000},
   view:{state:'ready',queueMode:'retaliation',icon:'hospital',targetId},capability:{foreground:s.foreground,vibration:typeof io.vibrate==='function'}});
  if(!state?.seen.some(e=>e.id===opportunity.id))return;
  io.write(key,state);
  if(effect&&live(s,owner)&&io.read(key)?.seen?.some(e=>e.id===opportunity.id))io.vibrate(effect.pattern);
 }
 // A timer alone never proves a discharge. Compare two authenticated,
 // focused snapshots and require the opponent to pass all current filters.
 function checkHospital(s){
  if(mode!=='war'||config.hospital!=='On'||!s?.foreground||!fresh(s.authorizationAt,s.now,60000)||
     !valid(board,s)||!fresh(board.observed,s.now,120000)||typeof io.vibrate!=='function'){
   hospitalWatch=null;return;
  }
  if(hospitalWatch?.at===board.at)return;
  const previous=hospitalWatch,v=view(s.actorId,readSkips());
  hospitalWatch={at:board.at,observed:board.observed,scope:proof?.scope,page:s.pageToken,
   waiting:new Map(v.soon.map(t=>[t.id,t.until]))};
  if(!previous|| !fresh(previous.at,s.now,s.preview?90000:60000)||previous.page!==s.pageToken||previous.scope!==proof?.scope||
     previous.observed>board.observed||!(s.preview?v.canVisit:v.safe))return;
  // A stale hospital row can disappear at its deadline before the next
  // roster observation. Keep that watch briefly, never infer availability.
  for(const [target,until] of previous.waiting){
   if(!hospitalWatch.waiting.has(target)&&!v.ready.some(t=>t.id===target)&&
      s.now>=until&&s.now-until<45000&&board.observed<=until)hospitalWatch.waiting.set(target,until);
  }
  if(previous.observed===board.observed)return;
  const opened=v.ready.filter(t=>previous.waiting.has(t.id)).map(t=>t.id+'-'+previous.waiting.get(t.id));
  if(!opened.length)return;
  const key=slot(s,'releases'),old=io.read(key);
  const seen=old?.war===s.warId&&Array.isArray(old.seen)?old.seen:[];
  if(opened.every(n=>seen.includes(n)))return;
  const token=owner;
  io.write(key,{war:s.warId,seen:[...new Set([...seen,...opened])].slice(-250)});
  const saved=io.read(key);
  if(saved?.war===s.warId&&opened.every(n=>saved.seen.includes(n))&&live(s,token))io.vibrate([85]);
 }
 let finishedPage=null;
 async function tick(){
  const s=sync();if(!s){hospitalWatch=null;return;}
  if(!s.preview)finish(s);
  if(op||mode!=='war')return;
  // Refresh once per confirmed finish on the next foreground tick. Keep
  // the usable backup while the budgeted read runs. Respect retry windows.
  const info=page();
  const finished=info.state==='finished'&&id(info.target)?s.pageToken+':'+info.target:null;
  if(info.state==='active'||info.state==='idle')finishedPage=null;
  const afterFight=!!finished&&finished!==finishedPage&&!waiting(rosterWait,s.now)&&!error;
  if(afterFight){finishedPage=finished;nextRead=0;}
  const token=owner,job={};op=job;
  const ok=()=>live(s,token)&&op===job&&mode==='war';
  try{
   if(s.now>=nextRead){
    nextRead=s.now+(s.preview?60000:15000);
    if(s.preview&&!prepare(s.actorId)){error='Check FFScouter';nextRead=s.now+5000;return;}
    const b=s.preview?await io.preview(s,ok,false,afterFight):await send(s,'war-board',{},ok);
    if(!ok())return;
    if(!valid(b,sync()))throw Error('Board unavailable');
    if(memory.previous){
     // Drop withdrawn, hospitalised or reserved players on the next board.
     const present=new Set(b.rows.filter(r=>!r.until).map(r=>r.id));
     memory.previous.rows=memory.previous.rows.filter(t=>present.has(t.id));
     if(!memory.previous.rows.length)memory.previous=null;
    }
    // Reusing a prepared roster must not restart its refresh window.
    if(s.preview)nextRead=Math.min(nextRead,b.at+60000,b.observed+90000);
    board=b;rosterWait=null;error='';refresh();
   }
   if(!board?.rows.length||s.now<ffDue||s.preview&&!valid(board,sync()))return;
   ffDue=s.now+30000;
   if(!prepare(s.actorId)) {error='Check FFScouter';return;}
   const f=readFF();
   if(!f?.cacheScope||!f.enabled||!f.consent){error='Check FFScouter';return;}
   const same=()=>ok()&&readFF()?.cacheScope===f.cacheScope;
   viewerWait=null;
   const at=await verify(same,(message,until)=>{
    if(!same())return;
    error=message;
    // Use the shared governor's actual deadline. A board refresh must
    // neither cancel the wait nor postpone verification by another 30s.
    if(['API budget','Torn limit'].includes(message)&&Number.isSafeInteger(until)&&until>s.now){
     ffDue=until;
     viewerWait={label:message==='API budget'?'Retry in':'Torn limit',until};
    }
   },true);
   if(!same())return;
   if(!at){proof=null;if(!viewerWait)memory.previous=null;return;}
   proof={at,scope:f.cacheScope};error='';
   if(!f.busy&&s.now>=f.cooldownUntil){
    ffDue=s.now+60000;
    await offer({actorId:s.actorId,ids:board.rows.map(t=>t.id),key:f.key,cacheScope:f.cacheScope,combatEpoch:f.combatEpoch,live:same});
   }else ffDue=Math.max(s.now+2000,f.cooldownUntil);
  }catch(e){
   if(ok()){
    if([401,403,409].includes(e?.status)){board=null;memory.previous=null;}
    error=e?.status===429?'Retrying later':s.preview?'Roster unavailable':'Checking war';
    nextRead=s.now+30000;
    if((e?.status===429||s.preview&&(typeof e?.cooldownActive==='boolean'||[5,14].includes(e?.apiCode)))){
     const delay=Number.isFinite(e.retryDelayMs)&&e.retryDelayMs>0?e.retryDelayMs:30000;
     nextRead=sync().now+Math.max(1000,Math.ceil(delay));
     rosterWait={label:e.cooldownActive===false?'Roster in':s.preview?'Torn limit':'Retry in',until:nextRead};
    }
   }
  }finally{
   if(op===job){
    op=null;
    if(live(s,token)){
     refresh();
     if(!s.preview){
      try{checkRetal(sync());}catch{}
     }
     try{checkHospital(sync());}catch{}
    }
   }
  }
 }
 function view(actor,skips=[]){
  const s=sync();if(!s||actor!==s.actorId)return null;
  const info=page(),active=info.state==='active',safe=info.ordinary||info.state==='unknown'&&info.navigationOnly===true&&info.reason==='energy-refused'||['idle','finished'].includes(info.state);
  const warning=(valid(board,s)&&board.order)||s.order;
  const wait=waiting(rosterWait,s.now)||waiting(viewerWait,s.now);
  const base={mode,config,hidden:muted.size,summary:valid(board,s)?board.summary:null,war:s.warId,warning:['hold','stack','travel','turtle'].includes(warning)?warning.toUpperCase():'',
   current:info.state==='finished'?null:trail.findLast(r=>r?.id===info.target&&fresh(r.at,s.now,600000)&&['Hospitalise','Mug','Leave'].includes(r.finish))?.finish,ready:[],soon:[],safe:!!safe,active,reason:wait||error||'Checking war'};
  if(mode!=='war')return base;
  if(s.preview){
   Object.assign(base,{preview:true,opponentId:s.opponentId,safe:false,warning:'',current:null,
    reason:wait||error||'Checking roster',total:valid(board,s)?board.total:null});
   if(!valid(board,s))return lastSeen(s,base,wait);
  }
  if(wait)return lastSeen(s,base,wait);
  const watching=info.state==='idle'&&base.current&&id(info.target);
  if(!valid(board,s)){
   if(watching&&(board||error))base.risk='#'+info.target+' · War data unavailable';
   return base;
  }
  // Reconcile on the destination page even when navigation discarded the POST
  // response. A missing row or generic 409 alone never means 'teammate'.
  const visible=new Set(board.rows.map(t=>t.id)),reserved=new Set();
  base.reservations=[];
  if(Array.isArray(board.claimed)&&board.claimed.length<=250)for(const r of board.claimed){
   if(!id(r?.id)||visible.has(r.id)||reserved.has(r.id)||!Number.isSafeInteger(r.until)||
      r.until<=s.now||r.until>board.at+30000)continue;
   reserved.add(r.id);
   base.reservations.push({id:r.id,seconds:Math.ceil((r.until-s.now)/1000)});
  }
  base.reservations.sort((a,b)=>a.seconds-b.seconds||a.id-b.id);
  const claim=info.state==='idle'&&base.reservations.find(t=>t.id===info.target);
  if(claim){base.contested=claim.id;base.claimSeconds=claim.seconds;}
  const f=readFF();
  if(s.preview&&!board.rows.length)return {...base,reason:'None available'};
  if(!proof||!f?.enabled||!f.consent||proof.scope!==f.cacheScope||!fresh(proof.at,s.now,300000)||!(f.rows instanceof Map))
   return {...base,...(watching&&!claim&&(proof||error)?{risk:'#'+info.target+' · FF unconfirmed'}:{}),reason:wait||error||(!board.rows.length?'No opponents':'Checking FF')};
  const range=s.preferences.modes.war;
  const ceiling=s.maxFF??(range.minFF>=2?range.maxFF:2);
  base.ffRange=range.minFF===ceiling?'FF '+ceiling.toFixed(2)+' only':'FF '+range.minFF.toFixed(2)+'–'+ceiling.toFixed(2);
  const blocked=new Set([info.target,...muted]);
  for(const r of trail)if(fresh(r?.at,s.now,60000))blocked.add(r.id);
  for(const r of skips)if(r.actorId===actor&&r.mode==='war'&&r.until>s.now)blocked.add(r.targetId);
  const tips=results?.policy(actor,s.now);
  const scoped={...s,tips,order:warning,summary:board.summary};
  const {ready,soon}=rankWar(board.rows,f.rows,scoped,config,blocked);
  if(s.preview){
   // Rotate only the displayed list. No claims, notifications, live leases or persisted skips.
   const offset=ready.findIndex(t=>t.id===cursor);
   if(offset>0)ready.push(...ready.splice(0,offset));
  }
  // Hold only an ID across the fight boundary. A fresh ranking must still
  // contain the opponent before they can be displayed or opened.
  if(!id(info.target)||!active&&info.state!=='finished'||backup&&backup.fight!==info.target)backup=null;
  if(backup){
   const index=ready.findIndex(t=>t.id===backup.id);
   if(index<0)backup=null;
   else if(index>0)ready.unshift(...ready.splice(index,1));
  }
  if(safe&&!active&&ready.length&&io.departure){
   // The current page and temporary rotation are gone after navigation.
   // Reproject only the inert name. The next document decides eligibility.
   const following=s.preview&&(id(info.target)||cursor)?
    rankWar(board.rows,f.rows,scoped,config,new Set([ready[0].id])).ready[0]:ready[1];
   io.departure(s,ready[0],following);
  }
  if(active&&id(info.target)&&ready.length)backup={fight:info.target,id:ready[0].id};
  if(s.preview){
   remember(s,f,ready,board.observed);
   const seconds=soon.length?Math.ceil((soon[0].until-s.now)/1000):0;
   // Chain or Mug may have just used this member's shared FF batch.
   const missing=board.rows.some(t=>!f.rows.has(t.id));
   const retry=missing&&f.cooldownUntil>s.now?Math.ceil((f.cooldownUntil-s.now)/1000):0;
   return {...base,ready,soon,seconds,prepared:active?ready[0]:null,target:ready[0],retry,kickoff:s.kickoff,canVisit:!!safe&&!active&&ready.length>0,reason:error||(retry?'FF in '+retry+'s':
    missing?'FF pending':soon.length?'In hospital':'No FF match')};
  }
  // Explain a lost suggestion only from this verified snapshot. A missing
  // row is ambiguous, and a stale hospital deadline cannot prove recovery.
  function risk(target){
   if(reserved.has(target))return 'Reserved by teammate';
   const t=board.rows.find(r=>r.id===target);
   if(!t)return 'No longer listed';
   if(t.until>s.now)return 'In hospital';
   return eligibility(t,f.rows.get(target),scoped,new Set(String(s.preferences.outsideTargets?.blacklist||'').split(',').map(Number)));
  }
  if(watching&&!claim){
   const reason=risk(info.target);
   if(reason)base.risk='#'+info.target+' · '+reason;
  }
  if(info.ordinary){
   if(shown&&shown!==ready[0]?.id&&!blocked.has(shown)&&risk(shown))changed={id:shown,at:s.now};
   shown=ready[0]?.id;
   if(changed){
    const reason=risk(changed.id);
    if(!fresh(changed.at,s.now,8000)||!reason||blocked.has(changed.id))changed=null;
    else base.risk='#'+changed.id+' · '+reason;
   }
  }else shown=changed=null;
  // Retal is a separate, expiring manual option. Never switch the main button.
  const rp=s.preferences.modes.retaliation;
  const retal=rp&&safe&&fresh(board.observed,s.now,120000)?ready.filter(t=>
   Number.isSafeInteger(t.retaliationUntil)&&s.now<t.retaliationUntil&&t.retaliationUntil<=board.at+300000&&
   t.ff>=rp.minFF&&t.ff<=rp.maxFF&&(t.ff<=2||rp.allowHard)&&
   (!(tips?.previous(t.id)||t.losses||t.previousLoss)||rp.allowRecentLoss)&&
   !skips.some(r=>r.actorId===actor&&r.mode==='retaliation'&&r.targetId===t.id&&r.until>s.now)
  ).sort((a,b)=>a.retaliationUntil-b.retaliationUntil||a.ff-b.ff)[0]:null;
  const seconds=soon.length?Math.ceil((soon[0].until-s.now)/1000):0;
  const early=!claim&&seconds&&seconds<=config.lead?soon[0]:null;
  const releases=soon.filter(t=>t.until-s.now<=30000).map(t=>({id:t.id,name:t.name,ff:t.ff,seconds:Math.ceil((t.until-s.now)/1000)}));
  // Keep a ready replacement visible during combat, even after a stalled
  // reservation. No early link, lease, navigation or hidden page load here.
  const prepared=active&&ready.length?ready[0]:null;
  remember(s,f,ready,board.observed);
  return {...base,prepared,ready,soon,seconds,early,releases,retal:retal?{...retal,remaining:Math.ceil((retal.retaliationUntil-s.now)/1000)}:null,target:ready[0]||(claim||watching&&base.risk?null:early),reason:error||(!board.rows.length?'No opponents':board.rows.every(t=>muted.has(t.id))?'All hidden':!board.rows.some(t=>f.rows.has(t.id))?'FF pending':range.minFF===ceiling?base.ffRange:'No FF match')};
 }
 // Before kickoff a manual tap only navigates. Re-rank against the current
 // match and selected row, without creating a live claim or a fight record.
 function visitMatched(actor,target,skips,war,opponent,kickoff,slot){
  if(!id(target)||!Number.isSafeInteger(slot)||slot<0||slot>=250)return false;
  const v=view(actor,skips),token=owner,s=sync();
  if(!s?.preview||owner!==token||!v?.preview||!v.canVisit||s.warId!==war||s.opponentId!==opponent||
     s.kickoff!==kickoff||v.ready[slot]?.id!==target||s.now-lastOpen<1500)return false;
  if(!openPage(target,actor))return false;
  backup=null;lastOpen=s.now;
  return true;
 }
 function open(actor,target,skips,war,early=false,retaliation=false){
  const v=view(actor,skips),s=sync(),pick=retaliation?v?.retal:early?v?.early:v?.target;
  if(!s||s.preview||!v?.safe||s.warId!==war||mode!=='war'||!id(target)||pick?.id!==target||s.now-lastOpen<1500)return false;
  const token=owner;
  // Dispatch the browser navigation first. Never await the claim or retry a click.
  if(!openPage(target,actor))return false;
  backup=shown=changed=null;lastOpen=s.now;
  const item={id:target,at:s.now,finish:retaliation?'Hospitalise':pick.finish};
  try{item.ticket=io.ticket();}catch{}
  trail=[...trail.slice(-24),item];set(slot(s,'trail'),{war:s.warId,rows:trail},true);
  if(item.ticket)try{void send(s,'war-pick',{target,ticket:item.ticket},()=>live(s,token)).catch(e=>{
   if(e?.status===409&&live(s,token)&&trail.at(-1)===item)nextRead=0;
  });}catch{}
  return true;
 }
 return {view,tick,open,visitMatched,update,mode:()=>sync()?mode:null};
}
module.exports={rankWar,createWarQueue,estimateWar};
