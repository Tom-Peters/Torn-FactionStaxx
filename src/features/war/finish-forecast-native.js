 let fsFinishAnchor=null,fsFinishSearchAt=0,fsFinishPage='',fsFinishKey='',fsFinishOpening=null,fsFinishOpeningConfirmed=false,fsFinishPaceSamples=[],fsFinishSharedMomentum={key:'',data:null};
 function fsFindFinishAnchor(start,now){
  const page=location.pathname+location.search+location.hash;
  if(page!==fsFinishPage){fsFinishPage=page;fsFinishAnchor=null;fsFinishSearchAt=0;}
  const viewed=new URLSearchParams(location.search).get('ID');
  if(!/^\/factions\.php$/i.test(location.pathname)||(viewed&&Number(viewed)!==faction&&Number(viewed)!==verified?.war?.opponentId))return null;
  const matches=el=>{const elapsed=fsFinishElapsed(el);return elapsed!==null&&Math.abs(now-start-elapsed*1000)<=120000;};
  if(fsFinishAnchor?.box.isConnected&&fsFinishAnchor.box.contains(fsFinishAnchor.label)&&fsFinishAnchor.box.contains(fsFinishAnchor.clock)&&matches(fsFinishAnchor.clock))return fsFinishAnchor;
  fsFinishAnchor=null;if(now-fsFinishSearchAt<3000)return null;fsFinishSearchAt=now;
  const scope=document.querySelector('#mainContainer')||document.body,walker=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT);
  for(let t=walker.nextNode();t;t=walker.nextNode()){
   if(!/^\s*lead(?:\s*target(?:\s*[\d,]+\s*\/\s*[\d,]+)?)?\s*$/i.test(t.nodeValue))continue;
   const label=t.parentElement;if(!label.getClientRects().length||label.closest('#factionstaxx-root,#factionstaxx-status-host,#fsnw-chain-bubble,#warstaxx-root,script,style'))continue;
   for(let box=label,i=0;box&&i<9&&box!==scope&&box!==document.body;box=box.parentElement,i++){
    if(box.childElementCount>40||box.textContent.length>3500)break;
    if(!/lead\s*target/i.test(box.textContent))continue;
    const clock=[...box.querySelectorAll('*')].reverse().find(matches);
    if(clock){fsFinishAnchor={box,label,clock};return fsFinishAnchor;}
   }
  }
  return null;
 }
 function fsReadFinishNative(anchor,score){
  if(!anchor)return null;
  let shown=null;
  for(let el=anchor.label;el;el=el.parentElement){
   const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),parts=[];
   for(let t=walker.nextNode();t;t=walker.nextNode())parts.push(t.nodeValue);
   const m=parts.join(' ').match(/lead\s*target\s*([\d,]+)\s*\/\s*([\d,]+)/i);
   if(m){shown={block:el,lead:Number(m[1].replace(/,/g,'')),target:Number(m[2].replace(/,/g,''))};break;}
   if(el===anchor.box)break;
  }
  if(!shown||shown.target<=0)return null;
  let net=null,ours=null,theirs=null;
  const own=score?.ownName||'',enemy=score?.enemyName||verified?.war?.opponentName||'';
  // The verified opponent's exact name and the visible "vs" header determine
  // left/right orientation. Never infer which side leads from colour or layout.
  const normalize=v=>String(v||'').trim().replace(/\s+/g,' ').toLowerCase();
  const en=normalize(enemy),on=normalize(own);
  let enemyLeft=null;
  if(en)for(let box=anchor.box,depth=0;box&&box!==document.body&&depth<5;box=box.parentElement,depth++){
   if(box.textContent.length>3500)break;
   const sides=new Set();
   for(const el of [box,...box.querySelectorAll('div,span,h2,h3,h4,header,a')]){
    const t=normalize(el.textContent);if(!t||t.length>180)continue;
    const names=t.split(/\s+vs\.?\s+/);if(names.length!==2||!names[0]||!names[1])continue;
    if(names[0]===en&&names[1]!==en&&(!on||names[1]===on))sides.add(true);
    if(names[1]===en&&names[0]!==en&&(!on||names[0]===on))sides.add(false);
   }
   if(sides.size===1){enemyLeft=[...sides][0];break;}if(sides.size>1)break;
  }
  if(enemyLeft!==null)for(let row=shown.block.parentElement,depth=0;row&&anchor.box.contains(row)&&depth<5;row=row.parentElement,depth++){
   const nums=[...row.querySelectorAll('span,div,b,strong,p')].filter(el=>!el.childElementCount&&!shown.block.contains(el)&&/^[\d,]+$/.test(el.textContent.trim())&&el.getClientRects().length);
   const left=nums.filter(el=>el.compareDocumentPosition(shown.block)&Node.DOCUMENT_POSITION_FOLLOWING),right=nums.filter(el=>el.compareDocumentPosition(shown.block)&Node.DOCUMENT_POSITION_PRECEDING);
   const pairs=new Set();
   for(const l of left)for(const r of right){const a=Number(l.textContent.trim().replace(/,/g,'')),b=Number(r.textContent.trim().replace(/,/g,''));if(Math.abs(a-b)===shown.lead)pairs.add(a+':'+b);}
   if(pairs.size===1){const [a,b]=[...pairs][0].split(':').map(Number);ours=enemyLeft?b:a;theirs=enemyLeft?a:b;net=ours-theirs;break;}
   if(pairs.size>1)break;
  }
  const nativeSigned=net!==null;
  if(net===null&&score&&Math.abs(score.gap)===shown.lead){net=score.gap;ours=score.ours;theirs=score.theirs;}
  return {net,ours,theirs,target:shown.target,lead:shown.lead,nativeSigned};
 }
 function fsFinishOpeningChoice(opening,confirmed,nativeTarget,apiTarget,steps,factor){
  const valid=n=>Number.isFinite(n)&&n>0;
  if(steps===0){
   if(valid(nativeTarget))return {opening:nativeTarget,confirmed:true};
   if(valid(apiTarget))return {opening:apiTarget,confirmed:true};
  }
  if(confirmed||!valid(nativeTarget)||!(factor>0))return {opening,confirmed};
  if(valid(apiTarget)&&Math.abs(apiTarget*factor-nativeTarget)<=1)return {opening:apiTarget,confirmed:true};
  // An inferred opening target can drift as Torn rounds subsequent reductions.
  // Re-anchor only estimates, never an already confirmed opening target.
  if(!valid(opening)||Math.abs(opening*factor-nativeTarget)>1)return {opening:nativeTarget/factor,confirmed:false};
  return {opening,confirmed:false};
 }
 function fsFinishForecast(score,now){
  const w=verified?.war,key=fsLiveContext(),start=score?.start>0?score.start*1000:w?.startAt;
  if(!key||!Number.isFinite(start)||start<=0||now<start)return {text:'Awaiting war start'};
  if(key!==fsFinishKey){
   fsFinishKey=key;fsFinishOpening=null;fsFinishOpeningConfirmed=false;fsFinishAnchor=null;fsFinishSearchAt=0;fsFinishPaceSamples=[];
   try{const saved=JSON.parse(localStorage.getItem('fs-war-opening:'+faction+':'+w.warId)||'null');if(saved?.start===start&&Number.isFinite(saved.target)&&saved.target>0){fsFinishOpening=saved.target;fsFinishOpeningConfirmed=true;}}catch{}
  }
  const steps=Math.max(0,Math.floor((now-start)/fsFinishHour)-23),factor=Math.max(0,100-steps)/100;
  const native=fsReadFinishNative(fsFindFinishAnchor(start,now),score);
  const snapshot=fsFinishScoreChoice(score,native);
  const last=fsFinishPaceSamples.at(-1);
  const sampleAt=snapshot?.source==='native'?(last&&now-last.at<60000?last.at:now):score?.observedAt??fsLiveReads.score.observedAt;
  fsFinishPaceSamples=fsWarPaceSamples(fsFinishPaceSamples,snapshot,sampleAt,now);
  const shared=fsFinishSharedMomentum.key===fsNativeCombatKey()?fsSharedWarPace(fsFinishSharedMomentum.data,now,snapshot,fsFinishPaceSamples):null;
  const pace=fsWarPace(fsFinishPaceSamples,now,snapshot)??shared;
  const opening=fsFinishOpeningChoice(fsFinishOpening,fsFinishOpeningConfirmed,native?.target,score?.target,steps,factor);
  fsFinishOpening=opening.opening;fsFinishOpeningConfirmed=opening.confirmed;
  const result={snapshot,pace,target:native?.target??(fsFinishOpening?fsFinishOpening*factor:null),targetIsEstimated:native?.target==null&&steps>0,nextDecay:steps<100?start+(24+steps)*fsFinishHour:null};
  if(Number.isFinite(result.target)&&snapshot){result.oursNeeded=Math.max(0,Math.ceil(result.target-snapshot.gap));result.theirsNeeded=Math.max(0,Math.ceil(result.target+snapshot.gap));}
  if(native&&fsFinishOpening&&Math.abs(fsFinishOpening*factor-native.target)>1)return {...result,text:'Check war rules'};
  if(fsFinishOpening&&fsFinishOpeningConfirmed){try{const k='fs-war-opening:'+faction+':'+w.warId,v=JSON.stringify({start,target:fsFinishOpening});if(localStorage.getItem(k)!==v)localStorage.setItem(k,v);}catch{}}
  if(!fsFinishOpening)return {...result,text:'Awaiting lead target'};
  if(!snapshot)return {...result,text:'Checking score'};
  const fixed=fsFixedWarFinish(start,snapshot.gap,fsFinishOpening,now);
  const projected=pace&&fsFinishOpeningConfirmed&&fixed.text!=='Checking result'?fsPaceWarFinish(start,snapshot.gap,fsFinishOpening,now,pace.net):null;
  return {...result,...fixed,projected,source:snapshot.source,estimatedOpening:!fsFinishOpeningConfirmed};
 }
 function fsSharedOfficialScore(now){
  const shared=fsFinishSharedMomentum.key===fsNativeCombatKey()?fsFinishSharedMomentum.data:null,w=verified?.war;
  if(shared?.source!=='CoreStaxx'||!Number.isFinite(shared.at)||shared.at>now||now-shared.at>120000||!Number.isFinite(w?.startAt)||![shared.last?.ours,shared.last?.theirs].every(n=>Number.isFinite(n)&&n>=0))return null;
  const {ours,theirs}=shared.last;
  return {ours,theirs,gap:ours-theirs,start:w.startAt/1000,target:null,enemyName:w.opponentName||'',ownName:'',source:'CoreStaxx',observedAt:shared.at};
 }
 function fsFinishScoreChoice(score,native){
  if(native?.nativeSigned&&Number.isFinite(native.ours)&&Number.isFinite(native.theirs)&&Number.isFinite(native.net))return {ours:native.ours,theirs:native.theirs,gap:native.net,source:'native'};
  if(native&&(!score||Math.abs(score.gap)!==native.lead))return null;
  return score?{ours:score.ours,theirs:score.theirs,gap:score.gap,source:score.source||'api'}:null;
 }
 function fsWarFinishDate(end){
  if(!Number.isFinite(end)||end<=0)return '';
  const d=new Date(end);if(!Number.isFinite(d.getTime()))return '';
  const day=new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',weekday:'short',day:'numeric',month:'short'}).format(d);
  return day+' '+d.toISOString().slice(11,16)+' TCT';
 }
 function fsFinishShort(result,now){
  const duration=end=>{const m=Math.max(0,Math.ceil((end-now)/60000));return m>=60?Math.floor(m/60)+'h '+String(m%60).padStart(2,'0')+'m':m+'m';};
  const p=result.projected;
  if(p&&Number.isFinite(p.end)&&p.end>now)return {text:p.side+' ~'+duration(p.end)+' pace',side:p.side,mode:'pace'};
  if(Number.isFinite(result.end)&&result.end>now)return {text:result.side+' ~'+duration(result.end)+' held',side:result.side,mode:'held'};
  return {text:result.text==='Tied'?'Tied':result.text==='Checking result'?'Checking':'Unknown',side:null,mode:'unknown'};
 }
