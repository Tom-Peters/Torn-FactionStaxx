let ocDays=7,ocView='readiness',ocReadinessView=null;
function ocSnapshotFresh(data,now=Date.now()/1000){return data.fresh===true&&Number.isFinite(data.activeAt)&&now-data.activeAt>=0&&now-data.activeAt<=1800;}
function ocReadiness(crime,data,now=Date.now()/1000){
 const slots=Array.isArray(crime.slots)?crime.slots:[],occupied=slots.filter(s=>s.occupied===true).length,open=slots.filter(s=>s.occupied===false).length,unknown=slots.length-occupied-open,missing=slots.filter(s=>s.item&&s.occupied===true&&s.available===false).length,unknownItems=slots.filter(s=>s.item&&s.occupied===true&&s.available!==true&&s.available!==false).length;
 const status=String(crime.status||'').toLowerCase(),fresh=ocSnapshotFresh(data,now),expired=Number.isFinite(crime.expires)&&crime.expires<=now;
 const ready=fresh&&!expired&&status==='planning'&&Number.isFinite(crime.ready)&&crime.ready<=now&&slots.length>0&&occupied===slots.length&&missing===0&&unknownItems===0;
 const state=!fresh?'stale':expired?'expired':ready?'ready':open?'open':missing?'missing':unknown||unknownItems||!slots.length?'unknown':status==='planning'&&Number.isFinite(crime.ready)&&crime.ready>now?'waiting':'review';
 return {state,ready,open,occupied,unknown,missing,unknownItems,slots:slots.length,blocked:fresh&&!expired&&(missing>0||unknown>0||unknownItems>0||!slots.length)};
}
function ocPlanFresh(data,now=Date.now()/1000){const p=data?.optimisation;return p?.status==='ok'&&Number.isFinite(p.asOf)&&Number.isFinite(p.validUntil)&&now>=p.asOf&&now<p.validUntil;}
function ocReadinessSignature(data,now=Date.now()/1000){return JSON.stringify([ocSnapshotFresh(data,now),...(data.optimisation?[ocPlanFresh(data,now)]:[]),...(data.crimes||[]).map(c=>ocReadiness(c,data,now).state)]);}
function ocSuccessRate(row){return Number.isSafeInteger(row.completed)&&row.completed>0&&Number.isSafeInteger(row.success)&&row.success>=0&&row.success<=row.completed?row.success/row.completed:null;}
function ocHistoryCompare(a,b,key,reverse=false){const metric=r=>key==='rate'?ocSuccessRate(r):r[key],x=metric(a),y=metric(b),ax=Number.isFinite(x),by=Number.isFinite(y);return ax!==by?(ax?-1:1):ax&&x!==y?(reverse?x-y:y-x):String(a.name).localeCompare(String(b.name));}
function fsOCDistribution(parent,label,entries,total){
 const block=make('div',null,parent,'fs-oc-distribution-block');make('strong',label,block);
 const valid=Number.isFinite(total)&&total>0&&entries.every(e=>Number.isFinite(e[1])&&e[1]>=0)&&entries.reduce((n,e)=>n+e[1],0)===total;
 if(valid){const bar=make('div',null,block,'fs-prize-segments');bar.setAttribute('aria-hidden','true');for(const [,n,colour] of entries){const segment=make('span',null,bar);segment.style.width=(100*n/total)+'%';segment.style.background=colour;}}
 const grid=make('div',null,block,'fs-prize-grid');for(const [name,n,colour] of entries){const cell=make('div',null,grid,'fs-prize-place');cell.style.setProperty('--fs-prize-colour',colour);make('small',name,cell);make('strong',fmt(n),cell);}
 make('small',Number.isFinite(total)?fmt(total)+' total captured records':'Total unknown',block,'sx-caption');
}
