const phaseName=p=>({event:'Event Time',training:'Training',peace:'Peacetime',preparation:'War preparation',war:'Ranked war',recovery:'Recovery',unknown:'Unknown'})[p]||'Unknown';
const phaseColor=p=>({event:'#a7f3d0',training:'#4ade80',peace:'#38bdf8',preparation:'#60a5fa',stacking:'#fbbf24',war:'#f87171',recovery:'#a78bfa',unknown:'#94a3b8'})[p]||'#94a3b8';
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
 if(['preparing','stacking','war'].includes(mode))return 'War';
 return mode==='normal'?'Peacetime':'Checking status';
}
