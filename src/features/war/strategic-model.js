let strategicDays=7;
function strategicWarMetrics(m){
 const count=n=>Number.isFinite(n)&&n>=0?n:null,wins=count(m.wins),conceded=count(m.conceded),outgoing=count(m.outgoing),incoming=count(m.incoming),knownEnergy=count(m.knownEnergy),unknownEnergy=count(m.unknownEnergy);
 return {wins,conceded,outgoing,incoming,knownEnergy,unknownEnergy,net:wins!==null&&conceded!==null?wins-conceded:null,winShare:wins!==null&&outgoing>0&&wins<=outgoing?wins/outgoing:null};
}
function strategicWarMatches(m,filter){return filter==='all'||(filter==='outgoing'?m.outgoing>0:filter==='conceded'?m.conceded>0:filter==='energy-gap'?m.unknownEnergy>0||m.knownEnergy===null:filter==='net-negative'?m.net!==null&&m.net<0:false);}
function strategicWarCompare(a,b,key,reverse=false){
 const name=()=>String(a.name||a.player||a.opponent).localeCompare(String(b.name||b.player||b.opponent))||(a.player||a.opponent)-(b.player||b.opponent);
 if(key==='name')return (reverse?-1:1)*name();const x=strategicWarMetrics(a)[key],y=strategicWarMetrics(b)[key],ax=Number.isFinite(x),by=Number.isFinite(y);return ax!==by?(ax?-1:1):ax&&x!==y?(reverse?x-y:y-x):name();
}
function warColumnPreset(key){
 const groups={overview:['name','wins','conceded','net','winShare'],encounters:['name','outgoing','incoming','wins','conceded'],energy:['name','knownEnergy','unknownEnergy','outgoing'],all:['name','wins','conceded','outgoing','incoming','net','winShare','knownEnergy','unknownEnergy']};
 return groups[key]||groups.overview;
}
function warSortHeader(th,label,key,active,reverse,action){
 th.scope='col';const asc=key==='name'?!reverse:reverse;
 th.setAttribute('aria-sort',key===active?(asc?'ascending':'descending'):'none');
 return button(label+(key===active?(asc?' \u2191':' \u2193'):''),th,action);
}
