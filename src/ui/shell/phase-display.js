const phaseName=p=>({event:'Seasonal',training:'Peacetime',peace:'Peacetime',preparation:'Stacking',stacking:'Stacking',war:'War',recovery:'Peacetime',unknown:'Unknown'})[p]||'Unknown';
const phaseColor=p=>({event:'#a7f3d0',training:'#4ade80',peace:'#4ade80',preparation:'#fbbf24',stacking:'#fbbf24',war:'#f87171',recovery:'#4ade80',unknown:'#94a3b8'})[p]||'#94a3b8';
function phaseCountdown(next,now=Date.now()){
 if(!next||!Number.isFinite(next.at)||next.at<=now)return '';
 const minutes=Math.ceil((next.at-now)/60000),days=Math.floor(minutes/1440),hours=Math.floor(minutes%1440/60),mins=minutes%60;
 return phaseName(next.phase)+' in '+(days?days+'d ':'')+(hours?hours+'h ':'')+mins+'m (planned)';
}
function tctResetAt(now=Date.now()){return (Math.floor(now/86400000)+1)*86400000}
function countdownText(at,now=Date.now()){
 if(!Number.isFinite(at))return '\u2014';
 const sec=Math.max(0,Math.ceil((at-now)/1000)),h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;
 return [h,m,s].map(n=>String(n).padStart(2,'0')).join(':');
}

// Display modes are separate from the faction schedule and tactical advice.
function fsHeaderOperatingMode(mode){
 if(['preparing','stacking'].includes(mode))return 'Stacking';
 if(mode==='war')return 'War';
 return mode==='normal'?'Peacetime':'Checking status';
}
