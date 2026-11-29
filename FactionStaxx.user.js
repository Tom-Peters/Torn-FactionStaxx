// ==UserScript==
// @name         FactionStaxx - Faction Tools
// @namespace    https://github.com/Tom-Peters/Torn-FactionStaxx
// @version      0.3.4
// @description  Automatic member recognition and permission-verified personal orders.
// @author       IamEEKY
// @match        https://www.torn.com/*
// @match        https://torn.com/*
// @run-at       document-end
// @grant        GM_xmlhttpRequest
// @connect      warstaxx-shared-orders.tom-peters.workers.dev
// @connect      api.torn.com
// @updateURL    https://raw.githubusercontent.com/Tom-Peters/Torn-FactionStaxx/main/FactionStaxx.user.js
// @downloadURL  https://raw.githubusercontent.com/Tom-Peters/Torn-FactionStaxx/main/FactionStaxx.user.js
// ==/UserScript==
// Release 0.3.4: recovery base, always-visible launcher, native transport.
(function(){
'use strict';
if(window.top!==window.self)return;
function boot(){
if(!document.body||!document.head||document.getElementById('factionstaxx-root'))return;
const worker='https://warstaxx-shared-orders.tom-peters.workers.dev',faction=57819;
const style=document.createElement('style');style.textContent="/* Staxx design tokens v1 — scoped, no remote dependencies */\n.staxx-v2{--sx-bg:#08192d;--sx-card:#14243a;--sx-action:#10263e;--sx-accent:#38bdf8;--sx-text:#e8f6ff;--sx-muted:#94a3b8;--sx-border:#396e93;--sx-good:#4ade80;--sx-danger:#f87171;--sx-warn:#fbbf24;--sx-recovery:#a78bfa;color:var(--sx-text);font:14px/1.4 system-ui,sans-serif;color-scheme:dark}\n.staxx-v2 *{box-sizing:border-box}.staxx-v2 [hidden]{display:none!important}\n.staxx-v2 .sx-panel{background:var(--sx-bg);border:1px solid var(--sx-border);border-radius:14px;padding:14px;max-height:80dvh;overflow:auto;overscroll-behavior:contain}\n.staxx-v2 .sx-header{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}.staxx-v2 .sx-title{font-size:23px;font-weight:850;letter-spacing:-.6px;margin:0}.staxx-v2 .sx-accent{color:var(--sx-accent)}\n.staxx-v2 .sx-caption{font-size:11px;color:var(--sx-muted);margin:4px 0;letter-spacing:.2px}.staxx-v2 .sx-action{background:var(--sx-action);border-radius:12px;padding:14px;margin:12px 0}.staxx-v2 .sx-action strong{font-size:20px;color:var(--sx-accent);display:block}\n.staxx-v2 .sx-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:10px 0}.staxx-v2 .sx-card{background:var(--sx-card);padding:12px;border-radius:10px;min-width:0}.staxx-v2 .sx-number{font-size:23px;font-weight:800;overflow-wrap:anywhere}\n.staxx-v2 .sx-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 0;border-bottom:1px solid #26374e}.staxx-v2 .sx-tabs{display:flex;flex-wrap:wrap;gap:6px;border-top:1px solid #26374e;padding-top:10px;margin-top:12px}.staxx-v2 button,.staxx-v2 input,.staxx-v2 select{font:inherit;color:var(--sx-text);background:#173b55;border:1px solid var(--sx-border);border-radius:8px;padding:9px;min-height:40px;max-width:100%}.staxx-v2 button{cursor:pointer}.staxx-v2 button[aria-pressed=true],.staxx-v2 .sx-primary{background:#155a82;border-color:var(--sx-accent);font-weight:750}.staxx-v2 button:focus-visible,.staxx-v2 input:focus-visible,.staxx-v2 select:focus-visible{outline:2px solid var(--sx-accent);outline-offset:2px}.staxx-v2 button:disabled{opacity:.55;cursor:default}.staxx-v2 a{color:var(--sx-accent)}.staxx-v2 .sx-good{color:var(--sx-good)}.staxx-v2 .sx-warn{color:var(--sx-warn)}.staxx-v2 .sx-danger{color:var(--sx-danger)}\n.staxx-v2 .sx-field{display:block;margin:9px 0}.staxx-v2 .sx-field input:not([type=checkbox]),.staxx-v2 .sx-field select{display:block;width:100%;margin-top:4px}.staxx-v2 input[type=checkbox]{min-height:0;accent-color:var(--sx-accent)}.staxx-v2 .sx-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;background:var(--sx-bg);border-bottom:1px solid var(--sx-border);padding:7px 10px}.staxx-v2 .sx-status{margin:8px 0;color:var(--sx-muted)}.staxx-v2 .sx-scroll{max-height:55dvh;overflow:auto}\n@media(prefers-reduced-motion:reduce){.staxx-v2 *{scroll-behavior:auto!important;transition:none!important}}\n"+'\n#factionstaxx-root{position:fixed;right:8px;top:24%;width:min(370px,calc(100vw - 16px));z-index:2147483000;pointer-events:none}#factionstaxx-root .sx-panel{pointer-events:auto;box-shadow:0 8px 24px #0009}#factionstaxx-root .sx-launch{display:block;margin-left:auto;pointer-events:auto}#factionstaxx-root .sx-card a{display:inline-block;padding:8px 0}';document.head.append(style);
const make=(tag,txt,parent,cls)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;if(parent)parent.append(n);return n;};
const button=(text,parent,fn,cls)=>{const b=make('button',text,parent,cls);b.type='button';b.onclick=fn;return b};
const link=(text,path,parent)=>{const a=make('a',text,parent);a.href='https://www.torn.com/'+path;return a};
const root=make('div',null,document.body,'staxx-v2');root.id='factionstaxx-root';
const toggle=button('FS',root,()=>open(panel.hidden),'sx-primary sx-launch');toggle.title='FactionStaxx 0.3.4 recovery';toggle.style.cssText='display:block!important;visibility:visible!important;opacity:1!important;min-width:44px;min-height:40px;pointer-events:auto!important';toggle.setAttribute('aria-label','Open FactionStaxx');toggle.setAttribute('aria-expanded','false');
const panel=make('section',null,root,'sx-panel');panel.hidden=true;
const barHost=make('div',null,document.body,'staxx-v2');barHost.id='factionstaxx-status-host';barHost.hidden=true;
document.body.prepend(barHost);
const bar=make('div',null,barHost,'sx-bar');
const barOpen=button('FS',bar,()=>open(panel.hidden),'sx-primary');
barOpen.setAttribute('aria-label','Open FactionStaxx');
const barText=make('span','',bar,'sx-caption');
const barHide=button('×',bar,()=>{barHost.hidden=true;syncLauncher();try{localStorage.setItem('factionstaxx-bar-hidden','1')}catch{}});
barHide.setAttribute('aria-label','Hide FactionStaxx status bar');
function barEnabled(){try{return localStorage.getItem('factionstaxx-bar-hidden')!=='1'}catch{return true}}
function syncLauncher(){toggle.hidden=false;barOpen.setAttribute('aria-expanded',String(!panel.hidden));}
function hideBar(){barHost.hidden=true;barText.textContent='';syncLauncher()}
function updateBar(text){barText.textContent=text;barHost.hidden=!(barEnabled()&&verified&&verified.permissions.includes('status_bar'));syncLauncher()}
const panelFit=document.createElement('style');panelFit.textContent='#factionstaxx-root{top:max(8px,env(safe-area-inset-top))!important;right:8px!important;width:min(390px,calc(100vw - 16px))!important}#factionstaxx-root .sx-panel{max-height:calc(100dvh - 76px)!important;overflow-y:auto!important;overscroll-behavior:contain}#factionstaxx-root:has(.sx-panel[hidden]){top:24%!important}';document.head.append(panelFit);
const barSkin=document.createElement('style');barSkin.textContent='#factionstaxx-status-host{position:sticky;top:0;z-index:1000;max-width:100%;margin:0}#factionstaxx-status-host .sx-bar{min-height:36px;flex-wrap:nowrap}#factionstaxx-status-host .sx-bar button{min-height:30px;padding:4px 9px}#factionstaxx-status-host .sx-caption{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}';document.head.append(barSkin);

function open(v){panel.hidden=!v;toggle.setAttribute('aria-expanded',String(v));syncLauncher();if(v&&(!verified||Date.now()-identityCheckedAt>300000))void recognize();}
const head=make('header',null,panel,'sx-header'),brand=make('div',null,head),title=make('h2','Faction',brand,'sx-title');make('span','Staxx',title,'sx-accent');make('div','THE SYNDICATE OF THE GODLESS · v0.3.4',brand,'sx-caption');button('×',head,()=>open(false));
const action=make('div',null,panel,'sx-action');make('div','YOUR CURRENT ORDER',action,'sx-caption');const current=make('strong','Connect to view your orders',action);
const note=make('p','Personal orders · read only',action,'sx-caption');
const metrics=make('div',null,panel,'sx-grid');
function tile(label){const c=make('div',null,metrics,'sx-card');make('div',label,c,'sx-caption');return make('div','—',c,'sx-number')}
const assignments=tile('Assigned targets'),claims=tile('Active claims');
const identityBox=make('div',null,panel,'sx-card');identityBox.style.marginBottom='8px';
make('div','MEMBER RECOGNITION',identityBox,'sx-caption');
const identityName=make('strong','Checking Torn PDA account…',identityBox);
const identityNote=make('p','Your identity is checked directly with Torn first.',identityBox,'sx-caption');
const identityActions=make('div',null,identityBox,'sx-tabs');
const PDA_KEY='###PDA-APIKEY###',SESSION_POLICY='factionstaxx-2026-11-v2',V3=worker+'/v3/faction/';
const identityCache='factionstaxx-recognition-v1',sessionCache='factionstaxx-verified-session-v1';
let identity=null,recognizing=false,connecting=false,verified=null,session=null,identityCheckedAt=0,identityRetryAt=0;
const readSession=k=>{try{return JSON.parse(sessionStorage.getItem(k)||'null')}catch{return null}};
const writeSession=(k,v)=>{try{if(v===null)sessionStorage.removeItem(k);else sessionStorage.setItem(k,JSON.stringify(v))}catch{}};
const consentFor=id=>{try{return localStorage.getItem('factionstaxx-consent-'+id)===SESSION_POLICY}catch{return false}};
const validId=v=>Number.isSafeInteger(v)&&v>0;
const verifyButton=button('Check account',identityActions,()=>void recognize(true));
const connectButton=button('Enable faction connection',identityActions,()=>void enableConnection(),'sx-primary');connectButton.hidden=true;
const signOut=button('Disconnect',identityActions,()=>void disconnect());signOut.hidden=true;
async function tornRead(selection){
 const res=await fetch('https://api.torn.com/v2/user/'+selection,{headers:{Authorization:'ApiKey '+PDA_KEY,Accept:'application/json'},cache:'no-store',credentials:'omit',redirect:'error'});
 if(!res.ok)throw Error('Torn API HTTP '+res.status);
 const body=await res.json();if(body.error)throw Error('Torn API rejected the request; check your PDA key permissions.');return body;
}
function identityFrom(basic,member){
 const p=basic?.profile||basic?.basic;
 if(!validId(p?.id)||typeof p.name!=='string'||!Object.hasOwn(member||{},'faction'))return null;
 const f=member.faction;
 if(f===null)return {id:p.id,name:p.name,member:false,position:''};
 const id=f?.id??f?.faction_id;
 if(!Number.isSafeInteger(id)||id<0)return null;
 return {id:p.id,name:p.name.slice(0,80),member:id===faction,position:typeof f.position==='string'?f.position.slice(0,80):''};
}
function drawIdentity(){
 settings.hidden=!!verified;
 refresh.hidden=!!verified&&(!verified.permissions.includes('war')||!verified.war?.warId);
 if(verified){token.value='';settings.open=false;}
 identityName.textContent=identity?identity.name+' ['+identity.id+']':'Account not verified';
 connectButton.hidden=!identity?.member||!!verified||connecting;
 signOut.hidden=!identity?.member||!consentFor(identity.id);
 verifyButton.disabled=recognizing||connecting;
}
function invalidateConnection(){session=null;verified=null;writeSession(sessionCache,null);clearOrders('Faction access must be verified.');metrics.hidden=false;settings.hidden=false;refresh.hidden=false;}
async function recognize(force=false){
 if(recognizing||connecting||(!force&&Date.now()<identityRetryAt))return;
 if(!/^[A-Za-z0-9]{16}$/.test(PDA_KEY)){identityName.textContent='Torn PDA API key unavailable';identityNote.textContent='Configure your API key in Torn PDA, then reopen FactionStaxx.';return;}
 recognizing=true;verifyButton.disabled=true;identityNote.textContent='Checking your account with Torn…';
 try{
  const basic=await tornRead('basic'),member=await tornRead('faction');
  const result=identityFrom(basic,member);if(!result)throw Error('Torn returned an unrecognised identity response.');
  if(identity?.id!==result.id||!result.member){invalidateConnection();}
  identity=result;identityCheckedAt=Date.now();identityRetryAt=0;
  writeSession(identityCache,{...result,at:identityCheckedAt});
  identityNote.textContent=result.member?'Faction membership recognised'+(result.position?' · '+result.position:'')+'.':'This account is not a current member of this faction.';
  drawIdentity();
  if(result.member&&consentFor(result.id))await connect();
 }catch(e){identity=null;identityCheckedAt=0;identityRetryAt=Date.now()+60000;writeSession(identityCache,null);invalidateConnection();identityNote.textContent=e.message||'Could not verify Torn account.';drawIdentity();}
 finally{recognizing=false;drawIdentity();}
}
async function enableConnection(){
 if(!identity?.member||connecting)return;
 const ok=confirm('Connect FactionStaxx to the faction Worker? Your PDA API key will be sent over HTTPS only to verify your account and, if enabled, read battle stats and refill flags. The key is not stored. Authorised leadership may see verified stat history and refill information; members may see eligible objective rankings. Private stat collection is currently separately disabled until enabled by leadership. You can disconnect in FactionStaxx.');
 if(!ok)return;
 try{localStorage.setItem('factionstaxx-consent-'+identity.id,SESSION_POLICY)}catch{}
 await connect();
}
async function workerHttp(url,method,headers,body){
 const parse=r=>{const status=Number(r?.status);if(!Number.isFinite(status)||status<100)throw Error('Worker native transport returned no HTTP status');let data;try{data=JSON.parse(String(r.responseText??''))}catch{data=null}return {status,ok:status>=200&&status<300,data}};
 const nativeGet=typeof PDA_httpGet==='function'?PDA_httpGet:window.PDA_httpGet;
 const nativePut=typeof PDA_httpPut==='function'?PDA_httpPut:window.PDA_httpPut;
 const nativePost=typeof PDA_httpPost==='function'?PDA_httpPost:window.PDA_httpPost;
 const native=method==='GET'?nativeGet:method==='PUT'?(nativePut||nativePost):null;
 if(typeof native==='function'){
  let timer;try{return await Promise.race([Promise.resolve().then(()=>method==='GET'?native(url,headers):native(url,headers,body)).then(parse),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Worker native request timed out')),12000)})])}finally{clearTimeout(timer)}
 }
 if(typeof GM_xmlhttpRequest==='function')return new Promise((resolve,reject)=>GM_xmlhttpRequest({method,url,headers,...(body===undefined?{}:{data:body}),timeout:12000,onload:r=>{try{resolve(parse(r))}catch(e){reject(e)}},onerror:()=>reject(Error('Worker cross-origin connection failed')),ontimeout:()=>reject(Error('Worker request timed out'))}));
 throw Error('Native cross-origin HTTP unavailable. Restart or update Torn PDA, then reconnect.');
}
async function v3(route,method='GET',auth=session?.token,body=null){
 const res=await workerHttp(V3+route,method,{Authorization:(route==='session'?'ApiKey ':'Bearer ')+auth,Accept:'application/json',...(body?{'Content-Type':'application/json'}:{})},body?JSON.stringify(body):undefined);
 const data=res.data;
 if(!res.ok){const e=Error(data?.error||'Faction service unavailable');e.status=res.status;throw e}return data;
}
async function connect(){
 if(!identity?.member||!consentFor(identity.id)||connecting)return;
 connecting=true;drawIdentity();identityNote.textContent='Verifying access with faction server…';
 try{
  let d;const old=readSession(sessionCache);
  if(old?.id===identity.id&&old.expires>Date.now()+300000&&/^[a-f0-9]{64}$/.test(old.token)){
   session=old;try{d=await v3('me')}catch(e){if(e.status!==401)throw e;session=null;}
  }
  if(!d){d=await v3('session','PUT',PDA_KEY,{policy:SESSION_POLICY,acknowledged:true});if(d.id!==identity.id||!/^[a-f0-9]{64}$/.test(d.token||'')||!Number.isFinite(d.expires))throw Error('Invalid faction session');session={id:d.id,token:d.token,expires:d.expires};writeSession(sessionCache,session)}
  if(d.id!==identity.id||!Array.isArray(d.permissions))throw Error('Invalid faction access');
  verified=d;identityNote.textContent='Server verified · '+(Array.isArray(d.groups)?d.groups.join(', '):'Member')+(d.collectionEnabled?' · Stat sync enabled':' · Stat sync disabled');
  if(d.war?.warId&&d.permissions.includes('war')){war.value=String(d.war.warId);try{sessionStorage.setItem('factionstaxx-war',war.value)}catch{}}
  clearOrders('Faction connection verified.');
  const phase=d.war?.phase||'unknown';
  if(!d.permissions.includes('war')){current.textContent='Faction connection verified';note.textContent='War tools are not enabled for your role.';status.textContent='Connected';metrics.hidden=true;}
  else if(d.war?.warId){metrics.hidden=false;current.textContent=phase==='preparation'?'Preparing for ranked war':'Ranked war recognised';note.textContent='Checking your personal orders';void load();}
  else{metrics.hidden=true;current.textContent=phase==='peace'?'Peacetime':phase==='recovery'?'Post-war recovery':'Faction connected';note.textContent=phase==='unknown'?'Current war status unavailable; awaiting verified faction scan.':'No current ranked war assignments to display.';status.textContent='Connected automatically';}
  if(d.permissions.includes('status_bar')&&!d.war?.warId)updateBar('Connected · '+(phase==='unknown'?'War status unknown':phase));

 }catch(e){invalidateConnection();identityNote.textContent=e.status===503?'Account recognised; faction server connection is not enabled or roster is unavailable.':(e.status?'Worker HTTP '+e.status+': ':'')+(e.message||'Faction connection unavailable.')}
 finally{connecting=false;drawIdentity();}
}
async function disconnect(){
 const id=identity?.id;if(id)try{localStorage.removeItem('factionstaxx-consent-'+id)}catch{}
 try{if(session?.token)await v3('logout','PUT')}catch{}
 invalidateConnection();identityNote.textContent='Automatic faction connection disabled. Local recognition remains available.';drawIdentity();
}

const settings=make('details',null,panel);settings.open=false;make('summary','Legacy connection settings',settings);
const label=make('label','Ranked war ID',settings,'sx-field'),war=make('input',null,label);war.inputMode='numeric';war.autocomplete='off';
const keyLabel=make('label','Personal member access token',settings,'sx-field'),token=make('input',null,keyLabel);token.type='password';token.autocomplete='off';
try{war.value=sessionStorage.getItem('factionstaxx-war')||''}catch{}
make('p','Use only your personal member grant. Never enter a Torn API key, leadership token or private installer token here.',settings,'sx-caption');
let generation=0,busy=false,controller=null,expiry=null;
function clearOrders(reason){
 generation++;if(controller)controller.abort();controller=null;clearTimeout(expiry);
 hideBar();results.replaceChildren();assignments.textContent='—';claims.textContent='—';current.textContent=verified?'Faction connected':'Connect to view your orders';note.textContent=verified?'Personal orders · awaiting fresh verification':'Personal orders · read only';status.textContent=reason;busy=false;refresh.disabled=false;
}
const refresh=button('Refresh my orders',panel,()=>void load(),'sx-primary');refresh.style.width='100%';
const status=make('p','Enter your war ID and member token.',panel,'sx-status');status.setAttribute('role','status');
const results=make('div',null,panel);
const nav=make('nav',null,panel,'sx-tabs');button('Show status bar',nav,()=>{try{localStorage.removeItem('factionstaxx-bar-hidden')}catch{};if(verified?.permissions?.includes('status_bar')&&barText.textContent){barHost.hidden=false;syncLauncher();}else status.textContent='Reconnect to restore the verified status bar.';});link('Faction / war','factions.php?step=your&type=1',nav);make('span','·',nav);link('Gym','gym.php',nav);
war.oninput=()=>clearOrders('War ID changed. Refresh to verify.');token.oninput=()=>clearOrders('Credential changed. Refresh to verify.');
function show(data){
 if(data.schema!==1||!Number.isSafeInteger(data.member)||!Array.isArray(data.targets))throw Error('Invalid member response');
 const targets=data.targets.filter(t=>Number.isSafeInteger(t.id)&&t.id>0);
 assignments.textContent=String(targets.length);claims.textContent=String(targets.filter(t=>t.claim==='mine').length);
 const duty=typeof data.duty==='string'?data.duty:null;
 current.textContent=duty?'Duty: '+duty:targets.length?'Review assigned targets':'No assigned orders';
 note.textContent='Verified at '+new Date().toISOString().slice(11,16)+' TCT · assignments are not live target availability';
 updateBar((duty?'Duty: '+duty:'Orders verified')+' · '+targets.length+' assigned');
 for(const target of targets){const c=make('div',null,results,'sx-card');c.style.marginBottom='8px';make('strong',String(target.role)+' · '+target.id,c);
 if(target.claim)make('p',target.claim==='mine'?'Your active claim':'Already claimed',c,'sx-warn');
 link('Open profile','profiles.php?XID='+target.id,c);make('span',' · ',c);link('Open attack page','loader.php?sid=attack&user2ID='+target.id,c)}
 if(!duty&&!targets.length)make('p','No assigned orders returned.',results,'sx-caption');
}
async function load(){
 if(busy)return;clearOrders('Checking member access…');
 const id=war.value.trim(),key=token.value.trim();
 const automatic=!!(verified?.permissions?.includes('war')&&session?.token&&session.expires>Date.now());
 if(verified&&!verified.permissions.includes('war')){status.textContent='War orders are not enabled for your account.';return;}
 if(!/^[1-9][0-9]{0,9}$/.test(id)||(!automatic&&!key)){status.textContent='War ID and verified faction connection (or legacy member grant) required.';return}
 const g=generation;busy=true;refresh.disabled=true;controller=new AbortController();
 try{
  const res=await workerHttp(automatic?V3+'war-orders?war='+encodeURIComponent(id):worker+'/v2/factions/'+faction+'/wars/'+id+'/member-orders','GET',{Authorization:'Bearer '+(automatic?session.token:key),Accept:'application/json'});
  if(g!==generation)return;
  if(!res.ok){clearOrders(res.status===401||res.status===403?'Member access denied.':'Orders unavailable; try again later.');return}
  const data=res.data;if(g!==generation)return;show(automatic?{schema:1,member:identity.id,...data}:data);
  try{sessionStorage.setItem('factionstaxx-war',id)}catch{}
  status.textContent='Member orders verified';settings.open=false;
  expiry=setTimeout(()=>clearOrders('Orders expired. Refresh to verify current access.'),60000);
 }catch{if(g===generation)clearOrders('Orders unavailable. Check your connection and member grant.')}
 finally{if(g===generation){busy=false;refresh.disabled=false;controller=null}}
}
const saved=readSession(identityCache);
if(saved&&validId(saved.id)&&Number.isFinite(saved.at)&&Date.now()-saved.at<300000&&Date.now()>=saved.at){
 identity=saved;identityCheckedAt=0;identityName.textContent=saved.name+' ['+saved.id+']';identityNote.textContent='Last recognised account · open FactionStaxx to verify again.';
}
console.info('[FactionStaxx 0.3.4] Launcher mounted; account verification is independent.');
// Let the launcher paint before starting optional account checks.
setTimeout(()=>{void recognize()},250);
setInterval(()=>{if(session&&session.expires<=Date.now()){invalidateConnection();drawIdentity()}if(!document.hidden&&!panel.hidden&&Date.now()-identityCheckedAt>=300000)void recognize()},30000);
}
if(document.body&&document.head)boot();else document.addEventListener('DOMContentLoaded',boot,{once:true});
})();
