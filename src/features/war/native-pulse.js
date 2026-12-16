 function fsPulseEnemy(status,hospital,intel,earned,match){
  const heavy=intel?.skullTarget||intel?.heavy==='assigned'||intel?.heavy==='potential'?true:intel?.heavy==='regular_coverage'||intel&&Object.hasOwn(intel,'skullTarget')&&intel.skullTarget===null?false:null;
  return {ready:status==='ready'?true:status==='unknown'?null:false,soon:status==='hospital'?(Number.isFinite(hospital?.seconds)?hospital.seconds>0&&hospital.seconds<=300:null):status==='unknown'?null:false,
   heavy:status==='ready'?heavy:status==='unknown'?null:false,scorers:Number.isFinite(earned)?earned>0:null,
   recommended:match?.recommended===true,recent:Number.isFinite(intel?.recentHits)?intel.recentHits>0:null};
 }
 // The two telemetry tiles count marked/captured observations, not unknown real-world totals.
 function fsObservedPulseCount(rows,key,feedAvailable=false){
  if(!rows.length)return {value:null,unknown:0,observed:false};
  const count=fsPulseCount(rows,key);
  if(key!=='heavy'&&key!=='recent')return {...count,observed:false};
  const known=rows.filter(x=>x[key]===true).length;
  if(!feedAvailable&&count.value===null)return {...count,observed:false};
  return {value:known,unknown:count.unknown,observed:true,partial:key==='recent'||count.unknown>0};
 }
 function fsObservedPulseLabel(count){return count.observed?String(count.value)+(count.partial?'*':''):fsPulseLabel(count);}
 function fsNativeEvidenceTone(match,history,estimate,stale,reservation,signal){
  if(signal?.blocked||reservation?.blocked===true||match?.tone==='reserved')return 'reserved';
  if(match?.tone==='avoid'||history?.lossStreak>=2||history?.losses>=3)return 'danger';
  if(!stale&&Number.isFinite(estimate?.ff)&&estimate.ff>4.5)return 'danger';
  if(match?.tone==='review'&&(history?.losses>0||/prior loss|recheck/i.test(match.label||'')))return 'review';
  if(!stale&&Number.isFinite(estimate?.ff)&&estimate.ff>3)return 'review';
  if(match?.target?.classification==='proven')return 'proven';
  if(history?.wins>0&&!history?.losses||match?.tone==='history'||match?.target?.classification==='possible')return 'history';
  if(match?.tone==='good'||match?.target?.classification==='estimated')return 'estimated';
  return '';
 }
 function fsPulseCount(rows,key){
  if(!rows.length)return {value:null,unknown:0};
  const value=rows.filter(x=>x[key]===true).length,unknown=rows.filter(x=>x[key]==null).length;
  return {value:unknown===rows.length?null:value,unknown};
 }
 function fsPulseLabel(count){return count.value===null?'?':count.unknown?(count.value>0?'>='+count.value:'?'):String(count.value);}
 function fsPulseSelfThreat(cache,now){
  if(!cache)return null;
  let count=0;
  for(const rows of cache.rows.values())for(const a of rows)if(!a.outgoing&&a.win&&a.at<=now&&now-a.at<=300000)count++;
  return count;
 }
 function fsNativeEnemyHeader(list){
  if(list.querySelector(':scope > .fsnw-enemy-legend'))return;
  const legend=make('li',null,null,'fsnw-enemy-legend');
  for(const [label,title] of [['STATUS','Native status / timer'],['SEEN','Last action'],['BSE','Estimated total battle stats'],['FF','Personal FFScouter fair fight'],['PTS','Official native war points'],['ATK OUT','Captured current-war outgoing attacks; dash means unknown']]){
   const cell=make('span',label,legend);cell.title=title;
  }
  list.prepend(legend);
 }
