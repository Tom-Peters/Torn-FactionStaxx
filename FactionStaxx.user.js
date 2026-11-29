// ==UserScript==
// @name         FactionStaxx - Faction Tools
// @namespace    https://github.com/Tom-Peters/Torn-FactionStaxx
// @version      0.1.3
// @description  Compact read-only faction orders and manual target shortcuts.
// @author       IamEEKY
// @match        https://www.torn.com/*
// @match        https://torn.com/*
// @run-at       document-end
// @grant        none
// @updateURL    https://raw.githubusercontent.com/Tom-Peters/Torn-FactionStaxx/main/FactionStaxx.user.js
// @downloadURL  https://raw.githubusercontent.com/Tom-Peters/Torn-FactionStaxx/main/FactionStaxx.user.js
// ==/UserScript==
// First live visual release. Existing scoped member-order API stays in use.
(function(){
'use strict';
if(window.top!==window.self||document.getElementById('factionstaxx-root'))return;
const worker='https://warstaxx-shared-orders.tom-peters.workers.dev',faction=57819;
const style=document.createElement('style');style.textContent="/* Staxx design tokens v1 — scoped, no remote dependencies */\n.staxx-v2{--sx-bg:#08192d;--sx-card:#14243a;--sx-action:#10263e;--sx-accent:#38bdf8;--sx-text:#e8f6ff;--sx-muted:#94a3b8;--sx-border:#396e93;--sx-good:#4ade80;--sx-danger:#f87171;--sx-warn:#fbbf24;--sx-recovery:#a78bfa;color:var(--sx-text);font:14px/1.4 system-ui,sans-serif;color-scheme:dark}\n.staxx-v2 *{box-sizing:border-box}.staxx-v2 [hidden]{display:none!important}\n.staxx-v2 .sx-panel{background:var(--sx-bg);border:1px solid var(--sx-border);border-radius:14px;padding:14px;max-height:80dvh;overflow:auto;overscroll-behavior:contain}\n.staxx-v2 .sx-header{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}.staxx-v2 .sx-title{font-size:23px;font-weight:850;letter-spacing:-.6px;margin:0}.staxx-v2 .sx-accent{color:var(--sx-accent)}\n.staxx-v2 .sx-caption{font-size:11px;color:var(--sx-muted);margin:4px 0;letter-spacing:.2px}.staxx-v2 .sx-action{background:var(--sx-action);border-radius:12px;padding:14px;margin:12px 0}.staxx-v2 .sx-action strong{font-size:20px;color:var(--sx-accent);display:block}\n.staxx-v2 .sx-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:10px 0}.staxx-v2 .sx-card{background:var(--sx-card);padding:12px;border-radius:10px;min-width:0}.staxx-v2 .sx-number{font-size:23px;font-weight:800;overflow-wrap:anywhere}\n.staxx-v2 .sx-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 0;border-bottom:1px solid #26374e}.staxx-v2 .sx-tabs{display:flex;flex-wrap:wrap;gap:6px;border-top:1px solid #26374e;padding-top:10px;margin-top:12px}.staxx-v2 button,.staxx-v2 input,.staxx-v2 select{font:inherit;color:var(--sx-text);background:#173b55;border:1px solid var(--sx-border);border-radius:8px;padding:9px;min-height:40px;max-width:100%}.staxx-v2 button{cursor:pointer}.staxx-v2 button[aria-pressed=true],.staxx-v2 .sx-primary{background:#155a82;border-color:var(--sx-accent);font-weight:750}.staxx-v2 button:focus-visible,.staxx-v2 input:focus-visible,.staxx-v2 select:focus-visible{outline:2px solid var(--sx-accent);outline-offset:2px}.staxx-v2 button:disabled{opacity:.55;cursor:default}.staxx-v2 a{color:var(--sx-accent)}.staxx-v2 .sx-good{color:var(--sx-good)}.staxx-v2 .sx-warn{color:var(--sx-warn)}.staxx-v2 .sx-danger{color:var(--sx-danger)}\n.staxx-v2 .sx-field{display:block;margin:9px 0}.staxx-v2 .sx-field input:not([type=checkbox]),.staxx-v2 .sx-field select{display:block;width:100%;margin-top:4px}.staxx-v2 input[type=checkbox]{min-height:0;accent-color:var(--sx-accent)}.staxx-v2 .sx-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;background:var(--sx-bg);border-bottom:1px solid var(--sx-border);padding:7px 10px}.staxx-v2 .sx-status{margin:8px 0;color:var(--sx-muted)}.staxx-v2 .sx-scroll{max-height:55dvh;overflow:auto}\n@media(prefers-reduced-motion:reduce){.staxx-v2 *{scroll-behavior:auto!important;transition:none!important}}\n"+'\n#factionstaxx-root{position:fixed;right:8px;top:24%;width:min(370px,calc(100vw - 16px));z-index:2147483000;pointer-events:none}#factionstaxx-root .sx-panel{pointer-events:auto;box-shadow:0 8px 24px #0009}#factionstaxx-root .sx-launch{display:block;margin-left:auto;pointer-events:auto}#factionstaxx-root .sx-card a{display:inline-block;padding:8px 0}';document.head.append(style);
const make=(tag,txt,parent,cls)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;if(parent)parent.append(n);return n;};
const button=(text,parent,fn,cls)=>{const b=make('button',text,parent,cls);b.type='button';b.onclick=fn;return b};
const link=(text,path,parent)=>{const a=make('a',text,parent);a.href='https://www.torn.com/'+path;return a};
const root=make('div',null,document.body,'staxx-v2');root.id='factionstaxx-root';
const toggle=button('FS',root,()=>open(panel.hidden),'sx-primary sx-launch');toggle.setAttribute('aria-label','Open FactionStaxx');toggle.setAttribute('aria-expanded','false');
const panel=make('section',null,root,'sx-panel');panel.hidden=true;
const barHost=make('div',null,document.body,'staxx-v2');barHost.id='factionstaxx-status-host';barHost.hidden=true;
document.body.prepend(barHost);
const bar=make('div',null,barHost,'sx-bar');
const barOpen=button('FS',bar,()=>open(true),'sx-primary');
barOpen.setAttribute('aria-label','Open FactionStaxx');
const barText=make('span','',bar,'sx-caption');
const barHide=button('×',bar,()=>{barHost.hidden=true;try{localStorage.setItem('factionstaxx-bar-hidden','1')}catch{}});
barHide.setAttribute('aria-label','Hide FactionStaxx status bar');
function barEnabled(){try{return localStorage.getItem('factionstaxx-bar-hidden')!=='1'}catch{return true}}
function hideBar(){barHost.hidden=true;barText.textContent=''}
function updateBar(text){barText.textContent=text;barHost.hidden=!barEnabled()}
const barSkin=document.createElement('style');barSkin.textContent='#factionstaxx-status-host{position:sticky;top:0;z-index:1000;max-width:100%;margin:0}#factionstaxx-status-host .sx-bar{min-height:36px;flex-wrap:nowrap}#factionstaxx-status-host .sx-bar button{min-height:30px;padding:4px 9px}#factionstaxx-status-host .sx-caption{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}';document.head.append(barSkin);

function open(v){panel.hidden=!v;toggle.setAttribute('aria-expanded',String(v))}
const head=make('header',null,panel,'sx-header'),brand=make('div',null,head),title=make('h2','Faction',brand,'sx-title');make('span','Staxx',title,'sx-accent');make('div','THE SYNDICATE OF THE GODLESS · v0.1.3',brand,'sx-caption');button('×',head,()=>open(false));
const action=make('div',null,panel,'sx-action');make('div','YOUR CURRENT ORDER',action,'sx-caption');const current=make('strong','Connect to view your orders',action);
const note=make('p','Personal orders · read only',action,'sx-caption');
const metrics=make('div',null,panel,'sx-grid');
function tile(label){const c=make('div',null,metrics,'sx-card');make('div',label,c,'sx-caption');return make('div','—',c,'sx-number')}
const assignments=tile('Assigned targets'),claims=tile('Active claims');
const settings=make('details',null,panel);settings.open=true;make('summary','Connection settings',settings);
const label=make('label','Ranked war ID',settings,'sx-field'),war=make('input',null,label);war.inputMode='numeric';war.autocomplete='off';
const keyLabel=make('label','Personal member access token',settings,'sx-field'),token=make('input',null,keyLabel);token.type='password';token.autocomplete='off';
try{war.value=sessionStorage.getItem('factionstaxx-war')||''}catch{}
make('p','Use only your personal member grant. Never enter a Torn API key, leadership token or private installer token here.',settings,'sx-caption');
let generation=0,busy=false,controller=null,expiry=null;
function clearOrders(reason){
 generation++;if(controller)controller.abort();controller=null;clearTimeout(expiry);
 hideBar();results.replaceChildren();assignments.textContent='—';claims.textContent='—';current.textContent='Connect to view your orders';note.textContent='Personal orders · read only';status.textContent=reason;busy=false;refresh.disabled=false;
}
const refresh=button('Refresh my orders',panel,()=>void load(),'sx-primary');refresh.style.width='100%';
const status=make('p','Enter your war ID and member token.',panel,'sx-status');status.setAttribute('role','status');
const results=make('div',null,panel);
const nav=make('nav',null,panel,'sx-tabs');button('Show status bar',nav,()=>{try{localStorage.removeItem('factionstaxx-bar-hidden')}catch{};if(assignments.textContent!=='—')barHost.hidden=false;else status.textContent='Refresh your orders to show the verified status bar.';});link('Faction / war','factions.php?step=your&type=1',nav);make('span','·',nav);link('Gym','gym.php',nav);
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
 if(!/^[1-9][0-9]{0,9}$/.test(id)||!key){status.textContent='War ID and member token required.';return}
 const g=generation;busy=true;refresh.disabled=true;controller=new AbortController();
 try{
  const res=await fetch(worker+'/v2/factions/'+faction+'/wars/'+id+'/member-orders',{method:'GET',headers:{Authorization:'Bearer '+key},cache:'no-store',credentials:'omit',redirect:'error',signal:controller.signal});
  if(g!==generation)return;
  if(!res.ok){clearOrders(res.status===401||res.status===403?'Member access denied.':'Orders unavailable; try again later.');return}
  const data=await res.json();if(g!==generation)return;show(data);
  try{sessionStorage.setItem('factionstaxx-war',id)}catch{}
  status.textContent='Member orders verified';settings.open=false;
  expiry=setTimeout(()=>clearOrders('Orders expired. Refresh to verify current access.'),60000);
 }catch{if(g===generation)clearOrders('Orders unavailable. Check your connection and member grant.')}
 finally{if(g===generation){busy=false;refresh.disabled=false;controller=null}}
}
})();
