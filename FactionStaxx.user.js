// ==UserScript==
// @name         FactionStaxx - Faction Tools
// @namespace    https://github.com/Tom-Peters/Torn-FactionStaxx
// @version      0.2.0
// @description  Member dashboard, permission-controlled statistics and automatic verified sync.
// @author       IamEEKY
// @match        https://www.torn.com/*
// @match        https://torn.com/*
// @run-at       document-end
// @grant        none
// @updateURL    https://raw.githubusercontent.com/Tom-Peters/Torn-FactionStaxx/main/FactionStaxx.user.js
// @downloadURL  https://raw.githubusercontent.com/Tom-Peters/Torn-FactionStaxx/main/FactionStaxx.user.js
// ==/UserScript==
(function(){
'use strict';
if(window.top!==window.self||document.getElementById('factionstaxx-root'))return;
const API='https://warstaxx-shared-orders.tom-peters.workers.dev/v3/faction/',POLICY='factionstaxx-2026-11-v1',KEY='###PDA-APIKEY###';
const style=document.createElement('style');style.textContent="/* Staxx design tokens v1 — scoped, no remote dependencies */\n.staxx-v2{--sx-bg:#08192d;--sx-card:#14243a;--sx-action:#10263e;--sx-accent:#38bdf8;--sx-text:#e8f6ff;--sx-muted:#94a3b8;--sx-border:#396e93;--sx-good:#4ade80;--sx-danger:#f87171;--sx-warn:#fbbf24;--sx-recovery:#a78bfa;color:var(--sx-text);font:14px/1.4 system-ui,sans-serif;color-scheme:dark}\n.staxx-v2 *{box-sizing:border-box}.staxx-v2 [hidden]{display:none!important}\n.staxx-v2 .sx-panel{background:var(--sx-bg);border:1px solid var(--sx-border);border-radius:14px;padding:14px;max-height:80dvh;overflow:auto;overscroll-behavior:contain}\n.staxx-v2 .sx-header{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}.staxx-v2 .sx-title{font-size:23px;font-weight:850;letter-spacing:-.6px;margin:0}.staxx-v2 .sx-accent{color:var(--sx-accent)}\n.staxx-v2 .sx-caption{font-size:11px;color:var(--sx-muted);margin:4px 0;letter-spacing:.2px}.staxx-v2 .sx-action{background:var(--sx-action);border-radius:12px;padding:14px;margin:12px 0}.staxx-v2 .sx-action strong{font-size:20px;color:var(--sx-accent);display:block}\n.staxx-v2 .sx-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:10px 0}.staxx-v2 .sx-card{background:var(--sx-card);padding:12px;border-radius:10px;min-width:0}.staxx-v2 .sx-number{font-size:23px;font-weight:800;overflow-wrap:anywhere}\n.staxx-v2 .sx-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 0;border-bottom:1px solid #26374e}.staxx-v2 .sx-tabs{display:flex;flex-wrap:wrap;gap:6px;border-top:1px solid #26374e;padding-top:10px;margin-top:12px}.staxx-v2 button,.staxx-v2 input,.staxx-v2 select{font:inherit;color:var(--sx-text);background:#173b55;border:1px solid var(--sx-border);border-radius:8px;padding:9px;min-height:40px;max-width:100%}.staxx-v2 button{cursor:pointer}.staxx-v2 button[aria-pressed=true],.staxx-v2 .sx-primary{background:#155a82;border-color:var(--sx-accent);font-weight:750}.staxx-v2 button:focus-visible,.staxx-v2 input:focus-visible,.staxx-v2 select:focus-visible{outline:2px solid var(--sx-accent);outline-offset:2px}.staxx-v2 button:disabled{opacity:.55;cursor:default}.staxx-v2 a{color:var(--sx-accent)}.staxx-v2 .sx-good{color:var(--sx-good)}.staxx-v2 .sx-warn{color:var(--sx-warn)}.staxx-v2 .sx-danger{color:var(--sx-danger)}\n.staxx-v2 .sx-field{display:block;margin:9px 0}.staxx-v2 .sx-field input:not([type=checkbox]),.staxx-v2 .sx-field select{display:block;width:100%;margin-top:4px}.staxx-v2 input[type=checkbox]{min-height:0;accent-color:var(--sx-accent)}.staxx-v2 .sx-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;background:var(--sx-bg);border-bottom:1px solid var(--sx-border);padding:7px 10px}.staxx-v2 .sx-status{margin:8px 0;color:var(--sx-muted)}.staxx-v2 .sx-scroll{max-height:55dvh;overflow:auto}\n@media(prefers-reduced-motion:reduce){.staxx-v2 *{scroll-behavior:auto!important;transition:none!important}}\n";document.head.append(style);
const node=(tag,text,parent,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;if(parent)parent.append(n);return n;};
const btn=(label,parent,fn,cls)=>{const b=node('button',label,parent,cls);b.type='button';b.onclick=fn;return b;};
const get=k=>{try{return sessionStorage.getItem(k)}catch{return null}},set=(k,v)=>{try{sessionStorage.setItem(k,v)}catch{}},remove=k=>{try{sessionStorage.removeItem(k)}catch{}};
const consentKey='factionstaxx-policy-v1',sessionKey='factionstaxx-session-v1';
const accepted=()=>{try{return localStorage.getItem(consentKey)===POLICY}catch{return false}};
let acknowledged=accepted(),state=null,token=null,expires=0,busy=false,tab='Today',message='Connect to see your faction dashboard.',generation=0,retryAt=0;
try{const s=JSON.parse(get(sessionKey)||'null');if(s?.expires>Date.now()&&/^[a-f0-9]{64}$/.test(s.token)){token=s.token;expires=s.expires}}catch{}
const root=node('div',null,document.body,'staxx-v2');root.id='factionstaxx-root';
root.style.cssText='position:fixed;right:8px;top:20%;z-index:2147483000;width:min(370px,calc(100vw - 16px));pointer-events:none';
const toggle=btn('FS',root,()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden)render()},'sx-primary');toggle.style.cssText='display:block;margin-left:auto;pointer-events:auto';
const panel=node('section',null,root,'sx-panel');panel.hidden=true;panel.style.pointerEvents='auto';
const bar=node('div',null,null,'staxx-v2');document.body.prepend(bar);
function clear(){state=null;token=null;expires=0;remove(sessionKey)}
async function request(route,method='GET',auth=token,body=null){const res=await fetch(API+route,{method,headers:{Authorization:(route==='session'?'ApiKey ':'Bearer ')+auth,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,cache:'no-store',credentials:'omit',redirect:'error'});let data;try{data=await res.json()}catch{throw Error('Faction service unavailable')};if(!res.ok){const e=Error(data.error||'Faction service unavailable');e.status=res.status;throw e}return data}
const allowed=p=>state?.permissions?.includes(p)===true;
const fmt=n=>typeof n==='number'?n.toLocaleString('en-GB'):'—';
function tile(parent,label,value){const c=node('div',null,parent,'sx-card');node('div',label,c,'sx-caption');node('div',value,c,'sx-number')}
function link(parent,label,path){const a=node('a',label,parent);a.href='https://www.torn.com/'+path;return a}
function render(){
 bar.replaceChildren();
 if(allowed('status_bar')){const r=node('div',null,bar,'sx-bar');btn('FactionStaxx',r,()=>{panel.hidden=false;render()},'sx-primary');node('span','Verified · '+(state.name||''),r,'sx-good');node('span',state.stats?'Stats synced':'Stats unavailable',r,'sx-caption')}
 panel.replaceChildren();
 const head=node('header',null,panel,'sx-header'),title=node('div',null,head);
 const name=node('h2','Faction',title,'sx-title');node('span','Staxx',name,'sx-accent');node('div','THE SYNDICATE OF THE GODLESS',title,'sx-caption');btn('×',head,()=>{panel.hidden=true;toggle.setAttribute('aria-expanded','false')});
 const status=node('p',message,panel,'sx-status');status.setAttribute('role','status');
 if(!state){
  const action=node('div',null,panel,'sx-action');node('div','MEMBER SETUP',action,'sx-caption');node('strong','Connect your Torn account',action);
  node('p','With your acknowledgement, the script automatically sends your PDA API key over HTTPS to the faction Worker to verify your identity and read battle stats. The key is not stored in the database. Your latest four battle stats, total, player ID and timestamp are stored in D1 and shared with authorised leadership. Other members do not receive them. Sync runs only while Torn is open. You can stop and erase the stored snapshot in Settings.',panel);
  const label=node('label',null,panel,'sx-field'),check=node('input',null,label);check.type='checkbox';check.checked=acknowledged;node('span',' I acknowledge this data collection and sharing.',label);
  const connect=btn('Connect & sync',panel,()=>{if(!check.checked)return;acknowledged=true;try{localStorage.setItem(consentKey,POLICY)}catch{};void refresh(true)},'sx-primary');connect.disabled=busy||!check.checked;check.onchange=()=>{connect.disabled=busy||!check.checked};
  if(acknowledged)btn('Stop automatic sync',panel,()=>void stop(false)).disabled=busy;
  return;
 }
 const tabs=['Today',...(allowed('war')?['War']:[]),...(allowed('personal')?['Progress']:[]),...(allowed('stats_all')?['Members']:[]),'Settings'];if(!tabs.includes(tab))tab='Today';
 if(tab==='Today'){
  const a=node('div',null,panel,'sx-action');node('div','YOUR NEXT ACTION',a,'sx-caption');node('strong',state.stats?'Review your progress':'Check API permissions',a);node('p','Live war and daily objective recommendations are not connected yet.',a,'sx-caption');
  const g=node('div',null,panel,'sx-grid');tile(g,'Member',state.name);tile(g,'Access','Verified');if(allowed('personal'))tile(g,'Total battle stats',fmt(state.stats?.total));tile(g,'Last verified',state.stats?.at?new Date(state.stats.at).toISOString().slice(11,16)+' TCT':'—');
  if(allowed('war'))link(panel,'Open faction and war page','factions.php?step=your&type=1');
 }else if(tab==='War'&&allowed('war')){
  const a=node('div',null,panel,'sx-action');node('div','YOUR WAR ORDERS',a,'sx-caption');node('strong','Assigned targets',a);
  const label=node('label','Ranked war ID',panel,'sx-field'),input=node('input',null,label);input.inputMode='numeric';input.value=get('factionstaxx-war')||'';
  const out=node('div',null,panel);
  btn('Load my orders',panel,async()=>{const id=input.value.trim(),g=generation;if(!/^[1-9][0-9]{0,9}$/.test(id)){out.textContent='Enter a valid war ID.';return}set('factionstaxx-war',id);out.textContent='Loading…';
   try{const data=await request('war-orders?war='+id);if(g!==generation||!allowed('war')||tab!=='War')return;out.replaceChildren();
    if(data.duty)node('p','Duty: '+data.duty,out);
    for(const t of data.targets||[]){if(!Number.isSafeInteger(t.id)||t.id<=0)continue;const c=node('div',null,out,'sx-card');node('strong',t.role+' · '+t.id,c);if(t.claim)node('p',t.claim==='mine'?'Your active claim':'Already claimed',c,'sx-warn');link(c,'Profile','profiles.php?XID='+t.id);node('span',' · ',c);link(c,'Attack','loader.php?sid=attack&user2ID='+t.id)}
    if(!data.duty&&!data.targets?.length)node('p','No orders assigned.',out);
   }catch(e){if(g!==generation)return;out.textContent=e.message;if(e.status===401||e.status===403){clear();generation++;message='Access must be verified again.';render()}}},'sx-primary');
  node('p','Automatic war discovery and target recommendations are planned. No attacks are performed automatically.',panel,'sx-caption');
 }else if(tab==='Progress'&&allowed('personal')){
  const g=node('div',null,panel,'sx-grid');for(const [k,label] of [['strength','Strength'],['defense','Defence'],['speed','Speed'],['dexterity','Dexterity']])tile(g,label,fmt(state.stats?.[k]));tile(g,'Total',fmt(state.stats?.total));node('p','Latest verified reading only. Historical gains are not yet connected.',panel,'sx-caption');
 }else if(tab==='Members'&&allowed('stats_all')){
  const out=node('div',null,panel,'sx-scroll');
  btn('Load permitted member stats',panel,async()=>{const current=generation;out.replaceChildren();try{const r=await request('roster');if(current!==generation||!allowed('stats_all')||tab!=='Members'||panel.hidden)return;for(const p of r.members||[]){const c=node('div',null,out,'sx-card');node('strong',p.name,c);node('p','Total: '+fmt(p.stats?.total),c);for(const [k,label] of [['strength','STR'],['defense','DEF'],['speed','SPD'],['dexterity','DEX']])node('div',label+' '+fmt(p.stats?.[k]),c,'sx-caption')}}catch{clear();generation++;message='Access must be verified again.';render()}},'sx-primary');
 }else if(tab==='Settings'){
  node('p','Permissions are managed by faction leadership. Data sync can be stopped here.',panel);
  btn('Refresh now',panel,()=>void refresh(true));
  btn('Stop sync and sign out',panel,()=>void stop(false)).disabled=busy;
  btn('Stop sync and erase my stored stats',panel,()=>{if(confirm('Erase your latest stored battle-stat snapshot and stop sync?'))void stop(true)}).disabled=busy;
 }
 const nav=node('nav',null,panel,'sx-tabs');for(const t of tabs){const b=btn(t,nav,()=>{tab=t;generation++;render()});b.setAttribute('aria-pressed',String(t===tab))}
}
async function refresh(force=false){
 if(!acknowledged||busy||(!force&&Date.now()<retryAt))return;busy=true;const g=++generation;render();
 try{
  let data;
  if(force||!token||expires-Date.now()<5*60000){
   if(!/^[A-Za-z0-9]{16}$/.test(KEY))throw Error('Configure a Torn PDA API key with basic and battlestats access.');
   data=await request('session','PUT',KEY,{policy:POLICY,acknowledged:true});
   if(g!==generation||!acknowledged)return;
   token=data.token;expires=data.expires;set(sessionKey,JSON.stringify({token,expires}));
  }else data=await request('me');
  if(g!==generation||!acknowledged)return;
  if(!Array.isArray(data.permissions))throw Error('Invalid capability response');
  state=data;retryAt=0;message='Member access verified';
 }catch(e){if(g===generation){clear();retryAt=Date.now()+5*60000;message=e.message||'Connection unavailable'}}
 finally{busy=false;render()}
}
async function stop(erase){if(busy)return;generation++;acknowledged=false;try{localStorage.removeItem(consentKey)}catch{};try{if(token)await request(erase?'erase':'logout','PUT');else if(erase)throw Error('Reconnect first to erase your stored snapshot.');message=erase?'Snapshot erased; sync stopped.':'Automatic sync stopped.'}catch{message=erase?'Sync stopped locally; server erasure not confirmed. Reconnect to retry.':'Sync stopped locally.'}clear();render()}
render();if(acknowledged)void refresh();
setInterval(()=>{if(acknowledged&&!document.hidden)void refresh()},60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&acknowledged)void refresh()});
})();
