const settings=make('details',null,panel);settings.open=false;make('summary','Legacy connection settings',settings);
const label=make('label','Ranked war ID',settings,'sx-field'),war=make('input',null,label);war.inputMode='numeric';war.autocomplete='off';
const keyLabel=make('label','Personal member access token',settings,'sx-field'),token=make('input',null,keyLabel);token.type='password';token.autocomplete='off';
try{war.value=sessionStorage.getItem('factionstaxx-war')||''}catch{}
make('p','Use only your personal member grant. Never enter a Torn API key, leadership token or private installer token here.',settings,'sx-caption');
let generation=0,busy=false,controller=null,expiry=null;
function clearOrders(reason){
 ordersLastAt=0;generation++;if(controller)controller.abort();controller=null;clearTimeout(expiry);
 barOrderText='';if(statusBarAllowed())updateBar(reason);else hideBar();results.replaceChildren();assignments.textContent='\u2014';claims.textContent='\u2014';current.textContent=verified?'Faction connected':'Connect to view your orders';note.textContent=verified?'Personal orders \u00b7 awaiting fresh verification':'Personal orders \u00b7 read only';status.textContent=reason;busy=false;refresh.disabled=false;
}
const refresh=button('Refresh my orders',panel,()=>void load(),'sx-primary');refresh.style.width='100%';
const status=make('p','Enter your war ID and member token.',panel,'sx-status');status.setAttribute('role','status');
const results=make('div',null,panel);
const nav=make('nav',null,panel,'sx-tabs');link('Faction / war','factions.php?step=your&type=1',nav);make('span','\u00b7',nav);link('Gym','gym.php',nav);
war.oninput=()=>clearOrders('War ID changed. Refresh to verify.');token.oninput=()=>clearOrders('Credential changed. Refresh to verify.');
function show(data){
 if(data.schema!==1||!Number.isSafeInteger(data.member)||!Array.isArray(data.targets))throw Error('Invalid member response');
 const targets=data.targets.filter(t=>Number.isSafeInteger(t.id)&&t.id>0);
 assignments.textContent=String(targets.length);claims.textContent=String(targets.filter(t=>t.claim==='mine').length);
 const duty=typeof data.duty==='string'?data.duty:null;
 current.textContent=duty?'Duty: '+duty:targets.length?'Review assigned targets':'No assigned orders';
 ordersLastAt=Date.now();lastWarDataAt=ordersLastAt;note.textContent='Verified at '+new Date(ordersLastAt).toISOString().slice(11,16)+' TCT \u00b7 assignments are not live target availability';
 updateBar((duty?'Duty: '+duty:'Orders verified')+' \u00b7 '+targets.length+' assigned');
 for(const target of targets){const c=make('div',null,results,'sx-card');c.style.marginBottom='8px';make('strong',String(target.role)+' \u00b7 '+target.id,c);
 if(target.claim)make('p',target.claim==='mine'?'Your active claim':'Already claimed',c,'sx-warn');
 link('Open profile','profiles.php?XID='+target.id,c);make('span',' \u00b7 ',c);link('Open attack page','loader.php?sid=attack&user2ID='+target.id,c)}
 if(!duty&&!targets.length)make('p','No assigned orders returned.',results,'sx-caption');
}
async function load(currentWar=false){
 if(busy)return;
 const cachedOrders=!!(ordersLastAt&&verified?.id===identity?.id&&session?.expires>Date.now()&&Date.now()-ordersLastAt<60000);
 if(cachedOrders){generation++;status.textContent='Refreshing orders (last verified '+new Date(ordersLastAt).toISOString().slice(11,16)+' TCT)\u2026';}
 else clearOrders('Checking member access\u2026');
 const id=war.value.trim(),key=token.value.trim();
 const automatic=!!(verified?.permissions?.includes('war')&&session?.token&&session.expires>Date.now());
 if(verified&&!verified.permissions.includes('war')){status.textContent='War orders are not enabled for your account.';return;}
 if((!(automatic&&currentWar)&&!/^[1-9][0-9]{0,9}$/.test(id))||(!automatic&&!key)){status.textContent='War ID and verified faction connection (or legacy member grant) required.';return}
 const g=generation;busy=true;refresh.disabled=true;controller=new AbortController();
 try{
  const res=await workerHttp(automatic?V3+'war-orders'+(currentWar?'':'?war='+encodeURIComponent(id)):worker+'/v2/factions/'+faction+'/wars/'+id+'/member-orders','GET',{Authorization:'Bearer '+(automatic?session.token:key),Accept:'application/json'});
  if(g!==generation)return;
  if(!res.ok){
   if(cachedOrders&&res.status!==401&&res.status!==403){status.textContent='Cached orders from '+new Date(ordersLastAt).toISOString().slice(11,16)+' TCT; current orders could not be refreshed.';return}
   clearOrders(res.status===401||res.status===403?'Member access denied.':'Orders unavailable; try again later.');return;
  }
  const data=res.data;if(g!==generation)return;show(automatic?{schema:1,member:identity.id,...data}:data);
  try{sessionStorage.setItem('factionstaxx-war',id)}catch{}
  status.textContent='Member orders verified';settings.open=false;
  clearTimeout(expiry);expiry=setTimeout(()=>clearOrders('Orders expired. Refresh to verify current access.'),60000);
 }catch{if(g===generation){if(cachedOrders)status.textContent='Cached orders from '+new Date(ordersLastAt).toISOString().slice(11,16)+' TCT; refresh failed.';else clearOrders('Orders unavailable. Check your connection and member grant.')}}
 finally{if(g===generation){busy=false;refresh.disabled=false;controller=null}}
}
