 function fsNativeFlightCountdown(p,now,intel=null){
   const place=fsNativePlace(p);
   if(place.phase!=='flight')return null;
   const duration=at=>{const minutes=Math.max(0,Math.ceil((at-now)/60000)),h=Math.floor(minutes/60),m=minutes%60;return (h?h+'h ':'')+m+'m';};
   if(intel?.cachedFlight&&intel.destination===place.country&&intel.arrival.latest<=now)return 'Due / refresh';
   const a=fsNativeArrivalWindow(intel,place,now);
   if(a)return '~'+duration(a.earliest)+(Math.max(0,Math.ceil((a.earliest-now)/60000))!==Math.ceil((a.latest-now)/60000)?'-'+duration(a.latest):'');
   if(!Number.isFinite(p?.until)||p.until<=0)return null;
   if(p.until<=now)return 'Due / refresh';
   return '~'+duration(p.until);
  }
  function fsAvailabilityCountryGroups(entries,own,original){
  // Country headings must be unique. Availability-first now sorts players
  // inside each country instead of creating repeated non-contiguous headings.
  const grouped=new Map(),rank={ready:0,hospital:1,away:2,unavailable:3,unknown:4};
  for(const entry of entries){
   const key=entry.place.country;
   if(!grouped.has(key))grouped.set(key,[]);
   grouped.get(key).push(entry);
  }
  const best=rows=>Math.min(...rows.map(e=>rank[e.live.status]??4));
  return [...grouped].sort(([a,ar],[b,br])=>
   a===b?0:a===own?-1:b===own?1:a==='Unknown'?1:b==='Unknown'?-1:
   best(ar)-best(br)||a.localeCompare(b)
  ).map(([country,rows])=>[country,rows.sort((a,b)=>
   fsAvailabilityCompare(a.live,b.live,original.get(a.row)-original.get(b.row))||
   Number(a.place.phase==='flight')-Number(b.place.phase==='flight')
  )]);
 }
 function fsGroupNativeCountries(list,rows,source,friendly,now,isFriendly=false,impacts=null,availability=null,original=null){
  const self=fsNativePlace(friendly?.get(Number(identity?.id))),own=self.phase==='present'&&self.country!=='Unknown'&&!friendly?.get(Number(identity?.id))?.locationProvisional?self.country:null,firstCountry=isFriendly?'Torn':own;
  const groups=new Map();
  for(const row of rows){
   const p=source?.get(fsCombatRows.get(row)),place=fsNativePlace(p),key=place.country;
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push({row,p,place,live:availability?.get(row)||{status:p?.status||'unknown'}});
  }
  const byAvailability=!isFriendly&&fsNativeSort==='ready'&&availability&&original;
  const sorted=byAvailability?fsAvailabilityCountryGroups([...groups.values()].flat(),own,original):[...groups].sort(([a],[b])=>a===b?0:a===firstCountry?-1:b===firstCountry?1:a==='Unknown'?1:b==='Unknown'?-1:a.localeCompare(b));
  const rank=e=>e.place.phase==='flight'?3:e.p?.status==='ready'?0:e.p?.status==='hospital'?1:2;
  const time=e=>Number.isFinite(e.p?.until)&&e.p.until>now?e.p.until:Infinity;
  for(const [,entries] of sorted)if(!byAvailability&&(isFriendly||fsNativeSort==='torn'||fsNativeSort==='ready'||fsNativeSort==='release')){
   const enemyScore=fsLiveValue('score',now,120000)?.theirs;
   entries.sort((a,b)=>rank(a)-rank(b)||(isFriendly?fsNativeFriendlyCompare(a.row,b.row,impacts,enemyScore):0)||(time(a)===time(b)?0:time(a)-time(b)));
  }
  fsOrderNativeRows(list,sorted.flatMap(([,entries])=>entries.map(e=>e.row)));
  const desired=sorted.map(([key,entries])=>{
   const visible=entries.filter(e=>!e.row.classList.contains('fs-native-hidden'));
   const ready=visible.filter(e=>e.live.status==='ready'&&e.place.phase!=='flight').length;
   const inbound=visible.filter(e=>e.place.phase==='flight').length,cached=visible.filter(e=>e.p?.placeCached).length;
   const provisional=visible.filter(e=>e.p?.locationProvisional).length;
   const label=key+(key===own?' | YOU ARE HERE':'')+' \u00b7 '+visible.length+(visible.length!==entries.length?'/'+entries.length:'')+' players'+(ready?' \u00b7 '+ready+' okay':'')+(inbound?' \u00b7 '+inbound+' inbound':'')+(cached?' \u00b7 '+cached+' last seen':'')+(provisional?' \u00b7 '+provisional+' location checking':'');
   return {key,first:visible[0]?.row,shown:visible.length,label,own:key===own};
  }).filter(g=>g.shown>0);
  fsPatchCountryHeadings(list,desired);
 }
 // Keep the same heading nodes when counts, locations or visibility change.
 function fsPatchCountryHeadings(list,desired){
  const existing=new Map();
  for(const h of list.querySelectorAll(':scope > .fsnw-country-heading')){
   if(existing.has(h.dataset.country))h.remove();else existing.set(h.dataset.country,h);
  }
  for(const g of desired){
   let h=existing.get(g.key);existing.delete(g.key);
   if(!h){h=document.createElement('li');h.className='fsnw-country-heading';h.dataset.country=g.key;}
   if(h.textContent!==g.label)h.textContent=g.label;
   if(h.dataset.own!==String(g.own)){
    h.dataset.own=String(g.own);
    if(g.own){h.style.setProperty('border-left-color','#5bd9b2','important');h.style.setProperty('color','#b4ffe7','important');}
    else{h.style.removeProperty('border-left-color');h.style.removeProperty('color');}
   }
   if(h.parentNode!==list||h.nextElementSibling!==g.first)list.insertBefore(h,g.first);
  }
  for(const h of existing.values())h.remove();
 }
