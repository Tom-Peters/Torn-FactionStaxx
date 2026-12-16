function syncProfile(){
 const player=profileId();
 if(document.hidden||!mayProfile(player)){if(profileHost)clearProfile();return}
 if(profileHost?.isConnected&&profilePlayer===player)return;
 clearProfile();profilePlayer=player;profileDays=7;
 const anchor=document.querySelector('#mainContainer .content-wrapper')||document.querySelector('#mainContainer')||document.querySelector('main')||document.body;
 profileHost=make('section',null,null,'staxx-v2');profileHost.id='factionstaxx-profile-intel';
 profileHost.style.cssText='margin:8px 0;max-width:100%;clear:both;position:relative;';
 const card=make('div',null,profileHost,'sx-card');card.style.cssText='border:1px solid #396e93;background:#08192d;padding:10px;';
 const head=make('div',null,card,'sx-row fs-native-profile-head');
 const brand=make('div',null,head);make('strong','FactionStaxx',brand,'fs-native-brand');make('div','Profile intelligence',brand,'sx-caption');
 const opener=button('Open',head,()=>{if(profileOpen)collapse();else{profileOpen=true;output.hidden=false;opener.textContent='Close';opener.setAttribute('aria-expanded','true');void loadProfile()}});opener.setAttribute('aria-expanded','false');
 const output=make('div',null,card,'fs-native-profile-body');output.id='fs-native-profile-content';output.hidden=true;opener.setAttribute('aria-controls',output.id);
 function collapse(){profileEpoch++;profileLoading=false;profileOpen=false;profileLast=0;output.removeAttribute('aria-busy');output.replaceChildren();output.hidden=true;opener.textContent='Open';opener.setAttribute('aria-expanded','false')}
 async function loadProfile(){
  if(!profileOpen||!mayProfile(player)||profileLoading)return;
  const auth=session.token,g=++profileEpoch,host=profileHost;
  const fresh=()=>g===profileEpoch&&host===profileHost&&host?.isConnected&&profileOpen&&!document.hidden&&profileId()===player&&mayProfile(player)&&session?.token===auth;
  profileLoading=true;output.replaceChildren();output.setAttribute('aria-busy','true');loadingState(output,'Checking profile permissions',true);
  try{
   const me=await v3('me','GET',auth);if(!fresh())return;
   if(me?.id!==identity?.id||!Array.isArray(me.permissions))throw Error('Unverified profile session');
   const changed=accessSignature(me)!==accessSignature(verified),warChanged=fsNavWarChanged(verified?.war,me.war);if(changed)fsModulePilotTransportTransition();verified=me;updateBriefingNotice();if(changed||warChanged){saveResume(me);fsRestoreNavSnapshot(me);}
   if(changed){clearProfile();renderFeatureAccess();syncProfile();return}
   const data=await v3('profile?player='+player+'&days='+profileDays,'GET',auth);if(!fresh())return;
   if(data?.id!==player||!Array.isArray(data.sections))throw Error('Invalid profile evidence');
   output.replaceChildren();profileLast=Date.now();
   const profileTitle=make('div',null,output,'fs-native-profile-title');make('strong',String(data.name||player),profileTitle);make('span','['+player+']',profileTitle,'sx-caption');
   fsProfileFacts(output,[['Membership','Current faction member'],['Tenure',Number.isSafeInteger(data.days)?data.days+' days':'Unavailable']]);
   const controls=make('div',null,output,'sx-tabs fs-native-period');controls.setAttribute('role','group');controls.setAttribute('aria-label','Profile reporting period');
   for(const n of [7,14,30]){const b=button(n+'d',controls,()=>{if(profileLoading||profileDays===n)return;profileDays=n;void loadProfile()});b.setAttribute('aria-pressed',String(n===profileDays))}
   button('Refresh',controls,()=>void loadProfile());
   renderProfileSections(output,data,me,player,profileDays,()=>{open(true);caseFilter='all';caseQuery=String(player);void selectFeature('case_management')});
  }catch(e){
   if(!fresh())return;output.replaceChildren();
   if(e.status===401){invalidateConnection();drawIdentity();return}
   if(e.status===403){clearProfile();return}
   make('p',e.status===404?'Not a current faction member, or profile service not yet deployed.':'Profile intelligence unavailable. Refresh to retry.',output,'sx-caption');
   button('Retry',output,()=>void loadProfile());
  }finally{if(g===profileEpoch){profileLoading=false;output.removeAttribute('aria-busy')}}
 }
 anchor.prepend(profileHost);
}
