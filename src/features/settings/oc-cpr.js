const fsCPRSettings=make('section',null,identityBox,'fs-settings-section');
make('h3','Organised crime CPR',fsCPRSettings);
make('p','Share your own role CPR with the faction. No additional API key. Only rates reported within 24 hours are used for recruitment alerts and leadership placement recommendations.',fsCPRSettings,'sx-caption');
const fsCPRPanel=make('div',null,fsCPRSettings);fsCPRPanel.hidden=true;
let fsCPRRequest=0;
function fsCPRSelectedValue(value){
 const m=String(value??'').trim().match(/^(?:CPR\s*[:=]?\s*|Checkpoint Pass Rate\s*[:=]?\s*)?(100|[0-9]{1,2})\s*%$/i);
 return m?Number(m[1]):null;
}
function fsReadVisibleCPR(){
 if(document.hidden||!document.hasFocus()||location.pathname!=='/factions.php'||!/(?:tab=crimes|\/crimes(?:\/|$))/i.test(location.hash))return null;
 const sel=window.getSelection?.();
 if(!sel||sel.isCollapsed||sel.rangeCount!==1)return null;
 const range=sel.getRangeAt(0),root=document.getElementById('factionstaxx-root');
 if(!root||root.contains(range.startContainer)||root.contains(range.endContainer))return null;
 if(!Array.from(range.getClientRects()).some(r=>r.width>0&&r.height>0&&r.bottom>0&&r.right>0&&r.top<innerHeight&&r.left<innerWidth))return null;
 return fsCPRSelectedValue(sel.toString());
}
async function fsLoadCPR(body=null){
 const auth=session?.token,epoch=connectionEpoch,request=++fsCPRRequest;
 const current=()=>!identityBox.hidden&&!fsCPRPanel.hidden&&session?.token===auth&&session?.expires>Date.now()&&connectionEpoch===epoch&&request===fsCPRRequest;
 fsCPRPanel.replaceChildren();
 if(!auth||!verified||session.expires<=Date.now()){make('p','Connect to FactionStaxx first.',fsCPRPanel,'sx-warn');return;}
 make('p',body?'Saving...':'Loading...',fsCPRPanel,'sx-caption');
 try{
  const d=await v3('oc-cpr',body?'PUT':'GET',auth,body);
  if(!current())return;
  if(d?.source!=='member-reported'||!Array.isArray(d.choices)||!Array.isArray(d.records))throw Error('CPR service requires the updated backend.');
  fsCPRPanel.replaceChildren();
  make('p','Check your own displayed rate in Torn Recruiting. Select the matching crime and role below. Do not enter another member\u2019s rate.',fsCPRPanel,'sx-caption');
  link('Open Torn organised crimes','/factions.php?step=your#/tab=crimes',fsCPRPanel);
  const choices=make('div',null,fsCPRPanel,'fs-admin-fields');
  const label=make('label','Crime and role',choices,'sx-field'),pick=make('select',null,label);
  for(const x of d.choices){const opt=make('option',x.crime+' (Lv '+x.level+') \u2014 '+x.role,pick);opt.value=x.key;}
  const percentLabel=make('label','Your checkpoint pass rate (%)',choices,'sx-field'),rate=make('input',null,percentLabel);rate.type='number';rate.min='0';rate.max='100';rate.step='1';rate.placeholder='0\u2013100';
  const capture=button('Read selected CPR from Torn',fsCPRPanel,()=>{if(!current())return;const n=fsReadVisibleCPR();if(n===null){captureNote.textContent='Select only your displayed CPR percentage on the active OC page first, or enter it manually.';return;}rate.value=String(n);captureNote.textContent='Captured '+n+'%. Confirm the matching crime and role before sharing.';});
  capture.addEventListener('mousedown',e=>e.preventDefault());
  const captureNote=make('p','On the OC page, select your visible percentage (for example 72%) and use Read selected CPR. Nothing is sent until you confirm.',fsCPRPanel,'sx-caption');
  const consent=make('label',null,fsCPRPanel,'sx-field'),check=make('input',null,consent);check.type='checkbox';make('span',' I agree to share these rates for faction recruitment and leadership placement recommendations. I can delete them at any time.',consent);
  const notice=make('p',d.choices.length?'Minimum recommended CPR: 60%.':'No current verified open-role list. Try again later.',fsCPRPanel,'sx-caption');
  const save=button('Share my CPR',fsCPRPanel,()=>{if(!current())return;const n=Number(rate.value);if(!pick.value||!rate.value.trim()||!Number.isInteger(n)||n<0||n>100||!check.checked){notice.textContent='Select a role, enter a valid CPR and confirm sharing.';return;}void fsLoadCPR({type:'share',revision:d.revision,acknowledged:true,records:[{key:pick.value,cpr:n}]});},'sx-primary');save.disabled=!d.choices.length;
  make('h4','Suitable open roles',fsCPRPanel);
  const openKeys=new Set(d.choices.map(x=>x.key));
  const suitable=d.records.filter(r=>openKeys.has(r.key)&&Number.isInteger(r.cpr)&&r.cpr>=60&&Date.now()/1000>=r.at&&Date.now()/1000-r.at<=86400).sort((a,b)=>b.cpr-a.cpr);
  if(!suitable.length)make('p','No current open roles with a recently shared CPR of 60% or higher.',fsCPRPanel,'sx-caption');
  else for(const r of suitable.slice(0,10)){const row=make('div',null,fsCPRPanel,'fs-admin-phase-row');make('strong',r.crime+' / '+r.role,row);make('span',r.cpr+'%',row,'sx-caption');}
  if(suitable.length)make('p','CPR match only. Check participation, required items and your current rate before joining.',fsCPRPanel,'sx-caption');
  make('h4','My shared rates',fsCPRPanel);
  if(!d.records.length)make('p','No rates shared.',fsCPRPanel,'sx-caption');
  for(const r of d.records){const row=make('div',null,fsCPRPanel,'fs-admin-phase-row');make('strong',r.crime+' / '+r.role,row);make('span',r.cpr+'% \u00b7 '+(Date.now()/1000-r.at<=86400?'Current':'Expired'),row,r.cpr>=60?'sx-caption':'sx-warn');}
  if(d.records.length)button('Delete all my shared CPR',fsCPRPanel,()=>{if(current()&&confirm('Delete your shared CPR rates?'))void fsLoadCPR({type:'erase',revision:d.revision});},'fs-settings-danger');
 }catch(e){if(current()){fsCPRPanel.replaceChildren();make('p',e.message||'CPR service unavailable.',fsCPRPanel,'sx-warn');button('Retry',fsCPRPanel,()=>void fsLoadCPR());}}
}
button('Manage my CPR',fsCPRSettings,()=>{if(fsUiAllowed('@settings')){void fsUiGo({key:'@settings',tab:fsCPRPanel.hidden?'cpr':'privacy'});return;}fsCPRPanel.hidden=!fsCPRPanel.hidden;if(!fsCPRPanel.hidden)void fsLoadCPR();else{fsCPRRequest++;fsCPRPanel.replaceChildren();}});
