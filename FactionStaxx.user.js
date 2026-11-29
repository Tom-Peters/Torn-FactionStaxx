// ==UserScript==
// @name         FactionStaxx - Faction Tools
// @namespace    https://github.com/Tom-Peters/Torn-FactionStaxx
// @version      0.1.1
// @description  Compact read-only faction orders and manual target shortcuts.
// @author       IamEEKY
// @match        https://www.torn.com/*
// @match        https://torn.com/*
// @run-at       document-end
// @grant        none
// @updateURL    https://raw.githubusercontent.com/Tom-Peters/Torn-FactionStaxx/main/FactionStaxx.user.js
// @downloadURL  https://raw.githubusercontent.com/Tom-Peters/Torn-FactionStaxx/main/FactionStaxx.user.js
// ==/UserScript==
// Release 0.1.1: private/public update-channel verification; existing settings retained.
(function(){
 'use strict';
 if(window.top!==window.self||document.getElementById('factionstaxx-root'))return;
 const worker='https://warstaxx-shared-orders.tom-peters.workers.dev',faction=57819;
 const root=document.createElement('div');root.id='factionstaxx-root';
 root.style.cssText='position:fixed;right:5px;top:42%;z-index:2147483000;font:13px system-ui,sans-serif;color:#e8f6ff';
 const make=(tag,txt,parent)=>{const node=document.createElement(tag);if(txt)node.textContent=txt;if(parent)parent.append(node);return node;};
 const toggle=make('button','FS',root);
 toggle.style.cssText='background:#0a4d76;color:#e8f6ff;border:1px solid #55d7fa;border-radius:9px;padding:12px;font-weight:700';
 const panel=make('section','',root);panel.hidden=true;
 panel.style.cssText='width:min(310px,calc(100vw - 24px));max-height:65vh;overflow:auto;background:#08192d;border:1px solid #396e93;padding:12px;border-radius:10px;box-shadow:0 8px 24px #0009;position:absolute;right:0';
 toggle.onclick=()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));};
 const heading=make('h3','FactionStaxx · v0.1.1',panel);heading.style.cssText='color:#65d9ff;margin:0 0 8px';
 make('p','Your faction orders · read only',panel);
 const settings=make('details','',panel), summary=make('summary','Connection',settings);
 const label=make('label','Ranked war ID',settings),war=make('input','',label);
 war.type='text';war.inputMode='numeric';war.autocomplete='off';
 const keyLabel=make('label','Personal member access token',settings),token=make('input','',keyLabel);
 token.type='password';token.autocomplete='off';
 for(const el of [war,token])el.style.cssText='display:block;box-sizing:border-box;width:100%;padding:8px;margin:4px 0 8px;background:#122c43;color:#fff;border:1px solid #396e93;border-radius:6px';
 try{war.value=sessionStorage.getItem('factionstaxx-war')||'';}catch{}
 make('p','Use your own member grant. Never enter a Torn API key, leadership token or private installer token.',settings);
 const refresh=make('button','Refresh orders',panel);
 refresh.style.cssText='background:#0a4d76;border:1px solid #55d7fa;color:#fff;padding:8px;border-radius:6px;margin:8px 0';
 const status=make('p','Enter your war ID and member token.',panel);status.setAttribute('role','status');
 const results=make('div','',panel);
 const link=(text,path,parent)=>{const a=make('a',text,parent);a.href='https://www.torn.com/'+path;a.style.cssText='display:block;color:#65d9ff;margin:6px 0';return a;};
 make('h4','Quick links',panel);
 link('Faction and chain','factions.php?step=your&type=1',panel);
 link('Torn gym','gym.php',panel);
 const show=(data)=>{
   if(data.schema!==1||!Number.isSafeInteger(data.member)||!Array.isArray(data.targets))throw Error('invalid member response');
   if(data.duty)make('p','Duty: '+String(data.duty),results);
   for(const target of data.targets){
     const id=target.id;if(!Number.isSafeInteger(id)||id<=0)continue;
     const row=make('div','',results);row.style.cssText='border-top:1px solid #396e93;padding:8px 0';
     make('strong',String(target.role)+' · '+id,row);
     if(target.claim)make('p',target.claim==='mine'?'Your active claim':'Already claimed',row);
     link('Open player profile','profiles.php?XID='+id,row);
     link('Open attack page','loader.php?sid=attack&user2ID='+id,row);
   }
   if(!data.duty&&!data.targets.length)make('p','No assigned orders returned.',results);
 };
 refresh.onclick=async()=>{
   results.replaceChildren();
   if(!/^[1-9][0-9]{0,9}$/.test(war.value.trim())||!token.value.trim()){status.textContent='War ID and member token required.';return;}
   refresh.disabled=true;status.textContent='Checking member access…';
   try{
     const res=await fetch(worker+'/v2/factions/'+faction+'/wars/'+war.value.trim()+'/member-orders',{
       method:'GET',headers:{Authorization:'Bearer '+token.value.trim()},cache:'no-store',credentials:'omit',redirect:'error'});
     if(!res.ok){status.textContent=res.status===401||res.status===403?'Member access denied.': 'Orders unavailable; try again later.';return;}
     const data=await res.json();show(data);
     try{sessionStorage.setItem('factionstaxx-war',war.value.trim());}catch{}
     status.textContent='Orders refreshed · '+new Date().toISOString().slice(11,16)+' TCT';settings.open=false;
   }catch{results.replaceChildren();status.textContent='Orders unavailable. Use a valid member grant and check your connection.';}
   finally{refresh.disabled=false;}
 };
 document.body.append(root);
})();
