 // Fixed-score forecast using WarStaxx's discrete hourly standard-decay model.
 const fsFinishHour=3600000;
 function fsFixedWarFinish(start,net,opening,now){
  if(!Number.isFinite(start)||start<=0||now<start||!Number.isFinite(net)||!Number.isFinite(opening)||opening<=0)return {text:'Awaiting target'};
  if(net===0)return {text:'Tied'};
  const gap=Math.abs(net),steps=Math.max(0,Math.floor((now-start)/fsFinishHour)-23);
  if(gap>=opening*Math.max(0,100-steps)/100)return {text:'Checking result'};
  const needed=Math.max(steps+1,Math.ceil((opening-gap)*100/opening-1e-9));
  return {side:net>0?'Win':'Loss',end:start+(23+needed)*fsFinishHour};
 }
 // Rate evidence comes from timestamped official scores, never repaint ticks.
 function fsWarPaceSamples(samples,score,at,now){
  const H=3600000;
  let rows=samples.filter(p=>p.at>=now-30*60000&&p.at<=now);
  if(!score||!Number.isFinite(at)||at>now||now-at>120000||![score.ours,score.theirs].every(v=>Number.isFinite(v)&&v>=0))return rows;
  const prev=rows.at(-1);
  if(prev&&at<=prev.at)return rows;
  if(prev&&(at-prev.at>5*60000||score.ours<prev.ours||score.theirs<prev.theirs))rows=[];
  return [...rows,{at,ours:score.ours,theirs:score.theirs}].slice(-32);
 }
 function fsWarPace(samples,now,snapshot){
  const a=samples[0],b=samples.at(-1);
  if(!a||!b||samples.length<3||b.at-a.at<10*60000||now<b.at||now-b.at>120000||!snapshot||snapshot.ours<b.ours||snapshot.theirs<b.theirs)return null;
  const hours=(b.at-a.at)/3600000,ours=(b.ours-a.ours)/hours,theirs=(b.theirs-a.theirs)/hours;
  if(![ours,theirs].every(Number.isFinite))return null;
  return {ours,theirs,net:ours-theirs,minutes:Math.floor((b.at-a.at)/60000)};
 }
// Shared samples arrive on the existing combat poll, independent of archive totals.
 function fsSharedWarPace(shared,now,snapshot,localRows=[]){
  const p=shared;
  if(!p||p.source!=='CoreStaxx'||!snapshot||![p.ours,p.theirs].every(v=>Number.isFinite(v)&&v>=0)||!Number.isFinite(p.net)||Math.abs(p.net-(p.ours-p.theirs))>1e-6||!Number.isSafeInteger(p.samples)||p.samples<3||!Number.isFinite(p.at)||!Number.isFinite(p.from)||p.from>p.at||p.at-p.from<600000||p.at-p.from>1800000||!Number.isSafeInteger(p.minutes)||p.minutes!==Math.floor((p.at-p.from)/60000)||p.at>now||now-p.at>420000||now-p.from>2220000||![p.last?.ours,p.last?.theirs].every(v=>Number.isFinite(v)&&v>=0)||snapshot.ours<p.last.ours||snapshot.theirs<p.last.theirs)return null;
  if(localRows.some(r=>r.at>=p.at&&(r.ours<p.last.ours||r.theirs<p.last.theirs)))return null;
  return p;
 }
 // Find the earliest signed lead crossing on continuous score growth with
 // discrete hourly target reductions. Six hours limits long extrapolations.
 function fsPaceWarFinish(start,net,opening,now,rate){
  const H=3600000;
  if(![start,net,opening,now,rate].every(Number.isFinite)||start<=0||now<start||opening<=0)return null;
  const limit=now+6*H;
  const gap=t=>net+rate*(t-now)/H;
  const target=t=>opening*Math.max(0,100-Math.max(0,Math.floor((t-start)/H)-23))/100;
  if(Math.abs(net)>=target(now)&&net!==0)return null;
  let cursor=now;
  while(cursor<=limit){
   const g=gap(cursor),threshold=target(cursor);
   if(g!==0&&Math.abs(g)>=threshold)return {side:g>0?'Win':'Loss',end:Math.ceil(cursor)};
   const next=Math.max(start+24*H,start+(Math.floor((cursor-start)/H)+1)*H);
   const until=Math.min(limit,next);
   if(rate!==0){
    const sign=Math.sign(rate),cross=cursor+(sign*threshold-g)*H/rate;
    if(cross>=cursor&&cross<=until&&Math.abs(gap(cross))>0)return {side:sign>0?'Win':'Loss',end:Math.ceil(cross)};
   }
   if(until===limit)break;
   cursor=until;
  }
  return null;
 }
 function fsFinishElapsed(node){
  const t=node?.textContent?.trim()||'';if(!t||t.length>45)return null;
  let m=t.match(/^(\d{1,3})\s*:\s*(\d{1,2})\s*:\s*(\d{2})\s*:\s*(\d{2})$/);
  if(!m&&node.children.length===4){const p=[...node.children].map(e=>e.textContent.trim());if(p.every(v=>/^\d{1,2}$/.test(v)))m=['',...p];}
  if(!m&&/^\d{8}$/.test(t)&&/time|duration|elapsed/i.test(node.className||node.parentElement?.className||''))m=t.match(/^(\d{2})(\d{2})(\d{2})(\d{2})$/);
  if(!m)return null;const [d,h,min,sec]=m.slice(1).map(Number);return h<24&&min<60&&sec<60?((d*24+h)*60+min)*60+sec:null;
 }
