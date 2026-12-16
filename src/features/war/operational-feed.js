 // One operational request for both consumers, scoped to session, war and
 // access level. Reuse a completed envelope only for a short overlap window.
 let fsOperationalRead={key:'',at:0,pending:null,data:null};
 async function fsReadOperationalFeed(auth,scope){
  const context=fsNativeCombatKey(),access=fsDashboardReadScope(auth,'war-native-combat'),revision=featureCacheRevision,key=context&&access&&auth===session?.token?JSON.stringify([context,scope,access,revision]):'';
  if(!key)return null;
  if(fsOperationalRead.key!==key)fsOperationalRead={key,at:0,pending:null,data:null};
  const state=fsOperationalRead,now=Date.now();
  if(state.pending)return state.pending;
  if(state.data&&now>=state.at&&now-state.at<10000)return state.data;
  state.pending=(async()=>{
   try{
    const r=await v3('war-native-combat?view=operational&scope='+scope,'GET',auth);
    if(fsOperationalRead!==state||fsNativeCombatKey()!==context||auth!==session?.token||access!==fsDashboardReadScope(auth,'war-native-combat')||revision!==featureCacheRevision)return null;
    if(r?.operationalVersion!==1||r.contributionScope!==scope||r.phase?.warId!==verified.war.warId||r.phase?.opponentId!==verified.war.opponentId||!Number.isFinite(r.asOf)||r.asOf>Date.now()||Date.now()-r.asOf>60000)return null;
    state.data=r;state.at=Date.now();return r;
   }catch{return null;}
  })();
  try{return await state.pending;}finally{state.pending=null;}
 }
 async function fsPollNativeImpact(){
  const key=fsNativeImpactKey(),now=Date.now();
  if(key!==fsNativeImpact.key){fsNativeImpact={key,at:0,rows:new Map()};fsNativeSkullsOnly=false;}
  if(!key||document.hidden||fsNativeImpactBusy||now-fsNativeImpact.at<60000||!fsCombatPref('native')||document.getElementById('wsnw-toolbar')||!/^#\/war(?:\/|$)/i.test(location.hash||'')||!document.querySelector('.faction-war ul.members-list > li.your'))return;
  const warId=verified.war.warId,auth=session.token,all=canViewWarReadiness(verified);
  fsNativeImpactBusy=true;fsNativeImpact.at=now;
  try{
   const scope=all?'all':'members',shared=await fsReadOperationalFeed(auth,scope);
   if(fsNativeImpactKey()!==key)return;
   const response=shared?.contributionStatus==='available'?shared:await v3('war-contribution?scope='+scope,'GET',auth);
   if(fsNativeImpactKey()!==key)return;
   if(response?.phase?.warId!==warId||!Array.isArray(response?.contribution?.rows))throw Error('Contribution unavailable');
   fsNativeImpact.rows=new Map(response.contribution.rows.filter(p=>validId(Number(p.id))).map(p=>[Number(p.id),p]));
  }catch{if(fsNativeImpactKey()===key)fsNativeImpact.rows=new Map();}
  finally{fsNativeImpactBusy=false;if(fsNativeImpactKey()===key)fsSyncNativeCombat();}
 }
