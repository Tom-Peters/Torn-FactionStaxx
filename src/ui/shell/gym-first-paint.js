// Local-only status shell. No faction identity, token, cached protected data,
// API calls or authenticated actions are admitted here.
let fsLocalTopBarHost=null,fsLocalTopBarView=null,fsLocalTopBarShellReady=false,fsLocalTopBarOpenRequested=false;
function fsLocalTopBarAllowed(){
 if(!['torn.com','www.torn.com'].includes(location.hostname)||document.hidden||!barEnabled())return false;
 return !fsLocalTopBarShellReady||(!verified&&!barResuming&&identity?.member!==false);
}
function fsLocalTopBarClear(){
 if(fsLocalTopBarView){fsLocalTopBarView.root.remove();fsLocalTopBarView=null;}
 if(fsLocalTopBarHost)delete fsLocalTopBarHost.dataset.localOnly;
}
function fsLocalTopBarStyles(){
 const id='fs-local-topbar-styles';if(document.getElementById(id))return;
 const localBarStyle=document.createElement('style');localBarStyle.id=id;localBarStyle.textContent=`
#factionstaxx-status-host[data-local-only=true]{box-sizing:border-box;width:100%;max-width:100%;margin:4px 0;position:relative!important;top:auto!important;min-width:0;}
#factionstaxx-status-host[data-local-only=true]>:not([data-fs-local-bar]){display:none!important}
#factionstaxx-status-host[data-local-only=true]>[data-fs-local-bar]{box-sizing:border-box;width:100%;border:1px solid #51485e;border-radius:9px;padding:5px;display:grid;gap:4px;background:#19191f;color:#f5f3fa;font:600 12px/1.35 system-ui,sans-serif}
[data-fs-local-bar] .fs-local-line{display:flex;align-items:center;gap:6px;min-width:0}
#factionstaxx-status-host[data-local-only=true]{height:auto!important;min-height:0!important;display:block!important;padding:0!important}
[data-fs-local-bar] .fs-local-state{flex:1;min-width:0;color:#fbbf24;overflow-wrap:anywhere}
[data-fs-local-bar] .fs-local-energy,[data-fs-local-bar] .fs-local-trains{color:#86efac;white-space:nowrap;font-variant-numeric:tabular-nums}
[data-fs-local-bar] button,[data-fs-local-bar] a{display:flex;align-items:center;justify-content:center;box-sizing:border-box;border:1px solid #51485e;border-radius:6px;padding:5px 8px;min-height:40px;text-decoration:none;color:#f5f3fa;background:#24232b;font:600 12px/1.35 system-ui,sans-serif;cursor:pointer}
[data-fs-local-bar] button{background:#43336a;min-width:40px}
[data-fs-local-bar] a{flex:1}
@media(max-width:767px){#factionstaxx-status-host[data-local-only=true]{width:calc(100vw - 8px)!important;max-width:none!important;margin-inline:calc((100% - 100vw + 8px)/2)!important}}
`;document.head.append(localBarStyle);
}
function fsLocalTopBarPaint(now=Date.now()){
 if(!fsLocalTopBarAllowed())return false;
 const anchor=statusBarAnchor();if(!anchor)return false;
 // Read native geometry before inserting styles or modifying the host.
 const gym=location.pathname==='/gym.php'?fsGymNativeReading(document,null,now):null;
 const visible=fsReadNativeEnergy(document),energy=visible?.current??gym?.nativeEnergy??null;
 const coldRoot=!fsLocalTopBarShellReady&&location.pathname==='/gym.php'&&document.querySelector('#gymroot');
 const initial=coldRoot&&fsGymLocalPlannerAllowed()?{root:coldRoot,summary:fsReadLocalGymSummary(now,{gym,visible})}:null;
 fsLocalTopBarStyles();
 const host=fsLocalTopBarShellReady?barHost:fsLocalTopBarHost??document.createElement('div');
 fsLocalTopBarHost=host;host.id='factionstaxx-status-host';host.classList.add('staxx-v2');host.dataset.localOnly='true';host.hidden=false;
 if(!fsLocalTopBarView){
  const node=(tag,parent,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;parent?.append(n);return n;};
  const root=node('section',host);root.setAttribute('data-fs-local-bar','');root.setAttribute('aria-label','FactionStaxx local status');
  const line=node('div',root,'fs-local-line'),fs=node('button',line,'','FS');fs.type='button';fs.setAttribute('aria-label','Open FactionStaxx');
  fs.onclick=()=>{if(fsLocalTopBarShellReady)open(panel.hidden);else fsLocalTopBarOpenRequested=true;};
  const state=node('span',line,'fs-local-state','Verifying account');state.setAttribute('role','status');
  const energy=node('span',line,'fs-local-energy'),trains=node('span',line,'fs-local-trains');
  const nav=node('div',root,'fs-local-line');
  for(const [label,url] of [['Fly','travelagency.php'],['Gym','gym.php'],['Crimes','loader.php?sid=crimes']]){
   if(location.pathname==='/'+url)continue;
   const link=node('a',nav,'',label);link.href='https://www.torn.com/'+url;
  }
  fsLocalTopBarView={root,state,energy,trains};
 }
 const count=fsAvailableGymTrains(energy,gym?.cost),v=fsLocalTopBarView;
 let status='Verifying account';
 if(fsLocalTopBarShellReady){
  const wait=Math.max(identityRetryAt,fsTornCooldownUntil())-now;
  if(!validApiKey(PDA_KEY))status='API key required';
  else if(wait>0){
   const reason=fsTornCooldownUntil()>now?'Torn limit':typeof fsIdentityRetryReason!=='undefined'&&fsIdentityRetryReason?.until===identityRetryAt?fsIdentityRetryReason.label:'Verifying';
   // Keep the retry cause visible even beside the Gym train count.
   status='Verifying \u00b7 retry in '+fsCooldownLabel(wait)+(reason!=='Verifying'?' ('+reason+')':'');
  }
  else if(identity?.member&&!consentFor(identity.id))status='Connect account';
  else if(identity?.member&&!recognizing&&!connecting)status='Not connected';
 }
 const text=(n,value)=>{if(n.textContent!==value)n.textContent=value;};
 text(v.state,status);text(v.energy,energy===null?'E \u2014':'E '+energy+(visible?'/'+visible.maximum:''));
 text(v.trains,count===null?'':'Trains '+count);v.trains.hidden=count===null;
 if(host.parentElement!==anchor)anchor.prepend(host);
 if(fsLocalTopBarShellReady)syncLauncher();
 else if(initial){
  fsDsInstall();fsGymInstallLocalStyles(document);
  fsSyncNativeGymToolbar(initial);
 }
 return true;
}
// First paint ahead of the heavier shell, with the same host adopted later.
// The full workspace stylesheet is installed with the main shell.
fsGymShellReady=false;
if(fsLocalTopBarPaint()){
 await new Promise(resolve=>{let done=false;const finish=()=>{if(!done){done=true;resolve();}};setTimeout(finish,125);requestAnimationFrame(()=>requestAnimationFrame(finish));});
}
