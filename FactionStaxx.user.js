// ==UserScript==
// @name         FactionStaxx - Faction Tools
// @namespace    https://github.com/Tom-Peters/Torn-FactionStaxx
// @version      0.5.105
// @description  Automatic member recognition and permission-verified personal orders.
// @author       IamEEKY
// @match        https://www.torn.com/*
// @match        https://torn.com/*
// @run-at       document-end
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @connect      warstaxx-shared-orders.tom-peters.workers.dev
// @connect      api.torn.com
// @updateURL    https://raw.githubusercontent.com/Tom-Peters/Torn-FactionStaxx/main/FactionStaxx.user.js
// @downloadURL  https://raw.githubusercontent.com/Tom-Peters/Torn-FactionStaxx/main/FactionStaxx.user.js
// ==/UserScript==
// Release 0.5.105: visual Christmas loot trends and map performance.
(function(){
'use strict';
if(window.top!==window.self)return;
function boot(){
if(!document.body||!document.head||document.getElementById('factionstaxx-root'))return;
const worker='https://warstaxx-shared-orders.tom-peters.workers.dev',faction=57819;
// Retain absence approval logic and server compatibility, but hide its presentation and controls.
const showAbsenceApprovals=false;
const style=document.createElement('style');style.textContent="/* Staxx design tokens v1 \u2014 scoped, no remote dependencies */\n#factionstaxx-root :is(button,a,input,select,textarea,summary):focus-visible{outline:2px solid #54d7fa!important;outline-offset:2px}#factionstaxx-root :is(input,select,textarea){max-width:100%;box-sizing:border-box}@media(pointer:coarse){#factionstaxx-root :is(select,input[type=search],summary){min-height:36px}#factionstaxx-root summary{align-content:center}}.staxx-v2{--sx-bg:#08192d;--sx-card:#14243a;--sx-action:#10263e;--sx-accent:#38bdf8;--sx-text:#e8f6ff;--sx-muted:#94a3b8;--sx-border:#396e93;--sx-good:#4ade80;--sx-danger:#f87171;--sx-warn:#fbbf24;--sx-recovery:#a78bfa;color:var(--sx-text);font:14px/1.4 system-ui,sans-serif;color-scheme:dark}\n.staxx-v2 *{box-sizing:border-box}.staxx-v2 [hidden]{display:none!important}\n.staxx-v2 .sx-panel{background:var(--sx-bg);border:1px solid var(--sx-border);border-radius:14px;padding:14px;max-height:80dvh;overflow:auto;overscroll-behavior:contain}\n.staxx-v2 .sx-header{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}.staxx-v2 .sx-title{font-size:23px;font-weight:850;letter-spacing:-.6px;margin:0}.staxx-v2 .sx-accent{color:var(--sx-accent)}\n.staxx-v2 .sx-caption{font-size:11px;color:var(--sx-muted);margin:4px 0;letter-spacing:.2px}.staxx-v2 .sx-action{background:var(--sx-action);border-radius:12px;padding:14px;margin:12px 0}.staxx-v2 .sx-action strong{font-size:20px;color:var(--sx-accent);display:block}\n.staxx-v2 .sx-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:10px 0}.staxx-v2 .sx-card{background:var(--sx-card);padding:12px;border-radius:10px;min-width:0}.staxx-v2 .sx-number{font-size:23px;font-weight:800;overflow-wrap:anywhere}\n.staxx-v2 .sx-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 0;border-bottom:1px solid #26374e}.staxx-v2 .sx-tabs{display:flex;flex-wrap:wrap;gap:6px;border-top:1px solid #26374e;padding-top:10px;margin-top:12px}.staxx-v2 button,.staxx-v2 input,.staxx-v2 select{font:inherit;color:var(--sx-text);background:#173b55;border:1px solid var(--sx-border);border-radius:8px;padding:9px;min-height:40px;max-width:100%}.staxx-v2 button{cursor:pointer}.staxx-v2 button[aria-pressed=true],.staxx-v2 .sx-primary{background:#155a82;border-color:var(--sx-accent);font-weight:750}.staxx-v2 button:focus-visible,.staxx-v2 input:focus-visible,.staxx-v2 select:focus-visible{outline:2px solid var(--sx-accent);outline-offset:2px}.staxx-v2 button:disabled{opacity:.55;cursor:default}.staxx-v2 a{color:var(--sx-accent)}.staxx-v2 .sx-good{color:var(--sx-good)}.staxx-v2 .sx-warn{color:var(--sx-warn)}.staxx-v2 .sx-danger{color:var(--sx-danger)}\n.staxx-v2 .sx-field{display:block;margin:9px 0}.staxx-v2 .sx-field input:not([type=checkbox]),.staxx-v2 .sx-field select{display:block;width:100%;margin-top:4px}.staxx-v2 input[type=checkbox]{min-height:0;accent-color:var(--sx-accent)}.staxx-v2 .sx-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;background:var(--sx-bg);border-bottom:1px solid var(--sx-border);padding:7px 10px}.staxx-v2 .sx-status{margin:8px 0;color:var(--sx-muted)}.staxx-v2 .sx-scroll{max-height:55dvh;overflow:auto}\n@media(prefers-reduced-motion:reduce){.staxx-v2 *{scroll-behavior:auto!important;transition:none!important}}\n"+'\n#factionstaxx-root{position:fixed;right:8px;top:24%;width:min(370px,calc(100vw - 16px));z-index:2147483000;pointer-events:none}#factionstaxx-root .sx-panel{pointer-events:auto;box-shadow:0 8px 24px #0009}#factionstaxx-root .sx-launch{display:block;margin-left:auto;pointer-events:auto}#factionstaxx-root .sx-card a{display:inline-block;padding:8px 0}';
style.textContent+=`
#factionstaxx-root .fs-visual-board{display:grid;gap:8px;margin:10px 0;padding:10px;border:1px solid var(--sx-border,#26374e);border-radius:12px;background:rgba(15,23,42,.48);min-width:0}
#factionstaxx-root .fs-visual-board h3{margin:0 0 2px}
#factionstaxx-root .fs-visual-line{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;align-items:center;min-width:0}
#factionstaxx-root .fs-visual-line strong{font-variant-numeric:tabular-nums;overflow-wrap:anywhere;text-align:right}
#factionstaxx-root .fs-visual-track{grid-column:1/-1;height:7px;background:rgba(148,163,184,.16);border-radius:8px;overflow:hidden}
#factionstaxx-root .fs-visual-track span{display:block;height:100%;border-radius:8px}
#factionstaxx-root .fs-visual-track[data-known=false]{background:repeating-linear-gradient(135deg,#344155 0 4px,#202b3c 4px 8px)}
#factionstaxx-root .fs-visual-rank{padding:9px;border:1px solid var(--sx-border,#26374e);border-radius:10px;background:rgba(15,23,42,.5);margin:5px 0}
#factionstaxx-root .fs-visual-rank[data-mine=true]{border-color:#38bdf8;background:rgba(14,116,144,.14)}
#factionstaxx-root .fs-rank-name{font-weight:650;overflow-wrap:anywhere}
#factionstaxx-root .fs-visual-link-tile{display:grid;gap:5px;text-align:left;min-width:0;align-content:start}
#factionstaxx-root .fs-visual-link-tile strong{font-size:clamp(17px,2.5vw,24px);line-height:1.15;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-feature-tile{min-width:0}
#factionstaxx-root .fs-feature-tile .sx-number{font-variant-numeric:tabular-nums;overflow-wrap:anywhere;line-height:1.2}
#factionstaxx-root .fs-visual-section{margin:8px 0;min-width:0}
#factionstaxx-root .fs-visual-section>summary{font-weight:650;cursor:pointer;padding:6px 2px}
#factionstaxx-root .fs-visual-section[open]>summary{border-bottom:1px solid var(--sx-border,#26374e);margin-bottom:8px}
#factionstaxx-root .fs-visual-ring-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,125px),1fr));gap:8px;margin:9px 0}
#factionstaxx-root .fs-visual-ring-grid .fs-war-measure{min-width:0}
#factionstaxx-root .fs-visual-admin .sx-field{padding:5px 0;border-bottom:1px solid rgba(148,163,184,.10)}
@media(max-width:480px){#factionstaxx-root .fs-visual-board{padding:8px}#factionstaxx-root .fs-visual-line{gap:4px 6px}}
`;document.head.append(style);
const make=(tag,txt,parent,cls)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;if(parent)parent.append(n);return n;};
const button=(text,parent,fn,cls)=>{const b=make('button',text,parent,cls);b.type='button';b.onclick=fn;return b};
const link=(text,path,parent)=>{const a=make('a',text,parent);a.href='https://www.torn.com/'+String(path).replace(/^\/+/, '');return a};
const root=make('div',null,document.body,'staxx-v2');root.id='factionstaxx-root';
const toggle=button('FS',root,()=>open(panel.hidden),'sx-primary sx-launch');toggle.title='FactionStaxx 0.5.105';toggle.style.cssText='visibility:visible!important;opacity:1!important;min-width:44px;min-height:40px;pointer-events:auto!important';toggle.setAttribute('aria-label','Open FactionStaxx');toggle.setAttribute('aria-expanded','false');
const panel=make('section',null,root,'sx-panel');panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','FactionStaxx');
const barHost=make('div',null,null,'staxx-v2');barHost.id='factionstaxx-status-host';barHost.hidden=true;
const bar=make('div',null,barHost,'sx-bar');
const barOpen=button('FS',bar,()=>open(panel.hidden),'sx-primary');
barOpen.setAttribute('aria-label','Open FactionStaxx');
const barText=make('span','',bar,'fs-top-phase');
const barMain=make('div',null,bar,'fs-top-main');barMain.append(barText);
const barPlan=make('span','',barMain,'fs-top-plan');
const barData=make('div',null,barHost,'fs-top-data');
const barValues={};
for(const [key,label] of [['drug','Drug cooldown'],['objectives','Objectives'],['reset','Daily reset']]){
 const cell=make('button',null,barData,'fs-top-cell');cell.type='button';cell.setAttribute('aria-label',({drug:'Drug cooldown',objectives:'Daily objectives',reset:'Daily reset'})[key]);
 make('span',label,cell,'fs-top-label');barValues[key]=make('strong','\u2014',cell,'fs-top-value');
 cell.onclick=()=>{open(true);if(warWorkspaceActive())return;if(allowedFeature('objectives')){objectivePeriod='today';void selectFeature('objectives')}};
}
const barCompCell=make('button',null,barData,'fs-top-cell');
barCompCell.type='button';barCompCell.hidden=true;barCompCell.setAttribute('aria-label','Your competition position');
make('span','Competition',barCompCell,'fs-top-label');barValues.competition=make('strong','--',barCompCell,'fs-top-value');
barCompCell.onclick=()=>{if(!allowedFeature('competitions'))return;open(true);void selectFeature('competitions')};
const barHint=make('div','',barHost,'fs-top-hint');
const barHide=button('\u00d7',bar,()=>{barHost.hidden=true;syncLauncher();try{localStorage.setItem('factionstaxx-bar-hidden','1')}catch{}});
barHide.setAttribute('aria-label','Hide FactionStaxx status bar');
function barEnabled(){try{return localStorage.getItem('factionstaxx-bar-hidden')!=='1'}catch{return true}}
// Mount inside Torn's content, not above or over its native sticky header.
// If Torn replaces the content during navigation, reattach to the new host.
function statusBarAnchor(doc=document){
 for(const selector of ['#mainContainer .content-wrapper','#mainContent','#main-content','main,[role="main"]']){
  for(const node of doc.querySelectorAll(selector)){
   if(node.isConnected&&!node.closest('#factionstaxx-root,#factionstaxx-status-host')&&node.getClientRects().length)return node;
  }
 }
 return null;
}
function mountStatusBar(){
 const host=statusBarAnchor();
 if(host){if(barHost.parentElement!==host)host.prepend(barHost);}
 else if(barHost.isConnected)barHost.remove();
 syncLauncher();
 return !!host;
}
function syncLauncher(){const visible=!barHost.hidden&&barHost.isConnected&&barEnabled()&&(barResuming||statusBarAllowed());toggle.hidden=visible;toggle.style.display=visible?'none':'block';barOpen.setAttribute('aria-expanded',String(!panel.hidden));}
function hideBar(){barResuming=false;barCompCell.hidden=true;barData.classList.remove('fs-has-comp');barCompetition=null;barCompetitionAt=0;barHost.hidden=true;barText.textContent='';barPlan.textContent='';barHint.textContent='';for(const v of Object.values(barValues))v.textContent='\u2014';toggle.textContent='FS';toggle.style.borderColor='';syncLauncher()}
let barOrderText='',barObjectives=null,barFetchAt=0,barObjectiveAt=0,barPolling=false,barResuming=false,barCompetition=null,barCompetitionAt=0;
function statusBarAllowed(){return !!(identity?.member&&verified?.id===identity.id&&session?.expires>Date.now()&&verified.permissions?.includes('status_bar'))}
function updateBar(text){
 barResuming=false;
 if(typeof text==='string')barOrderText=text;
 const phase=verified?.war?.phase||'unknown';
 barHost.hidden=!(barEnabled()&&statusBarAllowed());
 if(!barHost.hidden)mountStatusBar();
 bar.style.borderBottomColor=phaseColor(phase);toggle.style.borderColor=phaseColor(phase);
 syncLauncher();paintStatusBar();
 if(!barHost.hidden)void pollStatusBar();
}
function statusObjectiveSummary(o,now=Date.now()){
 if(!o||o.day!==Math.floor(now/86400000)*86400000)return null;
 if(o.absent||!['training','peace'].includes(o.phase))return {text:'Paused',remaining:null};
 const f=(Array.isArray(o.fields)?o.fields:[]).filter(x=>Number.isFinite(x.target)&&x.target>0),met=f.filter(x=>x.met).length;
 return {text:f.length?met+'/'+f.length:'None',remaining:f.length-met};
}
function competitionBarSummary(data,now=Date.now()){
 const p=data?.position,c=data?.competitions?.find(c=>['active','paused'].includes(c.status));
 if(!p||!c||p.competitionId!==c.id||!Number.isFinite(data.receivedAt)||now-data.receivedAt>600000)return null;
 const rank=Number.isSafeInteger(p.rank)&&p.rank>0?p.rank:null;
 const count=Number.isSafeInteger(p.rankedCount)?p.rankedCount:null;
 return {text:rank?'#'+rank+(count?' / '+count:'')+(p.partial?'*':''):p.awaitingResults?'Pending':'Unranked',title:c.title+' - '+competitionChallengeName(c.metric)+(rank?' - position '+rank+(count?' of '+count+' ranked':''):' - awaiting score')+(p.partial?' (partial logs)':'')+(Number.isFinite(p.asOf)?' - updated '+new Date(p.asOf).toISOString().slice(11,16)+' TCT':''),color:rank===1?'#fbbf24':rank?'#38bdf8':'#94a3b8'};
}
function warMode(w,now=Date.now()){
 if(!w||!Number.isSafeInteger(w.warId)||w.warId<=0)return w?.phase==='unknown'||!w?'unknown':'normal';
 if(w.phase==='war')return 'war';
 if(w.phase==='preparation'){
  if(Number.isFinite(w.startAt)&&w.startAt>0)return w.startAt-now<=172800000?'stacking':'preparing';
  return w.mode==='stacking'?'stacking':'preparing';
 }
 return 'unknown';
}
function warWorkspaceActive(){return ['preparing','stacking','war'].includes(warMode(verified?.war));}
function warTime(at,now=Date.now()){
 if(!Number.isFinite(at))return 'Unknown';
 const m=Math.max(0,Math.ceil((at-now)/60000)),d=Math.floor(m/1440),h=Math.floor(m%1440/60);
 return (d?d+'d ':'')+(h?h+'h ':'')+m%60+'m';
}
function freshWarResources(now=Date.now()){
 return verified?.permissions?.includes('personal')&&resourceCache?.player===identity?.id&&now-resourceCache.at<180000?resourceCache:null;
}
function warStackSummary(data,now=Date.now()){
 const e=Number.isSafeInteger(data?.energy?.current)&&data.energy.current>=0?data.energy.current:null;
 const ready=Number.isFinite(data?.drugReadyAt)?data.drugReadyAt:null;
 return {energy:e,remaining:e===null?null:Math.max(0,1000-e),drug:ready===null?'Unknown':ready<=now?'Ready':warTime(ready,now)};
}
function setWarBarCell(key,label,value,hidden=false){
 const cell=barValues[key].parentElement;cell.hidden=hidden;cell.querySelector('.fs-top-label').textContent=label;cell.setAttribute('aria-label',label);barValues[key].textContent=value;
}
function restoreNormalBar(){
 if(!barData.classList.contains('fs-war-bar'))return;
 barData.classList.remove('fs-war-bar');
 setWarBarCell('drug','Drug cooldown','\u2014');setWarBarCell('objectives','Objectives','\u2014');setWarBarCell('reset','Daily reset','\u2014');
}
let personalWarAdvice=null,warAdviceAt=0,warAdvicePending=null,warAdviceKey='';
function adviceContext(){
 return verified?.permissions?.includes('war')&&verified?.id===identity?.id&&session?.token&&session.expires>Date.now()&&warMode(verified.war)==='war'?verified.id+':'+verified.war.warId+':'+session.token:null;
}
function currentWarAdvice(now=Date.now()){
 const key=adviceContext();
 return key&&warAdviceKey===key&&personalWarAdvice&&now-personalWarAdvice.receivedAt<=90000?personalWarAdvice:null;
}
function effectiveWarOrder(data,energy){
 if(!data)return {order:'unknown',reason:'Awaiting verified war advice'};
 if(data.order==='attack'&&(!Number.isFinite(energy)||energy<25))return {order:'hold',reason:Number.isFinite(energy)?'Less than 25 E available':'Check your current energy before attacking'};
 return {order:data.order,reason:data.reason};
}
const adviceLabel=order=>({attack:'ATTACK',turtle:'TURTLE',travel:'TRAVEL',hold:'HOLD',unknown:'CHECK WAR'})[order]||'CHECK WAR';
const adviceColor=order=>({attack:'#4ade80',turtle:'#f87171',travel:'#60a5fa',hold:'#fbbf24',unknown:'#94a3b8'})[order]||'#94a3b8';
async function pollWarAdvice(force=false){
 const key=adviceContext();
 if(!key||document.hidden||panel.hidden&&barHost.hidden)return;
 if(key!==warAdviceKey){personalWarAdvice=null;warAdviceAt=0;warAdviceKey=key;}
 if(warAdvicePending===key||!force&&Date.now()-warAdviceAt<60000)return;
 warAdviceAt=Date.now();warAdvicePending=key;
 const auth=session.token,warId=verified.war.warId;
 try{
  const data=await v3('war-advice','GET',auth);
  if(adviceContext()!==key)return;
  if(data?.phase?.warId!==warId||!['attack','hold','turtle','travel','unknown'].includes(data.order)||!Array.isArray(data.targets)||!Array.isArray(data.upcoming))throw Error('Invalid war advice');
  personalWarAdvice={...data,receivedAt:Date.now()};
 }catch(e){if(adviceContext()===key)personalWarAdvice=null;}
 finally{if(warAdvicePending===key)warAdvicePending=null;}
}
function paintWarBar(mode,now){
 const w=verified.war,stack=warStackSummary(freshWarResources(now),now);
 const advice=mode==='war'?effectiveWarOrder(currentWarAdvice(now),stack.energy):null;
 barText.textContent=mode==='preparing'?'Preparing':mode==='stacking'?'Stacking':adviceLabel(advice.order);barText.style.color=advice?adviceColor(advice.order):phaseColor(mode==='preparing'?'preparation':mode);
 barPlan.textContent=mode==='war'?'Ranked war #'+w.warId:'Starts in '+warTime(w.startAt,now);barPlan.style.color=barText.style.color;
 barData.classList.add('fs-war-bar');
 setWarBarCell('drug','Drug cooldown',stack.drug,mode==='preparing');
 setWarBarCell('objectives',mode==='stacking'?'Energy remaining':'Energy',stack.energy===null?'\u2014':mode==='stacking'?stack.remaining+' E':stack.energy+' E',mode==='preparing');
 setWarBarCell('reset','War starts',warTime(w.startAt,now),mode==='war');
 barCompCell.hidden=true;barData.classList.remove('fs-has-comp');
 const comp=allowedFeature('competitions')&&barCompetition?.competitions?.some(c=>['ranked_war','ranked_war_respect','ranked_war_energy'].includes(c.metric)&&c.id===barCompetition.position?.competitionId)?competitionBarSummary(barCompetition,now):null;
 if(comp){barCompCell.hidden=false;barData.classList.add('fs-has-comp');barValues.competition.textContent=comp.text;barValues.competition.style.color=comp.color;barCompCell.title=comp.title;}
 barHint.textContent=mode==='preparing'?'Check medical supplies and equipment':mode==='stacking'?(stack.energy===null?'Energy unknown':stack.energy+' / 1000 E \u00b7 '+(stack.remaining?'Preserve energy':'Stack complete')):advice.reason;
 bar.style.borderBottomColor=barText.style.color;
}
function paintStatusBar(){
 if(barResuming&&barEnabled()){barValues.reset.textContent=countdownText(tctResetAt(),Date.now()).slice(0,5);return}
 if(!statusBarAllowed()||!barEnabled()){if(!barHost.hidden)hideBar();return}
 if(barHost.hidden||document.hidden)return;
 const now=Date.now(),phase=verified?.war?.phase||'unknown',reset=tctResetAt(now);
 const mode=warMode(verified?.war,now);if(['preparing','stacking','war'].includes(mode)){paintWarBar(mode,now);return}
 restoreNormalBar();
 barText.textContent=phaseName(phase);barText.style.color=phaseColor(phase);
 const next=verified?.war?.tomorrow?.at===reset?verified.war.tomorrow:verified?.war?.next?.at===reset?verified.war.next:barObjectives?.tomorrow?.at===reset?barObjectives.tomorrow:null;
 barPlan.textContent=next?'Tomorrow: '+phaseName(next.phase):'Tomorrow: awaiting plan';
 barPlan.style.color=next?phaseColor(next.phase):'#94a3b8';
 const data=verified.permissions.includes('personal')&&resourceCache?.player===identity.id&&now-resourceCache.at<180000?resourceCache:null;
 const ready=data?.drugReadyAt;barValues.drug.textContent=Number.isFinite(ready)?ready<=now?'Ready':countdownText(ready,now).slice(0,5):'\u2014';
 barValues.drug.style.color=Number.isFinite(ready)&&ready<=now?'#4ade80':'#fbbf24';
 const progress=verified.permissions.includes('objectives')?statusObjectiveSummary(barObjectives,now):null;
 barValues.objectives.textContent=progress?.text||'\u2014';barValues.objectives.style.color=progress?.remaining===0?'#4ade80':'#38bdf8';
 barValues.reset.textContent=countdownText(reset,now).slice(0,5);
 const comp=allowedFeature('competitions')?competitionBarSummary(barCompetition,now):null;
 barCompCell.hidden=!comp;barData.classList.toggle('fs-has-comp',!!comp);
 if(comp){barValues.competition.textContent=comp.text;barValues.competition.style.color=comp.color;barCompCell.title=comp.title;barCompCell.setAttribute('aria-label',comp.title+'; open competitions');}
 else{barValues.competition.textContent='--';barCompCell.title='';}
 barHint.textContent=['war','preparation'].includes(phase)?barOrderText||'Review war instructions':progress?.remaining===0?'Daily targets reached':Number.isFinite(progress?.remaining)?progress.remaining+' daily targets remaining':'Faction objectives awaiting evidence';
 if(memberPref('alerts')&&!['war','preparation'].includes(phase)){const alert=memberAlertText(barObjectives,data,now);if(alert)barHint.textContent=alert;}
}
async function pollStatusBar(){
 if(barPolling||barHost.hidden||document.hidden||!statusBarAllowed())return;
 const now=Date.now(),needResources=verified.permissions.includes('personal')&&now-barFetchAt>=60000,needGoals=!warWorkspaceActive()&&verified.permissions.includes('objectives')&&(now-barObjectiveAt>=120000||barObjectives&&barObjectives.day!==Math.floor(now/86400000)*86400000);
 const canComp=allowedFeature('competitions'),needComp=canComp&&now-barCompetitionAt>=300000;
 if(!canComp){barCompetition=null;barCompetitionAt=0;}
 if(!needResources&&!needGoals&&!needComp)return;
 const id=identity.id,auth=session.token,epoch=connectionEpoch;
 const fresh=()=>statusBarAllowed()&&identity?.id===id&&session?.token===auth&&epoch===connectionEpoch;
 barPolling=true;
 if(needResources)barFetchAt=now;if(needGoals)barObjectiveAt=now;if(needComp)barCompetitionAt=now;
 try{
  const [resources,goals,comp]=await Promise.allSettled([needResources?readLiveResources(id):null,needGoals?v3('objectives?period=today','GET',auth):null,needComp?v3('competition-home','GET',auth):null]);
  if(!fresh())return;
  if(needGoals)barObjectives=goals.status==='fulfilled'?goals.value:null;
  if(needComp&&comp.status==='fulfilled'&&allowedFeature('competitions'))barCompetition={...comp.value,receivedAt:Date.now()};
  if(needResources&&resources.status==='rejected'&&resourceCache?.player===id&&Date.now()-resourceCache.at>=180000)resourceCache=null;
  paintStatusBar();
 }finally{barPolling=false}
}

const panelFit=document.createElement('style');panelFit.textContent='#factionstaxx-root{top:24%;right:8px;width:min(390px,calc(100vw - 16px))}#factionstaxx-root[data-open="true"]{inset:0!important;width:100%!important;height:100dvh!important;display:flex;align-items:center;justify-content:center;pointer-events:auto;background:#0009;padding:max(8px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left))}#factionstaxx-root[data-open="true"] .sx-launch{display:none!important}#factionstaxx-root .sx-panel{width:min(1100px,100%);height:100%;max-height:none!important;overflow-y:auto!important;overscroll-behavior:contain;scrollbar-gutter:stable}#factionstaxx-root .sx-header{position:sticky;top:-14px;background:#08192d;z-index:3;padding:10px 0 8px;border-bottom:1px solid #26374e}#factionstaxx-root .sx-header button{min-width:44px}#factionstaxx-root .sx-tabs{gap:6px}#factionstaxx-root .sx-tabs button{flex:0 1 auto}#factionstaxx-root[data-open="true"] .sx-scroll{max-height:none} @media(max-width:600px){#factionstaxx-root[data-open="true"]{padding:0}#factionstaxx-root .sx-panel{border-radius:0;border:0;padding:max(12px,env(safe-area-inset-top)) 12px max(16px,env(safe-area-inset-bottom));width:100%}#factionstaxx-root .sx-header{top:0}#factionstaxx-root .sx-tabs button{flex:1 1 auto}} @media(min-width:720px){#factionstaxx-root .sx-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}';panelFit.textContent+="/* Staxx suite shell v2 */#factionstaxx-root{--staxx-surface:#08192d;--staxx-card:#14243a;--staxx-header:#0b1c30;--staxx-accent:#38bdf8;--staxx-line:#2a4964;--staxx-muted:#a6b9cb;--staxx-text:#e8f6ff;--staxx-radius:12px;--staxx-gap:8px;--staxx-tap:44px;color-scheme:dark}#factionstaxx-root .sx-panel{background:var(--staxx-surface)!important;color:var(--staxx-text)}#factionstaxx-root .sx-header{background:var(--staxx-header)!important;border-color:var(--staxx-line)!important;gap:8px}#factionstaxx-root .sx-card{background:var(--staxx-card)!important;border-radius:var(--staxx-radius);border-color:var(--staxx-line)}#factionstaxx-root .sx-tabs{gap:var(--staxx-gap)!important;padding:8px!important;background:var(--staxx-header)!important;border-color:var(--staxx-line)!important}#factionstaxx-root .sx-tabs button{min-height:var(--staxx-tap)!important;border-radius:9px!important;font-weight:750;white-space:normal;overflow-wrap:anywhere;line-height:1.25}#factionstaxx-root .sx-tabs button[aria-pressed=\"true\"]{background:#155a82!important;border-color:var(--staxx-accent)!important;color:#fff!important;box-shadow:inset 0 0 0 1px var(--staxx-accent)}#factionstaxx-root .sx-header button{min-height:44px;min-width:44px;border-radius:9px}#factionstaxx-root .staxx-suite-home{font:700 12px/1.2 system-ui,sans-serif;background:#142f48;color:#e8f6ff;border:1px solid #396e93;border-radius:9px;padding:7px 9px;min-height:44px;min-width:44px;white-space:nowrap;cursor:pointer}#factionstaxx-root :is(button,a,input,select,textarea,summary):focus-visible{outline:2px solid #38bdf8!important;outline-offset:2px}#factionstaxx-root :is(input,select,textarea){max-width:100%;box-sizing:border-box}@media(max-width:600px){#factionstaxx-root .sx-header{padding:10px!important}#factionstaxx-root .sx-tabs button{font-size:12px!important}#factionstaxx-root .sx-card{min-width:0}}@media(prefers-reduced-motion:reduce){#factionstaxx-root *{scroll-behavior:auto!important;transition:none!important}}body:not(:has(#staxx-hub-root)) #factionstaxx-root .staxx-suite-home{display:none!important}";document.head.append(panelFit);
const barSkin=document.createElement('style');barSkin.textContent='#factionstaxx-status-host{position:relative;top:auto;z-index:auto;width:100%;max-width:100%;margin:0 0 8px;flex:0 0 auto;grid-column:1/-1;clear:both;isolation:isolate}#factionstaxx-status-host[hidden]{display:none!important}#factionstaxx-status-host .sx-bar{min-height:36px;flex-wrap:nowrap}#factionstaxx-status-host .sx-bar button{min-height:30px;padding:4px 9px}#factionstaxx-status-host .sx-caption{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}';barSkin.textContent+='#factionstaxx-status-host{background:#08192d;color:#e8f6ff;font:12px/1.2 system-ui,sans-serif;border-bottom:1px solid #2a4964;box-sizing:border-box}#factionstaxx-status-host .sx-bar{padding:4px 7px;gap:6px;min-height:30px;border:0}#factionstaxx-status-host .sx-bar button{min-height:27px;padding:3px 8px;font-size:11px}#factionstaxx-status-host .fs-top-main{flex:1;min-width:0;display:flex;align-items:center;justify-content:space-between;gap:5px;flex-wrap:wrap}#factionstaxx-status-host .fs-top-phase{font-weight:800;font-size:12px}#factionstaxx-status-host .fs-top-plan{font-size:10px;font-weight:700}#factionstaxx-status-host .fs-top-data{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px;padding:0 6px 3px}#factionstaxx-status-host .fs-top-cell{min-width:0;min-height:31px;background:#14243a;border:1px solid #233b52;border-radius:5px;padding:3px 2px;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:2px;overflow:hidden}#factionstaxx-status-host .fs-top-label{font-size:10px;color:#94a3b8;line-height:1}#factionstaxx-status-host .fs-top-value{font-size:12px;font-weight:800;font-variant-numeric:tabular-nums;white-space:nowrap;color:#38bdf8;line-height:1.2}#factionstaxx-status-host .fs-top-hint{font-size:10px;color:#94a3b8;padding:0 8px 4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}@media(max-width:360px){#factionstaxx-status-host .fs-top-data{grid-template-columns:repeat(3,minmax(0,1fr))}}';barSkin.textContent+='#factionstaxx-status-host .fs-top-cell[hidden]{display:none!important}#factionstaxx-status-host .fs-top-data.fs-has-comp{grid-template-columns:repeat(4,minmax(0,1fr))}#factionstaxx-status-host .fs-has-comp .fs-top-label{font-size:9px}';barSkin.textContent+='#factionstaxx-status-host .fs-war-bar{display:flex;gap:3px}#factionstaxx-status-host .fs-war-bar .fs-top-cell:not([hidden]){flex:1}#factionstaxx-root .fs-war-focus-card{border:1px solid #396e93;margin:8px 0}#factionstaxx-root .fs-war-focused .fs-notices[hidden],#factionstaxx-root .fs-war-focused .fs-feature-nav[hidden],#factionstaxx-root .fs-war-focused .fs-orders[hidden]{display:none!important}';barSkin.textContent+='#factionstaxx-root .fs-stacking-command .sx-row{gap:6px;align-items:center}#factionstaxx-root .fs-stacking-members{display:grid;gap:6px;margin-top:6px}#factionstaxx-root .fs-stacking-member{border:1px solid #2a4964}#factionstaxx-root .fs-stacking-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}#factionstaxx-root .fs-stacking-grid>div{background:#10263e;padding:4px;border-radius:5px;min-width:0}#factionstaxx-root .fs-stacking-grid small,#factionstaxx-root .fs-stacking-grid strong{display:block;overflow-wrap:anywhere}#factionstaxx-root .fs-stacking-grid strong{font-size:13px}#factionstaxx-root .fs-stacking-command .sx-tabs button[aria-pressed=true]{background:#155a82}';barSkin.textContent+='#factionstaxx-root .fs-war-target{border:1px solid #2a4964;margin:6px 0}#factionstaxx-root .fs-war-target .sx-row{gap:6px;flex-wrap:wrap}';document.head.append(barSkin);

let priorBodyOverflow=null;
function open(v){
 v=Boolean(v);const changed=panel.hidden===v;
 if(v&&changed)document.dispatchEvent(new CustomEvent('staxx:closeall'));
 panel.hidden=!v;root.setAttribute('data-open',String(v));toggle.setAttribute('aria-expanded',String(v));syncLauncher();
 if(v){if(priorBodyOverflow===null){priorBodyOverflow=document.body.style.overflow;document.body.style.overflow='hidden';}if(changed){usualWarView=false;panel.scrollTop=0;if(verified)renderFeatureAccess();}else if(verified&&featureHost.hidden)renderFeatureAccess();if(!verified||Date.now()-identityCheckedAt>300000)void recognize();}
 else{setCircleExpanded(false);showAccountSettings(false);if(priorBodyOverflow!==null){document.body.style.overflow=priorBodyOverflow;priorBodyOverflow=null;}clearFeatureAccess();}
 if(changed)document.dispatchEvent(new CustomEvent('staxx:panel',{detail:{id:'faction',open:v}}));
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.preventDefault();open(false)}});
const phaseName=p=>({training:'Training',peace:'Peacetime',preparation:'War preparation',war:'Ranked war',recovery:'Recovery',unknown:'Unknown'})[p]||'Unknown';
const phaseColor=p=>({training:'#4ade80',peace:'#38bdf8',preparation:'#60a5fa',stacking:'#fbbf24',war:'#f87171',recovery:'#a78bfa',unknown:'#94a3b8'})[p]||'#94a3b8';
function phaseCountdown(next,now=Date.now()){
 if(!next||!Number.isFinite(next.at)||next.at<=now)return '';
 const minutes=Math.ceil((next.at-now)/60000),days=Math.floor(minutes/1440),hours=Math.floor(minutes%1440/60),mins=minutes%60;
 return phaseName(next.phase)+' in '+(days?days+'d ':'')+(hours?hours+'h ':'')+mins+'m (planned)';
}
function tctResetAt(now=Date.now()){return (Math.floor(now/86400000)+1)*86400000}
function countdownText(at,now=Date.now()){
 if(!Number.isFinite(at))return '\u2014';
 const sec=Math.max(0,Math.ceil((at-now)/1000)),h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;
 return [h,m,s].map(n=>String(n).padStart(2,'0')).join(':');
}
function parseLiveResources(bars,cooldown,now=Date.now()){
 const data={at:now};
 for(const key of ['energy','nerve','happy']){
  const b=bars?.bars?.[key]??(key==='happy'?bars?.bars?.happiness:null);
  if(Number.isSafeInteger(b?.current)&&b.current>=0&&Number.isSafeInteger(b?.maximum)&&b.maximum>0)data[key]={current:b.current,maximum:b.maximum};
 }
 const drug=cooldown?.cooldowns?.drug;if(Number.isSafeInteger(drug)&&drug>=0)data.drugReadyAt=now+drug*1000;
 const medical=cooldown?.cooldowns?.medical;if(Number.isSafeInteger(medical)&&medical>=0)data.medicalCooldown=medical;
 return Object.keys(data).length>1?data:null;
}
let resourceCache=null,resourceView=null,resourcePending=null;
async function readLiveResources(player,force=false){
 if(!force&&resourceCache?.player===player&&Date.now()-resourceCache.at<60000)return resourceCache;
 if(resourcePending?.player===player)return resourcePending.task;
 const epoch=connectionEpoch;
 const task=(async()=>{
  const [bars,cd]=await Promise.allSettled([tornRead('bars'),tornRead('cooldowns')]);
  const data=parseLiveResources(bars.status==='fulfilled'?bars.value:null,cd.status==='fulfilled'?cd.value:null);
  if(!data)throw Error('Resource selections unavailable');
  const result={...data,player};if(epoch===connectionEpoch&&identity?.id===player)resourceCache=result;return result;
 })();
 resourcePending={player,task};try{return await task}finally{if(resourcePending?.task===task)resourcePending=null}
}
function renderLiveResources(parent,fresh,planned){
 const player=identity?.id,reset=tctResetAt(),card=make('div',null,parent,'sx-card fs-live-card');
 const h=make('div',null,card,'sx-row');make('h3','Live resources',h);const reload=button('\u21bb',h,()=>void refresh(true));reload.setAttribute('aria-label','Refresh resources');
 const grid=make('div',null,card,'fs-live-grid'),tiles={},tracks={};
 for(const [key,label,color] of [['energy','Energy','#38bdf8'],['nerve','Nerve','#a78bfa'],['happy','Happiness','#fbbf24'],['drug','Drug cooldown','#4ade80']]){
  const cell=make('div',null,grid,'fs-live-tile');make('div',label,cell,'sx-caption');const value=make('strong','\u2014',cell,'fs-live-value');value.style.color=color;tiles[key]=value;
  if(key!=='drug'){const track=make('div',null,cell,'fs-visual-track fs-live-resource-track');track.dataset.known='false';track.setAttribute('aria-hidden','true');const fill=make('span',null,track);fill.style.background=color;tracks[key]={track,fill};}
 }
 const status=make('div','Reading Torn\u2026',card,'sx-caption');
 const planRow=make('div',null,card,'fs-reset-row'),left=make('div',null,planRow),right=make('div',null,planRow);
 make('div','DAILY RESET \u00b7 00:00 TCT',left,'sx-caption');const clock=make('strong','\u2014',left,'fs-live-value');clock.style.color='#38bdf8';
 make('div','TOMORROW \u00b7 PLANNED',right,'sx-caption');const next=make('strong','Awaiting schedule',right,'fs-live-value');
 let current=null,lastAttempt=0,busy=false,syncText='',serverAt=0;
 const live=()=>fresh()&&card.isConnected&&identity?.id===player;
 function tick(){
  if(!live())return;
  const now=Date.now(),nextReset=tctResetAt(now);clock.textContent=countdownText(nextReset,now);
  if(nextReset!==reset){resourceView=null;void selectFeature('objectives');return}
  const p=planned?.at===nextReset?planned:verified?.war?.tomorrow?.at===nextReset?verified.war.tomorrow:verified?.war?.next?.at===nextReset?verified.war.next:null;
  next.textContent=p?phaseName(p.phase):'Awaiting schedule';next.style.color=phaseColor(p?.phase);
  for(const key of ['energy','nerve','happy']){const b=current?.[key];tiles[key].textContent=b?fmt(b.current)+' / '+fmt(b.maximum):'\u2014';const known=Number.isFinite(b?.current)&&b.current>=0&&Number.isFinite(b?.maximum)&&b.maximum>0;const {track,fill}=tracks[key];track.dataset.known=String(known);fill.style.width=known?Math.min(100,100*b.current/b.maximum)+'%':'0%';track.title=known&&b.current>b.maximum?'Above natural maximum: '+fmt(b.current-b.maximum):'';}
  tiles.drug.textContent=Number.isFinite(current?.drugReadyAt)?current.drugReadyAt<=now?'Ready':countdownText(current.drugReadyAt,now):'\u2014';
  status.textContent=(current?'Torn reading '+Math.max(0,Math.floor((now-current.at)/1000))+'s ago':'Resources unavailable')+(syncText?' \u00b7 '+syncText:'');
  if(!busy&&now-lastAttempt>=60000)void refresh(false);
 }
 async function refresh(force=false){
  if(!live()||busy)return;busy=true;lastAttempt=Date.now();reload.disabled=true;
  try{const data=await readLiveResources(player,force);if(live())current=data}catch{if(live())current=null}
  if(live()){
   if(!resourceConsentFor(player))syncText='Server sharing off \u00b7 enable in settings';
   else if(Date.now()-serverAt>=120000||force){
    serverAt=Date.now();try{const d=await v3('resources');if(live())syncText=Number.isFinite(d?.resources?.at)?'Server synced '+Math.max(0,Math.floor((Date.now()-d.resources.at)/60000))+'m ago':'Awaiting server sync'}
    catch{if(live())syncText='Server sync unavailable'}
   }
  }
  busy=false;reload.disabled=false;if(live())tick();
 }
 resourceView={tick,live};lastAttempt=Date.now();void refresh(false);tick();
}
function phaseRecommendation(phase,role,energy,stats,objectives){
 if(objectives?.absent)return {title:showAbsenceApprovals?'Approved absence':'Objectives paused',detail:showAbsenceApprovals?'No ranked objectives today. Follow agreed absence guidance.':'No ranked objectives today.'};
 if(phase==='war')return {title:role.includes('skull')?'Review Black Skull assignments':'Review your war orders',detail:'Keep energy available for assigned duties; do not train unless cleared.'};
 if(phase==='preparation')return {title:'Prepare for ranked war',detail:'Check orders, medical supplies and energy stacking instructions.'};
 if(phase==='recovery')return {title:'Recover and review cooldowns',detail:'Check personal recovery objectives before committing energy.'};
 if(!['peace','training'].includes(phase))return {title:'Verify faction phase',detail:'Do not assume training or war instructions while phase evidence is unknown.'};
 const fields=Array.isArray(objectives?.fields)?objectives.fields:[],gym=fields.find(f=>f.key==='gym'),refill=fields.find(f=>f.key==='energyRefill');
 const available=Number.isFinite(energy?.current)&&energy.current>=0?energy.current:null;
 const knownStats=['strength','defense','speed','dexterity'].filter(k=>Number.isFinite(stats?.[k])&&stats[k]>=0).sort((a,b)=>stats[a]-stats[b]);
 const focus=knownStats.length===4?' Lowest recorded stat: '+knownStats[0]+'. Check gym ratios and your training plan.':'';
 if(available!==null&&available>=5&&gym&&!gym.met)return {title:'Review gym training plan',detail:'Available energy: '+available+' E. '+(gym.actual===null?'Training progress not yet verified.':'Recorded target: '+gym.actual+' / '+gym.target+' E.')+focus};
 if(refill?.known&&refill.actual===0&&refill.target>0)return {title:'Review daily energy refill',detail:'Refill not recorded as used. Check points, current energy and cooldowns before deciding.'};
 if(gym?.met)return {title:'Training target reached',detail:'Review remaining phase objectives and your next planned session.'};
 return {title:'Review training objectives',detail:(available===null?'Current energy unavailable.':'Available energy: '+available+' E.')+focus};
}
let recommendationAt=0,recommendationCache=null;
async function refreshRecommendation(d,attempt){
 const phase=d.war?.phase||'unknown';
 if(phase==='war'&&d.war?.warId)return;
 const live=()=>attempt===connectionEpoch&&verified?.id===d.id;
 const render=(energy,objectives)=>{if(!live())return;const rec=phaseRecommendation(phase,d.groups||[],energy,d.stats,objectives);current.textContent=rec.title;note.textContent=rec.detail;};
 render(null,null);
 if(!['training','peace','recovery','preparation'].includes(phase))return;
 if(recommendationCache?.id===d.id&&recommendationCache.phase===phase&&Date.now()-recommendationAt<300000){render(recommendationCache.energy,recommendationCache.objectives);return}
 const [bars,objectives]=await Promise.all([readLiveResources(d.id).catch(()=>null),d.permissions.includes('objectives')?v3('objectives?period=today').catch(()=>null):null]);
 if(!live())return;
 recommendationAt=Date.now();recommendationCache={id:d.id,phase,energy:bars?.energy,objectives};if(objectives){barObjectives=objectives;barObjectiveAt=Date.now()}render(recommendationCache.energy,objectives);paintStatusBar();
}
const head=make('header',null,panel,'sx-header'),brand=make('div',null,head),title=make('h2','Faction',brand,'sx-title');make('span','Staxx',title,'sx-accent');make('div','THE SYNDICATE OF THE GODLESS \u00b7 v0.5.105',brand,'sx-caption');const suiteHome=button('Tools',head,()=>{const hub=document.getElementById('staxx-hub-home-bridge')||document.getElementById('staxx-hub-toggle');if(hub){open(false);hub.click() }},'staxx-suite-home');suiteHome.setAttribute('aria-label','Return to TornStaxx tools');const closePanel=button('Close \u00d7',head,()=>open(false));closePanel.setAttribute('aria-label','Close FactionStaxx');
const action=make('div',null,panel,'sx-action');make('div','YOUR CURRENT ORDER',action,'sx-caption');const current=make('strong','Connect to view your orders',action);
const note=make('p','Personal orders \u00b7 read only',action,'sx-caption');
const nextPhaseLine=make('p','',action,'sx-caption');
function updatePhaseCountdown(){const next=verified?.war?.next;nextPhaseLine.textContent=phaseCountdown(next);nextPhaseLine.hidden=!nextPhaseLine.textContent;}

const metrics=make('div',null,panel,'sx-grid');
function tile(label){const c=make('div',null,metrics,'sx-card');make('div',label,c,'sx-caption');return make('div','\u2014',c,'sx-number')}
const assignments=tile('Assigned targets'),claims=tile('Active claims');
const welcomeRow=make('div',null,brand,'fs-welcome-row');
const identityName=make('span','Checking account\u2026',welcomeRow,'fs-welcome');
const connectionStatus=make('span','Connecting\u2026',welcomeRow,'fs-connection');connectionStatus.setAttribute('role','status');connectionStatus.dataset.state='pending';
const headerActions=make('div',null,head,'fs-header-actions');
const settingsButton=button('\u2699',headerActions,()=>showAccountSettings(identityBox.hidden),'fs-settings-button');
settingsButton.title='Account settings';settingsButton.setAttribute('aria-label','Account settings');settingsButton.setAttribute('aria-expanded','false');settingsButton.setAttribute('aria-controls','fs-account-settings');
const expandCircle=button('Expand',headerActions,()=>setCircleExpanded(!root.classList.contains('fs-circle-expanded')),'fs-circle-expand');
expandCircle.hidden=true;expandCircle.setAttribute('aria-label','Expand faction panel');
headerActions.append(suiteHome,expandCircle,settingsButton,closePanel);
// Section navigation is rendered as permission-filtered buttons in the workspace.
function setCircleExpanded(value){
 const enabled=Boolean(value)&&!!session?.token&&session.expires>Date.now()&&innerCircleMember(verified);
 root.classList.toggle('fs-circle-expanded',enabled);
 expandCircle.textContent=enabled?'Shrink':'Expand';
 expandCircle.setAttribute('aria-label',enabled?'Restore faction panel':'Expand faction panel');
 expandCircle.setAttribute('aria-pressed',String(enabled));
}
const identityBox=make('section',null,panel,'fs-account');identityBox.id='fs-account-settings';identityBox.hidden=true;
const accountHead=make('div',null,identityBox,'sx-row fs-settings-head');const accountTitle=make('strong','Account settings',accountHead);accountTitle.id='fs-account-title';identityBox.setAttribute('aria-labelledby',accountTitle.id);
const accountDone=button('Done',accountHead,()=>showAccountSettings(false));
head.after(identityBox);
function showAccountSettings(show){identityBox.hidden=!show;settingsButton.setAttribute('aria-expanded',String(show));if(!show){keyInput.value='';if(document.activeElement&&identityBox.contains(document.activeElement))settingsButton.focus();}}
function updateConnectionStatus(){
 const live=!!(verified&&session?.expires>Date.now()&&identity?.id===verified.id);
 const state=live?'connected':recognizing||connecting?'pending':identity?.member?'disconnected':'unverified';
 connectionStatus.dataset.state=state;
 const connectionLabel=live?'Connected to faction server':state==='pending'?'Connecting\u2026':state==='disconnected'?'Not connected':'Not verified';if(connectionStatus.textContent!==connectionLabel)connectionStatus.textContent=connectionLabel;
 connectionStatus.title=live?'Faction server session verified':'Open account settings to check or reconnect';
 settingsButton.dataset.attention=String(!live&&state!=='pending');
}
const identityNote=make('p','Your identity is checked directly with Torn first.',identityBox,'sx-caption');
const connectionSection=make('div',null,identityBox,'fs-settings-section');make('h3','Connection',connectionSection);connectionSection.append(identityNote);const identityActions=make('div',null,connectionSection,'sx-tabs');const sharingSection=make('div',null,identityBox,'fs-settings-section');make('h3','Data sharing',sharingSection);const sharingControls=make('div',null,sharingSection,'fs-sharing-controls');sharingControls.setAttribute('role','group');sharingControls.setAttribute('aria-label','Data sharing controls');
make('p','Successful FactionStaxx connections are recorded for the daily leadership-only Discord adoption report, independently of optional resource and activity sharing. The report shows only confirmed connection counts and members whose connection has not yet been confirmed.',connectionSection,'sx-caption');
// PDA injects its own key; desktop userscript managers keep a separate local key.
const injectedPdaKey='###PDA-APIKEY###',browserKeySlot='factionstaxx-browser-api-key-v1';
const validApiKey=value=>typeof value==='string'&&/^[A-Za-z0-9]{16}$/.test(value);
const hasPdaKey=validApiKey(injectedPdaKey);
function readBrowserKey(){
 try{if(typeof GM_getValue==='function'){const value=GM_getValue(browserKeySlot,'');return validApiKey(value)?value:''}}catch{}
 return '';
}
const browserKey=hasPdaKey?'':readBrowserKey();
const PDA_KEY=hasPdaKey?injectedPdaKey:browserKey,SESSION_POLICY='factionstaxx-2026-11-v2',V3=worker+'/v3/faction/';
const keySection=make('div',null,identityBox,'fs-settings-section');
identityBox.insertBefore(keySection,connectionSection);
make('h3','Torn API key',keySection);
const keyStatus=make('p',hasPdaKey?'Using your Torn PDA API key.':browserKey?'API key saved on this browser.':'No API key configured.',keySection,'sx-caption');
keyStatus.setAttribute('role','status');
const keyForm=make('div',null,keySection);keyForm.hidden=hasPdaKey;
const fsApiLabel=make('label',browserKey?'Replace API key':'Enter your Torn API key',keyForm,'sx-field');
const keyInput=make('input',null,fsApiLabel);
keyInput.type='password';keyInput.autocomplete='off';keyInput.spellcheck=false;keyInput.maxLength=64;keyInput.placeholder='Paste your 16-character Torn API key';keyInput.setAttribute('autocapitalize','none');
make('p','Stored in your userscript manager on this browser. The key is checked with Torn before saving. Faction server access still requires your consent.',keyForm,'sx-caption');
const keyActions=make('div',null,keyForm,'sx-tabs');
const keySave=button('Validate & save',keyActions,()=>void saveBrowserKey(),'sx-primary');
const keyRemove=button('Remove saved key',keyActions,()=>removeBrowserKey());keyRemove.hidden=!browserKey;
let keySaving=false;
keyInput.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();void saveBrowserKey()}});
function resetBrowserSession(){
 invalidateConnection();identity=null;identityKeyProof=null;identityCheckedAt=0;identityRetryAt=0;
 writeSession(identityCache,null);writeSession(sessionCache,null);writeSession(resumeCache,null);
}
async function saveBrowserKey(){
 if(hasPdaKey||keySaving)return;
 const candidate=keyInput.value.trim();
 if(!validApiKey(candidate)){keyStatus.textContent='Enter a valid 16-character Torn API key.';return}
 if(typeof GM_setValue!=='function'||typeof GM_getValue!=='function'){keyStatus.textContent='Private userscript storage unavailable. Check Tampermonkey permissions or update your userscript manager.';return}
 keySaving=true;keySave.disabled=true;keyRemove.disabled=true;keyInput.disabled=true;keyStatus.textContent='Checking your account with Torn\u2026';
 try{
  const [basic,member]=await Promise.all([tornRead('basic',candidate),tornRead('faction',candidate)]);
  const result=identityFrom(basic,member);
  if(!result){keyStatus.textContent='Torn account could not be verified. Check your key permissions.';return}
  if(!result.member){keyStatus.textContent='This API key does not belong to a current member of this faction.';return}
  try{GM_setValue(browserKeySlot,candidate);if(readBrowserKey()!==candidate)throw Error('Storage verification failed')}catch{keyStatus.textContent='Could not save your key in private userscript storage.';return}
  keyInput.value='';keyStatus.textContent='API key verified and saved. Reconnecting\u2026';
  resetBrowserSession();location.reload();
 }catch{keyStatus.textContent='Could not verify the API key. Check its permissions and try again.'}
 finally{keySaving=false;keySave.disabled=false;keyRemove.disabled=false;keyInput.disabled=false}
}
function removeBrowserKey(){
 if(hasPdaKey||keySaving||!browserKey)return;
 if(!confirm('Remove the saved API key from this browser? FactionStaxx will require a key again.'))return;
 try{if(typeof GM_deleteValue==='function')GM_deleteValue(browserKeySlot);else if(typeof GM_setValue==='function')GM_setValue(browserKeySlot,'');else throw Error('Storage unavailable');if(readBrowserKey())throw Error('Key still stored')}catch{keyStatus.textContent='Could not remove the saved key. Check userscript storage permissions.';return}
 keyInput.value='';resetBrowserSession();location.reload();
}
const identityCache='factionstaxx-recognition-v1',sessionCache='factionstaxx-verified-session-v1',resumeCache='factionstaxx-resume-v1';
let identity=null,recognizing=false,connecting=false,verified=null,session=null,identityCheckedAt=0,identityRetryAt=0;
let connectionEpoch=0,lastSessionAttempt=0,sessionSyncTimer=null,identityKeyProof=null;
const readSession=k=>{try{return JSON.parse(sessionStorage.getItem(k)||'null')}catch{return null}};
const writeSession=(k,v)=>{try{if(v===null)sessionStorage.removeItem(k);else sessionStorage.setItem(k,JSON.stringify(v))}catch{}};
const consentFor=id=>{try{return localStorage.getItem('factionstaxx-consent-'+id)===SESSION_POLICY}catch{return false}};
const gymChoice=id=>{try{return localStorage.getItem('factionstaxx-gym-consent-'+id)}catch{return null}};
const gymConsentFor=id=>gymChoice(id)==='1';
const gymWithdrawalPending=id=>{try{return localStorage.getItem('factionstaxx-gym-withdrawal-'+id)==='1'}catch{return false}};
function setGymWithdrawalPending(id,pending){try{if(pending)localStorage.setItem('factionstaxx-gym-withdrawal-'+id,'1');else localStorage.removeItem('factionstaxx-gym-withdrawal-'+id)}catch{}}

const activityConsentFor=id=>{try{return validId(id)&&consentFor(id)&&localStorage.getItem('factionstaxx-activity-consent-'+id)!=='0'}catch{return false}};
const resourceConsentFor=id=>{try{return validId(id)&&consentFor(id)&&localStorage.getItem('factionstaxx-resource-consent-'+id)!=='0'}catch{return false}};
const resourceSharing=button('Enable resource sharing',sharingControls,()=>void toggleResourceSharing());resourceSharing.hidden=true;
const activitySharing=button('Disable activity sharing',sharingControls,()=>void toggleActivitySharing());activitySharing.hidden=true;
const preferenceBox=make('details',null,identityBox,'fs-settings-section fs-member-detail');make('summary','Dashboard preferences',preferenceBox);
const preferences=[['alerts','Actionable in-app alerts'],['autoRefresh','Automatic activity refresh'],['resources','Show live resource card'],['timeline','Show activity timeline'],['extraActivity','Show detailed activity tiles'],['tomorrow','Show tomorrow briefing']];
const preferenceInputs={};const preferenceStatus=make('p','',preferenceBox,'sx-caption fs-pref-status');preferenceStatus.setAttribute('role','status');
function memberPref(key){try{return localStorage.getItem('factionstaxx-pref-'+identity?.id+'-'+key)!=='0'}catch{return true}}
const preferenceHints={alerts:'Suggested actions and reminders on your dashboard.',autoRefresh:'Refresh captured personal activity automatically.',resources:'Energy, cooldown and other live resources.',timeline:'Expandable history of captured personal activity.',extraActivity:'Show the additional activity counters.',tomorrow:'Preview objectives for tomorrow.'};
for(const [key,label] of preferences){const row=make('label',null,preferenceBox,'fs-setting-row'),copy=make('span',null,row,'fs-pref-copy');make('strong',label,copy);make('small',preferenceHints[key],copy,'sx-caption');const input=make('input',null,row);input.type='checkbox';input.setAttribute('role','switch');preferenceInputs[key]=input;input.onchange=()=>{if(!identity?.id)return;try{localStorage.setItem('factionstaxx-pref-'+identity.id+'-'+key,input.checked?'1':'0');preferenceStatus.textContent='Preference saved on this device.'}catch{input.checked=memberPref(key);preferenceStatus.textContent='Preference could not be saved.';return}if(activeFeature&&allowedFeature(activeFeature))void selectFeature(activeFeature);paintStatusBar()}}preferenceBox.append(preferenceStatus);
function refreshPreferences(){preferenceBox.hidden=!verified;if(!verified)preferenceStatus.textContent='';for(const [key,input] of Object.entries(preferenceInputs))input.checked=memberPref(key)}

const activityNotice=make('p','Activity sharing defaults to on. Only recognised gym, item, attack, refill, points and flight records are retained for 30 days. Authorised leadership can access them. Switch off here to stop collection and request deletion.',identityBox,'sx-caption');activityNotice.hidden=true;
async function toggleActivitySharing(){
 if(!identity?.member||!session?.token)return;
 const id=identity.id,auth=session.token,enabled=activityConsentFor(id);
 try{localStorage.setItem('factionstaxx-activity-consent-'+id,enabled?'0':'1')}catch{return}
 drawIdentity();
 if(enabled){try{await v3('activity','PUT',auth,{});activityNotice.textContent='Activity sharing off. Server deletion confirmed.'}catch{activityNotice.textContent='Activity sharing off locally; server deletion not confirmed.'}}
 else{activityNotice.textContent='Activity sharing on. Awaiting server collection.';void recognize(true)}
}
let resourceShareMessage=make('p','Live resource sharing is on by default for connected members. Authorised leadership can see the latest energy, nerve, happiness and drug cooldown when server collection is enabled. Disable sharing here at any time.',identityBox,'sx-caption');resourceShareMessage.hidden=true;sharingSection.append(resourceShareMessage,activityNotice);sharingSection.hidden=true;
const sharingNotice=make('div',null,panel,'fs-sharing-notice');sharingNotice.hidden=true;
make('span','Live resources and recognised activity sharing default to on. Review or opt out in settings.',sharingNotice,'sx-caption');
button('Settings',sharingNotice,()=>{showAccountSettings(true);identityBox.scrollIntoView({block:'nearest'})});
button('Dismiss',sharingNotice,()=>{try{localStorage.setItem('factionstaxx-sharing-notice-v2-'+identity.id,'1')}catch{}sharingNotice.hidden=true});
identityBox.after(sharingNotice);
const adoptionNotice=make('div',null,panel,'fs-sharing-notice');adoptionNotice.hidden=true;
make('span','FactionStaxx connection confirmation is included in a daily leadership Discord adoption report. Optional resource and activity sharing is separate.',adoptionNotice,'sx-caption');
button('Dismiss',adoptionNotice,()=>{try{localStorage.setItem('factionstaxx-adoption-notice-'+identity.id,'1')}catch{}adoptionNotice.hidden=true});
sharingNotice.after(adoptionNotice);
function refreshAdoptionNotice(){
 let seen=false;try{seen=localStorage.getItem('factionstaxx-adoption-notice-'+identity?.id)==='1'}catch{}
 adoptionNotice.hidden=!identity?.member||!consentFor(identity.id)||seen;
}
function refreshSharingNotice(){
 const permitted=!!(identity?.member&&verified?.permissions?.includes('personal')&&verified?.permissions?.includes('stats_sync'));
 resourceShareMessage.hidden=!permitted;
 let seen=false;try{seen=localStorage.getItem('factionstaxx-sharing-notice-v2-'+identity?.id)==='1'}catch{}
 sharingNotice.hidden=!permitted||(!resourceConsentFor(identity?.id)&&!activityConsentFor(identity?.id))||seen;
}
async function toggleResourceSharing(){
 if(!identity?.member||!session?.token)return;
 const id=identity.id,enabled=resourceConsentFor(id),auth=session.token;
 if(!enabled&&!confirm('Share your latest energy, nerve, happiness and drug cooldown with authorised faction leadership? The server reads Torn directly, stores only the latest snapshot for up to one hour of visibility, and never stores your API key. You can switch sharing off here.'))return;
 try{localStorage.setItem('factionstaxx-resource-consent-'+id,enabled?'0':'1')}catch{return}
 resourceShareMessage.hidden=false;resourceShareMessage.textContent=enabled?'Removing server snapshot\u2026':'Sharing enabled; waiting for verified server sync.';
 drawIdentity();
 if(enabled){try{await v3('resources','PUT',auth,{});resourceShareMessage.textContent='Sharing disabled; server snapshot removed.'}catch{resourceShareMessage.textContent='Sharing disabled locally; server deletion not confirmed.'}}
 else void recognize(true);
}
function chooseDefaultGymSharing(id){
 if(gymChoice(id)!==null)return;
 const share=confirm('FactionStaxx now includes actual gym training log gains in member development reports by default. Authorised leadership can view these gains, timestamps, energy and trains. Competition scores and ranks may appear on faction leaderboards and Discord. Raw logs and API keys are not stored; gym records normally expire after 90 days, except evidence needed for unfinished competitions. OK enables sharing; Cancel keeps it off. You can change this under My stats.');
 try{localStorage.setItem('factionstaxx-gym-consent-'+id,share?'1':'0')}catch{}
}
async function toggleGymConsent(){
 if(!identity?.member||!consentFor(identity.id))return;
 const id=identity.id,enabled=gymConsentFor(id);
 if(!enabled&&gymWithdrawalPending(id)){identityNote.textContent='Confirm your previous withdrawal with the faction server before enabling gym sharing again.';lastSessionAttempt=0;await recognize(true);return;}
 if(!enabled&&!confirm('Share actual gym training gains with authorised faction leadership? FactionStaxx will read only gym-category logs using your own Torn API key. The Worker normally retains gain, stat, timestamp, log ID and train/energy counts for 90 days; unfinished competitions may need longer. Competition scores may appear on faction leaderboards and Discord. No raw activity logs or API key are saved. You can disable collection or erase shared history.'))return;
 if(enabled&&!confirm('Stop gym sharing? Your current competition entry will be excluded when the server receives the withdrawal. You cannot re-enter that competition.'))return;
 try{localStorage.setItem('factionstaxx-gym-consent-'+id,enabled?'0':'1')}catch{return}
 if(enabled){
  setGymWithdrawalPending(id,true);
  if(verified?.competitionsEnabled===true&&session?.token){try{const result=await v3('competitions','PUT',session.token,{type:'withdraw_gym'});if(result?.saved===true)setGymWithdrawalPending(id,false);}catch{}}
 }
 lastSessionAttempt=0;await recognize(true);
 if(activeFeature==='personal')void selectFeature('personal');
}
const validId=v=>Number.isSafeInteger(v)&&v>0;
const verifyButton=button('Check account',identityActions,()=>void recognize(true));
const connectButton=button('Enable faction connection',identityActions,()=>void enableConnection(),'sx-primary');connectButton.hidden=true;
const signOut=button('Disconnect',identityActions,()=>void disconnect());signOut.hidden=true;
async function tornRead(selection,apiKey=PDA_KEY){
 const url='https://api.torn.com/v2/user/'+selection,headers={Authorization:'ApiKey '+apiKey,Accept:'application/json'};
 let res,body,timer;
 const controller=new AbortController();
 try{
  timer=setTimeout(()=>controller.abort(),10000);
  res=await fetch(url,{headers,cache:'no-store',credentials:'omit',redirect:'error',signal:controller.signal});
  body=await res.json();
 }catch{
  const native=await workerHttp(url,'GET',headers);
  res=native;body=native.data;
 }finally{clearTimeout(timer)}
 if(!res.ok)throw Error('Torn API HTTP '+res.status);
 if(!body||body.error)throw Error('Torn API rejected the request; check your Torn API key permissions.');
 return body;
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
 identityName.textContent=identity?'Welcome, '+identity.name:'Account not verified';
 updateConnectionStatus();
 connectButton.hidden=!identity?.member||!!verified||connecting;
 signOut.hidden=!identity?.member||!consentFor(identity.id);
 verifyButton.disabled=recognizing||connecting;
 resourceSharing.hidden=!verified?.permissions?.includes('personal')||!verified?.permissions?.includes('stats_sync');resourceSharing.textContent=resourceConsentFor(identity?.id)?'Disable resource sharing':'Enable resource sharing';activitySharing.hidden=resourceSharing.hidden;sharingSection.hidden=resourceSharing.hidden;activityNotice.hidden=resourceSharing.hidden;activitySharing.textContent=activityConsentFor(identity?.id)?'Disable activity sharing':'Enable activity sharing';for(const [control,enabled] of [[resourceSharing,resourceConsentFor(identity?.id)],[activitySharing,activityConsentFor(identity?.id)]]){control.dataset.sharing=enabled?'on':'off';control.title=enabled?'Sharing enabled locally; select to disable':'Sharing disabled locally; select to enable'}refreshSharingNotice();refreshAdoptionNotice();refreshPreferences();
}
function invalidateConnection(){personalWarAdvice=null;warAdviceAt=0;warAdviceKey='';warAdvicePending=null;clearTimeout(sessionSyncTimer);sessionSyncTimer=null;writeSession(resumeCache,null);hideBar();barOrderText='';barObjectives=null;barFetchAt=0;barObjectiveAt=0;resourceCache=null;resourceView=null;ownItemCache.clear();ownItemPending.clear();inFlightReads.clear();clearPageCache();accessEnvelopeMode=null;recommendationAt=0;recommendationCache=null;nextPhaseLine.textContent='';connectionEpoch++;session=null;verified=null;updateBriefingNotice();writeSession(sessionCache,null);clearProfile();clearFeatureAccess();clearOrders('Faction access must be verified.');metrics.hidden=false;settings.hidden=false;refresh.hidden=false;}
async function recognize(force=false){
 if(recognizing||connecting||(!force&&Date.now()<identityRetryAt))return;
 if(!validApiKey(PDA_KEY)){identityName.textContent='API key required';identityNote.textContent='Add your Torn API key in Account settings, or configure it in Torn PDA.';current.textContent='Set up FactionStaxx';note.textContent='Enter your Torn API key to connect.';updateConnectionStatus();if(!panel.hidden)showAccountSettings(true);return;}
 recognizing=true;verifyButton.disabled=true;identityNote.textContent='Checking your account with Torn\u2026';updateConnectionStatus();
 try{
  const [basic,member]=await Promise.all([tornRead('basic'),tornRead('faction')]);
  const result=identityFrom(basic,member);if(!result)throw Error('Torn returned an unrecognised identity response.');
  if(identity?.id!==result.id||!result.member){invalidateConnection();}
  identity=result;identityCheckedAt=Date.now();identityRetryAt=0;
  writeSession(identityCache,{...result,at:identityCheckedAt});
  if(!identityKeyProof)identityKeyProof=await keyProof();
  identityNote.textContent=result.member?'Faction membership recognised'+(result.position?' \u00b7 '+result.position:'')+'.':'This account is not a current member of this faction.';
  drawIdentity();
  if(result.member&&consentFor(result.id)){chooseDefaultGymSharing(result.id);await connect(force);}
 }catch(e){identity=null;identityCheckedAt=0;identityRetryAt=Date.now()+60000;writeSession(identityCache,null);invalidateConnection();identityNote.textContent=e.message||'Could not verify Torn account.';drawIdentity();}
 finally{recognizing=false;drawIdentity();}
}
async function enableConnection(){
 if(!identity?.member||connecting)return;
 const ok=confirm('Connect FactionStaxx to the faction Worker? Your Torn API key will be sent over HTTPS only to verify your account and, if enabled, read battle stats, refill flags, live resources and recognised activity logs. Activity sharing defaults to on, can be disabled in settings, and retains normalized activity for 30 days. Live resource sharing defaults to on and can be disabled in settings. Authorised leadership can see your latest energy, nerve, happiness and drug cooldown. Successful connections are recorded for a daily leadership-only Discord adoption report, independently of optional data sharing. The key is not stored. Authorised leadership may see verified stat history and refill information; members may see eligible objective rankings. Private stat collection is currently separately disabled until enabled by leadership. You can disconnect in FactionStaxx.');
 if(!ok)return;
 try{localStorage.setItem('factionstaxx-consent-'+identity.id,SESSION_POLICY)}catch{}
 chooseDefaultGymSharing(identity.id);
 await connect();
}
async function workerHttp(url,method,headers,body){
 // Torn's connect-src CSP blocks the faction Worker from page fetch even with CORS.
 // Use the PDA native bridge or userscript manager for cross-origin requests.
 const timeout=url===V3+'session'?30000:12000;
 const parse=r=>{const status=Number(r?.status);if(!Number.isFinite(status)||status<100)throw Error('Worker native transport returned no HTTP status');let data;try{data=JSON.parse(String(r.responseText??''))}catch{data=null}return {status,ok:status>=200&&status<300,data}};
 const nativeGet=typeof PDA_httpGet==='function'?PDA_httpGet:window.PDA_httpGet;
 const nativePut=typeof PDA_httpPut==='function'?PDA_httpPut:window.PDA_httpPut;
 const nativePost=typeof PDA_httpPost==='function'?PDA_httpPost:window.PDA_httpPost;
 const native=method==='GET'?nativeGet:method==='PUT'?(nativePut||nativePost):null;
 if(typeof native==='function'){
  let timer;try{return await Promise.race([Promise.resolve().then(()=>method==='GET'?native(url,headers):native(url,headers,body)).then(parse),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Worker native request timed out')),timeout)})])}finally{clearTimeout(timer)}
 }
 if(typeof GM_xmlhttpRequest==='function')return new Promise((resolve,reject)=>GM_xmlhttpRequest({method,url,headers,...(body===undefined?{}:{data:body}),timeout,onload:r=>{try{resolve(parse(r))}catch(e){reject(e)}},onerror:()=>reject(Error('Worker cross-origin connection failed')),ontimeout:()=>reject(Error('Worker request timed out'))}));
 throw Error('Native cross-origin HTTP unavailable. Restart or update Torn PDA, then reconnect.');
}
// Coalesce concurrent identical reads; never reuse responses after a request completes.
const inFlightReads=new Map();
let accessEnvelopeMode=null;
const featureCache=new Map(),featurePending=new Map();let featureCacheRevision=0,featurePrefetchTimer=null;
function clearPageCache(){featureCacheRevision++;featureCache.clear();featurePending.clear();inFlightReads.clear();clearTimeout(featurePrefetchTimer);featurePrefetchTimer=null;}
async function v3(route,method='GET',auth=session?.token,body=null){
 if(method!=='GET'){clearPageCache();try{return await v3Request(route,method,auth,body)}finally{clearPageCache()}}
 const key=auth+'|'+route;
 if(inFlightReads.has(key))return inFlightReads.get(key);
 const request=v3Request(route,method,auth,body);
 inFlightReads.set(key,request);
 try{return await request}finally{if(inFlightReads.get(key)===request)inFlightReads.delete(key)}
}
async function v3Request(route,method,auth,body){
 const res=await workerHttp(V3+route,method,{Authorization:(route==='session'?'ApiKey ':'Bearer ')+auth,Accept:'application/json',...(body?{'Content-Type':'application/json'}:{})},body?JSON.stringify(body):undefined);
 const data=res.data;
 if(!res.ok){const e=Error(data?.error||'Faction service unavailable');e.status=res.status;throw e}return data;
}
async function keyProof(){
 try{
  if(!/^[A-Za-z0-9]{16}$/.test(PDA_KEY)||!window.crypto?.subtle)return null;
  const bytes=await window.crypto.subtle.digest('SHA-256',new TextEncoder().encode('FactionStaxx resume v1:'+PDA_KEY));
  return Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('');
 }catch{return null}
}
function saveResume(d){
 if(!identityKeyProof||!session?.token||d?.id!==identity?.id)return;
 writeSession(resumeCache,{id:d.id,proof:identityKeyProof,at:Date.now(),lastSync:lastSessionAttempt,bar:d.permissions.includes('status_bar')});
}
function scheduleSessionSync(){
 if(sessionSyncTimer)return;
 const player=identity?.id,deadline=Date.now()+60000;
 sessionSyncTimer=setTimeout(function run(){
  sessionSyncTimer=null;
  if(identity?.id!==player||!consentFor(player)||!session?.token)return;
  if(document.hidden||connecting||(!panel.hidden&&Date.now()<deadline)){sessionSyncTimer=setTimeout(run,5000);return}
  void connect(true);
 },2000);
}
async function connect(force=false){
 if(!identity?.member||!consentFor(identity.id)||connecting)return;
 const attempt=++connectionEpoch,memberId=identity.id,oldSessionToken=session?.token;
 const live=()=>attempt===connectionEpoch&&identity?.id===memberId&&consentFor(memberId);
 connecting=true;drawIdentity();identityNote.textContent='Verifying access with faction server\u2026';
 try{
  let d;const old=readSession(sessionCache);
  if(old?.id===identity.id&&old.expires>Date.now()+300000&&/^[a-f0-9]{64}$/.test(old.token)){
   session=old;try{d=await v3('me')}catch(e){if(e.status!==401)throw e;session=null;}
   if(!live())return;
   const overdue=d?.collectionEnabled&&d.permissions?.includes('stats_sync')&&(!Number.isFinite(d.syncHealth?.at)||Date.now()-d.syncHealth.at>=15*60000);
   const liveResourceDue=d?.collectionEnabled&&d.permissions?.includes('personal')&&d.permissions?.includes('stats_sync')&&(resourceConsentFor(memberId)||activityConsentFor(memberId))&&Date.now()-lastSessionAttempt>=5*60000;
   if(gymWithdrawalPending(memberId)||(force&&Date.now()-lastSessionAttempt>=120000))d=null;
   else if((overdue||liveResourceDue)&&Date.now()-lastSessionAttempt>=120000)scheduleSessionSync();
  }
  if(!d){lastSessionAttempt=Date.now();d=await v3('session','PUT',PDA_KEY,{policy:SESSION_POLICY,acknowledged:true,adoptionNotice:true,gymLogConsent:gymConsentFor(memberId),resourceConsent:resourceConsentFor(memberId),activityConsent:activityConsentFor(memberId)});if(!live())return;if(d.id!==identity.id||!/^[a-f0-9]{64}$/.test(d.token||'')||!Number.isFinite(d.expires))throw Error('Invalid faction session');session={id:d.id,token:d.token,expires:d.expires};writeSession(sessionCache,session);if(!gymConsentFor(memberId))setGymWithdrawalPending(memberId,false);}
  if(!live())return;
  if(d.id!==identity.id||!Array.isArray(d.permissions))throw Error('Invalid faction access');
  const previous=verified,previousToken=oldSessionToken;const phaseChanged=warMode(previous?.war)!==warMode(d.war)||previous?.war?.warId!==d.war?.warId;
  const sameAccess=previous&&accessSignature(previous)===accessSignature(d);
  if(!sameAccess||previousToken!==session.token)clearPageCache();
  verified=d;saveResume(d);updateBriefingNotice();
  if(!sameAccess||previousToken!==session.token||phaseChanged||(!activeFeature&&!warViewNodes)){clearProfile();renderFeatureAccess();syncProfile();}
  identityNote.textContent='Server verified \u00b7 '+(Array.isArray(d.groups)?d.groups.join(', '):'Member')+(d.collectionEnabled?' \u00b7 Stat sync enabled':' \u00b7 Stat sync disabled');
  if(d.war?.warId&&d.permissions.includes('war')){war.value=String(d.war.warId);try{sessionStorage.setItem('factionstaxx-war',war.value)}catch{}}
  clearOrders('Faction connection verified.');
  const phase=d.war?.phase||'unknown';
  if(!d.permissions.includes('war')){current.textContent='Faction connection verified';note.textContent='War tools are not enabled for your role.';status.textContent='Connected';metrics.hidden=true;}
  else if(d.war?.warId){metrics.hidden=false;current.textContent=phase==='preparation'?'Preparing for ranked war':'Ranked war recognised';note.textContent='Checking your personal orders';void load();}
  else{metrics.hidden=true;current.textContent=phaseName(phase);note.textContent=phase==='training'?'Focus on gym training, refills and personal development.':phase==='recovery'?'Recover energy and cooldowns before resuming training.':phase==='preparation'?'Prepare for ranked war; follow leadership orders.':phase==='unknown'?'Current war status unavailable; awaiting verified faction scan.':'No current ranked war assignments to display.';status.textContent='Connected automatically';}
  if(d.permissions.includes('status_bar'))updateBar(d.war?.warId?'Checking orders':'Connected');
  if(!d.war?.warId)void refreshRecommendation(d,attempt);
  if(!d.permissions.includes('status_bar'))hideBar();
  void refreshDevelopmentAlerts();

 }catch(e){if(live()){invalidateConnection();identityNote.textContent=(e.status?'Worker HTTP '+e.status+': ':'')+(e.message||'Faction connection unavailable.')}}
 finally{connecting=false;drawIdentity();}
}
async function disconnect(){
 const id=identity?.id;if(id)try{localStorage.removeItem('factionstaxx-consent-'+id)}catch{}
 const auth=session?.token;
 invalidateConnection();identityNote.textContent='Automatic faction connection disabled. Local recognition remains available.';drawIdentity();
 try{if(auth){try{await v3('resources','PUT',auth,{})}catch{}try{await v3('activity','PUT',auth,{})}catch{}await v3('logout','PUT',auth)}}catch{}
}

const settings=make('details',null,panel);settings.open=false;make('summary','Legacy connection settings',settings);
const label=make('label','Ranked war ID',settings,'sx-field'),war=make('input',null,label);war.inputMode='numeric';war.autocomplete='off';
const keyLabel=make('label','Personal member access token',settings,'sx-field'),token=make('input',null,keyLabel);token.type='password';token.autocomplete='off';
try{war.value=sessionStorage.getItem('factionstaxx-war')||''}catch{}
make('p','Use only your personal member grant. Never enter a Torn API key, leadership token or private installer token here.',settings,'sx-caption');
let generation=0,busy=false,controller=null,expiry=null;
function clearOrders(reason){
 generation++;if(controller)controller.abort();controller=null;clearTimeout(expiry);
 barOrderText='';if(statusBarAllowed())updateBar(reason);else hideBar();results.replaceChildren();assignments.textContent='\u2014';claims.textContent='\u2014';current.textContent=verified?'Faction connected':'Connect to view your orders';note.textContent=verified?'Personal orders \u00b7 awaiting fresh verification':'Personal orders \u00b7 read only';status.textContent=reason;busy=false;refresh.disabled=false;
}
const refresh=button('Refresh my orders',panel,()=>void load(),'sx-primary');refresh.style.width='100%';
const status=make('p','Enter your war ID and member token.',panel,'sx-status');status.setAttribute('role','status');
const results=make('div',null,panel);
const nav=make('nav',null,panel,'sx-tabs');button('Show status bar',nav,()=>{try{localStorage.removeItem('factionstaxx-bar-hidden')}catch{};if(verified?.permissions?.includes('status_bar')&&barText.textContent){barHost.hidden=false;mountStatusBar();}else status.textContent='Reconnect to restore the verified status bar.';});link('Faction / war','factions.php?step=your&type=1',nav);make('span','\u00b7',nav);link('Gym','gym.php',nav);
war.oninput=()=>clearOrders('War ID changed. Refresh to verify.');token.oninput=()=>clearOrders('Credential changed. Refresh to verify.');
function show(data){
 if(data.schema!==1||!Number.isSafeInteger(data.member)||!Array.isArray(data.targets))throw Error('Invalid member response');
 const targets=data.targets.filter(t=>Number.isSafeInteger(t.id)&&t.id>0);
 assignments.textContent=String(targets.length);claims.textContent=String(targets.filter(t=>t.claim==='mine').length);
 const duty=typeof data.duty==='string'?data.duty:null;
 current.textContent=duty?'Duty: '+duty:targets.length?'Review assigned targets':'No assigned orders';
 note.textContent='Verified at '+new Date().toISOString().slice(11,16)+' TCT \u00b7 assignments are not live target availability';
 updateBar((duty?'Duty: '+duty:'Orders verified')+' \u00b7 '+targets.length+' assigned');
 for(const target of targets){const c=make('div',null,results,'sx-card');c.style.marginBottom='8px';make('strong',String(target.role)+' \u00b7 '+target.id,c);
 if(target.claim)make('p',target.claim==='mine'?'Your active claim':'Already claimed',c,'sx-warn');
 link('Open profile','profiles.php?XID='+target.id,c);make('span',' \u00b7 ',c);link('Open attack page','loader.php?sid=attack&user2ID='+target.id,c)}
 if(!duty&&!targets.length)make('p','No assigned orders returned.',results,'sx-caption');
}
async function load(currentWar=false){
 if(busy)return;clearOrders('Checking member access\u2026');
 const id=war.value.trim(),key=token.value.trim();
 const automatic=!!(verified?.permissions?.includes('war')&&session?.token&&session.expires>Date.now());
 if(verified&&!verified.permissions.includes('war')){status.textContent='War orders are not enabled for your account.';return;}
 if((!(automatic&&currentWar)&&!/^[1-9][0-9]{0,9}$/.test(id))||(!automatic&&!key)){status.textContent='War ID and verified faction connection (or legacy member grant) required.';return}
 const g=generation;busy=true;refresh.disabled=true;controller=new AbortController();
 try{
  const res=await workerHttp(automatic?V3+'war-orders'+(currentWar?'':'?war='+encodeURIComponent(id)):worker+'/v2/factions/'+faction+'/wars/'+id+'/member-orders','GET',{Authorization:'Bearer '+(automatic?session.token:key),Accept:'application/json'});
  if(g!==generation)return;
  if(!res.ok){clearOrders(res.status===401||res.status===403?'Member access denied.':'Orders unavailable; try again later.');return}
  const data=res.data;if(g!==generation)return;show(automatic?{schema:1,member:identity.id,...data}:data);
  try{sessionStorage.setItem('factionstaxx-war',id)}catch{}
  status.textContent='Member orders verified';settings.open=false;
  expiry=setTimeout(()=>clearOrders('Orders expired. Refresh to verify current access.'),60000);
 }catch{if(g===generation)clearOrders('Orders unavailable. Check your connection and member grant.')}
 finally{if(g===generation){busy=false;refresh.disabled=false;controller=null}}
}
const briefingButton=button('Daily briefing available',panel,()=>{open(true);void selectFeature('reports')},'sx-primary');
const developmentNotice=button('Development alerts',panel,()=>{open(true);void selectFeature('manage_faction')},'sx-primary');developmentNotice.hidden=true;developmentNotice.style.cssText='width:100%;margin:6px 0';developmentNotice.setAttribute('aria-live','polite');
let developmentAlertAt=0,developmentAlertCount=0,developmentAlertPlayer=null,developmentAlertBusy=false;
function developmentAlertAllowed(){return !!(identity?.member&&session?.expires>Date.now()&&verified?.groups?.includes('leadership')&&['manage_faction','stats_all','activity_all','reports','review','targets','orders'].every(p=>verified?.permissions?.includes(p)))}
async function refreshDevelopmentAlerts(){
 if(!developmentAlertAllowed()||document.hidden||developmentAlertBusy)return;
 const player=identity.id,auth=session.token,epoch=connectionEpoch;
 if(developmentAlertPlayer===player&&Date.now()-developmentAlertAt<15*60000)return;
 developmentAlertBusy=true;developmentAlertPlayer=player;developmentAlertAt=Date.now();
 try{const result=await v3('admin?view=attention','GET',auth);if(epoch!==connectionEpoch||session?.token!==auth||!developmentAlertAllowed())return;developmentAlertCount=Array.isArray(result?.attention)?result.attention.length:Array.isArray(result?.alerts)?new Set(result.alerts.map(a=>a.id)).size:0;updateBriefingNotice()}
 catch{if(epoch===connectionEpoch&&session?.token===auth){developmentAlertCount=0;updateBriefingNotice()}}
 finally{developmentAlertBusy=false}
}
briefingButton.hidden=true;briefingButton.style.cssText='width:100%;margin:8px 0';briefingButton.setAttribute('aria-live','polite');
function briefingDay(n){return Number.isSafeInteger(n)&&n>0&&n%86400===0&&n===Math.floor(Date.now()/86400000)*86400-86400}
function briefingSeen(day){
 try{return localStorage.getItem('factionstaxx-brief-seen-'+identity?.id)===String(day)}catch{return false}
}
let seenBriefDay=null;
// Public DOM transport carries only generic action categories, never member data or keys.
function publishFactionActions(){
 const live=!!(identity?.member&&session?.expires>Date.now()&&verified);
 const flags=[];
 if(live){
  if(!briefingButton.hidden)flags.push('briefing');
  if(!developmentNotice.hidden)flags.push('development');
  const phase=verified.war?.phase,at=verified.war?.observed;
  if(verified.permissions.includes('war')&&['war','preparation'].includes(phase)&&Number.isFinite(at)&&Date.now()-at>=0&&Date.now()-at<=600000)flags.push('orders');
 }
 const payload=flags.join(',');
 if(root.getAttribute('data-staxx-actions')!==payload){root.setAttribute('data-staxx-actions',payload);root.setAttribute('data-staxx-action-expires',String(live?Math.min(session.expires,Date.now()+600000):0));document.dispatchEvent(new CustomEvent('staxx:faction-actions-changed'))}
 else if(live)root.setAttribute('data-staxx-action-expires',String(Math.min(session.expires,Date.now()+600000)));
}
function updateBriefingNotice(){
 const b=verified?.briefingNotice;
 const allowed=!!(identity?.member&&session?.expires>Date.now()&&verified?.permissions?.includes('reports'));
 const unread=allowed&&briefingDay(b?.day)&&Number.isFinite(b?.asOf)&&seenBriefDay!==identity.id+':'+b.day&&!briefingSeen(b.day);
 briefingButton.hidden=!unread;
 briefingButton.textContent=unread?'New daily briefing - '+new Date(b.day*1000).toISOString().slice(0,10)+' TCT':'Daily briefing available';
 if(!developmentAlertAllowed()||developmentAlertPlayer!==identity?.id){developmentAlertCount=0;developmentAlertAt=0;developmentAlertPlayer=null}
 const alerts=developmentAlertAllowed()?developmentAlertCount:0;
 developmentNotice.hidden=!alerts;developmentNotice.textContent=alerts+' member'+(alerts===1?'':'s')+' require development review';
 toggle.textContent=alerts?'FS !':unread?'FS *':'FS';barOpen.textContent=toggle.textContent;
 const noticeLabels=[alerts?alerts+' development reviews':'',unread?'new daily briefing':''].filter(Boolean);const launcherLabel='Open FactionStaxx'+(noticeLabels.length?' - '+noticeLabels.join(', '):'');
 toggle.setAttribute('aria-label',launcherLabel);
 barOpen.setAttribute('aria-label',launcherLabel);
 publishFactionActions();
}
function markBriefingSeen(brief){
 if(!briefingDay(brief?.day)||!brief.hasData||!allowedFeature('reports')||!identity?.id)return;
 seenBriefDay=identity.id+':'+brief.day;
 try{localStorage.setItem('factionstaxx-brief-seen-'+identity.id,String(brief.day))}catch{}
 updateBriefingNotice();
}
const featureHost=make('section',null,panel);featureHost.hidden=true;
const featureTabs=make('nav',null,featureHost,'sx-tabs');
const featureBody=make('div',null,featureHost,'fs-feature-body fs-compact-workspace');
 let usualWarView=false,warViewNodes=null,renderedWarMode=null,renderedWarId=null,warReadinessView=null;
 const warViewToggle=button('Show usual dashboard',panel,()=>{usualWarView=!usualWarView;renderFeatureAccess();});warViewToggle.hidden=true;
 featureTabs.classList.add('fs-feature-nav');featureTabs.setAttribute('aria-label','Faction sections');
 const notices=make('div',null,panel,'fs-notices');notices.setAttribute('role','group');notices.setAttribute('aria-label','Faction notifications');briefingButton.dataset.notice='briefing';developmentNotice.dataset.notice='development';notices.append(developmentNotice,briefingButton);identityBox.after(warViewToggle,notices,featureHost);
 const ordersBox=make('details',null,panel,'fs-orders');make('summary','Current orders & shortcuts',ordersBox);ordersBox.append(action,metrics,refresh,status,results,nav);identityBox.append(settings);ordersBox.open=true;
 const compactSkin=make('style',null,document.head);compactSkin.textContent='#factionstaxx-root .fs-welcome{font-size:13px;font-weight:750;color:#dbeafe;overflow-wrap:anywhere}#factionstaxx-root .sx-header .sx-caption{font-size:10px;margin:0}#factionstaxx-root .fs-account,#factionstaxx-root .fs-orders{border:1px solid #2a4964;border-radius:9px;padding:7px 10px;margin:5px 0}#factionstaxx-root .fs-account>summary,#factionstaxx-root .fs-orders>summary{font-size:12px;font-weight:700;cursor:pointer}#factionstaxx-root .fs-account .sx-tabs{padding:4px!important;margin-top:4px}#factionstaxx-root .fs-notices{display:flex;gap:5px;flex-wrap:wrap}#factionstaxx-root .fs-notices button{flex:1 1 130px;width:auto!important;margin:2px 0!important;min-height:34px;font-size:12px;padding:5px}#factionstaxx-root .fs-feature-nav{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin:6px 0!important;padding:5px!important;border-radius:10px}#factionstaxx-root .fs-feature-nav button{min-height:38px!important;font-size:12px;padding:5px;line-height:1.2}#factionstaxx-root .sx-card{padding:10px}#factionstaxx-root .sx-row{padding:6px 0}#factionstaxx-root .sx-title{font-size:20px}#factionstaxx-root .fs-orders .sx-action{margin:6px 0;padding:10px}#factionstaxx-root .fs-item-list .sx-row>span{overflow-wrap:anywhere;min-width:0}';
 compactSkin.textContent+=`#factionstaxx-root .sx-panel{--sx-bg:#08192d;--sx-card:#14243a;--sx-accent:#38bdf8;font-size:13px;line-height:1.35;padding:10px!important}#factionstaxx-root .sx-header{margin:0 0 5px!important;padding:8px 4px!important;top:-10px!important;background:#08192d!important}#factionstaxx-root .sx-header .sx-title{font-size:22px;letter-spacing:-.7px}#factionstaxx-root .sx-header button{font-size:12px;min-height:36px;min-width:36px;padding:6px 9px}#factionstaxx-root .fs-welcome{font-size:12px;color:#94a3b8;margin-top:3px}#factionstaxx-root .fs-account{padding:0 5px;margin:3px 0;border:0}#factionstaxx-root .fs-account>summary{min-height:0!important;font-size:11px;display:inline-block;cursor:pointer;color:#94a3b8}#factionstaxx-root .fs-account[open]{padding:6px 8px;border:1px solid #2a4964}#factionstaxx-root .fs-feature-nav{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));background:transparent!important;border:0!important;padding:0!important;gap:4px!important;margin:8px 0!important}#factionstaxx-root .fs-feature-nav button{background:#14243a;border:1px solid transparent;border-radius:7px!important;min-height:36px!important;font-size:11px!important;padding:5px 3px}#factionstaxx-root .fs-feature-nav button[aria-pressed=true]{background:#155a82!important;box-shadow:none!important;border-color:#38bdf8!important}#factionstaxx-root .fs-section-heading{padding:4px 0!important;border:0;margin:8px 0 3px}#factionstaxx-root .fs-section-heading strong{font-size:15px}#factionstaxx-root .fs-section-heading button{min-height:32px;padding:4px 8px;font-size:11px;background:#14243a}#factionstaxx-root .fs-period{border:0!important;background:transparent!important;padding:0!important;margin:4px 0 8px!important;gap:4px!important;flex-wrap:nowrap;overflow:auto}#factionstaxx-root .fs-period button{flex:1 0 auto!important;min-height:32px!important;padding:4px 9px;background:#14243a;font-size:11px!important}#factionstaxx-root .fs-objectives{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:8px 0}#factionstaxx-root .fs-objective{padding:10px!important;border:1px solid #233b52!important;border-radius:9px!important}#factionstaxx-root .fs-objective-label{font-size:11px;color:#a6b9cb}#factionstaxx-root .fs-objective-value{font-size:22px;font-weight:800;letter-spacing:-.5px;line-height:1.1;margin:6px 0}#factionstaxx-root .fs-objective-track{height:4px;border-radius:3px;background:#2a4964;overflow:hidden;margin:6px 0}#factionstaxx-root .fs-objective-track span{display:block;height:100%;background:#38bdf8;border-radius:3px}#factionstaxx-root .fs-objective[data-met=true] .fs-objective-track span{background:#4ade80}#factionstaxx-root .fs-objective .sx-caption{font-size:10px;margin:3px 0 0}#factionstaxx-root .fs-item-list{border:1px solid #233b52;border-radius:10px;padding:10px!important}#factionstaxx-root .fs-item-list .sx-row{font-size:12px}#factionstaxx-root .fs-item-total{font-size:24px;color:#38bdf8;font-weight:800}#factionstaxx-root .fs-item-list button{min-height:30px;font-size:11px;padding:4px 8px}#factionstaxx-root .fs-phase{display:inline-block;border-radius:6px;padding:3px 7px;font-weight:750;background:#16324a;font-size:11px}#factionstaxx-root .sx-caption{line-height:1.3}@media(min-width:720px){#factionstaxx-root .fs-objectives{grid-template-columns:repeat(4,minmax(0,1fr))}}`;

 compactSkin.textContent+=`#factionstaxx-root .sx-header{align-items:center;justify-content:space-between;gap:6px!important}#factionstaxx-root .sx-header>div:first-child{min-width:0;flex:1}#factionstaxx-root .fs-welcome-row{display:flex;align-items:center;flex-wrap:wrap;gap:3px 7px;margin-top:3px}#factionstaxx-root .fs-welcome{margin:0!important;color:#e8f6ff!important;font-weight:700}#factionstaxx-root .fs-connection{font-size:10px;line-height:1.2;white-space:nowrap;color:#94a3b8}#factionstaxx-root .fs-connection:before{content:"";display:inline-block;width:6px;height:6px;border-radius:50%;background:currentColor;margin-right:4px;vertical-align:1px}#factionstaxx-root .fs-connection[data-state=connected]{color:#4ade80}#factionstaxx-root .fs-connection[data-state=disconnected],#factionstaxx-root .fs-connection[data-state=unverified]{color:#fbbf24}#factionstaxx-root .fs-header-actions{display:flex;align-items:center;gap:5px;flex:none}#factionstaxx-root .fs-header-actions button{min-width:36px!important;min-height:36px!important}#factionstaxx-root .fs-settings-button{font-size:19px!important;line-height:1;padding:4px!important;background:#14243a!important}#factionstaxx-root .fs-settings-button[aria-expanded=true]{border-color:#38bdf8!important;background:#155a82!important}#factionstaxx-root .fs-settings-button[data-attention=true]{color:#fbbf24!important;border-color:#fbbf24!important}#factionstaxx-root .fs-account:not([hidden]){padding:8px 10px!important;border:1px solid #2a4964!important;margin:6px 0 8px!important;background:#14243a;border-radius:9px}#factionstaxx-root .fs-account>.sx-row{padding:0 0 6px}#factionstaxx-root .fs-account>.sx-row button{min-height:32px;padding:4px 10px;font-size:11px}#factionstaxx-root .fs-account[hidden]{display:none!important}`;

 compactSkin.textContent+=`#factionstaxx-root .fs-member-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:6px 0 10px}#factionstaxx-root .fs-member-tile{border:1px solid #233b52;border-radius:9px;padding:10px!important}#factionstaxx-root .fs-member-value{display:block;font-size:22px;font-weight:800;line-height:1.15;margin:5px 0;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}#factionstaxx-root .fs-member-summary{border:1px solid #2a4964;background:#10263e!important;margin:5px 0 8px;padding:10px!important}#factionstaxx-root .fs-summary-value{font-size:23px;font-weight:800;color:#38bdf8;display:block;margin:3px 0}#factionstaxx-root .fs-member-section h3{font-size:14px;margin:6px 0}#factionstaxx-root .fs-member-detail{margin:7px 0;border:1px solid #233b52}#factionstaxx-root .fs-member-detail>summary{font-size:12px;font-weight:700;color:#cbd5e1;cursor:pointer}#factionstaxx-root .fs-rank-row{display:grid;grid-template-columns:42px minmax(0,1fr) auto;align-items:center;gap:8px;border:1px solid #233b52;border-radius:8px;margin:4px 0;padding:9px;background:#14243a}#factionstaxx-root .fs-rank-own{border-color:#38bdf8;background:#102e45}#factionstaxx-root .fs-rank-number{color:#38bdf8;font-variant-numeric:tabular-nums}#factionstaxx-root .fs-objective[data-met=true]{border-color:#24523f!important}@media(min-width:720px){#factionstaxx-root .fs-member-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}`;
 compactSkin.textContent+=`#factionstaxx-root .fs-live-card{margin:5px 0 7px;padding:9px!important;border:1px solid #233b52}#factionstaxx-root .fs-live-card>.sx-row{border:0;padding:0 0 4px}#factionstaxx-root .fs-live-card button{min-height:28px;padding:2px 8px;font-size:13px}#factionstaxx-root .fs-live-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 8px}#factionstaxx-root .fs-live-tile{background:#10263e;border-radius:7px;padding:5px 7px;min-width:0}#factionstaxx-root .fs-live-value{font-size:15px;line-height:1.2;font-weight:800;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}#factionstaxx-root .fs-live-tile .sx-caption,#factionstaxx-root .fs-reset-row .sx-caption{font-size:10px;margin:0 0 3px}#factionstaxx-root .fs-reset-row{display:grid;grid-template-columns:1fr 1fr;gap:8px;border-top:1px solid #2a4964;margin-top:5px;padding-top:6px}@media(min-width:720px){#factionstaxx-root .fs-live-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}`;
 compactSkin.textContent+='#factionstaxx-root .fs-sharing-notice{display:flex;align-items:center;gap:5px;flex-wrap:wrap;background:#14243a;border:1px solid #2a4964;border-radius:7px;margin:4px 0;padding:5px 7px}#factionstaxx-root .fs-sharing-notice .sx-caption{flex:1;min-width:100px}#factionstaxx-root .fs-sharing-notice button{font-size:10px;min-height:28px;padding:3px 6px}';
 compactSkin.textContent+='#factionstaxx-root .fs-week-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px;margin-top:7px}#factionstaxx-root .fs-week-cell{background:#10263e;border-radius:5px;text-align:center;padding:5px 1px;font-size:10px}#factionstaxx-root .fs-week-cell strong{display:block;font-size:10px}';
compactSkin.textContent+=`#factionstaxx-root .fs-roster-totals{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:2px}#factionstaxx-root .fs-roster-totals .fs-member-tile{padding:4px!important;text-align:center}#factionstaxx-root .fs-roster-totals .fs-member-value{font-size:15px}#factionstaxx-root .fs-roster-totals .sx-caption{font-size:10px;overflow-wrap:anywhere}#factionstaxx-root .fs-roster-table :is(td,th){color:#edf5ff!important;background:#15283d!important;text-shadow:none!important}#factionstaxx-root .fs-roster-table tbody tr:nth-child(even) td{background:#1c324a!important}#factionstaxx-root .fs-roster-table th button{padding:4px;min-height:36px;font-size:12px}#factionstaxx-root .fs-roster-table td{font-weight:600}`;
compactSkin.textContent+=`#factionstaxx-root.fs-circle-expanded{inset:0!important;width:100%!important;height:100dvh!important;max-width:none!important}#factionstaxx-root.fs-circle-expanded .sx-panel{height:100dvh!important;max-height:100dvh!important;width:100%!important;border-radius:0!important;padding:12px!important}#factionstaxx-root .fs-circle-expand{font-size:11px!important}#factionstaxx-root .fs-circle-phase{border:1px solid #396e93;margin:8px 0}#factionstaxx-root .fs-circle-nav button{min-height:40px!important}#factionstaxx-root .fs-roster-totals{grid-template-columns:repeat(auto-fit,minmax(83px,1fr))}#factionstaxx-root .fs-roster-table th:first-child,#factionstaxx-root .fs-roster-table td:first-child{position:sticky;left:0;z-index:1}#factionstaxx-root.fs-circle-expanded .fs-feature-nav{grid-template-columns:repeat(auto-fit,minmax(90px,1fr))}`;
compactSkin.textContent+=`#factionstaxx-root .fs-faction-total td{font-weight:800!important;color:#38bdf8!important;padding:8px 5px;border-bottom:2px solid #38bdf8}#factionstaxx-root .fs-roster-table td[data-metric=gain],#factionstaxx-root .fs-roster-table td[data-metric=gym]{color:#4ade80!important}#factionstaxx-root .fs-activity-report .sx-tabs button:not(.fs-report-toggle),#factionstaxx-root .fs-activity-report .sx-field,#factionstaxx-root .fs-activity-report details{display:none!important}#factionstaxx-root .fs-circle-health{margin:8px 0;border:1px solid #396e93}`;
compactSkin.textContent+=`#factionstaxx-root .fs-circle-member summary{cursor:pointer;list-style:none}#factionstaxx-root .fs-circle-member summary::-webkit-details-marker{display:none}#factionstaxx-root .fs-circle-member summary>.sx-row{border:0;padding:2px 0 6px}#factionstaxx-root .fs-circle-member-metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}#factionstaxx-root .fs-circle-member-metrics>span{background:#10263e;padding:5px;border-radius:5px;min-width:0}#factionstaxx-root .fs-circle-member-metrics small,#factionstaxx-root .fs-circle-member-metrics strong{display:block;overflow-wrap:anywhere}#factionstaxx-root .fs-circle-gain-chart{height:70px;display:flex;align-items:flex-end;gap:2px;background:#10263e;border-radius:6px;padding:4px}#factionstaxx-root .fs-circle-gain-chart span{flex:1;min-width:2px;border-radius:2px 2px 0 0}`;
compactSkin.textContent+=`#factionstaxx-root .fs-strategy-chart{display:flex;align-items:flex-end;height:100px;gap:2px;background:#10263e;padding:5px;border-radius:6px}#factionstaxx-root .fs-strategy-chart>div{flex:1;display:flex;align-items:flex-end;height:100%;gap:1px;min-width:1px}#factionstaxx-root .fs-strategy-chart span{flex:1;border-radius:2px 2px 0 0;min-width:1px}#factionstaxx-root .fs-strategy-hours{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:4px}#factionstaxx-root .fs-strategy-hours>div{padding:6px 0;text-align:center;border-radius:4px;color:#fff;font-size:11px}`;
// Inner Circle-only visual layer; member dashboards and native Torn chrome are unchanged.
const circleSkin=make('style',null,document.head);
circleSkin.textContent=`
#factionstaxx-root .fs-circle-workspace{--ic-line:#2a4964;--ic-surface:#10263e;--ic-text:#e8f6ff;--ic-muted:#a6b9cb;--ic-accent:#38bdf8;--ic-good:#4ade80;--ic-warn:#fbbf24;--ic-danger:#f87171;--ic-resource:#a78bfa;min-width:0}
#factionstaxx-root .fs-circle-workspace .fs-circle-nav{display:flex!important;flex-direction:column;gap:7px!important;margin:8px 0 10px!important}
#factionstaxx-root .fs-circle-nav-group{min-width:0;display:grid;gap:4px}
#factionstaxx-root .fs-circle-nav-label{font-size:10px;font-weight:750;letter-spacing:.08em;text-transform:uppercase;color:var(--ic-muted)}
#factionstaxx-root .fs-circle-nav-buttons{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}
#factionstaxx-root .fs-circle-nav-buttons button{min-width:0;min-height:40px!important;line-height:1.25!important;padding:5px 4px!important;border:1px solid var(--ic-line)!important}
#factionstaxx-root .fs-circle-nav-buttons button[aria-pressed=true]{border-color:var(--ic-accent)!important;background:#155a82!important}
#factionstaxx-root .fs-circle-workspace .fs-section-heading{border-bottom:1px solid var(--ic-line)!important;padding:7px 0!important;margin:6px 0!important;flex-wrap:wrap}
#factionstaxx-root .fs-heading-actions{display:flex;gap:4px;align-items:center;flex-wrap:wrap}
#factionstaxx-root .fs-circle-workspace .fs-section-heading>strong{font-size:17px;font-weight:800;letter-spacing:-.25px}
#factionstaxx-root .fs-circle-workspace .fs-data-source{font-size:10px;color:var(--ic-muted);margin:3px 0 8px}
#factionstaxx-root .fs-circle-workspace .fs-feature-body :is(h3,h4){color:var(--ic-text);font-size:15px;font-weight:800;line-height:1.25;margin:12px 0 6px;letter-spacing:-.15px}
#factionstaxx-root .fs-circle-workspace .fs-feature-body h4{font-size:13px}
#factionstaxx-root .fs-circle-workspace .fs-feature-body p{overflow-wrap:anywhere}
#factionstaxx-root .fs-circle-workspace .fs-feature-body .sx-caption{color:var(--ic-muted);letter-spacing:0;line-height:1.35}
#factionstaxx-root .fs-circle-workspace .fs-feature-body .sx-card{border:1px solid var(--ic-line);border-radius:9px;padding:9px!important}
#factionstaxx-root .fs-circle-workspace .fs-feature-body .sx-card .sx-card{background:var(--ic-surface)!important}
#factionstaxx-root .fs-circle-workspace .fs-member-value,#factionstaxx-root .fs-circle-workspace .fs-feature-tile .sx-number{font-size:clamp(15px,2.6vw,21px);font-variant-numeric:tabular-nums;line-height:1.2;margin:4px 0;letter-spacing:-.3px;overflow-wrap:anywhere}
#factionstaxx-root .fs-circle-workspace .fs-feature-tile .sx-number{color:var(--ic-accent)}
#factionstaxx-root .fs-circle-workspace .fs-objective-label{font-size:11px;font-weight:650;line-height:1.2;color:var(--ic-muted)}
#factionstaxx-root .fs-circle-workspace .fs-member-tile .sx-caption:empty{display:none}
#factionstaxx-root .fs-circle-workspace .fs-member-tile button{display:block;margin-top:5px;width:100%;font-size:11px;min-height:32px;padding:4px 6px}
#factionstaxx-root .fs-circle-workspace .fs-feature-body .sx-row{gap:7px;min-width:0}
#factionstaxx-root .fs-circle-workspace .fs-feature-body .sx-row>*{min-width:0;overflow-wrap:anywhere}
#factionstaxx-root .fs-circle-workspace .fs-feature-body :is(input,select,textarea){border:1px solid var(--ic-line);background:#10263e}
#factionstaxx-root .fs-circle-workspace .fs-feature-body details>summary{cursor:pointer;color:var(--ic-text);font-weight:700;line-height:1.35}
#factionstaxx-root .fs-circle-workspace .fs-circle-member>summary:after{content:"+";display:block;text-align:right;font-size:15px;color:var(--ic-accent);line-height:1}
#factionstaxx-root .fs-circle-workspace .fs-circle-member[open]>summary:after{content:"-"}
#factionstaxx-root .fs-circle-workspace .fs-roster-table :is(th,td){padding:6px 5px;text-align:right;font-variant-numeric:tabular-nums;color:var(--ic-text)!important}
#factionstaxx-root .fs-circle-workspace .fs-roster-table :is(th,td):first-child{text-align:left}
#factionstaxx-root .fs-circle-workspace .fs-roster-table th{font-size:11px;color:var(--ic-muted)!important}
#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=gym],#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=trains],#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=gain],#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=rankedWins]{color:var(--ic-good)!important}
#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=attacks],#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=hitE],#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=rankedHits],#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=conceded]{color:var(--ic-danger)!important}
#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=mugs]{color:var(--ic-warn)!important}
#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=rankedEnergy],#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=personal],#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=drugCount]{color:var(--ic-resource)!important}
#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=faction],#factionstaxx-root .fs-circle-workspace .fs-faction-total td{color:var(--ic-accent)!important}
#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-unknown=true],#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=unknown]{color:var(--ic-muted)!important}
@media(min-width:720px){#factionstaxx-root .fs-circle-workspace .fs-circle-nav{display:grid!important;grid-template-columns:2fr 1.4fr 1.6fr;align-items:start;gap:10px!important}#factionstaxx-root .fs-circle-nav-buttons{grid-template-columns:repeat(2,minmax(0,1fr))}}
`;
circleSkin.textContent+=`
 .staxx-v2 .fs-table-swipe{display:none}
#factionstaxx-root .fs-circle-workspace .fs-table-scroll{max-width:100%;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:thin;scrollbar-color:#396e93 #10263e}
#factionstaxx-root .fs-circle-workspace .fs-table-scroll:focus-visible{outline:2px solid #38bdf8;outline-offset:-2px}
#factionstaxx-root .fs-circle-workspace .fs-wide-table{min-width:max-content}
#factionstaxx-root .fs-circle-workspace .fs-wide-table :is(td,th){white-space:nowrap}
#factionstaxx-root .fs-circle-workspace .fs-wide-table :is(td,th):first-child{max-width:130px;white-space:normal;overflow-wrap:anywhere}
#factionstaxx-root .fs-circle-workspace .fs-wide-table td:first-child button{display:block;min-width:44px;margin-top:2px}
#factionstaxx-root .fs-circle-workspace .fs-report-table :is(td,th){white-space:normal;overflow-wrap:anywhere}
@media(max-width:719px){
 #factionstaxx-root.fs-circle-mobile-ready[data-open=true]{padding:0!important}
 #factionstaxx-root.fs-circle-mobile-ready .sx-panel{width:100%!important;height:100%!important;max-height:100dvh!important;border-radius:0!important;padding:0 8px max(12px,env(safe-area-inset-bottom))!important;scrollbar-gutter:auto!important;overflow-x:hidden}
 #factionstaxx-root.fs-circle-mobile-ready .sx-header{top:0!important;flex-wrap:wrap;gap:5px!important;padding:max(6px,env(safe-area-inset-top)) 2px 6px!important;margin:0 0 5px!important}
 #factionstaxx-root.fs-circle-mobile-ready .sx-header>div:first-child{flex:1 1 105px;min-width:0}
 #factionstaxx-root.fs-circle-mobile-ready .sx-header .sx-title{font-size:19px}
 #factionstaxx-root.fs-circle-mobile-ready .fs-header-actions{gap:3px}
 #factionstaxx-root.fs-circle-mobile-ready .fs-header-actions button{min-height:44px!important;min-width:44px!important;padding:4px!important;font-size:11px}
 #factionstaxx-root.fs-circle-mobile-ready .fs-header-actions .fs-circle-expand{display:none!important}
 #factionstaxx-root.fs-circle-mobile-ready .fs-header-actions .fs-settings-button{font-size:19px!important}
 #factionstaxx-root.fs-circle-mobile-ready .fs-circle-workspace .fs-circle-nav{display:flex!important}
 #factionstaxx-root .fs-circle-workspace .fs-feature-body{min-width:0;max-width:100%}
 #factionstaxx-root .fs-circle-workspace .fs-feature-body :is(button,select,input:not([type=checkbox]),textarea){min-height:44px!important;max-width:100%}
 #factionstaxx-root .fs-circle-workspace .fs-feature-body input[type=checkbox]{width:20px;height:20px;flex:none}
 #factionstaxx-root .fs-circle-workspace .fs-feature-body label:has(input[type=checkbox]){min-height:44px;cursor:pointer}
 #factionstaxx-root .fs-circle-workspace .fs-feature-body details>summary{min-height:44px;align-content:center}
 #factionstaxx-root .fs-circle-workspace .fs-feature-body .sx-tabs:not(.fs-period){flex-wrap:wrap;gap:4px!important}
 #factionstaxx-root .fs-circle-workspace .fs-feature-body .sx-tabs:not(.fs-period) button{flex:1 1 80px;min-width:0}
 #factionstaxx-root .fs-circle-workspace .fs-feature-body .fs-period{overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:thin}
 #factionstaxx-root .fs-circle-workspace .fs-roster-totals{grid-template-columns:repeat(3,minmax(0,1fr))}
 #factionstaxx-root .fs-circle-workspace .fs-member-grid,#factionstaxx-root .fs-circle-workspace .sx-grid{gap:5px}
 #factionstaxx-root .fs-circle-workspace .fs-member-tile{padding:8px!important}
 #factionstaxx-root .fs-circle-workspace .fs-table-swipe{display:block}
 #factionstaxx-root .fs-circle-workspace .fs-report-table :is(td,th){padding:5px 2px;font-size:10px;line-height:1.25}
 #factionstaxx-root .fs-circle-workspace .fs-report-table :is(td,th):first-child{position:static}
 #factionstaxx-root .fs-circle-workspace .fs-week-cell{padding:4px 0}
 #factionstaxx-root .fs-circle-workspace .fs-week-cell strong{font-size:9px;overflow-wrap:anywhere}
}
@media(max-width:359px){
 #factionstaxx-root.fs-circle-mobile-ready .fs-header-actions button{min-width:40px!important}
 #factionstaxx-root .fs-circle-workspace .fs-roster-totals{grid-template-columns:repeat(2,minmax(0,1fr))}
 #factionstaxx-root .fs-circle-workspace .fs-member-value{font-size:15px}
}
`;
circleSkin.textContent+=`
/* Shared compact profile layout, attached only for Inner Circle viewers. */
.staxx-v2 .fs-profile-compact{min-width:0;max-width:100%;color:#e8f6ff}
.staxx-v2 .fs-profile-compact .fs-profile-evidence{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:6px 0}
.staxx-v2 .fs-profile-compact .fs-profile-evidence>div{background:#10263e;border:1px solid #2a4964;border-radius:8px;padding:8px;min-width:0}
.staxx-v2 .fs-profile-compact .fs-profile-evidence strong{display:block;font-size:clamp(15px,3vw,22px);font-variant-numeric:tabular-nums;overflow-wrap:anywhere;color:#38bdf8;margin:4px 0}
.staxx-v2 .fs-profile-compact [data-tone=good]{color:#4ade80!important}
.staxx-v2 .fs-profile-compact [data-tone=warn]{color:#fbbf24!important}
.staxx-v2 .fs-profile-compact [data-tone=unknown]{color:#a6b9cb!important}
.staxx-v2 .fs-profile-compact .fs-profile-compare{width:100%;table-layout:fixed;border-collapse:collapse;font-variant-numeric:tabular-nums;margin:6px 0}
.staxx-v2 .fs-profile-compact .fs-profile-compare :is(th,td){text-align:right;padding:7px 4px;border-bottom:1px solid #2a4964;overflow-wrap:anywhere;font-size:12px}
.staxx-v2 .fs-profile-compact .fs-profile-compare :is(th,td):first-child{text-align:left;width:22%}
.staxx-v2 .fs-profile-compact .fs-profile-compare th{color:#a6b9cb;font-size:11px}
.staxx-v2 .fs-profile-compact .fs-profile-fold{margin:6px 0;border:1px solid #2a4964;border-radius:8px;padding:8px;background:#10263e}
.staxx-v2 .fs-profile-compact .fs-profile-fold>summary{cursor:pointer;font-weight:700;line-height:1.35;min-height:36px;align-content:center}
.staxx-v2 .fs-profile-compact .fs-table-scroll{overflow-x:auto;max-width:100%;overscroll-behavior-x:contain}
.staxx-v2 .fs-profile-compact .fs-wide-table{min-width:max-content}
.staxx-v2 .fs-profile-compact .fs-profile-activity-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
.staxx-v2 .fs-profile-compact .fs-profile-activity-grid .sx-card{min-width:0;padding:6px!important}
.staxx-v2 .fs-profile-compact .fs-profile-activity-grid .sx-number{font-size:15px;overflow-wrap:anywhere}
@media(max-width:600px){.staxx-v2 .fs-profile-compact .fs-profile-activity-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.staxx-v2 .fs-profile-compact .fs-profile-fold>summary{min-height:44px}.staxx-v2 .fs-profile-compact .fs-profile-compare :is(th,td){font-size:11px;padding:6px 2px}.staxx-v2 .fs-profile-compact .fs-table-swipe{display:block}}
`;
circleSkin.textContent+=`
#factionstaxx-root .fs-circle-workspace .fs-roster-compare{width:100%;font-variant-numeric:tabular-nums;border-collapse:separate;border-spacing:0}
#factionstaxx-root .fs-circle-workspace .fs-roster-compare :is(th,td){padding:5px 7px;border-bottom:1px solid #294057}
#factionstaxx-root .fs-circle-workspace .fs-roster-compare :is(th,td):first-child{position:sticky;left:0;z-index:1;background:#10263e;min-width:94px;max-width:135px;box-shadow:1px 0 #396e93}
#factionstaxx-root .fs-circle-workspace .fs-roster-compare th button{min-height:32px;white-space:nowrap;font-size:11px;padding:4px}
#factionstaxx-root .fs-circle-workspace .fs-roster-compare td:first-child button{font-size:11px;min-height:32px;padding:4px;margin-top:3px}
#factionstaxx-root .fs-circle-workspace .fs-roster-compare tbody tr:nth-child(even) td:not(:first-child){background:#14243a}
#factionstaxx-root .fs-circle-workspace .fs-roster-compare td[data-tone=good]{color:#4ade80!important}
#factionstaxx-root .fs-circle-workspace .fs-roster-compare td[data-tone=warn]{color:#fbbf24!important}
#factionstaxx-root .fs-circle-workspace .fs-roster-compare td[data-tone=unknown]{color:#a6b9cb!important}
`;
// Final visual layer: shared hierarchy, compact role navigation and readable touch targets.
circleSkin.textContent+=`
#factionstaxx-root .sx-panel{--fs-outline:#304c67;--fs-muted:#b1c4d8;--fs-surface:#13263c}
#factionstaxx-root .fs-feature-nav{gap:5px!important}
#factionstaxx-root .fs-feature-nav button{border:1px solid #304c67!important;background:#13263c;min-height:40px!important;font-size:12px!important;font-weight:650!important}
#factionstaxx-root .fs-feature-nav button[aria-pressed=true]{background:#124561!important;border-color:#38bdf8!important;color:#fff!important;box-shadow:inset 0 -2px #38bdf8!important}
#factionstaxx-root .fs-circle-workspace .fs-circle-nav{display:flex!important;flex-direction:column;gap:6px!important;margin:7px 0 9px!important;padding:6px!important;border:1px solid #304c67!important;border-radius:11px;background:#0b1c30!important}
#factionstaxx-root .fs-circle-group-bar{display:grid;grid-template-columns:repeat(auto-fit,minmax(65px,1fr));gap:4px}
#factionstaxx-root .fs-circle-group-bar button{min-height:38px!important;font-size:12px!important;background:#0e2035}
#factionstaxx-root .fs-circle-group-bar button[aria-pressed=true]{background:#123950!important;color:#8ee4ff!important;border-color:#38bdf8!important}
#factionstaxx-root .fs-circle-nav-group[hidden]{display:none!important}
#factionstaxx-root .fs-circle-nav-buttons{grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}
#factionstaxx-root .fs-circle-nav-buttons button{min-height:40px!important;font-size:12px!important;padding:5px 3px!important}
#factionstaxx-root .fs-section-heading{padding:6px 0!important;border-bottom:1px solid #304c67!important;margin:8px 0 6px!important;gap:6px}
#factionstaxx-root .fs-section-heading>strong{font-size:18px!important;letter-spacing:-.3px}
#factionstaxx-root .fs-heading-actions button{min-height:36px!important}
#factionstaxx-root .fs-feature-body .sx-caption{color:var(--fs-muted);letter-spacing:0;line-height:1.4}
#factionstaxx-root .fs-feature-body .sx-caption:empty{display:none}
#factionstaxx-root .fs-feature-body :is(h3,h4){font-size:15px;letter-spacing:-.15px;margin:12px 0 6px;line-height:1.3;color:#edf6ff}
#factionstaxx-root .fs-feature-body h4{font-size:13px}
#factionstaxx-root .fs-feature-body .sx-card{border:1px solid #304c67;border-radius:10px}
#factionstaxx-root .fs-feature-body .fs-member-summary{background:#102a43!important;border-color:#396e93!important}
#factionstaxx-root .fs-feature-body .fs-member-tile{padding:8px!important}
#factionstaxx-root .fs-feature-body .fs-member-value{font-size:clamp(17px,4.5vw,23px);margin:4px 0;line-height:1.15}
#factionstaxx-root .fs-feature-body .fs-objective-label{font-size:12px;font-weight:650;line-height:1.25}
#factionstaxx-root .fs-feature-body .fs-objective[data-met=true]{background:#102c30!important;border-color:#32745a!important}
#factionstaxx-root .fs-feature-body .fs-objective[data-met=true] .fs-objective-label{color:#6ee7a0!important}
#factionstaxx-root .fs-feature-body .fs-objective[data-met=false] .fs-objective-track{background:#304c67}
#factionstaxx-root .fs-feature-body .fs-period button{border-color:#304c67;min-height:36px!important}
#factionstaxx-root .fs-feature-body .fs-period button[aria-pressed=true]{border-color:#38bdf8!important;background:#124561!important}
#factionstaxx-root .fs-feature-body .fs-data-source{font-size:11px;margin:5px 0 8px;color:var(--fs-muted)}
#factionstaxx-root .fs-feature-body details>summary{min-height:34px;align-content:center;color:#e8f6ff;font-weight:700;cursor:pointer}
#factionstaxx-root .fs-feature-body .sx-row{gap:8px;min-width:0}
#factionstaxx-root .fs-feature-body .sx-row>*{min-width:0;overflow-wrap:anywhere}
#factionstaxx-root .fs-quick-review{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin-top:7px}
#factionstaxx-root .fs-quick-review button{min-height:40px!important;font-size:12px;padding:5px}
#factionstaxx-root .fs-activity-event{border-bottom:1px solid #304c67;padding:8px 2px!important}
#factionstaxx-root .fs-activity-event strong{color:#edf6ff}
#factionstaxx-root .fs-activity-event[data-kind=gym] strong{color:#6ee7a0}
#factionstaxx-root .fs-activity-event[data-kind=attack] strong{color:#fda4af}
#factionstaxx-root .fs-activity-event[data-kind=item] strong{color:#c4b5fd}
#factionstaxx-root .fs-activity-event[data-kind=flight] strong{color:#7dd3fc}
#factionstaxx-root .fs-activity-event>span{flex:none;max-width:42%;text-align:right;font-variant-numeric:tabular-nums}
@media(min-width:720px){#factionstaxx-root .fs-circle-nav-buttons{grid-template-columns:repeat(auto-fit,minmax(90px,1fr))}#factionstaxx-root .fs-quick-review{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(max-width:719px){#factionstaxx-root .fs-feature-nav button,#factionstaxx-root .fs-circle-group-bar button,#factionstaxx-root .fs-circle-nav-buttons button{min-height:44px!important}#factionstaxx-root .fs-feature-body .fs-member-detail>summary{min-height:44px}#factionstaxx-root .fs-feature-body .fs-period button{min-height:40px!important}#factionstaxx-root .fs-feature-body .fs-roster-table :is(td,th){font-size:11px}}
`;
// Dashboard density and hierarchy, shared by both permission-verified workspaces.
circleSkin.textContent+=`
#factionstaxx-root .fs-feature-body .fs-section-heading{margin-top:10px!important}
#factionstaxx-root .fs-feature-body .fs-data-source{display:flex;align-items:center;gap:5px;font-size:10px;margin:4px 0 8px}
#factionstaxx-root .fs-data-source:before{content:"";width:6px;height:6px;border-radius:50%;flex:none;background:#94a3b8}
#factionstaxx-root .fs-data-source[data-source=verified]:before{background:#4ade80}
#factionstaxx-root .fs-data-source[data-source=cached]:before{background:#38bdf8}
#factionstaxx-root .fs-circle-phase{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 12px!important}
#factionstaxx-root .fs-circle-phase .sx-number{font-size:22px;line-height:1.2}
#factionstaxx-root .fs-circle-phase>div:last-child{text-align:right;max-width:48%}
#factionstaxx-root .fs-overview-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:8px 0}
#factionstaxx-root .fs-overview-tile{display:block;width:100%;text-align:left;min-width:0;border:1px solid #304c67!important;background:#14243a!important;padding:10px!important;border-radius:10px!important}
#factionstaxx-root .fs-overview-tile:not(button){cursor:default}
#factionstaxx-root button.fs-overview-tile:active{background:#173b55!important}
#factionstaxx-root .fs-overview-tile .fs-member-value{font-size:clamp(16px,4.8vw,24px);line-height:1.15}
#factionstaxx-root .fs-overview-tile .fs-tile-link{display:block;font-size:11px;color:#7dd3fc;margin-top:5px}
#factionstaxx-root .fs-coverage-card{margin:8px 0;padding:10px!important}
#factionstaxx-root .fs-coverage-card h3{margin:0 0 6px!important}
#factionstaxx-root .fs-coverage-bar{height:7px;border-radius:5px;background:#304c67;display:flex;overflow:hidden;margin:8px 0}
#factionstaxx-root .fs-coverage-bar>span{height:100%;display:block}
#factionstaxx-root .fs-coverage-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
#factionstaxx-root .fs-coverage-grid button{display:flex;align-items:center;justify-content:space-between;gap:5px;text-align:left;min-width:0;min-height:40px!important;background:#10263e;border:1px solid #304c67;padding:6px 8px;font-size:11px}
#factionstaxx-root .fs-coverage-grid strong{font-size:17px;white-space:nowrap;font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-coach-card{border-left:3px solid #38bdf8!important}
#factionstaxx-root .fs-coach-card .fs-summary-value{font-size:21px;line-height:1.2}
#factionstaxx-root .fs-coach-actions>a{display:inline-flex;align-items:center;padding:7px 12px;border:1px solid #38bdf8;border-radius:8px;min-height:36px;background:#124561;text-decoration:none;font-weight:700;color:#e8f6ff}
#factionstaxx-root .fs-feature-body .fs-contribution{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:7px 0;padding:9px!important}
#factionstaxx-root .fs-contribution .fs-member-value{margin:0;text-align:right;font-size:21px;flex:none}
#factionstaxx-root .fs-feature-body .fs-objective-track{height:6px}
#factionstaxx-root .fs-feature-body .fs-objective[data-evidence=unknown]{border-style:dashed!important}
#factionstaxx-root .fs-feature-body .fs-objective[data-evidence=unknown] .fs-objective-value{color:#b1c4d8!important}
#factionstaxx-root .fs-timeline-more{width:100%;margin-top:6px;min-height:40px}
#factionstaxx-root .fs-timeline-summary{font-size:13px!important}
#factionstaxx-root .fs-tomorrow{margin:8px 0}
#factionstaxx-root .fs-tomorrow>summary{font-size:13px!important}
@media(min-width:720px){#factionstaxx-root .fs-overview-grid{grid-template-columns:repeat(3,minmax(0,1fr))}#factionstaxx-root .fs-coverage-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
`;
// Compact comparison and profile surfaces.
circleSkin.textContent+=`
#factionstaxx-root .fs-filter-panel{margin:7px 0;padding:8px!important}
#factionstaxx-root .fs-filter-panel>.sx-field{margin:0 0 6px}
#factionstaxx-root .fs-filter-panel input[type=search]{width:100%;min-height:42px;background:#10263e;border-color:#396e93}
#factionstaxx-root .fs-filter-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
#factionstaxx-root .fs-filter-fields .sx-field{margin:2px 0;min-width:0;font-size:11px}
#factionstaxx-root .fs-filter-fields select{min-height:40px;width:100%}
#factionstaxx-root .fs-filter-tools{display:flex;align-items:center;flex-wrap:wrap;gap:5px;margin-top:6px}
#factionstaxx-root .fs-filter-tools button{flex:1 1 100px;min-height:40px!important;font-size:12px}
#factionstaxx-root .fs-roster-quick{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(85px,1fr));gap:4px!important;padding:0!important;background:transparent!important;border:0!important;margin:6px 0}
#factionstaxx-root .fs-roster-quick[hidden]{display:none!important}
#factionstaxx-root .fs-roster-quick button{min-height:40px!important;padding:4px;font-size:11px}
#factionstaxx-root .fs-table-scroll{border:1px solid #304c67;border-radius:9px;background:#10263e}
#factionstaxx-root .fs-table-scroll .fs-roster-table{border-collapse:separate!important;border-spacing:0}
#factionstaxx-root .fs-table-scroll .fs-roster-table th{background:#0b1c30!important;vertical-align:middle}
#factionstaxx-root .fs-table-scroll .fs-roster-table th button{background:transparent;border:1px solid transparent;min-height:36px!important;white-space:nowrap;color:#b1c4d8;font-size:11px;padding:4px 6px}
#factionstaxx-root .fs-table-scroll .fs-roster-table th[aria-sort=ascending] button,#factionstaxx-root .fs-table-scroll .fs-roster-table th[aria-sort=descending] button{color:#7dd3fc;border-color:#396e93;background:#124561}
#factionstaxx-root .fs-table-scroll .fs-roster-table tbody tr:nth-child(even) td:not(:first-child){background:#192e45!important}
#factionstaxx-root .fs-table-scroll .fs-roster-table tbody td:first-child{background:#10263e!important;box-shadow:1px 0 #396e93;min-width:94px}
#factionstaxx-root .fs-table-scroll .fs-roster-table td[data-tone=unknown],#factionstaxx-root .fs-table-scroll .fs-roster-table td[data-unknown=true]{color:#a6b9cb!important}
#factionstaxx-root .fs-table-scroll .fs-roster-table td[data-tone=good]{color:#6ee7a0!important}
#factionstaxx-root .fs-table-scroll .fs-roster-table td[data-tone=warn]{color:#fbbf24!important}
#factionstaxx-root .fs-table-scroll .fs-roster-table td:first-child a{display:block;padding:3px 0;color:#c7eaff;font-weight:750}
#factionstaxx-root .fs-table-scroll .fs-roster-table td:first-child button{min-height:30px!important;padding:2px 8px;color:#7dd3fc;font-size:11px;background:#10263e;border-color:#396e93}
#factionstaxx-root .fs-roster-card-summary{display:block;list-style:none}
#factionstaxx-root .fs-roster-card-summary::-webkit-details-marker{display:none}
#factionstaxx-root .fs-roster-card-top{display:flex;justify-content:space-between;align-items:center;gap:6px}
#factionstaxx-root .fs-roster-card-top strong{font-size:15px;overflow-wrap:anywhere}
#factionstaxx-root .fs-roster-card-metrics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin:6px 0}
#factionstaxx-root .fs-roster-card-metrics>div{background:#10263e;border-radius:6px;padding:6px;min-width:0}
#factionstaxx-root .fs-roster-card-metrics strong{display:block;font-size:16px;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.staxx-v2 .fs-profile-compare .fs-stat-bar{height:4px;background:#304c67;border-radius:3px;overflow:hidden;margin-top:5px}
.staxx-v2 .fs-profile-compare .fs-stat-bar span{height:100%;display:block;border-radius:3px;background:#38bdf8}
.staxx-v2 .fs-profile-compact .fs-profile-objective{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:5px 8px;align-items:center;background:#10263e;border:1px solid #304c67;border-radius:8px;margin:5px 0;padding:8px}
.staxx-v2 .fs-profile-compact .fs-profile-objective[data-met=true]{border-color:#32745a}
.staxx-v2 .fs-profile-compact .fs-profile-objective .fs-objective-track{grid-column:1/-1;height:5px;background:#304c67;border-radius:4px;overflow:hidden;margin:0}
.staxx-v2 .fs-profile-compact .fs-profile-objective .fs-objective-track span{height:100%;display:block;background:#38bdf8}
.staxx-v2 .fs-profile-compact .fs-profile-objective[data-met=true] .fs-objective-track span{background:#4ade80}
@media(max-width:719px){#factionstaxx-root .fs-filter-tools button{min-height:44px!important}#factionstaxx-root .fs-filter-panel .fs-roster-quick button{min-height:44px!important}}
`;
// Operations visual layer: compact status controls, evidence-aware charts and resource rows.
circleSkin.textContent+=`
#factionstaxx-root .fs-operation-tabs{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(95px,1fr));gap:5px!important;background:transparent!important;border:0!important;padding:0!important;margin:8px 0!important}
#factionstaxx-root .fs-operation-tabs button{min-height:42px!important;padding:5px;font-size:12px}
#factionstaxx-root .fs-operation-metrics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:7px 0}
#factionstaxx-root .fs-operation-metric{display:block;width:100%;text-align:left;border:1px solid #304c67!important;border-left:3px solid var(--fs-metric-color,#396e93)!important;background:#14243a!important;border-radius:9px;padding:8px!important;min-width:0}
#factionstaxx-root .fs-operation-metric strong{display:block;font-size:21px;line-height:1.2;margin:4px 0;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
#factionstaxx-root .fs-operation-metric[aria-pressed=true]{background:#123950!important;border-color:#38bdf8!important}
#factionstaxx-root .fs-operation-filters{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:5px 0}
#factionstaxx-root .fs-operation-filters label{min-width:0;margin:0}
#factionstaxx-root .fs-operation-filters select{width:100%;min-height:42px}
#factionstaxx-root .fs-operation-search{width:100%;background:#10263e;border-color:#396e93;min-height:42px;margin:4px 0}
#factionstaxx-root .fs-operation-status{font-size:11px;color:#b1c4d8;margin:5px 0}
#factionstaxx-root .fs-oc-card{border-left:3px solid #526176!important}
#factionstaxx-root .fs-oc-card[data-state=ready]{border-left-color:#4ade80!important}
#factionstaxx-root .fs-oc-card[data-state=open],#factionstaxx-root .fs-oc-card[data-state=missing]{border-left-color:#fbbf24!important}
#factionstaxx-root .fs-oc-card[data-state=waiting]{border-left-color:#38bdf8!important}
#factionstaxx-root .fs-oc-card[data-state=expired],#factionstaxx-root .fs-oc-card[data-state=stale]{border-left-color:#94a3b8!important}
#factionstaxx-root .fs-oc-card .fs-oc-title{display:flex;justify-content:space-between;align-items:flex-start;gap:7px}
#factionstaxx-root .fs-oc-card .fs-oc-title strong{font-size:14px}
#factionstaxx-root .fs-oc-card .fs-oc-state{font-size:11px;font-weight:750;text-align:right;max-width:45%}
#factionstaxx-root .fs-oc-card .fs-oc-slotbar{display:flex;height:6px;border-radius:4px;overflow:hidden;background:#304c67;margin:7px 0}
#factionstaxx-root .fs-oc-card .fs-oc-slotbar span{display:block;height:100%}
#factionstaxx-root .fs-resource-item{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;padding:9px!important;margin:5px 0;border:1px solid #304c67;border-radius:8px;background:#14243a}
#factionstaxx-root .fs-resource-item>div:last-child{text-align:right;max-width:150px}
#factionstaxx-root .fs-resource-item .fs-resource-sources{display:flex;flex-wrap:wrap;gap:4px;margin-top:5px}
#factionstaxx-root .fs-resource-sources span{font-size:11px;background:#10263e;border-radius:5px;padding:3px 5px}
#factionstaxx-root .fs-resource-sources [data-source=faction]{color:#7dd3fc}
#factionstaxx-root .fs-resource-sources [data-source=personal]{color:#c4b5fd}
#factionstaxx-root .fs-resource-sources [data-source=unknown]{color:#b1c4d8}
#factionstaxx-root .fs-chart-key{display:flex;flex-wrap:wrap;gap:5px 12px;align-items:center;margin:6px 0;font-size:11px;color:#b1c4d8}
#factionstaxx-root .fs-chart-key span:before{content:"";display:inline-block;width:8px;height:8px;border-radius:2px;background:var(--fs-key-color);margin-right:5px}
#factionstaxx-root .fs-chart-axis{display:flex;justify-content:space-between;font-size:10px;color:#b1c4d8;margin:4px 0}
#factionstaxx-root .fs-strategy-chart,#factionstaxx-root .fs-circle-gain-chart{height:92px;border:1px solid #304c67;background:#10263e!important}
#factionstaxx-root .fs-strategy-hours{grid-template-columns:repeat(6,minmax(0,1fr));gap:4px}
#factionstaxx-root .fs-strategy-hours>div{min-height:36px;display:flex;align-items:center;justify-content:center;font-variant-numeric:tabular-nums}
@media(min-width:720px){#factionstaxx-root .fs-operation-metrics{grid-template-columns:repeat(3,minmax(0,1fr))}#factionstaxx-root .fs-strategy-hours{grid-template-columns:repeat(12,minmax(0,1fr))}}
@media(max-width:719px){#factionstaxx-root .fs-operation-tabs button,#factionstaxx-root .fs-operation-metric{min-height:44px!important}}
`;
function operationMetric(parent,label,value,color,action){return fsMetricCard(parent,label,value,{classes:'fs-operation-metric',color,action,labelTag:'span',valueClass:'',accentVar:'--fs-metric-color'});}
function chartKey(parent,entries){const key=make('div',null,parent,'fs-chart-key');for(const [label,color] of entries){const item=make('span',label,key);item.style.setProperty('--fs-key-color',color);}return key;}
function chartDates(parent,start,end){const row=make('div',null,parent,'fs-chart-axis');make('span',start,row);make('span',end,row);}
function chartScale(parent,peak,label){const row=make('div',null,parent,'fs-chart-scale');make('span',label,row);make('strong',peak,row);}
function evidenceBar(bar,value,peak,color){const known=Number.isFinite(value)&&value>=0;bar.dataset.evidence=!known?'missing':value===0?'zero':'known';bar.style.height=known?value===0?'2px':Math.max(3,Math.min(100,100*value/Math.max(1,peak)))+'%':'4px';bar.style.background=known?color:'#526176';}
function calendarCell(cell,status,date){cell.dataset.evidence=status;cell.title=date+' / '+({met:'Objectives met',review:'Needs review',excluded:'Excluded day',insufficient:'Insufficient evidence',unknown_phase:'Unknown phase',no_targets:'No targets'}[status]||'Unknown');}
// Shared finishing layer: accessible feedback, settings and screenshot reports.
circleSkin.textContent+=`
#factionstaxx-root .fs-feature-nav button[data-feature]{display:flex;align-items:center;justify-content:center;gap:4px;min-width:0}
#factionstaxx-root .fs-nav-icon{width:15px;height:15px;flex:none;opacity:.8;color:#7dd3fc}
#factionstaxx-root .fs-feature-nav button[aria-pressed=true] .fs-nav-icon{opacity:1;color:#e8f6ff}
#factionstaxx-root .fs-nav-label{min-width:0;overflow-wrap:anywhere}
#factionstaxx-root .fs-loading{margin:8px 0;padding:12px;border:1px solid #304c67;border-radius:10px;background:#10263e}
#factionstaxx-root .fs-loading-line{display:flex;align-items:center;gap:7px;color:#b1c4d8;font-size:12px}
#factionstaxx-root .fs-loading-line:before{content:"";width:14px;height:14px;border:2px solid #304c67;border-top-color:#38bdf8;border-radius:50%;animation:fs-spin .9s linear infinite;flex:none}
@keyframes fs-spin{to{transform:rotate(360deg)}}
#factionstaxx-root .fs-skeleton-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-top:12px}
#factionstaxx-root .fs-skeleton-grid span{display:block;height:52px;border-radius:7px;background:#192e45;border:1px solid #304c67}
#factionstaxx-root .fs-empty{padding:16px 10px;margin:7px 0;text-align:center;background:#10263e;border:1px dashed #304c67;border-radius:9px}
#factionstaxx-root .fs-empty strong{display:block;color:#e8f6ff;font-size:14px;margin-bottom:5px}
#factionstaxx-root .fs-empty p{margin:0;color:#b1c4d8}
#factionstaxx-root .fs-account .fs-settings-section{border:1px solid #304c67;background:#10263e;border-radius:9px;padding:9px;margin:7px 0}
#factionstaxx-root .fs-settings-section>h3{font-size:13px;color:#e8f6ff;margin:0 0 7px}
#factionstaxx-root .fs-account .fs-setting-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 0;margin:0;border-bottom:1px solid #304c67;min-height:38px;color:#e8f6ff}
#factionstaxx-root .fs-account .fs-setting-row:last-child{border-bottom:0}
#factionstaxx-root .fs-setting-row input{width:20px;height:20px;flex:none;accent-color:#38bdf8}
#factionstaxx-root .fs-account .fs-setting-row span{flex:1;min-width:0}
#factionstaxx-root .fs-account .fs-sharing-controls{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
#factionstaxx-root .fs-sharing-controls button{min-height:42px;font-size:12px}
#factionstaxx-root .fs-feature-body details.fs-member-detail>summary,#factionstaxx-root .fs-feature-body details.fs-tomorrow>summary{list-style:none;position:relative;padding-right:20px;cursor:pointer}
#factionstaxx-root .fs-feature-body details.fs-member-detail>summary::-webkit-details-marker,#factionstaxx-root .fs-feature-body details.fs-tomorrow>summary::-webkit-details-marker{display:none}
#factionstaxx-root .fs-feature-body details.fs-member-detail>summary:after,#factionstaxx-root .fs-feature-body details.fs-tomorrow>summary:after{content:"";position:absolute;right:5px;top:15px;width:7px;height:7px;border-right:2px solid #7dd3fc;border-bottom:2px solid #7dd3fc;transform:rotate(-45deg)}
#factionstaxx-root .fs-feature-body details[open].fs-member-detail>summary:after,#factionstaxx-root .fs-feature-body details[open].fs-tomorrow>summary:after{transform:rotate(45deg)}
#factionstaxx-root .fs-report-sheet{color:#e8f6ff;overflow:hidden}
#factionstaxx-root .fs-report-sheet .fs-report-brand{font-size:10px;letter-spacing:.07em;color:#7dd3fc;font-weight:750}
#factionstaxx-root .fs-report-sheet .fs-report-header{border-bottom:2px solid #38bdf8;padding-bottom:7px;margin-bottom:8px}
#factionstaxx-root .fs-report-sheet .fs-report-header h3{margin:4px 0!important;font-size:18px!important}
#factionstaxx-root .fs-report-sheet .fs-report-metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin:7px 0}
#factionstaxx-root .fs-report-sheet .fs-report-metrics .fs-member-tile{padding:6px!important;border-left-width:2px!important}
#factionstaxx-root .fs-report-sheet .fs-report-metrics .fs-member-value{font-size:clamp(13px,3.8vw,20px)!important}
#factionstaxx-root .fs-report-sheet .fs-report-metrics .fs-objective-label{font-size:10px!important}
#factionstaxx-root .fs-report-sheet .fs-report-metrics .sx-caption{font-size:9px}
#factionstaxx-root .fs-report-sheet .fs-report-table{border-collapse:collapse!important}
#factionstaxx-root .fs-report-sheet .fs-report-table :is(th,td){font-size:10px!important;padding:5px 3px!important;position:static!important}
#factionstaxx-root .fs-report-controls .fs-report-actions{display:flex;gap:5px;flex-wrap:wrap}
#factionstaxx-root .fs-report-actions button{flex:1 1 100px;min-height:40px}
#factionstaxx-root .fs-report-sheet.fs-report-compact .fs-report-metrics{grid-template-columns:repeat(3,minmax(0,1fr));gap:3px}
#factionstaxx-root .fs-report-sheet.fs-report-compact .fs-report-metrics .fs-member-tile{padding:4px!important}
#factionstaxx-root .fs-report-sheet.fs-report-compact .fs-report-header{padding-bottom:4px;margin-bottom:4px}
#factionstaxx-root .fs-report-sheet.fs-report-compact .fs-report-table :is(th,td){padding:3px 2px!important}
@media(max-width:380px){#factionstaxx-root .fs-feature-nav button[data-feature]{flex-direction:column;gap:2px;font-size:10px!important}#factionstaxx-root .fs-nav-icon{width:13px;height:13px}#factionstaxx-root .fs-report-sheet .fs-report-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(prefers-reduced-motion:reduce){#factionstaxx-root .fs-loading-line:before{animation:none}}
`;
const NAV_ICON_PATHS={seasonal:'M3 8h18v4H3z M5 12v9h14v-9 M12 8v13 M12 8C5 8 5 2 9 3c2 0 3 3 3 5 M12 8c7 0 7-6 3-5-2 0-3 3-3 5',competitions:'M8 21h8 M12 17v4 M7 3h10v8a5 5 0 01-10 0z M7 5H3v3a4 4 0 004 4 M17 5h4v3a4 4 0 01-4 4',circle_home:'M3 10l9-7 9 7v10H3z M9 20v-6h6v6',manage_faction:'M3 5h18v14H3z M3 10h18 M10 10v9',stats_all:'M3 20v-4a4 4 0 014-4h2a4 4 0 014 4v4 M8 9a3 3 0 100-6 3 3 0 000 6 M16 12a4 4 0 014 4v4 M16 3a3 3 0 010 6',circle_member:'M12 11a4 4 0 100-8 4 4 0 000 8 M4 21v-3a6 6 0 016-6h4a6 6 0 016 6v3',circle_summary:'M5 3h10l4 4v14H5z M8 12h8 M8 16h8',circle_development:'M3 20V4 M3 20h18 M6 15l5-5 4 2 6-8',circle_resources:'M3 7l9-4 9 4v12l-9 3-9-3z M3 7l9 4 9-4 M12 11v11',circle_oc:'M4 4h16v16H4z M8 12l3 3 5-6',objectives:'M5 4h14v16H5z M8 11l2 2 5-5 M8 16h8',personal:'M3 12h4l3-7 4 14 3-7h4',development:'M3 20h18 M5 17l5-5 4 2 6-9',leaderboard:'M3 20v-7h5v7 M9 20V5h6v15 M16 20V9h5v11',reports:'M12 3v18 M3 12h18 M12 5a7 7 0 100 14 7 7 0 000-14',case_management:'M4 6h16v15H4z M8 6V3h8v3 M8 12h8 M8 16h6'};
function addNavigationIcon(buttonNode,key,label){const path=NAV_ICON_PATHS[key];if(!path)return;buttonNode.replaceChildren();const ns='http://www.w3.org/2000/svg',icon=document.createElementNS(ns,'svg'),line=document.createElementNS(ns,'path');icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');icon.setAttribute('class','fs-nav-icon');line.setAttribute('d',path);line.setAttribute('fill','none');line.setAttribute('stroke','currentColor');line.setAttribute('stroke-width','1.7');line.setAttribute('stroke-linecap','round');line.setAttribute('stroke-linejoin','round');icon.append(line);buttonNode.append(icon);make('span',label,buttonNode,'fs-nav-label');}
function fsControlIcon(host,key){
 const paths={refresh:'M20 7v5h-5 M4 17v-5h5 M5 8a8 8 0 0114-2l1 6 M19 16a8 8 0 01-14 2l-1-6',search:'M10 17a7 7 0 100-14 7 7 0 000 14 M15 15l6 6',empty:'M4 5h16v14H4z M4 12h5l2 3h2l2-3h5',filter:'M4 5h16l-6 7v6l-4 2v-8z',chart:'M4 4v16h16 M8 15l4-5 4 3 4-6',reset:'M4 11a8 8 0 118 9 M4 4v7h7'};
 if(!paths[key])return;
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),line=document.createElementNS(ns,'path');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('class','fs-control-icon');svg.setAttribute('aria-hidden','true');
 line.setAttribute('d',paths[key]);line.setAttribute('fill','none');line.setAttribute('stroke','currentColor');line.setAttribute('stroke-width','1.8');line.setAttribute('stroke-linecap','round');line.setAttribute('stroke-linejoin','round');svg.append(line);host.prepend(svg);
}
function fsSearchControl(input){
 const parent=input.parentElement;if(!parent)return;
 if(!input.getAttribute('aria-label'))input.setAttribute('aria-label',input.placeholder||'Search');
 const wrap=make('div',null,parent,'fs-search-control');parent.insertBefore(wrap,input);wrap.append(input);fsControlIcon(wrap,'search');
 const clear=button('Clear',wrap,()=>{if(input.disabled)return;input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));input.focus()});clear.setAttribute('aria-label','Clear '+(input.getAttribute('aria-label')||'search').toLowerCase());
 const update=()=>{clear.hidden=!input.value;clear.disabled=input.disabled;};input.addEventListener('input',update);update();
 return {wrap,update};
}
function loadingState(parent,label,skeleton=false){const card=make('div',null,parent,'fs-loading');card.setAttribute('role','status');card.setAttribute('aria-live','polite');make('div',label,card,'fs-loading-line');if(skeleton){const grid=make('div',null,card,'fs-skeleton-grid');grid.setAttribute('aria-hidden','true');for(let i=0;i<4;i++)make('span',null,grid);}return card;}
function emptyState(parent,title,detail){const card=make('div',null,parent,'fs-empty');const heading=make('div',null,card,'fs-empty-heading');fsControlIcon(heading,'empty');make('strong',title,heading);make('p',detail,card,'sx-caption');return card;}
// Compare only the same captured hours, excluding missing readings.
function fsPairedActivity(left,right,key){
 const byHour=new Map((right||[]).filter(c=>Number.isFinite(c?.hour)&&Number.isFinite(c[key])).map(c=>[c.hour,c[key]]));
 const pairs=(left||[]).filter(c=>Number.isFinite(c?.hour)&&Number.isFinite(c[key])&&byHour.has(c.hour));
 if(!pairs.length)return null;
 return {count:pairs.length,left:pairs.reduce((n,c)=>n+c[key],0)/pairs.length,right:pairs.reduce((n,c)=>n+byHour.get(c.hour),0)/pairs.length};
}
// Timeline counts describe only the captured, deduplicated event sample.
function fsCapturedHours(events,kind='all'){
 const hours=Array(24).fill(null),seen=new Set();
 for(const e of events||[]){if(typeof e?.id!=='string'||!e.id||seen.has(e.id)||!Number.isFinite(e.at)||Math.abs(e.at)>8640000000000000||(kind!=='all'&&e.kind!==kind))continue;
  seen.add(e.id);const h=new Date(e.at).getUTCHours();hours[h]=(hours[h]??0)+1;
 }
 return hours;
}
// BEGIN SEASONAL ENGINE
function createSeasonalEngine(){
  const DAY=86400000;
  const phases=Object.freeze(["off-season","preparation","awaiting-confirmation","active","ending","review"]);
  function parseUtc(value){
    if(typeof value!=="string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(value)) throw new TypeError("Expected UTC timestamp");
    const n=Date.parse(value);
    if(!Number.isFinite(n)||new Date(n).toISOString().slice(0,19)!==value.slice(0,19))throw new RangeError("Invalid UTC timestamp");
    return n;
  }
  function eventWindow({id,year,start,end,confirmed=false,prepareDays=21,endingHours=24,reviewDays=31}){
    if(typeof id!=="string"||!/^[a-z][a-z0-9-]*$/.test(id)||!Number.isInteger(year)||year<2000||year>9998||typeof confirmed!=="boolean")throw new TypeError("Invalid event identity");
    for(const n of [prepareDays,endingHours,reviewDays])if(!Number.isFinite(n)||n<0)throw new RangeError("Invalid phase duration");
    const startMs=parseUtc(start),endMs=parseUtc(end);
    if(endMs<=startMs||endingHours*3600000>endMs-startMs)throw new RangeError("Invalid event window");
    return Object.freeze({id,year,startMs,endMs,confirmed,prepareMs:prepareDays*DAY,endingMs:endingHours*3600000,reviewMs:reviewDays*DAY});
  }
  function christmasTown(year,officialWindow){
    if(officialWindow && (!officialWindow.start||!officialWindow.end))throw new TypeError("Both official boundaries required");
    return eventWindow({id:"christmas-town",year,start:officialWindow?.start??`${year}-12-19T00:00:00Z`,end:officialWindow?.end??`${year+1}-01-01T00:00:00Z`,confirmed:!!officialWindow});
  }
  function phase(event,now){
    if(!Number.isFinite(now))throw new TypeError("Explicit clock required");
    const {startMs:s,endMs:e,prepareMs:p,endingMs:d,reviewMs:r,confirmed}=event;
    if(now<s-p||now>=e+r)return "off-season";
    if(now<s)return "preparation";
    if(now>=e)return confirmed?"review":"awaiting-confirmation";
    if(!confirmed)return "awaiting-confirmation";
    return now>=e-d?"ending":"active";
  }
  function eventKey(event){return `${event.id}:${event.year}`;}
  function dailyKey(event,now){
    if(!Number.isFinite(now))throw new TypeError("Explicit clock required");
    return `${eventKey(event)}:${new Date(now).toISOString().slice(0,10)}`;
  }
  function summarizeObjectives(definitions,completed){
    const done=new Set(Array.isArray(completed)?completed:[]);
    const seen=new Set();
    const rows=definitions.map(d=>{
      if(typeof d.id!=="string"||!d.id||seen.has(d.id))throw new TypeError("Invalid or duplicate objective");
      seen.add(d.id);return {...d,done:done.has(d.id)};
    });
    return {rows,done:rows.filter(d=>d.done).length,total:rows.length,next:rows.find(d=>!d.done)?.id??null};
  }
  function sharingAllowed({policyVerified=false,consent=false,source,containsIdentity=true}={}){
    return policyVerified===true&&consent===true&&containsIdentity===false&&source==="official-api";
  }
  return Object.freeze({phases,eventWindow,christmasTown,phase,eventKey,dailyKey,summarizeObjectives,sharingAllowed});
}
// END SEASONAL ENGINE
const fsSeasonalEngine=createSeasonalEngine();
const fsConfirmedChristmasWindows=Object.freeze({});
const fsSeasonalObjectives=Object.freeze([
 {id:'review-guide',label:'Review Christmas Town rules and guide'},
 {id:'review-globes',label:'Review missing snow globes'},
 {id:'review-ornaments',label:'Review owned ornaments and speed upgrades'},
 {id:'plan-sessions',label:'Plan daily Christmas Town sessions'}
]);
function fsSeasonalContext(now=Date.now()){
 const year=new Date(now).getUTCFullYear();
 const prior=fsSeasonalEngine.christmasTown(year-1,fsConfirmedChristmasWindows[year-1]);
 const current=fsSeasonalEngine.christmasTown(year,fsConfirmedChristmasWindows[year]);
 const event=fsSeasonalEngine.phase(prior,now)!=='off-season'?prior:current;
 return {event,phase:fsSeasonalEngine.phase(event,now),now};
}
function fsSeasonalAllowed(member,account,grant,warActive,now=Date.now()){
 return !!(account?.member&&member?.id===account.id&&grant?.token&&grant.expires>now&&!warActive&&fsSeasonalContext(now).phase!=='off-season');
}
function fsSeasonalTiming(context){
 const {event,phase,now}=context;
 if(phase==='preparation')return warTime(event.startMs,now)+(event.confirmed?' to opening':' to estimated opening');
 if(phase==='active'||phase==='ending')return warTime(event.endMs,now)+' remaining';
 if(phase==='review')return 'Event finished';
 return 'Awaiting official confirmation';
}
function fsSeasonalRead(key){
 try{const rows=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(rows)?[...new Set(rows.filter(id=>fsSeasonalObjectives.some(d=>d.id===id)))]:[]}catch{return []}
}
// BEGIN SNOW GLOBE CATALOG
// Historical catalog from 2025 community guides. 2026 access and coordinates unconfirmed.
const fsGlobeCatalog=Object.freeze([
 {
  "id": "tree",
  "name": "Tree",
  "map": "Christmas Town",
  "reportedUnavailable": false,
  "guide": "https://www.torn.com/forums.php?p=threads&t=16526275",
  "note": "2025 labyrinth: entrance (118, 93); finish pool (398, 398); speak to the penguin beyond the pool. Follow the guide images for the intervening turns.",
  "bonus": 1,
  "guideYear": 2025,
  "guideLabel": "Labyrinth guide"
 },
 {
  "id": "labyrinth",
  "name": "Labyrinth",
  "map": "Chedburn Towers",
  "reportedUnavailable": false,
  "guide": "https://www.torn.com/forums.php?p=threads&t=16201437",
  "note": "",
  "bonus": 1,
  "guideYear": 2020,
  "guideLabel": "Multi-map guide: Chedburn Towers"
 },
 {
  "id": "car",
  "name": "Car",
  "map": "Kiss My Festivus 19",
  "reportedUnavailable": false,
  "guide": "https://www.torn.com/forums.php?p=threads&t=16201437",
  "note": "",
  "bonus": 1,
  "guideYear": 2020,
  "guideLabel": "Multi-map guide: Kiss My Festivus"
 },
 {
  "id": "gravestone",
  "name": "Gravestone",
  "map": "Holiday Terror",
  "reportedUnavailable": false,
  "guide": "https://www.youtube.com/watch?v=b8_vZjgJhAE",
  "note": "",
  "bonus": 1,
  "guideYear": 2022,
  "guideLabel": "Holiday Terror video walkthrough"
 },
 {
  "id": "sawmill",
  "name": "Sawmill",
  "map": "Stanley Hotel",
  "reportedUnavailable": false,
  "guide": "https://www.torn.com/forums.php?p=threads&t=16201437",
  "note": "",
  "bonus": 1,
  "guideYear": 2020,
  "guideLabel": "Multi-map guide: Stanley Hotel"
 },
 {
  "id": "house",
  "name": "House",
  "map": "Pokemon CT v2.0",
  "reportedUnavailable": false,
  "guide": "https://www.torn.com/forums.php?p=threads&t=16254516",
  "note": "",
  "bonus": 1,
  "guideYear": 2021,
  "guideLabel": "Multi-map guide: Pokemon"
 },
 {
  "id": "ship-wheel",
  "name": "Ship Wheel",
  "map": "Among Us in Torn",
  "reportedUnavailable": false,
  "guide": "https://www.torn.com/forums.php?p=threads&t=16373071",
  "note": "",
  "bonus": 1,
  "guideYear": 2023,
  "guideLabel": "Among Us walkthrough"
 },
 {
  "id": "gargoyle",
  "name": "Gargoyle",
  "map": "DoggoQuest",
  "reportedUnavailable": false,
  "guide": "https://www.torn.com/forums.php?p=threads&t=16201437",
  "note": "",
  "bonus": 1,
  "guideYear": 2020,
  "guideLabel": "Multi-map guide: DoggoQuest"
 },
 {
  "id": "skates",
  "name": "Skates",
  "map": "Winter in Gatlin",
  "reportedUnavailable": false,
  "guide": "https://www.torn.com/forums.php?p=threads&t=16525977",
  "note": "",
  "bonus": 1,
  "guideYear": 2025,
  "guideLabel": "Winter in Gatlin illustrated guide"
 },
 {
  "id": "puzzle",
  "name": "Puzzle",
  "map": "Kidnapped Santa",
  "reportedUnavailable": false,
  "guide": "https://www.torn.com/forums.php?p=threads&t=16201437",
  "note": "",
  "bonus": 1,
  "guideYear": 2020,
  "guideLabel": "Multi-map guide: Kidnapped Santa"
 },
 {
  "id": "fairground",
  "name": "Fairground",
  "map": "Maltese Snow Globe",
  "reportedUnavailable": false,
  "guide": "https://www.torn.com/forums.php?p=threads&t=16254804",
  "note": "",
  "bonus": 1,
  "guideYear": 2021,
  "guideLabel": "Maltese illustrated walkthrough"
 },
 {
  "id": "jail",
  "name": "Jail",
  "map": "Long Way From Home",
  "reportedUnavailable": true,
  "guide": "https://www.torn.com/forums.php?p=threads&t=16254516",
  "note": "",
  "bonus": 1,
  "guideYear": 2021,
  "guideLabel": "Multi-map guide: Long Way From Home"
 },
 {
  "id": "twinkle",
  "name": "Twinkle",
  "map": "Police Navidad",
  "reportedUnavailable": false,
  "guide": "https://www.torn.com/forums.php?p=threads&t=16373921",
  "note": "",
  "bonus": 1,
  "guideYear": 2023,
  "guideLabel": "Police Navidad walkthrough"
 },
 {
  "id": "industrial",
  "name": "Industrial",
  "map": "Goblin King Quest",
  "reportedUnavailable": false,
  "guide": "https://www.torn.com/forums.php?p=threads&t=16310364",
  "note": "",
  "bonus": 1,
  "guideYear": 2022,
  "guideLabel": "Goblin King walkthrough"
 },
 {
  "id": "scarecrow",
  "name": "Scarecrow",
  "map": "Rickmas Torn",
  "reportedUnavailable": false,
  "guide": "https://www.torn.com/forums.php?p=threads&t=16310708",
  "note": "2025 community tip: fortune teller tent (525, -10). Check the discussion for context; not a complete route.",
  "bonus": 1,
  "guideYear": 2022,
  "guideLabel": "Rickmas illustrated guide"
 },
 {
  "id": "ambulance",
  "name": "Ambulance",
  "map": "Christmystery Town",
  "reportedUnavailable": false,
  "guide": "https://www.torn.com/forums.php?p=threads&t=16439037",
  "note": "",
  "bonus": 1,
  "guideYear": 2024,
  "guideLabel": "Christmystery walkthrough"
 },
 {
  "id": "seraphim",
  "name": "Seraphim",
  "map": "Legend of Torn",
  "reportedUnavailable": true,
  "guide": "https://www.torn.com/forums.php?p=threads&t=16439435",
  "note": "",
  "bonus": 1,
  "guideYear": 2024,
  "guideLabel": "Legend of Torn walkthrough"
 }
]);
function fsGlobeSummary(raw){
 const owned=new Set(Array.isArray(raw)?raw:[]);
 const rows=fsGlobeCatalog.map(g=>({...g,owned:owned.has(g.id)}));
 const collected=rows.filter(g=>g.owned),available=rows.filter(g=>!g.owned&&!g.reportedUnavailable);
 return {rows,owned:collected.length,total:rows.length,bonus:collected.reduce((n,g)=>n+g.bonus,0),remaining:available.length,next:available.find(g=>g.note)||available[0]||null};
}
// END SNOW GLOBE CATALOG
// BEGIN CHRISTMAS ROUTE BOOKMARKS
function fsGlobeBookmarks(raw,year){
 const out={};
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||!Number.isInteger(year)||raw.year!==year||!raw.maps||typeof raw.maps!=='object')return out;
 for(const g of fsGlobeCatalog){
  const item=raw.maps[g.id];
  if(!item||typeof item!=='object')continue;
  const checkpoint=typeof item.checkpoint==='string'?item.checkpoint.trim().slice(0,120):'';
  const inProgress=item.inProgress===true;
  if(checkpoint||inProgress)out[g.id]={checkpoint,inProgress};
 }
 return out;
}
// END CHRISTMAS ROUTE BOOKMARKS
function renderSeasonalGlobes(parent,fresh){
 const key='factionstaxx-christmas-globes-v1:'+verified.id;
 const year=fsSeasonalContext().event.year,bookmarkKey='factionstaxx-christmas-route-bookmarks-v1:'+verified.id+':'+year;
 const readBookmarks=()=>{try{return fsGlobeBookmarks(JSON.parse(localStorage.getItem(bookmarkKey)||'null'),year)}catch{return {}}};
 const read=()=>{try{return fsGlobeSummary(JSON.parse(localStorage.getItem(key)||'[]')).rows.filter(g=>g.owned).map(g=>g.id)}catch{return []}};
 let owned=read();
 const card=make('section',null,parent,'sx-card fs-seasonal-globes');
 card.style.cssText='border:1px solid #477e70;border-radius:12px;padding:12px;margin:8px 0;display:grid;gap:8px';
 make('h3','Snow globe collection',card).style.margin='0';
 const stats=make('div',null,card,'sx-number');
 const progress=make('progress',null,card);progress.max=fsGlobeCatalog.length;progress.style.cssText='width:100%;height:10px;accent-color:#4ade80';progress.setAttribute('aria-label','Documented snow globes collected');
 const recommendation=make('p',null,card,'sx-caption');
 const hint=make('p','Historical guides, not verified 2026 routes. Check current map availability before following a guide.',card,'sx-caption');
 const index=make('a','Open community guide index',card);index.href='https://www.torn.com/forums.php?p=threads&t=16439440';index.target='_blank';index.rel='noopener noreferrer';
 make('p','Torn Wiki reports that discontinued map globes may instead be rare Santa gifts. Do not assume unavailable maps can be entered.',card,'sx-caption');
 const filter=make('select',null,card);filter.setAttribute('aria-label','Filter snow globes');
 for(const [value,label] of [['missing','Not marked owned / accessible in 2025'],['progress','In progress'],['all','All documented globes'],['owned','Collected'],['unavailable','Reported unavailable in 2025']]){const opt=make('option',label,filter);opt.value=value;}
 const search=make('input',null,card);search.type='search';search.placeholder='Find map or globe';search.setAttribute('aria-label','Find map or snow globe');
 const list=make('div',null,card);list.style.cssText='display:grid;gap:6px';
 const draw=()=>{
  const s=fsGlobeSummary(owned);stats.textContent=s.owned+' / '+s.total+' collected | +'+s.bonus+'% reported spawn bonus';progress.value=s.owned;
  recommendation.textContent=s.next?'Suggested next review: '+s.next.map+' (historical guide, not a verified fastest route). '+s.remaining+' not marked owned on historically accessible maps.':'All historically accessible globes marked owned.';
  const bookmarks=readBookmarks(),q=search.value.trim().toLowerCase(),mode=filter.value;list.replaceChildren();
  const rows=s.rows.filter(g=>(mode==='all'||mode==='owned'&&g.owned||mode==='missing'&&!g.owned&&!g.reportedUnavailable||mode==='unavailable'&&g.reportedUnavailable||mode==='progress'&&!g.owned&&bookmarks[g.id]?.inProgress)&&(!q||(g.name+' '+g.map).toLowerCase().includes(q))).sort((a,b)=>Number(!!bookmarks[b.id]?.inProgress&&!b.owned)-Number(!!bookmarks[a.id]?.inProgress&&!a.owned));

  for(const g of rows){
   const details=make('details',null,list,'sx-card');details.style.cssText='border:1px solid #396e93;padding:8px';
   make('summary',g.map+' | '+g.name+' | '+(g.owned?'Collected':g.reportedUnavailable?'2025 unavailable':bookmarks[g.id]?.inProgress?'In progress':'Not marked owned'),details);
   make('p','Reported bonus: +1% spawn rate. '+(g.reportedUnavailable?'Reported inaccessible in 2025. ':'')+'2026 access unconfirmed.',details,'sx-caption');
   if(g.note)make('p',g.note,details,'sx-caption');
   const a=make('a',g.guideLabel+' ('+g.guideYear+')',details);a.href=g.guide;a.target='_blank';a.rel='noopener noreferrer';
   if(!g.owned){
    const mark=bookmarks[g.id]||{checkpoint:'',inProgress:false};
    const label=make('label','Your last checkpoint / coordinates',details,'sx-field');
    const input=make('input',null,label);input.type='text';input.maxLength=120;input.value=mark.checkpoint;input.placeholder='e.g. last NPC or junction';input.style.width='100%';
    const checkLabel=make('label',' In progress',details,'sx-caption');const check=make('input',null);check.type='checkbox';check.checked=mark.inProgress;checkLabel.prepend(check);
    const feedback=make('p','',details,'sx-caption');feedback.setAttribute('role','status');
    button('Save bookmark',details,()=>{
     if(!fresh()||fsSeasonalContext().event.year!==year)return;
     const all=readBookmarks(),checkpoint=input.value.trim().slice(0,120);
     if(checkpoint||check.checked)all[g.id]={checkpoint,inProgress:check.checked};else delete all[g.id];
     try{localStorage.setItem(bookmarkKey,JSON.stringify({year,maps:all}));feedback.textContent='Bookmark saved locally.';details.querySelector('summary').textContent=g.map+' | '+g.name+' | '+(g.reportedUnavailable?'2025 unavailable':check.checked?'In progress':'Not marked owned');}catch{feedback.textContent='Unable to save bookmark.'}
    });
   }
   const b=button(g.owned?'Clear owned mark':'Mark as collected',details,()=>{
    if(!fresh())return;
    const next=new Set(read());if(next.has(g.id))next.delete(g.id);else next.add(g.id);
    try{localStorage.setItem(key,JSON.stringify([...next]));owned=[...next];hint.textContent='Saved on this device. Collection carries across event years.';draw();parent.dispatchEvent(new Event('fs:christmas-globes-changed'));search.focus({preventScroll:true})}catch{hint.textContent='Unable to save collection on this device.'}
   });b.style.cssText='display:block;margin-top:8px;width:100%;min-height:44px';
  }
  if(!rows.length)make('p','No matching globes.',list,'sx-caption');
 };
 filter.onchange=draw;search.oninput=draw;draw();
}
// BEGIN CHRISTMAS ORNAMENT OPTIMISER
// Named, quantified ornaments from Torn Wiki Christmas Town; unidentified entries excluded.
const fsSpawnOrnaments=Object.freeze([{"id":"handgun","name":"Handgun","bonus":1},{"id":"smg","name":"SMG","bonus":2},{"id":"shotgun","name":"Shotgun","bonus":3},{"id":"rifle","name":"Rifle","bonus":4},{"id":"grenade","name":"Grenade","bonus":1},{"id":"dagger","name":"Dagger","bonus":1},{"id":"axe","name":"Axe","bonus":1},{"id":"chainsaw","name":"Chainsaw","bonus":2},{"id":"crowbar","name":"Crowbar","bonus":1},{"id":"taser","name":"Taser","bonus":2},{"id":"sword","name":"Sword","bonus":2},{"id":"shrooms","name":"Shrooms","bonus":1},{"id":"cannabis","name":"Cannabis","bonus":1},{"id":"ninja-star","name":"Ninja Star","bonus":2},{"id":"brick","name":"Brick","bonus":1},{"id":"rope","name":"Rope","bonus":3},{"id":"wreath","name":"Wreath","bonus":3},{"id":"present","name":"Present","bonus":3},{"id":"snowball","name":"Snowball","bonus":3},{"id":"cat","name":"Cat","bonus":3},{"id":"gingerbread","name":"Gingerbread","bonus":3},{"id":"word","name":"Word","bonus":3},{"id":"t","name":"T","bonus":5},{"id":"o","name":"O","bonus":5},{"id":"r","name":"R","bonus":5},{"id":"n","name":"N","bonus":5},{"id":"garland","name":"Garland","bonus":3},{"id":"typing","name":"Typing","bonus":3}]);
const fsSpeedOrnaments=Object.freeze([{"id":"snowshoes","name":"Snowshoes","cost":30,"bonus":5},{"id":"skis","name":"Skis","cost":85,"bonus":5},{"id":"snowboard","name":"Snowboard","cost":120,"bonus":5},{"id":"sleigh","name":"Sleigh","cost":270,"bonus":5},{"id":"snowmobile","name":"Snowmobile","cost":495,"bonus":5}]);
function fsChristmasBudgetValue(v){
 if(v===null||v===undefined||v==='')return null;
 if(typeof v!=='number'&&typeof v!=='string')return null;
 if(typeof v==='string'&&!/^\d{1,7}$/.test(v))return null;
 const n=Number(v);return Number.isSafeInteger(n)&&n>=0&&n<=1000000?n:null;
}
function fsOrnamentPlan(raw,globeBonus=0){
 const state=raw&&typeof raw==='object'?raw:{};
 const ids=new Set(Array.isArray(state.owned)?state.owned:[]);
 const spawn=fsSpawnOrnaments.map(o=>({...o,owned:ids.has(o.id)}));
 const speed=fsSpeedOrnaments.map(o=>({...o,owned:ids.has(o.id)}));
 const owned=[...spawn,...speed].filter(o=>o.owned).map(o=>o.id);
 const bucks=fsChristmasBudgetValue(state.bucks),reserve=fsChristmasBudgetValue(state.reserve)??0;
 const spendable=bucks===null?null:Math.max(0,bucks-reserve);
 const missing=speed.filter(o=>!o.owned).sort((a,b)=>a.cost-b.cost);
 let left=spendable;const plan=[];
 if(left!==null)for(const o of missing){if(o.cost>left)break;plan.push(o);left-=o.cost;}
 return {owned,spawn,speed,bucks,reserve,spendable,plan,left,next:missing[0]||null,
  gap:spendable===null||!missing.length?null:Math.max(0,missing[0].cost-spendable),
  remainingCost:missing.reduce((n,o)=>n+o.cost,0),
  spawnBonus:spawn.filter(o=>o.owned).reduce((n,o)=>n+o.bonus,0),
  globeBonus:Number.isInteger(globeBonus)&&globeBonus>=0&&globeBonus<=17?globeBonus:0,
  speedBonus:speed.filter(o=>o.owned).length*5};
}
// END CHRISTMAS ORNAMENT OPTIMISER
function renderSeasonalOrnaments(parent,fresh){
 const key='factionstaxx-christmas-ornaments-v1:'+verified.id,globeKey='factionstaxx-christmas-globes-v1:'+verified.id;
 function read(){try{return JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{return {}}}
 function globes(){try{return fsGlobeSummary(JSON.parse(localStorage.getItem(globeKey)||'[]')).bonus}catch{return 0}}
 let state=fsOrnamentPlan(read(),globes());
 const card=make('details',null,parent,'sx-card fs-seasonal-ornaments');
 card.style.cssText='border:1px solid #477e70;border-radius:12px;padding:12px;margin:8px 0';
 make('summary','Ornaments & Christmas Bucks',card).style.cssText='font-weight:750;font-size:17px';
 const metrics=make('div',null,card,'sx-grid');
 const tiles=['Tracked spawn bonus','Walking speed','Christmas Bucks','Remaining speed upgrades'].map(label=>{
  const tile=make('div',null,metrics,'sx-card');make('small',label,tile,'sx-caption');return make('strong',null,tile,'sx-number');
 });
 const note=make('p','Manual ownership and balance. Wiki catalog may not include every reward; totals are tracked subtotals, not live game stats.',card,'sx-caption');
 const inputs=make('div',null,card,'sx-grid');
 function field(label,val){
  const l=make('label',label,inputs,'sx-field'),i=make('input',null,l);i.type='number';i.min='0';i.max='1000000';i.step='1';i.inputMode='numeric';i.value=val??'';return i;
 }
 const bucks=field('Current Bucks',state.bucks),reserve=field('Keep in reserve',state.reserve);
 const result=make('p',null,card,'sx-status');
 const plan=make('div',null,card);
 const status=make('p',null,card,'sx-caption');status.setAttribute('role','status');
 function save(next){
  if(!fresh())return false;
  try{localStorage.setItem(key,JSON.stringify({owned:next.owned,bucks:next.bucks,reserve:next.reserve}));state=next;status.textContent='Saved on this device.';return true}catch{status.textContent='Could not save on this device.';return false}
 }
 button('Save budget',card,()=>{
  const b=fsChristmasBudgetValue(bucks.value),r=fsChristmasBudgetValue(reserve.value);
  if((bucks.value!==''&&b===null)||(reserve.value!==''&&r===null)){status.textContent='Enter whole, non-negative Bucks amounts.';return}
  if(save(fsOrnamentPlan({owned:state.owned,bucks:b,reserve:r??0},globes())))draw();
 });
 make('h3','Speed upgrades',card);
 const speedList=make('div',null,card);
 const spawnDetails=make('details',null,card);make('summary','Spawn ornament collection',spawnDetails);
 const search=make('input',null,spawnDetails);search.type='search';search.placeholder='Find ornament';search.setAttribute('aria-label','Find spawn ornament');
 const filter=make('select',null,spawnDetails);filter.setAttribute('aria-label','Filter spawn ornaments');
 for(const [v,l] of [['all','All named ornaments'],['missing','Not marked owned'],['owned','Owned']]){const o=make('option',l,filter);o.value=v;}
 const spawnList=make('div',null,spawnDetails);
 function toggle(id){
  const next=new Set(state.owned);if(next.has(id))next.delete(id);else next.add(id);
  if(save(fsOrnamentPlan({owned:[...next],bucks:state.bucks,reserve:state.reserve},globes())))draw(id);
 }
 function row(o,host,type){
  const b=button((o.owned?'Owned: ':'Not marked: ')+o.name+' | '+(type==='speed'?o.cost+' Bucks | +5% speed':'+'+o.bonus+'% spawn'),host,()=>toggle(o.id));
  b.dataset.ornamentId=o.id;b.setAttribute('aria-pressed',String(o.owned));b.style.cssText='display:block;text-align:left;width:100%;margin:4px 0;min-height:44px';return b;
 }
 function drawSpawn(){
  spawnList.replaceChildren();const q=search.value.trim().toLowerCase();
  const rows=state.spawn.filter(o=>o.name.toLowerCase().includes(q)&&(filter.value==='all'||(filter.value==='owned'?o.owned:!o.owned)));
  for(const o of rows)row(o,spawnList,'spawn');
  if(!rows.length)make('p','No matching ornaments.',spawnList,'sx-caption');
 }
 function draw(focusId){
  state=fsOrnamentPlan(state,globes());
  tiles[0].textContent='+'+(state.spawnBonus+state.globeBonus)+'%';
  tiles[1].textContent='+'+state.speedBonus+'%';
  tiles[2].textContent=state.bucks===null?'Unknown':String(state.bucks);
  tiles[3].textContent=state.remainingCost+' Bucks';
  note.textContent='Tracked spawn subtotal: '+state.spawnBonus+'% ornaments + '+state.globeBonus+'% globes. Manual data; not verified in-game.';
  result.textContent=!state.next?'All documented speed upgrades marked owned.':state.bucks===null?'Enter your Bucks balance to plan upgrades.':state.gap>0?'Save '+state.gap+' more Bucks for '+state.next.name+' while keeping your reserve.':'Optional next speed upgrade: '+state.next.name+' ('+state.next.cost+' Bucks).';
  plan.replaceChildren();
  if(state.plan.length)make('p','Affordable plan: '+state.plan.map(o=>o.name).join(', ')+' | '+state.plan.reduce((n,o)=>n+o.cost,0)+' Bucks | +'+state.plan.length*5+'% speed | '+(state.bucks-state.plan.reduce((n,o)=>n+o.cost,0))+' Bucks left including reserve.',plan,'sx-caption');
  make('p','Prioritise missing snow globes and spawn rewards. Speed does not guarantee equivalent loot growth. Confirm the shop price and availability before buying; marking ownership does not deduct Bucks.',plan,'sx-caption');
  speedList.replaceChildren();for(const o of state.speed)row(o,speedList,'speed');drawSpawn();
  if(focusId)[...card.querySelectorAll('[data-ornament-id]')].find(b=>b.dataset.ornamentId===focusId)?.focus({preventScroll:true});
 }
 search.oninput=drawSpawn;filter.onchange=drawSpawn;
 // Refresh the combined subtotal after a globe change, without replacing editable inputs.
 card.addEventListener('toggle',()=>{if(card.open&&fresh())draw()});
 parent.addEventListener('fs:christmas-globes-changed',()=>{if(card.isConnected&&fresh())draw()});
 draw();
}
// BEGIN CHRISTMAS MANUAL ASSISTANT
// Historical rules: unique digits 1-9, G correct position, O elsewhere, R absent.
// Manual scratchpad only: scoped to the current page, account and event year.
const fsChristmasScratchpads=new Map();
function fsChristmasScratchpad(member,year){
 const key=String(member)+':'+String(year);
 if(!fsChristmasScratchpads.has(key))fsChristmasScratchpads.set(key,{history:[],guess:'',clues:['','',''],keys:{Bronze:'',Silver:'',Gold:''}});
 return fsChristmasScratchpads.get(key);
}
function fsChestClearDraft(state){state.guess='';state.clues=['','','']}
function fsChestReset(state){state.history.length=0;fsChestClearDraft(state)}
function fsChestCodes(){
 const codes=[];
 for(let a=1;a<=9;a++)for(let b=1;b<=9;b++)for(let c=1;c<=9;c++)if(a!==b&&a!==c&&b!==c)codes.push(''+a+b+c);
 return codes;
}
function fsChestValidGuess(guess){return typeof guess==='string'&&/^[1-9]{3}$/.test(guess)&&new Set(guess).size===3}
function fsChestFeedback(code,guess){
 return [...guess].map((d,i)=>code[i]===d?'G':code.includes(d)?'O':'R').join('');
}
function fsChestSolve(history){
 if(!Array.isArray(history)||history.length>4||history.some(h=>!fsChestValidGuess(h?.guess)||!/^[GOR]{3}$/.test(h?.feedback||'')))return {valid:false,count:0,candidates:[],next:null};
 const candidates=fsChestCodes().filter(code=>history.every(h=>fsChestFeedback(code,h.guess)===h.feedback));
 let next=null,best=Infinity,bestSum=Infinity;
 if(history.length<4&&candidates.length){
  if(!history.length)next='123';
  else if(candidates.length===1)next=candidates[0];
  else if(history.length===3)next=candidates[0];
  else for(const guess of fsChestCodes()){
   if(history.some(h=>h.guess===guess))continue;
   const groups=new Map();
   for(const code of candidates){const f=fsChestFeedback(code,guess);groups.set(f,(groups.get(f)||0)+1)}
   const sizes=[...groups.values()],worst=Math.max(...sizes),sum=sizes.reduce((n,x)=>n+x*x,0);
   if(worst<best||worst===best&&(sum<bestSum||sum===bestSum&&candidates.includes(guess)&&!candidates.includes(next))){next=guess;best=worst;bestSum=sum;}
  }
 }
 return {valid:true,count:candidates.length,candidates,next};
}
const fsChristmasLocations=Object.freeze([
 ['Christmas Wreath',97,6],['Gingerbread Men',68,28],['Hangman',82,25],['Present Pick',60,24],['Santa Claws',82,5],['Snowball Shooter',75,27],['Word Fixer',73,11],['Garland Assemble',76,6],['Spin the Wheel',83,21],['Typocalypse',70,4]
]);
function fsChristmasKeyStatus(value){
 if(value===''||value===null||value===undefined)return 'Unknown';
 if(typeof value!=='string'&&!Number.isSafeInteger(value))return 'Unknown';
 const s=String(value);if(!/^\d{1,6}$/.test(s))return 'Unknown';
 return Number(s)>0?'Key available':'No matching key';
}
function fsChristmasOverlayAllowed(path,visible,focused,verifiedSeason,mainPanelOpen){
 return path==='/christmas_town.php'&&visible===true&&focused===true&&verifiedSeason===true&&mainPanelOpen===false;
}
// END CHRISTMAS MANUAL ASSISTANT
function renderChristmasManualAssistant(parent,fresh){
 const card=make('section',null,parent,'sx-card fs-christmas-manual');
 card.style.cssText='display:grid;gap:8px;padding:10px;border:1px solid #477e70;border-radius:10px';
 make('p','Manual tools only. Historical mechanics; verify current game rules and clues. Nothing is submitted to Torn.',card,'sx-caption');
 const chest=make('details',null,card);chest.open=true;make('summary','Combination chest calculator',chest);
 const member=verified.id,year=fsSeasonalContext().event.year,state=fsChristmasScratchpad(member,year);
 const active=()=>fresh()&&verified?.id===member&&fsSeasonalContext().event.year===year;
 const history=state.history;const guess=make('input',null,chest);guess.type='text';guess.inputMode='numeric';guess.maxLength=3;guess.placeholder='Your actual guess';guess.setAttribute('aria-label','Three distinct digits guessed');guess.style.width='100%';
 const colours=make('div',null,chest);colours.style.cssText='display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin:6px 0';
 const selects=[];
 for(let i=0;i<3;i++){const label=make('label','Digit '+(i+1),colours,'sx-caption'),select=make('select',null,label);select.style.width='100%';select.setAttribute('aria-label','Clue for digit '+(i+1));for(const [v,t] of [['','Choose'],['G','Green / correct'],['O','Orange / misplaced'],['R','Red / absent']]){const opt=make('option',t,select);opt.value=v;}selects.push(select);}
 function restoreDraft(){guess.value=state.guess;for(let i=0;i<3;i++)selects[i].value=state.clues[i]}
 function rememberDraft(){if(active()){state.guess=guess.value;state.clues=selects.map(s=>s.value)}}
 guess.oninput=rememberDraft;for(const select of selects)select.onchange=rememberDraft;
 restoreDraft();
 make('p','Clues and unfinished entries survive switching between this panel and the CT overlay on the same page. A page reload clears them. Choose New chest when moving to a different chest.',chest,'sx-caption');
 const controls=make('div',null,chest);controls.style.cssText='display:flex;flex-wrap:wrap;gap:4px';
 const status=make('p',null,chest,'sx-status');status.setAttribute('role','status');
 const candidates=make('p',null,chest,'sx-caption'),log=make('div',null,chest);
 const note=make('p',null,chest,'sx-caption');
 const add=button('Add actual clues',controls,()=>{
  if(!active())return;
  if(history.length>=4||history.some(h=>h.feedback==='GGG')||!fsChestValidGuess(guess.value)||selects.some(s=>!s.value)){note.textContent='Enter three different digits (1-9) and all three colours; maximum four attempts.';return}
  history.push({guess:guess.value,feedback:selects.map(s=>s.value).join('')});
  fsChestClearDraft(state);restoreDraft();note.textContent='';draw();
 });
 const undo=button('Undo last',controls,()=>{if(!active())return;const last=history.pop();if(last){state.guess=last.guess;state.clues=[...last.feedback];restoreDraft()}note.textContent='';draw()});
 button('New chest',controls,()=>{if(!active())return;if((history.length||state.guess||state.clues.some(Boolean))&&!window.confirm('Clear these clues and start a different chest?'))return;fsChestReset(state);restoreDraft();note.textContent='';draw()});
 function draw(){
  const result=fsChestSolve(history),solved=history.some(h=>h.feedback==='GGG');
  status.textContent=!result.count?'No matching codes. Check your entered clues.':solved?'Code confirmed by your clues.':history.length===4?'Four recorded attempts.':result.next?'Suggested manual guess: '+result.next:'No suggestion';
  candidates.textContent=result.count+' possible codes | '+history.length+'/4 recorded attempts'+(result.count&&result.count<=12?' | '+result.candidates.join(', '):'');
  log.replaceChildren();for(const h of history){const row=make('div',h.guess+' | '+[...h.feedback].map(c=>({G:'correct',O:'misplaced',R:'absent'})[c]).join(' / '),log,'sx-caption');row.style.margin='4px 0';}
  status.style.color=!result.count?'var(--sx-warn)':solved?'var(--sx-good)':'var(--sx-text)';
  add.disabled=history.length>=4||solved;undo.disabled=!history.length;
 }
 draw();
 const keys=make('details',null,card);make('summary','Key matching (manual)',keys);
 for(const name of ['Bronze','Silver','Gold']){
  const line=make('div',null,keys,'sx-row'),label=make('label',name+' keys',line),input=make('input',null,label);input.type='number';input.min='0';input.max='999999';input.step='1';input.inputMode='numeric';input.style.cssText='width:85px;margin-left:4px';
  input.value=state.keys[name];const value=make('small',fsChristmasKeyStatus(input.value),line,'sx-caption');input.oninput=()=>{if(active()){state.keys[name]=input.value;value.textContent=fsChristmasKeyStatus(input.value)}};
 }
 const locations=make('details',null,card);make('summary','Historical game locations',locations);
 make('p','Official Christmas Town map only; coordinates may change in 2026. Walk manually.',locations,'sx-caption');
 for(const [name,x,y] of fsChristmasLocations){const row=make('div',null,locations,'sx-row');make('span',name,row);make('strong',x+', '+y,row);}
 const guide=make('a','Torn Wiki reference',locations);guide.href='https://wiki.torn.com/wiki/Christmas_Town';guide.target='_blank';guide.rel='noopener noreferrer';
 make('p','Live highlighting and sound alerts are disabled pending 2026 interface validation.',card,'sx-caption');
}
let fsChristmasOverlay=null,fsChristmasOverlayToggle=null,fsChristmasOverlayPanel=null;
function syncChristmasManualOverlay(){
 const allowed=fsChristmasOverlayAllowed(location.pathname,!document.hidden,document.hasFocus(),allowedFeature('seasonal'),panel.hidden);
 if(!allowed){if(fsChristmasOverlay){fsChristmasOverlay.remove();fsChristmasOverlay=null;fsChristmasOverlayToggle=null;fsChristmasOverlayPanel=null;}return}
 if(fsChristmasOverlay)return;
 const host=make('aside',null,root);fsChristmasOverlay=host;
 host.id='fs-christmas-manual-overlay';host.style.cssText='position:fixed;left:8px;bottom:max(8px,env(safe-area-inset-bottom));width:min(330px,calc(100vw - 16px));pointer-events:none;z-index:4';
 const body=make('section',null,host,'sx-card');fsChristmasOverlayPanel=body;body.hidden=true;body.style.cssText='pointer-events:auto;max-height:65dvh;overflow:auto;overscroll-behavior:contain;border:1px solid #477e70;background:#10263a;margin-bottom:4px;box-shadow:0 4px 20px #000a';
 const toggle=button('CT tools',host,()=>{
  if(!fsChristmasOverlayAllowed(location.pathname,!document.hidden,document.hasFocus(),allowedFeature('seasonal'),panel.hidden))return;
  body.hidden=!body.hidden;toggle.setAttribute('aria-expanded',String(!body.hidden));toggle.textContent=body.hidden?'CT tools':'Close CT tools';
  if(!body.hidden&&!body.childElementCount)renderChristmasManualAssistant(body,()=>host.isConnected&&!body.hidden&&fsChristmasOverlayAllowed(location.pathname,!document.hidden,document.hasFocus(),allowedFeature('seasonal'),panel.hidden));
 });fsChristmasOverlayToggle=toggle;toggle.style.cssText='pointer-events:auto;min-height:44px;background:#193e36;border-color:#477e70';toggle.setAttribute('aria-expanded','false');
}
function closeChristmasManualOverlay(){if(fsChristmasOverlay){fsChristmasOverlay.remove();fsChristmasOverlay=null;fsChristmasOverlayToggle=null;fsChristmasOverlayPanel=null;}}
// BEGIN CHRISTMAS SESSION ANALYTICS
function fsCtInt(v,max){
 if(typeof v==='string'&&!/^\d+$/.test(v)||typeof v!=='string'&&typeof v!=='number')return null;
 const n=Number(v);return Number.isSafeInteger(n)&&n>=0&&n<=max?n:null;
}
function fsCtDay(now=Date.now()){return new Date(now).toISOString().slice(0,10)}
function fsCtSession(raw){
 if(!raw||typeof raw.id!=='string'||!/^[a-z0-9-]{1,80}$/.test(raw.id)||typeof raw.map!=='string'||!raw.map.trim()||raw.map.length>80||!Number.isFinite(raw.at)||raw.at<0||raw.at>8640000000000000)return null;
 const minutes=fsCtInt(raw.minutes,1440),presents=fsCtInt(raw.presents,10000),chests=fsCtInt(raw.chests,10000),bucks=fsCtInt(raw.bucks,100000),coupons=fsCtInt(raw.coupons,10000);
 const value=raw.value===null||raw.value===''?null:fsCtInt(raw.value,100000000000),cost=raw.cost===null||raw.cost===''?null:fsCtInt(raw.cost,100000000000);
 if(!minutes||[presents,chests,bucks,coupons].some(v=>v===null)||value===null&&raw.value!==null&&raw.value!==''||cost===null&&raw.cost!==null&&raw.cost!=='')return null;
 return {id:raw.id,map:raw.map.trim(),at:raw.at,minutes,presents,chests,bucks,coupons,value,cost,source:'manual'};
}
function fsCtSessions(raw){
 const seen=new Set(),rows=[];
 if(Array.isArray(raw))for(const entry of raw.slice(0,500)){const row=fsCtSession(entry);if(row&&!seen.has(row.id)){seen.add(row.id);rows.push(row);}}
 return rows.sort((a,b)=>b.at-a.at);
}
function fsCtEditSession(raw,original,changes){
 const rows=fsCtSessions(raw),current=rows.find(r=>r.id===original?.id);
 if(!current||JSON.stringify(current)!==JSON.stringify(fsCtSession(original)))return null;
 const edited=fsCtSession({...changes,id:current.id,at:current.at});
 return edited?fsCtSessions(rows.map(r=>r.id===current.id?edited:r)):null;
}
function fsCtSummary(raw){
 const rows=fsCtSessions(raw),minutes=rows.reduce((n,r)=>n+r.minutes,0);
 const known=rows.filter(r=>r.value!==null),netKnown=rows.filter(r=>r.value!==null&&r.cost!==null);
 const value=known.reduce((n,r)=>n+r.value,0),net=netKnown.reduce((n,r)=>n+r.value-r.cost,0);
 const groups=new Map();
 for(const r of rows){
  const key=r.map.toLowerCase();if(!groups.has(key))groups.set(key,{map:r.map,sessions:0,minutes:0,valuedMinutes:0,value:0,valued:0,presents:0,chests:0,net:0,netCount:0,netMinutes:0});
  const g=groups.get(key);g.sessions++;g.minutes+=r.minutes;g.presents+=r.presents;g.chests+=r.chests;
  if(r.value!==null){g.valued++;g.valuedMinutes+=r.minutes;g.value+=r.value;if(r.cost!==null){g.net+=r.value-r.cost;g.netCount++;g.netMinutes+=r.minutes;}}
 }
 const maps=[...groups.values()].map(g=>({...g,hourly:g.valuedMinutes?Math.round(g.value*60/g.valuedMinutes):null,netHourly:g.netMinutes?Math.round(g.net*60/g.netMinutes):null})).sort((a,b)=>(b.hourly??-1)-(a.hourly??-1));
 return {rows,minutes,value,valued:known.length,net,netCount:netKnown.length,maps,
  hourly:known.length?Math.round(value*60/known.reduce((n,r)=>n+r.minutes,0)):null,
  presents:rows.reduce((n,r)=>n+r.presents,0),chests:rows.reduce((n,r)=>n+r.chests,0),
  bucks:rows.reduce((n,r)=>n+r.bucks,0),coupons:rows.reduce((n,r)=>n+r.coupons,0)};
}
function fsCtDailyTrend(raw,limit=14){
 const days=new Map();
 for(const r of fsCtSessions(raw)){
  const day=fsCtDay(r.at);if(!days.has(day))days.set(day,{day,sessions:0,minutes:0,valued:0,valuedMinutes:0,value:0,presents:0});
  const g=days.get(day);g.sessions++;g.minutes+=r.minutes;g.presents+=r.presents;
  if(r.value!==null){g.valued++;g.valuedMinutes+=r.minutes;g.value+=r.value}
 }
 return [...days.values()].sort((a,b)=>b.day.localeCompare(a.day)).slice(0,[7,14,30].includes(limit)?limit:14).reverse().map(g=>({...g,value:g.valued?g.value:null,hourly:g.valuedMinutes?Math.round(g.value*60/g.valuedMinutes):null}));
}
function fsCtDaily(raw,day){
 const same=raw&&raw.day===day;
 return {day,coupons:same?Math.min(5,fsCtInt(raw.coupons,5)??0):0,santa:!!(same&&raw.santa===true),wheel:!!(same&&raw.wheel===true),present:!!(same&&raw.present===true)};
}
// END CHRISTMAS SESSION ANALYTICS
function renderSeasonalSessions(parent,fresh){
 const context=fsSeasonalContext(),prefix='factionstaxx-christmas-sessions-v1:'+verified.id+':'+context.event.year;
 const dailyKey=prefix+':daily',sessionsKey=prefix+':sessions';
 const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}catch{return fallback}};
 const card=make('section',null,parent,'sx-card fs-christmas-sessions');card.style.cssText='display:grid;gap:8px;border:1px solid #477e70;border-radius:12px;padding:12px;margin:8px 0';
 make('h3','Daily rewards & loot journal',card).style.margin='0';
 const notice=make('p','Manual records on this device. Not verified for competition scoring or shared statistics.',card,'sx-caption');
 const save=(key,data)=>{if(!fresh()||fsSeasonalContext().event.year!==context.event.year)return false;try{localStorage.setItem(key,JSON.stringify(data));notice.textContent='Saved locally. Manual data, not verified.';return true}catch{notice.textContent='Unable to save on this device.';return false}};
 const daily=make('section',null,card,'sx-card');make('h4','Daily rewards (TCT)',daily).style.margin='0';
 const dayLabel=make('p',null,daily,'sx-caption'),dailyProgress=make('progress',null,daily);dailyProgress.max=8;dailyProgress.style.cssText='width:100%;accent-color:#4ade80';dailyProgress.setAttribute('aria-label','Daily rewards progress');
 const dailyControls=make('div',null,daily);dailyControls.style.cssText='display:flex;flex-wrap:wrap;gap:5px';
 let dayState=fsCtDaily(read(dailyKey,{}),fsCtDay());
 const minus=button('- coupon',dailyControls,()=>changeDaily('coupons',-1)),plus=button('+ coupon',dailyControls,()=>changeDaily('coupons',1));
 const flags=new Map();
 for(const [key,label] of [['santa','Santa gift'],['wheel','Spin the Wheel'],['present','Pick Your Present']]){const b=button(label,dailyControls,()=>changeDaily(key));flags.set(key,{b,label});}
 function changeDaily(key,delta){
  const current=fsCtDaily(read(dailyKey,{}),fsCtDay());if(key==='coupons')current.coupons=Math.max(0,Math.min(5,current.coupons+delta));else current[key]=!current[key];
  if(save(dailyKey,current)){dayState=current;drawDaily()}
 }
 function drawDaily(){
  dayState=fsCtDaily(read(dailyKey,{}),fsCtDay());dayLabel.textContent=dayState.day+' | '+dayState.coupons+'/5 coupons | '+[dayState.santa,dayState.wheel,dayState.present].filter(Boolean).length+'/3 other rewards';
  dailyProgress.value=dayState.coupons+[dayState.santa,dayState.wheel,dayState.present].filter(Boolean).length;minus.disabled=dayState.coupons===0;plus.disabled=dayState.coupons===5;
  for(const [key,{b,label}] of flags){b.textContent=(dayState[key]?'Done: ':'To do: ')+label;b.setAttribute('aria-pressed',String(dayState[key]));}
 }
 daily.dataset.ctDailyDay=fsCtDay();daily.addEventListener('fs:ct-day-change',()=>{daily.dataset.ctDailyDay=fsCtDay();drawDaily()});drawDaily();
 make('p','Historical reward limits; verify 2026 rules. Coupon entries here are completion counts, not inventory.',daily,'sx-caption');
 const stats=make('div',null,card,'sx-grid');
 const tiles=['Estimated loot value','Estimated net value','Value / valued hour','Logged playtime'].map(label=>{const tile=make('div',null,stats,'sx-card');make('small',label,tile,'sx-caption');return make('strong',null,tile,'sx-number')});
 const coverage=make('p',null,card,'sx-caption');
 const add=make('details',null,card),addTitle=make('summary','Log completed session',add);let editing=null;
 const fields=make('div',null,add,'sx-grid');
 function field(label,name,type,max,initial=''){
  const l=make('label',label,fields,'sx-field'),i=make('input',null,l);i.type=type;i.value=initial;i.dataset.ctField=name;
  if(type==='number'){i.min='0';i.max=String(max);i.step='1';i.inputMode='numeric'}else i.maxLength=80;
  return i;
 }
 const map=field('Map name','map','text',80,'Christmas Town'),minutes=field('Minutes played','minutes','number',1440),presents=field('Presents found','presents','number',10000,'0'),chests=field('Chests opened','chests','number',10000,'0'),bucks=field('Bucks earned','bucks','number',100000,'0'),coupons=field('Coupons earned','coupons','number',10000,'0'),value=field('Estimated loot value ($)','value','number',100000000000),cost=field('Session cost ($)','cost','number',100000000000);
 make('p','Leave value or cost blank if unknown. Enter each completed session once; estimated net value is not realised sale profit.',add,'sx-caption');
 const inputs={map,minutes,presents,chests,bucks,coupons,value,cost};
 function resetEditor(){
  editing=null;addTitle.textContent='Log completed session';saveButton.textContent='Save session';cancel.hidden=true;
  minutes.value=value.value=cost.value='';presents.value=chests.value=bucks.value=coupons.value='0';add.open=false;
 }
 function editSession(row){
  if(!fresh())return;
  if(editing&&editing.id!==row.id&&!window.confirm('Discard the unsaved session correction?'))return;
  editing=row;for(const [key,input] of Object.entries(inputs))input.value=row[key]??'';
  addTitle.textContent='Correct session | '+fsCtDay(row.at);saveButton.textContent='Save correction';cancel.hidden=false;add.open=true;
  add.scrollIntoView({block:'nearest'});map.focus({preventScroll:true});
 }
 const saveButton=button('Save session',add,()=>{
  if(!fresh())return;
  const rows=fsCtSessions(read(sessionsKey,[]));
  if(!editing&&rows.length>=500){notice.textContent='Journal limit reached (500 sessions per event year).';return}
  const changes=Object.fromEntries(Object.entries(inputs).map(([key,input])=>[key,input.value]));
  const row=fsCtSession({...changes,id:editing?.id??Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12),at:editing?.at??Date.now()});
  if(!row){notice.textContent='Enter a map, 1-1440 minutes and valid whole-number totals.';return}
  const next=editing?fsCtEditSession(rows,editing,row):[row,...rows];
  if(!next){notice.textContent='This session changed or was removed. Cancel the correction and reopen the journal entry.';return}
  if(save(sessionsKey,next)){const corrected=!!editing;resetEditor();draw();if(corrected)notice.textContent='Correction saved locally; totals recalculated.';}
 },'sx-primary');
 const cancel=button('Cancel correction',add,()=>{if(fresh()){resetEditor();notice.textContent='Correction cancelled; existing record unchanged.'}});cancel.hidden=true;
 const trends=make('section',null,card,'sx-card');make('h4','Loot trends',trends).style.margin='0 0 6px';
 const trendControls=make('div',null,trends);trendControls.style.cssText='display:flex;flex-wrap:wrap;gap:6px';
 const metric=make('select',null,trendControls);metric.setAttribute('aria-label','Loot trend metric');
 for(const [key,label] of [['value','Loot value'],['hourly','Value per hour'],['minutes','Playtime'],['presents','Presents']]){const opt=make('option',label,metric);opt.value=key}
 const range=make('select',null,trendControls);range.setAttribute('aria-label','Number of recorded days');
 for(const n of [7,14,30]){const opt=make('option',n+' recorded days',range);opt.value=String(n)}range.value='14';
 const trendRows=make('div',null,trends);trendRows.style.cssText='display:grid;gap:7px;margin-top:8px';
 make('p','TCT date of session entry. Unrecorded days are omitted; unknown values are not zero.',trends,'sx-caption');
 const mapSection=make('details',null,card);mapSection.open=true;make('summary','Map performance',mapSection);const mapRows=make('div',null,mapSection);
 const history=make('details',null,card);make('summary','Session history',history);const entries=make('div',null,history);
 const money=n=>(n<0?'-$':'$')+Math.abs(n).toLocaleString('en-GB');
 function bar(host,value,max,colour,label){
  if(value===null)return;
  const track=make('div',null,host);track.style.cssText='height:8px;border-radius:6px;background:var(--sx-action);overflow:hidden;margin:4px 0';
  track.setAttribute('role','img');track.setAttribute('aria-label',label);
  const fill=make('div',null,track);fill.style.cssText='height:100%;border-radius:6px;background:'+colour+';width:'+Math.min(100,Math.max(0,value/Math.max(1,max)*100))+'%';
 }
 function drawTrend(){
  const days=fsCtDailyTrend(read(sessionsKey,[]),Number(range.value)),key=metric.value;
  const max=Math.max(1,...days.map(d=>d[key]??0));trendRows.replaceChildren();
  if(!days.length){make('p','Log your first session to see a trend.',trendRows,'sx-caption');return}
  for(const d of days){
   const row=make('div',null,trendRows),head=make('div',null,row,'sx-row');
   const n=d[key],label=n===null?'Unknown':key==='value'||key==='hourly'?money(n)+(key==='hourly'?'/h':''):n+(key==='minutes'?' min':'');
   make('span',d.day.slice(5),head);make('strong',label,head);
   bar(row,n,max,'#38bdf8',d.day+' '+label);
   make('small',d.sessions+' sessions | '+d.valued+'/'+d.sessions+' valued',row,'sx-caption');
  }
 }
 metric.onchange=range.onchange=()=>{if(fresh())drawTrend()};
 function draw(){
  const s=fsCtSummary(read(sessionsKey,[]));drawTrend();
  tiles[0].textContent=s.valued?money(s.value):'Unknown';tiles[1].textContent=s.netCount?money(s.net):'Unknown';tiles[2].textContent=s.hourly===null?'Unknown':money(s.hourly);tiles[3].textContent=s.minutes+' min';
  coverage.textContent=s.rows.length+' sessions | '+s.valued+' valued | '+s.netCount+' with costs | '+s.presents+' presents | '+s.chests+' chests | '+s.bucks+' Bucks | '+s.coupons+' coupons';
  mapRows.replaceChildren();const maxHourly=Math.max(1,...s.maps.map(g=>g.hourly??0));
  for(const g of s.maps){
   const row=make('div',null,mapRows,'sx-card');make('strong',g.map,row);
   make('p',g.sessions+' sessions | '+g.minutes+' min | '+g.valued+' valued',row,'sx-caption');
   const gross=g.hourly===null?'No valuation':money(g.hourly)+'/valued hour';make('strong',gross,row);
   bar(row,g.hourly,maxHourly,'#4ade80',g.map+' '+gross);
   const net=make('p',g.netHourly===null?'Net / hour: unknown':'Estimated net / costed hour: '+money(g.netHourly),row,'sx-caption');
   if(g.netHourly!==null)net.style.color=g.netHourly<0?'var(--sx-danger)':'var(--sx-good)';
   make('small',g.netCount+'/'+g.sessions+' sessions with both value and cost',row,'sx-caption');
   if(g.valued<3)make('small','Limited sample; not a reliable map ranking.',row,'sx-caption');
  }
  if(!s.maps.length)make('p','No completed sessions logged.',mapRows,'sx-caption');
  entries.replaceChildren();
  for(const r of s.rows){const row=make('details',null,entries,'sx-card');make('summary',fsCtDay(r.at)+' | '+r.map+' | '+r.minutes+'m',row);make('p','Estimated value: '+(r.value===null?'Unknown':money(r.value))+' | Cost: '+(r.cost===null?'Unknown':money(r.cost)),row,'sx-caption');make('p',r.presents+' presents | '+r.chests+' chests | '+r.bucks+' Bucks | '+r.coupons+' coupons',row,'sx-caption');
   button('Correct session',row,()=>editSession(r));
   button('Remove session',row,()=>{if(!fresh()||!window.confirm('Remove this manually recorded session?'))return;if(save(sessionsKey,fsCtSessions(read(sessionsKey,[])).filter(x=>x.id!==r.id))){if(editing?.id===r.id)resetEditor();draw()}});
  }
  if(!s.rows.length)make('p','Your session records will appear here.',entries,'sx-caption');
 }
 draw();
}
function renderChristmasChecklist(parent,fresh){
 const context=fsSeasonalContext(),key='factionstaxx-season-preparation-v1:'+fsSeasonalEngine.eventKey(context.event)+':'+verified.id;
 const card=make('section',null,parent,'sx-card fs-seasonal-prep');
 card.style.cssText='border:1px solid #477e70;border-radius:12px;display:grid;gap:8px;margin:8px 0;padding:12px';
 const heading=make('h4','Preparation tasks',card);heading.style.margin='0';
 const count=make('strong',null,card);const track=make('progress',null,card);track.max=fsSeasonalObjectives.length;track.style.cssText='width:100%;height:10px;accent-color:#4ade80';track.setAttribute('aria-label','Christmas preparation progress');
 const controls=make('div',null,card);controls.style.cssText='display:grid;gap:6px';
 const buttons=new Map();let completed=fsSeasonalRead(key);
 const draw=()=>{
  const summary=fsSeasonalEngine.summarizeObjectives(fsSeasonalObjectives,completed);
  count.textContent=summary.done+' / '+summary.total+' preparation tasks';track.value=summary.done;
  for(const row of summary.rows){const b=buttons.get(row.id);b.textContent=(row.done?'Done: ':'To do: ')+row.label;b.setAttribute('aria-pressed',String(row.done));}
 };
 const notice=make('p','Checklist stored on this device only. No loot or member statistics are shared.',card,'sx-caption');
 for(const row of fsSeasonalObjectives){
  const b=button(row.label,controls,()=>{
   if(!fresh()||fsSeasonalContext().event.year!==context.event.year)return;
   const next=new Set(fsSeasonalRead(key));if(next.has(row.id))next.delete(row.id);else next.add(row.id);
   try{localStorage.setItem(key,JSON.stringify([...next]));completed=[...next];notice.textContent='Checklist stored on this device only. No loot or member statistics are shared.';draw()}catch{notice.textContent='Unable to save this checklist on this device.'}
  });b.style.cssText='text-align:left;min-height:44px';buttons.set(row.id,b);
 }
 draw();
 const guide=make('a','Christmas Town guide',card);guide.href='https://wiki.torn.com/wiki/Christmas_Town';guide.target='_blank';guide.rel='noopener noreferrer';
 make('p','Manual loot journal available. Christmas competition drafts are available to authorised managers under Competitions; scoring is not yet connected.',card,'sx-caption');
}
// BEGIN CHRISTMAS WORKSPACE
const fsChristmasViews=Object.freeze([['overview','Overview'],['collection','Collection'],['rewards','Daily & loot'],['tools','Tools']]);
function fsChristmasWorkspaceView(key){return fsChristmasViews.some(v=>v[0]===key)?key:'overview'}
function fsChristmasOverviewData(member,year,now=Date.now()){
 const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}catch{return fallback}};
 const globes=fsGlobeSummary(read('factionstaxx-christmas-globes-v1:'+member,[]));
 const ornaments=fsOrnamentPlan(read('factionstaxx-christmas-ornaments-v1:'+member,{}),globes.bonus);
 const prefix='factionstaxx-christmas-sessions-v1:'+member+':'+year;
 const rewards=fsCtDaily(read(prefix+':daily',{}),fsCtDay(now));
 const journal=fsCtSummary(read(prefix+':sessions',[]));
 return {globes,ornaments,rewards,journal,done:rewards.coupons+[rewards.santa,rewards.wheel,rewards.present].filter(Boolean).length};
}
function renderSeasonalPreparation(parent,fresh){
 const context=fsSeasonalContext(),member=verified.id,year=context.event.year;
 const pref=fsViewState('christmas-workspace',()=>({view:'overview',year}));
 if(pref.year!==year){pref.year=year;pref.view='overview'}
 const host=make('section',null,parent,'fs-christmas-workspace');host.dataset.ctWorkspaceYear=String(year);host.dataset.ctWorkspacePhase=context.phase;host.dataset.ctWorkspaceDay=fsCtDay();
 const hero=make('div',null,host,'sx-card');hero.style.cssText='border:1px solid #477e70;border-radius:12px;padding:12px;margin:0 0 8px';
 make('h3','Christmas Town '+year,hero).style.cssText='margin:0;color:#a7f3d0';
 const timer=make('strong',fsSeasonalTiming(context),hero,'sx-number');timer.dataset.seasonalTiming='1';
 make('p',context.event.confirmed?'Confirmed event calendar (TCT).':'Provisional calendar: 19-31 December TCT.',hero,'sx-caption');
 const nav=fsSubnav(host,'Christmas Town sections');nav.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px';
 const body=make('div',null,host,'fs-workspace-surface');
 let selected=null;const views=new Map();
 const current=()=>fresh()&&fsSeasonalContext().event.year===year&&verified.id===member&&host.isConnected;
 function show(key){
  if(!current())return;
  key=fsChristmasWorkspaceView(key);const previous=selected;selected=key;pref.view=key;fsSelectTab(nav,key);
  // Rebuild manual tools on entry to reflect any changes made in the overlay.
  if(key==='tools'&&previous!==key&&views.has(key)){views.get(key).remove();views.delete(key)}
  for(const [id,node] of views)node.hidden=id!==key;
  let section=views.get(key);
  if(!section){section=make('section',null,body);section.dataset.ctView=key;views.set(key,section);
   const active=()=>current()&&selected===key&&section.isConnected&&!section.hidden;
   if(key==='collection'){
    renderSeasonalGlobes(section,active);renderSeasonalOrnaments(section,active);
    const ornaments=section.querySelector('.fs-seasonal-ornaments');if(ornaments)ornaments.open=true;
   }else if(key==='rewards')renderSeasonalSessions(section,active);
   else if(key==='tools')renderChristmasManualAssistant(section,active);
  }
  section.hidden=false;
  if(key==='overview'){
   section.replaceChildren();const m=fsChristmasOverviewData(member,year);
   const grid=make('div',null,section,'sx-grid');
   for(const [label,value] of [['Globes marked owned',m.globes.owned+'/'+m.globes.total],['Tracked spawn bonus','+'+(m.ornaments.spawnBonus+m.globes.bonus)+'%'],['Tracked speed','+'+m.ornaments.speedBonus+'%'],['Christmas Bucks',m.ornaments.bucks===null?'Unknown':String(m.ornaments.bucks)]]){
    const tile=make('div',null,grid,'sx-card');make('small',label,tile,'sx-caption');make('strong',value,tile,'sx-number');
   }
   const next=make('div',null,section,'sx-card');make('h4',context.phase==='preparation'?'Prepare for opening':context.phase==='awaiting-confirmation'?'Opening not confirmed':context.phase==='review'?'Event review':'Daily reward progress',next).style.margin='0';
   if(['active','ending'].includes(context.phase)){
    make('strong',m.done+'/8 recorded rewards',next);
    const track=make('progress',null,next);track.max=8;track.value=m.done;track.style.cssText='width:100%;accent-color:#4ade80';track.setAttribute('aria-label','Daily rewards progress');
    button('Daily rewards & loot',next,()=>show('rewards'));
   }else{
    make('p',context.phase==='awaiting-confirmation'?'Check the official event announcement before playing.':context.phase==='review'?'Review your saved collection and loot history.':m.globes.next?'Review '+m.globes.next.map+' and your collection.':'Review your saved collection.',next,'sx-caption');
    button('Review collection',next,()=>show('collection'));
   }
   const summary=make('div',null,section,'sx-card');make('h4','Personal loot journal',summary).style.margin='0';
   make('strong',m.journal.valued?'$'+m.journal.value.toLocaleString('en-GB'):'No valued sessions',summary);
   make('p',m.journal.rows.length+' sessions | '+m.journal.minutes+' min | '+m.journal.valued+' valued',summary,'sx-caption');
   const prep=make('details',null,section,'sx-card');make('summary','Preparation checklist & guide',prep);prep.open=context.phase==='preparation';
   renderChristmasChecklist(prep,()=>current()&&selected==='overview'&&prep.isConnected);
   make('p','Local manual records only. Live scoring, sharing and map highlighting are not enabled.',section,'sx-caption');
  }
 }
 for(const [key,label] of fsChristmasViews){const b=button(label,nav,()=>show(key));b.dataset.tab=key;b.style.cssText='min-height:44px;white-space:normal'}
 host.addEventListener('fs:ct-overview-refresh',()=>{if(selected==='overview'&&current())show('overview')});
 show(pref.view);
}
// END CHRISTMAS WORKSPACE
function tickSeasonalWorkspace(){
 if(panel.hidden||document.hidden||!verified||!session?.token||session.expires<=Date.now())return;
 if(warWorkspaceActive()){
  if(activeFeature==='seasonal'){usualWarView=false;renderFeatureAccess();}
  return;
 }
 const allowed=allowedFeature('seasonal'),tab=featureTabs.querySelector('[data-feature="seasonal"]');
 if(allowed!==!!tab){renderFeatureAccess();return}
 if(activeFeature==='seasonal'){
  const workspace=featureBody.querySelector('[data-ct-workspace-year]');if(workspace){const context=fsSeasonalContext();if(workspace.dataset.ctWorkspaceYear!==String(context.event.year)||workspace.dataset.ctWorkspacePhase!==context.phase){void selectFeature('seasonal',true);return;}if(workspace.dataset.ctWorkspaceDay!==fsCtDay()){workspace.dataset.ctWorkspaceDay=fsCtDay();workspace.dispatchEvent(new Event('fs:ct-overview-refresh'));}}
  const daily=featureBody.querySelector('[data-ct-daily-day]');if(daily&&daily.dataset.ctDailyDay!==fsCtDay())daily.dispatchEvent(new Event('fs:ct-day-change'));
  const status=featureBody.querySelector('[data-seasonal-timing]');
  if(status){const text=fsSeasonalTiming(fsSeasonalContext());if(status.textContent!==text)status.textContent=text;}
 }
}
const featureDefs=[
 ['circle_home','Overview'],['manage_faction','Overview'],['stats_all','Members'],['circle_member','Member intel'],['circle_summary','Faction reports'],['circle_development','Growth & review'],['circle_resources','Resources'],['circle_oc','OC intel'],['objectives','Today'],['personal','My activity'],['development','My growth'],['leaderboard','Rankings'],['competitions','Competitions'],['seasonal','Christmas'],['reports','War intel'],['case_management','Cases']
];
let featureEpoch=0,activeFeature=null,historyDays=1,historyYesterday=false,rosterDays=1,objectivePeriod='today',rankPeriod='yesterday';let restoreWorkspaceRefreshFocus=false;
let casePlayer=null,caseFilter='open',caseQuery='',intelPlayer='';
let circleMemberId=null,circleMemberDays=7,circleMemberFrom='stats_all',circleSummaryPeriod=1;
// Search terms stay in memory only while this verified workspace is open.
const circleRosterQueries={details:'',activity:''};
function resetCircleRosterQueries(){circleRosterQueries.details='';circleRosterQueries.activity='';}

const fmt=n=>typeof n==='number'&&Number.isFinite(n)?Math.round(n).toLocaleString('en-GB'):'\u2014';
const stamp=n=>typeof n==='number'&&Number.isFinite(n)?new Date(n).toISOString().slice(0,16).replace('T',' ')+' TCT':'Unknown';
function clearFeatureAccess(keepUi=false){if(!keepUi||!session?.token||session.expires<=Date.now()||fsViewStateOwner!==fsViewOwner())fsClearViewStates();warReadinessView=null;warViewNodes=null;renderedWarMode=null;renderedWarId=null;warViewToggle.hidden=true;if(!innerCircleMember(verified)||!session?.token||session.expires<=Date.now()){setCircleExpanded(false);expandCircle.hidden=true;}memberLogView=null;memberActivityView=null;memberCoachView=null;ocReadinessView=null;clearTimeout(featurePrefetchTimer);featurePrefetchTimer=null;resetCircleRosterQueries();circleReviewQuery='';featureEpoch++;activeFeature=null;circleMemberId=null;circleMemberDays=7;circleMemberFrom='stats_all';intelPlayer='';casePlayer=null;caseQuery='';caseFilter='open';featureHost.hidden=true;root.classList.remove('fs-circle-mobile-ready');featureTabs.replaceChildren();featureBody.replaceChildren()}
function allowedFeature(k){
 if(k==='seasonal')return fsSeasonalAllowed(verified,identity,session,warWorkspaceActive());
 if(k==='competitions')return verified?.competitionsEnabled===true&&session?.token&&session.expires>Date.now()&&['personal','leaderboard'].every(p=>verified.permissions?.includes(p));
 if(k==='inbox')return false; // Retired messaging surface; old routes must stay inaccessible.
 if(!session?.token||session.expires<=Date.now())return false;
 if(k==='circle_summary')return innerCircleMember(verified)&&['stats_all','activity_all','reports','review'].every(p=>verified.permissions?.includes(p));
 if(k==='circle_member')return innerCircleMember(verified)&&verified.permissions?.includes('stats_all')&&verified.permissions?.includes('activity_all');
 if(k==='circle_home')return innerCircleMember(verified)&&verified.permissions?.includes('stats_all')&&verified.permissions?.includes('activity_all');
 if(k==='circle_development'||k==='circle_resources'||k==='circle_oc')return (innerCircleMember(verified)||verified?.groups?.includes('leadership'))&&['stats_all','activity_all','reports','review'].every(p=>verified.permissions?.includes(p));
 return !!verified?.permissions?.includes(k);
}
function openCircleMember(player,from,fresh){
 if(!fresh()||!allowedFeature('circle_member')||!validId(player))return;
 circleMemberId=player;circleMemberFrom=from;
 void selectFeature('circle_member');
}
function circleMemberButton(parent,player,from,fresh,label='Member intel'){
 if(!allowedFeature('circle_member')||!validId(player))return;
 return button(label,parent,()=>openCircleMember(player,from,fresh));
}
// Shared visual primitives: unknown values remain unknown, and bars compare like units.
function fsVisualTrack(parent,value,max,color){
 const known=Number.isFinite(value)&&value>=0&&Number.isFinite(max)&&max>=0&&(max>0||value===0);
 const track=make('div',null,parent,'fs-visual-track');track.dataset.known=String(known);track.setAttribute('aria-hidden','true');
 if(known){const fill=make('span',null,track);fill.style.background=color;fill.style.width=(max>0?Math.max(0,Math.min(100,100*value/max)):0)+'%';}
 return track;
}
function fsVisualBars(parent,title,rows,formatter=fmt,maximum=null){
 const board=make('section',null,parent,'fs-visual-board');make('h3',title,board);
 const valid=rows.filter(r=>Number.isFinite(r[1])&&r[1]>=0);
 const max=maximum===null?(valid.length?Math.max(...valid.map(r=>r[1])):null):maximum;
 for(const [label,value,color] of rows){
  const line=make('div',null,board,'fs-visual-line');make('span',label,line);make('strong',Number.isFinite(value)&&value>=0?formatter(value):'Unknown',line);fsVisualTrack(line,value,max,color);
 }
 return board;
}
// A day without evidence is a gap, not a zero or an interpolated observation.
function fsDailyTrend(rows){
 const byDay=new Map();
 for(const r of rows){if(!Number.isFinite(r?.day)||!Number.isFinite(r?.value)||r.value<0)continue;byDay.set(r.day,r.value);}
 const points=[...byDay].sort((a,b)=>a[0]-b[0]).map(([day,value])=>({day,value}));
 const segments=[];for(const p of points){const previous=segments.at(-1)?.at(-1);if(!previous||p.day-previous.day>86400000)segments.push([p]);else segments.at(-1).push(p);}
 return {points,segments};
}
function fsDailyLine(parent,title,rows,formatter=fmt,colour='#38bdf8'){
 const {points,segments}=fsDailyTrend(rows),card=make('section',null,parent,'fs-visual-board fs-daily-line');
 make('h3',title,card);
 if(!points.length){make('small','No captured readings',card,'sx-caption');return card;}
 const first=points[0],last=points.at(-1),lo=Math.min(...points.map(p=>p.value)),hi=Math.max(...points.map(p=>p.value));
 const domain=rows.filter(r=>Number.isFinite(r?.day)).map(r=>r.day),start=Math.min(first.day,...domain),end=Math.max(last.day,...domain);
 const min=lo===hi?Math.max(0,lo-Math.max(1,lo*.01)):lo,max=lo===hi?hi+Math.max(1,hi*.01):hi;
 const x=p=>14+(end===start?0.5:(p.day-start)/(end-start))*272,y=p=>98-(p.value-min)/(max-min)*84;
 const header=make('div',null,card,'fs-chart-topline');const latest=make('div',null,header,'fs-chart-latest');make('small','Latest reading',latest,'sx-caption');make('strong',formatter(last.value),latest);make('small',points.length+' observed day(s)',header,'sx-caption');
 const axis=make('div',null,card,'fs-chart-topline fs-chart-range');make('small','Axis max '+formatter(max),axis,'sx-caption');make('small','Axis min '+formatter(min),axis,'sx-caption');
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 300 112');svg.setAttribute('role','img');svg.setAttribute('aria-label',title+'; '+formatter(first.value)+' to '+formatter(last.value)+'; gaps indicate missing readings; vertical range '+formatter(min)+' to '+formatter(max));card.append(svg);
 function node(tag,attrs){const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));svg.append(n);return n;}
 for(const py of [14,56,98])node('line',{x1:14,x2:286,y1:py,y2:py,stroke:'#30465c','stroke-width':1});
 for(const segment of segments){if(segment.length>1)node('polyline',{points:segment.map(p=>x(p)+','+y(p)).join(' '),fill:'none',stroke:colour,'stroke-width':2.5,'stroke-linecap':'round','stroke-linejoin':'round'});for(const p of segment){const c=node('circle',{cx:x(p),cy:y(p),r:2.6,fill:colour});const t=document.createElementNS('http://www.w3.org/2000/svg','title');t.textContent=tctDate(p.day)+': '+formatter(p.value);c.append(t);}}
 chartDates(card,tctDate(start),tctDate(end));make('small','Observed range | gaps = no reading',card,'sx-caption');return card;
}
function fsSignedBars(parent,title,rows,formatter=fmt){
 const board=make('section',null,parent,'fs-visual-board fs-signed-board');make('h3',title,board);
 const known=rows.filter(r=>Number.isFinite(r[1])),max=Math.max(1,...known.map(r=>Math.abs(r[1])));
 for(const [label,value,colour] of rows){const line=make('div',null,board,'fs-visual-line');make('span',label,line);make('strong',Number.isFinite(value)?(value>0?'+':'')+formatter(value):'Unknown',line);const track=make('div',null,line,'fs-signed-track');track.dataset.known=String(Number.isFinite(value));track.setAttribute('aria-hidden','true');if(Number.isFinite(value)){const fill=make('span',null,track);fill.style.background=colour;fill.style.width=(Math.abs(value)/max*50)+'%';fill.style.left=value<0?(50-Math.abs(value)/max*50)+'%':'50%';}}
 return board;
}
function fsVisualDetails(parent,label){const d=make('details',null,parent,'sx-card fs-visual-section');make('summary',label,d);return d;}
// Group secondary controls without recreating inputs, handlers, or selected values.
function fsCompactDetails(parent,label,nodes,before=null){
 const d=fsVisualDetails(parent,label);d.classList.add('fs-compact-details');
 if(before)parent.insertBefore(d,before);
 for(const node of nodes)d.append(node);
 return d;
}
// Shared player row; native details keep all supporting evidence accessible.
function fsPlayerSummary(parent,name,status,value,secondary,tone='neutral'){
 const head=make('summary',null,parent,'fs-war-roster-summary fs-player-summary');head.dataset.tone=tone;
 // Shared scan styling; explicit roster colours still take priority.
 const who=make('span',null,head,'fs-war-roster-identity');make('strong',name,who);
 if(status)make('small',status,who,'sx-caption fs-player-status');
 const metric=make('span',null,head,'fs-war-roster-stat');make('strong',value,metric);
 if(secondary)make('small',secondary,metric,'sx-caption');
 return head;
}
// Keep existing public component shapes while sharing metric markup and accessibility.
function fsMetricCard(parent,label,value,{classes='sx-card fs-feature-tile',color=null,note=null,action=null,labelClass='sx-caption',valueClass='sx-number',labelTag='div',accentVar='--fs-tile-accent'}={}){
 const card=action?button(null,parent,action,classes):make('div',null,parent,classes);
 card.classList.add('fs-metric-card');
 if(color)card.style.setProperty(accentVar,color);
 make(labelTag,label,card,labelClass);
 const number=make('strong',value,card,valueClass);if(color)number.style.color=color;
 const caption=note===null?null:make('div',note,card,'sx-caption');
 return {card,value:number,note:caption};
}
function featureCard(parent,label,value){return fsMetricCard(parent,label,value).card}
// Explicit presentation components: no truncation, inferred metrics or automatic rewriting of player text.
function fsReadableNotes(parent,title,items){
 const section=make('section',null,parent,'fs-readable-notes');
 if(title)make('h4',title,section);
 const list=make('ul',null,section,'fs-readable-list');
 for(const item of items)make('li',String(item),list);
 return section;
}
function fsReadableMetrics(parent,items){
 const grid=make('dl',null,parent,'fs-readable-metrics');
 for(const [label,value,tone] of items){const cell=make('div',null,grid);make('dt',label,cell);make('dd',value,cell,tone||'');}
 return grid;
}
function fsFocusRow(parent,label,count,advice,priority=false){
 const item=make('section',null,parent,'fs-readable-focus');if(priority)item.dataset.priority='true';
 const row=make('div',null,item,'fs-readable-focus-head');make('strong',label,row);make('span',count,row,'sx-warn');make('p',advice,item);return item;
}
function fsToolbar(parent,title,refresh=null,{topLevel=false}={}){
 const bar=make('div',null,parent,'sx-row fs-workspace-toolbar'+(topLevel?' fs-section-heading':''));
 const heading=make(topLevel?'strong':'h3',title,bar);if(topLevel){heading.setAttribute('role','heading');heading.setAttribute('aria-level','2');}
 const actions=make('div',null,bar,'fs-heading-actions fs-toolbar-actions');
 let control=null;
 if(refresh){control=button('Refresh',actions,refresh);fsControlIcon(control,'refresh');}
 return {bar,heading,actions,refresh:control};
}
function fsSelectTab(nav,key){
 for(const b of nav.querySelectorAll('button[data-tab]')){const active=b.dataset.tab===key;b.setAttribute('aria-pressed',String(active));if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}
}
function fsSubnav(parent,label,classes='sx-tabs'){
 const row=make('nav',null,parent,classes+' fs-workspace-subnav');row.setAttribute('aria-label',label);return row;
}
function fsSetWorkspaceState(host,state){host.dataset.workspaceState=state;host.setAttribute('aria-busy',String(state==='loading'));}
/* UI preferences only. No response payloads, credentials or DOM nodes in this store. */
const fsViewStates=new Map();let fsViewStateOwner=null;
function fsClearViewStates(){fsViewStates.clear();fsViewStateOwner=null;}
function fsViewOwner(){return accessSignature(verified)+'|'+connectionEpoch+'|'+String(verified?.war?.warId??'');}
function fsViewState(key,initial){
 const owner=fsViewOwner();
 if(fsViewStateOwner!==owner){fsClearViewStates();fsViewStateOwner=owner;}
 if(!fsViewStates.has(key)){if(fsViewStates.size>=24)fsViewStates.delete(fsViewStates.keys().next().value);fsViewStates.set(key,initial());}
 return fsViewStates.get(key);
}
function fsRestoreSelect(select,value){if([...select.options].some(o=>o.value===value))select.value=value;}
function fsBindSelects(state,controls){for(const [key,el] of Object.entries(controls)){fsRestoreSelect(el,state[key]);el.addEventListener('change',()=>{state[key]=el.value;});}}
function fsDebouncedSearch(input,draw,fresh,delay=120){
 let timer=null;input.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(()=>{timer=null;if(input.isConnected&&fresh())draw();},delay);});
}
function fsCaptureRows(host,expanded){for(const el of host.querySelectorAll('details[data-player]')){const id=Number(el.dataset.player);if(el.open)expanded.add(id);else expanded.delete(id);}}
function fsRememberRow(card,id,expanded){card.dataset.player=String(id);card.open=expanded.has(id);card.addEventListener('toggle',()=>{if(!card.isConnected)return;if(card.open)expanded.add(id);else expanded.delete(id);});}
function fsMoreRows(host,total,limit,action){if(total<=limit)return;const row=make('div',null,host,'fs-more-rows');make('span','Showing '+Math.min(limit,total)+' of '+total,row,'sx-caption');button('Show '+Math.min(25,total-limit)+' more',row,action);}
function fsLazyDetails(card,fresh,render){
 let built=false;const build=()=>{if(built||!card.open||!card.isConnected||!fresh())return;built=true;render();};
 card.addEventListener('toggle',build);if(card.open)queueMicrotask(build);
}
function fsWorkspaceError(parent,message,retry,label){
 const card=make('section',null,parent,'fs-empty fs-workspace-error');const heading=make('div',null,card,'fs-empty-heading');fsControlIcon(heading,'empty');make('strong','Section unavailable',heading);
 make('p',message,card,'sx-caption');
 if(retry){const b=button('Retry this section',card,retry,'sx-primary');b.setAttribute('aria-label','Retry '+label);fsControlIcon(b,'refresh');}
 return card;
}
function statEvidence(stats,now=Date.now()){
 if(!Number.isFinite(stats?.total)||!Number.isFinite(stats.at)||stats.at<=0||stats.at>now)return {key:'unknown',label:'No verified reading',age:null};
 const age=Math.floor((now-stats.at)/60000);
 return {key:age<=45?'fresh':age<=1440?'delayed':'stale',label:age<60?age+'m ago':age<1440?Math.floor(age/60)+'h ago':Math.floor(age/1440)+'d ago',age};
}
function observedStatChanges(data){
 const rows=(Array.isArray(data?.history)?data.history:[]).flatMap(d=>[d.first,d.last]).filter(r=>Number.isFinite(r?.at));
 const first=rows.find(r=>r.at===data.firstAt),last=rows.find(r=>r.at===data.lastAt);
 if(!first||!last||last.at<=first.at)return null;
 return Object.fromEntries(['strength','defense','speed','dexterity'].map(k=>[k,Number.isFinite(first[k])&&Number.isFinite(last[k])?last[k]-first[k]:null]));
}
function trainingPattern(days,today,range){
 const samples=new Map(days.filter(d=>d.recorded&&Number.isInteger(d.day)&&d.day%86400===0&&d.day<=today&&d.day>today-range*86400&&(Number.isFinite(d.gym)||Number.isFinite(d.trains))).map(d=>[d.day,d.gym>0||d.trains>0]));
 const trained=[...samples].filter(([,positive])=>positive).map(([day])=>day);
 let cursor=samples.get(today)?today:today-86400,streak=0;
 while(samples.get(cursor)){streak++;cursor-=86400}
 return {observed:samples.size,trained:trained.length,streak,last:trained.length?Math.max(...trained):null};
}
function trainingCoverage(days,today,range){
 const D=86400,samples=new Map();
 for(const d of days){
  if(!d?.recorded||!Number.isSafeInteger(d.day)||d.day%D!==0||d.day>=today||d.day<today-(range-1)*D)continue;
  const gym=Number.isFinite(d.gym)&&d.gym>=0?d.gym:null,trains=Number.isFinite(d.trains)&&d.trains>=0?d.trains:null;
  const state=gym>0||trains>0?'trained':gym===0&&trains===0?'zero':'unknown';
  if(!samples.has(d.day)||samples.get(d.day)!=='trained')samples.set(d.day,state);
 }
 let zeroRun=0,unknown=0,zero=0;
 for(let day=today-D;day>=today-(range-1)*D;day-=D){
  const state=samples.get(day)||'unknown';
  if(state==='unknown')unknown++;
  if(state==='zero')zero++;
 }
 for(let day=today-D;samples.get(day)==='zero';day-=D)zeroRun++;
 return {zeroRun,unknown,zero,completed:Math.max(0,range-1)};
}
function renderBriefingComparison(output,brief,week){
 const metrics=[['gym','Gym E'],['trains','Trains'],['attacks','Hits'],['hitE','Attack E'],['mugs','Mugs'],['drugCount','Drugs'],['refills','Refills'],['points','Points']];
 const box=make('div',null,output,'sx-card');box.style.cssText='padding:8px;margin:8px 0';
 const table=make('table',null,box);table.style.cssText='width:100%;border-collapse:collapse;table-layout:fixed;font-size:12px;font-variant-numeric:tabular-nums';
 const head=make('thead',null,table),tr=make('tr',null,head);
 for(const [label,width] of [['Metric','32%'],['Daily','34%'],['Weekly','34%']]){const th=make('th',label,tr);th.scope='col';th.style.cssText='width:'+width+';text-align:left;padding:5px;color:#94a3b8'}
 const body=make('tbody',null,table);
 for(const [key,label] of metrics){
  const row=make('tr',null,body),th=make('th',label,row);th.scope='row';th.style.cssText='text-align:left;padding:6px 4px;border-top:1px solid #26374e';
  const daily=brief?.totals?.[key],weekly=week?.totals?.[key];
  for(const [v,coverage] of [[daily?.value,Number.isFinite(daily?.known)&&Number.isFinite(brief?.players)?daily.known+'/'+brief.players+' players':'No coverage'],[weekly?.value,Number.isFinite(weekly?.days)?weekly.days+'/7 days':'No coverage']]){
   const cell=make('td',null,row);cell.style.cssText='padding:6px 4px;border-top:1px solid #26374e;overflow-wrap:anywhere';
   make('strong',fmt(v),cell,Number.isFinite(v)?'sx-accent':'sx-caption');
   make('div',coverage,cell,'sx-caption');
  }
 }
 return box;
}
function gymHealthLabel(health,now=Date.now()){
 if(!health||!Number.isFinite(health.at))return {key:'missing',label:'No log sync yet'};
 const labels={captured:'Logs captured',history_pending:'Historical pages pending',pagination_blocked:'Historical pagination blocked',partial:'Partial log data',key_restricted:'API key restricted',selection_denied:'Log selection denied',rate_limited:'API rate limited',timeout:'Sync timed out',request_failed:'Sync failed',invalid_response:'Invalid log response'};
 const stale=now-health.at>86400000||health.at>now;
 const key=stale?'stale':health.status==='captured'?'captured':health.status==='history_pending'||health.status==='partial'?'partial':'attention';
 return {key,label:(labels[health.status]||'Sync status unknown')+(stale?' \u00b7 Stale':'')};
}
function renderDevelopment(parent,report){
 if(!report||!Array.isArray(report.members))return;
 make('h3','Daily development review',parent);
 make('p',tctDate(report.day)+' TCT \u00b7 '+phaseName(report.phase)+' \u00b7 verified objectives only',parent,'sx-caption');
 const members=report.members,flagged=members.filter(m=>m.actions?.length),scored=members.filter(m=>Number.isFinite(m.score)),grid=make('div',null,parent,'sx-grid');
 const readiness=make('div',null,parent,'fs-visual-ring-grid');parent.insertBefore(readiness,grid);
 warVisualMeasure(readiness,'Members needing review',flagged.length,members.length,fmt(flagged.length)+' / '+members.length,'#fbbf24');
 warVisualMeasure(readiness,'Fully scored',scored.length,members.length,scored.length+' / '+members.length,'#38bdf8');
 const overview=report.summary;
 if(overview){
  warVisualMeasure(readiness,'Average eligible score',overview.score,100,Number.isFinite(overview.score)?overview.score+'/100':'Unscored','#4ade80');
  featureCard(grid,'Captured gym gains',Number.isFinite(overview.gymGains)?'+'+fmt(overview.gymGains):'Unknown');
  featureCard(grid,'Members with gym logs',fmt(overview.gymMembers)+' / '+fmt(overview.members));
  featureCard(grid,'Comparable members',fmt(overview.comparable));
  featureCard(grid,'Matched actual',Number.isFinite(overview.actual)?'+'+fmt(overview.actual):'Unknown');
  featureCard(grid,'Historical expected',Number.isFinite(overview.expected)?'+'+fmt(overview.expected):'Unknown');
 }
 if(!flagged.length)make('p','No evidence-backed review flags. Missing data does not establish compliance.',parent,'sx-caption');
 for(const m of [...flagged].sort((a,b)=>Number(b.actions.some(x=>x.priority==='high'))-Number(a.actions.some(x=>x.priority==='high'))||a.name.localeCompare(b.name))){
  const card=make('div',null,parent,'sx-card');card.style.margin='6px 0';
  link(m.name,'profiles.php?XID='+m.id,card);
  make('p','Development index: '+(Number.isFinite(m.score)?m.score+'/100':'Unscored')+' \u00b7 '+fmt(m.coverage)+'% objective evidence',card,'sx-caption');
  for(const a of m.actions)make('p',a.text+(Number.isFinite(a.actual)&&Number.isFinite(a.target)?' ('+fmt(a.actual)+' / '+fmt(a.target)+')':''),card,a.priority==='high'?'sx-warn':'sx-caption');
 }
 const detail=make('details',null,parent,'sx-card');make('summary','All development scores',detail);
 for(const m of [...members].sort((a,b)=>(b.score??-1)-(a.score??-1)||a.name.localeCompare(b.name))){
  const row=make('div',null,detail,'sx-row');link(m.name,'profiles.php?XID='+m.id,row);
  make('span',m.absent?(showAbsenceApprovals?'Absence':'Unscored'):Number.isFinite(m.score)?m.score+'/100':'Unscored',row,'sx-caption');
  make('span',fmt(m.coverage)+'% evidence',row,'sx-caption');
  if(m.gym&&Number.isFinite(m.gym.total))make('div','Gym logs: +'+fmt(m.gym.total)+' \u00b7 '+fmt(m.gym.sessions)+' entries',detail,'sx-caption');
 }
 make('p','Only eligible, verified days are assessed. Efficiency flags are reviews, not proof of wasted energy.',parent,'sx-caption');
}
// Read only the current player's log using their existing Torn API key. Raw logs are never stored or shared.
function normalizeItemLogRows(body){
 const logs=body?.log;
 if(Array.isArray(logs))return logs;
 if(logs&&typeof logs==='object')return Object.entries(logs).map(([id,row])=>({...row,id:row.id??id}));
 throw Error('Unexpected activity log response');
}
const STATS=['strength','defense','speed','dexterity'];

const numeric=v=>typeof v==='number'&&Number.isFinite(v)?v:typeof v==='string'&&/^\d+(?:,\d{3})*(?:\.\d+)?$/.test(v)?Number(v.replace(/,/g,'')):null;
const nonnegative=v=>{const n=numeric(v);return n!==null&&n>=0?n:null};
function parseGymLog(row,from,to){
 if(typeof row?.id!=='string'||!row.id.length||row.id.length>128||!Number.isSafeInteger(row.timestamp)||row.timestamp<from||row.timestamp>to)return null;
 if(String(row.details?.category||'').toLowerCase()!=='gym')return null;
 const d=row.data||{},v=d.result&&typeof d.result==='object'?{...d,...d.result}:d;
 const matched=STATS.filter(k=>(numeric(v[k+'_increased'])??0)>0);
 if(matched.length>1)return null;
 const stat=matched[0]||STATS.find(k=>k===String(v.stat||v.stat_name||v.attribute||v.stat_type||'').toLowerCase().replace('defence','defense'));
 const gain=numeric(matched.length===1?v[stat+'_increased']:(v.stat_gain??v.gain??v.gained??v.stats_gained??v.increased_by));
 if(!stat||gain===null||gain<=0||!Number.isFinite(gain))return null;
 return {id:row.id,at:row.timestamp*1000,stat,gain,energy:nonnegative(v.energy_used),trains:nonnegative(v.trains)};
}

function parseActivityEvent(row,from,to){
 if(typeof row?.id!=='string'||!row.id||row.id.length>128||!Number.isSafeInteger(row.timestamp)||row.timestamp<from||row.timestamp>to)return null;
 const base={id:row.id,at:row.timestamp*1000},d=row.data||{},title=String(row.details?.title||row.title||'').trim().toLowerCase(),type=Number(row.details?.id??row.log);
 const integer=v=>v!==null&&v!==undefined&&Number.isSafeInteger(Number(v))&&Number(v)>=0&&Number(v)<=1000000?Number(v):null;
 const g=parseGymLog(row,from,to);if(g)return {...base,kind:'gym',stat:g.stat,gain:g.gain,energy:g.energy,trains:g.trains};
 if(/^item use(?:\s|$)/.test(title)||type===2290){
  const raw=d.item??d.item_id??d.itemId,n=Number(typeof raw==='object'?raw?.id:raw),item=Number.isSafeInteger(n)&&n>0?n:null;
  let label=type===2290||item===206?'Xanax':title.replace(/^item use\s*/,'').replace(/\s+overdose$/,'').trim();
  if(/^(prime|dirty bomb prime)$/.test(label))return null;
  if(!/^[a-z0-9][a-z0-9 -]{0,59}$/i.test(label))label=item?'Item #'+item:'';
  if(!label)return null;
  const count=integer(d.quantity??d.qty??(typeof raw==='object'?raw?.quantity:undefined)??1);if(!count)return null;
  const source=d.faction===0||d.faction==='0'?'personal':Number.isSafeInteger(Number(d.faction))&&Number(d.faction)>0?'faction':'unknown';
  return {...base,kind:'item',item,label,count,source};
 }
 if(/^attack (?:leave|mug|hospitalize|hospitalise|win|lost|lose|stalemate|assist)(?:$| )/.test(title)){
  const outcome=title.split(' ')[1];return {...base,kind:'attack',win:['leave','mug','hospitalize','hospitalise','win'].includes(outcome),mug:outcome==='mug',energy:integer(d.energy_used??d.energy)};
 }
 if(/^(?:points? (?:use|refill) |refill )(?:energy|nerve)(?:$| )/.test(title)||/^(?:energy|nerve) refill(?:$| )/.test(title))return {...base,kind:'refill',refill:title.includes('nerve')?'nerve':'energy',points:integer(d.points_used??d.points??d.cost)};
 if(/^points? use(?:$| )/.test(title)){const points=integer(d.points_used??d.points??d.cost);return points===null?null:{...base,kind:'points',points}}
 if(/^(?:travel (?:initiate|depart|departure|start)|travel abroad)(?:$| )/.test(title))return {...base,kind:'flight'};
 return null;
}
function summarizeActivityEvents(events,from,to){
 const totals=Object.fromEntries(['gymEnergy','gymTrains','gymGain','attacks','wins','mugs','attackEnergy','points','xanax','energyRefill','nerveRefill','flights','items','personal','faction','unknown'].map(k=>[k,null]));
 const seen=new Set(),items=new Map(),daily=new Map(),timeline=[];
 const inc=(o,k,n)=>{if(Number.isFinite(n)&&n>=0)o[k]=(o[k]??0)+n};
 for(const e of events){
  if(!e||typeof e.id!=='string'||seen.has(e.id)||!Number.isFinite(e.at)||e.at<from||e.at>to)continue;
  seen.add(e.id);const day=Math.floor(e.at/86400000)*86400000,d=daily.get(day)||{day,gymGain:null,gymEnergy:null,attacks:null,items:null};daily.set(day,d);
  if(e.kind==='gym'){inc(totals,'gymGain',e.gain);inc(totals,'gymEnergy',e.energy);inc(totals,'gymTrains',e.trains);inc(d,'gymGain',e.gain);inc(d,'gymEnergy',e.energy)}
  else if(e.kind==='item'){inc(totals,'items',e.count);inc(d,'items',e.count);const source=['personal','faction','unknown'].includes(e.source)?e.source:'unknown';inc(totals,source,e.count);const xan=e.item===206||String(e.label).toLowerCase()==='xanax';if(xan)inc(totals,'xanax',e.count);const key=xan?'xanax':e.item?'id:'+e.item:'name:'+e.label;const i=items.get(key)||{label:xan?'Xanax':e.label,item:e.item,personal:0,faction:0,unknown:0,count:0};i[source]+=e.count;i.count+=e.count;items.set(key,i)}
  else if(e.kind==='attack'){inc(totals,'attacks',1);inc(totals,'wins',e.win?1:0);inc(totals,'mugs',e.mug?1:0);inc(totals,'attackEnergy',e.energy);inc(d,'attacks',1)}
  else if(e.kind==='refill'){inc(totals,e.refill==='nerve'?'nerveRefill':'energyRefill',1);inc(totals,'points',e.points)}
  else if(e.kind==='points')inc(totals,'points',e.points);
  else if(e.kind==='flight')inc(totals,'flights',1);
  timeline.push(e);
 }
 return {totals,items:[...items.values()].sort((a,b)=>b.count-a.count),daily:[...daily.values()].sort((a,b)=>b.day-a.day),timeline:timeline.sort((a,b)=>b.at-a.at).slice(0,100)};
}
function contributionProgress(phase,fields,totals,targets={},absent=false){
 if(absent||phase==='unknown')return {score:null,reason:'Not assessed'};
 if(['training','peace'].includes(phase)){
  const active=(fields||[]).filter(f=>f.target>0),known=active.filter(f=>Number.isFinite(f.actual));
  if(!active.length||!known.length)return {score:null,reason:'Awaiting evidence'};
  return {score:Math.round(100*active.reduce((n,f)=>n+(Number.isFinite(f.actual)?Math.min(1,f.actual/f.target):0),0)/active.length),reason:'Captured progress only; missing evidence is not a failure'};
 }
 if(phase==='war'&&Number.isFinite(targets.hits)&&targets.hits>0&&Number.isFinite(totals?.rankedWins))return {score:Math.min(100,Math.round(100*totals.rankedWins/targets.hits)),reason:'Captured ranked-war wins against configured hit target'};
 return {score:null,reason:'Follow leadership instructions'};
}


function summarizeOwnItemLogs(rows,from,to){
 const seen=new Set(),items=new Map();let skipped=0;
 for(const row of rows){
  if(typeof row?.id!=='string'||!row.id||seen.has(row.id)||!Number.isSafeInteger(row.timestamp)||row.timestamp<from||row.timestamp>to)continue;
  seen.add(row.id);
  const title=String(row.details?.title||row.title||'').trim(),type=Number(row.details?.id??row.log);
  if(!/^item use(?:\s|$)/i.test(title)&&type!==2290)continue;
  const d=row.data||{},raw=d.item??d.item_id??d.itemId,id=Number(typeof raw==='object'?raw?.id:raw);
  const hasId=Number.isSafeInteger(id)&&id>0;
  let label=type===2290?'Xanax':title.replace(/^item use\s*/i,'').replace(/\s+overdose$/i,'').trim();
  if(!label&&!hasId){skipped++;continue}
  if(/^(prime|dirty bomb prime)$/i.test(label)){skipped++;continue}
  const rawQty=d.quantity??d.qty??(typeof raw==='object'?raw?.quantity:undefined)??1,quantity=Number(rawQty);
  if(!Number.isSafeInteger(quantity)||quantity<=0){skipped++;continue}
  if(/^xanax$/i.test(label))label='Xanax';
  else if(label)label=label.charAt(0).toUpperCase()+label.slice(1);
  const itemKey=hasId?'id:'+id:'name:'+label.toLowerCase();
  const item=items.get(itemKey)||{id:hasId?id:null,label:label||'Item #'+id,quantity:0,events:0,personal:0,faction:0,unknown:0};
  const f=d.faction,source=(f===0||f==='0')?'personal':(Number.isSafeInteger(Number(f))&&Number(f)>0?'faction':'unknown');
  item.quantity+=quantity;item.events++;item[source]+=quantity;items.set(itemKey,item);
 }
 // Merge named Xanax entries lacking an item ID with their unambiguous named counterpart.
 for(const [key,item] of [...items])if(item.id===null){
  const matches=[...items.values()].filter(x=>x.id!==null&&x.label.toLowerCase()===item.label.toLowerCase());
  if(matches.length===1){const target=matches[0];for(const k of ['quantity','events','personal','faction','unknown'])target[k]+=item[k];items.delete(key)}
 }
 return {items:[...items.values()].sort((a,b)=>b.quantity-a.quantity||a.label.localeCompare(b.label)),skipped,gym:summarizeOwnGym(rows,from,to),activity:summarizeActivityEvents(rows.map(r=>parseActivityEvent(r,from,to)).filter(Boolean),from*1000,to*1000)};
}
function summarizeOwnGym(rows,from,to){
 const seen=new Set(),totals={gain:null,energy:null,trains:null},stats=['strength','defense','speed','dexterity'];
 const numeric=v=>typeof v==='number'&&Number.isFinite(v)?v:typeof v==='string'&&/^\d+(?:,\d{3})*(?:\.\d+)?$/.test(v)?Number(v.replace(/,/g,'')):null;
 for(const row of rows){
  if(typeof row?.id!=='string'||seen.has(row.id)||!Number.isSafeInteger(row.timestamp)||row.timestamp<from||row.timestamp>to||String(row.details?.category||'').toLowerCase()!=='gym')continue;
  const d=row.data||{},v=d.result&&typeof d.result==='object'?{...d,...d.result}:d;
  const matched=stats.filter(k=>(numeric(v[k+'_increased'])??0)>0);
  if(matched.length>1)continue;
  const stat=matched[0]||stats.find(k=>k===String(v.stat||v.stat_name||v.attribute||v.stat_type||'').toLowerCase().replace('defence','defense'));
  const gain=numeric(matched.length===1?v[stat+'_increased']:(v.stat_gain??v.gain??v.gained??v.stats_gained??v.increased_by));
  if(!stat||!Number.isFinite(gain)||gain<=0)continue;
  seen.add(row.id);
  for(const [k,n] of [['gain',gain],['energy',numeric(v.energy_used)],['trains',numeric(v.trains)]])if(Number.isFinite(n)&&n>=0)totals[k]=(totals[k]??0)+n;
 }
 return totals;
}
const ownItemCache=new Map(),ownItemPending=new Map();
async function readOwnItemUsage(days,player,yesterday=false,force=false){
 const now=Math.floor(Date.now()/1000),midnight=Math.floor(now/86400)*86400,from=yesterday?midnight-86400:midnight-(days-1)*86400,to=yesterday?midnight-1:now;
 const key=player+':'+from+':'+yesterday,prior=ownItemCache.get(key);
 if(!force&&prior&&Date.now()-prior.at<120000)return prior;
 if(ownItemPending.has(key))return ownItemPending.get(key);
 const epoch=connectionEpoch;
 const task=(async()=>{
  const rows=[],cursors=new Set();let cursor='&to='+to,partial=true,pages=0;
  const base='log?limit=100&from='+from;
  for(let i=0;i<(days===1?6:8);i++){
   if(epoch!==connectionEpoch||identity?.id!==player)throw Error('Account changed');
   let body;try{body=await tornRead(base+cursor)}catch(e){if(!pages)throw e;break}
   const list=normalizeItemLogRows(body);pages++;rows.push(...list);
   const links=body._metadata?.links||{},prev=links.prev;
   if(!prev){partial=!Object.hasOwn(links,'prev')&&list.length>=100;break}
   let next=null;try{const u=new URL(prev,'https://api.torn.com');if(u.origin==='https://api.torn.com'&&u.pathname==='/v2/user/log'){
    const nano=u.searchParams.get('nanostamp'),end=u.searchParams.get('to');
    if(nano&&/^\d{1,30}$/.test(nano))next='&to='+to+'&nanostamp='+nano;
    else if(end&&/^\d{1,12}$/.test(end)&&Number(end)>=from&&Number(end)<=to)next='&to='+end;
   }}catch{}
   if(!next||cursors.has(next))break;cursors.add(next);cursor=next;
  }
  const result={...summarizeOwnItemLogs(rows,from,to),at:Date.now(),partial,pages,scanned:rows.length};
  if(epoch===connectionEpoch&&identity?.id===player){ownItemCache.set(key,result);while(ownItemCache.size>16)ownItemCache.delete(ownItemCache.keys().next().value);}
  return result;
 })();
 ownItemPending.set(key,task);
 try{return await task}finally{if(ownItemPending.get(key)===task)ownItemPending.delete(key)}
}
function renderOwnItemUsage(parent,days,fresh,yesterday=false,onData=null){
 const card=make('div',null,parent,'sx-card fs-item-list');card.style.margin='8px 0';
 const head=make('div',null,card,'sx-row');make('strong','Items used',head);const load=button('\u21bb',head,()=>void run(true));load.setAttribute('aria-label','Refresh item usage');
 const subtitle=make('div',yesterday?'Yesterday \u00b7 TCT':days===1?'Today \u00b7 TCT':days+' days \u00b7 TCT',card,'sx-caption');
 const output=make('div',null,card);let busy=false,lastRead=0;
 async function run(force=false){
  if(busy||!fresh())return;busy=true;lastRead=Date.now();load.disabled=true;output.replaceChildren();loadingState(output,'Reading item-use logs');
  try{
   const data=await readOwnItemUsage(days,identity.id,yesterday,force);if(!fresh()||!card.isConnected)return;
   output.replaceChildren();const total=data.items.reduce((sum,item)=>sum+item.quantity,0);
   make('div',data.items.length?fmt(total):data.partial?'\u2014':'0',output,'fs-item-total');
   if(!data.items.length)make('p',data.partial?'No matching entries in scanned pages; older logs may be missing.':'No matching item-use entries found.',output,'sx-caption');
   for(const item of data.items){
    const row=make('div',null,output,'sx-row'),left=make('div',null,row);make('strong',item.label,left);
    const breakdown=[item.personal?'Own '+fmt(item.personal):'',item.faction?'Faction '+fmt(item.faction):'',item.unknown?'Source unknown '+fmt(item.unknown):''].filter(Boolean);
    make('div',breakdown.join(' \u00b7 '),left,'sx-caption');make('strong',fmt(item.quantity),row,'sx-accent');
   }
   make('div',(data.partial?'Partial coverage \u00b7 ':'')+fmt(data.scanned)+' log entries scanned'+(data.skipped?' \u00b7 '+data.skipped+' unsupported entries':''),output,data.partial?'sx-warn':'sx-caption');
   make('div','Own/faction source shown only when recorded by Torn. Server sharing follows your settings.',output,'sx-caption');
   if(onData)onData(data);if(memberActivityView?.live())memberActivityView.update(data);
  }catch(e){if(fresh()&&card.isConnected){output.replaceChildren();make('p','Item logs unavailable \u2014 check Torn API key log permissions or retry.',output,'sx-warn')}}
  finally{busy=false;load.disabled=false}
 }
 memberLogView={live:()=>fresh()&&card.isConnected,tick:()=>{if(memberPref('autoRefresh')&&!document.hidden&&!busy&&Date.now()-lastRead>=120000)void run(true)},refresh:()=>{if(memberPref('autoRefresh')&&!busy&&Date.now()-lastRead>=30000)void run(true)}};
 void run();
}
function renderLoggedGains(parent,data,details=true){
 const card=make('div',null,parent,'sx-card');card.style.margin='8px 0';
 make('div','ACTUAL GYM LOG GAINS',card,'sx-caption');
 make('strong',Number.isFinite(data?.total)?'+'+fmt(data.total):'No captured gains',card,'sx-number');
 if(!Number.isFinite(data?.total)){
  make('p',data?.health?'No usable gym entries in this period. This is not proof of zero training.':'Gym log sharing not yet synced, or no eligible entries.',card,'sx-caption');
  if(data?.health)make('p','Last sync: '+stamp(data.health.at)+' \u00b7 '+gymHealthLabel(data.health).label,card,'sx-caption');
  return card;
 }
 make('p',fmt(data.sessions)+' unique Torn gym logs \u00b7 captured gains only',card,'sx-caption');
 const grid=make('div',null,card,'sx-grid');
 for(const [key,label] of [['strength','STR'],['defense','DEF'],['speed','SPD'],['dexterity','DEX']]){
  const value=data.gains?.[key],tile=featureCard(grid,label,Number.isFinite(value)?'+'+fmt(value):'Unknown');
  if(value>0)tile.lastChild.classList.add('sx-good');
 }
 if(Number.isFinite(data.energy))make('p','Gym energy: '+fmt(data.energy)+' \u00b7 '+fmt(data.energyKnown)+'/'+fmt(data.sessions)+' logs',card,'sx-caption');
 if(Number.isFinite(data.trains))make('p','Trains: '+fmt(data.trains)+' \u00b7 '+fmt(data.trainsKnown)+'/'+fmt(data.sessions)+' logs',card,'sx-caption');
 if(data.health)make('p','Last sync: '+stamp(data.health.at)+' \u00b7 '+gymHealthLabel(data.health).label,card,'sx-caption');
 const eff=data.efficiency;
 if(eff){
  const e=make('div',null,card,'sx-card');e.style.marginTop='8px';make('strong','Training efficiency',e);
  const g=make('div',null,e,'sx-grid');
  featureCard(g,'Matched actual',Number.isFinite(eff.actual)?'+'+fmt(eff.actual):'Unknown');
  featureCard(g,'Historical expected',Number.isFinite(eff.expected)?'+'+fmt(eff.expected):'Unknown');
  featureCard(g,'Personal benchmark',Number.isFinite(eff.ratio)?Math.round(eff.ratio*100)+'%':'Insufficient evidence');
  featureCard(g,'Comparable logs',fmt(eff.matched)+' / '+fmt(eff.logs));
  make('p','Compared with your own preceding 28-day, same-stat gains per energy. Gym, happiness, perks and stat growth may change the result; not proof of wasted energy.',e,'sx-caption');
 }
 if(details&&Array.isArray(data.days)&&data.days.length){
  fsDailyLine(card,'Daily captured gym gains',data.days.map(d=>({day:d.day,value:d.total})),fmt,'#4ade80');
  const history=make('details',null,card);make('summary','Daily logged gains ('+data.days.length+' days)',history);
  for(const d of data.days){
   const row=make('div',null,history,'sx-row'),left=make('div',null,row);
   make('strong',tctDate(d.day),left);make('div',fmt(d.sessions)+' logs',left,'sx-caption');
   make('strong','+'+fmt(d.total),row,'sx-good');
  }
 }
 make('p','Gym-only gains; other stat changes and missing log pages are not included.',card,'sx-caption');
 return card;
}
function renderGrowth(parent,data){
 const changes=observedStatChanges(data);
 if(changes){
  const grid=make('div',null,parent,'sx-grid');
  for(const [k,label] of [['strength','Strength'],['defense','Defense'],['speed','Speed'],['dexterity','Dexterity']]){
   const n=changes[k],c=featureCard(grid,label,Number.isFinite(n)?(n>0?'+':'')+fmt(n):'Unknown');
   if(Number.isFinite(n))c.lastChild.classList.add(n>0?'sx-good':n<0?'sx-warn':'sx-caption');
  }
 }
 const history=Array.isArray(data?.history)?data.history:[];
 if(!history.length)return;
 fsDailyLine(parent,'Observed battle-stat total',history.map(d=>({day:d.day,value:d.last?.total})),fmt);
 const detail=make('details',null,parent,'sx-card');detail.style.marginTop='8px';
 make('summary','Daily observed stat history ('+history.length+' days with readings)',detail);
 make('p','TCT days. A single reading is not proof of zero growth.',detail,'sx-caption');
 for(const d of [...history].reverse()){
  if(!Number.isFinite(d.day)||!Number.isFinite(d.last?.total))continue;
  const row=make('div',null,detail,'sx-row'),left=make('div',null,row);
  make('strong',new Date(d.day).toISOString().slice(0,10),left);
  make('div','Total '+fmt(d.last.total),left,'sx-caption');
  const delta=Number.isFinite(d.first?.total)&&Number.isFinite(d.first?.at)&&d.last.at>d.first.at?d.last.total-d.first.total:null;
  make('strong',Number.isFinite(delta)?(delta>0?'+':'')+fmt(delta):'One reading',row,delta>0?'sx-good':'sx-caption');
 }
}
function showStats(parent,stats){
 if(!stats||typeof stats.total!=='number'){make('p','No verified battle-stat snapshot is available.',parent,'sx-caption');return}
 const evidence=statEvidence(stats);
 make('p','Observed '+stamp(stats.at)+' \u00b7 '+evidence.label,parent,evidence.key==='fresh'?'sx-good':'sx-warn');
 const grid=make('div',null,parent,'sx-grid');
 for(const [k,label] of [['total','Total'],['strength','Strength'],['defense','Defense'],['speed','Speed'],['dexterity','Dexterity']])featureCard(grid,label,fmt(stats[k]));
}
const CIRCLE_COMPARE_COLUMNS=[['name','Member'],['total','Total stats'],['strength','STR'],['defense','DEF'],['speed','SPD'],['dexterity','DEX'],['gymGain','Gym gain'],['at','Snapshot'],['sync','Log sync']];
function circleCompareColumns(view){const presets={overview:['name','total','gymGain','at'],attributes:['name','total','strength','defense','speed','dexterity'],evidence:['name','total','at','sync'],all:CIRCLE_COMPARE_COLUMNS.map(([key])=>key)};const keys=Object.hasOwn(presets,view)?presets[view]:presets.overview;return CIRCLE_COMPARE_COLUMNS.filter(([key])=>keys.includes(key));}
function circleRosterMetric(member,key,evidence){
 if(key==='gymGain')return Number.isFinite(member.gymGains?.total)&&member.gymGains.total>=0?member.gymGains.total:null;
 if(evidence?.key==='unknown'||!evidence)return null;
 const value=member.stats?.[key];return Number.isFinite(value)&&value>=0?value:null;
}
function compareCircleRoster(a,b,key,reversed,evidence){
 const name=()=>String(a.name).localeCompare(String(b.name))||a.id-b.id;
 if(key==='name')return (reversed?-1:1)*name();
 const av=circleRosterMetric(a,key,evidence.get(a.id)),bv=circleRosterMetric(b,key,evidence.get(b.id));
 if((av===null)!==(bv===null))return av===null?1:-1;
 return av!==null&&av!==bv?(reversed?av-bv:bv-av):name();
}
function rosterResourceReading(snapshot,now=Date.now()){
 if(!snapshot||!Number.isFinite(snapshot.at)||snapshot.at>now||now-snapshot.at>3600000)return null;
 const bar=k=>{const b=snapshot[k];return Number.isSafeInteger(b?.current)&&b.current>=0&&Number.isSafeInteger(b?.maximum)&&b.maximum>0?{current:b.current,maximum:b.maximum}:null};
 return {at:snapshot.at,energy:bar('energy'),nerve:bar('nerve'),drugReadyAt:Number.isFinite(snapshot.drugReadyAt)&&snapshot.drugReadyAt>=snapshot.at?snapshot.drugReadyAt:null,aged:now-snapshot.at>900000};
}
function rosterLiveCell(member,key,reads,now=Date.now()){
 const r=rosterResourceReading(reads.get(member.id),now),unknown={text:'--',tone:'unknown',value:null,title:'No current shared snapshot'};
 if(key==='status'){const text=member.status&&member.status!=='Okay'?member.status:member.actionStatus;return text?{text,tone:/hospital|jail|travel/i.test(text)?'warn':text==='Online'?'good':'normal',value:null,title:'Last collected roster status'}:unknown}
 if(key==='last'){const at=member.lastAction*1000;if(!Number.isFinite(member.lastAction)||at>now||at<=0)return unknown;const min=Math.floor((now-at)/60000);return {text:min<60?min+'m':min<1440?Math.floor(min/60)+'h':Math.floor(min/1440)+'d',value:at,tone:'normal',title:'Last Torn action: '+new Date(at).toISOString()}}
 if(!r)return unknown;
 const age=Math.floor((now-r.at)/60000),title='Shared snapshot '+age+'m ago; not a live API reading';
 if(key==='resourceAt')return {text:age+'m',value:r.at,tone:r.aged?'warn':'normal',title};
 if(key==='drug'){if(r.drugReadyAt===null)return unknown;const left=Math.max(0,Math.ceil((r.drugReadyAt-now)/60000));return {text:(left?Math.floor(left/60)+'h '+left%60+'m':'Ready~')+(r.aged?'*':''),tone:r.aged?'warn':left?'normal':'good',value:r.drugReadyAt,title:title+'; projected from recorded drug cooldown, may have changed'};}
 const b=r[key];if(!b)return unknown;return {text:b.current+'/'+b.maximum+(r.aged?'*':''),tone:r.aged?'warn':b.current>=b.maximum?'good':'normal',value:b.current,title};
}
const ROSTER_LIVE_COLUMNS=[['energy','Energy'],['drug','Drug CD'],['nerve','Nerve'],['status','Status'],['last','Last action'],['resourceAt','Resource age']];
let rosterActivityView=false;
async function renderRosterActivity(host,members,period,auth,fresh,onReport=null){
 const columns=[['gym','Gym E'],['trains','Trains'],['drugCount','Drugs'],['attacks','Hits'],['mugs','Mugs'],['hitE','Attack E'],['rankedHits','War hits'],['rankedWins','War wins'],['rankedEnergy','War E'],['refills','Refills'],['points','Armory pts'],['meds','Meds'],['cans','Cans'],['boosters','Boosters'],['gain','Gym gain']];
 const metrics=columns.filter(([key])=>key!=='gain');
 const rows=members.map(m=>({id:m.id,name:m.name,gain:m.gymGains?.total??null}));
 const byId=new Map(rows.map(m=>[m.id,m]));
 const days=period==='yesterday'?1:period,today=Math.floor(Date.now()/86400000)*86400;
 const end=period==='yesterday'?today-86400:today;
 const status=make('p','Loading faction activity...',host,'sx-caption');
 let failures=0,partialCombat=0,partialArmory=0,read=0,legacy=false;
 const addSheet=(sheet,day)=>{
  if(sheet.day!==day||!Array.isArray(sheet.players))throw Error('Activity day unavailable');
  if(sheet.hasData===false){failures++;return}
  if(sheet.attacksComplete!==true)partialCombat++;
  if(sheet.armoryComplete!==true)partialArmory++;
  for(const p of sheet.players){
   const row=byId.get(p.id);if(!row)continue;
   for(const [key] of metrics)if(Number.isFinite(p[key])){
    row[key]=(row[key]??0)+p[key];row[key+'Days']=(row[key+'Days']||0)+1;
   }
  }
 };
 const denied=e=>e.status===401||e.status===403;
 for(let offset=0;offset<days;){
  if(!fresh()||!host.isConnected)return;
  const day=end-offset*86400,n=Math.min(7,days-offset);
  if(!legacy){
   try{
    const batch=await v3('roster?activityRange='+day+'&days='+n,'GET',auth);
    if(!fresh()||!host.isConnected)return;
    if(!Array.isArray(batch.sheets)||batch.end!==day||batch.days!==n||batch.sheets.length!==n||batch.sheets.some((x,i)=>x.day!==day-i*86400||!Array.isArray(x.players)))throw Error('Batch endpoint not available');
    for(let i=0;i<n;i++)addSheet(batch.sheets[i],day-i*86400);
    offset+=n;read+=n;
    status.textContent='Reading faction activity '+read+' / '+days+' days';
    continue;
   }catch(e){
    if(denied(e)){if(fresh())status.textContent='Activity access unavailable.';return}
    legacy=true;
   }
  }
  // Compatibility with an older Worker while the backend deployment catches up.
  // Limit concurrent legacy requests to three and discard data after navigation.
  const count=Math.min(3,days-offset);
  const results=await Promise.allSettled(Array.from({length:count},(_,i)=>v3('roster?activityDay='+(day-i*86400),'GET',auth)));
  if(!fresh()||!host.isConnected)return;
  if(results.some(r=>r.status==='rejected'&&denied(r.reason))){status.textContent='Activity access unavailable.';return}
  results.forEach((r,i)=>{try{if(r.status!=='fulfilled')throw Error('Day unavailable');addSheet(r.value,day-i*86400)}catch{failures++}});
  offset+=count;read+=count;
  status.textContent='Reading faction activity '+read+' / '+days+' days';
 }
 if(onReport){status.remove();return onReport({rows,days,end,failures,partialCombat,partialArmory,legacy});}
 status.textContent=new Date((end-(days-1)*86400)*1000).toISOString().slice(0,10)+(days>1?' to '+new Date(end*1000).toISOString().slice(0,10):'')+' TCT'+(failures?' / '+failures+' days unavailable':'')+(legacy?' / compatibility mode':'');
 make('p','Observed totals, not estimates. * indicates missing member-days. Combat feed partial or unverified: '+partialCombat+' days; armory feed partial or unverified: '+partialArmory+' days. Armory points are not all personal points spent.',host,'sx-caption');
 const totals=make('div',null,host,'fs-roster-totals');
 const prefsKey='factionstaxx-activity-columns-'+identity.id;
 const presets={Essential:['gym','trains','gain','attacks','mugs','drugCount'],Training:['gym','trains','gain','drugCount','refills','cans','boosters'],War:['attacks','mugs','hitE','rankedHits','rankedWins','rankedEnergy','meds'],Resources:['drugCount','refills','points','meds','cans','boosters'],All:columns.map(([key])=>key)};
 let chosen=new Set(presets.Essential),saved=null;
 try{saved=JSON.parse(localStorage.getItem(prefsKey));if(Array.isArray(saved?.columns)){const valid=saved.columns.filter(k=>columns.some(([id])=>id===k));if(valid.length)chosen=new Set(valid)}}catch{}
 const controls=make('div',null,host,'sx-tabs fs-activity-presets');controls.setAttribute('role','group');controls.setAttribute('aria-label','Activity column presets');
 const options=make('details',null,host,'sx-card fs-member-detail');make('summary','Customize activity columns',options);
 const checks=new Map();
 for(const [key,label] of columns){const row=make('label',null,options,'sx-row'),check=make('input',null,row);check.type='checkbox';make('span',label,row);checks.set(key,check);check.onchange=()=>{if(check.checked)chosen.add(key);else if(chosen.size>1)chosen.delete(key);save();draw()}}
 const presetButtons=new Map();for(const [name,keys] of Object.entries(presets)){const b=button(name,controls,()=>{if(!fresh())return;chosen=new Set(keys);save();draw()});presetButtons.set(name,b);}
 let reportMode=false;
 const compact=button('Report view',controls,()=>{reportMode=!reportMode;host.classList.toggle('fs-activity-report',reportMode);compact.textContent=reportMode?'Exit report':'Report view';compact.setAttribute('aria-pressed',String(reportMode))});compact.classList.add('fs-report-toggle');
 const shownColumns=()=>columns.filter(([k])=>chosen.has(k));
 const metricTotal=(key)=>{const known=rows.filter(r=>Number.isFinite(r[key]));return {value:known.length?known.reduce((n,r)=>n+r[key],0):null,coverage:key==='gain'?known.length:rows.reduce((n,r)=>n+(r[key+'Days']||0),0),possible:key==='gain'?rows.length:rows.length*days}};
 let lastTotalsColumns='';
 function drawTotals(){
  const signature=shownColumns().map(([key])=>key).join(',');
  if(signature===lastTotalsColumns)return;
  lastTotalsColumns=signature;totals.replaceChildren();
  for(const [key,label] of shownColumns()){
   const t=metricTotal(key),tile=memberTile(totals,label,fmt(t.value),Number.isFinite(t.value)?activityMetricColor(key):'#a6b9cb',t.coverage+'/'+t.possible+(key==='gain'?' members':' member-days'));
   tile.card.dataset.metric=key;if(!Number.isFinite(t.value))tile.card.dataset.unknown='true';
  }
 }
 function save(){if(!fresh())return;for(const [key,check] of checks)check.checked=chosen.has(key);try{localStorage.setItem(prefsKey,JSON.stringify({columns:[...chosen],sort,reverse,mode}))}catch{}}
 const csvCell=value=>{let t=String(value??'');if(/^[=+@\-\t\r]/.test(t)&&!/^\d+$/.test(t))t="'"+t;return '"'+t.replace(/"/g,'""')+'"'};
 button('CSV (shown members)',controls,()=>{
  if(!fresh())return;
  const cols=shownColumns(),out=[['Member','Player ID',...cols.map(([,label])=>label),...cols.map(([,label])=>label+' coverage')]];
  for(const r of filteredRows())out.push([r.name,r.id,...cols.map(([k])=>Number.isFinite(r[k])?r[k]:''),...cols.map(([k])=>k==='gain'?(Number.isFinite(r[k])?'1/1':'0/1'):(r[k+'Days']||0)+'/'+days)]);
  out.push(['Faction total','',...cols.map(([k])=>metricTotal(k).value??''),...cols.map(([k])=>{const t=metricTotal(k);return t.coverage+'/'+t.possible})]);
  const blob=new Blob([out.map(r=>r.map(csvCell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=make('a',null,document.body);
  a.href=url;a.download='factionstaxx-activity-'+new Date(end*1000).toISOString().slice(0,10)+'-'+days+'d.csv';a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 });
 const label=make('label','Find member',host,'sx-field'),search=make('input',null,label);
 search.type='search';search.placeholder='Name or ID';search.autocomplete='off';search.value=circleRosterQueries.activity;
 const filters=make('div',null,host,'sx-tabs'),buttons=[];
 let mode=['Everyone','Trained','Attacked','Data gaps'].includes(saved?.mode)?saved.mode:'Everyone',sort=columns.some(([key])=>key===saved?.sort)?saved.sort:'name',reverse=saved?.reverse===true;
 for(const name of ['Everyone','Trained','Attacked','Data gaps'])buttons.push([name,button(name,filters,()=>{mode=name;save();draw()})]);
 const resetFilters=button('Clear filters',filters,()=>{if(!fresh())return;search.value='';mode='Everyone';sort='name';reverse=false;save();draw()});
 const resultCount=make('p','',host,'sx-caption');resultCount.setAttribute('role','status');
 const wrap=mobileTableWrap(host,'Faction member activity table');
 const table=make('table',null,wrap,'fs-roster-table fs-wide-table');table.style.cssText='width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums';
 const head=make('tr',null,make('thead',null,table)),headers=[];
 for(const [key,title] of [['name','Member'],...columns]){
  const th=make('th',null,head),b=button(title,th,()=>{reverse=sort===key?!reverse:false;sort=key;save();draw()});
  headers.push([key,title,b,th]);
 }
 const body=make('tbody',null,table);
 function filteredRows(){
  const q=search.value.trim().toLowerCase();
  const visible=rows.filter(r=>(String(r.name).toLowerCase().includes(q)||String(r.id).includes(q))&&(mode==='Everyone'||(mode==='Trained'?r.gym>0||r.trains>0:mode==='Attacked'?r.attacks>0:metrics.some(([k])=>(r[k+'Days']||0)<days))));
  visible.sort((a,b)=>{
   if(sort==='name')return (reverse?-1:1)*a.name.localeCompare(b.name);
   if(Number.isFinite(a[sort])!==Number.isFinite(b[sort]))return Number.isFinite(a[sort])?-1:1;
   return (reverse?1:-1)*(a[sort]-b[sort])||a.name.localeCompare(b.name);
  });
  return visible;
 }
 function draw(){
  if(!fresh())return;
  if(sort!=='name'&&!chosen.has(sort)){sort='name';reverse=false}
  circleRosterQueries.activity=search.value;
  const visible=filteredRows(),cols=shownColumns();
  resultCount.textContent=visible.length+' of '+rows.length+' members shown / totals cover the whole faction';
  resetFilters.disabled=!search.value&&mode==='Everyone'&&sort==='name'&&!reverse;
  for(const [key,title,b,th] of headers){th.hidden=key!=='name'&&!chosen.has(key);const asc=key==='name'?!reverse:reverse;b.textContent=title+(sort===key?(asc?' \u2191':' \u2193'):'');th.setAttribute('aria-sort',sort===key?(asc?'ascending':'descending'):'none')}
  drawTotals();
  for(const [name,b] of presetButtons){const keys=presets[name];b.setAttribute('aria-pressed',String(keys.length===chosen.size&&keys.every(key=>chosen.has(key))))}
  for(const [name,b] of buttons)b.setAttribute('aria-pressed',String(name===mode));
  body.replaceChildren();
  const total=make('tr',null,body,'fs-faction-total');make('td','Faction total',total);for(const [k] of cols){const t=metricTotal(k),cell=make('td',fmt(t.value)+(Number.isFinite(t.value)&&t.coverage<t.possible?' *':''),total);if(!Number.isFinite(t.value))cell.dataset.unknown='true';}
  const frag=document.createDocumentFragment();
  for(const r of visible){const tr=make('tr',null,frag),name=make('td',null,tr);link(r.name,'profiles.php?XID='+r.id,name);circleMemberButton(name,r.id,'stats_all',fresh,'Intel');for(const [k] of cols){const td=make('td',fmt(r[k])+(k!=='gain'&&Number.isFinite(r[k])&&(r[k+'Days']||0)<days?' *':''),tr);td.dataset.metric=k;if(!Number.isFinite(r[k]))td.dataset.unknown='true';td.style.cssText='padding:7px 5px;border-bottom:1px solid #294057;white-space:nowrap'}}
  body.append(frag);
  if(!visible.length){const td=make('td','No matching members',make('tr',null,body));td.colSpan=cols.length+1}
 }
 search.oninput=draw;save();draw();
}
const CIRCLE_REPORT_METRICS=[['gym','Gym energy'],['trains','Gym trains'],['gain','Logged stat gains'],['attacks','Attacks'],['mugs','Mugs'],['hitE','Attack energy'],['rankedHits','Ranked hits'],['rankedWins','Ranked wins'],['rankedEnergy','Ranked energy'],['drugCount','Drug uses'],['refills','Refills'],['points','Armory points'],['meds','Meds'],['cans','Cans'],['boosters','Boosters']];
function circleReportTotals(rows,days){
 return CIRCLE_REPORT_METRICS.map(([key,label])=>{
  const known=rows.filter(r=>Number.isFinite(r[key]));
  return {key,label,value:known.length?known.reduce((n,r)=>n+r[key],0):null,coverage:key==='gain'?known.length:known.reduce((n,r)=>n+(Number.isFinite(r[key+'Days'])?r[key+'Days']:0),0),possible:rows.length*(key==='gain'?1:days)};
 });
}
function circleReportItems(data){
 if(data?.version!==1||!Array.isArray(data.members))return null;
 const items=new Map();
 for(const m of data.members)for(const i of m.items||[]){
  if(typeof i.key!=='string'||typeof i.label!=='string'||!['faction','personal','unknown'].every(k=>Number.isFinite(i[k])&&i[k]>=0))continue;
  const item=items.get(i.key)||{key:i.key,label:i.label,faction:0,personal:0,unknown:0};
  for(const k of ['faction','personal','unknown'])item[k]+=i[k];
  items.set(i.key,item);
 }
 return [...items.values()].sort((a,b)=>b.faction+b.personal-a.faction-a.personal||a.label.localeCompare(b.label));
}
function circleReportText(report,items,includeNames=false){
 const val=n=>Number.isFinite(n)?fmt(n):'Unknown';
 const date=n=>new Date(n*1000).toISOString().slice(0,10);
 const lines=['THE SYNDICATE OF THE GODLESS - FACTION REPORT',date(report.end-(report.days-1)*86400)+' to '+date(report.end)+' TCT','Current members: '+report.rows.length,'Observed totals (not complete unless evidenced):'];
 for(const m of circleReportTotals(report.rows,report.days))lines.push(m.label+': '+val(m.value)+' ['+m.coverage+'/'+m.possible+(m.key==='gain'?' members':' member-days')+']');
 lines.push('Unavailable activity days: '+report.failures+'; partial combat: '+report.partialCombat+'; partial armory: '+report.partialArmory);
 lines.push('Item usage (Faction / Own / Unknown source):');
 if(items===null)lines.push('Item data unavailable');
 else if(!items.length)lines.push('No captured item use; not confirmed zero');
 else for(const i of items)lines.push(i.label+': '+i.faction+' / '+i.personal+' / '+i.unknown);
 lines.push('Unknown-source items may overlap sourced counts; current roster only. Missing evidence is not zero; current day is incomplete.');
 if(includeNames){
  lines.push('MEMBER BREAKDOWN (Gym E / Trains / Gain / Hits / Mugs)');
  for(const r of report.rows.slice().sort((a,b)=>String(a.name).localeCompare(String(b.name))))lines.push(String(r.name).replace(/[\r\n]/g,' ') + ': '+['gym','trains','gain','attacks','mugs'].map(k=>val(r[k])+(k!=='gain'&&Number.isFinite(r[k])&&r[k+'Days']!==report.days?'*':'')).join(' / '));
  lines.push('* partial member-days');
 }
 return lines.join('\n');
}
async function renderCircleSummary(host,members,period,auth,fresh){
 const days=period==='yesterday'?1:period;
 const route='resource-report?days='+days+(period==='yesterday'?'&period=yesterday':'')+'&withAccess=1';
 // Requests are confined to an explicitly opened report. No additional polling.
 const itemTask=v3(route,'GET',auth).then(async payload=>{
  if(!fresh())return null;
  const access=payload?.accessVersion===1?payload.access:await v3('me','GET',auth);
  if(!fresh())return null;
  if(accessSignature(access)!==accessSignature(verified)){invalidateConnection();drawIdentity();return null}
  return payload?.accessVersion===1?payload.data:payload;
 }).catch(e=>{if(fresh()&&(e.status===401||e.status===403)){invalidateConnection();drawIdentity()}return null});
 await renderRosterActivity(host,members,period,auth,fresh,async report=>{
  if(!fresh())return;
  const controls=make('div',null,host,'sx-card fs-report-controls'),label=make('label',null,controls,'sx-row'),names=make('input',null,label);names.type='checkbox';make('span','Include named member breakdown (leadership only)',label);
  const status=make('p','Aggregate report by default. Check the audience before sharing named or personal-item information.',controls,'sx-caption');
  const reportActions=make('div',null,controls,'fs-report-actions');const copy=button('Copy Discord text',reportActions,async()=>{
   if(!fresh())return;const content=circleReportText(report,items,names.checked);
   try{await navigator.clipboard.writeText(content);if(fresh())status.textContent='Copied. Paste into the appropriate Discord channel.'}
   catch{if(fresh()){const field=make('textarea',null,controls);field.value=content;field.readOnly=true;field.style.cssText='width:100%;min-height:120px';field.focus();field.select();status.textContent='Clipboard unavailable. Select and copy the text manually.'}}
  },'sx-primary');copy.disabled=true;
  const card=make('section',null,host,'sx-card fs-report-sheet');card.style.cssText='background:#08192d;border:1px solid #396e93;padding:12px;max-width:100%;overflow:hidden';const compact=button('Compact screenshot',reportActions,()=>{if(!fresh())return;const on=card.classList.toggle('fs-report-compact');compact.setAttribute('aria-pressed',String(on));compact.textContent=on?'Standard layout':'Compact screenshot';});compact.setAttribute('aria-pressed','false');
  const date=n=>new Date(n*1000).toISOString().slice(0,10);
  const reportHeader=make('div',null,card,'fs-report-header');make('strong','THE SYNDICATE OF THE GODLESS',reportHeader,'fs-report-brand');
  make('h3','Faction activity report',reportHeader);make('p',date(report.end-(report.days-1)*86400)+' to '+date(report.end)+' TCT / '+report.rows.length+' current members',reportHeader,'sx-caption');
  if(period!=='yesterday')make('p','Includes current incomplete TCT day.',card,'sx-caption');
  const totals=make('div',null,card,'fs-report-metrics');
  const reportMetrics=circleReportTotals(report.rows,report.days);
  for(const t of reportMetrics)memberTile(totals,t.label,fmt(t.value),t.key==='gain'||t.key==='gym'||t.key==='trains'?'#4ade80':t.key.includes('ranked')?'#f87171':'#38bdf8',t.coverage+'/'+t.possible+(t.key==='gain'?' members':' member-days'));
  const totalsByKey=new Map(reportMetrics.map(t=>[t.key,t.value]));
  fsVisualBars(card,'Captured energy',[['Gym',totalsByKey.get('gym'),'#4ade80'],['Attacks',totalsByKey.get('hitE'),'#f87171']],n=>fmt(n)+' E');
  make('p','Unavailable activity days: '+report.failures+' / '+report.days+'; partial combat: '+report.partialCombat+'; partial armory: '+report.partialArmory,card,'sx-caption');
  const itemBox=make('div',null,card);make('h3','Captured item usage',itemBox);
  const itemBody=make('div',null,itemBox);make('p','Loading item evidence...',itemBody,'sx-caption');
  const membersBox=make('div',null,card);
  function drawNames(){
   if(!fresh())return;membersBox.replaceChildren();membersBox.hidden=!names.checked;if(!names.checked)return;
   make('h3','Member breakdown',membersBox);
   const table=make('table',null,membersBox,'fs-roster-table fs-report-table');table.style.cssText='width:100%;font-size:11px;table-layout:fixed;border-collapse:collapse;overflow-wrap:anywhere';
   const h=make('tr',null,make('thead',null,table));for(const title of ['Member','Gym E','Trains','Gain','Hits','Mugs']){const c=make('th',title,h);c.style.width=title==='Member'?'28%':'14.4%'}
   const body=make('tbody',null,table);
   for(const r of report.rows.slice().sort((a,b)=>String(a.name).localeCompare(String(b.name)))){
    const tr=make('tr',null,body);make('td',r.name,tr);
    for(const k of ['gym','trains','gain','attacks','mugs']){const cell=make('td',fmt(r[k])+(k!=='gain'&&Number.isFinite(r[k])&&r[k+'Days']!==report.days?'*':''),tr);cell.dataset.metric=k;if(!Number.isFinite(r[k]))cell.dataset.unknown='true';}
   }
   make('p','* partial member-days. Unknown values are not zero.',membersBox,'sx-caption');
  }
  names.onchange=drawNames;drawNames();
  make('p','Current members only. Missing evidence is not zero. Unknown-source uses may overlap sourced item counts.',card,'sx-caption');
  let items=null;
  const resource=await itemTask;if(!fresh())return;
  const start=(report.end-(report.days-1)*86400)*1000;
  if(resource?.days===report.days&&resource.from===start&&Number.isFinite(resource.to)&&resource.to>=report.end*1000&&resource.to<(report.end+86400)*1000)items=circleReportItems(resource);
  itemBody.replaceChildren();
  if(items===null)make('p','Item data unavailable for the selected period.',itemBody,'sx-warn');
  else if(!items.length)make('p','No captured item use; not confirmed zero.',itemBody,'sx-caption');
  else{
   const table=make('table',null,itemBody,'fs-roster-table fs-report-table');table.style.cssText='width:100%;font-size:12px;table-layout:fixed;border-collapse:collapse;overflow-wrap:anywhere';
   const h=make('tr',null,make('thead',null,table));for(const title of ['Item','Faction','Own','Unknown']){const c=make('th',title,h);c.style.width=title==='Item'?'46%':'18%'}
   const body=make('tbody',null,table);for(const i of items){const row=make('tr',null,body);for(const [k,v] of [['name',i.label],['faction',fmt(i.faction)],['personal',fmt(i.personal)],['unknown',fmt(i.unknown)]]){const cell=make('td',v,row);cell.dataset.metric=k}}
  }
  copy.disabled=false;
 });
}
function innerCircleMember(member){
 return member?.groups?.includes('inner_circle')===true;
}
function innerCircleStart(available){
 if(!innerCircleMember(verified)||verified.id!==identity?.id)return null;
 let preferred;
 try{preferred=localStorage.getItem('factionstaxx-circle-start-'+verified.id)}catch{}
 return [preferred,'circle_home','stats_all','reports','case_management'].find(key=>available.some(([id])=>id===key));
}
const CIRCLE_NAV_GROUPS=[
 ['Faction',['circle_home','stats_all','circle_member','circle_summary','circle_development','circle_resources']],
 ['Operations',['reports','circle_oc','competitions','seasonal','case_management','manage_faction']],
 ['Personal',['objectives','personal','development','leaderboard']]
];
function circleNavGroups(available){
 const byKey=new Map(available),used=new Set();
 const groups=CIRCLE_NAV_GROUPS.map(([label,keys])=>[label,keys.filter(k=>byKey.has(k)).map(k=>{used.add(k);return [k,byKey.get(k)]})]).filter(([,items])=>items.length);
 const extra=available.filter(([k])=>!used.has(k));if(extra.length)groups.push(['Other',extra]);
 return groups;
}
function sectionLabel(key,label,circle){return circle&&key==='manage_faction'?'Management':label}
// Group larger permission sets; retain direct access for small menus.
function fsNavigationGroups(available,circle){
 if(circle)return circleNavGroups(available);
 if(available.length<=5)return [];
 const byKey=new Map(available),used=new Set();
 const sections=[['Personal',['objectives','personal','development','leaderboard']],['Faction',['manage_faction','circle_home','stats_all','circle_member','circle_summary','circle_development','circle_resources']],['Operations',['competitions','seasonal','reports','circle_oc','case_management']]];
 const groups=sections.map(([label,keys])=>[label,keys.filter(k=>byKey.has(k)).map(k=>{used.add(k);return [k,byKey.get(k)]})]).filter(([,items])=>items.length);
 const rest=available.filter(([k])=>!used.has(k));if(rest.length)groups.push(['Other',rest]);return groups;
}
function circleGroupFor(groups,key){return groups.find(([,items])=>items.some(([id])=>id===key))?.[0]||null;}
function syncCircleSectionNav(key){
 const groups=featureTabs.querySelectorAll('.fs-circle-nav-group');
 for(const group of groups){const current=[...group.querySelectorAll('button[data-feature]')].some(b=>b.dataset.feature===key);group.hidden=!current;if(current)group.dataset.last=key;}
 for(const b of featureTabs.querySelectorAll('button[data-nav-group]')){const group=[...groups].find(g=>g.dataset.navGroup===b.dataset.navGroup);b.setAttribute('aria-pressed',String(!!group&&!group.hidden));b.setAttribute('aria-expanded',String(!!group&&!group.hidden));}
}
function mobileTableWrap(parent,label){
 const hint=make('p','Swipe or scroll across for all columns.',parent,'sx-caption fs-table-swipe');
 const wrap=make('div',null,parent,'fs-table-scroll');wrap.style.overflowX='auto';wrap.style.maxWidth='100%';wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label',label);return wrap;
}
// Remember only the last ordinary member section in this page session, never private content.
let lastMemberWorkspace=null;
function renderFeatureAccess(){
 const previous=activeFeature==='circle_member'?circleMemberFrom:activeFeature;clearFeatureAccess(true);identityBox.after(warViewToggle);
 const mode=warMode(verified?.war),warActive=warWorkspaceActive()&&!!session?.token&&session.expires>Date.now();
 warViewToggle.hidden=!warActive||panel.hidden;warViewToggle.textContent=usualWarView?'Return to war mode':'Dashboard';warViewToggle.setAttribute('aria-label',usualWarView?'Return to war mode':'Show usual dashboard');
 root.classList.toggle('fs-war-focused',warActive&&!usualWarView);nav.hidden=warActive&&!usualWarView;notices.hidden=warActive&&!usualWarView;featureTabs.hidden=false;ordersBox.hidden=false;
 if(warActive&&!usualWarView&&!panel.hidden&&!document.hidden){renderWarWorkspace(mode);return;}
 const available=featureDefs.filter(([k])=>allowedFeature(k));
 const circle=innerCircleMember(verified),groups=fsNavigationGroups(available,circle),grouped=groups.length>0;
 expandCircle.hidden=!circle;
 if(!circle)setCircleExpanded(false);
 featureTabs.classList.toggle('fs-circle-nav',circle);featureTabs.classList.toggle('fs-grouped-nav',grouped);featureTabs.classList.toggle('fs-simple-nav',!grouped);featureHost.classList.toggle('fs-circle-workspace',circle);
 if(!available.length||panel.hidden||document.hidden)return;
 featureHost.hidden=false;
 root.classList.toggle('fs-circle-mobile-ready',circle);
 const addTab=(host,k,label)=>{
  const name=sectionLabel(k,label,circle);const b=button(name,host,()=>{if(activeFeature!==k&&allowedFeature(k))void selectFeature(k)});b.dataset.feature=k;b.setAttribute('aria-pressed','false');addNavigationIcon(b,k,name);
 };
 if(grouped){
  const groupBar=make('div',null,featureTabs,'fs-circle-group-bar');groupBar.setAttribute('role','group');groupBar.setAttribute('aria-label','Workspace');
  for(const [label,items] of groups){
   const group=make('div',null,featureTabs,'fs-circle-nav-group');group.dataset.navGroup=label;group.id='fs-nav-group-'+label.toLowerCase().replace(/[^a-z0-9]+/g,'-');group.hidden=true;group.setAttribute('role','group');group.setAttribute('aria-label',label);
   const groupButton=button(label,groupBar,()=>{if(!group.isConnected||panel.hidden||document.hidden||!group.hidden)return;const key=[group.dataset.last,...items.map(([id])=>id)].find(id=>items.some(([k])=>k===id)&&allowedFeature(id));if(key)void selectFeature(key)});groupButton.dataset.navGroup=label;groupButton.setAttribute('aria-controls',group.id);groupButton.setAttribute('aria-expanded','false');groupButton.setAttribute('aria-pressed','false');
   const buttons=make('div',null,group,'fs-circle-nav-buttons');for(const [k,name] of items)addTab(buttons,k,name);
  }
 }else for(const [k,label] of available)addTab(featureTabs,k,label);
 // Keep private data out of the DOM until the member opens its section.
 const remembered=!circle&&lastMemberWorkspace?.player===verified?.id&&allowedFeature(lastMemberWorkspace.key)?lastMemberWorkspace.key:null;
 const landing=previous&&allowedFeature(previous)?previous:innerCircleStart(available)||remembered||['manage_faction','objectives','personal','development','stats_all','leaderboard','reports','case_management'].find(k=>allowedFeature(k));
 ordersBox.open=!!(verified?.war?.warId&&allowedFeature('war'));
 if((landing||available[0]?.[0])&&!panel.hidden)void selectFeature(landing||available[0][0]);
}
function canViewWarReadiness(member){
 return !!member?.groups?.some(g=>g==='inner_circle'||g==='leadership')&&['war','stats_all','activity_all','reports','review'].every(p=>member.permissions?.includes(p));
}
function renderStackingCommand(parent){
 const box=make('section',null,parent,'fs-stacking-command fs-stacking-polish');
 const {bar:header,refresh}=fsToolbar(box,'Stacking readiness',()=>void load());
 const meta=make('p','Waiting for verified readiness data...',box,'sx-caption');
 const overview=make('div',null,box,'sx-card fs-prep-overview');
 const overviewTitle=make('h3','Faction readiness',overview);
 const grid=make('div',null,overview,'sx-grid');
 const fields={};
 for(const [key,label] of [['ready','Ready for war'],['risk','At risk / tight'],['stacked','Fully stacked'],['unknown','Readiness unknown']]){
  const c=make('div',null,grid,'sx-card');make('span',label,c,'sx-caption');fields[key]=make('strong','--',c,'sx-number');
 }
 const progress=make('progress',null,overview);progress.max=1;progress.value=0;progress.style.cssText='width:100%;accent-color:#38bdf8';progress.setAttribute('aria-label','Known faction stacking progress');
 const coverage=make('p','',overview,'sx-caption');
 const extra=make('div',null,overview,'sx-row fs-prep-extra');
 const energyLine=make('span','Known energy: --',extra),spentLine=make('span','Captured spent: --',extra);
 const coverageChart=make('div',null,overview,'fs-scan-coverage');overview.insertBefore(coverageChart,extra);const readinessChart=make('div',null,overview,'fs-war-chart-slot');overview.append(readinessChart);
 const attention=make('p','',overview,'fs-prep-attention');
 const controls=make('div',null,box,'fs-stacking-controls');controls.hidden=true;
 make('h3','Members',controls);
 const filters=make('div',null,controls,'sx-tabs');
 const prefs=fsViewState('war-stacking',()=>({filter:'all',query:'',expanded:new Set(),limit:25}));let filter=prefs.filter,query=prefs.query,data=null,last=0,busy=false,limit=prefs.limit;
 const expanded=prefs.expanded;
 const filterButtons=[];
 for(const [id,label] of [['all','All'],['risk','At risk'],['spent','Spent E'],['ready','Ready'],['unknown','Unknown']]){
  const b=button(label,filters,()=>{filter=id;limit=25;draw()});filterButtons.push([id,b]);
 }
 const search=make('input',null,controls);search.type='search';search.placeholder='Find member';search.setAttribute('aria-label','Find stacking member');search.style.width='100%';search.value=query;fsDebouncedSearch(search,()=>{query=search.value.toLowerCase().trim();limit=25;draw()},()=>live());
 const resultCount=make('p','',controls,'sx-caption');
 const list=make('div',null,box,'fs-stacking-members fs-scan-list');loadingState(list,'Reading stacking readiness',true);
 const auth=session.token,player=verified.id,warId=verified.war.warId,epoch=featureEpoch;
 const live=()=>box.isConnected&&!panel.hidden&&!document.hidden&&!usualWarView&&session?.token===auth&&session.expires>Date.now()&&verified?.id===player&&verified?.war?.warId===warId&&featureEpoch===epoch&&canViewWarReadiness(verified);
 function draw(){
  if(!live())return;
  for(const el of list.querySelectorAll('details[data-player]')){const id=Number(el.dataset.player);if(el.open)expanded.add(id);else expanded.delete(id);}
  list.replaceChildren();controls.hidden=!data?.summary;
  if(!data?.summary)return;
  const total=data.summary;
  const counts={all:total.members,risk:total.atRisk,spent:total.spenders,ready:total.ready,unknown:total.unknown};
  for(const [id,b] of filterButtons){b.setAttribute('aria-pressed',String(id===filter));b.textContent=({all:'All',risk:'At risk',spent:'Spent E',ready:'Ready',unknown:'Unknown'})[id]+' ('+counts[id]+')';}
  fields.ready.textContent=total.ready+' / '+total.members;fields.stacked.textContent=total.fullyStacked+' / '+total.members;
  fields.risk.textContent=String(total.atRisk);fields.unknown.textContent=String(total.unknown);
  energyLine.textContent='Known energy: '+(total.energy===null?'Unknown':fmt(total.energy)+' E');spentLine.textContent='Captured spent: '+(total.spent===null?'Unknown':fmt(total.spent)+' E+');
  attention.textContent=total.atRisk?total.atRisk+' need stacking / cooldown review'+(total.unknown?' | '+total.unknown+' unknown':''):total.unknown?total.unknown+' unknown readiness | No known risk flagged':total.members&&total.ready===total.members?'All observed members ready':'Review readiness before war';
  attention.dataset.tone=total.atRisk?'warn':total.unknown?'warn':total.members&&total.ready===total.members?'good':'neutral';
  progress.value=total.known?data.members.reduce((n,m)=>n+(Number.isFinite(m.energy)?Math.min(1000,m.energy):0),0)/(1000*total.known):0;
  progress.hidden=!total.known;
  coverage.textContent='Stacking progress: fresh readings only';
  readinessChart.replaceChildren();fsVisualBars(readinessChart,'Readiness indicators',[['Ready',total.ready,'#4ade80'],['Fully stacked',total.fullyStacked,'#38bdf8'],['At risk / tight',total.atRisk,'#fbbf24'],['Unknown',total.unknown,'#94a3b8']],String,total.members);make('small','Indicators may overlap; bars use the observed roster as denominator.',readinessChart,'sx-caption');coverageChart.replaceChildren();const cov=make('div',null,coverageChart,'fs-visual-line');make('strong','Energy data coverage',cov);make('strong',total.known+' / '+total.members,cov);fsVisualTrack(cov,total.known,total.members,'#38bdf8');make('small',total.spenders+' members with recorded spending',coverageChart,'sx-caption');
  const priorities={at_risk:0,tight:1,ready:2,stacked:3,on_track:4,unknown:5};
  const labels={at_risk:'At risk',tight:'Tight cooldown',unknown:'Unknown',on_track:'On track',stacked:'Stacked / cooldown',ready:'Ready'};
  const colors={at_risk:'#f87171',tight:'#fbbf24',unknown:'#94a3b8',on_track:'#60a5fa',stacked:'#38bdf8',ready:'#4ade80'};
  const rows=data.members.filter(m=>(!query||String(m.name).toLowerCase().includes(query)||String(m.id).includes(query))&&(filter==='all'||filter==='risk'&&['at_risk','tight'].includes(m.status)||filter==='spent'&&m.spent>0||filter==='ready'&&m.status==='ready'||filter==='unknown'&&m.status==='unknown')).sort((a,b)=>(priorities[a.status]??9)-(priorities[b.status]??9)||(b.spent??-1)-(a.spent??-1)||String(a.name).localeCompare(String(b.name)));
  prefs.filter=filter;prefs.query=query;prefs.limit=limit;resultCount.textContent=rows.length+' of '+total.members+' members';
  for(const m of rows.slice(0,limit)){
   const card=make('details',null,list,'sx-card fs-stacking-member fs-scan-player');card.dataset.scanState=m.status||'unknown';card.style.setProperty('--fs-scan-colour',colors[m.status]||colors.unknown);fsRememberRow(card,m.id,expanded);
   const drug=Number.isFinite(m.drugReadyAt)?m.drugReadyAt<=Date.now()?'Ready':warTime(m.drugReadyAt):'Unknown';
   card.classList.add('fs-player-card');
   const top=fsPlayerSummary(card,String(m.name||m.id),labels[m.status]||'Unknown',Number.isFinite(m.energy)?fmt(m.energy)+' / 1000 E':'Energy unknown','Drug: '+drug,m.status==='at_risk'?'danger':m.status==='tight'?'warn':m.status==='ready'?'good':m.status==='unknown'?'unknown':'neutral');top.classList.add('fs-stacking-row');
   const state=top.querySelector('.fs-player-status');state.style.color=colors[m.status]||colors.unknown;
   const stat=top.querySelector('.fs-war-roster-stat');stat.querySelector('strong').dataset.known=String(Number.isFinite(m.energy));
   stat.querySelector('small').dataset.tone=Number.isFinite(m.drugReadyAt)?m.drugReadyAt<=Date.now()?'good':'warn':'unknown';
   if(Number.isFinite(m.spent)&&m.spent>0){const spent=make('small',fmt(m.spent)+' E+ spent',top.querySelector('.fs-war-roster-identity'),'fs-scan-spent');spent.style.color='#fbbf24';}
   if(Number.isFinite(m.energy)){const line=make('span',null,stat,'fs-scan-mini-track');fsVisualTrack(line,m.energy,1000,colors[m.status]||colors.unknown);}
   const bar=make('progress',null,card);bar.max=1000;bar.value=Math.min(1000,m.energy??0);bar.hidden=!Number.isFinite(m.energy);bar.style.cssText='width:100%;accent-color:'+state.style.color;bar.setAttribute('aria-label','Member stacking progress');
   const tiles=make('div',null,card,'fs-stacking-grid');
   const tile=(label,value)=>{const t=make('div',null,tiles);make('small',label,t,'sx-caption');make('strong',value,t);};
   tile('Energy',Number.isFinite(m.energy)?fmt(m.energy)+' / 1000':'Unknown');tile('Drug CD',drug);tile('Xanax needed',m.doses===null?'Unknown':String(m.doses));
   tile('Gym E',m.gym?.energy==null?'Unknown':fmt(m.gym.energy)+'+');tile('Attack E',m.attack?.energy==null?'Unknown':fmt(m.attack.energy)+'+');tile('Captured E',m.spent==null?'Unknown':fmt(m.spent)+'+');
   if(Number.isFinite(m.cooldownClearBy))make('p','Estimated cooldown clear: '+stamp(m.cooldownClearBy),card,'sx-caption');
   if(m.attack?.missing>0)make('p',m.attack.missing+' attack logs without recorded energy.',card,'sx-caption');
   make('p',(m.resourceState==='stale'?'Resource data stale':m.resourceState==='fresh'?'Resources observed '+stamp(m.resourceAt):'No shared resource data')+' | Activity: '+(m.activityAt?stamp(m.activityAt):'Unknown'),card,'sx-caption');
   link('Torn profile','profiles.php?XID='+m.id,card);
  }
  fsMoreRows(list,rows.length,limit,()=>{limit+=25;draw();});
  if(!rows.length)make('p','No members match this filter.',list,'sx-caption');
 }
 async function load(){
  if(busy||!live())return;busy=true;last=Date.now();refresh.disabled=true;
  try{
   const result=await v3('war-stacking','GET',auth);
   if(!live())return;
   if(result?.phase?.warId!==warId||!result.summary||!Array.isArray(result.members))throw Error('Readiness unavailable for this war');
   data=result;meta.textContent='Updated '+stamp(result.asOf)+(result.to>result.from?' | Captured spending from '+stamp(result.from):' | Stacking window has not started');
   draw();
  }catch(e){if(live()){data=null;draw();for(const field of Object.values(fields))field.textContent='--';progress.hidden=true;coverage.textContent='';coverageChart.replaceChildren();readinessChart.replaceChildren();emptyState(list,'Readiness unavailable','Refresh to retry.');energyLine.textContent='Known energy: --';spentLine.textContent='Captured spent: --';attention.textContent='';meta.textContent=warLoadError(e);}}
  finally{busy=false;refresh.disabled=false;}
 }
 const method=make('details',null,box,'sx-card');make('summary','How readiness is calculated',method);
 make('p','Captured gym and attack energy are minimums, not complete totals. Unknown does not mean zero. Forecast assumes 250 E per Xanax, 6-8 hour cooldowns, no overdoses or passive gains.',method,'sx-caption');
 warReadinessView={tick:()=>{if(live()&&Date.now()-last>=60000)void load();}};
 void load();
}
function renderWarProtection(parent,data){
 const defence=data.defence,travel=data.travel;
 const local=freshWarResources();
 if(defence){
  const p=make('div',null,parent,'sx-card fs-war-target');make('strong','Defensive intelligence',p);
  const metrics=make('div',null,p,'fs-defence-metrics');for(const [label,value] of [['Incoming hits (5m)',data.recentIncoming],['Repeated attackers',data.repeatedAttackers?.length]]){const cell=make('div',null,metrics);make('small',label,cell,'sx-caption');const n=make('strong',String(value??'Unknown'),cell);if(value>0)n.style.color='#f87171';}
  for(const a of data.repeatedAttackers||[]){const row=make('div',null,p,'sx-row');link(a.name,'profiles.php?XID='+a.id,row);make('strong',a.hits+' hits',row).style.color='#f87171';}
  const settings=make('div',null,p,'fs-defence-metrics');for(const [label,value] of [['Revive setting',defence.reviveSetting||'Unknown'],['Revive status',defence.revivable===true?'Revivable':defence.revivable===false?'Not revivable at scan':'Unknown']]){const cell=make('div',null,settings);make('small',label,cell,'sx-caption');make('strong',value,cell);}
  make('p','Use the restrictive faction/friends revive setting available in Torn; arrange revives through faction members only. Check the native setting manually.',p,'sx-caption');
  make('p','Medical cooldown at local scan: '+(Number.isSafeInteger(local?.medicalCooldown)?Math.ceil(local.medicalCooldown/60)+' min':'Unknown')+' | This is recorded accumulated cooldown, not proof that a medical item can be used.',p,'sx-caption');
  if(defence.activeDuty)make('p','Active primary assignment or duty: coordinate with leadership before leaving or sheltering.',p,'sx-caption');
  for(const a of defence.incomingFlights||[]){const row=make('div',null,p,'sx-card');make('strong','Incoming enemy: '+a.name,row).style.color='#fbbf24';make('p',stamp(a.earliest)+' to '+stamp(a.latest)+' TCT | '+a.classification+' | Estimated landing; verify location.',row,'sx-caption');}
 }
 if(defence?.selfHospitalise&&data.order==='turtle'){
  const box=make('div',null,parent,'sx-card fs-war-target');
  const title=make('strong','In-game self-hospitalisation',box);title.style.color='#f87171';
  make('p','Repeated successful hits by the same enemy were captured within five minutes, with no supported immediate target. Review in-game Ipecac Syrup or an incompatible blood bag only after checking supplies and medical eligibility.',box,'sx-caption');
  make('p','Ipecac inventory, blood type, remaining medical allowance and current revive settings must be checked in Torn. Hospital duration is variable. No items are used automatically.',box,'sx-caption');
  link('Medical items','item.php',box,'sx-primary');
 }else if(data.order!=='attack'&&defence){
  make('p','No self-hospitalisation recommendation unless repeated successful hits by the same enemy, no immediate favourable target and no active primary assignment or duty.',parent,'sx-caption');
 }
 if(!travel||data.order==='attack'||defence?.activeDuty)return;
 const card=make('section',null,parent,'sx-card fs-war-target');
 make('h3','Travel options',card);
 if(!travel.complete||travel.unknownLocations>0){
  make('p','No confirmed-clear destinations: '+(!travel.complete?'opponent roster completeness is not verified.':travel.unknownLocations+' opponents have unresolved locations.'),card,'sx-caption');return;
 }
 const controls=make('div',null,card,'fs-stacking-grid');
 const method=make('select',null,controls);method.setAttribute('aria-label','Travel method');
 for(const [value,label] of [['','Select travel method'],['0','Standard'],['1','Airstrip'],['2','Private / WLT'],['3','Business']]){
  const o=make('option',label,method);o.value=value;
 }
 const bookLabel=make('label','',controls);const book=make('input',null,bookLabel);book.type='checkbox';make('span','Travel book active',bookLabel);
 const key='factionstaxx-travel-preference-v1:'+verified.id;
 try{const saved=JSON.parse(localStorage.getItem(key)||'null');if(saved&&['0','1','2','3'].includes(saved.method)){method.value=saved.method;book.checked=saved.book===true;}}catch{}
 const goal=make('select',null,controls);goal.setAttribute('aria-label','Preferred round-trip duration');
 for(const [v,l] of [['0','Any duration'],['60','About 1 hour'],['120','About 2 hours'],['240','About 4 hours'],['360','About 6 hours']]){const o=make('option',l,goal);o.value=v;}
 const list=make('div',null,card);
 const duration=m=>Math.floor(m/60)+'h '+m%60+'m';
 function draw(){
  list.replaceChildren();
  if(method.value===''){make('p','Select your actual travel method and book status for eligible flight durations.',list,'sx-caption');return;}
  const index=Number(method.value),minutes=r=>Number((book.checked?r.bookMinutes:r.minutes)?.[index]);
  const desired=Number(goal.value),rank=(a,b)=>desired?Math.abs(minutes(a)*2-desired)-Math.abs(minutes(b)*2-desired):minutes(a)-minutes(b);
  const defensive=(travel.defensive||[]).filter(r=>Number.isFinite(minutes(r))&&minutes(r)>30).sort(rank);
  const offensive=(travel.offensive||[]).filter(r=>Number.isFinite(minutes(r))&&minutes(r)>0).sort((a,b)=>minutes(a)-minutes(b));
  function route(r,attack){
   const m=minutes(r),row=make('div',null,list,'sx-card fs-war-target');
   const h=make('div',null,row,'sx-row');make('strong',r.name,h);const badge=make('strong',attack?'Offensive':'Clear at scan',h);badge.style.color=attack?'#60a5fa':'#4ade80';
   const times=make('div',null,row,'fs-defence-metrics');for(const [label,value] of [['One way',duration(m)],['Round trip',duration(m*2)]]){const cell=make('div',null,times);make('small',label,cell,'sx-caption');make('strong',value,cell);}const exposure=make('div',null,row,'fs-defence-metrics');for(const [label,value] of [['Present',r.present],['Incoming',r.incoming],['Other',r.other]]){const cell=make('div',null,exposure);make('small',label,cell,'sx-caption');const n=make('strong',String(value??'Unknown'),cell);if(value>0)n.style.color='#fbbf24';}make('small','Round trip excludes stopover.',row,'sx-caption');
   if(attack)for(const t of r.targets||[]){if(Number.isSafeInteger(t.id)&&t.id>0){link(String(t.name||t.id),'profiles.php?XID='+t.id,row);make('p','Favourable at last scan; recheck on arrival.',row,'sx-caption');}}
  }
  const defensiveSection=()=>{make('h4','Defensive destinations (>30 min one way)',list);if(defensive.length)defensive.forEach(r=>route(r,false));else make('p','No eligible clear routes for your selected travel method.',list,'sx-caption');};const offensiveSection=()=>{make('h4','Offensive destinations',list);if(offensive.length)offensive.forEach(r=>route(r,true));else make('p','No verified favourable overseas opportunity.',list,'sx-caption');};if(data.order==='turtle'){defensiveSection();offensiveSection();}else{offensiveSection();defensiveSection();}
  if(offensive.length||defensive.length)link('Open Torn travel agency','travelagency.php',list,'sx-primary');
 }
 function change(){try{localStorage.setItem(key,JSON.stringify({method:method.value,book:book.checked}));}catch{}draw();}
 method.onchange=change;book.onchange=change;goal.onchange=draw;draw();
 make('p','Flight times depend on your selected travel method and book. Clear at last scan does not guarantee safety on arrival; enemy movements can change. Travel remains manual.',card,'sx-caption');
}
function renderPersonalWarAdvice(parent){
 const card=make('section',null,parent,'sx-card fs-war-focus-card');
 const head=make('div',null,card,'sx-row');make('strong','Your war recommendation',head);
 button('Refresh',head,()=>void pollWarAdvice(true));
 const body=make('div',null,card,'fs-war-personal-advice');
 let previous='';
 function draw(){
  const now=Date.now(),data=currentWarAdvice(now),energy=warStackSummary(freshWarResources(now),now).energy,advice=effectiveWarOrder(data,energy);
  const signature=[data?.receivedAt,advice.order,advice.reason,Math.floor(now/60000)].join('|');
  if(signature===previous)return;previous=signature;
  body.replaceChildren();
  const title=make('h2',adviceLabel(advice.order),body,'sx-title');title.style.color=adviceColor(advice.order);
  make('p',advice.reason,body,'sx-caption');
  if(data?.override){const o=make('div',null,body,'sx-card fs-war-target');make('strong','Leadership order: '+data.override.label,o);make('p',data.override.reason+' | '+(data.override.expiresAt===null?'Until cancelled':'Expires '+stamp(data.override.expiresAt)),o,'sx-caption');}
  if(!data){make('p','Waiting for fresh worker intelligence. Existing verified assignments remain available below.',body,'sx-caption');return;}
  const observed=Number.isFinite(data.enemyAt)?stamp(data.enemyAt):'Unknown';
  make('p','Opponent roster: '+observed+' | '+(data.scouterConfigured?'FFScouter: '+(data.scouterCovered??0)+' covered opponents':'FFScouter worker key not configured; historical advice only.'),body,'sx-caption');
  renderWarProtection(body,data);
  const grid=make('div',null,body,'sx-grid');
  for(const [label,n] of [['Beatable evidence',data.targets.length],['Avoid',data.avoid],['Unassessed',data.unknown],['Reserved',data.reserved]]){
   const c=make('div',null,grid,'sx-card');make('small',label,c,'sx-caption');make('strong',String(n??'--'),c,'sx-number');
  }
  function targetRow(t,upcoming=false){
   if(!Number.isSafeInteger(t?.id)||t.id<=0)return;
   const row=make('div',null,body,'sx-card fs-war-target fs-war-personal-target');
   const top=make('div',null,row,'sx-row');link(String(t.name||t.id),'profiles.php?XID='+t.id,top);
   const label=make('strong',t.classification==='proven'?'Proven favourable':t.classification==='estimated'?'Estimated favourable':'Possible favourable',top);label.style.color=t.classification==='proven'?'#4ade80':t.classification==='estimated'?'#60a5fa':'#fbbf24';
   const m=t.estimate;const quick=make('div',null,row,'fs-war-personal-target-metrics');for(const [label,value] of [['BSE',Number.isFinite(m?.bse)?fmt(m.bse):'Unknown'],['Recorded FF',Number.isFinite(t.observedFF)?t.observedFF.toFixed(2):t.wins===0&&t.losses===0&&t.stalemates===0?'No attacks yet':'Not recorded'],['Modelled FF',Number.isFinite(m?.estimatedFF)?m.estimatedFF.toFixed(2):'Unknown']]){const cell=make('div',null,quick);make('small',label,cell,'sx-caption');make('strong',value,cell);}
   if(t.targetTier)make('small',t.targetTier==='priority'?'Priority strength band':t.targetTier==='backup'?'Lower-strength backup':'Strength band '+t.targetTier,row,'fs-target-fit');
   const evidence=make('details',null,row,'fs-visual-section fs-war-personal-evidence');make('summary','Fight history & estimate sources',evidence);const history=make('small',t.wins+' wins / '+t.losses+' losses / '+t.stalemates+' stalemates',row,'sx-caption');row.insertBefore(history,evidence);
   if(m&&(Number.isFinite(m.bss)||Number.isFinite(m.bse))){
    const stats=make('div',null,evidence,'fs-stacking-grid');
    for(const [name,val] of [['BSS',Number.isFinite(m.bss)?fmt(m.bss):'Unknown']]){
     const cell=make('div',null,stats);make('small',name,cell,'sx-caption');make('strong',val,cell);
    }
    make('p',(m.source||'Unknown source')+' | '+m.confidence+(Number.isFinite(m.ratio)?' | BSS ratio '+m.ratio.toFixed(2):'')+(Number.isFinite(m.totalRatio)?' | Total ratio '+m.totalRatio.toFixed(2):''),evidence,'sx-caption');
    make('p','BSS updated '+(Number.isFinite(m.bssAt)?stamp(m.bssAt):'Unknown')+' | BSE updated '+(Number.isFinite(m.bseAt)?stamp(m.bseAt):'Unknown'),evidence,'sx-caption');
   }
   if(upcoming){make('p','Hospital release: '+warTime(t.availableAt,now)+' (recheck availability)',row,'sx-caption');return;}
   const finish=make('p',t.finish==='hospitalise'?'HOSPITALISE: '+t.recentHits+' captured enemy hits within 5 minutes':'LEAVE',row,'sx-caption');finish.style.color=t.finish==='hospitalise'?'#f87171':'#4ade80';
   if(advice.order==='attack')link('Attack player','loader.php?sid=attack&user2ID='+t.id,row,'sx-primary');
   else make('p','Check current energy and orders before attacking.',row,'sx-caption');
  }
  if(data.targets.length){make('h3','Targets available at last scan ('+data.targets.length+')',body);data.targets.forEach(t=>targetRow(t));}
  if(data.upcoming.length){make('h3','Upcoming targets ('+data.upcoming.length+')',body);data.upcoming.forEach(t=>targetRow(t,true));}
  make('p','History and dated stat estimates inform advice; neither proves a win. Modelled FF is not win probability. Check Torn before acting.',body,'sx-caption');
 }
 draw();void pollWarAdvice();
 return {draw};
}
function canViewWarCommand(member){
 return !!member?.groups?.some(g=>g==='inner_circle'||g==='leadership')&&['war','orders','stats_all','activity_all','reports','review'].every(p=>member.permissions?.includes(p));
}
function renderLiveWarCommand(parent,navigate){
 const box=make('section',null,parent,'fs-stacking-command fs-live-command');
 const {bar:head,refresh}=fsToolbar(box,'Live faction command',()=>void load());
 const meta=make('p','Loading verified faction intelligence...',box,'sx-caption');
 const strategyBox=make('div',null,box,'sx-card fs-live-strategy');loadingState(strategyBox,'Reading live command intelligence',true);
 const distribution=make('div',null,box,'sx-card fs-command-distribution');make('h3','Member recommendations',distribution);
 const totals=make('div',null,distribution,'sx-grid fs-command-action-grid'),fields={},actionTiles=new Map();
 for(const [k,l] of [['attack','Attack'],['turtle','Turtle'],['travel','Travel'],['hold','Hold'],['unknown','Unknown'],['energy','Known energy'],['online','Online at scan'],['exposed','Repeated hits']]){
  const actionable=['attack','turtle','travel','hold','unknown','exposed'].includes(k);const c=actionable?button(null,totals,()=>{if(!live()||!data?.summary)return;filter=k;query='';search.value='';searchUI.update();limit=25;drawMembers();controls.scrollIntoView({block:'nearest'});},'sx-card fs-command-action-tile'):make('div',null,totals,'sx-card fs-command-stat-tile');make('small',l,c,'sx-caption');fields[k]=make('strong','--',c,'sx-number');if(actionable){actionTiles.set(k,c);c.disabled=true;c.setAttribute('aria-pressed','false');make('small','View members >',c,'sx-caption');fields[k].style.color=k==='exposed'?'#f87171':adviceColor(k);}
 }
 const commands=make('details',null,box,'sx-card fs-war-target fs-command-orders');const ordersTitle=make('summary','Leadership orders',commands);
 const form=make('div',null,commands,'fs-stacking-grid');
 function field(label,options){
  const wrap=make('label',label,form),sel=make('select',null,wrap);sel.style.width='100%';
  for(const [v,l] of options){const o=make('option',l,sel);o.value=v;}return sel;
 }
 const order=field('Order',[['','Choose order'],['attack','Full attack'],['turtle','Full turtle'],['hold','Hold energy'],['chain','Chain building'],['push','Coordinated push'],['stack','Stack energy'],['suppression','Black Skull suppression']]);
 const scope=field('Scope',[['all','Entire faction'],['regular','Regular members'],['skulls','Black Skulls'],['member','Individual member']]);
 const duration=field('Duration',[['30','30 minutes'],['60','1 hour'],['120','2 hours'],['240','4 hours'],['manual','Until cancelled']]);duration.value='60';
 const member=field('Member',[['','Choose member']]);member.parentElement.hidden=true;scope.onchange=()=>{member.parentElement.hidden=scope.value!=='member'};
 const startWrap=make('label','Start (TCT, optional)',form),start=make('input',null,startWrap);start.type='datetime-local';start.style.width='100%';
 const reason=make('input',null,commands);reason.type='text';reason.placeholder='Reason for order (required)';reason.maxLength=180;reason.style.width='100%';reason.setAttribute('aria-label','Order reason');
 const confirmWrap=make('label','',commands),confirm=make('input',null,confirmWrap);confirm.type='checkbox';make('span',' Confirm issue to selected members',confirmWrap);
 const issue=button('Issue order',commands,()=>void mutateIssue(),'sx-primary');issue.disabled=true;
 const message=make('p','Orders expire automatically. Existing target restrictions still apply.',commands,'sx-caption');message.setAttribute('role','status');
 const audit=make('div',null,commands);const orderStatus=make('div',null,box,'fs-war-order-status');box.insertBefore(orderStatus,strategyBox);make('strong','Leadership orders',orderStatus);const orderCount=make('small','Awaiting verified orders',orderStatus,'sx-caption');const openOrders=button('Review orders',orderStatus,()=>{if(!live()||!data?.summary)return;commands.open=true;commands.scrollIntoView?.({block:'nearest'});});openOrders.disabled=true;
 const controls=make('div',null,box,'fs-command-controls');controls.hidden=true;make('h3','Member actions',controls);
 const filters=make('div',null,controls,'sx-tabs'),filterButtons=[];
 const prefs=fsViewState('war-command',()=>({filter:'all',query:'',expanded:new Set(),strategy:new Set(),limit:25}));let data=null,busy=false,mutating=false,last=0,filter=prefs.filter,query=prefs.query,chainClock=null,limit=prefs.limit;
 const expandedMembers=prefs.expanded,expandedStrategy=prefs.strategy;
 for(const [k,l] of [['all','All'],['attack','Attack'],['turtle','Turtle'],['travel','Travel'],['hold','Hold'],['unknown','Unknown'],['exposed','Exposed']]){
  const b=button(l,filters,()=>{filter=k;limit=25;drawMembers()});filterButtons.push([k,b]);
 }
 const search=make('input',null,controls);search.type='search';search.placeholder='Find member';search.style.width='100%';search.setAttribute('aria-label','Find war member');search.value=query;const searchUI=fsSearchControl(search);fsDebouncedSearch(search,()=>{query=search.value.toLowerCase().trim();limit=25;drawMembers()},()=>live());
 const count=make('p','',controls,'sx-caption');const list=make('div',null,box,'fs-stacking-members fs-scan-list');
 const auth=session.token,playerId=verified.id,warId=verified.war.warId,epoch=featureEpoch;
 const live=()=>box.isConnected&&!panel.hidden&&!document.hidden&&!usualWarView&&session?.token===auth&&session.expires>Date.now()&&verified?.id===playerId&&verified?.war?.warId===warId&&warMode(verified.war)==='war'&&featureEpoch===epoch&&canViewWarCommand(verified);
 const nameFor=id=>data?.members?.find(m=>m.id===id)?.name||String(id??'Unknown');
 function drawMembers(){
  if(!live())return;
  for(const el of list.querySelectorAll('details[data-player]')){const id=Number(el.dataset.player);if(el.open)expandedMembers.add(id);else expandedMembers.delete(id);}
  list.replaceChildren();controls.hidden=!data?.summary;if(!data?.summary)return;
  const rank={turtle:0,attack:1,travel:2,hold:3,unknown:4};
  const exposed=m=>m.repeatedAttackers?.length>0&&['okay','abroad'].includes(String(m.state).toLowerCase());
  const filterCounts={all:data.members.length,exposed:data.members.filter(exposed).length,...data.summary.orders};
  for(const [k,tile] of actionTiles){tile.disabled=false;tile.setAttribute('aria-pressed',String(filter===k));}
  for(const [k,b] of filterButtons){b.setAttribute('aria-pressed',String(filter===k));b.textContent=({all:'All',attack:'Attack',turtle:'Turtle',travel:'Travel',hold:'Hold',unknown:'Unknown',exposed:'Exposed'})[k]+' ('+(filterCounts[k]??0)+')';}
  const members=data.members.filter(m=>(!query||String(m.name).toLowerCase().includes(query)||String(m.id).includes(query))&&(filter==='all'||filter==='exposed'&&exposed(m)||filter===m.order)).sort((a,b)=>Number(exposed(b))-Number(exposed(a))||Number(b.online)-Number(a.online)||(rank[a.order]??9)-(rank[b.order]??9)||(b.energy??-1)-(a.energy??-1));
  prefs.filter=filter;prefs.query=query;prefs.limit=limit;count.textContent=members.length+' of '+data.members.length+' members';
  for(const m of members.slice(0,limit)){
   const card=make('details',null,list,'sx-card fs-war-target fs-command-member');fsRememberRow(card,m.id,expandedMembers);
   card.classList.add('fs-player-card');
   const h=fsPlayerSummary(card,String(m.name||m.id)+(m.skull?' [Skull]':''),adviceLabel(m.order)+(exposed(m)?' | Exposed':''),Number.isFinite(m.energy)?fmt(m.energy)+' E':'Energy unknown',(m.online?'Online | ':'')+(m.state||'Unknown'),exposed(m)?'danger':m.order==='attack'?'good':m.order==='unknown'?'unknown':'neutral');
   h.querySelector('.fs-player-status').style.color=adviceColor(m.order);
   const who=h.querySelector('.fs-war-roster-identity'),stat=h.querySelector('.fs-war-roster-stat');const drug=Number.isFinite(m.drugReadyAt)?m.drugReadyAt<=Date.now()?'Ready':warTime(m.drugReadyAt):'Unknown';const cd=make('small','Drug: '+drug,stat,'sx-caption fs-war-member-cd');cd.dataset.tone=Number.isFinite(m.drugReadyAt)?m.drugReadyAt<=Date.now()?'good':'warn':'unknown';if(Number.isFinite(m.targetCount))make('small',m.targetCount+' potential targets',who,'sx-caption');if(m.override)make('small','Order: '+m.override.label,who,'sx-caption fs-war-member-order');if(Number.isFinite(m.nextTargetAt)&&m.order!=='attack')make('small','Next target: '+warTime(m.nextTargetAt),stat,'sx-caption');
   fsLazyDetails(card,live,()=>{
   make('p',(m.skull?'Black Skull | ':'')+(m.online?'Online | ':'')+(m.state||'Unknown')+' | '+(m.location||'Unknown location'),card,'sx-caption');
   link('Torn profile','profiles.php?XID='+m.id,card);
   const grid=make('div',null,card,'fs-stacking-grid');
   for(const [l,v] of [['Energy',Number.isFinite(m.energy)?fmt(m.energy)+' E':'Unknown'],['Drug CD',Number.isFinite(m.drugReadyAt)?m.drugReadyAt<=Date.now()?'Ready':warTime(m.drugReadyAt):'Unknown'],['Targets',String(m.targetCount??'--')]]){
    const t=make('div',null,grid);make('small',l,t,'sx-caption');make('strong',v,t);
   }
   make('p',m.reason,card,'sx-caption');
   if(m.override)make('p','Leadership: '+m.override.label+' | '+(m.override.expiresAt===null?'Until cancelled':stamp(m.override.expiresAt)),card,'sx-caption');
   if(m.repeatedAttackers?.length){const w=make('p',m.repeatedAttackers.map(a=>a.name+' ('+a.hits+')').join(', ')+' | repeated successful incoming hits in 5 minutes',card,'sx-caption');w.style.color='#f87171';}
   if(m.defence){make('p','Revives: '+(m.defence.reviveSetting||'Unknown')+' | Medical cooldown at scan: '+(Number.isSafeInteger(m.medicalCooldown)?Math.ceil(m.medicalCooldown/60)+' min':'Unknown')+(m.defence.activeDuty?' | Active assignment/duty':''),card,'sx-caption');for(const a of m.defence.incomingFlights||[])make('p','Incoming '+a.name+' | '+stamp(a.earliest)+' to '+stamp(a.latest),card,'sx-caption');}
   if(Number.isFinite(m.nextTargetAt))make('p','Next possible target: '+warTime(m.nextTargetAt),card,'sx-caption');
   if(m.targets?.length){const d=make('details',null,card);make('summary','Top '+m.targets.length+' favourable targets',d);for(const t of m.targets)if(validId(t.id)){const r=make('div',null,d,'sx-row');link(String(t.name||t.id),'profiles.php?XID='+t.id,r);make('span',t.classification+' | '+t.finish,r,'sx-caption');}}
   if(m.order==='travel'||m.order==='turtle'){
    if(m.offensive?.length)make('p','Offensive: '+m.offensive.map(x=>x.name+' ('+x.targets+')').join(', '),card,'sx-caption');
    if(m.defensive?.length)make('p','Clear at scan: '+m.defensive.join(', ')+' (member must select eligible flight)',card,'sx-caption');
    else if(!m.travelComplete)make('p','Destination coverage incomplete.',card,'sx-caption');
   }
   if(!Number.isFinite(m.energy))make('p','No fresh shared energy data.',card,'sx-caption');
   });
  }
  fsMoreRows(list,members.length,limit,()=>{limit+=25;drawMembers();});if(!members.length)make('p','No members match.',list,'sx-caption');
 }
 function drawStrategy(){
  for(const el of strategyBox.querySelectorAll('details[data-command-section]')){if(el.open)expandedStrategy.add(el.dataset.commandSection);else expandedStrategy.delete(el.dataset.commandSection);}
  // Move shared recommendation controls out before replacing strategy content; preserve their listeners.
  box.insertBefore(distribution,commands);strategyBox.replaceChildren();chainClock=null;const d=data?.strategy;
  function detail(key,label){const el=make('details',null,strategyBox,'sx-card');el.dataset.commandSection=key;make('summary',label,el);el.open=expandedStrategy.has(key);return el;}
  if(!d){make('p','Strategic assessment unavailable. Updated shared worker required.',strategyBox,'sx-caption');return;}
  const n=v=>Number.isFinite(v)?fmt(v):'Unknown',signed=v=>Number.isFinite(v)?(v>0?'+':'')+fmt(v):'Unknown';
  const colours={hold:'#94a3b8',defensive:'#f87171',suppression:'#c084fc',chain:'#fbbf24',recovery:'#fbbf24',push:'#4ade80',balanced:'#38bdf8'};
  make('small','Automatic strategic assessment',strategyBox,'sx-caption');const title=make('h2',d.label,strategyBox,'sx-title');title.style.color=colours[d.posture]||'#94a3b8';
  make('p','Confidence: '+d.confidence+' | '+d.effective.source,strategyBox,'sx-caption');
  const reasoning=make('ul',null,strategyBox,'fs-command-reasons fs-decision-list');for(const reason of d.reasons)make('li',reason,reasoning);
  if(d.override){
   const card=make('div',null,strategyBox,'sx-card');make('strong','Active faction-wide order: '+d.override.label,card);
   make('p',d.override.reason+' | '+nameFor(d.override.actor)+' | '+(d.override.expiresAt===null?'Until cancelled':stamp(d.override.expiresAt)),card,'sx-caption');
   make('p',d.scopedOverrides+' other active scoped order(s); newer matching orders take precedence for individual members.',card,'sx-caption');
  }else if(d.scopedOverrides)make('p',d.scopedOverrides+' active scoped order(s). Individual recommendations reflect their effective orders.',strategyBox,'sx-caption');
  const scoreChart=fsVisualBars(strategyBox,'Official score',[['Our faction',d.score?.ours,'#38bdf8'],['Opposition',d.score?.theirs,'#f87171']],n);scoreChart.classList.add('fs-war-live-score');strategyBox.insertBefore(scoreChart,reasoning);const gapRow=make('div',null,scoreChart,'fs-war-score-gap');make('span','Score difference',gapRow);const gap=make('strong',signed(d.score?.gap),gapRow);gap.style.color=!Number.isFinite(d.score?.gap)?'#94a3b8':d.score.gap>=0?'#4ade80':'#f87171';make('small',d.score?'Observed '+stamp(d.score.at):'No fresh official score observation.',scoreChart,'sx-caption');
  const pace=make('section',null,strategyBox,'sx-card fs-command-momentum');make('h3','Observed score momentum',pace);
  if(!d.pace.length)make('small','No comparable score observations',pace,'sx-caption');
  for(const p of d.pace){const board=fsSignedBars(pace,p.minutes+' min',[['Ours',p.ours,'#38bdf8'],['Enemy',p.theirs,'#f87171']],n);make('small','Net '+signed(p.net)+(Number.isFinite(p.from)&&Number.isFinite(p.to)?' | '+stamp(p.from)+' to '+stamp(p.to):''),board,'sx-caption');}
  make('small','Separate lookback windows; not consecutive periods.',pace,'sx-caption');
  const chain=make('div',null,strategyBox,'sx-card fs-command-chain');make('h4','Faction chain',chain);
  if(d.chain){const chainGrid=make('div',null,chain,'sx-grid');for(const [l,v] of [['Observed hits',d.chain.count],['Next milestone',d.chain.next],['Hits remaining',d.chain.nextIn]])fsMetricCard(chainGrid,l,n(v),{labelTag:'small'});if(Number.isFinite(d.chain.count)&&Number.isFinite(d.chain.next)&&d.chain.next>0)fsVisualTrack(chain,d.chain.count,d.chain.next,'#38bdf8');chainClock=make('p','',chain,'sx-caption');make('p','Observed '+stamp(d.chain.at)+' | Check Torn directly before a chain-critical action.',chain,'sx-caption');}
  else make('p','Chain data unavailable. Check Torn directly.',chain,'sx-caption');
  strategyBox.insertBefore(chain,pace);
  const g=make('div',null,strategyBox,'sx-grid fs-command-priority-metrics'),o=d.opportunities;
  for(const [label,v] of [['Immediate targets',o.immediateTargets],['Effective attack-ready',o.attackReady],['Specialist coverage gaps',o.specialistGaps],['Repeated-hit exposure',o.exposed]]){
   const t=make('div',null,g,'sx-card');make('small',label,t,'sx-caption');make('strong',typeof v==='string'?v:n(v),t,'sx-number');
  }
  strategyBox.insertBefore(g,reasoning);strategyBox.insertBefore(distribution,reasoning);
  const outlook=detail('outlook','Further tactical opportunities');make('p','Immediate hitters: '+n(o.immediateHitters),outlook);fsVisualBars(outlook,'Conditional targets',[['30 min',o.conditional30,'#38bdf8'],['60 min',o.conditional60,'#38bdf8'],['120 min',o.conditional120,'#38bdf8']],n);make('small','Overlapping horizons, not additive.',outlook,'sx-caption');if(navigate&&canViewWarReadiness(verified)){const shortcuts=make('div',null,strategyBox,'fs-war-command-shortcuts');for(const [label,section,view] of [['Tactical windows','command','tactical'],['Enemy matchups','enemy','matchups'],['Black Skull planning','skulls','skulls'],['Faction contribution','contribution','factionContribution']]){const b=button(label,shortcuts,()=>{if(live()&&canViewWarReadiness(verified))navigate(section,view);});b.setAttribute('aria-label','Open '+label);}strategyBox.insertBefore(shortcuts,reasoning);}
  if(d.risks.length){const risks=detail('risks','Risks and evidence gaps ('+d.risks.length+')');risks.open=true;risks.classList.add('fs-command-critical-risks');const warnings=make('ul',null,risks,'fs-decision-list fs-decision-warnings');for(const r of d.risks)make('li',r,warnings);strategyBox.insertBefore(risks,reasoning);}
  if(d.suggestedOrder&&!d.override){const review=button('Review suggested order',strategyBox,()=>{
   if(!live()||!data?.strategy||data.strategy.suggestedOrder!==d.suggestedOrder)return;
   order.value=d.suggestedOrder;scope.value=d.suggestedOrder==='suppression'?'skulls':'all';scope.onchange();reason.value=d.reasons.join(' ').slice(0,180);start.value='';duration.value='30';confirm.checked=false;commands.open=true;commands.scrollIntoView?.({block:'nearest'});message.textContent='Draft only. Review the scope, duration and reason, then confirm if appropriate.';
  });strategyBox.insertBefore(review,reasoning);}
  const method=detail('method','Data sources and limitations');make('p',d.method,method,'sx-caption');updateChainClock();
 }
 function updateChainClock(){
  const c=data?.strategy?.chain;if(!chainClock||!c)return;
  const age=Date.now()-c.at,remaining=Math.max(0,c.timeout-Math.floor(age/1000));
  chainClock.textContent=age<0||age>120000?'Stale observation - verify in Torn.':c.cooldown>0?'Cooldown at observation - verify current status.':c.count===0?'Inactive at observation.':remaining>0?'Estimated remaining: '+Math.floor(remaining/60)+'m '+String(remaining%60).padStart(2,'0')+'s':'Timer estimate elapsed - verify in Torn; chain break not confirmed.';
 }
 function draw(){
  if(!live()||!data?.summary)return;const t=data.summary;drawStrategy();
  for(const k of ['attack','turtle','travel','hold','unknown'])fields[k].textContent=String(t.orders[k]??0);
  fields.energy.textContent=Number.isFinite(t.energy)?fmt(t.energy)+' E':'Unknown';fields.online.textContent=String(t.online);fields.exposed.textContent=String(t.exposed);
  meta.textContent='Updated '+stamp(data.asOf)+' | Energy coverage '+t.energyKnown+'/'+t.members+' | '+t.overridden+' overridden'+(data.historyTruncated?' | History sample truncated':'');
  const chosen=member.value;member.replaceChildren();const first=make('option','Choose member',member);first.value='';
  for(const m of [...data.members].sort((a,b)=>String(a.name).localeCompare(String(b.name)))){const o=make('option',String(m.name||m.id),member);o.value=String(m.id);}member.value=chosen;
  audit.replaceChildren();make('h4','Active / scheduled orders',audit);
  const active=data.activeOrders||[];ordersTitle.textContent='Leadership orders ('+active.length+' active / scheduled)';orderCount.textContent=active.length?active.length+' active / scheduled | '+t.overridden+' overridden':'Automatic recommendations active';openOrders.disabled=false;issue.disabled=false;
  for(const o of active){
   const r=make('div',null,audit,'sx-card fs-war-active-order');make('strong',o.order.toUpperCase()+' | '+(o.scope==='member'?nameFor(o.player):o.scope),r);make('p',o.reason,r);const info=make('div',null,r,'fs-war-order-grid');for(const [label,value] of [['Issued by',nameFor(o.actor)],['Start (TCT)',stamp(o.startAt)],['Expiry',o.expiresAt===null?'Until cancelled':stamp(o.expiresAt)]]){const cell=make('div',null,info);make('small',label,cell,'sx-caption');make('strong',value,cell);}
   button('Cancel order',r,()=>{if(live()&&window.confirm('Cancel this leadership order?'))void mutate({type:'cancel',id:o.id})});
  }
  if(!active.length)make('p','Automatic recommendations active.',audit,'sx-caption');
  const history=make('details',null,audit);make('summary','Order history',history);history.open=!!prefs.orderHistory;history.addEventListener('toggle',()=>{if(history.isConnected)prefs.orderHistory=history.open;});
  for(const o of data.orders||[]){make('p',stamp(o.createdAt)+' | '+nameFor(o.actor)+' | '+o.order+' | '+o.reason+(o.cancelledAt?' | Cancelled by '+nameFor(o.cancelledBy):''),history,'sx-caption');}
  drawMembers();
 }
 async function load(){
  if(busy||mutating||!live())return;busy=true;last=Date.now();refresh.disabled=true;
  try{const r=await v3('war-command-centre','GET',auth);if(!live())return;if(r?.phase?.warId!==warId||!r.summary||!Array.isArray(r.members))throw warProjectionError(r,warId);data=r;draw();}
  catch(e){if(live()){data=null;box.insertBefore(distribution,commands);strategyBox.replaceChildren();emptyState(strategyBox,'Command intelligence unavailable',warLoadError(e));chainClock=null;drawMembers();audit.replaceChildren();ordersTitle.textContent='Leadership orders (unavailable)';orderCount.textContent='Orders unavailable';openOrders.disabled=true;issue.disabled=true;for(const f of Object.values(fields))f.textContent='--';for(const tile of actionTiles.values()){tile.disabled=true;tile.setAttribute('aria-pressed','false');}meta.textContent=warLoadError(e);}}
  finally{busy=false;refresh.disabled=false;}
 }
 async function mutate(payload){
  if(!live()||mutating||busy||!data?.summary)return;mutating=true;issue.disabled=true;
  try{await v3('war-overrides','PUT',auth,{warId,...payload});if(!live())return;message.textContent='Order saved. Members receive the change on their next refresh.';confirm.checked=false;data=null;void pollWarAdvice(true);}
  catch(e){if(live())message.textContent=e.message||'Order not saved';}
  finally{mutating=false;issue.disabled=!data?.summary;if(live())void load();}
 }
 function mutateIssue(){
  if(!confirm.checked||!order.value||!reason.value.trim()||scope.value==='member'&&!member.value){message.textContent='Choose order, target scope and reason, then confirm.';return;}
  const startAt=start.value?Date.parse(start.value+'Z'):null;if(start.value&&!Number.isFinite(startAt)){message.textContent='Invalid TCT start.';return;}
  return mutate({type:'issue',order:order.value,scope:scope.value,player:scope.value==='member'?Number(member.value):null,minutes:duration.value==='manual'?null:Number(duration.value),reason:reason.value.trim(),startAt});
 }
 make('p','Recommendations are advisory. Energy may be unknown or stale; no attack, flight or medical action is automated.',box,'sx-caption');
 void load();return {tick:()=>{if(live()){updateChainClock();if(Date.now()-last>=60000)void load();}}};
}
function warLoadError(e){
 if(e?.status===401)return 'Faction session expired. Reconnect in account settings.';
 if(e?.status===403)return 'Your verified role does not have access to this section.';
 if(e?.status===404)return 'Endpoint or selected player unavailable. Check the shared Worker deployment.';
 if(e?.status===429)return 'Request limit reached. Retry shortly.';
 if(e?.status>=500)return 'Faction Worker could not load this data (HTTP '+e.status+'). Retry after checking the Worker.';
 if(e?.code==='war-changed')return 'The server has a different or unverified ranked war. Refresh your faction connection.';
 if(e?.code==='projection-missing')return 'The Worker returned incomplete intelligence. Check its deployment and collection status.';
 if(/timed out/i.test(e?.message||''))return 'Request timed out. Retry using Refresh.';
 if(/cross-origin|native transport|native cross-origin/i.test(e?.message||''))return 'Native HTTP connection failed. Check Torn PDA or userscript permissions.';
 return 'Could not load verified intelligence. Refresh to retry.';
}
function warEvidenceNote(r){
 const names={'opponent-roster':'opponent roster','command-room':'shared command room',scouter:'FFScouter estimates','scouter-not-configured':'FFScouter key not configured on Worker','scouter-collection-failed':'FFScouter collection failed','scouter-awaiting-collection':'awaiting first FFScouter collection','scouter-attempt':'FFScouter collection status',flights:'flight estimates','travel-coverage':'roster coverage'};
 const issues=Array.isArray(r?.unavailable)?r.unavailable.map(x=>names[x]).filter(Boolean):[];
 return issues.length?' | Unavailable: '+issues.join(', '):'';
}
function warProjectionError(r,warId){
 return Object.assign(Error('Invalid war intelligence response'),{code:r?.phase?.warId!==warId?'war-changed':'projection-missing'});
}
function renderWarComparison(parent,navigate){
 const box=make('section',null,parent,'sx-card fs-war-comparison');
 const {bar:header,refresh}=fsToolbar(box,'Opposition overview',()=>void load(true));
 const meta=make('small','Loading opposition...',box,'sx-caption');
 const content=make('div',null,box),supplement=make('div',null,box,'fs-compare-supplement');loadingState(content,'Reading comparison',true);
 const auth=session.token,player=verified.id,warId=verified.war.warId,epoch=featureEpoch;
 let busy=false,last=0,extrasBusy=false,extrasAt=0,extraSerial=0;
 const opponentId=verified.war.opponentId;
 const expanded=new Set();
 function detail(key,label){const el=make('details',null,content,'sx-card');el.dataset.comparisonSection=key;make('summary',label,el);el.open=expanded.has(key);return el;}
 const live=()=>box.isConnected&&!panel.hidden&&!document.hidden&&!usualWarView&&session?.token===auth&&session.expires>Date.now()&&verified?.id===player&&verified?.war?.warId===warId&&featureEpoch===epoch&&canViewWarReadiness(verified)&&['preparing','stacking','war'].includes(warMode(verified.war));
 const number=n=>Number.isFinite(n)?new Intl.NumberFormat('en-GB',{notation:'compact',maximumFractionDigits:2}).format(n):'Unknown';
 const ratio=(n,d)=>Number.isFinite(n)&&Number.isFinite(d)&&d>0?n+' / '+d:'Unknown';
 function go(view,section='enemy'){if(live()&&navigate)navigate(section,view);}
 function compareRow(host,label,ours,theirs,format=number){const line=make('div',null,host,'sx-row fs-compare-score-row');line.style.cssText='display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr) minmax(0,1fr);gap:4px;text-align:center';const left=make('strong',format(ours),line);left.style.color='#38bdf8';make('small',label,line,'sx-caption');const right=make('strong',format(theirs),line);right.style.color='#f87171';return line;}
 function draw(r){
  for(const el of content.querySelectorAll('details[data-comparison-section]')){if(el.open)expanded.add(el.dataset.comparisonSection);else expanded.delete(el.dataset.comparisonSection);}
  content.replaceChildren();
  const c=r.comparison,a=c.ours,b=c.theirs;
  const overview=make('div',null,content,'sx-card fs-compare-overview');
  const names=make('div',null,overview,'sx-row');const oursName=make('strong','Our faction',names);oursName.style.color='#38bdf8';const enemyName=make('strong',verified.war.opponentName||'Opposition',names);enemyName.style.color='#f87171';
  compareRow(overview,'Observed roster',a.rosterFresh?a.count:null,b.rosterFresh?b.count:null);
  compareRow(overview,'Online / known',a.rosterFresh&&a.activityKnown>0?ratio(a.online,a.activityKnown):'Unknown',b.rosterFresh&&b.activityKnown>0?ratio(b.online,b.activityKnown):'Unknown',String);
  compareRow(overview,'BSE coverage',a.rosterFresh?ratio(a.bse.known,a.count):'Unknown',b.rosterFresh?ratio(b.bse.known,b.count):'Unknown',String);
  const onlinePct=side=>side.rosterFresh&&Number.isFinite(side.online)&&Number.isFinite(side.activityKnown)&&side.activityKnown>0?100*side.online/side.activityKnown:null;
  fsVisualBars(overview,'Online among known members',[['Our faction',onlinePct(a),'#38bdf8'],['Opposition',onlinePct(b),'#f87171']],v=>Math.round(v)+'%',100);
  if(navigate)button('View enemy roster',overview,()=>go('enemies'));
  const summary=make('div',null,content,'sx-card fs-compare-hero');make('h3','Strength at a glance',summary);
  for(const [key,label] of [['bse','Estimated battle stats (BSE)'],['bss','Public battle-stat score (BSS)']]){
   const ours=a[key],enemy=b[key],complete=a.rosterFresh&&b.rosterFresh&&a.count>0&&b.count>0&&ours.known===a.count&&enemy.known===b.count&&Number.isFinite(ours.total)&&Number.isFinite(enemy.total);
   const group=make('div',null,summary,'fs-compare-metric');make('strong',label,group);
   const max=Math.max(1,ours.total||0,enemy.total||0);
   for(const [side,metric,roster,colour] of [['Ours',ours,a,'#38bdf8'],['Enemy',enemy,b,'#f87171']]){
    const line=make('div',null,group,'fs-compare-line');make('small',side,line);const track=make('div',null,line,'fs-compare-track');const fill=make('div',null,track);fill.style.background=colour;fill.style.width=Number.isFinite(metric.total)?(metric.total/max*100)+'%':'0%';make('strong',number(metric.total),line);
    if(metric.known!==roster.count||!roster.rosterFresh)make('small',side+' '+ratio(metric.known,roster.count)+' known',group,'sx-caption');
   }
   if(complete&&ours.total>0&&enemy.total>0){const larger=Math.max(ours.total,enemy.total),smaller=Math.min(ours.total,enemy.total);make('small',ours.total===enemy.total?'Equal observed totals':(enemy.total>ours.total?'Enemy':'Ours')+' '+(larger/smaller).toFixed(2)+'x observed total',group,'fs-compare-insight');}
   else{const warning=make('small','Partial coverage',group,'sx-caption');warning.title='Coverage incomplete; no reliable total-strength ratio';}
  }
  const grid=make('div',null,content,'sx-grid');
  for(const [label,side] of [['Our faction',a],['Opposition',b]]){
   const card=make('div',null,grid,'sx-card');make('strong',label,card);
   make('div',number(side.count),card,'sx-number');make('small','Roster observed'+(side.rosterFresh?'':' (stale / unavailable)'),card,'sx-caption');
   make('small','BSE '+ratio(side.bse.known,side.count)+' | BSS '+ratio(side.bss.known,side.count),card,'sx-caption');
   make('small','Online '+(side.activityKnown>0?ratio(side.online,side.activityKnown)+' known':'Unknown'),card,'sx-caption');
  }
  const rosterDetail=detail('roster','Roster and data coverage');rosterDetail.append(grid);
  make('p','Observed members only. Coverage may be incomplete; do not compare raw totals without checking the denominators.',rosterDetail,'sx-caption');
  const table=make('div',null,content,'fs-war-comparison-table');
  const row=(label,our,their,heading=false)=>{
   const line=make('div',null,table,'sx-row');line.style.cssText='display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr) minmax(0,1fr);gap:6px;overflow-wrap:anywhere';
   for(const v of [label,our,their])make(heading?'strong':'span',v,line,heading?'sx-caption':'');
  };
  row('Strength metric','Ours','Enemy',true);
  for(const [key,label] of [['bse','Estimated BSE'],['bss','Public BSS'],['best','Best available total']]){
   row(label,number(a[key].total),number(b[key].total));
   row('Coverage',ratio(a[key].known,a.count),ratio(b[key].known,b.count));
  }
  const full=detail('stats','Detailed strength statistics');full.append(table);
  for(const [key,label] of [['exact','Verified total'],['bse','Estimated BSE'],['bss','Public BSS'],['bestBss','Best available BSS']]){
   make('h4',label,full);compareRow(full,'Total',a[key].total,b[key].total);compareRow(full,'Known',a[key].known,b[key].known);
   if(key==='bse'||key==='bss'){compareRow(full,'Average',a[key].mean,b[key].mean);compareRow(full,'Median',a[key].median,b[key].median);}
  }
  const dist=make('section',null,content,'sx-card fs-strength-distribution');
  make('h3','Strength distribution',dist);chartKey(dist,[['Our faction','#38bdf8'],['Opposition','#f87171']]);
  make('small','Share of members with known strength | counts shown',dist,'sx-caption');
  for(let i=0;i<a.distribution.length;i++){
   const l=make('div',null,dist,'fs-compare-distribution');make('span',a.distribution[i].label,l);
   const bars=make('div',null,l,'fs-compare-distribution-bars');
   for(const [side,colour] of [[a,'#38bdf8'],[b,'#f87171']]){
    const count=side.distribution[i].count,bar=make('div',null,bars,'fs-compare-dist-line');
    const known=side.rosterFresh&&Number.isFinite(side.best.known)&&side.best.known>0&&Number.isFinite(count);
    const p=fsVisualTrack(bar,known?count:null,known?side.best.known:null,colour);
    make('small',known?String(count):'?',bar);bar.title=(side===a?'Our':'Enemy')+' '+side.distribution[i].label+': '+(known?count+' / '+side.best.known:'Unknown');
   }
  }
  make('small','Unknown strength (ours / enemy): '+number(a.unknownStrength)+' / '+number(b.unknownStrength),dist,'sx-caption');
  content.insertBefore(dist,rosterDetail);
  const strongest=detail('strongest','Strongest observed members');
  for(const [label,side] of [['Our faction',a],['Opposition',b]]){
   make('h4',label,strongest);
   for(const p of side.strongest){
    const l=make('div',null,strongest,'sx-row');link(p.name,'profiles.php?XID='+p.id,l);
    make('span',number(p.bestTotal)+(p.exact!==null?' exact':' est.'),l,'sx-caption');
   }
   if(!side.strongest.length)make('p','No usable intelligence.',strongest,'sx-caption');
  }
  const m=c.regularMatchups,coverage=make('div',null,content,'fs-war-action-list');make('h3','Target coverage',coverage);
  const counts=[m.enemiesWithEstimatedFavourable,m.potentialHeavyTargets,m.unresolved];
  if(b.rosterFresh&&Number.isFinite(b.count)&&b.count>0&&counts.every(n=>Number.isFinite(n)&&n>=0)&&counts.reduce((x,y)=>x+y,0)===b.count){
   const track=make('div',null,coverage,'fs-war-coverage-track');track.setAttribute('aria-label','Estimated regular coverage '+counts[0]+', potential heavy targets '+counts[1]+', unresolved '+counts[2]);
   for(const [i,colour] of ['#4ade80','#fbbf24','#64748b'].entries()){const segment=make('div',null,track);segment.style.background=colour;segment.style.width=counts[i]/b.count*100+'%';}
  }
  const tiles=make('div',null,coverage,'fs-war-coverage-labels');
  for(const [label,n,colour,section,view] of [['Regular targets',b.rosterFresh?counts[0]:null,'#4ade80','enemy','matchups'],['Potential heavy targets',b.rosterFresh?counts[1]:null,'#fbbf24','skulls','skulls'],['Unresolved matchups',b.rosterFresh?counts[2]:null,'#94a3b8','enemy','matchups']]){const tile=make(navigate?'button':'div',null,tiles,'fs-war-coverage-tile');if(navigate){tile.type='button';tile.onclick=()=>{if(live())navigate(section,view)};}const v=make('strong',number(n),tile);v.style.color=colour;make('span',label,tile,'sx-caption');}
  const coverageDetail=detail('heavy','Provisional heavy-hitter coverage');
  const coverageGrid=make('div',null,coverageDetail,'sx-grid');
  for(const [label,n] of [['Our Black Skulls',a.skulls],['Our regular members',a.regulars],['Enemies with estimated favourable regular matchup',b.rosterFresh?m.enemiesWithEstimatedFavourable:null],['Potential heavy targets',b.rosterFresh?m.potentialHeavyTargets:null],['Unresolved enemy matchups',b.rosterFresh?m.unresolved:null],['Regulars with known strength',m.knownRegulars]]){
   const t=make('div',null,coverageGrid,'sx-card');make('small',label,t,'sx-caption');make('strong',number(n),t,'sx-number');
  }
  content.insertBefore(coverage,rosterDetail);
  if(a.skulls===0)make('small','No Black Skulls classified',coverage,'sx-caption');
  // Keep the overview above supporting disclosures, with independent data loading.
  content.insertBefore(supplement,rosterDetail);
  const evidence=detail('sources','Data sources and limitations');
  make('p','Aggregate estimates are not win probabilities. Estimate-only coverage, not confirmed wins, historical evidence or target reservations. '+c.method,evidence,'sx-caption');
  make('p','Stale estimates excluded: ours '+a.staleEstimates+' | enemy '+b.staleEstimates+'. Roster observations: '+(a.rosterAt?stamp(a.rosterAt):'Unknown')+' / '+(b.rosterAt?stamp(b.rosterAt):'Unknown'),evidence,'sx-caption');
 }
 async function loadExtras(force=false){
  if(!live()||extrasBusy||!force&&Date.now()-extrasAt<300000)return;
  extrasBusy=true;extrasAt=Date.now();const serial=++extraSerial;
  supplement.replaceChildren();
  const activityCard=make('section',null,supplement,'sx-card'),historyCard=make('section',null,supplement,'sx-card');
  const activityHead=make('div',null,activityCard,'sx-row');make('strong','Peak activity (7 days)',activityHead);if(navigate)button('Heatmaps',activityHead,()=>go('activity'));
  const activityBody=make('div',null,activityCard);loadingState(activityBody,'Loading activity');
  const historyHead=make('div',null,historyCard,'sx-row');make('strong','Recent enemy wars',historyHead);if(navigate)button('War history',historyHead,()=>go('opponentHistory'));
  const historyBody=make('div',null,historyCard);loadingState(historyBody,'Loading history');
  const valid=r=>live()&&serial===extraSerial&&r?.phase?.warId===warId&&r.phase.opponentId===opponentId;
  const current=()=>live()&&serial===extraSerial;
  try{await Promise.all([
   (async()=>{try{
    const r=await v3('war-activity?days=7&side=all&group=all','GET',auth);
    if(!current())return;if(!valid(r)||!Array.isArray(r.activity?.groups))throw warProjectionError(r,warId);
    const groups=r.activity.groups,metric=fsPreferredActivityMetric(groups,'all'),names={scannerScore:'FFScouter score',online:'Torn online %',recent:'Recent action %',attacks:'Captured attacks'};
    activityBody.replaceChildren();make('small',(names[metric]||metric)+' | TCT',activityBody,'sx-caption');
    const grid=make('div',null,activityBody,'sx-grid');
    for(const [key,label,colour] of [['friendly','Ours','#38bdf8'],['enemy','Enemy','#f87171']]){
     const series=groups.find(g=>g.key===key)?.series||[],peaks=fsPeakActivityHours(series,metric),cell=make('div',null,grid);
     const h=make('strong',label,cell);h.style.color=colour;
     if(!peaks.length)make('small','Insufficient data',cell,'sx-caption');
     for(const p of peaks){const row=make('div',null,cell,'sx-row');make('strong',String(p.hour).padStart(2,'0')+':00',row);make('small',number(p.value)+(['online','recent'].includes(metric)?'%':''),row,'sx-caption');}
    }
   }catch(e){if(current()){activityBody.replaceChildren();make('small','Activity unavailable',activityBody,'sx-caption');}}})(),
   (async()=>{try{
    const r=await v3('war-opponent-history','GET',auth);
    if(!current())return;if(!valid(r))throw warProjectionError(r,warId);
    historyBody.replaceChildren();const h=r.history;
    if(!h){make('small','Awaiting official history',historyBody,'sx-caption');return;}
    if(h.opponentId!==opponentId||!Array.isArray(h.wars)||!Number.isFinite(h.at))throw warProjectionError(r,warId);
    const wars=h.wars,{wins,losses,unknown,rate}=fsOpponentResults(wars);
    const grid=make('div',null,historyBody,'fs-visual-ring-grid');warVisualMeasure(grid,'Win rate',wins,wins+losses,rate===null?'Unknown':rate+'%','#4ade80');fsMetricCard(grid,'Wins / losses',wins+' / '+losses,{labelTag:'small'});
    const form=make('div',null,historyBody,'fs-war-form');form.setAttribute('aria-label','Recent results, newest first');
    for(const w of wars.slice(0,10)){const mark=make('span',w.result==='win'?'W':w.result==='loss'?'L':'?',form);mark.dataset.result=w.result||'unknown';mark.title=(w.opponentName||'Faction #'+w.opponentId)+' | '+(w.result||'unknown');}
    make('small','Latest '+wars.length+' completed wars'+(unknown?' | '+unknown+' unverified':''),historyBody,'sx-caption');
    if(h.at<Date.now()-3600000)make('small','Stale history',historyBody,'sx-caption');
    for(const w of wars.slice(0,3)){const row=make('div',null,historyBody,'sx-row');link(w.opponentName||'Faction #'+w.opponentId,'factions.php?step=profile&ID='+w.opponentId,row);const result=make('strong',w.result==='win'?'W':w.result==='loss'?'L':'?',row);result.style.color=w.result==='win'?'#4ade80':w.result==='loss'?'#f87171':'#94a3b8';result.setAttribute('aria-label',w.result==='win'?'Win':w.result==='loss'?'Loss':'Unknown result');make('small',number(w.score)+' : '+number(w.against),row,'sx-caption');}
    if(!wars.length)make('small','No completed wars returned',historyBody,'sx-caption');
   }catch(e){if(current()){historyBody.replaceChildren();make('small','History unavailable',historyBody,'sx-caption');}}})()
  ]);}finally{if(serial===extraSerial)extrasBusy=false;}
 }
 async function load(force=false){
  if(busy||!live())return;busy=true;last=Date.now();refresh.disabled=true;
  try{const r=await v3('war-comparison','GET',auth);if(!live())return;if(r?.phase?.warId!==warId||!r.comparison)throw warProjectionError(r,warId);draw(r);void loadExtras(force);meta.textContent='Updated '+stamp(r.asOf);if(r.unavailable?.length)make('small',warEvidenceNote(r).replace(/^ \| /,''),content.querySelector('[data-comparison-section="sources"]')||content,'sx-caption');}
  catch(e){if(live()){extraSerial++;extrasBusy=false;extrasAt=0;supplement.replaceChildren();content.replaceChildren();meta.textContent=warLoadError(e);}}
  finally{busy=false;refresh.disabled=false;}
 }
 void load();return {tick:()=>{if(live()&&Date.now()-last>=60000)void load();}};
}
function fsEnemyCoverageLabel(p){
 if(p.activeClaim)return {label:'Claimed',tone:'warn'};
 if(p.assignment)return {label:p.assignment.locked?'Assigned / locked':'Assigned',tone:'warn'};
 if(p.heavy==='potential')return {label:'Potential heavy',tone:'warn'};
 if(Number.isFinite(p.regularCandidates)&&p.regularCandidates>0)return {label:p.regularCandidates+' regular candidates',tone:'good'};
 if(Number.isFinite(p.candidateCount)&&p.candidateCount>0)return {label:p.candidateCount+' specialist candidates',tone:'neutral'};
 return {label:'Unresolved',tone:'unknown'};
}
function fsWarEventTiming(earliest,latest,fresh,now=Date.now()){
 const valid=t=>Number.isFinite(t)&&t>0&&t<=8640000000000000;
 const clock=t=>{const iso=new Date(t).toISOString();return iso.slice(5,10)+' '+iso.slice(11,16)+' TCT';};
 if(!valid(earliest))return {clock:'Time unknown',relative:'No dated observation',tone:'unknown'};
 const end=valid(latest)&&latest>=earliest?latest:null;
 const exact=end===earliest,range=end!==null&&!exact;
 const label=clock(earliest)+(range?' - '+clock(end):end===null?' earliest':'');
 if(!fresh)return {clock:label,relative:'Stale observation',tone:'unknown'};
 if(end!==null&&end<=now)return {clock:label,relative:'Estimate elapsed - verify',tone:'warn'};
 if(earliest<=now)return {clock:label,relative:range?'Within estimated window - verify':'Earliest time elapsed - verify',tone:'warn'};
 return {clock:label,relative:'In '+warTime(earliest,now)+(range?' - '+warTime(end,now):end===null?' or later':''),tone:'normal'};
}
function fsMatchupCodeCounts(candidates){
 const counts={P:0,F:0,E:0,C:0,A:0,U:0,R:0};
 for(const row of candidates){const code=row?.code;counts[Object.hasOwn(counts,code)?code:'U']++;}
 return counts;
}
function renderEnemyRoster(parent,navigate){
 const box=make('section',null,parent,'sx-card fs-war-enemy-roster');
 const {bar:top,refresh}=fsToolbar(box,'Enemy intelligence',()=>void load());
 const meta=make('small','Loading enemy roster...',box,'sx-caption');
 const summary=make('div',null,box,'sx-grid');
 const search=make('input',null,box);search.type='search';search.placeholder='Search enemy name or ID';search.setAttribute('aria-label','Search enemy roster');search.style.width='100%';
 const filters=make('div',null,box,'sx-grid fs-filter-pair');
 const filter=make('select',null,filters);filter.setAttribute('aria-label','Enemy filter');
 for(const [v,l] of [['all','All enemies'],['online','Online'],['hospital','In hospital'],['travel','Travelling / abroad'],['heavy','Black Skull / heavy'],['coverage','Regular candidates'],['unknown','Unresolved'],['claimed','Reserved / claimed'],['recent','Recent attacks on us'],['history','Captured combat history'],['ranked','Previous ranked war participants']]){const o=make('option',l,filter);o.value=v;}
 const sort=make('select',null,filters);sort.setAttribute('aria-label','Enemy sort');
 for(const [v,l] of [['bse','BSE high to low'],['bss','BSS high to low'],['hits','Recent captured hits'],['history','Captured wins against us'],['rankedScore','Previous wars: score'],['rankedAttacks','Previous wars: attacks'],['rankedEfficiency','Previous wars: score / attack'],['hospital','Hospital release'],['coverage','Fewest suitable hitters'],['name','Name']]){const o=make('option',l,sort);o.value=v;}
 const quick=make('div',null,box,'fs-enemy-quick-filters');box.insertBefore(quick,search);const quickButtons=new Map();for(const [k,label] of [['all','All'],['online','Online'],['hospital','Hospital'],['travel','Travel'],['heavy','Heavy'],['claimed','Reserved']]){const b=button(label,quick,()=>{if(!live()||!data)return;filter.value=k;if(k==='hospital')sort.value='hospital';limit=20;draw();});quickButtons.set(k,{b,label});b.disabled=true;}
 const searchUI=fsSearchControl(search);const count=make('small','',box,'sx-caption fs-scan-count');const list=make('div',null,box,'fs-scan-list'),evidence=make('details',null,box,'sx-card');make('summary','Data sources & coverage',evidence);const note=make('p','',evidence,'sx-caption');searchUI.wrap.hidden=filters.hidden=true;loadingState(list,'Reading enemy roster',true);
 const auth=session.token,player=verified.id,warId=verified.war.warId,epoch=featureEpoch;
 const prefs=fsViewState('war-enemies',()=>({limit:20,expanded:new Set(),query:''}));const expanded=prefs.expanded;let busy=false,last=0,data=null,limit=prefs.limit,summaryData=null,serial=0;
 search.value=prefs.query;searchUI.update();fsBindSelects(prefs,{filter,sort});
 const live=()=>box.isConnected&&!panel.hidden&&!document.hidden&&!usualWarView&&session?.token===auth&&session.expires>Date.now()&&verified?.id===player&&verified?.war?.warId===warId&&featureEpoch===epoch&&canViewWarReadiness(verified)&&['preparing','stacking','war'].includes(warMode(verified.war));
 const number=n=>Number.isFinite(n)?new Intl.NumberFormat('en-GB',{notation:'compact',maximumFractionDigits:2}).format(n):'Unknown';
 const time=n=>Number.isFinite(n)?stamp(n):'Unknown';
 const labels={assigned:'Black Skull assigned',potential:'Potential heavy target',regular_coverage:'Regular coverage',unresolved:'Unresolved'};
 const matchLabels={proven:'Proven favourable',possible:'Possible favourable',estimated:'Estimated favourable'};
 const metric=(p,k)=>Number.isFinite(p[k])?p[k]:-1;
 const rankedMetric=(p,k)=>p.rankedPerformance?.[{rankedScore:'score',rankedAttacks:'attacks',rankedEfficiency:'efficiency'}[k]];
 const rankedOrder=(a,b,k)=>{const x=rankedMetric(a,k),y=rankedMetric(b,k);return Number(Number.isFinite(y))-Number(Number.isFinite(x))||(Number.isFinite(x)&&Number.isFinite(y)?y-x:0)||a.id-b.id;};
 function draw(){
  if(!live())return;
  fsCaptureRows(list,expanded);list.replaceChildren();count.textContent='';quick.hidden=searchUI.wrap.hidden=filters.hidden=!data;if(!data){summary.replaceChildren();summaryData=null;for(const {b} of quickButtons.values())b.disabled=true;return;}
  if(summaryData!==data){summaryData=data;summary.replaceChildren();const a=data.summary;
  for(const [label,n,col] of [['Observed enemies',a.observed,null],['Online',a.activityKnown>0?a.online:null,'#4ade80'],['Heavy / assigned',a.assigned+a.potentialHeavy,'#c084fc'],['Unresolved',a.unresolved,'#fbbf24']])fsMetricCard(summary,label,number(n),{color:col,labelTag:'small'});
  const measures=make('div',null,summary,'fs-visual-ring-grid');measures.style.gridColumn='1/-1';
  warVisualMeasure(measures,'BSE coverage',a.bseKnown,a.observed,number(a.bseKnown)+' / '+number(a.observed),'#38bdf8');
  warVisualMeasure(measures,'Known online',a.activityKnown>0?a.online:null,a.activityKnown,a.activityKnown>0?number(a.online)+' / '+number(a.activityKnown):'Unknown','#4ade80');
  }
  const q=search.value.trim().toLowerCase(),f=filter.value;prefs.query=search.value;prefs.limit=limit;prefs.filter=filter.value;prefs.sort=sort.value;
  const observedCounts={all:data.rows.length,online:data.rows.filter(p=>p.activity==='Online').length,hospital:data.rows.filter(p=>String(p.state).toLowerCase()==='hospital').length,travel:data.rows.filter(p=>p.destination||String(p.state).toLowerCase()==='abroad').length,heavy:data.rows.filter(p=>['assigned','potential'].includes(p.heavy)).length,claimed:data.rows.filter(p=>p.assignment||p.activeClaim).length};
  for(const [k,{b,label}] of quickButtons){b.disabled=false;b.textContent=label+' '+(data.rosterFresh&&(k!=='online'||data.summary.activityKnown>0)?observedCounts[k]:'?');b.setAttribute('aria-pressed',String(f===k));b.title='Filter captured roster; counts are observed, not complete availability.';}
  const rows=data.rows.filter(p=>(!q||p.name.toLowerCase().includes(q)||String(p.id).includes(q))&&(f==='all'||f==='online'&&p.activity==='Online'||f==='hospital'&&String(p.state).toLowerCase()==='hospital'||f==='travel'&&(p.destination||String(p.state).toLowerCase()==='abroad')||f==='heavy'&&['assigned','potential'].includes(p.heavy)||f==='coverage'&&p.regularCandidates>0||f==='unknown'&&p.heavy==='unresolved'||f==='claimed'&&(p.assignment||p.activeClaim)||f==='recent'&&p.recentHits>0||f==='history'&&((p.history?.attack?.encounters||0)+(p.history?.defence?.encounters||0)>0)||f==='ranked'&&p.rankedPerformance?.wars>0));
  rows.sort((a,b)=>{const k=sort.value;if(k==='name')return a.name.localeCompare(b.name)||a.id-b.id;if(k==='coverage')return a.candidateCount-b.candidateCount||metric(b,'bse')-metric(a,'bse');if(k==='hospital')return (a.hospitalUntil??Infinity)-(b.hospitalUntil??Infinity)||a.id-b.id;if(k==='history')return (b.history?.attack?.wins??-1)-(a.history?.attack?.wins??-1)||a.id-b.id;if(k.startsWith('ranked'))return rankedOrder(a,b,k);return metric(b,k==='hits'?'recentHits':k)-metric(a,k==='hits'?'recentHits':k)||a.id-b.id;});
  count.textContent=rows.length+' / '+data.rows.length+' enemies';
  for(const p of rows.slice(0,limit)){
   const item=make('details',null,list,'sx-card fs-scan-player');fsRememberRow(item,p.id,expanded);
   item.classList.add('fs-player-card');
   const coverageLabel=fsEnemyCoverageLabel(p),location=p.destination?'To '+p.destination:p.country||'',status=p.state&&p.state!=='Okay'?p.state:(p.activity||'Unknown');
   const special=!!p.assignment||!!p.activeClaim||p.heavy==='potential',unresolved=coverageLabel.tone==='unknown';
   item.dataset.scanState=special?'specialist':unresolved?'unresolved':'regular';item.style.setProperty('--fs-scan-colour',special?'#c084fc':unresolved?'#fbbf24':coverageLabel.tone==='good'?'#4ade80':'#60a5fa');
   const enemyHead=fsPlayerSummary(item,p.name,coverageLabel.label,Number.isFinite(p.bse)?number(p.bse)+' BSE':'BSE unknown',status,coverageLabel.tone);
   const activityLabel=enemyHead.querySelector('.fs-war-roster-stat small');activityLabel.dataset.tone=p.state==='Hospital'?'danger':p.destination||['traveling','travelling','abroad'].includes(String(p.state).toLowerCase())?'travel':p.activity==='Online'?'good':p.activity==='Idle'?'warn':p.activity==='Offline'?'offline':'unknown';
   enemyHead.querySelector('.fs-war-roster-stat strong').dataset.known=String(Number.isFinite(p.bse));
   const who=enemyHead.querySelector('.fs-war-roster-identity'),stat=enemyHead.querySelector('.fs-war-roster-stat');
   // Keep one relevant evidence line in the collapsed row; the full record stays expandable.
   const k=sort.value,h=p.rankedPerformance,combat=p.history;
   let context='',contextTitle='';
   if(k.startsWith('ranked')||f==='ranked'){
    context=k==='rankedEfficiency'?'RW '+(Number.isFinite(h?.efficiency)?h.efficiency.toFixed(2)+' pts/hit':'Unknown'):k==='rankedAttacks'?'RW '+number(h?.attacks)+' hits':'RW '+number(h?.score)+' pts';
    contextTitle=h?h.wars+' reported wars; '+h.scoreWars+' with score, '+h.attackWars+' with attacks':'No collected participation record';
   }else if(k==='history'||f==='history'){
    context=combat?'Vs us '+combat.attack.wins+'W / '+combat.attack.losses+'L':'Combat record unknown';contextTitle='Captured enemy attacks on us; expand for both directions';
   }else if(p.recentHits>0){context=p.recentHits+' hits / 5m';contextTitle='Captured recent attacks on us';}
   else if(k==='bss'){context=number(p.bss)+' BSS';contextTitle='Battle stat score';}
   else if(k==='coverage'||f==='coverage'){context=number(p.candidateCount)+' potential hitters';contextTitle='Potential hitters, not availability or permission';}
   else if(h&&Number.isFinite(h.score)){context='RW '+number(h.score)+' pts';contextTitle=h.wars+' reported wars; expand for efficiency and evidence';}
   if(context){const line=make('small',context,who,'sx-caption fs-enemy-context');line.title=contextTitle;if(p.recentHits>0&&context===p.recentHits+' hits / 5m')line.style.color='#f87171';}
   if(String(p.state).toLowerCase()==='hospital'){const timing=fsWarEventTiming(p.hospitalUntil,p.hospitalUntil,data.rosterFresh);const release=make('small','Release '+timing.clock,stat,'sx-caption fs-enemy-timing');const eta=make('small',timing.relative,stat,'sx-caption fs-enemy-eta');eta.dataset.tone=timing.tone;}
   else if(p.destination||['traveling','travelling','abroad'].includes(String(p.state).toLowerCase())){if(location)make('small',location,stat,'sx-caption');if(p.arrival){const timing=fsWarEventTiming(p.arrival.earliest,p.arrival.latest,data.rosterFresh);make('small','Arrival '+timing.clock,stat,'sx-caption fs-enemy-timing');const eta=make('small',timing.relative,stat,'sx-caption fs-enemy-eta');eta.dataset.tone=timing.tone;}}
   else if(location)make('small',location,stat,'sx-caption');
   if(data.rosterFresh&&Number.isFinite(p.priorityCandidates))make('small',p.priorityCandidates+' priority | '+number(p.backupCandidates)+' backup',who,'sx-caption fs-war-enemy-fit');
   if(!data.rosterFresh)make('small','Stale roster - verify',who,'sx-caption fs-enemy-stale');
   fsLazyDetails(item,live,()=>{
   const actions=make('div',null,item,'sx-row');link('Torn profile','profiles.php?XID='+p.id,actions);
   if(navigate)button('All matchups',actions,()=>{if(live())navigate('enemy','matchups',true,p.id);});
   if(p.assignment||p.activeClaim)make('small','Reserved target - candidate counts do not authorise attacks.',item,'sx-caption');
   const grid=make('div',null,item,'sx-grid');
   const tile=(label,v)=>{const t=make('div',null,grid);make('small',label,t,'sx-caption');make('strong',v,t);};
   tile('BSE',number(p.bse));tile('BSS',number(p.bss));if(Number.isFinite(p.priorityCandidates)){tile('Priority hitters',number(p.priorityCandidates));tile('Backup hitters',number(p.backupCandidates));}tile('Activity',p.activity||'Unknown');tile('Last action',time(p.lastAction));tile('Recent hits (5m)',number(p.recentHits));tile('Potential hitters',number(p.candidateCount));tile('Regular candidates',number(p.regularCandidates));tile('Specialist candidates',Number.isFinite(p.regularCandidates)&&Number.isFinite(p.candidateCount)?number(Math.max(0,p.candidateCount-p.regularCandidates)):'Unknown');
   if(p.arrival)make('p','Estimated arrival: '+time(p.arrival.earliest)+' to '+time(p.arrival.latest)+' | observed '+time(p.arrival.at),item,'sx-caption');
   const source=make('details',null,item,'fs-visual-section');make('summary','Estimate & location evidence',source);
   make('small',(p.source||'Unknown')+' | '+p.estimateState,source,'sx-caption');make('small','BSE '+time(p.bseAt)+' | BSS '+time(p.bssAt),source,'sx-caption');make('small','Country '+(p.country||'Unknown')+' | Destination '+(p.destination||'Unknown')+' | Release '+time(p.hospitalUntil),source,'sx-caption');
   if(p.history){
    const h=p.history;
    const history=make('div',null,item,'sx-card');make('strong','Captured combat record',history);
    for(const [label,record,colour] of [['Enemy attacking us',h.attack,'#f87171'],['Our attacks on enemy',h.defence,'#38bdf8']]){const row=make('div',null,history,'sx-row');make('small',label,row,'sx-caption');make('strong',record.wins+'W / '+record.losses+'L / '+record.stalemates+'S',row);fsVisualTrack(history,record.wins,record.encounters,colour);}
    make('small','Last encounter '+time(h.lastAt),history,'sx-caption');
   }else make('p','Combat archive unavailable.',item,'sx-caption');
   const ranked=make('details',null,item,'fs-visual-section');make('summary','Previous ranked war performance',ranked);
   const historyCoverage=data.rankedCoverage;
   if(historyCoverage)make('small',historyCoverage.collected+' / '+historyCoverage.expected+' recent war reports collected',ranked,'sx-caption');
   if(p.rankedPerformance){const h=p.rankedPerformance;const board=make('div',null,ranked,'sx-grid');for(const [label,value] of [['Wars reported',number(h.wars)],['Total score',number(h.score)],['Attacks',number(h.attacks)],['Score / attack',Number.isFinite(h.efficiency)?h.efficiency.toFixed(2):'Unknown']])fsMetricCard(board,label,value,{labelTag:'small'});make('small','Score: '+h.scoreWars+' wars | Attacks: '+h.attackWars+' | Paired: '+h.pairedWars,ranked,'sx-caption');make('small','Last reported war '+time(h.lastAt),ranked,'sx-caption');}else make('small','No collected participation record; not evidence of inactivity.',ranked,'sx-caption');
   if(p.assignment)make('p','Reserved assignment: primary #'+(p.assignment.primary??'Unknown')+' | backups '+(p.assignment.backups.join(', ')||'None')+(p.assignment.locked?' | Locked':''),item,'sx-caption');
   if(p.activeClaim)make('p','Active claim: #'+p.activeClaim.hitter+' until '+time(p.activeClaim.expires),item,'sx-caption');
   const hitters=make('details',null,item,'fs-visual-section');make('summary','Potential hitters ('+p.candidateCount+')',hitters);
   for(const h of p.candidates){
    const line=make('div',null,hitters,'sx-row');link(h.name+(h.skull?' [Skull]':''),'profiles.php?XID='+h.id,line);
    const evidence=make('div',null,line);make('small',matchLabels[h.classification]||h.classification,evidence,'sx-caption');make('small','FF '+(Number.isFinite(h.estimatedFF)?h.estimatedFF.toFixed(2):'?')+' | '+h.wins+'W / '+h.losses+'L',evidence,'sx-caption');
    if(h.priority)make('small',h.priority.tier==='priority'?'Priority strength band':h.priority.tier==='backup'?'Lower-strength backup':'Band '+h.priority.tier,evidence,'fs-target-fit');
    if(Number.isFinite(h.observedFF))make('small','Observed FF '+h.observedFF.toFixed(2),evidence,'sx-caption');
   }
   if(!p.candidates.length)make('p','No supported candidate found; missing evidence is not proof of inability.',hitters,'sx-caption');
   if(p.candidateCount>p.candidates.length)make('p','Showing first '+p.candidates.length+' candidates.',hitters,'sx-caption');
   });
  }
  if(!rows.length)emptyState(list,data.rows.length?'No matching enemies':'Opponent roster unavailable',data.rows.length?'Clear search or change the selected filter.':'No verified opponent roster collected yet.');
  if(rows.length>limit)button('Show more ('+(rows.length-limit)+' remaining)',list,()=>{limit+=20;draw();});
  note.textContent=data.method+(data.historyTruncated?' Archive result cap reached.':'')+(!data.rosterComplete?' Roster completeness or freshness unverified.':'')+(data.rankedCoverage?' Ranked history: '+data.rankedCoverage.collected+' / '+data.rankedCoverage.expected+' latest reports.':' Ranked history unavailable.');
 }
 search.addEventListener('input',()=>{if(live())prefs.query=search.value;});fsDebouncedSearch(search,()=>{limit=20;draw();},live);for(const el of [filter,sort])el.onchange=()=>{limit=20;draw();};
 async function load(){
  if(busy||!live()||!parent.open)return;const token=++serial;busy=true;last=Date.now();refresh.disabled=true;
  try{const r=await v3('war-enemies','GET',auth);if(!live()||!parent.open||token!==serial)return;if(r?.phase?.warId!==warId||!r.roster||!Array.isArray(r.roster.rows))throw warProjectionError(r,warId);data=r.roster;draw();meta.textContent='Observed '+time(data.enemyAt)+(data.rosterFresh?'':' | stale');note.textContent+=warEvidenceNote(r);}
  catch(e){if(live()&&token===serial){data=null;draw();note.textContent='';meta.textContent=warLoadError(e);emptyState(list,'Roster unavailable','Refresh to retry.');}}
  finally{if(token===serial){busy=false;refresh.disabled=false;}}
 }
 parent.ontoggle=()=>{if(parent.open){void load();}else{serial++;busy=false;refresh.disabled=false;data=null;draw();note.textContent='';}};
 return {tick:()=>{if(live()&&parent.open&&Date.now()-last>=60000)void load();}};
}
// Read the existing compact cross-product from the target's perspective.
function fsEnemyMatchupCandidates(matrix,targetId){
 const index=matrix.enemies.findIndex(p=>p.id===targetId);
 if(index<0)return [];
 const rank={P:0,F:1,E:2,C:3,R:4,U:5,A:6};
 const tierRank={P:0,B:1,U:2,A:3,R:4};
 return matrix.friendly.map(p=>({player:p,code:p.cells?.[index]||'U',priority:p.priorityCells?.[index]||'U'})).sort((a,b)=>(tierRank[a.priority]??2)-(tierRank[b.priority]??2)||(rank[a.code]??5)-(rank[b.code]??5)||Number(a.player.skull)-Number(b.player.skull)||a.player.name.localeCompare(b.player.name));
}
// Quick filters use the same predicate as the underlying list; stale counts stay unknown.
function fsWarQuickFilters(host,select,options,change){
 const bar=make('div',null,host,'fs-war-quick-filters');bar.setAttribute('role','group');bar.setAttribute('aria-label',select.getAttribute('aria-label')||'Quick filters');
 const buttons=options.map(([key,label])=>{const b=button(label,bar,()=>{if(b.disabled)return;select.value=key;change();});b.disabled=true;b.setAttribute('aria-pressed','false');return {key,label,b};});
 return (rows,known,predicate)=>{bar.hidden=!rows;for(const {key,label,b} of buttons){b.disabled=!rows;b.setAttribute('aria-pressed',String(select.value===key));b.textContent=label+(rows?' '+(known?rows.filter(p=>predicate(p,key)).length:'?'):'');b.title='Counts from captured roster, before text search';}};
}
function renderWarMatchups(parent,targetId=null){
 const box=make('section',null,parent,'sx-card fs-war-matchups');
 const {refresh}=fsToolbar(box,'Enemy target coverage',()=>void load(true));
 const meta=make('small','Loading matchups...',box,'sx-caption');
 const coverage=make('div',null,box,'sx-grid'),controls=make('div',null,box,'sx-grid');
 const search=make('input',null,controls);search.type='search';search.placeholder='Find enemy';search.setAttribute('aria-label','Find enemy target');if(Number.isSafeInteger(targetId)&&targetId>0)search.value=String(targetId);
 const filter=make('select',null,controls);filter.setAttribute('aria-label','Target coverage filter');
 for(const [v,t] of [['all','All enemies'],['limited','1-2 regular hitters'],['none','No known regular hitter'],['skulls','Skull coverage only'],['unresolved','Unresolved'],['assigned','Assigned'],['covered','Regular coverage']]){const o=make('option',t,filter);o.value=v;}
 const sort=make('select',null,controls);sort.setAttribute('aria-label','Sort enemy targets');
 for(const [v,t] of [['coverage','Least covered first'],['strength','Highest BSE first'],['easy','Most covered first'],['name','Name']]){const o=make('option',t,sort);o.value=v;}
 const list=make('div',null,box,'fs-scan-list fs-matchup-scan-list'),sources=make('details',null,box,'sx-card');make('summary','Evidence & assessment key',sources);
 const labels={P:'Proven favourable',F:'Possible favourable',E:'Estimated favourable',C:'Close matchup',A:'Avoid / reassess',U:'Insufficient evidence',R:'Reserved target'};
 const colours={P:'#4ade80',F:'#38bdf8',E:'#a3e635',C:'#fbbf24',A:'#f87171',U:'#94a3b8',R:'#c084fc'};
 const legend=make('div',null,sources,'sx-grid');
 for(const k of Object.keys(labels)){const t=make('small',labels[k],legend);t.style.color=colours[k];}
 const note=make('p','',sources,'sx-caption');
 const auth=session.token,player=verified.id,warId=verified.war.warId,epoch=featureEpoch;
 const prefs=fsViewState('war-matchups',()=>({query:'',filter:'all',sort:'coverage',limit:20}));let data=null,busy=false,requestSerial=0,last=0,limit=prefs.limit,openId=null,detailSerial=0;
 fsBindSelects(prefs,{filter,sort});search.value=prefs.query;if(Number.isSafeInteger(targetId)&&targetId>0){search.value=String(targetId);filter.value='all';limit=20;}
 fsSearchControl(search);const updateQuick=fsWarQuickFilters(controls,filter,[['all','All'],['limited','Limited'],['none','No regular'],['skulls','Skull only'],['unresolved','Unresolved'],['assigned','Assigned']],()=>changeFilters());const resultCount=make('small','',box,'sx-caption fs-war-result-count');box.insertBefore(resultCount,list);loadingState(list,'Reading enemy matchups',true);
 const live=()=>box.isConnected&&!panel.hidden&&!document.hidden&&!usualWarView&&session?.token===auth&&session.expires>Date.now()&&verified?.id===player&&verified?.war?.warId===warId&&featureEpoch===epoch&&canViewWarReadiness(verified)&&['preparing','stacking','war'].includes(warMode(verified.war));
 const number=n=>Number.isFinite(n)?new Intl.NumberFormat('en-GB',{notation:'compact',maximumFractionDigits:2}).format(n):'Unknown';
 const decimal=n=>Number.isFinite(n)?n.toFixed(2):'Unknown';
 const favorable=k=>['P','F','E'].includes(k);
 const fmtCount=n=>data?.rosterFresh&&data.friendly.length&&Number.isFinite(n)?String(n):'Unknown';
 function drawCoverage(){
  coverage.replaceChildren();if(!data)return;
  const c=data.coverage;
  for(const [label,n,col,value] of [['Enemy targets',data.enemies.length,null,data.rosterFresh?String(data.enemies.length):'Unknown'],['Regular coverage',data.enemies.length-c.enemiesNoRegular,'#4ade80'],['Skull only',c.enemiesSkullOnly,'#c084fc'],['Unresolved',c.enemiesUnresolved,'#fbbf24']])fsMetricCard(coverage,label,value??fmtCount(n),{color:col,labelTag:'small'});
  const chart=fsVisualBars(coverage,'Target coverage indicators',[['Regular coverage',data.rosterFresh&&data.friendly.length?data.enemies.length-c.enemiesNoRegular:null,'#4ade80'],['Skull only',data.rosterFresh&&data.friendly.length?c.enemiesSkullOnly:null,'#c084fc'],['Unresolved',data.rosterFresh&&data.friendly.length?c.enemiesUnresolved:null,'#fbbf24']],String,data.rosterFresh?data.enemies.length:null);chart.style.gridColumn='1/-1';make('small','Coverage counts are not a win guarantee.',chart,'sx-caption');
  note.textContent=data.method+(!data.rosterComplete?' Opposition roster incomplete or stale.':'')+(!data.historyAvailable?' Archive unavailable.':data.historyTruncated?' Archive result cap reached.':'');
 }
 function matchesCoverage(p,f){
  const c=p.counts;
  return f==='all'||f==='limited'&&c.regularFavourable>0&&c.regularFavourable<=2||f==='none'&&!c.regularFavourable||f==='skulls'&&!c.regularFavourable&&c.skullFavourable>0||f==='unresolved'&&!c.favourable&&c.unknown>0||f==='assigned'&&p.assigned||f==='covered'&&c.regularFavourable>0;
 }
 function filteredRows(){
  const q=search.value.trim().toLowerCase(),f=filter.value;
  return (data?.enemies||[]).filter(p=>(!q||p.name.toLowerCase().includes(q)||String(p.id).includes(q))&&matchesCoverage(p,f)).sort((a,b)=>sort.value==='name'?a.name.localeCompare(b.name):sort.value==='strength'?(b.bse??-1)-(a.bse??-1)||a.name.localeCompare(b.name):sort.value==='easy'?b.counts.regularFavourable-a.counts.regularFavourable||a.name.localeCompare(b.name):a.counts.regularFavourable-b.counts.regularFavourable||b.counts.unknown-a.counts.unknown||a.name.localeCompare(b.name));
 }
 function candidateLine(host,p,code,priority='U'){
  const row=make('div',null,host,'fs-matchup-candidate');row.style.setProperty('--fs-scan-colour',colours[code]||colours.U);link(p.name+(p.skull?' [Skull]':''),'profiles.php?XID='+p.id,row);
  const label=make('small',labels[code]||labels.U,row,'sx-caption');label.style.color=colours[code]||colours.U;if(priority==='P'||priority==='B'){const fit=make('small',priority==='P'?'Priority strength band':'Lower-strength backup',row,'fs-target-fit');fit.dataset.tier=priority;}
 }
 async function loadEvidence(target,host){
  const serial=++detailSerial;host.replaceChildren();loadingState(host,'Reading pair evidence');
  try{
   const query='?side=enemy&player='+target.id;
   const r=await v3('war-matchups'+query,'GET',auth);
   if(!live()||!parent.open||serial!==detailSerial||openId!==target.id||!host.isConnected)return;
   if(r?.phase?.warId!==warId||r.matrix?.selection?.side!=='enemy'||r.matrix?.selection?.player!==target.id||!Array.isArray(r.matrix.details))throw warProjectionError(r,warId);
   const m=r.matrix,byId=new Map(m.friendly.map(p=>[p.id,p]));
   const codes={proven:'P',possible:'F',estimated:'E',close:'C',avoid:'A',unknown:'U',reserved:'R'};
   const order={P:0,F:1,E:2,C:3,R:4,U:5,A:6};
   const rows=m.details.filter(d=>d.enemy===target.id).sort((a,b)=>(order[codes[a.kind]]??5)-(order[codes[b.kind]]??5)||Number(byId.get(a.friendly)?.skull)-Number(byId.get(b.friendly)?.skull));
   host.replaceChildren();let expandedLimit=20;
   function draw(){
    host.replaceChildren();
    for(const d of rows.slice(0,expandedLimit)){
     const p=byId.get(d.friendly);if(!p)continue;const code=codes[d.kind]||'U';
     const card=make('details',null,host,'sx-card fs-player-card');
     const fit=d.priority?.tier,display=code==='C'&&fit==='priority'?'Priority - close review':favorable(code)&&fit==='backup'?'Backup - '+labels[code]:favorable(code)&&fit==='priority'?'Priority - '+labels[code]:labels[code];
     const observed=Number.isFinite(d.observedFF)?'Recorded FF '+decimal(d.observedFF):!d.history?'Attack history unavailable':d.history.wins===0&&d.history.losses===0&&d.history.stalemates===0?'No attacks recorded':d.history.wins===0?'No wins recorded':'No recorded FF';
     fsPlayerSummary(card,p.name+(p.skull?' [Skull]':''),display,'Est. FF '+decimal(d.estimatedFF),observed,code==='A'?'danger':code==='U'?'unknown':code==='C'?'warn':favorable(code)&&fit==='priority'?'good':'neutral');
     const grid=make('div',null,card,'sx-grid');
     for(const [label,value] of [[p.exact?'Our verified stats':'Our BSE',number(p.exact?.total??p.bse)],['Enemy BSE',number(target.bse)],['BSS ratio',decimal(d.bssRatio)],['Total ratio',decimal(d.totalRatio)],['Confidence',d.confidence||'Unknown'],['Model',d.assessment||'Unknown']])fsMetricCard(grid,label,String(value),{labelTag:'small'});
     if(d.priority){make('small',d.priority.tier==='priority'?'Priority strength band':d.priority.tier==='backup'?'Lower-strength backup':d.priority.tier==='above'?'Above estimated strength band':'Strength band unknown',card,'fs-target-fit');if(d.priority.provisional)make('small','Band provisional: incomplete teammate stats.',card,'sx-caption');}
     if(d.history){const h=d.history;make('small','Wins '+h.wins+' | Losses '+h.losses+' | Stalemates '+h.stalemates+' | Defensive losses '+h.defensiveLosses,card,'sx-caption');}
     else make('small','Combat history unavailable',card,'sx-caption');
     if(d.reserved)make('small','Reserved | '+(labels[codes[d.underlying]]||'Unknown'),card,'sx-caption');
     link('Torn profile','profiles.php?XID='+p.id,card);
    }
    if(rows.length>expandedLimit)button('Show more hitters ('+(rows.length-expandedLimit)+')',host,()=>{expandedLimit+=20;draw();});
    if(!rows.length)emptyState(host,'No pair evidence','No observed friendly matchups.');
   }
   draw();
  }catch(e){if(live()&&serial===detailSerial&&openId===target.id&&host.isConnected){host.replaceChildren();emptyState(host,'Evidence unavailable',warLoadError(e));button('Retry',host,()=>void loadEvidence(target,host));}}
 }
 function drawRows(){
  list.replaceChildren();updateQuick(data?.enemies||null,!!data?.rosterFresh&&!!data?.friendly.length,matchesCoverage);resultCount.textContent='';if(!data)return;
  const rows=filteredRows();prefs.query=search.value;prefs.filter=filter.value;prefs.sort=sort.value;prefs.limit=limit;resultCount.textContent='Showing '+Math.min(limit,rows.length)+' of '+rows.length+' matching targets | '+data.enemies.length+' observed';
  if(!rows.some(p=>p.id===openId)){openId=null;detailSerial++;}
  for(const p of rows.slice(0,limit)){
   const c=p.counts,candidates=fsEnemyMatchupCandidates(data,p.id),known=candidates.filter(x=>favorable(x.code));
   const priority=known.filter(x=>x.priority==='P'),backup=known.filter(x=>x.priority==='B'),review=candidates.filter(x=>x.priority==='P'&&x.code==='C'),unbanded=known.filter(x=>!['P','B'].includes(x.priority));
   const bandsAvailable=data.friendly.some(x=>typeof x.priorityCells==='string'&&x.priorityCells.length===data.enemies.length),regular=priority.filter(x=>!x.player.skull),skulls=priority.filter(x=>x.player.skull);
   const card=make('section',null,list,'sx-card fs-player-card fs-scan-player fs-matchup-target');
   const colour=!data.rosterFresh||!bandsAvailable?'#94a3b8':p.assigned?'#c084fc':priority.length?'#4ade80':review.length?'#fbbf24':backup.length?'#94a3b8':c.unknown>0?'#94a3b8':'#f87171';
   card.style.setProperty('--fs-scan-colour',colour);
   const header=make('div',null,card,'fs-scan-title');link(p.name,'profiles.php?XID='+p.id,header);make('strong',number(p.bse)+' BSE',header);
   const context=make('div',null,card,'fs-scan-context');const coverageState=!data.rosterFresh?'Stale roster':p.assigned?'Assigned target':!bandsAvailable?'Strength bands unavailable':priority.length?'Priority favourable coverage':review.length?'Priority matchup - review':backup.length?'Backup coverage only':unbanded.length?'Favourable - allocation unverified':c.unknown>0?'Unresolved':'No known favourable hitter';const state=make('strong',coverageState,context);state.style.color=colour;
   const chips=make('div',null,card,'fs-scan-metrics');
   for(const [label,value,tone] of [['Priority',bandsAvailable?fmtCount(priority.length):'Unknown','#4ade80'],['Review',bandsAvailable?fmtCount(review.length):'Unknown','#fbbf24'],['Backup',bandsAvailable?fmtCount(backup.length):'Unknown','#94a3b8']]){const t=make('div',null,chips);make('small',label,t,'sx-caption');const n=make('strong',value,t);n.style.color=tone;}
   
   if(data.rosterFresh){
    if(priority.length){const preview=make('div',null,card,'fs-matchup-preview fs-war-priority-preview');make('strong','Priority hitters ('+priority.length+')',preview);for(const x of priority.slice(0,3))candidateLine(preview,x.player,x.code,x.priority);if(priority.length>3){const more=make('details',null,preview,'fs-visual-section');make('summary','More priority hitters ('+(priority.length-3)+')',more);for(const x of priority.slice(3))candidateLine(more,x.player,x.code,x.priority);}}
    if(review.length){const close=make('details',null,card,'fs-matchup-preview fs-visual-section fs-war-review-preview');make('summary','Close priority match - review ('+review.length+')',close);close.open=!priority.length;for(const x of review)candidateLine(close,x.player,x.code,x.priority);}
    if(backup.length){const backups=make('details',null,card,'fs-visual-section');make('summary','Lower-strength backup hitters ('+backup.length+')',backups);for(const x of backup)candidateLine(backups,x.player,x.code,x.priority);}
    if(unbanded.length)make('small',unbanded.length+' favourable pairs outside or without a verified strength band; see full evidence.',card,'sx-caption');
    if(!priority.length&&!review.length&&!backup.length&&!unbanded.length)make('small','No known favourable hitter',card,'sx-caption');
   }else make('small','Stale roster - refresh before planning',card,'sx-caption');
   const distribution=fsMatchupCodeCounts(candidates);const evidence=make('details',null,card,'fs-matchup-evidence-strip fs-visual-section');make('summary','Pair assessment breakdown',evidence);if(data.rosterFresh&&candidates.length){const bar=make('div',null,evidence,'fs-matchup-segments');bar.setAttribute('aria-hidden','true');for(const code of Object.keys(distribution)){const n=distribution[code];if(n){const segment=make('span',null,bar);segment.style.width=(100*n/candidates.length)+'%';segment.style.background=colours[code];}}const key=make('div',null,evidence,'fs-matchup-evidence-key');for(const [code,label] of [['P','Proven'],['F','Possible'],['E','Estimated'],['C','Close'],['A','Avoid'],['U','Unknown'],['R','Reserved']]){const chip=make('span',label+' '+distribution[code],key);chip.style.setProperty('--fs-match-colour',colours[code]);}make('small','Captured pair classifications; not current attack permission.',evidence,'sx-caption');}else make('small','Current pair distribution unavailable.',evidence,'sx-caption');
   const details=make('details',null,card,'fs-visual-section');make('summary','All hitters & evidence ('+candidates.length+')',details);
   const body=make('div',null,details);details.open=openId===p.id;
   details.ontoggle=()=>{
    if(details.open){if(openId===p.id&&body.children.length)return;openId=p.id;for(const other of list.querySelectorAll('details[data-target-evidence]'))if(other!==details&&other.open)other.open=false;void loadEvidence(p,body);}
    else if(openId===p.id){openId=null;detailSerial++;body.replaceChildren();}
   };
   details.dataset.targetEvidence=String(p.id);
   if(details.open)void loadEvidence(p,body);
  }
  if(!rows.length)emptyState(list,'No matching enemy targets','Try a different search or coverage filter.');
  if(rows.length>limit)button('Show more ('+(rows.length-limit)+')',list,()=>{limit+=20;drawRows();});
 }
 async function load(force=false){
  if(!live()||!parent.open||busy&&!force)return;
  if(force){openId=null;detailSerial++;for(const el of list.querySelectorAll('details[data-target-evidence]'))el.open=false;}
  const serial=++requestSerial;busy=true;last=Date.now();refresh.disabled=true;
  try{
   const query='';
   const r=await v3('war-matchups'+query,'GET',auth);
   if(!live()||!parent.open||serial!==requestSerial)return;
   if(r?.phase?.warId!==warId||!r.matrix||!Array.isArray(r.matrix.friendly)||!Array.isArray(r.matrix.enemies))throw warProjectionError(r,warId);
   data=r.matrix;drawCoverage();drawRows();meta.textContent='Updated '+stamp(r.asOf)+(data.rosterFresh?'':' | Stale roster');note.textContent+=warEvidenceNote(r);
  }catch(e){if(live()&&serial===requestSerial){detailSerial++;openId=null;data=null;coverage.replaceChildren();drawRows();note.textContent='';meta.textContent=warLoadError(e);emptyState(list,'Matchups unavailable','Refresh to retry.');}}
  finally{if(serial===requestSerial){busy=false;refresh.disabled=false;}}
 }
 function changeFilters(){if(!live())return;limit=20;openId=null;detailSerial++;prefs.query=search.value;prefs.filter=filter.value;prefs.sort=sort.value;prefs.limit=limit;drawRows();}
 fsDebouncedSearch(search,changeFilters,live);filter.onchange=sort.onchange=changeFilters;
 parent.ontoggle=()=>{if(parent.open)void load(true);else{requestSerial++;detailSerial++;busy=false;data=null;openId=null;coverage.replaceChildren();drawRows();note.textContent='';}};
 return {tick:()=>{if(live()&&parent.open&&openId===null&&Date.now()-last>=60000)void load();}};
}
function fsPreferredActivityMetric(groups,scope){
 const enemy=groups.find(g=>g.key==='enemy'),ours=groups.find(g=>g.key==='friendly');
 const has=(g,k)=>g?.series?.some(c=>Number.isFinite(c[k]));
 const metrics=scope==='all'?['scannerScore','online','recent','attacks']:['online','recent','attacks'];
 // Prefer the enemy's historical scanner, even if Torn has not sampled it yet.
 // A shared chart always uses one source; missing observations stay unknown.
 return metrics.find(k=>has(enemy||ours,k))||metrics.find(k=>has(ours,k))||'online';
}
// Rank observed TCT hours, preserving unknown and zero readings.
function fsPeakActivityHours(series,metric,period='all'){
 const buckets=Array.from({length:24},()=>({sum:0,n:0}));
 for(const c of series||[]){if(!Number.isFinite(c?.hour)||!Number.isFinite(c[metric])||c[metric]<0||period!=='all'&&c.period!==period)continue;const h=Math.floor(c.hour/3600)%24;if(h<0)continue;buckets[h].sum+=c[metric];buckets[h].n++;}
 return buckets.map((b,h)=>({hour:h,value:b.n?b.sum/b.n:null,samples:b.n})).filter(b=>b.samples>=2).sort((a,b)=>b.value-a.value||b.samples-a.samples||a.hour-b.hour).slice(0,3);
}
// Compare only matching sampled hours. Missing observations remain unknown.
function fsHourlyPairedActivity(groups,metric,period='all'){
 const left=groups.find(g=>g.key==='friendly'),right=groups.find(g=>g.key==='enemy');
 if(!left||!right)return null;
 const buckets=series=>{const out=Array.from({length:24},()=>[]);for(const c of series||[]){if(!Number.isFinite(c.hour)||period!=='all'&&c.period!==period)continue;const h=new Date(c.hour*1000).getUTCHours();if(Number.isInteger(h))out[h].push(c);}return out;};
 const a=buckets(left.series),b=buckets(right.series);
 return a.map((cells,h)=>({hour:h,pair:fsPairedActivity(cells,b[h],metric)}));
}
// Visible segmented choices replace duplicate selects without changing their existing value/handlers.
function fsWarSegmented(select,options,label){
 const host=select.parentElement,bar=make('div',null,host,'fs-war-segments');host.insertBefore(bar,select);bar.setAttribute('role','group');bar.setAttribute('aria-label',label);select.hidden=true;
 const controls=options.map(([value,text])=>[value,button(text,bar,()=>{if(select.value===value)return;select.value=value;select.dispatchEvent(new Event('change',{bubbles:true}));sync();})]);
 function sync(){for(const [value,b] of controls)b.setAttribute('aria-pressed',String(select.value===value));}
 select.addEventListener('change',sync);sync();return sync;
}
function renderWarActivity(parent){
 const box=make('section',null,parent,'sx-card fs-war-activity');
 const {bar:head,refresh}=fsToolbar(box,'Comparative activity',()=>void load(true));
 const meta=make('p','Loading activity history...',box,'sx-caption');
 const filters=make('div',null,box,'sx-grid fs-activity-filters');
 function select(host,label,options,value){const el=make('select',null,host);el.setAttribute('aria-label',label);for(const [v,t] of options){const o=make('option',t,el);o.value=v;}el.value=value;return el;}
 const days=select(filters,'Activity history range',[['3','3 days'],['7','7 days'],['14','14 days'],['30','30 days']],'7');
 const view=select(filters,'Activity layout',[['daily','Daily heatmaps'],['weekday','Weekday averages'],['hour','Hourly averages']],'hour');
 const metric=select(filters,'Activity source',[['online','Torn online %'],['recent','Recent action %'],['scannerScore','FFScouter scanner score'],['scannerActive','FFScouter players seen'],['attacks','Captured attacks']],'online');
 const advanced=make('details',null,box,'sx-card fs-activity-options');const advancedTitle=make('summary','More filters',advanced);fsControlIcon(advancedTitle,'filter');const advancedGrid=make('div',null,advanced,'sx-grid');
 const period=select(advancedGrid,'War period',[['all','All periods'],['war','Verified war hours'],['peace','Verified peace hours']],'all');
 const scope=select(advancedGrid,'Activity group',[['all','Both factions'],['heavy','Black Skulls / assigned enemy targets'],['friendly','Our individual member'],['enemy','Enemy individual']],'all');
 const player=select(advancedGrid,'Select player',[],'');player.hidden=true;
 const timeControls=make('div',null,box,'fs-activity-hours');timeControls.hidden=true;const hourButtons=[];
 const chart=make('div',null,box,'fs-activity-chart'),detail=make('div',null,box,'sx-card fs-activity-detail');detail.hidden=true;loadingState(chart,'Reading comparative activity');
 const methodology=make('details',null,box,'sx-card');make('summary','Data sources and limitations',methodology);const note=make('p','',methodology,'sx-caption');
 const auth=session.token,id=verified.id,warId=verified.war.warId,epoch=featureEpoch;
 const prefs=fsViewState('war-activity',()=>({days:'7',view:'hour',metric:'online',period:'all',hourStart:0,manualMetric:false}));fsBindSelects(prefs,{days,view,metric,period});let data=null,busy=false,serial=0,last=0,selectedCell=null,hourStart=prefs.hourStart,manualMetric=prefs.manualMetric;
 fsWarSegmented(days,[['3','3d'],['7','7d'],['14','14d'],['30','30d']],'Activity period');fsWarSegmented(view,[['hour','Hourly'],['daily','Daily'],['weekday','Weekday']],'Activity layout');
 for(const h of [0,6,12,18]){const b=button(String(h).padStart(2,'0')+'-'+String(h+5).padStart(2,'0'),timeControls,()=>{hourStart=h;prefs.hourStart=h;selectedCell=null;draw()});hourButtons.push([h,b]);}
 const live=()=>box.isConnected&&!panel.hidden&&!document.hidden&&!usualWarView&&session?.token===auth&&session.expires>Date.now()&&verified?.id===id&&verified?.war?.warId===warId&&featureEpoch===epoch&&canViewWarReadiness(verified)&&['preparing','stacking','war'].includes(warMode(verified.war));
 const fmt=n=>Number.isFinite(n)?n.toFixed(n%1===0?0:1):'Unknown';
 const utc=t=>new Date(t*1000).toISOString(),H=3600,D=86400;
 const selectedPlayer=()=>['friendly','enemy'].includes(scope.value)?Number(player.value)||null:null;
 function populatePlayers(){
  player.hidden=!['friendly','enemy'].includes(scope.value);const old=player.value;
  player.replaceChildren();if(player.hidden)return;
  for(const p of [...(data?.players?.[scope.value==='enemy'?'enemies':'friendly']||[])].sort((a,b)=>a.name.localeCompare(b.name))){const o=make('option',p.name+' ['+p.id+']',player);o.value=String(p.id);}
  if([...player.options].some(o=>o.value===old))player.value=old;
 }
 function summarise(cells){
  const k=metric.value,known=cells.filter(c=>Number.isFinite(c?.[k])&&(period.value==='all'||c.period===period.value));
  if(!known.length)return null;
  const value=known.reduce((n,c)=>n+c[k],0)/known.length;
  return {value,n:known.length,cells:known,partial:known.some(c=>k.startsWith('scanner')?c.scannerPartial:k==='online'?c.known<c.observed:k==='recent'?c.recentKnown<c.observed:k==='attacks')};
 }
 function rows(){
  const dates=Array.from({length:data.days},(_,i)=>data.start+i*D);
  if(view.value==='hour')return [{name:'All days',dates}];
  if(view.value==='weekday')return [1,2,3,4,5,6,0].map((d,i)=>({name:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i],dates:dates.filter(t=>new Date(t*1000).getUTCDay()===d)}));
  return dates.map(t=>({name:utc(t).slice(5,10),dates:[t]})).reverse();
 }
 function cellDetail(group,row,h,cell,tables){
  detail.hidden=false;detail.replaceChildren();make('strong',(group.key==='friendly'?'Our faction':'Opposition')+' | '+row.name+' '+String(h).padStart(2,'0')+':00 TCT',detail);
  if(!cell){make('p','No matching observations. This is not zero activity.',detail,'sx-caption');return;}
  make('p',metric.options[metric.selectedIndex].textContent+': '+fmt(cell.value)+' | '+cell.n+' observed hour(s)'+(cell.partial?' | partial':''),detail);
  const latest=cell.cells.at(-1);
  if(metric.value==='online'||metric.value==='recent')make('p','Latest sample: '+(latest.rosterAt?utc(latest.rosterAt):'Unknown')+' | Known status '+latest.known+' / '+latest.observed+' | Dated last actions '+latest.recentKnown+' / '+latest.observed,detail,'sx-caption');
  if(metric.value.startsWith('scanner'))make('p','Provider scanner observations, not continuous verified online presence.',detail,'sx-caption');
  if(metric.value==='attacks')make('p','Captured attacks only; missing hours may contain unrecorded fights.',detail,'sx-caption');
  make('p','Latest observed period: '+latest.period,detail,'sx-caption');
  const ours=tables.find(t=>t.g.key==='friendly')?.rows.find(r=>r.row.name===row.name)?.cells[h];const enemy=tables.find(t=>t.g.key!=='friendly')?.rows.find(r=>r.row.name===row.name)?.cells[h];
  const paired=fsPairedActivity(ours?.cells,enemy?.cells,metric.value);
  if(paired){const suffix=['online','recent'].includes(metric.value)?'%':'';fsVisualBars(detail,'Same-hour comparison',[['Our faction',paired.left,'#38bdf8'],['Opposition',paired.right,'#f87171']],n=>fmt(n)+suffix,['online','recent'].includes(metric.value)?100:null);make('p',paired.count+' matching sampled hour(s); coverage may differ by faction.',detail,'sx-caption');}
 }
 function draw(){
  if(!live())return;box.insertBefore(detail,methodology);chart.replaceChildren();detail.replaceChildren();detail.hidden=true;timeControls.hidden=!data||view.value==='hour';
  for(const [h,b] of hourButtons)b.setAttribute('aria-pressed',String(h===hourStart));
  if(!data)return;
  const source=make('div',null,chart,'fs-war-chart-context');make('strong',metric.options[metric.selectedIndex].textContent,source);make('small',days.value+' days | '+period.options[period.selectedIndex].textContent+' | TCT',source,'sx-caption');
  const peaks=make('div',null,chart,'fs-activity-peaks');
  for(const g of data.groups){
   const top=fsPeakActivityHours(g.series,metric.value,period.value),card=make('div',null,peaks,'fs-activity-peak-card');
   card.dataset.side=g.key==='friendly'?'friendly':'enemy';
   make('strong',g.key==='friendly'?'Our peak hours':'Enemy peak hours',card);
   const suffix=['online','recent'].includes(metric.value)?'%':'';
   const slots=make('div',null,card,'fs-activity-peak-slots');
   if(!top.length)make('small','Insufficient repeat observations',slots,'sx-caption');
   for(const p of top){const slot=make('div',null,slots,'fs-activity-peak-slot');make('strong',String(p.hour).padStart(2,'0')+':00',slot);make('small',fmt(p.value)+suffix,slot);slot.title=p.samples+' sampled hours (TCT)';slot.setAttribute('aria-label',String(p.hour).padStart(2,'0')+':00 TCT, '+fmt(p.value)+suffix+', '+p.samples+' samples');}
  }
  make('small','- = unknown | 0 = observed | Select a cell for details',chart,'sx-caption');
  const rr=rows(),tables=data.groups.map(g=>{const map=new Map(g.series.map(c=>[c.hour,c]));return {g,rows:rr.map(row=>({row,cells:Array.from({length:24},(_,h)=>summarise(row.dates.map(t=>map.get(t+h*H))))}))};});
  const peak=['online','recent'].includes(metric.value)?100:Math.max(1,...tables.flatMap(t=>t.rows.flatMap(r=>r.cells.map(c=>c?.value||0))));
  const legend=make('div',null,chart,'fs-heatmap-legend');chartKey(legend,[['Our faction','#38bdf8'],['Opposition','#f87171'],['Unknown','#526176']]);make('span','Shared scale: 0 to '+fmt(peak)+(['online','recent'].includes(metric.value)?'%':''),legend,'sx-caption');
  const pairedHours=fsHourlyPairedActivity(data.groups,metric.value,period.value);
  const left=data.groups.find(g=>g.key==='friendly'),right=data.groups.find(g=>g.key==='enemy');const filtered=g=>(g?.series||[]).filter(c=>period.value==='all'||c.period===period.value);const paired=left&&right?fsPairedActivity(filtered(left),filtered(right),metric.value):null;
  if(left&&right){const overview=make('section',null,chart,'fs-visual-board fs-war-matched-overview');chart.insertBefore(overview,peaks);make('h3','Matched activity overview',overview);if(paired){const isPct=['online','recent'].includes(metric.value),suffix=isPct?'%':'';const metrics=make('div',null,overview,'sx-grid');fsMetricCard(metrics,'Our average',fmt(paired.left)+suffix,{color:'#38bdf8',labelTag:'small'});fsMetricCard(metrics,'Enemy average',fmt(paired.right)+suffix,{color:'#f87171',labelTag:'small'});fsMetricCard(metrics,'Matched hours',String(paired.count),{labelTag:'small'});const gap=paired.left-paired.right;fsMetricCard(metrics,'Our minus enemy',(gap>0?'+':'')+fmt(gap)+(isPct?' pp':''),{labelTag:'small'});make('small','Only hours with observations from both factions; not a prediction.',overview,'sx-caption');}else make('small','No comparable sampled hours for this source and period.',overview,'sx-caption');}
  if(view.value==='hour'&&pairedHours?.some(x=>x.pair)){
   const overview=make('section',null,chart,'fs-visual-board fs-hour-compare');make('h3','24-hour activity comparison',overview);
   const isPct=['online','recent'].includes(metric.value),max=isPct?100:Math.max(1,...pairedHours.flatMap(x=>x.pair?[x.pair.left,x.pair.right]:[]));
   chartKey(overview,[['Our faction','#38bdf8'],['Opposition','#f87171'],['No paired sample','#526176']]);
   make('small','Same sampled hours | Scale 0 - '+fmt(max)+(isPct?'%':''),overview,'sx-caption');
   const graph=make('div',null,overview,'fs-hour-pairs');
   for(const {hour,pair} of pairedHours){const column=make('div',null,graph,'fs-hour-column');const plot=make('button',null,column,'fs-hour-pair');plot.type='button';const label=String(hour).padStart(2,'0')+':00 TCT';plot.setAttribute('aria-label',label+(pair?' | Ours '+fmt(pair.left)+' | Enemy '+fmt(pair.right)+' | '+pair.count+' paired samples':' | No paired sample'));plot.title=plot.getAttribute('aria-label');
    for(const [v,colour] of [[pair?.left,'#38bdf8'],[pair?.right,'#f87171']]){const bar=make('span',null,plot);evidenceBar(bar,v,max,colour);}
    plot.onclick=()=>{if(!live())return;for(const el of graph.querySelectorAll('button'))el.setAttribute('aria-pressed',String(el===plot));readout.replaceChildren();make('strong',label,readout);if(pair){fsVisualBars(readout,'Matched sample averages',[['Our faction',pair.left,'#38bdf8'],['Opposition',pair.right,'#f87171']],v=>fmt(v)+(isPct?'%':''),max);make('small',pair.count+' paired samples',readout,'sx-caption');}else make('small','No paired observations',readout,'sx-caption');};
    if(hour%6===0)make('small',String(hour).padStart(2,'0'),column,'sx-caption');
   }
   const readout=make('div',null,overview,'fs-hour-readout');make('small','Select an hour for exact values and coverage.',readout,'sx-caption');
  }
  const blocks=view.value==='hour'?[0,6,12,18]:[hourStart];
  for(const start of blocks){
   const block=make('div',null,chart,'fs-activity-block');
   const header=make('div',null,block,'fs-activity-grid fs-activity-axis');make('small','TCT',header,'sx-caption');
   for(let h=start;h<start+6;h++)make('small',String(h).padStart(2,'0'),header,'sx-caption');
   for(const {g,rows:rs} of tables){
    const colour=g.key==='friendly'?'56,189,248':'248,113,113',name=g.key==='friendly'?'Ours':'Enemy';
    if(view.value!=='hour')make('h4',name+(g.groupCount!==null?' | '+g.groupCount+' selected members':''),block);
    for(const {row,cells} of rs){
     const line=make('div',null,block,'fs-activity-grid');line.dataset.side=g.key==='friendly'?'friendly':'enemy';make('small',view.value==='hour'?name:row.name,line,'sx-caption');
     for(let h=start;h<start+6;h++){
      const c=cells[h],key=[g.key,row.name,h].join('|'),b=button(c?fmt(c.value):'-',line,()=>{selectedCell=key;for(const el of chart.querySelectorAll('button[data-activity-cell]'))el.setAttribute('aria-pressed',String(el.dataset.activityCell===key));line.after(detail);cellDetail(g,row,h,c,tables);});b.dataset.activityCell=key;b.dataset.known=String(!!c);b.dataset.partial=String(!!c?.partial);
      const alpha=c?Math.max(.09,Math.min(.85,c.value/peak*.8)):.04;
      b.style.cssText='background:rgba('+colour+','+alpha+');border-color:'+(c?.partial?'#64748b':'#24364d')+';color:'+(c?'#f1f5f9':'#94a3b8');
      b.title=name+' '+row.name+' '+h+':00 TCT | '+(c?fmt(c.value)+' / '+c.n+' sampled hour(s)':'Unknown');b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(selectedCell===key));
      if(selectedCell===key){line.after(detail);cellDetail(g,row,h,c,tables);}
     }
    }
   }
  }
  const evidence=make('section',null,chart,'fs-activity-coverage sx-card');make('h3','Source coverage',evidence);
  for(const {g,rows:rs} of tables){
   const known=rs.reduce((n,r)=>n+r.cells.filter(Boolean).length,0),total=rs.length*24;
   const coverage=make('div',null,evidence,'fs-activity-coverage-row');make('strong',(g.key==='friendly'?'Our faction':'Opposition')+' evidence',coverage);make('span',known+' / '+total+' cells'+(g.groupCount!==null?' | '+g.groupCount+' members':''),coverage,'sx-caption');fsVisualTrack(coverage,known,total,g.key==='friendly'?'#38bdf8':'#f87171');
   make('p',(g.scannerAt?'Scanner last fetched '+utc(g.scannerAt):'Faction scanner unavailable for this scope')+(!g.archiveAvailable?' | Combat archive unavailable':''),evidence,'sx-caption');
  }
  note.textContent=data.method;
 }
 async function load(force=false){
  if(!live()||!parent.open||busy&&!force)return;
  const token=++serial;busy=true;last=Date.now();refresh.disabled=true;
  const selected=selectedPlayer(),side=selected?scope.value:'all',group=scope.value==='heavy'?'heavy':'all';
  try{
   const query='?days='+days.value+'&side='+side+'&group='+group+(selected?'&player='+selected:'');
   const r=await v3('war-activity'+query,'GET',auth);
   if(!live()||!parent.open||token!==serial)return;
   if(r?.phase?.warId!==warId||!r.activity||!Array.isArray(r.activity.groups))throw warProjectionError(r,warId);
   data=r.activity;populatePlayers();
   if(!manualMetric){metric.value=fsPreferredActivityMetric(data.groups,scope.value);prefs.metric=metric.value;}
   if(['friendly','enemy'].includes(scope.value)&&selectedPlayer()!==selected){void load(true);return;}
   if(['friendly','enemy'].includes(scope.value)&&!selectedPlayer()){data=null;draw();meta.textContent='No observed players available for this scope.';emptyState(chart,'No observed players','Choose another activity scope.');return;}
   draw();meta.textContent='Updated '+stamp(r.asOf)+' | TCT';note.textContent=(data.method||'')+warEvidenceNote(r);
  }catch(e){if(live()&&token===serial){data=null;draw();note.textContent='';meta.textContent=warLoadError(e);emptyState(chart,'Activity unavailable','Refresh to retry. Missing observations are not zero activity.');}}
  finally{if(token===serial){busy=false;refresh.disabled=false;}}
 }
 const reload=()=>{selectedCell=null;data=null;draw();loadingState(chart,'Reading comparative activity');meta.textContent='Loading activity history...';void load(true);};
 days.onchange=reload;scope.onchange=()=>{manualMetric=false;prefs.manualMetric=false;populatePlayers();reload();};player.onchange=reload;
 view.onchange=period.onchange=()=>{selectedCell=null;draw();};metric.onchange=()=>{manualMetric=true;prefs.manualMetric=true;selectedCell=null;draw();};
 parent.ontoggle=()=>{if(parent.open)void load(true);else{serial++;busy=false;data=null;selectedCell=null;chart.replaceChildren();detail.replaceChildren();detail.hidden=true;timeControls.hidden=true;player.replaceChildren();note.textContent='';}};
 return {tick:()=>{if(live()&&parent.open&&Date.now()-last>=300000)void load();}};
}
function fsOpponentResults(wars){
 const wins=wars.filter(w=>w.result==='win').length,losses=wars.filter(w=>w.result==='loss').length;
 const decided=wins+losses;
 return {wins,losses,unknown:wars.length-decided,rate:decided?Math.round(100*wins/decided):null};
}
function renderOpponentHistory(parent){
 const box=make('section',null,parent,'sx-card fs-opponent-history');
 const {refresh}=fsToolbar(box,'Previous ranked wars',()=>void load());
 const meta=make('small','Loading official war history...',box,'sx-caption'),body=make('div',null,box);
 const auth=session.token,player=verified.id,warId=verified.war.warId,opponentId=verified.war.opponentId,epoch=featureEpoch;
 const prefs=fsViewState('war-opponent-history',()=>({result:'all',limit:6}));let busy=false,last=0,limit=prefs.limit,history=null;
 const live=()=>box.isConnected&&!panel.hidden&&!document.hidden&&!usualWarView&&session?.token===auth&&session.expires>Date.now()&&verified?.id===player&&verified?.war?.warId===warId&&verified?.war?.opponentId===opponentId&&featureEpoch===epoch&&canViewWarReadiness(verified)&&['preparing','stacking','war'].includes(warMode(verified.war));
 const fmt=n=>Number.isFinite(n)?new Intl.NumberFormat('en-GB',{maximumFractionDigits:1}).format(n):'Unknown';
 const date=n=>Number.isFinite(n)?new Date(n*1000).toISOString().slice(0,10):'Unknown';
 function draw(){
  body.replaceChildren();if(!history)return;
  const wars=history.wars,{wins,losses,rate}=fsOpponentResults(wars);
  if(!wars.length){emptyState(body,'No completed ranked wars returned','Official history may be limited to the latest records.');return;}
  const grid=make('div',null,body,'sx-grid');
  for(const [label,value] of [['Wars returned',wars.length],['Wins / losses',wins+' / '+losses],['Win rate',rate===null?'Unknown':rate+'%'],['Latest score',fmt(wars[0].score)]])fsMetricCard(grid,label,String(value),{labelTag:'small'});
  const overview=make('section',null,body,'sx-card fs-history-overview');make('h3','Recent ranked-war results',overview);
  const form=make('div',null,overview,'fs-war-form');form.setAttribute('aria-label','Recent results, newest first');
  for(const w of wars.slice(0,10)){const mark=make('span',w.result==='win'?'W':w.result==='loss'?'L':'?',form);mark.dataset.result=w.result||'unknown';mark.title=(w.opponentName||'Faction #'+w.opponentId)+' | '+date(w.end);}
  make('small','Newest first | W win, L loss, ? unverified',overview,'sx-caption');
  const results=fsVisualBars(overview,'Results breakdown',[['Wins',wins,'#4ade80'],['Losses',losses,'#f87171'],['Unverified',wars.length-wins-losses,'#94a3b8']],String,wars.length);results.classList.add('fs-history-results-chart');
  const recent=wars.slice(0,6).reverse(),peak=Math.max(1,...recent.flatMap(w=>[w.score,w.against]).filter(v=>Number.isFinite(v)&&v>=0));
  const scores=make('div',null,overview,'fs-history-series');make('h4','Score comparison across recent wars',scores);chartKey(scores,[['Opposition','#f87171'],['Their opponent','#94a3b8']]);
  for(const w of recent){const row=make('div',null,scores,'fs-history-series-row');const h=make('div',null,row,'fs-scan-title');make('strong',w.opponentName||'Faction #'+w.opponentId,h);make('small',date(w.end),h,'sx-caption');for(const [label,v,col] of [['Opposition',w.score,'#f87171'],['Other faction',w.against,'#94a3b8']]){const line=make('div',null,row,'fs-visual-line');make('span',label,line);make('strong',fmt(v),line);fsVisualTrack(line,v,peak,col);}}
  make('small','Shared scale: 0 - '+fmt(peak)+' points | oldest first',scores,'sx-caption');
  const list=make('div',null,body,'fs-scan-list');make('h3','Individual war reports',list);
  const filter=make('select',null,list);filter.setAttribute('aria-label','Filter historical results');for(const [v,label] of [['all','All '+wars.length],['win','Wins '+wins],['loss','Losses '+losses],['unknown','Unknown '+(wars.length-wins-losses)]]){const o=make('option',label,filter);o.value=v;}fsRestoreSelect(filter,prefs.result);fsWarSegmented(filter,[...filter.options].map(o=>[o.value,o.textContent]),'Filter historical results');filter.onchange=()=>{prefs.result=filter.value;limit=prefs.limit=6;draw();};
  const shown=wars.filter(w=>prefs.result==='all'||prefs.result==='unknown'&&!['win','loss'].includes(w.result)||w.result===prefs.result);make('small','Showing '+Math.min(limit,shown.length)+' of '+shown.length+' matching wars',list,'sx-caption');
  for(const w of shown.slice(0,limit)){
   const card=make('div',null,list,'sx-card fs-history-scorecard');
   const row=make('div',null,card,'fs-history-heading'),identity=make('div',null,row,'fs-history-identity');link(w.opponentName||'Faction #'+w.opponentId,'factions.php?step=profile&ID='+w.opponentId,identity);
   make('small',date(w.end)+' | #'+w.warId,identity,'sx-caption');
   const result=make('strong',w.result==='win'?'WIN':w.result==='loss'?'LOSS':'UNKNOWN',row,'fs-history-result');result.dataset.result=w.result;
   const scoreGrid=make('div',null,card,'fs-war-history-scoreline');for(const [label,value,color] of [['Enemy',w.score,'#f87171'],['Other faction',w.against,'#94a3b8']]){const cell=make('div',null,scoreGrid);make('small',label,cell,'sx-caption');const val=make('strong',fmt(value),cell);val.style.color=color;}const gap=Number.isFinite(w.score)&&Number.isFinite(w.against)?w.score-w.against:null;const margin=make('div',null,card,'fs-war-history-margin');make('small','Score difference',margin,'sx-caption');const value=make('strong',Number.isFinite(gap)?(gap>0?'+':'')+fmt(gap):'Unknown',margin);value.style.color=gap===null?'#94a3b8':gap>0?'#4ade80':gap<0?'#f87171':'#e8f6ff';const max=Math.max(1,...[w.score,w.against].filter(Number.isFinite));for(const [v,col] of [[w.score,'#f87171'],[w.against,'#94a3b8']])fsVisualTrack(card,v,max,col);
   if(wars.indexOf(w)<6){
    const details=make('details',null,card,'fs-visual-section');make('summary','Attack efficiency & member results',details);
    const content=make('div',null,details);let loaded=false,serial=0;
    async function loadReport(){
     const token=++serial;content.replaceChildren();loadingState(content,'Reading official report');
     try{
      const r=await v3('war-opponent-history?report='+w.warId,'GET',auth);
      if(!live()||!details.open||!content.isConnected||token!==serial)return;
      if(r?.phase?.warId!==warId||r.phase.opponentId!==opponentId)throw warProjectionError(r,warId);
      content.replaceChildren();const p=r.report;
      if(!p){emptyState(content,'Report awaiting collection','The shared Worker collects the latest six reports.');button('Retry',content,()=>void loadReport());return;}
      if(p.warId!==w.warId||p.opponentId!==opponentId||!Array.isArray(p.members))throw warProjectionError(r,warId);
      const efficiency=(score,attacks)=>Number.isFinite(score)&&Number.isFinite(attacks)&&attacks>0?score/attacks:null;
      const grid=make('div',null,content,'sx-grid');
      for(const [label,value] of [['Attacks',fmt(p.attacks)],['Score / attack',fmt(efficiency(p.score,p.attacks))],['Reported members',String(p.members.length)]])fsMetricCard(grid,label,value,{labelTag:'small'});
      const board=make('div',null,content),sort=make('select',null,content);sort.setAttribute('aria-label','Sort historical enemy performance');content.insertBefore(sort,board);
      for(const [v,label] of [['score','Highest score'],['attacks','Most attacks'],['efficiency','Score per attack'],['low','Lowest observed score']]){const option=make('option',label,sort);option.value=v;}
      let memberLimit=5;
      function drawMembers(){
       board.replaceChildren();const key=sort.value,metric=m=>key==='efficiency'?efficiency(m.score,m.attacks):key==='attacks'?m.attacks:m.score;
       const rows=p.members.slice().sort((a,b)=>Number(Number.isFinite(metric(b)))-Number(Number.isFinite(metric(a)))||(Number.isFinite(metric(a))&&Number.isFinite(metric(b))?(key==='low'?metric(a)-metric(b):metric(b)-metric(a)):0)||a.id-b.id);
       const shown=rows.filter(m=>Number.isFinite(metric(m))&&metric(m)>=0).slice(0,5);
       if(shown.length)fsVisualBars(board,(key==='low'?'Lowest observed score':key==='attacks'?'Most attacks':key==='efficiency'?'Score per attack':'Highest score'),shown.map(m=>[m.name||'Player #'+m.id,metric(m),'#f87171']),fmt);
       for(const m of rows.slice(0,memberLimit)){const row=make('div',null,board,'fs-history-member');const who=make('div',null,row);link(m.name||'Player #'+m.id,'profiles.php?XID='+m.id,who);make('small',fmt(m.score)+' pts | '+fmt(m.attacks)+' hits',who,'sx-caption');const metricBox=make('div',null,row);make('strong',fmt(efficiency(m.score,m.attacks)),metricBox);make('small','pts/hit',metricBox,'sx-caption');}
       if(rows.length>memberLimit)button('Show more ('+(rows.length-memberLimit)+')',board,()=>{memberLimit+=15;drawMembers();});
      }
      sort.onchange=()=>{memberLimit=5;drawMembers();};drawMembers();
      make('small','Official historical score per attack; not energy efficiency or battle strength.',content,'sx-caption');loaded=true;
     }catch(e){if(live()&&details.open&&content.isConnected&&token===serial){content.replaceChildren();emptyState(content,'Report unavailable',warLoadError(e));button('Retry',content,()=>void loadReport());}}
    }
    details.ontoggle=()=>{if(details.open&&!loaded)void loadReport();else if(!details.open)serial++;};
   }
  }
  if(!shown.length)emptyState(list,'No matching wars','Change the result filter.');if(shown.length>limit)button('Show all '+shown.length+' matching wars',body,()=>{limit=prefs.limit=shown.length;draw();});
  if(wins+losses!==wars.length)make('small',(wars.length-wins-losses)+' result(s) unverified',body,'sx-caption');
 }
 async function load(){
  if(!live()||busy)return;busy=true;last=Date.now();refresh.disabled=true;
  if(!history){body.replaceChildren();loadingState(body,'Reading ranked wars');}
  try{
   const r=await v3('war-opponent-history','GET',auth);if(!live())return;
   if(r?.phase?.warId!==warId||r.phase.opponentId!==opponentId)throw warProjectionError(r,warId);
   if(!r.history){history=null;body.replaceChildren();emptyState(body,'History awaiting collection','Refresh after the shared Worker has collected official ranked wars.');meta.textContent='Not collected';return;}
   if(r.history.opponentId!==opponentId||!Array.isArray(r.history.wars)||!Number.isFinite(r.history.at))throw warProjectionError(r,warId);
   history=r.history;draw();meta.textContent='Official Torn history | '+stamp(history.at)+(Date.now()-history.at>3600000?' | Stale':'');
  }catch(e){if(live()){if(!history){body.replaceChildren();emptyState(body,'History unavailable','Refresh to retry.');}meta.textContent=warLoadError(e);}}
  finally{busy=false;refresh.disabled=false;}
 }
 void load();return {tick:()=>{if(live()&&!body.querySelector('details[open]')&&Date.now()-last>=300000)void load();}};
}
function fsSkullWorkload(rows,hitters){
 const byId=new Map(hitters.map(h=>[h.id,{id:h.id,name:h.name,primary:0,backup:0,proposed:0,review:0}]));
 for(const p of rows){if(p.assignment){const x=byId.get(p.assignment.primary);if(x)x.primary++;for(const id of new Set(p.assignment.backups||[])){if(id===p.assignment.primary)continue;const b=byId.get(id);if(b)b.backup++;}}else if(p.candidate){const x=byId.get(p.proposal?.primary);if(x)x.proposed++;const y=byId.get(p.reviewProposal?.primary);if(y)y.review++;}}
 return [...byId.values()].sort((a,b)=>b.primary-a.primary||b.proposed-a.proposed||a.name.localeCompare(b.name));
}
function renderSkullPlanning(parent,targetId=null){
 const box=make('section',null,parent,'sx-card fs-skull-planning');
 const {bar:head,refresh}=fsToolbar(box,'Black Skull planning',()=>void load(true));
 const meta=make('p','Loading shared assignments...',box,'sx-caption');
 const summary=make('div',null,box,'sx-grid'),workload=make('div',null,box,'fs-skull-workload'),policy=make('div',null,box);
 const search=make('input',null,box);search.type='search';search.placeholder='Find enemy target';search.style.width='100%';search.setAttribute('aria-label','Search Black Skull targets');
 const filter=make('select',null,box);filter.setAttribute('aria-label','Black Skull coverage filter');filter.style.width='100%';
 for(const [v,t] of [['targets','Specialist targets'],['unassigned','Unassigned targets'],['gap','No favourable Skull'],['review','Close matchup review'],['assigned','Assigned'],['locked','Locked'],['all','All enemies / manual additions']]){const o=make('option',t,filter);o.value=v;}
 const status=make('small','',box,'sx-caption'),list=make('div',null,box,'fs-scan-list'),audit=make('details',null,box,'sx-card'),sources=make('details',null,box,'sx-card');make('summary','Data sources & limitations',sources);const note=make('p','',sources,'sx-caption');
 make('summary','Assignment audit history',audit);const events=make('div',null,audit);
 const auth=session.token,id=verified.id,warId=verified.war.warId,epoch=featureEpoch;
 const prefs=fsViewState('war-skulls',()=>({query:'',filter:'targets',limit:15,expanded:new Set()}));let data=null,canManage=false,busy=false,mutating=false,serial=0,last=0,limit=prefs.limit,expanded=prefs.expanded;
 search.value=prefs.query;fsBindSelects(prefs,{filter});if(Number.isSafeInteger(targetId)&&targetId>0){search.value=String(targetId);filter.value='all';limit=15;}fsSearchControl(search);const quickHost=make('div',null,box);box.insertBefore(quickHost,status);const updateQuick=fsWarQuickFilters(quickHost,filter,[['targets','Targets'],['unassigned','Unassigned'],['gap','Coverage gap'],['review','Review'],['assigned','Assigned'],['locked','Locked'],['all','All']],()=>changeFilters());const resultCount=make('small','',box,'sx-caption fs-war-result-count');box.insertBefore(resultCount,list);loadingState(list,'Reading shared assignments',true);
 const live=()=>box.isConnected&&!panel.hidden&&!document.hidden&&!usualWarView&&session?.token===auth&&session.expires>Date.now()&&verified?.id===id&&verified?.war?.warId===warId&&featureEpoch===epoch&&canViewWarReadiness(verified)&&['preparing','stacking','war'].includes(warMode(verified.war));
 const num=n=>Number.isFinite(n)?new Intl.NumberFormat('en-GB',{notation:'compact',maximumFractionDigits:2}).format(n):'Unknown';
 const time=n=>Number.isFinite(n)?stamp(n):'Unknown';
 const hitter=id=>data?.hitters.find(p=>p.id===id)?.name||'#'+id;
 const editable=()=>canManage&&data?.rosterComplete&&!busy&&!mutating;
 const input=(host,label,type,value)=>{const l=make('label',label,host,'sx-caption');const e=make('input',null,l);e.type=type;e.value=value??'';e.style.width='100%';return e;};
 function confirmed(host,label,action){
  const l=make('label',null,host,'sx-caption');const c=make('input',null,l);c.type='checkbox';make('span',' Confirm shared plan change',l);
  const b=button(label,host,()=>{if(!c.checked){status.textContent='Confirm before publishing.';return;}if(editable())void action();});b.disabled=!editable();return b;
 }
 function matchesSkull(p,f){return f==='all'||f==='targets'&&p.candidate||f==='unassigned'&&p.candidate&&!p.assignment||f==='gap'&&p.candidate&&!p.viable||f==='review'&&p.candidate&&!!p.reviewProposal||f==='assigned'&&p.assignment||f==='locked'&&p.assignment?.lock;}
 function draw(){
  if(!live())return;fsCaptureRows(list,expanded);summary.replaceChildren();workload.replaceChildren();policy.replaceChildren();list.replaceChildren();updateQuick(data?.rows||null,!!data?.enemyFresh,matchesSkull);resultCount.textContent='';if(!data)return;
  for(const [label,n,color] of [['Specialist targets',data.summary.targets,null],['Assigned',data.summary.assigned,'#38bdf8'],['Unassigned',data.summary.unassigned,'#fbbf24'],['No favourable Skull',data.summary.withoutViable,'#f87171']])fsMetricCard(summary,label,data.enemyFresh?num(n):'Unknown',{color,labelTag:'small'});
  const meter=make('div',null,summary,'sx-card');meter.style.gridColumn='1/-1';make('small','Assignment coverage',meter,'sx-caption');fsVisualTrack(meter,data.enemyFresh?data.summary.assigned:null,data.summary.targets,'#38bdf8');make('small',data.summary.locked+' locked | '+data.hitters.length+' eligible Skulls',meter,'sx-caption');const chart=fsVisualBars(summary,'Specialist target coverage',[['Assigned',data.enemyFresh?data.summary.assigned:null,'#38bdf8'],['Unassigned',data.enemyFresh?data.summary.unassigned:null,'#fbbf24'],['No favourable Skull',data.enemyFresh?data.summary.withoutViable:null,'#f87171']],num,data.enemyFresh?data.summary.targets:null);chart.style.gridColumn='1/-1';make('small','Coverage indicators can overlap.',chart,'sx-caption');
  const loads=fsSkullWorkload(data.rows,data.hitters);
  const board=make('section',null,workload,'fs-visual-board fs-skull-load-board');make('h3','Black Skull workload',board);make('small',data.rosterComplete?'Shared assignments vs unpublished suggestions':'Incomplete roster - counts reflect captured targets only',board,'sx-caption');
  const peak=Math.max(1,...loads.map(h=>h.primary+h.proposed+h.review));
  for(const h of loads){const line=make('div',null,board,'fs-skull-load-row');make('strong',h.name,line);make('small',h.primary+' primary / '+h.backup+' backup',line,'sx-caption');const bar=make('div',null,line,'fs-skull-load-track');bar.setAttribute('aria-hidden','true');for(const [n,col] of [[h.primary,'#38bdf8'],[h.proposed,'#4ade80'],[h.review,'#fbbf24']]){if(n){const seg=make('span',null,bar);seg.style.width=(100*n/peak)+'%';seg.style.background=col;}}make('small',h.proposed+' suggested / '+h.review+' review',line,'sx-caption');}
  if(!loads.length)make('small','No eligible Black Skulls reported.',board,'sx-caption');
  else chartKey(board,[['Assigned primary','#38bdf8'],['Suggested','#4ade80'],['Close review','#fbbf24']]);
  make('small',canManage?(data.rosterComplete?'Shared editing enabled':'Editing paused - incomplete roster'):'Read-only planning',policy,'sx-caption');
  if(data.orphanAssignments.length)make('small',data.orphanAssignments.length+' retained assignments outside roster',policy,'sx-caption');
  const policyBox=make('details',null,policy,'sx-card fs-skull-editor');make('summary','Shared policy and manual targets',policyBox);
  make('small','Revision '+data.revision+' | '+(data.metric==='legacy'?'Relative BSS':'Relative BSE'),policyBox,'sx-caption');make('small',data.strongest?'Strongest known regular: '+data.strongest.name+' ('+num(data.strongest.value)+')':'Strongest regular unknown',policyBox,'sx-caption');make('small',data.missingRegular+' regulars missing strength',policyBox,'sx-caption');
  make('p','Return hold: '+data.holdMinutes+' minutes | Manual targets: '+(data.manual.join(', ')||'None'),policyBox,'sx-caption');
  if(canManage){
   const metric=make('select',null,policyBox);for(const [v,t] of [['bse','Relative BSE'],['legacy','Relative BSS']]){const o=make('option',t,metric);o.value=v;}metric.value=data.metric;
   const hold=input(policyBox,'Return hold (5-120 minutes)','number',data.holdMinutes);hold.min=5;hold.max=120;
   const manual=input(policyBox,'Manual enemy IDs, comma-separated','text',data.manual.join(', '));
   confirmed(policyBox,'Save shared policy',()=>{const ids=manual.value.trim()?manual.value.split(',').map(x=>Number(x.trim())):[];if(ids.some(n=>!validId(n))){status.textContent='Invalid manual IDs.';return;}return mutate({type:'policy',metric:metric.value,holdMinutes:Number(hold.value),manual:ids});});
  }
  const q=search.value.trim().toLowerCase(),f=filter.value;
  const rows=data.rows.filter(p=>(!q||p.name.toLowerCase().includes(q)||String(p.id).includes(q))&&matchesSkull(p,f));prefs.query=search.value;prefs.filter=filter.value;prefs.limit=limit;resultCount.textContent='Showing '+Math.min(limit,rows.length)+' of '+rows.length+' matching targets';
  for(const p of rows.slice(0,limit)){
   const item=make('details',null,list,'sx-card fs-player-card fs-scan-player');item.style.setProperty('--fs-scan-colour',p.claim||p.assignment?.lock?'#c084fc':p.assignment?'#4ade80':p.candidate&&!p.viable?'#f87171':p.candidate?'#fbbf24':'#94a3b8');fsRememberRow(item,p.id,expanded);
   const title=fsPlayerSummary(item,p.name,p.assignment?(p.assignment.lock?'Locked':'Assigned'):p.reviewProposal?'Needs matchup review':p.candidate?'Unassigned':'Not classified',num(p.value)+(data.metric==='legacy'?' BSS':' BSE'),!data.enemyFresh?'Stale intel':p.viable+' favourable',p.assignment?'good':p.candidate?'warn':'unknown');
   const who=title.querySelector('.fs-war-roster-identity');if(p.assignment)make('small','Primary: '+hitter(p.assignment.primary),who,'sx-caption');else if(p.proposal)make('small','Suggested: '+hitter(p.proposal.primary),who,'sx-caption');if(p.reviewProposal)make('small','Close priority review: '+hitter(p.reviewProposal.primary),who,'sx-warn');
   if(p.assignment)make('small',p.assignment.backups.length+' backups | '+String(p.state||'UNKNOWN_STATUS').replaceAll('_',' ').toLowerCase(),who,'sx-caption');
   if(p.claim)make('small','Claimed: '+hitter(p.claim.hitter)+' until '+time(p.claim.expires),who,'sx-caption');
   fsLazyDetails(item,live,()=>{
   link('Torn profile ['+p.id+']','profiles.php?XID='+p.id,item);
   make('small','Priority '+p.priority+' | '+(p.enemyState||'Unknown')+' | '+(p.country||'Unknown'),item,'sx-caption');
   const why=make('details',null,item,'fs-visual-section');make('summary','Target classification',why);for(const reason of p.reasons)make('small',reason,why,'sx-caption');if(!p.reasons.length)make('small','No specialist classification established',why,'sx-caption');
   if(p.assignment){
    const x=p.assignment;
    const assign=make('div',null,item,'sx-grid');fsMetricCard(assign,'Primary',hitter(x.primary),{labelTag:'small',valueClass:''});fsMetricCard(assign,'Backups',String(x.backups.length),{labelTag:'small'});
    const details=make('details',null,item,'fs-visual-section');make('summary','Backups & assignment state',details);for(const [i,backup] of x.backups.entries())make('small',(i+1)+'. '+hitter(backup),details,'sx-caption');make('small','State '+(p.state||'UNKNOWN_STATUS')+(p.stateReason?' | '+p.stateReason:'')+' | Verified '+time(p.verifiedAt),details,'sx-caption');
    if(x.lock)make('p','Locked: '+(x.lock.reason||'Manual lock'),item,'sx-caption');
   }
   if(p.claim)make('p','Active claim: '+hitter(p.claim.hitter)+' until '+time(p.claim.expires),item,'sx-caption');
   const choices=make('details',null,item);make('summary','Candidate Black Skulls ('+p.viable+' favourable)',choices);
   for(const c of p.candidates){
    const line=make('div',null,choices,'fs-skull-candidate');const main=make('div',null,line,'fs-skull-candidate-main');make('strong',c.name,main);make('small',c.classification+' | '+c.availability,main,'sx-caption');if(c.priority){const fit=make('small',c.priority.tier==='priority'?'Priority strength band':c.priority.tier==='backup'?'Lower-strength backup':c.priority.tier==='above'?'Above strength band':'Band unknown',main,'fs-target-fit');fit.dataset.tier=c.priority.tier==='priority'?'P':c.priority.tier==='backup'?'B':'U';}
    const metrics=make('div',null,line,'fs-skull-candidate-metrics');make('strong','Est. FF '+(Number.isFinite(c.estimatedFF)?c.estimatedFF.toFixed(2):'?'),metrics);make('small',c.wins+'W / '+c.losses+'L',metrics,'sx-caption');make('small',c.country||'Location unknown',metrics,'sx-caption');
   }
   if(p.proposal){const proposal=make('details',null,item,'fs-visual-section');make('summary','Suggested assignment',proposal);make('strong',hitter(p.proposal.primary),proposal);for(const [i,backup] of p.proposal.backups.entries())make('small',(i+1)+'. '+hitter(backup),proposal,'sx-caption');}
   else make('small','No known favourable Skull',item,'sx-caption');
   if(p.reviewProposal){make('p','Review '+hitter(p.reviewProposal.primary)+': '+p.reviewProposal.reason,item,'sx-warn');if(p.reviewProposal.backups?.length)make('small','Favourable backup options: '+p.reviewProposal.backups.map(hitter).join(', '),item,'sx-caption');}
   if(canManage){
    if(!p.manual)button('Add to manual targets',item,()=>{if(editable()&&window.confirm('Add '+p.name+' to shared manual targets?'))void mutate({type:'policy',metric:data.metric,holdMinutes:data.holdMinutes,manual:[...new Set([...data.manual,p.id])]});}).disabled=!editable();
    else button('Remove manual designation',item,()=>{if(editable()&&window.confirm('Remove manual designation for '+p.name+'? Existing assignment is retained.'))void mutate({type:'policy',metric:data.metric,holdMinutes:data.holdMinutes,manual:data.manual.filter(x=>x!==p.id)});}).disabled=!editable();
    if(!p.assignment?.lock&&!p.claim){
     const editor=make('details',null,item,'fs-skull-editor');make('summary','Edit / publish assignment',editor);
     const primary=make('select',null,editor);primary.setAttribute('aria-label','Primary Skull');
     for(const [v,t] of [['','Select primary'],...data.hitters.map(h=>[String(h.id),h.name])]){const o=make('option',t,primary);o.value=v;}
     primary.value=String(p.assignment?.primary??p.proposal?.primary??'');
     const backups=input(editor,'Ordered backup IDs (comma-separated)','text',(p.assignment?.backups??p.proposal?.backups??[]).join(', '));
     const names=make('div',null,editor,'fs-skull-backup-names');make('small','Tap a name to add or remove a backup. Order is preserved.',names,'sx-caption');const picks=make('div',null,names,'fs-skull-backup-picks');const pickButtons=new Map();const readBackups=()=>backups.value.trim()?backups.value.split(',').map(x=>Number(x.trim())):[];
     function syncPicks(){const selected=readBackups();for(const [id,b] of pickButtons){const i=selected.indexOf(id);b.textContent=(i>=0?(i+1)+'. ':'')+hitter(id);b.setAttribute('aria-pressed',String(i>=0));b.disabled=!editable()||String(id)===primary.value;}}
     for(const h of data.hitters){const b=button(h.name,picks,()=>{if(!editable()||String(h.id)===primary.value)return;const current=readBackups();if(current.some(id=>!validId(id))){status.textContent='Correct invalid backup IDs first.';return;}backups.value=(current.includes(h.id)?current.filter(id=>id!==h.id):[...current,h.id]).join(', ');syncPicks();});pickButtons.set(h.id,b);}
     backups.addEventListener('input',syncPicks);primary.addEventListener('change',()=>{const current=readBackups();if(current.every(validId))backups.value=current.filter(id=>String(id)!==primary.value).join(', ');syncPicks();});syncPicks();
     if(p.reviewProposal&&!p.assignment)button('Load close-match review draft',editor,()=>{if(!editable())return;primary.value=String(p.reviewProposal.primary);backups.value=(p.reviewProposal.backups||[]).filter(id=>id!==p.reviewProposal.primary).join(', ');syncPicks();status.textContent='Review draft loaded; confirm only after checking combat evidence.';}).disabled=!editable();
     const priority=input(editor,'Priority 0-100','number',p.priority);priority.min=0;priority.max=100;
     const ids=make('details',null,editor,'fs-visual-section');make('summary','Candidate IDs',ids);for(const h of data.hitters){const line=make('div',null,ids,'sx-row');make('span',h.name,line);make('small',String(h.id),line,'sx-caption');}
     confirmed(editor,'Publish shared assignment',()=>{const b=readBackups(),chosen=Number(primary.value),eligible=new Set(data.hitters.map(h=>h.id));if(!eligible.has(chosen)||b.length>20||b.some(id=>!eligible.has(id)||id===chosen)||new Set(b).size!==b.length){status.textContent='Select an eligible primary and distinct eligible backups (maximum 20).';return;}return mutate({type:'assign',target:p.id,primary:chosen,backups:b,priority:Number(priority.value)});});
    }
    if(p.assignment){
     const lock=make('details',null,item,'fs-skull-editor');make('summary',p.assignment.lock?'Unlock assignment':'Lock assignment',lock);const reason=input(lock,'Reason','text','');reason.maxLength=120;
     confirmed(lock,p.assignment.lock?'Unlock assignment':'Lock assignment',()=>mutate({type:p.assignment.lock?'unlock':'lock',target:p.id,reason:reason.value.trim()}));
    }
   }
   });
  }
  if(!rows.length)make('p','No matching targets. Review roster and intelligence coverage.',list,'sx-caption');
  if(rows.length>limit)button('Show more ('+(rows.length-limit)+')',list,()=>{limit+=15;draw();});
  note.textContent=data.method+(!data.historyAvailable?' Combat archive unavailable.':data.historyTruncated?' Combat archive capped.':'');
 }
 async function load(force=false){
  if(!live()||!parent.open||mutating||busy&&!force)return;const token=++serial;busy=true;last=Date.now();refresh.disabled=true;
  try{
   const r=await v3('war-skulls','GET',auth);if(!live()||!parent.open||token!==serial)return;
   if(r?.phase?.warId!==warId||!r.planning||!Array.isArray(r.planning.rows))throw Error('Planning unavailable');
   data=r.planning;canManage=r.canManage===true;busy=false;draw();events.replaceChildren();
   for(const e of r.events||[]){const x=e.event||{};make('p','Rev '+e.revision+' | '+time(e.at)+' | '+String(x.type||'Unknown')+' | Actor '+String(x.actor??'Unknown')+(x.target?' | Target '+x.target:'')+(x.primary?' | Primary '+hitter(x.primary):'')+(x.changes?.length?' | '+x.changes.length+' state change(s)':''),events,'sx-caption');}
   meta.textContent='Shared plan updated '+time(data.planUpdated)+' | Intel refreshed '+time(r.asOf);
  }catch(e){if(live()&&token===serial){data=null;canManage=false;draw();events.replaceChildren();emptyState(list,'Shared assignments unavailable','Refresh to retry.');meta.textContent=warLoadError(e);}}
  finally{if(token===serial){busy=false;refresh.disabled=false;}}
 }
 async function mutate(command){
  if(!live()||!editable())return;mutating=true;status.textContent='Publishing shared revision '+data.revision+'...';
  try{await v3('war-skulls','PUT',auth,{warId,revision:data.revision,command});if(live())status.textContent='Shared plan saved.';}
  catch(e){if(live())status.textContent=e.status===409?'Plan changed or unavailable. Refresh before editing.':e.message||'Plan not saved.';}
  finally{mutating=false;if(live()&&parent.open)void load(true);}
 }
 function changeFilters(){if(!live())return;limit=15;prefs.query=search.value;prefs.filter=filter.value;prefs.limit=limit;draw();}
 fsDebouncedSearch(search,changeFilters,live);filter.onchange=changeFilters;
 parent.ontoggle=()=>{if(parent.open)void load(true);else{serial++;busy=false;data=null;canManage=false;expanded.clear();summary.replaceChildren();workload.replaceChildren();policy.replaceChildren();list.replaceChildren();updateQuick(null,false,matchesSkull);resultCount.textContent='';events.replaceChildren();note.textContent='';status.textContent='';}};
 return {tick:()=>{if(live()&&parent.open&&Date.now()-last>=60000&&!mutating&&!box.querySelector('.fs-skull-editor[open],details[open] input:focus,details[open] select:focus'))void load();}};
}
// Visual readiness measure. Unknown is not a measured zero.
function warVisualMeasure(parent,label,value,total,display,colour,action){
 const tile=make(action?'button':'div',null,parent,'fs-war-measure');
 if(action){tile.type='button';tile.onclick=action;tile.setAttribute('aria-label',label+': '+display+'; open details');}
 const known=Number.isFinite(value)&&Number.isFinite(total)&&total>0;
 const ring=make('span',null,tile,'fs-war-ring');ring.style.setProperty('--ring-colour',colour);ring.style.setProperty('--ring-fill',(known?Math.max(0,Math.min(100,value/total*100)):0)+'%');ring.dataset.known=String(known);
 make('strong',display,ring);make('span',label,tile,'fs-war-measure-label');
 if(action)make('span','View details >',tile,'sx-caption');
 return tile;
}
function renderOpeningStrategy(parent,navigate){
 const box=make('section',null,parent,'sx-card fs-opening-strategy');
 const {bar:head,refresh}=fsToolbar(box,'Opening strategy',()=>void load(true));
 const meta=make('p','Open to assess the planned opening...',box,'sx-caption');
 const content=make('div',null,box,'fs-opening-content');loadingState(content,'Reading opening assessment',true);
 const auth=session.token,id=verified.id,warId=verified.war.warId,epoch=featureEpoch;
 let busy=false,serial=0,last=0;
 const openSections=new Set();
 function detail(host,key,label){const el=make('details',null,host,'sx-card');el.dataset.openingSection=key;make('summary',label,el);el.open=openSections.has(key);return el;}
 const live=()=>box.isConnected&&!panel.hidden&&!document.hidden&&!usualWarView&&session?.token===auth&&session.expires>Date.now()&&verified?.id===id&&verified?.war?.warId===warId&&featureEpoch===epoch&&canViewWarReadiness(verified)&&['preparing','stacking','war'].includes(warMode(verified.war));
 const num=n=>Number.isFinite(n)?new Intl.NumberFormat('en-GB',{notation:'compact',maximumFractionDigits:2}).format(n):'Unknown';
 const percent=n=>Number.isFinite(n)?Math.round(n*100)+'%':'Unknown';
 const ratio=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&b>0?a+' / '+b:'Unknown';
 const time=n=>Number.isFinite(n)?stamp(n):'Unknown';
 const colours={prepare:'#38bdf8',hold:'#94a3b8',recovery:'#fbbf24',defensive:'#f87171',suppression:'#c084fc',aggressive:'#4ade80',balanced:'#38bdf8'};
 function draw(d){
  for(const el of content.querySelectorAll('details[data-opening-section]')){if(el.open)openSections.add(el.dataset.openingSection);else openSections.delete(el.dataset.openingSection);}
  content.replaceChildren();
  const hero=make('div',null,content,'sx-card fs-opening-hero');hero.style.borderLeft='4px solid '+(colours[d.posture]||'#94a3b8');
  make('small','Recommended opening posture',hero,'sx-caption');const title=make('h2',d.label,hero,'sx-title');title.style.color=colours[d.posture]||'#94a3b8';
  make('p','Confidence: '+d.confidence+' | Scheduled start '+time(d.startAt),hero,'sx-caption');
  const reasons=make('ul',null,hero,'fs-decision-list');for(const r of d.reason)make('li',r,reasons);
  make('small','Advisory only. No orders or assignments are published.',hero,'sx-caption');
  const c=d.coverage,r=d.readiness;
  const grid=make('div',null,content,'fs-war-measures');
  const go=(section,view)=>navigate?()=>{if(live())navigate(section,view)}:null;
  warVisualMeasure(grid,'Ready for war',r.ready,c.friendly,ratio(r.ready,c.friendly),'#38bdf8',go('command','stacking'));
  warVisualMeasure(grid,'At war start',d.roll.confirmed,c.friendly,ratio(d.roll.confirmed,c.friendly),'#38bdf8',go('command','attendance'));
  warVisualMeasure(grid,'Regular target coverage',c.regularCovered,c.enemies,ratio(c.regularCovered,c.enemies),'#4ade80',go('enemy','matchups'));
  warVisualMeasure(grid,'Strength data coverage',d.strength.coverage,1,percent(d.strength.coverage),'#38bdf8',go('enemy','comparison'));
  const actions=make('div',null,content,'fs-war-action-list fs-priority-card');content.insertBefore(actions,grid);
  make('h3','Review before war',actions);
  const actionRow=(label,value,section,view,tone)=>{const row=button('',actions,()=>{if(live())navigate?.(section,view)});row.classList.add('fs-war-action-row');make('span',label,row);const count=make('strong',value,row);count.style.color=tone;make('span','>',row,'sx-caption');};
  if(navigate){
   if(Number.isFinite(r.known)&&c.friendly>0&&r.known<c.friendly)actionRow('Missing energy readings',String(c.friendly-r.known),'command','stacking','#fbbf24');
   if(d.roll.unknown>0)actionRow('Attendance not reported',String(d.roll.unknown),'command','attendance','#fbbf24');
   if(c.specialist>c.coveredSpecialist)actionRow('Specialist coverage gaps',String(c.specialist-c.coveredSpecialist),'skulls','skulls','#fbbf24');
   if(c.limited>0)actionRow('Members with limited targets',String(c.limited),'enemy','matchups','#fbbf24');
  }
  if(actions.children.length===1)make('p','No additional action shortcuts from this assessment.',actions,'sx-caption');
  const risks=detail(content,'risks','Assessment warnings ('+d.risks.length+')');risks.classList.add('fs-opening-risks');risks.open=true;
  if(!d.risks.length)make('small','No additional risk flagged by current rules; verify live conditions.',risks,'sx-caption');
  const riskList=make('ul',null,risks,'fs-decision-list fs-decision-warnings');for(const risk of d.risks)make('li',risk,riskList);
  const plan=detail(content,'plan','Suggested battle plan');plan.classList.add('fs-opening-plan');plan.open=true;
  d.steps.forEach((s,i)=>{const item=make('div',null,plan,'fs-opening-step');make('span',String(i+1),item,'fs-opening-step-number');const body=make('div',null,item);make('strong',s.stage,body);make('p',s.action,body);});
  content.insertBefore(risks,plan);
  const more=detail(content,'coverage','Detailed readiness and coverage');
  const extra=make('div',null,more,'sx-grid');
  for(const [label,v] of [['Fresh energy coverage',ratio(r.known,c.friendly)],['Ready with favourable targets',ratio(c.readyWithTargets,c.friendly)],['Specialist targets covered',ratio(c.coveredSpecialist,c.specialist)],['Limited target opportunities',ratio(c.limited,c.friendly)]]){const t=make('div',null,extra,'sx-card');make('small',label,t,'sx-caption');make('strong',v,t,'sx-number');}
  const history=detail(content,'history','Historical opening-hour activity');
  make('p','Matched historical TCT hours, not guaranteed future availability. Sources are never blended.',history,'sx-caption');
  const activityChart=make('div',null,content,'fs-war-opening-chart');make('h3','Opening activity outlook',activityChart);
  const legend=make('div',null,activityChart,'fs-war-chart-legend');make('span','Ours',legend,'fs-war-legend-ours');make('span','Enemy',legend,'fs-war-legend-enemy');
  for(const metric of ['online','scannerActive']){
   const windows=d.windows.filter(w=>w.metric===metric&&Number.isFinite(w.ours)&&Number.isFinite(w.theirs));if(!windows.length)continue;
   make('p',metric==='online'?'Observed online (%)':'Average scanner players',activityChart,'sx-caption');
   const bars=make('div',null,activityChart,'fs-war-chart-columns');const max=metric==='online'?100:Math.max(1,...windows.flatMap(w=>[w.ours,w.theirs]));
   for(const w of windows){const col=make('div',null,bars,'fs-war-chart-column');const pair=make('div',null,col,'fs-war-chart-pair');for(const [value,colour] of [[w.ours,'#38bdf8'],[w.theirs,'#f87171']]){const bar=make('div',null,pair,'fs-war-chart-bar');const fill=make('div',null,bar);fill.style.height=Math.max(0,Math.min(100,value/max*100))+'%';fill.style.background=colour;make('small',Number(value).toFixed(1),bar);}
    make('small',String(w.hour).padStart(2,'0')+':00',col,'sx-caption');make('small',w.samples+' samples',col,'sx-caption');}
  }
  if(!d.windows.some(w=>w.metric))make('p','Not enough matched historical activity yet.',activityChart,'sx-caption');
  make('p','Historical matched hours (TCT), not a live forecast.',activityChart,'sx-caption');
  content.insertBefore(activityChart,more);
  for(const w of d.windows){
   const item=make('div',null,history,'sx-card');make('strong',time(w.from)+' to '+time(w.until),item);
   if(!w.metric){make('p','Insufficient paired samples.',item,'sx-caption');continue;}
   const unit=w.metric==='online'?'% observed online':' scanner players';
   const g=make('div',null,item,'sx-grid');
   for(const [label,value,color] of [['Our faction',w.ours,'#38bdf8'],['Opposition',w.theirs,'#f87171']]){
    const t=make('div',null,g);make('small',label,t,'sx-caption');const v=make('strong',Number(value).toFixed(1)+unit,t);v.style.color=color;
   }
   make('p',w.samples+' paired completed historical hours. Difference '+(w.difference>=0?'+':'')+w.difference.toFixed(1)+(w.metric==='online'?' percentage points':' players'),item,'sx-caption');
  }
  const priority=detail(content,'specialist','Priority specialist targets ('+c.specialist+')');
  for(const p of d.priorityTargets){
   const item=make('div',null,priority,'sx-card');link(p.name+' ['+p.id+']','profiles.php?XID='+p.id,item);
   const t=make('p','Priority '+p.priority+' | '+(p.favourablePrimary?'Favourable assigned primary':'Coverage gap'),item);t.style.color=p.favourablePrimary?'#4ade80':'#fbbf24';
   make('p',p.reasons.join(' | '),item,'sx-caption');make('p','Primary '+(p.primary?'#'+p.primary:'Unassigned')+' | Backups '+(p.backups.join(', ')||'None')+(p.proposedPrimary?' | Suggested #'+p.proposedPrimary:''),item,'sx-caption');
  }
  if(!d.priorityTargets.length)make('p','No specialist targets classified in current evidence.',priority,'sx-caption');
  const limited=detail(content,'limited','Members with limited opportunities ('+c.limited+')');
  for(const p of d.limited){const item=make('div',null,limited,'sx-card');link(p.name,'profiles.php?XID='+p.id,item);make('p',p.targets+' favourable targets | '+p.exposure+' exposure indicators | '+p.readiness,item,'sx-caption');}
  if(!d.limited.length)make('p','No limited-coverage member in current observations.',limited,'sx-caption');
  const attendance=detail(content,'attendance','Existing opening attendance records');
  make('p',d.roll.confirmed+' at start | '+d.roll.unavailable+' unavailable | '+d.roll.unknown+' unreported / stale.',attendance,'sx-caption');
  for(const p of d.roll.members){const item=make('div',null,attendance,'sx-row');make('span',p.name+(p.skull?' [Skull]':''),item);make('small',p.atStart?'At start':p.choice||'Unknown',item,'sx-caption');}
  const method=detail(content,'method','Data sources and limitations');make('p',d.method,method,'sx-caption');
 }
 async function load(force=false){
  if(!live()||!parent.open||busy&&!force)return;const token=++serial;busy=true;last=Date.now();refresh.disabled=true;
  try{
   const r=await v3('war-opening','GET',auth);if(!live()||!parent.open||token!==serial)return;
   if(r?.phase?.warId!==warId||!r.strategy||!Array.isArray(r.strategy.steps))throw warProjectionError(r,warId);
   draw(r.strategy);meta.textContent='Updated '+time(r.asOf)+warEvidenceNote(r);
  }catch(e){if(live()&&token===serial){content.replaceChildren();meta.textContent=warLoadError(e);emptyState(content,'Opening assessment unavailable','Refresh to retry.');}}
  finally{if(token===serial){busy=false;refresh.disabled=false;}}
 }
 parent.ontoggle=()=>{if(parent.open)void load(true);else{serial++;busy=false;content.replaceChildren();}};
 return {tick:()=>{if(live()&&parent.open&&Date.now()-last>=300000)void load();}};
}
function renderTacticalWindows(parent){
 const box=make('section',null,parent,'sx-card fs-tactical-windows');
 const {bar:head,refresh}=fsToolbar(box,'Tactical windows',()=>void load(true));
 const meta=make('p','Open to assess upcoming tactical opportunities...',box,'sx-caption');
 const tabs=make('div',null,box,'sx-tabs fs-tactical-horizons'),content=make('div',null,box,'fs-tactical-content');loadingState(content,'Reading tactical opportunities',true);
 const auth=session.token,id=verified.id,warId=verified.war.warId,epoch=featureEpoch;
 const prefs=fsViewState('war-tactical',()=>({selected:30}));let busy=false,serial=0,last=0,data=null,selected=prefs.selected;
 const openByWindow=new Map();let displayed=null;
 function detail(key,label){const el=make('details',null,content,'sx-card');el.dataset.tacticalSection=key;make('summary',label,el);el.open=openByWindow.get(selected)?.has(key)||false;return el;}
 const live=()=>box.isConnected&&!panel.hidden&&!document.hidden&&!usualWarView&&session?.token===auth&&session.expires>Date.now()&&verified?.id===id&&verified?.war?.warId===warId&&featureEpoch===epoch&&canViewWarReadiness(verified)&&['preparing','stacking','war'].includes(warMode(verified.war));
 const num=n=>Number.isFinite(n)?new Intl.NumberFormat('en-GB',{notation:'compact',maximumFractionDigits:2}).format(n):'Unknown';
 const time=n=>Number.isFinite(n)?stamp(n):'Unknown';
 const ratio=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&b>0?a+' / '+b:'Unknown';
 const controls=[30,60,120].map(n=>{const b=button(n+' min',tabs,()=>{selected=prefs.selected=n;draw();});b.setAttribute('aria-pressed',String(n===selected));return [n,b];});
 function draw(){
  if(displayed!==null)openByWindow.set(displayed,new Set([...content.querySelectorAll('details[data-tactical-section]')].filter(el=>el.open).map(el=>el.dataset.tacticalSection)));
  content.replaceChildren();displayed=selected;for(const [n,b] of controls)b.setAttribute('aria-pressed',String(n===selected));
  if(!data)return;
  const w=data.windows.find(x=>x.minutes===selected);if(!w)return;
  const horizon=make('section',null,content,'fs-visual-board fs-war-horizon-board');make('h3','Compare tactical windows',horizon);const rows=data.windows.filter(x=>[30,60,120].includes(x.minutes));const max=Math.max(1,...rows.flatMap(x=>[x.immediate?.targets,x.conditional?.targets]).filter(Number.isFinite));chartKey(horizon,[['Immediate','#4ade80'],['Conditional','#38bdf8']]);for(const x of rows){const row=make('div',null,horizon,'fs-war-horizon-row');row.dataset.selected=String(x.minutes===selected);const label=button(x.minutes+' min',row,()=>{selected=prefs.selected=x.minutes;draw();});label.setAttribute('aria-pressed',String(x.minutes===selected));const values=make('div',null,row,'fs-war-horizon-values');for(const [label,v,col] of [['Immediate',x.immediate?.targets,'#4ade80'],['Conditional',x.conditional?.targets,'#38bdf8']]){const line=make('div',null,values,'fs-visual-line');make('span',label,line);make('strong',num(v),line);fsVisualTrack(line,v,max,col);}make('small',num(x.specialist?.uncovered)+' specialist gaps | '+num(x.eventCount)+' captured events',values,'sx-caption');}make('small','Overlapping horizons - do not add their counts.',horizon,'sx-caption');
  const hero=make('div',null,content,'sx-card fs-tactical-hero');content.insertBefore(hero,horizon);make('small','Selected tactical outlook',hero,'sx-caption');const title=make('h2',w.label,hero,'sx-title');title.style.color=w.confidence==='low'?'#94a3b8':w.specialist?.uncovered?'#fbbf24':'#38bdf8';
  make('p',time(w.from)+' to '+time(w.until)+' | Confidence: '+w.confidence,hero,'sx-caption');
  make('p',data.current?'Active ranked war | Verify before acting.':'Preparation outlook only | No immediate ranked-war attacks.',hero,'sx-caption');
  const g=make('div',null,content,'sx-grid'),i=w.immediate,c=w.conditional,e=data.energy,a=data.activity;
  for(const [label,v] of [['Immediate favourable targets',num(i?.targets)],['Immediate energy-ready hitters',num(i?.hitters)],['Conditional targets',num(c?.targets)],['Specialist coverage gaps',num(w.specialist?.uncovered)]]){
   const t=make('div',null,g,'sx-card');make('small',label,t,'sx-caption');make('strong',v,t,'sx-number');
  }
  if(i||c)make('p','Pairings: '+num(i?.pairs)+' immediate / '+num(c?.pairs)+' conditional. Counts are unique hitters and targets, not promised attacks.',hero,'sx-caption');
  const charts=make('div',null,content,'fs-responsive-chart-pair fs-tactical-chart-pair');fsVisualBars(charts,'Target opportunities',[['Immediate',i?.targets,'#4ade80'],['Conditional',c?.targets,'#38bdf8']],num);
  fsVisualBars(charts,'Available hitters by opportunity',[['Immediate energy-ready',i?.hitters,'#4ade80'],['Conditional',c?.hitters,'#38bdf8']],num);
  const risks=make('section',null,content,'sx-card fs-tactical-risks');content.insertBefore(risks,charts);make('h3','Review before committing ('+w.risks.length+')',risks);
  if(!w.risks.length)make('small','No additional gap flagged by these rules. Live status can change.',risks,'sx-caption');
  const riskList=make('ul',null,risks,'fs-decision-list fs-decision-warnings');for(const r of w.risks)make('li',r,riskList);
  const events=detail('events','Hospital and flight timeline ('+w.eventCount+')');const captured=w.events||[];const eventCounts=[['Our hospital',captured.filter(p=>p.side==='friendly'&&p.kind==='hospital').length,'#38bdf8'],['Enemy hospital',captured.filter(p=>p.side!=='friendly'&&p.kind==='hospital').length,'#f87171'],['Our landings',captured.filter(p=>p.side==='friendly'&&p.kind!=='hospital').length,'#38bdf8'],['Enemy landings',captured.filter(p=>p.side!=='friendly'&&p.kind!=='hospital').length,'#f87171']];if(captured.length){const grid=make('div',null,events,'sx-grid');for(const [label,v,col] of eventCounts)fsMetricCard(grid,label,String(v),{color:col,labelTag:'small'});make('small','Counts describe listed events, not all possible releases or landings.',events,'sx-caption');}
  if(!openByWindow.has(selected))events.open=w.eventCount>0;
  for(const p of [...w.events].sort((a,b)=>(a.earliest??Infinity)-(b.earliest??Infinity))){
   const t=make('div',null,events,'fs-tactical-event fs-event-scan');t.dataset.side=p.side==='friendly'?'friendly':'enemy';const top=make('div',null,t,'fs-event-person');
   const name=link(p.name,'profiles.php?XID='+p.id,top);make('small',(p.side==='friendly'?'Our faction':'Enemy')+(p.specialist?' | Specialist':''),top,'sx-caption');
   make('small',(p.kind==='hospital'?'Hospital release':'Estimated landing')+' | '+(p.country||'Unknown location'),top,'fs-tactical-event-kind');
   const timing=fsWarEventTiming(p.earliest,p.latest,false),clock=make('div',null,t,'fs-event-clock');make('strong',timing.clock,clock);make('small',p.mayExtendBeyond?'May extend beyond window':'Captured estimate; verify',clock,'sx-caption');
  }
  if(!w.events.length)make('p','No dated events captured in this window. Missing evidence does not mean no events.',events,'sx-caption');
  if(w.eventCount>w.events.length)make('p','Showing first '+w.events.length+' events.',events,'sx-caption');
  const targets=detail('targets','Conditional target opportunities ('+num(c?.targets)+')');
  for(const p of c?.rows||[]){
   const t=make('div',null,targets,'sx-card');link(p.name,'profiles.php?XID='+p.id,t);make('p',p.country+' | Earliest '+time(p.earliest)+(p.latest!==p.earliest?' | Later bound '+time(p.latest):''),t,'sx-caption');
   const hitters=make('div',null,t,'fs-war-hitter-chips');make('strong','Potential hitters ('+p.hitters.length+')',hitters);for(const name of p.hitters)make('span',String(name),hitters,'fs-war-hitter-chip');if(p.uncertainArrival)make('p','Arrival may fall outside this window.',t,'sx-caption');if(p.specialist)make('p','Specialist target; existing reservations respected.',t,'sx-caption');
  }
  if(!c?.rows?.length)make('p','No supported conditional opportunities in this view.',targets,'sx-caption');
  const gaps=detail('gaps','Potential specialist coverage gaps ('+num(w.specialist?.uncovered)+')');
  for(const p of w.specialist?.rows||[]){const t=make('div',null,gaps,'sx-card');link(p.name,'profiles.php?XID='+p.id,t);make('p',p.primary?'Assigned #'+p.primary+' | Eligible primary not established':'No assigned primary',t,'sx-caption');}
  if(!w.specialist?.rows?.length)make('p','No gap established from available evidence.',gaps,'sx-caption');
  if(w.attendance){
   const a=w.attendance,roll=detail('attendance','Declared availability / reinforcements');
   make('p',a.starting+' at scheduled start ('+a.startingSkulls+' Skulls) | '+a.declaredWindows+' overlapping later windows | '+a.unknown+' unknown.',roll,'sx-caption');
   for(const p of a.joins){const t=make('div',null,roll,'sx-row');make('strong',p.name+(p.skull?' [Skull]':''),t);make('span',time(p.from)+' to '+time(p.until),t,'sx-caption');}
   make('p',a.method,roll,'sx-caption');
  }
  const evidence=detail('coverage','Detailed energy and activity coverage');const eg=make('div',null,evidence,'sx-grid');
  for(const [label,v] of [['Conditional hitters',num(c?.hitters)],['Shared energy coverage',ratio(e.known,e.members)],['Known energy',num(e.total)],['Our online / known',ratio(a.friendlyOnline,a.friendlyKnown)],['Enemy online / known',ratio(a.enemyOnline,a.enemyKnown)],['Immediate hitters with unknown E',num(i?.unknownEnergyHitters)]]){const t=make('div',null,eg,'sx-card');make('small',label,t,'sx-caption');make('strong',v,t,'sx-number');}
  const history=detail('history','Historical activity and observed score pace');
  if(w.pace){const p=w.pace;const pace=make('section',null,content,'sx-card fs-tactical-pace');content.insertBefore(pace,risks);make('h3','Official score change',pace);
   const max=Math.max(1,...[p.ours,p.theirs].filter(Number.isFinite).map(Math.abs));for(const [label,value,colour] of [['Our faction',p.ours,'#38bdf8'],['Opposition',p.theirs,'#f87171']]){const line=make('div',null,pace,'fs-visual-line');make('span',label,line);make('strong',Number.isFinite(value)?(value>0?'+':'')+num(value):'Unknown',line);fsVisualTrack(line,Number.isFinite(value)?Math.abs(value):null,max,colour);}make('small','Bar length = magnitude of change | '+time(p.from)+' to '+time(p.to),pace,'sx-caption');
   make('small','Last score '+num(p.score.ours)+' / '+num(p.score.theirs),pace,'sx-caption');make('small','Official observed score change shown above.',history,'sx-caption');}
  else make('p','Comparable official score observations unavailable.',history,'sx-caption');
  for(const h of w.historical){
   if(!h.metric)continue;make('p',time(h.from)+' | '+h.samples+' paired historical hours',history,'sx-caption');
   make('p','Ours '+Number(h.ours).toFixed(1)+' | Enemy '+Number(h.theirs).toFixed(1)+(h.metric==='online'?' % observed online':' scanner players'),history);
  }
  if(!w.historical.some(h=>h.metric))make('p','Insufficient historical activity samples.',history,'sx-caption');
  const method=detail('method','Data sources and limitations');make('p',data.method,method,'sx-caption');
 }
 async function load(force=false){
  if(!live()||!parent.open||busy&&!force)return;const token=++serial;busy=true;last=Date.now();refresh.disabled=true;
  try{
   const r=await v3('war-tactical','GET',auth);
   if(!live()||!parent.open||token!==serial)return;
   if(r?.phase?.warId!==warId||!r.tactical||!Array.isArray(r.tactical.windows))throw warProjectionError(r,warId);
   data=r.tactical;draw();meta.textContent='Updated '+time(r.asOf)+warEvidenceNote(r);
  }catch(e){if(live()&&token===serial){data=null;content.replaceChildren();meta.textContent=warLoadError(e);emptyState(content,'Tactical outlook unavailable','Refresh to retry.');}}
  finally{if(token===serial){busy=false;refresh.disabled=false;}}
 }
 parent.ontoggle=()=>{if(parent.open)void load(true);else{serial++;busy=false;data=null;content.replaceChildren();}};
 return {tick:()=>{if(live()&&parent.open&&Date.now()-last>=60000)void load();},refresh:()=>void load(true)};
}
function renderWarRollCall(parent,leadership=false){
 const box=make('section',null,parent,'sx-card fs-roll-call');
 const {bar:head,refresh}=fsToolbar(box,leadership?'Opening force / attendance':'War availability',()=>void load(true));
 const meta=make('p','Loading shared roll call...',box,'sx-caption');
 const message=make('p','',box,'sx-caption');message.setAttribute('role','status');
 const auth=session.token,id=verified.id,warId=verified.war.warId,epoch=featureEpoch;
 let busy=false,mutating=false,serial=0,last=0,data=null,dirty=false,choice=null,from=null,until=null,save=null,filter=null,query=null;
 const content=make('div',null,box,leadership?'fs-attendance-content':'fs-availability-content');
 const live=()=>box.isConnected&&!panel.hidden&&!document.hidden&&!usualWarView&&session?.token===auth&&session.expires>Date.now()&&verified?.id===id&&verified?.war?.warId===warId&&featureEpoch===epoch&&verified.permissions.includes('war')&&(!leadership||canViewWarReadiness(verified))&&['preparing','stacking','war'].includes(warMode(verified.war));
 const visible=()=>live()&&(!leadership||parent.open);
 const time=n=>Number.isFinite(n)?stamp(n):'Unknown';
 const num=n=>Number.isFinite(n)?new Intl.NumberFormat('en-GB',{notation:'compact',maximumFractionDigits:2}).format(n):'Unknown';
 const label=r=>r.stale?'Needs reconfirmation':r.atStart?'At war start':r.choice==='later'?(r.expired?'Window elapsed':r.windowKnown?'Joining later':'Later - no dated window'):r.choice==='unavailable'?'Unavailable':'Not reported';
 const tctInput=n=>Number.isFinite(n)?new Date(n).toISOString().slice(0,16):'';
 if(!leadership){
  make('p','Tell leadership when you expect to be available. TCT is UTC. Update this if your plans change.',content,'sx-caption');
  const current=make('div','Awaiting verified response',content,'fs-availability-current');current.setAttribute('role','status');
  choice=make('select',null,content);choice.style.width='100%';choice.setAttribute('aria-label','War availability');
  for(const [v,l] of [['','Select availability'],['at start','Available at war start'],['later','Joining later'],['unavailable','Unavailable']]){const o=make('option',l,choice);o.value=v;}
  const windowBox=make('div',null,content,'sx-grid');windowBox.hidden=true;
  function dateField(label){const l=make('label',label,windowBox,'sx-caption'),e=make('input',null,l);e.type='datetime-local';e.style.width='100%';return e;}
  from=dateField('Available from (TCT)');until=dateField('Available until (TCT)');
  const edited=()=>{dirty=true;message.textContent='Unsaved changes';save.disabled=mutating||!data||!choice.value;};
  choice.onchange=()=>{windowBox.hidden=choice.value!=='later';edited();};
  from.oninput=until.oninput=edited;
  save=button('Save availability',content,()=>void submit(),'sx-primary');save.disabled=true;
  make('p','Only your own response is editable here. Leadership can view attendance; a declaration does not trigger an attack or change assignments.',content,'sx-caption');
  function submitValues(){
   if(!data||!choice.value)return null;
   const later=choice.value==='later',a=later?Date.parse(from.value+'Z'):null,b=later?Date.parse(until.value+'Z'):null;
   if(later&&(!Number.isFinite(a)||!Number.isFinite(b)||a<data.phase.startAt||b<=a||b<=Date.now()))return null;
   return {warId,revision:data.revision,choice:choice.value,from:a,until:b};
  }
  async function submit(){
   if(!live()||busy||mutating||!data)return;const body=submitValues();
   if(!body){message.textContent='Select availability and, if joining later, enter a valid TCT window after the scheduled start.';return;}
   mutating=true;save.disabled=true;
   try{
    const r=await v3('war-roll-call','PUT',auth,body);
    if(!live())return;
    if(r?.phase?.warId!==warId||!r.mine)throw Error('Unable to verify saved response');
    data=r;dirty=false;draw();message.textContent='Availability saved to the shared war plan.';
    // Refresh leadership and tactical projections after a successful write.
    if(warViewNodes?.rollReport)warViewNodes.rollReport.refresh?.();
    if(warViewNodes?.tactical)warViewNodes.tactical.refresh?.();
   }catch(e){if(live()){message.textContent=e.status===409?'Shared plan changed. Refresh, then save again; your draft is retained.':e.message||'Availability not saved.';}}
   finally{mutating=false;if(live())save.disabled=!data;}
  }
  function drawMine(){
   const r=data.mine;if(!dirty){choice.value=r.choice||'';from.value=tctInput(r.from);until.value=tctInput(r.until);windowBox.hidden=choice.value!=='later';}
   current.textContent=label(r);current.dataset.tone=r.atStart?'good':r.stale||!r.choice?'warn':'neutral';
   meta.textContent='Scheduled start '+time(data.phase.startAt)+(r.at?' | Updated '+time(r.at):'');
   save.disabled=mutating||!data;
  }
  var draw=drawMine;
 }else{
  const summary=make('div',null,content,'sx-grid');
  const coverage=make('div',null,content,'sx-card fs-attendance-coverage');const response=make('strong','',coverage);const progress=make('progress',null,coverage);progress.max=1;progress.hidden=true;progress.setAttribute('aria-label','Attendance response coverage');const missing=make('p','',coverage,'sx-caption');
  const attendanceChart=make('div',null,content,'fs-war-chart-slot');const timeline=make('div',null,content,'sx-card fs-attendance-timeline');
  const controls=make('div',null,content,'fs-attendance-controls');controls.hidden=true;make('h3','Member responses',controls);
  filter=make('select',null,controls);filter.style.width='100%';filter.setAttribute('aria-label','Attendance filter');
  for(const [v,l] of [['all','All members'],['start','At war start'],['later','Joining later'],['unavailable','Unavailable'],['unknown','Not reported / stale'],['skulls','Black Skulls']]){const o=make('option',l,filter);o.value=v;}
  query=make('input',null,controls);query.type='search';query.placeholder='Find member by name or ID';query.style.width='100%';
  const count=make('p','',controls,'sx-caption');
  const roster=make('div',null,content,'fs-attendance-roster');
  const strength=make('details',null,content,'sx-card');make('summary','Opening force strength and energy',strength);const stats=make('div',null,strength,'sx-grid');
  const method=make('details',null,content,'sx-card');make('summary','Data sources and limitations',method);const note=make('p','',method,'sx-caption');
  function drawReport(){
   summary.replaceChildren();attendanceChart.replaceChildren();roster.replaceChildren();timeline.replaceChildren();stats.replaceChildren();note.textContent='';controls.hidden=coverage.hidden=timeline.hidden=strength.hidden=method.hidden=!data?.report;if(!data?.report)return;
   const r=data.report,t=r.summary;
   fsVisualBars(attendanceChart,'Declared attendance',[['At war start',t.starting,'#4ade80'],['Joining later',t.later,'#38bdf8'],['Unavailable',t.unavailable,'#f87171'],['Unreported / stale',t.unknown,'#94a3b8']],String,t.members);
   response.textContent=t.reported+' / '+t.members+' responses';progress.hidden=!t.members;progress.value=t.members?t.reported/t.members:0;missing.textContent=t.unknown?t.unknown+' members still need to respond or reconfirm.':'All observed members have responded.';
   for(const [l,v] of [['At war start',t.starting],['Joining later',t.later],['Unavailable',t.unavailable],['Unreported / stale',t.unknown],['Opening Black Skulls',t.startingSkulls+' / '+t.skulls]]){
    const c=make('div',null,summary,'sx-card');make('small',l,c,'sx-caption');make('strong',String(v),c,'sx-number');
   }
   for(const [l,v] of [['Opening verified total',num(t.openingExact.total)+' ('+t.openingExact.known+' known)'],['Opening BSE',num(t.openingBSE.total)+' ('+t.openingBSE.known+' known)'],['Opening BSS',num(t.openingBSS.total)+' ('+t.openingBSS.known+' known)'],['Current opening-cohort energy',num(t.openingEnergy.total)+' ('+t.openingEnergy.known+' known)']]){const cell=make('div',null,stats,'sx-card');make('small',l,cell,'sx-caption');make('strong',v,cell,'sx-number');}
   const q=query.value.trim().toLowerCase(),f=filter.value;
   const filtered=r.rows.filter(p=>(!q||p.name.toLowerCase().includes(q)||String(p.id).includes(q))&&(f==='all'||f==='start'&&p.atStart||f==='later'&&p.choice==='later'&&!p.atStart||f==='unavailable'&&p.choice==='unavailable'||f==='unknown'&&!p.choice||f==='skulls'&&p.skull)) .sort((a,b)=>Number(b.atStart)-Number(a.atStart)||a.name.localeCompare(b.name));
   count.textContent=filtered.length+' of '+t.members+' members';
   for(const p of filtered){
    const c=make('div',null,roster,'fs-attendance-member fs-scan-flat'),row=make('div',null,c,'fs-scan-title');c.style.setProperty('--fs-scan-colour',p.stale||p.expired?'#94a3b8':p.atStart?'#4ade80':p.choice==='later'?'#38bdf8':p.choice==='unavailable'?'#f87171':'#94a3b8');link(p.name+(p.skull?' [Skull]':''),'profiles.php?XID='+p.id,row);
    const state=make('strong',label(p),row);state.style.color=p.stale||p.expired?'#94a3b8':p.atStart?'#4ade80':p.choice==='later'?'#38bdf8':p.choice==='unavailable'?'#f87171':'#94a3b8';
    if(p.windowKnown)make('p',time(p.from)+' to '+time(p.until)+' TCT',c,'sx-caption');
    const metrics=make('div',null,c,'fs-scan-metrics');for(const [key,value] of [['Energy',num(p.energy)],['BSE',num(p.bse)]]){const cell=make('div',null,metrics);make('small',key,cell,'sx-caption');make('strong',value,cell);}make('small','Response '+time(p.at),c,'sx-caption');
   }
   if(!filtered.length)make('p','No members match these filters.',roster,'sx-caption');
   make('h3','Declared reinforcements',timeline);
   for(const p of r.reinforcements){const row=make('div',null,timeline,'sx-row');make('strong',p.name+(p.skull?' [Skull]':''),row);make('span',time(p.from)+' to '+time(p.until)+(p.expired?' (elapsed)':''),row,'sx-caption');}
   if(!r.reinforcements.length)make('p','No dated later availability reported.',timeline,'sx-caption');
   note.textContent=r.method;meta.textContent='Updated '+time(data.asOf)+' | Scheduled start '+time(data.phase.startAt);
  }
  filter.onchange=query.oninput=()=>drawReport();drawReport();
  var draw=drawReport;
 }
 async function load(force=false){
  if(!visible()||mutating||busy||dirty&&!force)return;
  const token=++serial;busy=true;last=Date.now();refresh.disabled=true;if(save)save.disabled=true;
  try{
   const r=await v3('war-roll-call'+(leadership?'?scope=all':''),'GET',auth);
   if(!visible()||token!==serial)return;
   if(r?.phase?.warId!==warId||!r.mine||leadership&&!r.report)throw warProjectionError(r,warId);
   data=r;draw();
  }catch(e){if(visible()&&token===serial){data=null;meta.textContent=warLoadError(e);if(leadership)draw();}}
  finally{if(token===serial){busy=false;refresh.disabled=false;if(save)save.disabled=!data;}}
 }
 if(leadership)parent.ontoggle=()=>{if(parent.open)void load(true);else{serial++;busy=false;data=null;draw();}};
 else void load();
 return {tick:()=>{if(visible()&&Date.now()-last>=60000)void load();},refresh:()=>void load(true)};
}
function fsContributionEnergyMix(p){
 const parts=[['Ranked war',p.war?.energy,'#38bdf8'],['Outside faction',p.outside?.energy,'#a78bfa'],['Same faction',p.friendly?.energy,'#fbbf24'],['Unclassified',p.unknown?.energy,'#94a3b8']];
 const known=parts.filter(x=>Number.isFinite(x[1])&&x[1]>=0),total=known.reduce((n,x)=>n+x[1],0);
 return {parts,known,total,complete:known.length===parts.length};
}
function renderWarContribution(parent,all=false){
 const box=make('section',null,parent,'sx-card fs-war-contribution');
 const {bar:head,refresh}=fsToolbar(box,all?'War contribution':'Your war contribution',()=>void load(true));const meta=make('p','Open to review captured contribution...',box,'sx-caption');
 const totals=make('div',null,box,'sx-grid fs-contrib-totals'),score=make('div',null,box,'fs-contrib-charts'),filters=make('div',null,box,'sx-grid');
 function select(label,options){const el=make('select',null,filters);el.setAttribute('aria-label',label);for(const [v,t] of options){const o=make('option',t,el);o.value=v;}return el;}
 const mode=select('Contribution view',[['points','Points & attacks'],['energy','Energy & flights']]);
 const scope=select('Member group',[['all','All members'],['skulls','Black Skulls'],['regular','Regular members']]);scope.hidden=!all;
 const sort=select('Sort contribution',[['earned','Traced respect earned'],['conceded','Traced respect conceded'],['net','Net traced respect'],['hits','Ranked attacks'],['losses','Ranked losses'],['efficiency','Respect per 100 E'],['war','Ranked energy'],['outside','Outside energy'],['friendly','Same-faction energy'],['flights','Flights'],['name','Name']]);sort.hidden=!all;
 const search=make('input',null,box);search.type='search';search.placeholder='Find member';search.style.width='100%';search.hidden=!all;
 const content=make('div',null,box),note=make('p','',box,'sx-caption');loadingState(content,'Reading captured contribution',true);
 const auth=session.token,id=verified.id,warId=verified.war.warId,epoch=featureEpoch;
 const prefs=fsViewState(all?'war-contribution-all':'war-contribution-own',()=>({limit:20,query:'',expanded:new Set(),reconciliation:false}));const expanded=prefs.expanded;let data=null,busy=false,last=0,serial=0,limit=prefs.limit,summaryData=null;
 search.value=prefs.query;fsBindSelects(prefs,{mode,scope,sort});fsWarSegmented(mode,[['points','Points & attacks'],['energy','Energy & flights']],'Contribution view');if(all){fsWarSegmented(scope,[['all','All'],['skulls','Black Skulls'],['regular','Regulars']],'Member group');fsSearchControl(search);}
 const live=()=>box.isConnected&&!panel.hidden&&!document.hidden&&!usualWarView&&session?.token===auth&&session.expires>Date.now()&&verified?.id===id&&verified?.war?.warId===warId&&featureEpoch===epoch&&verified.permissions.includes('war')&&(!all||canViewWarReadiness(verified))&&warMode(verified.war)==='war';
 const n=v=>Number.isFinite(v)?new Intl.NumberFormat('en-GB',{maximumFractionDigits:2}).format(v):'Unknown';
 const rank={earned:p=>p.war.respect,conceded:p=>p.conceded.respect,net:p=>p.netRespect,hits:p=>p.war.hits,losses:p=>p.war.losses,efficiency:p=>p.war.efficiency,war:p=>p.war.energy,outside:p=>p.outside.energy,friendly:p=>p.friendly.energy,flights:p=>p.flights};
 function tile(host,label,value){return fsMetricCard(host,label,String(value),{labelTag:'small'}).card;}
 function draw(){
  fsCaptureRows(content,expanded);content.replaceChildren();note.textContent='';if(!data){totals.replaceChildren();score.replaceChildren();summaryData=null;return;}
  if(summaryData!==data){summaryData=data;totals.replaceChildren();score.replaceChildren();const d=data.summary;
  tile(totals,'Logged flights',n(d.flights));
  if(!all&&data.rows.length===1){const p=data.rows[0];tile(totals,'Traced respect earned',n(p.war.respect));tile(totals,'Ranked attacks',n(p.war.hits));tile(totals,'Ranked attack energy',n(p.war.energy));tile(totals,'Traced respect conceded',n(p.conceded.respect));tile(totals,'Net traced respect',n(p.netRespect));}
  const charts=make('div',null,score,'fs-responsive-chart-pair');fsVisualBars(charts,'Captured attack energy',[['Ranked war',d.warEnergy,'#38bdf8'],['Outside faction',d.outsideEnergy,'#a78bfa'],['Same faction',d.friendlyEnergy,'#fbbf24'],['Unclassified',d.unclassifiedEnergy,'#94a3b8']],v=>n(v)+' E');
  if(all){
   tile(totals,'Traced respect earned',n(data.trace?.earned));tile(totals,'Traced respect conceded',n(data.trace?.conceded));tile(totals,'Official score',n(data.official?.ours));
   make('p','Recorded departures: '+d.flightMembers+' members. Missing records do not establish zero flights.',totals,'sx-caption');
   fsVisualBars(charts,'Official faction scores',[['Our faction',data.official?.ours,'#38bdf8'],['Enemy',data.official?.theirs,'#f87171']],n);
   const reconciliation=fsVisualDetails(score,'Score reconciliation');reconciliation.open=prefs.reconciliation;reconciliation.addEventListener('toggle',()=>{if(reconciliation.isConnected)prefs.reconciliation=reconciliation.open;});const grid=make('div',null,reconciliation,'sx-grid');
   for(const [l,v] of [['Traced attack respect earned',data.trace?.earned],['Traced attack respect conceded',data.trace?.conceded],['Official minus traced earned',data.trace?.unattributedEarned],['Official minus traced conceded',data.trace?.unattributedConceded]])tile(grid,l,n(v));
   make('p','Official scores and attack respect are distinct. Differences are reconciliation indicators, not exact missing points.',reconciliation,'sx-caption');
  }
  }
  const q=search.value.trim().toLowerCase(),group=scope.value,k=sort.value;prefs.query=search.value;prefs.limit=limit;prefs.mode=mode.value;prefs.scope=scope.value;prefs.sort=sort.value;
  const rows=data.rows.filter(p=>(!q||p.name.toLowerCase().includes(q)||String(p.id).includes(q))&&(group==='all'||group==='skulls'&&p.skull||group==='regular'&&!p.skull)).sort((a,b)=>{
   if(k==='name')return a.name.localeCompare(b.name);
   const av=rank[k]?.(a),bv=rank[k]?.(b);
   return Number(Number.isFinite(bv))-Number(Number.isFinite(av))||(Number.isFinite(av)&&Number.isFinite(bv)?bv-av:0)||a.name.localeCompare(b.name);
  });
  if(all){
   make('small',rows.length+' members | Captured values only; unknown values sorted last.',content,'sx-caption');
   if(rank[k]){
    const ranked=rows.filter(p=>Number.isFinite(rank[k](p))).slice(0,5),title='Top '+ranked.length+' by '+sort.options[sort.selectedIndex].textContent.toLowerCase();
    if(ranked.length){const bars=ranked.map(p=>[p.name,rank[k](p),k==='conceded'||k==='losses'?'#f87171':k==='net'&&rank[k](p)<0?'#f87171':'#38bdf8']);if(k==='net')fsSignedBars(content,title,bars,n);else fsVisualBars(content,title,bars,n);}
   }
  }
  if(mode.value==='energy')chartKey(content,[['Ranked war','#38bdf8'],['Outside faction','#a78bfa'],['Same faction','#fbbf24'],['Unclassified','#94a3b8']]);
  for(const p of rows.slice(0,limit)){
   const card=make('details',null,content,'sx-card fs-war-contribution-member');if(all)fsRememberRow(card,p.id,expanded);else card.open=true;
   card.classList.add('fs-player-card');
   const w=p.war,c=p.conceded;
   const summary=fsPlayerSummary(card,p.name+(p.skull?' [Skull]':''),mode.value==='points'?'Traced contribution':'Captured activity',mode.value==='points'?n(w.respect)+' earned':n(w.energy)+' ranked E',mode.value==='points'?n(c.respect)+' conceded':n(p.flights)+' flights','neutral');const strip=make('span',null,summary,'fs-war-contrib-strip');const values=mode.value==='points'?[['Hits',w.hits],['Net',p.netRespect],['Losses',w.losses]]:[['Outside E',p.outside.energy],['Same-faction E',p.friendly.energy],['Unclassified E',p.unknown.energy]];for(const [label,v] of values){const cell=make('span',null,strip);make('small',label,cell,'sx-caption');const value=make('strong',n(v),cell);if(label==='Net'&&Number.isFinite(v))value.style.color=v<0?'#f87171':v>0?'#4ade80':'#e8f6ff';}
   if(mode.value==='energy'){const mix=fsContributionEnergyMix(p),visual=make('span',null,summary,'fs-contrib-energy-mix');if(mix.total>0){const track=make('span',null,visual,'fs-contrib-energy-track');track.setAttribute('aria-hidden','true');for(const [,value,colour] of mix.known){if(value>0){const segment=make('span',null,track);segment.style.width=(100*value/mix.total)+'%';segment.style.background=colour;}}}make('small',mix.known.length?n(mix.total)+' E captured'+(mix.complete?'':' / incomplete categories'):'Energy evidence unavailable',visual,'sx-caption');}else{const evidence=make('small',Number.isFinite(w.efficiency)?n(w.efficiency)+' respect / 100 E':'Efficiency unknown',summary,'sx-caption fs-contrib-efficiency');}
   fsLazyDetails(card,live,()=>{const grid=make('div',null,card,'sx-grid');
   const fields=mode.value==='points'?[['Traced earned respect',w.respect],['Traced conceded respect',c.respect],['Net traced respect',p.netRespect],['Ranked attacks',w.hits],['Wins',w.wins],['Losses',w.losses],['Stalemates',w.stalemates],['Successful enemy attacks',c.wins],['Average observed FF',w.ff],['Traced respect per 100 E',w.efficiency]]:[['Ranked attack E',w.energy],['Outside attack E',p.outside.energy],['Same-faction attack E',p.friendly.energy],['Unclassified attack E',p.unknown.energy],['Ranked unknown-cost attacks',w.energyUnknown],['Outside unknown-cost attacks',p.outside.energyUnknown],['Same-faction unknown-cost attacks',p.friendly.energyUnknown],['Logged flights',p.flights]];
   for(const [l,v] of fields)tile(grid,l,n(v));
   if(mode.value==='points')fsVisualBars(card,'Ranked attack outcomes',[['Wins',w.wins,'#4ade80'],['Losses',w.losses,'#f87171'],['Stalemates',w.stalemates,'#fbbf24']],n);
   make('p','Respect coverage: '+w.respectKnown+' / '+n(w.wins)+' captured wins | Incoming '+c.respectKnown+' / '+n(c.wins)+' successful hits | FF '+w.ffKnown+' / '+n(w.wins)+' wins.',card,'sx-caption');
   make('p',p.flightSync?'Flight log sync: '+p.flightSync.status+' | '+stamp(p.flightSync.at):'Flight log evidence unavailable.',card,'sx-caption');
   if(all)link('Torn profile','profiles.php?XID='+p.id,card);
   });
  }
  fsMoreRows(content,rows.length,limit,()=>{limit+=20;draw();});
  if(!rows.length)make('p','No matching members.',content,'sx-caption');
  note.textContent=data.method;
 }
 async function load(force=false){
  if(!live()||!parent.open||busy&&!force)return;const token=++serial;busy=true;last=Date.now();refresh.disabled=true;
  try{
   const r=await v3('war-contribution'+(all?'?scope=all':''),'GET',auth);
   if(!live()||!parent.open||token!==serial)return;
   if(r?.phase?.warId!==warId||!r.contribution||!Array.isArray(r.contribution.rows))throw warProjectionError(r,warId);
   data=r.contribution;draw();meta.textContent='Current war since '+stamp(r.phase.startAt)+' | Updated '+stamp(r.asOf)+(data.coverage?' | '+data.coverage.count+' archived encounters':'');
  }catch(e){if(live()&&token===serial){data=null;draw();meta.textContent=warLoadError(e);emptyState(content,'Contribution unavailable','Refresh to retry.');}}
  finally{if(token===serial){busy=false;refresh.disabled=false;}}
 }
 mode.onchange=()=>{sort.value=mode.value==='energy'?'war':'earned';limit=20;draw();};scope.onchange=sort.onchange=()=>{limit=20;draw();};fsDebouncedSearch(search,()=>{limit=20;draw();},live);
 parent.ontoggle=()=>{if(parent.open)void load(true);else{serial++;busy=false;data=null;draw();}};
 return {tick:()=>{if(live()&&parent.open&&Date.now()-last>=60000)void load();}};
}
// A war workspace is one task at a time. Do not mount hidden intelligence
// panels: their refresh timers and permission-scoped data belong to that view.
// Draft only: no API mutations, no specialist reservation changes.
function fsSuggestedTargetPlan(data,readiness=[],attendance=[]){
 const people=new Map(data.people.map(p=>[p.id,p])),energy=new Map(readiness.map(p=>[p.id,p])),roll=new Map(attendance.map(p=>[p.id,p]));
 const load=new Map(data.people.map(p=>[p.id,{primary:0,backup:0}]));
 for(const p of data.targets){const a=p.assignment;if(!a||a.blocked||p.blocked)continue;if(load.has(a.primary))load.get(a.primary).primary++;for(const id of a.backups||[])if(load.has(id))load.get(id).backup++;}
 const attendanceRank=id=>{const r=roll.get(id);return r?.choice==='unavailable'||r?.expired?4:r?.atStart?0:r?.choice==='later'?3:1;};
 const readinessRank=id=>({ready:0,stacked:1,on_track:1,unknown:2,tight:3,at_risk:4})[energy.get(id)?.status]??2;
 const favourable=m=>people.has(m.id)&&['P','F','E'].includes(m.code)&&m.band!=='R'&&attendanceRank(m.id)<4;
 const quality=m=>({P:0,F:1,E:2})[m.code]??9;
 const rank=(a,b,backup=false)=>Number(a.band!=='P')-Number(b.band!=='P')||attendanceRank(a.id)-attendanceRank(b.id)||readinessRank(a.id)-readinessRank(b.id)||Number(people.get(a.id).skull)-Number(people.get(b.id).skull)||(backup?load.get(a.id).backup-load.get(b.id).backup:load.get(a.id).primary-load.get(b.id).primary)||quality(a)-quality(b)||a.id-b.id;
 const open=data.targets.filter(p=>!p.blocked&&!p.assignment);
 const options=p=>(p.matches||[]).filter(favourable);
 open.sort((a,b)=>options(a).length-options(b).length||(b.bse??-1)-(a.bse??-1)||a.id-b.id);
 const drafts=[],review=[];
 for(const p of open){
  const candidates=options(p).sort((a,b)=>rank(a,b));
  if(!candidates.length){review.push({target:p.id,reason:'No favourable available candidate from current evidence'});continue;}
  const best=candidates[0],closePriority=(p.matches||[]).some(m=>m.code==='C'&&m.band==='P'&&people.has(m.id)&&attendanceRank(m.id)<4);
  if(best.band!=='P'&&closePriority){review.push({target:p.id,reason:'Close priority-band matchup needs review before using a lower-band hitter'});continue;}
  const backups=candidates.filter(m=>m.id!==best.id).sort((a,b)=>rank(a,b,true)).slice(0,2).map(m=>m.id);
  load.get(best.id).primary++;for(const id of backups)load.get(id).backup++;
  drafts.push({target:p.id,revision:p.revision,primary:best.id,backups,selected:true,status:'draft'});
 }
 return {drafts,review,preserved:data.targets.filter(p=>p.assignment).length,reserved:data.targets.filter(p=>p.blocked).length};
}
// Compact enemy-first assignment index. Workload counts active advisory assignments only.
function fsTargetMatrix(data){
 const loads=new Map(data.people.map(p=>[p.id,{id:p.id,primary:0,backup:0}]));
 const rows=data.targets.map(p=>{
  const a=p.assignment,blocked=!!(p.blocked||a?.blocked),active=!!a&&!blocked;
  const favourable=(p.matches||[]).filter(m=>['P','F','E'].includes(m.code)&&m.band!=='R');
  const primaryMatch=a?(p.matches||[]).find(m=>m.id===a.primary):null;
  const backupReview=!!a&&(a.backups||[]).some(id=>!favourable.some(m=>m.id===id));
  const state=a?(blocked?'suspended':'assigned'):p.blocked?'reserved':'unassigned';
  const review=state==='suspended'||state==='unassigned'||active&&(!a.backups?.length||!favourable.some(m=>m.id===a.primary)||backupReview);
  if(active){if(loads.has(a.primary))loads.get(a.primary).primary++;for(const id of a.backups||[])if(loads.has(id))loads.get(id).backup++;}
  return {p,state,active,review,favourable:favourable.length,primaryMatch,backupReview};
 });
 return {rows,loads};
}
function fsTargetMatrixFilter(row,filter,member,loads,threshold){
 const {p,state,active,review,favourable}=row,a=p.assignment;
 if(member&&(!a||a.primary!==member&&!a.backups?.includes(member)))return false;
 return filter==='all'||filter==='attention'&&review||filter==='unassigned'&&state==='unassigned'||filter==='noMatch'&&state==='unassigned'&&!favourable||filter==='assigned'&&active||filter==='noBackup'&&active&&!a.backups?.length||filter==='suspended'&&state==='suspended'||filter==='reserved'&&state==='reserved'||filter==='highLoad'&&active&&(loads.get(a.primary)?.primary??0)>=threshold;
}
function renderFactionTargetBoard(parent,navigate){
 const box=make('section',null,parent,'fs-prep-dashboard fs-faction-target-board');const {refresh}=fsToolbar(box,'Faction target assignments',()=>void load());
 const summary=make('div',null,box,'fs-prep-dash-metrics'),list=make('section',null,box,'sx-card fs-target-matrix'),listBody=make('div',null,list);
 const workload=make('details',null,box,'sx-card fs-target-workload');make('summary','Member workload',workload);const workBody=make('div',null,workload);
 const generator=make('section',null,box,'sx-card fs-target-generator'),form=make('details',null,box,'sx-card fs-target-manual'),message=make('p','',box,'sx-caption');message.setAttribute('role','status');
 make('small','Advisory assignments only. Black Skull reservations take precedence. No attacks or claims are triggered.',box,'sx-caption');
 const auth=session.token,id=verified.id,warId=verified.war.warId,epoch=featureEpoch;
 let data=null,busy=false,saving=false,dirty=false,last=0,selectedId=null,planning=false,plan=null,planAt=0;
 const matrixPrefs=fsViewState('faction-target-matrix',()=>({filter:'all',member:0,query:'',sort:'attention',threshold:3,limit:25}));
 let manualDirty=false;
 const live=()=>box.isConnected&&!panel.hidden&&!document.hidden&&!usualWarView&&session?.token===auth&&session.expires>Date.now()&&verified?.id===id&&verified?.war?.warId===warId&&featureEpoch===epoch&&canViewWarReadiness(verified);
 const label=p=>({P:'Proven favourable',F:'Possible favourable',E:'Estimated favourable',C:'Close matchup',A:'Avoid / reassess',U:'Insufficient evidence',R:'Reserved'})[p?.code]||'Evidence unavailable';
 const band=p=>({P:'Priority strength band',B:'Lower-strength backup',A:'Above strength band',U:'Strength band unknown',R:'Reserved'})[p?.band]||'Strength band unknown';
 const name=id=>data?.people.find(p=>p.id===id)?.name||'#'+id;
 const editable=()=>live()&&data?.available&&data?.canManage&&!busy&&!saving&&!planning;
 const matches=p=>p.matches||[];
 function ordered(p){const score=m=>({P:0,F:1,E:2,C:3,U:4,A:5,R:6})[m.code]??7;return matches(p).slice().sort((a,b)=>Number(!['P','F','E'].includes(a.code))-Number(!['P','F','E'].includes(b.code))||Number(a.band!=='P')-Number(b.band!=='P')||score(a)-score(b)||String(name(a.id)).localeCompare(name(b.id)));}
 function drawGenerator(){
  generator.replaceChildren();make('h3','Suggested battle plan',generator);
  const status=make('p','',generator,'sx-caption');status.setAttribute('role','status');
  if(!data?.available||!data?.canManage){status.textContent='Available when the target plan is verified and editable.';return;}
  const generate=button(plan?'Regenerate draft':'Generate suggested assignments',generator,()=>void generatePlan(),'sx-primary');generate.disabled=!editable();
  make('small','Fills unassigned targets only. Uses favourable matchups, strength bands, attendance, readiness and workload. Existing assignments and specialist reservations remain unchanged.',generator,'sx-caption');
  if(!plan)return;
  const currentTargets=new Map(data.targets.map(p=>[p.id,p])),ready=new Map(plan.readiness.map(p=>[p.id,p])),attendance=new Map(plan.attendance.map(p=>[p.id,p]));
  const attendanceText=id=>{const a=attendance.get(id);return a?.choice==='unavailable'||a?.expired?'Unavailable':a?.atStart?'At war start':a?.choice==='later'?'Joining later':'Attendance unknown';};
  const readinessText=id=>({ready:'Ready',stacked:'Stacked / cooldown',on_track:'On track',tight:'Tight cooldown',at_risk:'At risk',unknown:'Unknown readiness'})[ready.get(id)?.status]||'Unknown readiness';
  const eligible=(p,m)=>['P','F','E'].includes(m.code)&&m.band!=='R'&&data.people.some(x=>x.id===m.id)&&attendance.get(m.id)?.choice!=='unavailable'&&!attendance.get(m.id)?.expired;
  const counts=fsReadableMetrics(generator,[['Suggested',String(plan.drafts.length)],['Needs manual review',String(plan.review.length)],['Existing retained',String(plan.preserved)],['Reserved / blocked',String(plan.reserved)]]);
  make('small',(plan.readinessKnown?'Readiness feed received':'Readiness unavailable')+' / '+(plan.attendanceKnown?'Attendance feed received':'Attendance unavailable'),generator,'sx-caption');
  const controls=make('div',null,generator,'fs-prep-dash-shortcuts'),selectAll=button('Select all drafts',controls,()=>{for(const d of plan.drafts)if(d.status==='draft')d.selected=true;drawGenerator()}),selectNone=button('Deselect all',controls,()=>{for(const d of plan.drafts)if(d.status==='draft')d.selected=false;drawGenerator()});
  const rows=make('div',null,generator,'fs-target-draft-list'),rowUpdates=[];
  const publish=button('Publish selected',generator,()=>void publishPlan(),'sx-primary');
  const discard=button('Discard draft',generator,()=>{if(!saving){plan=null;dirty=false;drawGenerator()}});
  const manual=make('details',null,generator,'sx-card');make('summary','Manual review ('+plan.review.length+')',manual);
  for(const x of plan.review){const p=currentTargets.get(x.target),r=make('div',null,manual,'fs-faction-target-row');make('strong',p?.name||'#'+x.target,r);make('small',x.reason,r,'sx-caption');}
  function sync(){const n=plan.drafts.filter(d=>d.selected&&d.status==='draft').length;publish.textContent='Publish selected ('+n+')';publish.disabled=!editable()||!n||Date.now()-planAt>300000;generate.disabled=!editable();selectAll.disabled=selectNone.disabled=discard.disabled=saving||planning;}
  function option(sel,id,t){const o=make('option',t,sel);o.value=String(id);}
  for(const d of plan.drafts){
   const p=currentTargets.get(d.target);if(!p)continue;
   const row=make('article',null,rows,'fs-faction-target-row fs-target-draft-row'),head=make('div',null,row,'sx-row'),checkLabel=make('label',null,head),check=make('input',null,checkLabel);check.type='checkbox';check.checked=d.selected;check.disabled=saving||planning||d.status!=='draft';make('strong',p.name,checkLabel);make('small',d.status==='saved'?'Published':d.status==='failed'?'Review / retry':'Draft',head,d.status==='saved'?'sx-good':d.status==='failed'?'sx-warn':'sx-caption');
   check.onchange=()=>{d.selected=check.checked;sync()};
   const select=make('select',null,row);select.setAttribute('aria-label','Primary for '+p.name);const candidates=ordered(p).filter(m=>eligible(p,m));for(const m of candidates)option(select,m.id,name(m.id)+' - '+label(m)+(m.band==='P'?' / priority':''));select.value=String(d.primary);select.disabled=saving||planning||d.status!=='draft';
   const fit=make('small','',row,'sx-caption');
   const backups=make('div',null,row,'fs-target-draft-backups');
   function drawBackups(){backups.replaceChildren();const chosen=p.matches.find(m=>m.id===d.primary);fit.textContent=band(chosen)+' / '+attendanceText(d.primary)+' / '+readinessText(d.primary);
    const picks=make('details',null,backups);make('summary','Backups ('+d.backups.length+')'+(d.backups.length?' - '+d.backups.map(name).join(', '):''),picks);
    for(let i=0;i<2;i++){const sel=make('select',null,picks);sel.setAttribute('aria-label','Backup '+(i+1)+' for '+p.name);option(sel,'','No backup');for(const m of candidates.filter(m=>m.id!==d.primary&&(d.backups[i]===m.id||!d.backups.includes(m.id))))option(sel,m.id,name(m.id)+' - '+label(m));sel.value=String(d.backups[i]??'');sel.disabled=saving||planning||d.status!=='draft';sel.onchange=()=>{const next=d.backups.slice();next[i]=Number(sel.value)||null;d.backups=next.filter(x=>x!==null);drawBackups();};}
   }
   select.onchange=()=>{d.primary=Number(select.value);d.backups=d.backups.filter(x=>x!==d.primary);drawBackups();};drawBackups();
  }
  if(!plan.drafts.length)make('p','No new favourable assignments available. Check manual review.',rows,'sx-caption');
  if(Date.now()-planAt>300000)status.textContent='Draft older than five minutes. Regenerate before publishing.';
  else status.textContent='Review and select the drafts you want to publish. Nothing is saved until confirmed.';
  sync();
  async function publishPlan(){
   if(!editable()||Date.now()-planAt>300000)return;
   const selected=plan.drafts.filter(d=>d.selected&&d.status==='draft');if(!selected.length)return;
   if(!window.confirm('Publish '+selected.length+' new advisory assignments? Existing assignments and specialist reservations will not be replaced. Publishing stops if any target fails.'))return;
   saving=true;refresh.disabled=true;let saved=0,failed=null;drawGenerator();
   for(const d of selected){
    if(!live()||Date.now()-planAt>300000){failed='Draft expired or view changed';break;}
    const p=currentTargets.get(d.target);if(!p||p.assignment||p.blocked||!eligible(p,p.matches.find(m=>m.id===d.primary)||{})||d.backups.some(id=>!eligible(p,p.matches.find(m=>m.id===id)||{}))){d.status='failed';failed='Draft no longer eligible';break;}
    message.textContent='Publishing '+(saved+1)+' / '+selected.length+' - '+p.name;
    try{await v3('war-targets','PUT',auth,{warId,target:d.target,revision:d.revision,type:'assign',primary:d.primary,backups:d.backups});d.status='saved';d.selected=false;saved++;}
    catch(e){d.status='failed';failed=e.status===409?'Target changed or reserved':e.message||'Assignment not saved';break;}
   }
   saving=false;refresh.disabled=false;if(!live())return;
   message.textContent=saved+' / '+selected.length+' published'+(failed?' / stopped: '+failed+'. Remaining drafts were not published.':' successfully.')+' Refreshing the shared board.';
   plan=null;dirty=false;void load();
  }
 }
 async function generatePlan(){
  if(!editable())return;if((plan||manualDirty)&&!window.confirm('Replace the current unpublished changes with a generated draft?'))return;
  planning=true;refresh.disabled=true;dirty=true;drawGenerator();message.textContent='Checking fresh matchups, readiness and attendance...';
  try{
   const [a,b,c]=await Promise.allSettled([v3('war-targets','GET',auth),v3('war-stacking','GET',auth),v3('war-roll-call?scope=all','GET',auth)]);
   if(!live())return;const current=x=>x.status==='fulfilled'&&x.value?.phase?.warId===warId?x.value:null;
   const fresh=current(a),stack=current(b),roll=current(c);
   if(!fresh?.available||!fresh.canManage||!Array.isArray(fresh.people)||!Array.isArray(fresh.targets))throw Error('Fresh editable target plan required');
   data=fresh;last=Date.now();const readiness=Array.isArray(stack?.members)?stack.members:[],attendance=Array.isArray(roll?.report?.rows)?roll.report.rows:[];
   plan={...fsSuggestedTargetPlan(data,readiness,attendance),readiness,attendance,readinessKnown:Array.isArray(stack?.members),attendanceKnown:Array.isArray(roll?.report?.rows)};planAt=Date.now();
   message.textContent='Draft generated. Review before publishing.';
  }catch(e){if(live()){plan=null;message.textContent=e.message||'Draft unavailable';}}
  finally{planning=false;refresh.disabled=false;if(live()){dirty=!!plan;draw();}}
 }
 function draw(){
  summary.replaceChildren();form.replaceChildren();workBody.replaceChildren();listBody.replaceChildren();dirty=!!plan;manualDirty=false;
  make('summary','Manual assignment editor',form);
  drawGenerator();
  if(!data){make('h3','Battle assignment matrix',listBody);make('p','Target board unavailable. The shared Worker may need updating.',listBody,'sx-warn');return;}
  const targets=data.targets,assigned=targets.filter(p=>p.assignment),open=targets.filter(p=>!p.blocked&&!p.assignment);
  for(const [label,value] of [['Assigned',assigned.filter(p=>!p.assignment.blocked).length],['Unassigned',open.length],['Reserved / blocked',targets.filter(p=>p.blocked||p.assignment?.blocked).length]]){const c=make('div',null,summary,'fs-prep-dash-tile');make('span',label,c,'sx-caption');make('strong',data.available?String(value):'Unknown',c);}
  if(!data.available)make('p','Editing paused: fresh complete roster and command room required.',form,'sx-warn');
  else if(!data.canManage)make('p','Read-only: leadership target and order permissions required.',form,'sx-caption');
  const targetTitle=make('h3','Assign or reassign a target',form);
  const query=make('input',null,form);query.type='search';query.placeholder='Find enemy by name or ID';query.setAttribute('aria-label','Find enemy');
  const fields=make('div',null,form,'fs-prep-dash-fields'),targetWrap=make('label','Enemy target',fields),target=make('select',null,targetWrap),primaryWrap=make('label','Primary attacker',fields),primary=make('select',null,primaryWrap);
  const info=make('div',null,form,'fs-prep-dash-assignment-info');
  const backupDetails=make('details',null,form,'sx-card fs-faction-target-backups'),backupTitle=make('summary','Ordered backups (0)',backupDetails),backupBody=make('div',null,backupDetails);
  const backupSearch=make('input',null,backupDetails);backupSearch.type='search';backupSearch.placeholder='Find backup member';backupSearch.setAttribute('aria-label','Find backup member');
  const actions=make('div',null,form,'fs-prep-dash-shortcuts'),publish=button('Publish assignment',actions,()=>void save(false),'sx-primary'),clear=button('Remove assignment',actions,()=>void save(true));
  let backups=[];function option(sel,v,t){const o=make('option',t,sel);o.value=String(v);}
  const selected=()=>targets.find(p=>String(p.id)===target.value);
  function fillTargets(){
   const q=query.value.toLowerCase().trim();target.replaceChildren();option(target,'','Choose enemy');
   const rows=targets.filter(p=>(!p.blocked||p.assignment)&&(!q||p.name.toLowerCase().includes(q)||String(p.id).includes(q))).sort((a,b)=>Number(!!a.assignment)-Number(!!b.assignment)||(b.bse??-1)-(a.bse??-1));
   for(const p of rows)option(target,p.id,p.name+(p.assignment?' - assigned':'')+(p.blocked?' - blocked':''));
   target.value=rows.some(p=>p.id===selectedId)?String(selectedId):'';fillPrimary();
  }
  function fillPrimary(){
   const p=selected();primary.replaceChildren();option(primary,'','Choose member');backups=p?.assignment?.backups?.slice()||[];
   if(p){const candidates=ordered(p);for(const m of candidates)option(primary,m.id,name(m.id)+' - '+label(m)+(m.band==='P'?' / priority':''));
    const best=candidates.find(m=>['P','F','E'].includes(m.code)&&m.band==='P')||candidates.find(m=>['P','F','E'].includes(m.code));primary.value=String(p.assignment?.primary??best?.id??'');}
   primary.disabled=!p||p.blocked||!editable();drawInfo();
  }
  function drawBackups(){
   backupBody.replaceChildren();const p=selected(),q=backupSearch.value.toLowerCase().trim();backupTitle.textContent='Ordered backups ('+backups.length+')';
   if(!p)return;
   if(backups.length){const chosen=make('div',null,backupBody,'fs-faction-target-picks');for(const [i,id] of backups.entries()){const b=button((i+1)+'. '+name(id)+' - remove',chosen,()=>{dirty=manualDirty=true;backups=backups.filter(x=>x!==id);drawInfo()});b.disabled=!editable()||p.blocked;}}
   const choices=make('div',null,backupBody,'fs-faction-target-picks');for(const m of ordered(p).filter(m=>m.id!==Number(primary.value)&&!backups.includes(m.id)&&(!q||name(m.id).toLowerCase().includes(q)))){const b=button(name(m.id)+' / '+label(m),choices,()=>{if(backups.length<20){dirty=manualDirty=true;backups.push(m.id);drawInfo()}});b.disabled=!editable()||p.blocked||backups.length>=20;}
  }
  function drawInfo(){const p=selected(),m=p?.matches.find(m=>m.id===Number(primary.value));info.replaceChildren();publish.disabled=!editable()||!p||p.blocked||!m||m.code==='R';clear.disabled=!editable()||!p?.assignment;
   if(p){fsReadableMetrics(info,[['Enemy BSE',Number.isFinite(p.bse)?fmt(p.bse):'Unknown'],['Current primary',p.assignment?name(p.assignment.primary):'Unassigned'],['Selected matchup',label(m)],['Strength fit',band(m)]]);if(p.blocked)make('small','Reserved or unavailable target. Existing advisory assignment is suspended.',info,'sx-warn');}
   drawBackups();
  }
  query.oninput=()=>{dirty=manualDirty=true;fillTargets()};target.onchange=()=>{dirty=manualDirty=true;selectedId=Number(target.value)||null;fillPrimary()};primary.onchange=()=>{dirty=manualDirty=true;backups=backups.filter(x=>x!==Number(primary.value));drawInfo()};backupSearch.oninput=drawBackups;
  fillTargets();
  const matrix=fsTargetMatrix(data),{loads}=matrix;
  const title=make('h3','Battle assignment matrix',listBody);
  if(!data.available)make('p','Roster or command-room evidence is stale. Counts and matchups are unverified; editing disabled.',listBody,'sx-warn');
  const filters=make('div',null,listBody,'fs-target-matrix-filters');
  const search=make('input',null,filters);search.type='search';search.placeholder='Find enemy or assigned member';search.setAttribute('aria-label','Search assignment matrix');search.value=matrixPrefs.query;
  const filter=make('select',null,filters);filter.setAttribute('aria-label','Assignment status');
  const states=[['all','All targets'],['attention','Needs attention'],['unassigned','Unassigned'],['noMatch','No favourable match'],['assigned','Assigned'],['noBackup','No backup'],['suspended','Suspended'],['reserved','Reserved / blocked'],['highLoad','High primary workload']];
  const sort=make('select',null,filters);sort.setAttribute('aria-label','Sort targets');
  for(const [v,t] of [['attention','Attention first'],['strength','Highest BSE first'],['name','Enemy name'],['primary','Primary name'],['load','Highest primary workload']])option(sort,v,t);
  sort.value=matrixPrefs.sort;
  const member=make('select',null,filters);member.setAttribute('aria-label','Filter assigned member');option(member,0,'All faction members');for(const p of data.people.slice().sort((a,b)=>a.name.localeCompare(b.name)))option(member,p.id,p.name);
  if(!loads.has(matrixPrefs.member))matrixPrefs.member=0;member.value=String(matrixPrefs.member);
  const threshold=make('select',null,filters);threshold.setAttribute('aria-label','High workload threshold');for(const n of [2,3,4,5,6,8,10])option(threshold,n,n+'+ primary targets');threshold.value=String(matrixPrefs.threshold);
  const quick=make('div',null,listBody,'fs-target-matrix-chips'),count=make('small','',listBody,'sx-caption'),rowsHost=make('div',null,listBody,'fs-target-matrix-rows');
  const showAll=button('Reset filters',listBody,()=>{Object.assign(matrixPrefs,{filter:'all',member:0,query:'',sort:'attention',limit:25});search.value='';member.value='0';sort.value='attention';renderRows();});
  function chooseFilter(v){matrixPrefs.filter=v;matrixPrefs.limit=25;renderRows();}
  function openTarget(p){
   if(!live()||saving||planning||busy)return;
   if(manualDirty&&selectedId!==p.id&&!window.confirm('Switch target and discard unsaved manual changes?'))return;
   if(p.blocked&&!p.assignment){if(navigate)navigate('skulls','skulls',true,p.id);return;}
   selectedId=p.id;query.value='';manualDirty=false;dirty=true;fillTargets();form.open=true;form.scrollIntoView({block:'nearest'});
  }
  function renderRows(){
   if(!live())return;
   filter.replaceChildren();quick.replaceChildren();rowsHost.replaceChildren();
   for(const [v,t] of states){const n=matrix.rows.filter(r=>fsTargetMatrixFilter(r,v,0,loads,matrixPrefs.threshold)).length;option(filter,v,t+(data.available?' ('+n+')':''));if(['all','attention','unassigned','reserved','highLoad'].includes(v)){const b=button(t+(data.available?' '+n:''),quick,()=>chooseFilter(v));b.setAttribute('aria-pressed',String(matrixPrefs.filter===v));}}
   filter.value=matrixPrefs.filter;
   const q=matrixPrefs.query.trim().toLowerCase(),matched=matrix.rows.filter(r=>fsTargetMatrixFilter(r,matrixPrefs.filter,matrixPrefs.member,loads,matrixPrefs.threshold)&&(!q||r.p.name.toLowerCase().includes(q)||String(r.p.id).includes(q)||(r.p.assignment?[r.p.assignment.primary,...r.p.assignment.backups].some(id=>name(id).toLowerCase().includes(q)||String(id).includes(q)):false)));
   const order={suspended:0,unassigned:1,assigned:2,reserved:3};
   matched.sort((a,b)=>matrixPrefs.sort==='name'?a.p.name.localeCompare(b.p.name):matrixPrefs.sort==='strength'?(b.p.bse??-1)-(a.p.bse??-1):matrixPrefs.sort==='primary'?(a.p.assignment?name(a.p.assignment.primary):'~').localeCompare(b.p.assignment?name(b.p.assignment.primary):'~'):matrixPrefs.sort==='load'?(loads.get(b.p.assignment?.primary)?.primary??0)-(loads.get(a.p.assignment?.primary)?.primary??0):Number(b.review)-Number(a.review)||order[a.state]-order[b.state]||(a.state==='unassigned'&&b.state==='unassigned'?a.favourable-b.favourable:0)||(b.p.bse??-1)-(a.p.bse??-1));
   count.textContent='Showing '+Math.min(matrixPrefs.limit,matched.length)+' of '+matched.length+' targets'+(!data.available?' / unverified':'');
   for(const r of matched.slice(0,matrixPrefs.limit)){
    const p=r.p,a=p.assignment,l=loads.get(a?.primary),item=make('article',null,rowsHost,'fs-target-matrix-row');item.dataset.state=r.state;
    const enemy=make('div',null,item,'fs-target-matrix-enemy');link(p.name,'profiles.php?XID='+p.id,enemy);make('small',Number.isFinite(p.bse)?fmt(p.bse)+' BSE':'BSE unknown',enemy,'sx-caption');
    const state=make('div',null,item,'fs-target-matrix-state');make('strong',!data.available?'Unverified':({assigned:'Assigned',unassigned:'Unassigned',reserved:'Reserved / blocked',suspended:'Suspended'})[r.state],state,r.state==='assigned'?'sx-good':r.state==='reserved'?'sx-caption':'sx-warn');
    make('small',data.available?r.favourable+' favourable': 'Matchups unverified',state,'sx-caption');
    const attacker=make('div',null,item,'fs-target-matrix-attacker');make('small','Primary',attacker,'sx-caption');make('strong',a?name(a.primary):r.state==='reserved'?'Specialist plan':'Not assigned',attacker);if(a){make('small',label(r.primaryMatch),attacker,['P','F','E'].includes(r.primaryMatch?.code)?'sx-good':'sx-warn');if(r.active&&l?.primary>=matrixPrefs.threshold)make('small',l.primary+' primary targets',attacker,'sx-warn');}
    const backup=make('div',null,item,'fs-target-matrix-backup');make('small','Backups',backup,'sx-caption');if(a?.backups?.length){make('strong',String(a.backups.length),backup);const names=make('details',null,backup);make('summary','Names',names);for(const [i,id] of a.backups.entries())make('small',(i+1)+'. '+name(id),names);if(r.backupReview)make('small','Review fit',backup,'sx-warn');}else make('strong',a?'None':'--',backup,a?'sx-warn':'sx-caption');
    const action=button(r.state==='reserved'?'Specialist plan':!data.canManage||!data.available?'View':a?'Reassign':'Assign',item,()=>openTarget(p),'fs-target-matrix-action');action.disabled=saving||planning||busy||r.state==='reserved'&&!navigate;
   }
   if(!matched.length)make('p','No targets match these filters.',rowsHost,'sx-caption');
   fsMoreRows(rowsHost,matched.length,matrixPrefs.limit,()=>{matrixPrefs.limit+=25;renderRows()});
  }
  filter.onchange=()=>chooseFilter(filter.value);sort.onchange=()=>{matrixPrefs.sort=sort.value;matrixPrefs.limit=25;renderRows()};member.onchange=()=>{matrixPrefs.member=Number(member.value);matrixPrefs.limit=25;renderRows()};threshold.onchange=()=>{matrixPrefs.threshold=Number(threshold.value);matrixPrefs.limit=25;renderRows()};search.oninput=()=>{matrixPrefs.query=search.value;matrixPrefs.limit=25;renderRows()};
  renderRows();
  make('small','Active advisory primary and backup counts. A high count is a review cue, not proof of overload.',workBody,'sx-caption');
  const peak=Math.max(1,...[...loads.values()].map(l=>l.primary));
  for(const l of [...loads.values()].sort((a,b)=>b.primary-a.primary||b.backup-a.backup||name(a.id).localeCompare(name(b.id)))){
   const row=button(null,workBody,()=>{matrixPrefs.member=l.id;matrixPrefs.filter='all';matrixPrefs.query='';matrixPrefs.limit=25;member.value=String(l.id);search.value='';renderRows();list.scrollIntoView({block:'nearest'});},'fs-target-workload-row');make('strong',name(l.id),row);make('span',data.available?l.primary+' primary / '+l.backup+' backup':'Unverified',row,'sx-caption');fsVisualTrack(row,data.available?l.primary:null,peak,'#38bdf8');
  }
  async function save(remove){const p=selected();if(!editable()||!p||(!remove&&publish.disabled)||(remove&&clear.disabled))return;
   if(Date.now()-last>120000){message.textContent='Refresh before publishing an older draft.';return;}
   const chosen=Number(primary.value),m=p.matches.find(m=>m.id===chosen);
   if(!window.confirm((remove?'Remove advisory assignment for '+p.name+'?':'Assign '+name(chosen)+' to '+p.name+'? '+label(m)+'. '+backups.length+' ordered backups.')+(plan?' The unpublished generated draft will be discarded.':'')))return;
   plan=null;manualDirty=false;saving=true;publish.disabled=clear.disabled=refresh.disabled=true;message.textContent='Saving assignment...';
   try{await v3('war-targets','PUT',auth,{warId,target:p.id,revision:p.revision,type:remove?'clear':'assign',primary:chosen,backups});if(live())message.textContent=remove?'Assignment removed.':'Assignment published.';}
   catch(e){if(live())message.textContent=e.status===409?'Plan changed; reloaded. Review before retrying.':e.message||'Assignment not saved.';}
   finally{saving=false;dirty=false;if(live())void load();}
  }
 }
 async function load(){if(!live()||busy||saving||planning)return;if((plan||manualDirty)&&!window.confirm('Refresh the shared board and discard unpublished changes?'))return;plan=null;manualDirty=false;busy=true;last=Date.now();refresh.disabled=true;
  try{const r=await v3('war-targets','GET',auth);if(!live())return;if(r?.phase?.warId!==warId||!Array.isArray(r.targets)||!Array.isArray(r.people))throw Error('Invalid target plan');data=r;last=Date.now();busy=false;draw();}
  catch(e){if(live()){data=null;busy=false;draw();message.textContent=warLoadError(e);}}
  finally{busy=false;refresh.disabled=false;}
 }
 loadingState(form,'Reading target assignments',true);void load();
 return {tick:()=>{if(live()&&!dirty&&!saving&&!planning&&Date.now()-last>=120000)void load();}};
}
function renderMyFactionTargets(parent){
 const box=make('section',null,parent,'sx-card fs-my-faction-targets'),{refresh}=fsToolbar(box,'My assigned targets',()=>void load()),body=make('div',null,box);
 const auth=session.token,id=verified.id,warId=verified.war.warId,epoch=featureEpoch;let busy=false,last=0;
 const live=()=>box.isConnected&&!panel.hidden&&!document.hidden&&!usualWarView&&session?.token===auth&&session.expires>Date.now()&&verified?.id===id&&verified?.war?.warId===warId&&featureEpoch===epoch&&verified.permissions.includes('war');
 async function load(){if(!live()||busy)return;busy=true;last=Date.now();refresh.disabled=true;
  try{const r=await v3('war-targets?scope=mine','GET',auth);if(!live())return;body.replaceChildren();
   if(r?.phase?.warId!==warId||!r.available||!Array.isArray(r.targets)){make('p','Assignment evidence unavailable. Refresh when roster data is current.',body,'sx-caption');return;}
   if(!r.targets.length)make('p','No faction targets assigned to you.',body,'sx-caption');
   for(const p of r.targets){const row=make('div',null,body,'fs-faction-target-row sx-row');link(p.name||'#'+p.id,'profiles.php?XID='+p.id,row);make('strong',p.role,row,p.role==='Primary'?'sx-accent':'sx-caption');}
   if(r.targets.length)make('small',warMode(verified.war)==='war'?'Advisory targets. Follow live orders and check target availability.':'Prepare only. Do not attack before war or against faction orders.',body,'sx-caption');
  }catch(e){if(live()){body.replaceChildren();make('p','Target plan unavailable. Worker update may be required.',body,'sx-caption');}}finally{busy=false;refresh.disabled=false;}
 }
 loadingState(body,'Checking your assignments',true);void load();return {tick:()=>{if(live()&&Date.now()-last>=60000)void load();}};
}
function renderPreparationDashboard(parent,navigate){
 const box=make('section',null,parent,'fs-prep-dashboard');
 const {refresh}=fsToolbar(box,'Preparation dashboard',()=>void load());
 const headline=make('section',null,box,'sx-card fs-prep-dash-hero');
 make('small','WAR START',headline,'sx-caption');const countdown=make('strong','--',headline,'sx-number');make('span','vs '+(verified.war.opponentName||'Ranked war #'+verified.war.warId),headline,'sx-caption');
 const metrics=make('div',null,box,'fs-prep-dash-metrics');
 const alerts=make('section',null,box,'sx-card fs-prep-dash-alerts');make('h3','Needs attention',alerts);const alertBody=make('div',null,alerts);loadingState(alertBody,'Checking preparation',true);
 const assignment=make('section',null,box,'sx-card fs-prep-dash-assign');make('h3','Quick target assignment',assignment);button('Assign any faction member',assignment,()=>{if(live())navigate('skulls','factionTargets')},'sx-primary');make('small','Specialist Black Skull assignments',assignment,'sx-caption');const assignmentBody=make('div',null,assignment);loadingState(assignmentBody,'Checking shared assignments',true);
 const notice=make('p','',assignment,'sx-caption');notice.setAttribute('role','status');
 const detail=make('section',null,box,'fs-prep-dash-links');make('h3','Detailed intelligence',detail);
 const shortcuts=make('div',null,detail,'fs-prep-dash-shortcuts');
 for(const [label,section,view] of [['Stacking roster','command','stacking'],['Attendance','command','attendance'],['Opening strategy','command','opening'],['Matchups','enemy','matchups'],['Enemy roster','enemy','enemies'],['Full target planning','skulls','skulls'],['Activity','enemy','activity'],['Tactical windows','command','tactical']])button(label,shortcuts,()=>{if(live())navigate(section,view)});
 const meta=make('small','',box,'sx-caption');
 const auth=session.token,id=verified.id,warId=verified.war.warId,epoch=featureEpoch;
 let busy=false,mutating=false,dirty=false,last=0,plan=null,canManage=false;
 const live=()=>box.isConnected&&!panel.hidden&&!document.hidden&&!usualWarView&&session?.token===auth&&session.expires>Date.now()&&verified?.id===id&&verified?.war?.warId===warId&&featureEpoch===epoch&&canViewWarReadiness(verified)&&['preparing','stacking'].includes(warMode(verified.war));
 const ratio=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&b>0?a+' / '+b:'Unknown';
 const current=r=>r?.phase?.warId===warId?r:null;
 const editable=()=>live()&&canManage&&plan?.rosterComplete&&plan?.enemyFresh&&!busy&&!mutating;
 function metric(label,value,tone,section,view){const tile=button(null,metrics,()=>{if(live())navigate(section,view)},'fs-prep-dash-tile');make('span',label,tile,'sx-caption');const v=make('strong',value,tile);v.dataset.tone=tone;make('small','View >',tile,'sx-caption');}
 function alert(label,value,section,view,tone='warn'){const b=button(null,alertBody,()=>{if(live())navigate(section,view)},'fs-prep-dash-alert');b.dataset.tone=tone;make('span',label,b);make('strong',String(value),b);make('span','>',b,'sx-caption');}
 function draw(stacking,opening,skulls){
  metrics.replaceChildren();alertBody.replaceChildren();
  const t=stacking?.summary,d=opening?.strategy,c=d?.coverage,roll=d?.roll;
  const p=skulls?.planning;const validPlan=p?.enemyFresh&&p?.rosterComplete;
  metric('Ready for war',ratio(t?.ready,t?.members),Number.isFinite(t?.ready)&&t.members>0&&t.ready===t.members?'good':'neutral','command','stacking');
  metric('At war start',ratio(roll?.confirmed,c?.friendly),'neutral','command','attendance');
  metric('Assigned specialist targets',validPlan?ratio(p.summary?.assigned,p.summary?.targets):'Unknown','neutral','skulls','skulls');
  if(Number.isFinite(t?.atRisk)&&t.atRisk>0)alert('Stacking / cooldown at risk',t.atRisk,'command','stacking');
  if(Number.isFinite(t?.unknown)&&t.unknown>0)alert('Missing readiness data',t.unknown,'command','stacking');
  if(Number.isFinite(roll?.unknown)&&roll.unknown>0)alert('Attendance not reported',roll.unknown,'command','attendance');
  if(validPlan&&p.summary?.unassigned>0)alert('Unassigned specialist targets',p.summary.unassigned,'skulls','skulls');
  if(validPlan&&p.summary?.withoutViable>0)alert('No favourable Skull',p.summary.withoutViable,'skulls','skulls','danger');
  if(Number.isFinite(c?.limited)&&c.limited>0)alert('Limited target opportunities',c.limited,'enemy','matchups');
  if(!t)alert('Stacking data unavailable','Review','command','stacking','unknown');
  if(!d)alert('Opening assessment unavailable','Review','command','opening','unknown');
  if(!validPlan)alert('Assignment coverage unavailable / stale','Review','skulls','skulls','unknown');
  if(!alertBody.childElementCount)make('p','No quick alerts from current evidence. Review detailed intel before war.',alertBody,'sx-good');
  if(d?.label){const b=button(null,alertBody,()=>{if(live())navigate('command','opening')},'fs-prep-dash-posture');make('small','Opening posture',b,'sx-caption');make('strong',d.label,b);make('small','Confidence: '+(d.confidence||'Unknown'),b,'sx-caption');}
 }
 function drawAssignment(){
  assignmentBody.replaceChildren();dirty=false;
  if(!plan){make('p','Shared target plan unavailable.',assignmentBody,'sx-caption');return;}
  if(!canManage){make('p','Read-only: assignment publishing requires verified leadership or delegated Skull permissions.',assignmentBody,'sx-caption');button('View target planning',assignmentBody,()=>navigate('skulls','skulls'));return;}
  if(!plan.rosterComplete||!plan.enemyFresh){make('p','Editing paused until the enemy roster is complete and fresh.',assignmentBody,'sx-warn');button('Review target planning',assignmentBody,()=>navigate('skulls','skulls'));return;}
  const rows=plan.rows.filter(p=>!p.assignment?.lock&&!p.claim);
  if(!rows.length||!plan.hitters.length){make('p','No editable targets or eligible Black Skulls in the current plan.',assignmentBody,'sx-caption');return;}
  const search=make('input',null,assignmentBody);search.type='search';search.placeholder='Find enemy by name or ID';search.setAttribute('aria-label','Find enemy to assign');
  const fields=make('div',null,assignmentBody,'fs-prep-dash-fields');
  const label1=make('label','Enemy target',fields),target=make('select',null,label1);target.setAttribute('aria-label','Enemy target');
  const label2=make('label','Assign Black Skull',fields),primary=make('select',null,label2);primary.setAttribute('aria-label','Assign Black Skull');
  const info=make('div',null,assignmentBody,'fs-prep-dash-assignment-info');
  const publish=button('Publish assignment',assignmentBody,()=>void save(),'sx-primary');
  function option(sel,value,label){const o=make('option',label,sel);o.value=String(value);}
  function selected(){return rows.find(p=>String(p.id)===target.value);}
  function hitter(id){return plan.hitters.find(h=>h.id===id)?.name||'#'+id;}
  const fitLabel=c=>({proven:'Proven favourable',possible:'Possible favourable',estimated:'Estimated favourable',close:'Close matchup',unknown:'Insufficient evidence',avoid:'Avoid / reassess'})[c?.classification]||'Evidence unavailable';
  function populateTargets(){
   const previous=target.value,q=search.value.trim().toLowerCase();target.replaceChildren();option(target,'','Choose enemy');
   const candidates=rows.filter(p=>!q||String(p.name).toLowerCase().includes(q)||String(p.id).includes(q)).sort((a,b)=>Number(!!a.assignment)-Number(!!b.assignment)||Number(!!b.candidate)-Number(!!a.candidate)||((b.value??-1)-(a.value??-1)));
   for(const p of candidates)option(target,p.id,p.name+(p.assignment?' - assigned':p.candidate?' - unassigned':''));
   target.value=candidates.some(p=>String(p.id)===previous)?previous:'';populateHitters();
  }
  function populateHitters(){
   const p=selected(),previous=primary.value;primary.replaceChildren();option(primary,'','Choose member');primary.disabled=!p;
   if(p){const fav=new Set((p.candidates||[]).filter(c=>['proven','possible','estimated'].includes(c.classification)).map(c=>c.id));const proposed=p.proposal?.primary;const ordered=plan.hitters.slice().sort((a,b)=>Number(b.id===proposed)-Number(a.id===proposed)||Number(fav.has(b.id))-Number(fav.has(a.id))||String(a.name).localeCompare(String(b.name)));
    for(const h of ordered){const candidate=(p.candidates||[]).find(c=>c.id===h.id);option(primary,h.id,h.name+(h.id===proposed?' - suggested':candidate?' - '+fitLabel(candidate):''));}
    primary.value=ordered.some(h=>String(h.id)===previous)?previous:String(p.assignment?.primary??p.proposal?.primary??'');
   }updateInfo();
  }
  function draft(){const p=selected(),chosen=Number(primary.value);if(!p||!plan.hitters.some(h=>h.id===chosen))return null;const backups=(p.assignment?.backups??(p.proposal?.primary===chosen?p.proposal.backups:[])??[]).filter(x=>x!==chosen);return {p,chosen,backups,priority:p.priority};}
  function updateInfo(){info.replaceChildren();const p=selected(),d=draft();publish.disabled=!d||!editable()||p.assignment?.primary===d.chosen;
   if(!p){make('small','Choose a target to see the current and suggested assignments.',info,'sx-caption');return;}
   fsReadableMetrics(info,[['Current primary',p.assignment?hitter(p.assignment.primary):'Unassigned'],['Suggested primary',p.proposal?hitter(p.proposal.primary):'No favourable suggestion'],['Backups after save',d?String(d.backups.length):'--']]);
   if(d){const candidate=(p.candidates||[]).find(c=>c.id===d.chosen);make('small','Selected matchup: '+fitLabel(candidate)+' / Est. FF '+(Number.isFinite(candidate?.estimatedFF)?candidate.estimatedFF.toFixed(2):'Unknown'),info,'sx-caption');}
   button('Full assignment controls',info,()=>{if(live())navigate('skulls','skulls')});
  }
  search.oninput=()=>{dirty=true;populateTargets()};target.onchange=()=>{dirty=true;primary.value='';populateHitters()};primary.onchange=()=>{dirty=true;updateInfo()};populateTargets();
  async function save(){const d=draft();if(!editable()||!d||d.p.assignment?.lock||d.p.claim||d.p.assignment?.primary===d.chosen)return;
   if(Date.now()-last>120000){notice.textContent='Plan snapshot is older than two minutes. Refresh before publishing.';return;}
   if(!Number.isInteger(d.priority)||d.priority<0||d.priority>100||d.backups.length>20||new Set(d.backups).size!==d.backups.length||d.backups.some(x=>!plan.hitters.some(h=>h.id===x))){notice.textContent='Review priority or backups in full target planning.';return;}
   if(!window.confirm('Assign '+hitter(d.chosen)+' to '+d.p.name+'? '+fitLabel((d.p.candidates||[]).find(c=>c.id===d.chosen))+'. '+d.backups.length+' ordered backups in the published plan. Continue?'))return;
   mutating=true;publish.disabled=true;refresh.disabled=true;notice.textContent='Publishing shared assignment...';
   try{await v3('war-skulls','PUT',auth,{warId,revision:plan.revision,command:{type:'assign',target:d.p.id,primary:d.chosen,backups:d.backups,priority:d.priority}});if(live())notice.textContent='Shared assignment saved: '+hitter(d.chosen)+' -> '+d.p.name;}
   catch(e){if(live())notice.textContent=e.status===409?'Plan changed. Reloaded; review before retrying.':e.message||'Assignment not saved.';}
   finally{mutating=false;refresh.disabled=false;if(live()){dirty=false;void load();}}
  }
 }
 async function load(){if(!live()||busy||mutating)return;busy=true;refresh.disabled=true;last=Date.now();
  try{const [a,b,c]=await Promise.allSettled([v3('war-stacking','GET',auth),v3('war-opening','GET',auth),v3('war-skulls','GET',auth)]);if(!live())return;
   const get=x=>x.status==='fulfilled'?current(x.value):null;const stacking=get(a),opening=get(b),skulls=get(c);
   plan=skulls?.planning&&Array.isArray(skulls.planning.rows)&&Array.isArray(skulls.planning.hitters)?skulls.planning:null;canManage=skulls?.canManage===true;
   busy=false;draw(stacking,opening,skulls);drawAssignment();meta.textContent='Checked '+stamp(Date.now())+' / source freshness varies';
  }catch(e){if(live()){plan=null;canManage=false;busy=false;draw(null,null,null);drawAssignment();meta.textContent='Preparation data unavailable. Refresh to retry.';}}
  finally{busy=false;refresh.disabled=false;}
 }
 countdown.textContent=warTime(verified.war.startAt);void load();
 return {tick:()=>{if(!live())return;countdown.textContent=warTime(verified.war.startAt);if(!dirty&&!mutating&&Date.now()-last>=120000)void load();}};
}
function warWorkspaceSections(mode,personal,readiness,command){
 const active=mode==='war',sections=[{id:'mine',label:'My war',views:[['mine','My actions']]}];
 if(readiness||command){
  const views=active?[...(command?[['live','Live command']]:[]),...(readiness?[['attendance','Attendance'],['tactical','Tactical windows']]:[])]:[['prepDashboard','Dashboard'],['stacking','Stacking readiness'],['attendance','Attendance'],['opening','Opening strategy'],['tactical','Tactical windows']];
  if(views.length)sections.push({id:'command',label:active?'Command':'Preparation',views});
 }
 if(readiness)sections.push({id:'enemy',label:'Opposition',views:[['comparison','Comparison'],['enemies','Enemy roster'],['matchups','Matchups'],['activity','Activity'],['opponentHistory','Previous wars']]},{id:'skulls',label:'Targets',views:[['factionTargets','Faction assignments'],['skulls','Black Skulls']]});
 if(active&&(personal||command&&readiness))sections.push({id:'contribution',label:'Contribution',views:[...(personal?[['myContribution','My contribution']]:[]),...(command&&readiness?[['factionContribution','Faction contribution']]:[])]});
 return sections;
}
let warWorkspaceSelection=null;
function renderWarWorkspace(mode){
 featureHost.hidden=false;expandCircle.hidden=!innerCircleMember(verified);
 featureTabs.hidden=true;featureBody.replaceChildren();renderedWarMode=mode;renderedWarId=verified.war.warId;
 const personal=verified.permissions.includes('war');
 const readinessAllowed=canViewWarReadiness(verified),commandAllowed=mode==='war'&&canViewWarCommand(verified);
 const sections=warWorkspaceSections(mode,personal,readinessAllowed,commandAllowed);
 const key=[verified.id,verified.war.warId,mode].join(':');
 if(warWorkspaceSelection?.key!==key)warWorkspaceSelection={key,section:mode!=='war'&&readinessAllowed?'command':'mine',views:{}};
 const nav=make('nav',null,featureBody,'fs-war-workspace-nav');nav.setAttribute('aria-label','War workspace');
 const phase=make('div',null,nav,'fs-war-workspace-phase');
 const title=make('h2',mode==='preparing'?'War preparation':mode==='stacking'?'War stacking':'Ranked war',phase,'sx-title');
 title.style.color=phaseColor(mode==='preparing'?'preparation':mode);
 const phaseInfo=make('p','vs '+(verified.war.opponentName||'Ranked war #'+verified.war.warId),phase,'fs-war-opponent');
 phase.append(warViewToggle);
 const main=make('div',null,nav,'fs-war-main-tabs');main.setAttribute('role','group');main.setAttribute('aria-label','War workspace sections');
 const sub=make('div',null,nav,'fs-war-sub-tabs');sub.setAttribute('role','group');sub.setAttribute('aria-label','Selected workspace views');
 const content=make('section',null,featureBody,'fs-war-view fs-workspace-surface');content.setAttribute('aria-label','War workspace content');
 const buttons=new Map();
 let currentSection=null,currentView=null;
 function mountLazy(host,fn){
  const wrapper=make('details',null,host,'fs-war-lazy-view');make('summary','Section content',wrapper);
  const controller=fn(wrapper);wrapper.open=true;
  return controller;
 }
 function show(sectionId,viewId,scroll=true,targetId=null){
  const section=sections.find(s=>s.id===sectionId)||sections[0];
  const view=section.views.find(v=>v[0]===(viewId||warWorkspaceSelection.views[section.id]))||section.views[0];
  if(currentSection===section.id&&currentView===view[0]&&targetId===null)return;
  currentSection=section.id;currentView=view[0];content.dataset.warView=view[0];content.setAttribute('aria-label',section.label+' / '+view[1]);
  warWorkspaceSelection.section=section.id;warWorkspaceSelection.views[section.id]=view[0];
  // Invalidate in-flight view results and stop timers before replacing its DOM.
  featureEpoch++;warReadinessView=null;warViewNodes={};content.replaceChildren();sub.replaceChildren();
  for(const [id,control] of buttons){control.setAttribute('aria-pressed',String(id===section.id));if(id===section.id)control.setAttribute('aria-current','page');else control.removeAttribute('aria-current');}
  sub.hidden=section.views.length<2;
  for(const [id,label] of section.views){const control=button(label,sub,()=>show(section.id,id));control.setAttribute('aria-pressed',String(id===view[0]));if(id===view[0])control.setAttribute('aria-current','page');}
  const n=warViewNodes;
  if(view[0]==='mine'){
   const card=make('section',null,content,'sx-card fs-war-focus-card fs-war-phase-hero');
   const heading=make('div',null,card,'sx-row fs-war-readiness-heading');make('h3',mode==='war'?'Your current situation':'Your readiness',heading);
   const resourceAllowed=verified.permissions.includes('personal');
   if(resourceAllowed){n.resourceRefresh=button('Refresh',heading,()=>refreshWarResources(true));n.resourceRefresh.setAttribute('aria-label','Refresh personal energy and cooldown');}
   const grid=make('div',null,card,'sx-grid');
   const value=label=>fsMetricCard(grid,label,'\u2014',{labelTag:'span'}).value;
   n.countdown=value(mode==='war'?'War status':'War starts');n.energy=value('Current energy');n.drug=value('Drug cooldown');n.remaining=value('Energy to 1000');
   n.track=make('progress',null,card);n.track.max=1000;n.track.style.cssText='width:100%;accent-color:#38bdf8';n.track.setAttribute('aria-label','Energy stacking progress');
   n.advice=make('p','',card,'fs-war-next-action');n.resourceStatus=make('p','',card,'sx-caption');
   const shortcuts=make('div',null,card,'sx-tabs fs-war-shortcuts');link('Faction war','factions.php?step=your&type=1',shortcuts);link('Items','item.php',shortcuts);link('Travel agency','travelagency.php',shortcuts);
   if(verified.war.opponentId)link('Opposing faction','factions.php?step=profile&ID='+verified.war.opponentId,shortcuts);
   if(mode==='war'&&personal)n.personalAdvice=renderPersonalWarAdvice(content);
   if(personal)n.myTargets=renderMyFactionTargets(content);
   if(personal)n.rollCall=renderWarRollCall(content);
  }else if(view[0]==='prepDashboard'&&readinessAllowed)n.prepDashboard=renderPreparationDashboard(content,show);
  else if(view[0]==='live'&&commandAllowed)n.command=renderLiveWarCommand(content,show);
  else if(view[0]==='opening'&&readinessAllowed)n.opening=mountLazy(content,p=>renderOpeningStrategy(p,show));
  else if(view[0]==='stacking'&&readinessAllowed)renderStackingCommand(content);
  else if(view[0]==='attendance'&&readinessAllowed)n.rollReport=mountLazy(content,p=>renderWarRollCall(p,true));
  else if(view[0]==='tactical'&&readinessAllowed)n.tactical=mountLazy(content,renderTacticalWindows);
  else if(view[0]==='comparison'&&readinessAllowed)n.comparison=renderWarComparison(content,show);
  else if(view[0]==='enemies'&&readinessAllowed)n.enemies=mountLazy(content,p=>renderEnemyRoster(p,show));
  else if(view[0]==='matchups'&&readinessAllowed)n.matchups=mountLazy(content,p=>renderWarMatchups(p,targetId));
  else if(view[0]==='activity'&&readinessAllowed)n.activity=mountLazy(content,renderWarActivity);
  else if(view[0]==='opponentHistory'&&readinessAllowed)n.opponentHistory=renderOpponentHistory(content);
  else if(view[0]==='factionTargets'&&readinessAllowed)n.factionTargets=renderFactionTargetBoard(content,show);
  else if(view[0]==='skulls'&&readinessAllowed)n.skulls=mountLazy(content,p=>renderSkullPlanning(p,targetId));
  else if(view[0]==='myContribution'&&personal&&mode==='war')n.contribution=mountLazy(content,renderWarContribution);
  else if(view[0]==='factionContribution'&&commandAllowed&&readinessAllowed)n.contributionAll=mountLazy(content,p=>renderWarContribution(p,true));
  ordersBox.open=mode==='war'&&view[0]==='mine';ordersBox.hidden=!ordersBox.open;
  if(scroll)panel.scrollTop=0;content.dataset.workspaceState='ready';
  tickWarWorkspace();
 }
 for(const section of sections){const control=button(section.label,main,()=>show(section.id));addNavigationIcon(control,({mine:'personal',command:'reports',enemy:'stats_all',skulls:'case_management',contribution:'leaderboard'})[section.id],section.label);buttons.set(section.id,control);}
 if(allowedFeature('reports')){const history=button('Combat history',main,()=>{usualWarView=true;renderFeatureAccess();void selectFeature('reports')});addNavigationIcon(history,'circle_summary','Combat history');}
 show(warWorkspaceSelection.section,null,false);
}
let warResourceAttempt=0,warResourcePlayer=null,warResourceState='';
function refreshWarResources(force=false){
 const id=verified?.id,n=warViewNodes;
 if(!n?.energy||!verified?.permissions?.includes('personal')||panel.hidden||document.hidden||!session?.token||session.expires<=Date.now())return;
 if(warResourcePlayer!==id){warResourcePlayer=id;warResourceAttempt=0;warResourceState='';}
 if(!force&&Date.now()-warResourceAttempt<60000)return;
 warResourceAttempt=Date.now();warResourceState='loading';if(n.resourceRefresh)n.resourceRefresh.disabled=true;
 const epoch=connectionEpoch;
 void readLiveResources(id,force).then(()=>{if(epoch===connectionEpoch&&verified?.id===id)warResourceState='ready';}).catch(()=>{if(epoch===connectionEpoch&&verified?.id===id)warResourceState='failed';}).finally(()=>{if(warViewNodes===n&&n.resourceRefresh)n.resourceRefresh.disabled=false;});
}
function tickWarWorkspace(){
 if(panel.hidden||document.hidden||!session?.token||session.expires<=Date.now())return;
 const mode=warMode(verified?.war),active=warWorkspaceActive();
 if(active&&activeFeature==='seasonal'){usualWarView=false;renderFeatureAccess();return;}
 if(!usualWarView&&active&&(!warViewNodes||mode!==renderedWarMode||verified.war.warId!==renderedWarId)){renderFeatureAccess();return;}
 if(warViewNodes&&!active){renderFeatureAccess();return;}
 if(!warViewNodes)return;
 if(warReadinessView)warReadinessView.tick();
 warViewNodes.personalAdvice?.draw();
 warViewNodes.prepDashboard?.tick();
 warViewNodes.factionTargets?.tick();
 warViewNodes.myTargets?.tick();
 warViewNodes.command?.tick();
 warViewNodes.comparison?.tick();
 warViewNodes.enemies?.tick();
 warViewNodes.matchups?.tick();
 warViewNodes.activity?.tick();
 warViewNodes.opponentHistory?.tick();
 warViewNodes.skulls?.tick();
 warViewNodes.opening?.tick();
 warViewNodes.tactical?.tick();
 warViewNodes.rollCall?.tick();
 warViewNodes.rollReport?.tick();
 warViewNodes.contribution?.tick();
 warViewNodes.contributionAll?.tick();
 const n=warViewNodes,w=verified.war,stack=warStackSummary(freshWarResources());
 if(!n.countdown)return;
 refreshWarResources();
 const resources=freshWarResources();
 n.resourceStatus.textContent=!verified.permissions.includes('personal')?'Personal resource access unavailable.':warResourceState==='loading'?'Reading personal resources from Torn...':warResourceState==='failed'?'Resource refresh failed. Check PDA API access and retry.':resources?(stack.energy===null||stack.drug==='Unknown'?'Partial Torn resource reading':'Torn resources updated')+' '+Math.max(0,Math.floor((Date.now()-resources.at)/1000))+'s ago.':'Waiting for personal resource data.';
 n.countdown.textContent=mode==='war'?'Active':warTime(w.startAt);
 n.energy.textContent=stack.energy===null?'Unknown':stack.energy+' E';n.drug.textContent=stack.drug;
 n.remaining.textContent=stack.remaining===null?'Unknown':stack.remaining+' E';n.remaining.parentElement.hidden=mode==='war';
 n.track.hidden=mode==='war'||stack.energy===null;if(stack.energy!==null)n.track.value=Math.min(1000,stack.energy);
 n.advice.textContent=mode==='stacking'?(stack.remaining===null?'Waiting for live energy data.':stack.remaining===0?'Stack complete. Preserve energy and clear drug cooldown.':stack.drug==='Ready'?'Xanax cooldown is clear. Review your next stack action.':'Preserve energy while drug cooldown clears.'):mode==='preparing'?'Stacking starts in '+warTime(w.stackAt)+'. Check supplies and availability.':'Review verified faction assignments.';
}
function periodButtons(parent,values,current,change){
 const row=make('div',null,parent,'sx-tabs fs-period fs-workspace-period');row.setAttribute?.('role','group');row.setAttribute?.('aria-label','Reporting period or view');row.dataset.periodCount=String(values.length);
 for(const [v,label] of values){const b=button(label,row,()=>{if(v!==current&&row.isConnected)change(v)});b.setAttribute('aria-pressed',String(v===current))}
}
const caseStates=[['open','Open'],['monitoring','Monitoring'],['follow_up','Follow-up'],['resolved','Resolved']];
const caseKinds=[['general','General'],['recruit','Recruit / probation'],['training','Training'],['activity','Activity'],['war','War'],['development','Development']];
const caseLabel=(options,v)=>options.find(x=>x[0]===v)?.[1]||'Unknown';
const tctDate=n=>Number.isFinite(n)?new Date(n).toISOString().slice(0,10):'\u2014';
function caseSelect(parent,label,options,value){
 const l=make('label',label,parent);l.style.display='block';l.style.margin='8px 0';
 const el=make('select',null,l);el.style.width='100%';
 for(const [v,t] of options){const o=make('option',t,el);o.value=v}
 el.value=value;return el;
}
function renderCases(parent,data,auth,fresh){
 if(!Array.isArray(data?.members))throw Error('Invalid leadership case list');
 const members=data.members.filter(m=>validId(m.id)&&typeof m.name==='string');
 const today=Math.floor(Date.now()/86400000)*86400000;
 const due=c=>c&&c.state!=='resolved'&&Number.isFinite(c.due)&&c.due<=today;
 const heading=make('div',null,parent,'fs-visual-ring-grid');
 const openCount=members.filter(m=>m.case&&m.case.state!=='resolved').length,dueCount=members.filter(m=>due(m.case)).length;
 warVisualMeasure(heading,'Open cases',openCount,members.length,String(openCount),'#38bdf8',()=>{if(fresh()){caseFilter='open';drawList()}});
 warVisualMeasure(heading,'Due / overdue',dueCount,openCount,String(dueCount),'#fbbf24',()=>{if(fresh()){caseFilter='due';drawList()}});
 make('p','Shared leadership records. Notes are visible only to members with case-management access. Use factual game-related observations only.',parent,'sx-caption');
 const list=make('div',null,parent);
 let viewEpoch=0;
 function drawList(){
  viewEpoch++;casePlayer=null;list.replaceChildren();
  const search=make('input',null,list);search.type='search';search.placeholder='Find member or ID';search.value=caseQuery;search.style.width='100%';
  const filter=caseSelect(list,'Case queue',[['open','Open / monitoring / follow-up'],['due','Due / overdue'],['recruits','Recruits \u226430 days'],['resolved','Resolved'],['all','All current members']],caseFilter);
  const rows=make('div',null,list);
  function drawRows(){
   rows.replaceChildren();
   const q=caseQuery.trim().toLowerCase();
   const shown=members.filter(m=>(!q||m.name.toLowerCase().includes(q)||String(m.id).includes(q))&&(caseFilter==='all'||caseFilter==='open'&&m.case&&m.case.state!=='resolved'||caseFilter==='due'&&due(m.case)||caseFilter==='resolved'&&m.case?.state==='resolved'||caseFilter==='recruits'&&Number.isSafeInteger(m.days)&&m.days>=0&&m.days<=30));
   shown.sort((a,b)=>Number(!!due(b.case))-Number(!!due(a.case))||(b.case?.at||0)-(a.case?.at||0)||a.name.localeCompare(b.name));
   make('p',shown.length+' members \u00b7 use All current members to open a new case.',rows,'sx-caption');
   for(const m of shown){
    const card=make('div',null,rows,'sx-card');card.style.margin='6px 0';
    const b=button(m.name+' ['+m.id+']',card,()=>void showCase(m));b.style.width='100%';b.style.textAlign='left';
    make('p',m.case?caseLabel(caseStates,m.case.state)+' \u00b7 '+caseLabel(caseKinds,m.case.kind):'No recorded case',card,'sx-caption');
    if(Number.isFinite(m.case?.due))make('p','Follow-up '+tctDate(m.case.due)+(due(m.case)?' \u00b7 Due / overdue':''),card,due(m.case)?'sx-warn':'sx-caption');
   }
  }
  search.oninput=()=>{caseQuery=search.value;drawRows()};filter.onchange=()=>{caseFilter=filter.value;drawRows()};drawRows();
 }
 async function showCase(m){
  if(!fresh())return;
  casePlayer=m.id;const turn=++viewEpoch;
  const live=()=>fresh()&&viewEpoch===turn&&casePlayer===m.id;
  list.replaceChildren();button('\u2190 Case queue',list,drawList);make('h3',m.name+' ['+m.id+']',list);
  link('Open Torn profile','profiles.php?XID='+m.id,list);circleMemberButton(list,m.id,'case_management',live);
  const area=make('div',null,list);make('p','Loading verified case history\u2026',area,'sx-caption');
  try{
   const result=await v3('cases?player='+m.id,'GET',auth);
   if(!live())return;
   if(result?.player!==m.id||!Array.isArray(result.events))throw Error('Invalid case history');
   area.replaceChildren();
   const latest=result.events[0],revision=latest?.revision??0;
   m.case=latest||null;
   const editor=make('div',null,area,'sx-card');
   make('strong',latest?'Add case update':'Open leadership case',editor);
   const state=caseSelect(editor,'Status',caseStates,latest?.state||'open');
   const kind=caseSelect(editor,'Category',caseKinds,latest?.kind||'general');
   const dueLabel=make('label','Follow-up date (TCT, optional)',editor);dueLabel.style.display='block';
   const date=make('input',null,dueLabel);date.type='date';date.min=tctDate(today);date.max=tctDate(today+365*86400000);date.style.width='100%';
   if(Number.isFinite(latest?.due)&&latest.due>=today)date.value=tctDate(latest.due);
   const note=make('textarea',null,editor);note.maxLength=1000;note.placeholder='Evidence, development target, decision or follow-up\u2026';note.style.cssText='width:100%;min-height:95px;margin:8px 0;background:#10263e;color:#e8f6ff;border:1px solid #396e93;border-radius:8px;padding:8px;font:inherit';
   const feedback=make('p','Every update creates an attributed, dated revision.',editor,'sx-caption');feedback.setAttribute('role','status');
   const save=button('Save shared case entry',editor,async()=>{
    if(!live()||save.disabled)return;
    const text=note.value.trim(),follow=date.value?Date.parse(date.value+'T00:00:00Z'):null;
    if(!text||text.length>1000||follow!==null&&(!Number.isFinite(follow)||follow<today||follow>today+365*86400000)){feedback.textContent='Enter a note and a valid future follow-up date.';return}
    save.disabled=true;feedback.textContent='Saving\u2026';
    try{
     const response=await v3('cases','PUT',auth,{player:m.id,expectedRevision:revision,state:state.value,kind:kind.value,due:follow,note:text});
     if(!live())return;
     if(response?.saved!==true||response.revision!==revision+1)throw Error('Save not confirmed');
     note.value='';await showCase(m);
    }catch(e){
     if(!live())return;
     if(e.status===401||e.status===403){invalidateConnection();drawIdentity();return}
     feedback.textContent=e.status===409?'Another leader updated this case. Copy your draft, then refresh history before retrying.':'Save not verified. Check the current history before retrying.';
     button('Reload case history',editor,()=>void showCase(m));
    }
   },'sx-primary');save.style.width='100%';
   make('h3','Revision history',area);
   const history=make('div',null,area);
   const authors=new Map(members.map(p=>[p.id,p.name]));
   function appendEvents(events){
    for(const e of events){
     const card=make('div',null,history,'sx-card');card.style.margin='6px 0';
     make('strong','#'+e.revision+' \u00b7 '+caseLabel(caseStates,e.state)+' \u00b7 '+caseLabel(caseKinds,e.kind),card);
     make('p',stamp(e.at)+' \u00b7 '+(authors.get(e.actor)||'Player '+e.actor),card,'sx-caption');
     const p=make('p',String(e.note||''),card);p.style.whiteSpace='pre-wrap';p.style.overflowWrap='anywhere';
     if(Number.isFinite(e.due))make('p','Follow-up: '+tctDate(e.due),card,'sx-caption');
    }
   }
   appendEvents(result.events);
   if(!result.events.length)make('p','No case entries yet.',history,'sx-caption');
   let cursor=result.nextBefore;
   if(Number.isSafeInteger(cursor)){
    const more=button('Load older entries',area,async()=>{
     if(!live()||more.disabled)return;more.disabled=true;
     try{
      const old=await v3('cases?player='+m.id+'&before='+cursor,'GET',auth);
      if(!live())return;
      if(old?.player!==m.id||!Array.isArray(old.events))throw Error('Invalid history');
      appendEvents(old.events);cursor=old.nextBefore;more.hidden=!Number.isSafeInteger(cursor);more.disabled=false;
     }catch(e){if(!live())return;if(e.status===401||e.status===403){invalidateConnection();drawIdentity();return}more.textContent='Older entries unavailable \u00b7 retry';more.disabled=false}
    });
   }
  }catch(e){
   if(!live())return;
   if(e.status===401||e.status===403){invalidateConnection();drawIdentity();return}
   area.replaceChildren();make('p',e.message||'Case unavailable',area,'sx-warn');
  }
 }
 drawList();
}
let strategicDays=7;
function strategicWarMetrics(m){
 const count=n=>Number.isFinite(n)&&n>=0?n:null,wins=count(m.wins),conceded=count(m.conceded),outgoing=count(m.outgoing),incoming=count(m.incoming),knownEnergy=count(m.knownEnergy),unknownEnergy=count(m.unknownEnergy);
 return {wins,conceded,outgoing,incoming,knownEnergy,unknownEnergy,net:wins!==null&&conceded!==null?wins-conceded:null,winShare:wins!==null&&outgoing>0&&wins<=outgoing?wins/outgoing:null};
}
function strategicWarMatches(m,filter){return filter==='all'||(filter==='outgoing'?m.outgoing>0:filter==='conceded'?m.conceded>0:filter==='energy-gap'?m.unknownEnergy>0||m.knownEnergy===null:filter==='net-negative'?m.net!==null&&m.net<0:false);}
function strategicWarCompare(a,b,key,reverse=false){
 const name=()=>String(a.name||a.player||a.opponent).localeCompare(String(b.name||b.player||b.opponent))||(a.player||a.opponent)-(b.player||b.opponent);
 if(key==='name')return (reverse?-1:1)*name();const x=strategicWarMetrics(a)[key],y=strategicWarMetrics(b)[key],ax=Number.isFinite(x),by=Number.isFinite(y);return ax!==by?(ax?-1:1):ax&&x!==y?(reverse?x-y:y-x):name();
}
function warColumnPreset(key){
 const groups={overview:['name','wins','conceded','net','winShare'],encounters:['name','outgoing','incoming','wins','conceded'],energy:['name','knownEnergy','unknownEnergy','outgoing'],all:['name','wins','conceded','outgoing','incoming','net','winShare','knownEnergy','unknownEnergy']};
 return groups[key]||groups.overview;
}
function warSortHeader(th,label,key,active,reverse,action){
 th.scope='col';const asc=key==='name'?!reverse:reverse;
 th.setAttribute('aria-sort',key===active?(asc?'ascending':'descending'):'none');
 return button(label+(key===active?(asc?' \u2191':' \u2193'):''),th,action);
}
function renderStrategicWar(host,auth,fresh){
 const panel=make('div',null,host,'sx-card fs-strategy-report');make('h3','Ranked war performance',panel);
 const tabs=make('div',null,panel,'sx-tabs fs-operation-tabs'),body=make('div',null,panel);tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Ranked archive period');
 let epoch=0;const buttons=[7,30,90].map(days=>[days,button(days+'d',tabs,()=>{if(fresh()&&strategicDays!==days){strategicDays=days;void load()}})]);
 const share=n=>Number.isFinite(n)?(100*n).toFixed(1)+'%':'--';
 async function load(){
  const turn=++epoch,days=strategicDays,live=()=>fresh()&&turn===epoch&&panel.isConnected;
  for(const [d,b] of buttons)b.setAttribute('aria-pressed',String(d===days));
  body.replaceChildren();loadingState(body,'Reading ranked combat history');
  try{
   const payload=await v3('war-intel?section=strategy&days='+days+'&strategic=1&withAccess=1','GET',auth);
   if(!live())return;
   const access=payload?.accessVersion===1?payload.access:await v3('me','GET',auth);
   if(!live())return;
   if(accessSignature(access)!==accessSignature(verified)){invalidateConnection();drawIdentity();return}
   const data=(payload?.accessVersion===1?payload.data:payload)?.strategy;
   if(data?.version!==1)throw Error('Strategic report unavailable');
   body.replaceChildren();draw(data,live);
  }catch(e){if(!live())return;if(e.status===401||e.status===403){invalidateConnection();drawIdentity();return}body.replaceChildren();make('p','Ranked report unavailable; check Worker update or retry.',body,'sx-caption');button('Retry',body,()=>void load())}
 }
 function draw(data,live){
  const t=data.totals||{},players=Array.isArray(data.players)?data.players:[],totals=strategicWarMetrics(t),grid=make('div',null,body,'fs-member-grid'),difference=totals.net;
  const m=(label,value,color,note)=>memberTile(grid,label,value,value==='--'||value==='\u2014'?'#a6b9cb':color,note);
  m('Ranked wins',fmt(t.wins),'#4ade80','Observed outgoing wins');
  m('Wins conceded',fmt(t.conceded),'#f87171','Observed enemy wins');
  m('Net win count',Number.isFinite(difference)?(difference>0?'+':'')+fmt(difference):'--',difference===null?'#a6b9cb':difference>=0?'#4ade80':'#f87171','Not respect or war score');
  m('Outgoing / incoming',fmt(t.outgoing)+' / '+fmt(t.incoming),'#38bdf8','Ranked encounters');
  m('Observed win share',share(totals.winShare),'#38bdf8',fmt(totals.wins)+' / '+fmt(totals.outgoing)+' outgoing encounters');
  m('Known attack energy',fmt(totals.knownEnergy),'#a78bfa',fmt(totals.unknownEnergy)+' outcomes without energy estimate');
  if(Number.isFinite(totals.winShare)){const win=make('div',null,body,'sx-card fs-war-share'),head=make('div',null,win,'sx-row');make('strong','Outgoing win share',head);make('strong',share(totals.winShare),head,'sx-good');const track=make('div',null,win,'fs-war-share-track'),fill=make('span',null,track);fill.style.width=(100*totals.winShare)+'%';make('p',fmt(totals.wins)+' wins / '+fmt(totals.outgoing)+' recorded outgoing encounters',win,'sx-caption');}
  make('p','Energy covers archived ranked encounters only, not total energy spent during war. Non-ranked attacks, friendly attacks, travel and missing records are not included.',body,'sx-caption');
  make('p','Archive window: '+tctDate(data.start*1000)+' to '+tctDate(data.asOf*1000)+' TCT. '+fmt(t.encounters)+' matching records. '+data.method,body,'sx-caption');
  if(!t.encounters){make('p','No qualifying ranked encounters captured in this period.',body,'sx-caption');return}
  const activity=make('details',null,body,'sx-card fs-member-detail');make('summary','Daily and hourly patterns',activity);
  activity.ontoggle=()=>{
   if(!activity.open||!live()||activity.childElementCount>1)return;
   const daily=new Map((data.daily||[]).map(d=>[d.day,d])),values=[];
   for(let day=data.start;day<=data.asOf&&values.length<data.days;day+=86400)values.push({day,...daily.get(day)});
   const peak=Math.max(1,...values.flatMap(d=>[d.wins||0,d.conceded||0]));
   make('h4','Daily ranked outcomes',activity);
   chartScale(activity,fmt(peak),'Daily chart maximum');const chart=make('div',null,activity,'fs-strategy-chart');chart.setAttribute('role','img');chart.setAttribute('aria-label','Daily observed wins and conceded outcomes; see daily values below.');
   for(const d of values){
    const group=make('div',null,chart);group.title=tctDate(d.day*1000)+' / Wins '+fmt(d.wins)+' / Conceded '+fmt(d.conceded);
    for(const [value,color] of [[d.wins,'#4ade80'],[d.conceded,'#f87171']]){const bar=make('span',null,group);evidenceBar(bar,value,peak,color)}
   }
   chartDates(activity,tctDate(data.start*1000),tctDate(data.asOf*1000));chartKey(activity,[['Wins','#4ade80'],['Conceded','#f87171'],['No archive evidence','#526176']]);make('p','No archive evidence is not a confirmed zero.',activity,'sx-caption');
   const dailyDetails=make('details',null,activity,'fs-member-detail');make('summary','Daily outcome values / '+values.length+' days',dailyDetails);for(const d of values){const row=make('div',null,dailyDetails,'sx-row');make('span',tctDate(d.day*1000),row);const counts=make('div',null,row,'fs-chart-counts');make('strong',fmt(d.wins),counts,'sx-good');make('span',' / ',counts,'sx-caption');make('strong',fmt(d.conceded),counts,'sx-warn');}
   make('h4','Hour of day (TCT)',activity);
   const hours=new Map((data.hourly||[]).map(h=>[h.hour,h])),max=Math.max(1,...(data.hourly||[]).map(h=>h.encounters||0)),heat=make('div',null,activity,'fs-strategy-hours');
   for(let h=0;h<24;h++){const value=hours.get(h)?.encounters,cell=make('div',null,heat),hour=String(h).padStart(2,'0');cell.dataset.evidence=Number.isFinite(value)?value===0?'zero':'known':'missing';cell.style.background=Number.isFinite(value)?'rgba(56,189,248,'+(0.06+0.42*value/max)+')':'#26374e';make('span',hour+':00',cell,'fs-heat-hour');make('strong',fmt(value),cell,'fs-heat-count');cell.title=hour+':00 / '+fmt(value)+' archived encounters'}
   chartKey(activity,[['Lower volume','#15364e'],['Higher volume','#276686'],['No archive evidence','#526176']]);make('p','Counts are observed archived encounters by hour, not player availability or a prediction.',activity,'sx-caption');
  };
  const history=make('details',null,body,'sx-card fs-member-detail');make('summary','Opposition history / '+(data.opponents||[]).length+' factions',history);
  history.ontoggle=()=>{
   if(!history.open||!live()||history.childElementCount>1)return;
   const area=make('div',null,history);let key='wins',reverse=false;
   function drawOpponents(){
    if(!live())return;area.replaceChildren();
    const wrap=mobileTableWrap(area,'Ranked opposition history'),table=make('table',null,wrap,'fs-roster-table fs-wide-table fs-roster-compare'),head=make('tr',null,make('thead',null,table));
    for(const [k,label] of [['name','Faction'],['wins','Wins'],['conceded','Conceded'],['net','Net wins'],['winShare','Win share']]){const th=make('th',null,head);warSortHeader(th,label,k,key,reverse,()=>{if(live()){reverse=key===k?!reverse:false;key=k;drawOpponents()}});}
    const tbody=make('tbody',null,table);
    for(const o of (data.opponents||[]).slice().sort((a,b)=>strategicWarCompare(a,b,key,reverse))){const tr=make('tr',null,tbody),name=make('td',null,tr),v=strategicWarMetrics(o);link('Faction #'+o.opponent,'/factions.php?step=profile&ID='+o.opponent,name);make('div',tctDate(o.earliest*1000)+' to '+tctDate(o.latest*1000),name,'sx-caption');for(const [value,tone] of [[fmt(v.wins),'good'],[fmt(v.conceded),'warn'],[fmt(v.net),v.net===null?'unknown':v.net<0?'warn':'normal'],[share(v.winShare),v.winShare===null?'unknown':'normal']]){const td=make('td',value,tr);td.dataset.tone=tone;}}
    if(!data.opponents?.length)make('p','No captured opposition history.',area,'sx-caption');
    make('p','Grouped by opposing faction; multiple wars against the same faction may be combined. Net wins do not measure war score.',area,'sx-caption');
   }drawOpponents();
  };
  const contribution=make('div',null,body,'sx-card');make('h4','Member ranked contribution',contribution);
  const search=make('input',null,contribution);search.type='search';search.placeholder='Member name or ID';search.autocomplete='off';search.setAttribute('aria-label','Find ranked war contributor');search.style.width='100%';
  const columns=[['name','Member'],['wins','Wins'],['conceded','Conceded'],['outgoing','Outgoing'],['incoming','Incoming'],['net','Net wins'],['winShare','Win share'],['knownEnergy','Known E'],['unknownEnergy','Unknown E outcomes']];
  const filterGrid=make('div',null,contribution,'fs-operation-filters');const sort=caseSelect(filterGrid,'Sort by',columns,'wins');
  const filter=caseSelect(filterGrid,'Show',[['all','All archived contributors'],['outgoing','Outgoing encounters'],['conceded','Wins conceded'],['net-negative','Negative net wins'],['energy-gap','Incomplete energy evidence']],'all');
  let reverse=false,view='overview';const controls=make('div',null,contribution,'sx-tabs');
  const presets=make('div',null,contribution,'sx-tabs fs-war-presets'),presetButtons=[];presets.setAttribute('role','group');presets.setAttribute('aria-label','Ranked contribution columns');for(const [key,label] of [['overview','Results'],['encounters','Encounters'],['energy','Energy'],['all','All columns']])presetButtons.push([key,button(label,presets,()=>{if(live()&&view!==key){view=key;drawMembers()}})]);
  const direction=button('Reverse sort',controls,()=>{if(live()){reverse=!reverse;drawMembers()}});
  const reset=button('Clear filters',controls,()=>{if(live()){search.value='';sort.value='wins';filter.value='all';reverse=false;drawMembers()}});
  const count=make('p','',contribution,'sx-caption');count.setAttribute('role','status');
  const rows=make('div',null,contribution);
  function drawMembers(){
   if(!live())return;rows.replaceChildren();const q=search.value.trim().toLowerCase(),list=players.filter(m=>(String(m.name).toLowerCase().includes(q)||String(m.player).includes(q))&&strategicWarMatches(strategicWarMetrics(m),filter.value)).sort((a,b)=>strategicWarCompare(a,b,sort.value,reverse));
   for(const [key,b] of presetButtons)b.setAttribute('aria-pressed',String(view===key));
   count.textContent=list.length+' / '+players.length+' archived contributors';direction.setAttribute('aria-pressed',String(reverse));direction.textContent=reverse?'Reversed sort':'Default sort';reset.disabled=!q&&sort.value==='wins'&&filter.value==='all'&&!reverse;
   if(!list.length){emptyState(rows,'No matching archived contributors','Change the search, filters or archive period.');return;}
   const wrap=mobileTableWrap(rows,'Ranked war member contribution table');
   const table=make('table',null,wrap,'fs-roster-table fs-wide-table fs-roster-compare');table.style.width='100%';const head=make('tr',null,make('thead',null,table));
   const visible=warColumnPreset(view);for(const key of visible){const label=columns.find(([k])=>k===key)[1],th=make('th',null,head);warSortHeader(th,label,key,sort.value,reverse,()=>{if(!live())return;reverse=sort.value===key?!reverse:false;sort.value=key;drawMembers()});}
   const tbody=make('tbody',null,table),frag=document.createDocumentFragment();
   for(const m of list){const tr=make('tr',null,frag),name=make('td',null,tr),v=strategicWarMetrics(m);link(m.name||'#'+m.player,'/profiles.php?XID='+m.player,name);circleMemberButton(name,m.player,'reports',live,'Intel');
    const metricKeys={wins:'rankedWins',outgoing:'rankedHits',knownEnergy:'rankedEnergy'};for(const column of visible.slice(1)){const value=v[column],key=metricKeys[column]||column;const cell=make('td',key==='winShare'?share(value):key==='net'&&value>0?'+'+fmt(value):fmt(value),tr);cell.dataset.metric=key;if(!Number.isFinite(value))cell.dataset.unknown='true';else if(key==='unknownEnergy'&&value>0||key==='net'&&value<0)cell.dataset.tone='warn';else if(key==='net'&&value>0)cell.dataset.tone='good';}
   }
   tbody.append(frag);make('p','Includes former members with archived ranked encounters. A negative net win count is not proof of poor performance; opponent strength, defensive exposure and assignment differ. Unknown values sort last.',rows,'sx-caption');
  }
  search.oninput=drawMembers;sort.onchange=()=>{reverse=false;drawMembers()};filter.onchange=drawMembers;drawMembers();
 }
 void load();
}
function renderCompletedWarArchive(parent,auth,fresh){
 const box=make('details',null,parent,'sx-card fs-war-archive');make('summary','Completed wars / post-war review',box);
 const header=make('div',null,box,'sx-row'),select=make('select',null,header);select.setAttribute('aria-label','Completed ranked war');select.style.maxWidth='100%';
 const refresh=button('Refresh',header,()=>void loadList());
 const meta=make('p','Open to load archived wars.',box,'sx-caption'),content=make('div',null,box);
 const id=verified.id,live=()=>fresh()&&box.isConnected&&box.open&&session?.token===auth&&verified?.id===id&&canViewWarReadiness(verified);
 let serial=0,loaded=false,limit=20,selectedWar=null,report=null;
 const time=n=>Number.isFinite(n)?new Date(n*1000).toISOString().slice(0,16).replace('T',' ')+' TCT':'Unknown';
 const n=v=>Number.isFinite(v)?new Intl.NumberFormat('en-GB',{maximumFractionDigits:2}).format(v):'Unknown';
 function tile(host,label,value){return fsMetricCard(host,label,String(value),{labelTag:'small'}).card;}
 function draw(){
  content.replaceChildren();if(!report)return;
  const a=report,r=a.report,official=a.finalScore;
  const title=make('div',null,content,'sx-card');make('h3',a.opponentName||'Faction #'+a.opponent,title);
  make('p','Ranked war #'+a.warId+' | Started '+time(a.start)+' | '+(a.end?'Ended '+time(a.end):'Exact finish unknown; last verified active '+time(a.cutoff)),title,'sx-caption');
  make('p','End evidence: '+a.endEvidence+' | Observed closed '+time(a.closedAt),title,'sx-caption');
  const final=official||a.lastScore;
  fsVisualBars(title,official?'Final official score':'Last observed score (not final)',[['Our faction',final?.ours,'#38bdf8'],['Opposition',final?.theirs,'#f87171']],n);
  if(!official)make('p','Result not verified; the last observed score is not a final result.',title,'sx-caption');
  if(!r){make('p','Report generation pending collector evidence. Refresh after a successful collection.',content,'sx-caption');return;}
  const c=r.contribution,s=c.summary;
  const summary=make('div',null,content,'sx-grid');
  tile(summary,'Archived encounters',n(c.coverage?.count));
  fsVisualBars(content,'Captured attack energy',[['Ranked war',s.warEnergy,'#38bdf8'],['Outside faction',s.outsideEnergy,'#a78bfa'],['Same faction',s.friendlyEnergy,'#fbbf24'],['Unclassified',s.unclassifiedEnergy,'#94a3b8']],v=>n(v)+' E');
  fsVisualBars(content,'Traced combat respect',[['Earned',c.trace?.earned,'#4ade80'],['Conceded',c.trace?.conceded,'#f87171']],n);
  make('small','Traced respect is distinct from the official faction score.',content,'sx-caption');
  make('p','Captured interval: '+time(c.coverage?.earliest)+' to '+time(c.coverage?.latest)+' | Generated '+time(r.generatedAt),content,'sx-caption');
  const lessons=make('div',null,content,'sx-card');make('h4','Review findings / next-war actions',lessons);
  const findings=make('ul',null,lessons,'fs-decision-list fs-decision-warnings');for(const p of r.lessons)make('li',p,findings);
  if(!r.lessons.length)make('p','No specific evidence gap flagged by the current rules. Review individual results.',lessons,'sx-caption');
  const sk=make('details',null,content,'sx-card');make('summary','Black Skull contribution and retained assignments',sk);
  const sg=make('div',null,sk,'sx-grid');
  for(const [l,v] of [['Observed Skull members',r.specialist.members],['Captured ranked wins',r.specialist.rankedWins],['Ranked energy',r.specialist.rankedEnergy],['Traced respect',r.specialist.tracedRespect],['Retained assigned targets',r.specialist.assignedTargets],['Retained locks',r.specialist.lockedTargets],['Assignment edits',r.specialist.assignmentChanges]])tile(sg,l,n(v));
  make('p','Retained assignments are not proof of successful suppression.',sk,'sx-caption');
  const opening=make('details',null,content,'sx-card');make('summary','Opening attendance',opening);
  if(r.opening){const g=make('div',null,opening,'sx-grid');for(const [l,v] of [['Observed roster',r.opening.roster],['Reported before start',r.opening.reported],['Declared at start',r.opening.declaredStart],['Declared opening Skulls',r.opening.declaredSkulls]])tile(g,l,n(v));make('p','Snapshot '+time(r.opening.at)+(r.opening.late?' | Late / potentially incomplete':'')+' | Declarations, not verified attendance.',opening,'sx-caption');}
  else make('p','No retained opening roll-call snapshot.',opening,'sx-caption');
  const orders=make('details',null,content,'sx-card');make('summary','Issued leadership orders',orders);
  if(r.orders){for(const o of r.orders){const row=make('div',null,orders,'sx-row');make('strong',o.orderType+' | '+o.scope,row);make('span',o.count+' issued | '+o.cancelled+' cancelled',row,'sx-caption');}if(!r.orders.length)make('p','No issued orders recorded.',orders,'sx-caption');}
  else make('p','Order history unavailable.',orders,'sx-caption');
  const members=make('section',null,content,'sx-card fs-archive-members');make('h3','Historical member performance ('+c.rows.length+')',members);
  const search=make('input',null,members);search.type='search';search.placeholder='Search member';search.style.width='100%';
  const sort=make('select',null,members);sort.setAttribute('aria-label','Sort historical members');
  for(const [v,l] of [['earned','Traced respect earned'],['conceded','Traced respect conceded'],['energy','Ranked energy'],['efficiency','Respect per 100 E'],['losses','Losses'],['name','Name']]){const o=make('option',l,sort);o.value=v;}
  const list=make('div',null,members),rank={earned:p=>p.war.respect,conceded:p=>p.conceded.respect,energy:p=>p.war.energy,efficiency:p=>p.war.efficiency,losses:p=>p.war.losses};
  function drawMembers(){
   list.replaceChildren();const q=search.value.trim().toLowerCase(),k=sort.value;
   const rows=c.rows.filter(p=>!q||p.name.toLowerCase().includes(q)||String(p.id).includes(q)).sort((a,b)=>{if(k==='name')return a.name.localeCompare(b.name);const x=rank[k](a),y=rank[k](b);return Number(Number.isFinite(y))-Number(Number.isFinite(x))||(Number.isFinite(x)&&Number.isFinite(y)?y-x:0)||a.name.localeCompare(b.name);});
   if(rank[k]){const top=rows.filter(p=>Number.isFinite(rank[k](p))&&rank[k](p)>=0).slice(0,5);if(top.length)fsVisualBars(list,'Top '+top.length+' / '+sort.options[sort.selectedIndex].textContent,top.map(p=>[p.name,rank[k](p),k==='conceded'||k==='losses'?'#f87171':'#38bdf8']),n);}
   for(const p of rows.slice(0,limit)){const t=make('details',null,list,'sx-card fs-player-card fs-archive-member');const primary=k==='name'?'earned':k;const labels={earned:'Respect earned',conceded:'Respect conceded',energy:'Ranked energy',efficiency:'Respect / 100 E',losses:'Losses'};
    const head=fsPlayerSummary(t,p.name+(p.skull?' [Skull]':''),labels[primary],n(rank[primary](p)),n(p.war.wins)+' W / '+n(p.war.losses)+' L','neutral');const stats=make('div',null,head,'fs-player-secondary fs-scan-metrics');
    for(const [label,value] of [['Earned',p.war.respect],['Conceded',p.conceded.respect],['Ranked E',p.war.energy]]){const cell=make('div',null,stats);make('small',label,cell,'sx-caption');make('strong',n(value),cell);}
    const details=make('div',null,t,'sx-grid');for(const [label,value] of [['Wins',p.war.wins],['Losses',p.war.losses],['Stalemates',p.war.stalemates],['Average FF',p.war.ff],['Respect / 100 E',p.war.efficiency]])tile(details,label,n(value));link('Torn profile','profiles.php?XID='+p.id,t);
   }
   if(rows.length>limit)button('Show more ('+(rows.length-limit)+')',list,()=>{limit+=20;drawMembers();});
   if(!rows.length)make('p','No matching observed members.',list,'sx-caption');
  }
  search.oninput=sort.onchange=()=>{limit=20;drawMembers();};drawMembers();
  make('p',r.method,content,'sx-caption');
 }
 async function loadReport(war){
  if(!live()||!war)return;const token=++serial;selectedWar=war;report=null;content.replaceChildren();meta.textContent='Loading completed war...';
  try{const res=await v3('war-archive?war='+war,'GET',auth);if(!live()||token!==serial)return;if(res?.archive?.warId!==war)throw Error('Archive unavailable');report=res.archive;limit=20;draw();meta.textContent='Historical review | '+(report.reportAt?'Updated '+time(report.reportAt):'Pending report');}
  catch(e){if(live()&&token===serial){content.replaceChildren();meta.textContent=e.status===403?'War archive permission required.':'Unable to load completed war.';}}
 }
 async function loadList(){
  if(!live())return;const token=++serial;refresh.disabled=true;meta.textContent='Loading completed wars...';
  try{const res=await v3('war-archive','GET',auth);if(!live()||token!==serial)return;if(!Array.isArray(res.archive))throw Error('Archive unavailable');select.replaceChildren();for(const a of res.archive){const o=make('option',(a.opponentName||'Faction #'+a.opponent)+' | '+time(a.start).slice(0,10),select);o.value=String(a.warId);}
   loaded=true;const war=res.archive.some(a=>a.warId===selectedWar)?selectedWar:res.archive[0]?.warId;if(war){select.value=String(war);void loadReport(war);}else{content.replaceChildren();meta.textContent='No completed wars recorded since archive collection began.';}
  }catch(e){if(live()&&token===serial)meta.textContent=e.status===404?'Updated worker required.':'Unable to load archive.';}
  finally{if(box.isConnected)refresh.disabled=false;}
 }
 select.onchange=()=>void loadReport(Number(select.value));box.ontoggle=()=>{if(box.open){if(!loaded)void loadList();else if(selectedWar)void loadReport(selectedWar);}else{serial++;report=null;content.replaceChildren();}};
}
function renderWarIntel(output,data,auth,fresh){
 const clock=n=>Number.isFinite(n)?new Date(n*1000).toISOString().slice(11,16)+' TCT':'Unknown';
 const time=n=>Number.isFinite(n)?new Date(n*1000).toISOString().slice(0,16).replace('T',' ')+' TCT':'Unknown';
 const windowText=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)?clock(a)+' \u2013 '+clock(b):'Not observed';
 if(data.unavailable?.length)make('p','Temporarily unavailable: '+data.unavailable.join(', '),output,'sx-warn');
 const brief=data.briefing?.briefing,split=data.section==='summary',player=intelPlayer,strategic=innerCircleMember(verified);
 const lazy=(label,part,key,draw,auto=false)=>{
  const panel=make('details',null,output,'sx-card fs-member-detail');
  make('summary',label,panel);const body=make('div',null,panel);
  let loaded=false,loading=false;
  async function load(){
   if(!panel.open||loaded||loading||!fresh()||!panel.isConnected)return;
   loading=true;body.replaceChildren();loadingState(body,'Loading '+label.toLowerCase());
   try{
    let result=data;
    if(split){
     const route='war-intel?section='+part+'&withAccess=1'+(strategic?'&strategic=1':'')+(player?'&player='+encodeURIComponent(player):'');
     const payload=await v3(route,'GET',auth);
     if(!fresh()||!panel.isConnected)return;
     const access=payload?.accessVersion===1?payload.access:await v3('me','GET',auth);
     if(!fresh()||!panel.isConnected)return;
     if(access?.id!==identity?.id||!Array.isArray(access.permissions)||!Array.isArray(access.groups)||innerCircleMember(access)!==innerCircleMember(verified)||JSON.stringify([...access.permissions].sort())!==JSON.stringify([...verified.permissions].sort())){
      invalidateConnection();drawIdentity();return;
     }
     result=payload?.accessVersion===1?payload.data:payload;
    }
    if(!fresh()||!panel.isConnected)return;
    body.replaceChildren();
    if(!result?.[key]){
     make('p',result?.unavailable?.length?'Section temporarily unavailable.':'No recorded evidence for this section.',body,'sx-caption');
     if(result?.unavailable?.length&&split)button('Retry',body,()=>void load());
     else loaded=true;
    }else{draw(body,result[key]);loaded=true}
   }catch(e){
    if(!fresh()||!panel.isConnected)return;
    if(e.status===401||e.status===403){invalidateConnection();drawIdentity();return}
    body.replaceChildren();make('p','Section unavailable.',body,'sx-warn');button('Retry',body,()=>void load());
   }finally{loading=false}
  }
  panel.ontoggle=()=>void load();
  if(auto){panel.open=true;void load()}
 };
 if(strategic){
  const phase=make('div',null,output,'sx-card fs-circle-phase'),main=make('div',null,phase);phase.style.setProperty('--fs-tile-accent',phaseColor(data.phase?.phase));make('p','CURRENT FACTION PHASE',main,'sx-caption');const state=make('strong',phaseName(data.phase?.phase),main,'sx-number');state.style.color=phaseColor(data.phase?.phase);make('div',data.phase?.warId?'Ranked war #'+data.phase.warId:'No verified active ranked war',phase,'sx-caption');
  if(canViewWarReadiness(verified))renderCompletedWarArchive(output,auth,fresh);
  renderStrategicWar(output,auth,fresh);
 }
 make('h3','Leadership briefing',output);
 const week=data.briefing?.week;
 if(brief){
  markBriefingSeen(brief);
  make('p','Daily: '+time(brief.day).slice(0,10)+' TCT \u00b7 refreshed '+time(brief.asOf),output,'sx-caption');
 }else make('p','Daily: awaiting scheduled briefing.',output,'sx-caption');
 if(week)make('p','Weekly: '+time(week.start).slice(0,10)+' to '+time(week.end).slice(0,10)+' TCT \u00b7 '+fmt(week.days)+' / 7 days recorded',output,'sx-caption');
 else make('p','Weekly: awaiting recorded briefing history.',output,'sx-caption');
 if(brief||week)renderBriefingComparison(output,brief,week);
 if(brief){
  make('p','Members with observed gym energy: '+fmt(brief.trained)+' / '+fmt(brief.players),output,'sx-caption');
  make('p','Attack log: '+(brief.attacksComplete?'Complete':'Partial')+' \u00b7 Armoury log: '+(brief.armoryComplete?'Complete':'Partial')+' \u00b7 Roster samples: '+fmt(brief.rosterSamples),output,'sx-caption');
 }
 make('p','Observed totals only. Missing readings are not zero. Weekly totals cover the previous completed TCT week.',output,'sx-caption');
 if((allowedFeature('stats_all')&&allowedFeature('review'))||data.development)lazy('Daily development review','development','development',(body,report)=>renderDevelopment(body,report));
 if(!strategic&&(allowedFeature('orders')||data.assignmentHistory))lazy('Assignment history - last 90 days','assignments','assignmentHistory',(card,a)=>{
  const grid=make('div',null,card,'sx-grid');
  for(const [label,value] of [['Manual assignments',a.assigned],['Reassigned',a.reassigned],['Primary restored',a.returned],['Verified claims',a.verified],['Claims',a.claims],['Released claims',a.released]])featureCard(grid,label,fmt(value));
  for(const [reason,count] of Object.entries(a.reasons||{})){const row=make('div',null,card,'sx-row');make('span',reason,row);make('strong',fmt(count),row)}
  make('p',fmt(a.sampled)+' recorded audit events'+(a.truncated?' \u00b7 capped at latest 500':'')+'. These are coordination counts, not win rates.',card,'sx-caption');
  for(const w of (a.wars||[]).slice(0,10)){const row=make('div',null,card,'sx-row');make('span','War '+w.war,row);make('span',fmt(w.reassigned)+' switches \u00b7 '+fmt(w.verified)+' verified claims',row,'sx-caption')}
 });
 if(!strategic&&data.command){
  make('h3','Black Skull assignment coverage',output);
  const plan=data.command,now=Date.now(),names=new Map((data.travel?.groups||[]).flatMap(g=>(g.active||[]).map(p=>[p.id,p.name])));
  make('p','War '+plan.warId+' \u00b7 revision '+plan.revision+' \u00b7 plan updated '+stamp(plan.updated),output,'sx-caption');
  const assignments=Array.isArray(plan.assignments)?plan.assignments:[];
  for(const a of assignments.sort((a,b)=>(b.priority||0)-(a.priority||0))){
   const c=make('div',null,output,'sx-card');c.style.marginBottom='6px';
   link(names.get(a.target)||'Target #'+a.target,'/profiles.php?XID='+a.target,c);
   make('p','Primary #'+a.primary+' \u00b7 Backups '+(a.backups?.length?a.backups.map(x=>'#'+x).join(' \u2192 '):'None')+(a.locked?' \u00b7 Locked':''),c,'sx-caption');
   make('p',Number.isFinite(a.stateObserved)&&now-a.stateObserved>=0&&now-a.stateObserved<=300000?'Recorded state: '+a.state:'Current availability not verified',c,'sx-caption');
   if(a.activeClaim&&a.activeClaim.expires>now)make('p','Claimed by #'+a.activeClaim.hitter+' until '+stamp(a.activeClaim.expires),c,'sx-good');
  }
  if(!assignments.length)make('p','No shared assignments recorded.',output,'sx-caption');
 }
 lazy('Travel monitoring','travel','travel',(travelPanel,travel)=>{
 make('p','Five-minute roster observations \u00b7 last two hours. These are observed transition windows, not predicted arrival times.',travelPanel,'sx-caption');
 if(!travel.groups?.length)make('p','No recent roster observations.',travelPanel,'sx-caption');
 const travelGroups=Array.isArray(travel.groups)?travel.groups:[];
 const travelGrid=make('div',null,travelPanel,'sx-grid');
 for(const [side,label] of [['ours','Our travellers'],['opponent','Enemy travellers']]){
  const groups=travelGroups.filter(g=>g.side===side),recent=groups.filter(g=>g.fresh);
  const card=featureCard(travelGrid,label,recent.length?fmt(recent.reduce((n,g)=>n+(g.active?.length||0),0)):'Unknown');
  make('p',!recent.length?'No fresh roster':recent.length<groups.length?'Some rosters stale':'Fresh observations',card,'sx-caption');
 }
 const travelControls=make('div',null,travelPanel,'fs-operation-filters');
 const sideSelect=caseSelect(travelControls,'Faction',[['all','All'],['ours','Ours'],['opponent','Opposition']],'all');
 const viewSelect=caseSelect(travelControls,'Show',[['all','All activity'],['active','Airborne only'],['landing','Recent landings']],'all');
 const travelRows=make('div',null,travelPanel);
 function drawTravel(){
 travelRows.replaceChildren();
 for(const g of travelGroups.filter(g=>sideSelect.value==='all'||g.side===sideSelect.value)){
  const section=make('details',null,travelRows,'sx-card fs-member-detail fs-travel-group');section.open=true;section.dataset.fresh=String(!!g.fresh);section.style.marginBottom='6px';
  make('summary',(g.side==='ours'?'Our faction':'Opposition '+g.faction)+' \u00b7 '+(g.fresh?g.active.length+' travelling':'Stale roster'),section);
  make('p','Last observed: '+time(g.sampleAt),section,'sx-caption');
  for(const p of viewSelect.value==='landing'?[]:(g.active||[]).slice().sort((a,b)=>(a.departureTo??Infinity)-(b.departureTo??Infinity))){const row=make('div',null,section,'sx-row fs-travel-row'),col=make('div',null,row);link(p.name,'/profiles.php?XID='+p.id,col);make('p',p.description,col,'sx-caption');const timing=make('div',null,row,'fs-travel-time');make('span','Departure observed',timing,'sx-caption');make('strong',windowText(p.departureFrom,p.departureTo),timing)}
  for(const t of (viewSelect.value==='active'?[]:(g.transitions||[]).filter(t=>viewSelect.value!=='landing'||t.kind==='landing').slice(0,25))){const row=make('div',null,section,'sx-row'),col=make('div',null,row);link(t.name,'/profiles.php?XID='+t.id,col);make('p',t.kind+' \u00b7 '+windowText(t.from,t.to),col,t.kind==='landing'?'sx-good':'sx-caption')}
 }
 if(!travelRows.childElementCount)make('p','No matching recent roster observations.',travelRows,'sx-caption');
 }
 sideSelect.onchange=drawTravel;viewSelect.onchange=drawTravel;drawTravel();
 });
 lazy('Shared combat archive','combat','combat',(archivePanel,combat)=>{
 const coverage=combat.coverage||{};featureCard(archivePanel,'Archived encounters',fmt(coverage.count));
 make('p','Archive coverage: '+time(coverage.earliest)+' to '+time(coverage.latest)+'. Identified faction attacks collected since deployment; unknown attackers and incomplete logs are excluded.',archivePanel,'sx-caption');
 const hits=Array.isArray(combat.encounters)?combat.encounters:[];
 if(!hits.length)make('p','No matching archived encounters yet.',archivePanel,'sx-caption');
 if(combat.more)make('p','Showing latest 100 matching encounters. Search by player ID to narrow results.',archivePanel,'sx-caption');
 const filters=make('div',null,archivePanel,'sx-tabs');
 const ranked=caseSelect(filters,'War status',[['all','All encounters'],['ranked','Ranked war'],['other','Non-ranked'],['unknown','Unknown']],'all');
 const outcomes=Array.from(new Set(hits.map(a=>String(a.result||'Unknown')))).sort();
 const outcome=caseSelect(filters,'Outcome',[['all','All outcomes'],...outcomes.map(x=>['result:'+x,x])],'all');
 const combatCount=make('p','',archivePanel,'sx-caption'),combatCharts=make('div',null,archivePanel),combatRows=make('div',null,archivePanel,'fs-scan-list');combatCount.setAttribute('role','status');let limit=25;
 function drawCombat(){
 if(!fresh())return;
 combatRows.replaceChildren();combatCharts.replaceChildren();
 const filtered=hits.filter(a=>(ranked.value==='all'||ranked.value==='ranked'&&a.ranked===true||ranked.value==='other'&&a.ranked===false||ranked.value==='unknown'&&typeof a.ranked!=='boolean')&&(outcome.value==='all'||outcome.value==='result:'+String(a.result||'Unknown')));
 combatCount.textContent='Showing '+Math.min(limit,filtered.length)+' of '+filtered.length+' matching / '+hits.length+' returned encounters';
 if(filtered.length){const counts=new Map();for(const a of filtered){const result=String(a.result||'Unknown');counts.set(result,(counts.get(result)||0)+1);}
 const colours=result=>/^(lost|loss|lose)$/i.test(result)?'#f87171':/stalemate|escape/i.test(result)?'#fbbf24':result==='Unknown'?'#94a3b8':'#38bdf8';
 fsVisualBars(combatCharts,'Captured outcomes (filtered sample)',[...counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).map(([label,value])=>[label,value,colours(label)]),fmt);
 fsVisualBars(combatCharts,'War classification',[['Ranked',filtered.filter(a=>a.ranked===true).length,'#38bdf8'],['Non-ranked',filtered.filter(a=>a.ranked===false).length,'#a78bfa'],['Unknown',filtered.filter(a=>typeof a.ranked!=='boolean').length,'#94a3b8']],fmt);
 make('small','Returned encounters only; not a full war win rate.',combatCharts,'sx-caption');}
 for(const a of filtered.slice(0,limit)){
  const c=make('div',null,combatRows,'sx-card fs-combat-card fs-scan-player');c.style.setProperty('--fs-scan-colour',/^(lost|loss|lose)$/i.test(a.result)?'#f87171':/stalemate|escape/i.test(a.result)?'#fbbf24':a.ranked===true?'#38bdf8':a.ranked===false?'#a78bfa':'#94a3b8');
  const pair=make('div',null,c,'fs-combat-pair');link(a.attackerName||'#'+a.attacker,'/profiles.php?XID='+a.attacker,pair);make('span',' \u2192 ',pair,'sx-caption');link(a.defenderName||'#'+a.defender,'/profiles.php?XID='+a.defender,pair);
  const meta=make('div',null,c,'fs-combat-meta');make('strong',String(a.result||'Unknown'),meta);const kind=make('span',a.ranked===true?'Ranked war':a.ranked===false?'Non-ranked':'War status unknown',meta,'fs-combat-kind');kind.dataset.ranked=String(a.ranked);make('span','FF '+(Number.isFinite(a.fairFight)?a.fairFight.toFixed(2):'Unknown'),meta,'sx-caption');
  make('small',time(a.at),c,'sx-caption');
 }
 if(filtered.length>limit)button('Show more encounters',combatRows,()=>{if(fresh()){limit+=25;drawCombat()}},'fs-timeline-more');
 if(!filtered.length)make('p','No encounters match these filters.',combatRows,'sx-caption');
 }
 ranked.onchange=outcome.onchange=()=>{limit=25;drawCombat()};drawCombat();
 },!!player);
}
function developmentPriorities(rolling){
 const fields=Object.entries(rolling?.fields||{}).filter(([,f])=>Number.isInteger(f?.missed)&&f.missed>0).map(([key,f])=>({key,label:typeof f.label==='string'?f.label:key,missed:f.missed,met:Number.isInteger(f.met)&&f.met>=0?f.met:0,unknown:Number.isInteger(f.unknown)&&f.unknown>=0?f.unknown:0}));
 return fields.sort((a,b)=>b.missed-a.missed||a.key.localeCompare(b.key)).map(f=>({...f,priority:f.missed>=2?'priority':'review'}));
}
function nextStatMilestone(growth){
 const base=growth?.baseline,pace=growth?.daily;
 if(!Number.isFinite(base)||base<0)return null;
 const scale=Math.pow(10,Math.max(3,Math.floor(Math.log10(Math.max(1,base)))));
 const target=[scale,2*scale,5*scale,10*scale].find(n=>n>base);
 if(!Number.isFinite(target))return null;
 const remaining=target-base,days=Number.isFinite(pace)&&pace>0?Math.ceil(remaining/pace):null;
 return {target,remaining,progress:Math.min(100,Math.round(base/target*100)),days:Number.isSafeInteger(days)?days:null};
}
function developmentAdvice(key){
 return ({gym:'Reserve energy for the planned training phase and review daily gym energy.',energyRefill:'Set a daily reminder to check the energy refill before TCT reset.',nerveRefill:'Check the nerve refill before TCT reset.',xanax:'Review the planned drug and cooldown schedule.',attacks:'Review the objective and coordinate available energy with leadership.'})[key]||'Review the target with leadership and plan the next eligible day.';
}
function renderWeeklySummary(parent,data,members){
 const card=make('div',null,parent,'sx-card');card.style.margin='8px 0';
 make('h3','Weekly leadership snapshot',card);
 make('p',stamp(data.week?.start).slice(0,10)+' to '+stamp(data.week?.end).slice(0,10)+' TCT (end exclusive)',card,'sx-caption');
 const brief=data.weeklyBrief;
 if(brief){const grid=make('div',null,card,'sx-grid');featureCard(grid,'Evidence coverage',Number.isFinite(brief.coverage)?brief.coverage+'%':'Unknown');featureCard(grid,'Verified missed days',fmt(brief.missed));featureCard(grid,'3+ day training streak',fmt(brief.recentTrainingStreakMembers));featureCard(grid,'2+ verified zero gym days',fmt(brief.recentVerifiedZeroGymMembers));make('p','Streak and inactivity counts use recent completed eligible days, not only the previous week.',card,'sx-caption');}
 if(brief)fsVisualBars(card,'Completed-day outcomes',[['Met',brief.met,'#4ade80'],['Missed',brief.missed,'#fbbf24'],['Excluded',brief.excluded,'#94a3b8']]);
 const rows=members.slice().sort((a,b)=>(b.weekly?.missed||0)-(a.weekly?.missed||0)||String(a.name).localeCompare(String(b.name)));
 const roster=fsVisualDetails(card,'Member-by-member weekly results ('+rows.length+')');
 const table=make('table',null,roster,'fs-roster-table fs-weekly-table');table.style.cssText='width:100%;border-collapse:collapse;font-size:13px;table-layout:fixed';
 const header=make('tr',null,make('thead',null,table));
 for(const [label,width] of [['Member','40%'],['Met','15%'],['Missed','15%'],['Gap','15%'],['Excl.','15%']]){const h=make('th',label,header);h.scope='col';h.style.cssText='width:'+width+';text-align:left;padding:4px;color:#94a3b8'}
 const body=make('tbody',null,table);
 for(const m of rows){
  const w=m.weekly||{},tr=make('tr',null,body);tr.style.borderTop='1px solid #26374e';
  for(const [value,cls] of [[m.name,''],[fmt(w.met),'sx-good'],[fmt(w.missed),w.missed>0?'sx-warn':''],[Number.isFinite(w.unknown)&&Number.isFinite(w.unverified)?fmt(w.unknown+w.unverified):'\u2014','sx-caption'],[fmt(w.excluded),'sx-caption']]){const td=make('td',value,tr,cls);td.style.cssText='padding:5px 3px;overflow-wrap:anywhere'}
 }
 const notes=make('section',null,card,'fs-readable-notes');make('h4','Reading this report',notes);const notesList=make('ul',null,notes,'fs-readable-list');for(const note of ['Counts represent completed days, not attacks or individual objectives.','Gap = insufficient evidence or unknown phase.','Excluded days are not failures.'])make('li',note,notesList);
 return card;
}
function renderGoalCard(parent,g){
 const card=make('section',null,parent,'sx-card fs-development-goal');
 const head=make('div',null,card,'fs-goal-head');make('h3',g.days+'-day goal',head);make('strong',({met:'Met',overdue:'Past due',active:'In progress',unknown:'Awaiting verified stats'}[g.status]||'Unknown'),head,g.status==='met'?'sx-good':g.status==='overdue'?'sx-warn':'sx-caption');
 make('p','Due '+tctDate(g.due)+' TCT',card,'sx-caption');
 const grid=make('div',null,card,'sx-grid');featureCard(grid,'Target stats',fmt(g.target));featureCard(grid,'Remaining',fmt(g.remaining));
 const progress=make('div',null,card,'fs-visual-line');make('span','Goal progress',progress);make('strong',Number.isFinite(g.progress)?g.progress+'%':'Unknown',progress);fsVisualTrack(progress,g.progress,100,g.status==='met'?'#4ade80':'#38bdf8');
 make('p',Number.isFinite(g.eta)?'Captured gym pace scenario: '+fmt(g.eta)+' days remaining':'No reliable ETA',card,'sx-caption');
}
function renderTrendWeeks(parent,trends){
 if(!Array.isArray(trends)||!trends.length)return;
 const card=make('section',null,parent,'sx-card fs-week-trends');make('h3','Four-week performance trend',card);
 chartKey(card,[['Met','#4ade80'],['Missed','#fbbf24'],['Unverified / other','#526176']]);
 for(const w of trends){
  const row=make('section',null,card,'fs-trend-week-row'),top=make('div',null,row,'fs-trend-week-head');make('strong',tctDate(w.start),top);
  const total=w.eligible,known=Number.isFinite(w.met)&&Number.isFinite(w.missed)?w.met+w.missed:null;
  const comparable=Number.isFinite(total)&&total>0&&Number.isFinite(known)&&known===total&&w.met>=0&&w.missed>=0;
  make('strong',comparable?Math.round(100*w.met/total)+'% met':'Not comparable',top,comparable?'sx-accent':'sx-caption');
  const counts=make('div',null,row,'fs-trend-counts');for(const [label,value,tone] of [['Met',w.met,'good'],['Missed',w.missed,'warn'],['Insufficient',w.unknown,'neutral'],['Unknown phase',w.unverified,'neutral'],['Excluded',w.excluded,'neutral']]){const cell=make('div',null,counts);cell.dataset.tone=tone;make('strong',Number.isFinite(value)?fmt(value):'?',cell);make('small',label,cell,'sx-caption');}
  if(Number.isFinite(total)&&total>0&&Number.isFinite(known)&&known<=total&&w.met>=0&&w.missed>=0){const bar=make('div',null,row,'fs-trend-week-bar');bar.setAttribute('role','img');bar.setAttribute('aria-label',w.met+' met, '+w.missed+' missed, '+(total-known)+' without verified outcome');for(const [n,color] of [[w.met,'#4ade80'],[w.missed,'#fbbf24']]){const seg=make('span',null,bar);seg.style.background=color;seg.style.width=(100*n/total)+'%';}make('p',known+' / '+total+' days with a verified outcome',row,'sx-caption')}else make('p','Eligible-day outcome coverage unavailable',row,'sx-caption');
 }
}
function renderFactionGains(parent,data,members){
 const known=members.filter(m=>Number.isFinite(m.growth?.baseline)),card=make('div',null,parent,'sx-card');
 make('h3','Faction battle-stat milestones',card);make('p',known.length+' / '+members.length+' members with a recent verified total. Incomplete roster coverage is not a faction total.',card,'sx-caption');
 if(known.length){const baseline=known.reduce((n,m)=>n+m.growth.baseline,0),milestone=nextStatMilestone({baseline});featureCard(card,'Verified subtotal',fmt(baseline));if(milestone){make('p','Next subtotal milestone: '+fmt(milestone.target)+' \u00b7 '+milestone.progress+'%',card,'sx-caption');const progress=make('progress',null,card);progress.max=100;progress.value=milestone.progress;progress.style.cssText='width:100%;accent-color:#38bdf8'}}
 const history=Array.isArray(data.gainHistory)?data.gainHistory:[],values=history.filter(d=>Number.isFinite(d.gain));
 make('h3','28-day captured gym gains',card);make('p',values.length?fmt(values.reduce((n,d)=>n+d.gain,0))+' captured across '+values.length+' recorded days':'No captured gym gains',card,'sx-caption');
 if(values.length){const max=Math.max(0,...values.map(d=>d.gain)),chart=make('div',null,card,'fs-development-gain-chart');chart.setAttribute('role','img');chart.setAttribute('aria-label','Daily captured gym gains; cyan bars are captured gains, green marks are captured zero, grey marks are missing evidence');
 chartScale(card,fmt(max),'Peak daily gain');card.insertBefore(card.lastElementChild,chart);
 for(const d of history){const bar=make('div',null,chart);evidenceBar(bar,d.gain,max,d.gain===0?'#4ade80':'#38bdf8');bar.title=tctDate(d.day)+': '+(Number.isFinite(d.gain)?fmt(d.gain)+' from '+d.players+' members':'No captured data');}
 chartDates(card,tctDate(history[0].day),tctDate(history.at(-1).day));chartKey(card,[['Captured gain','#38bdf8'],['Captured zero','#4ade80'],['No evidence','#526176']]);
 const details=make('details',null,card);make('summary','Daily values and coverage',details);for(const d of history.slice().reverse()){const row=make('div',null,details,'sx-row');make('span',tctDate(d.day),row);make('span',Number.isFinite(d.gain)?fmt(d.gain)+' \u00b7 '+d.players+' members':'Unknown',row,'sx-caption')}}
 make('p','Gains are from captured player gym logs, not observed stat differences. Uncaptured data is unknown.',card,'sx-caption');
}
function renderEfficiency(parent,e){
 if(!e)return;
 const card=make('div',null,parent,'sx-card');make('strong','Personal training efficiency',card);
 const ratio=Number.isFinite(e.ratio)?Math.round(100*e.ratio):null;
 const measures=make('div',null,card,'fs-visual-ring-grid');warVisualMeasure(measures,'Historical gain / energy',ratio,Math.max(100,ratio??0),ratio===null?'Unknown':ratio+'%',!e.comparable||ratio===null?'#94a3b8':ratio<80?'#fbbf24':'#4ade80');
 if(ratio===null)make('small','Insufficient comparable gym logs',card,'sx-caption');
 else if(e.comparable&&ratio<80)make('small','Below comparable historical baseline',card,'sx-warn');
 make('p',fmt(e.matched)+' / '+fmt(e.sessions)+' matched sessions \u00b7 preceding 28-day same-stat baseline',card,'sx-caption');
 make('p',e.comparable?'Comparable captured sessions; review gym, happiness and perks if below baseline.':'Partial evidence; no negative performance flag.',card,'sx-caption');
 fsVisualBars(card,'Comparable gym gains',[['Captured gain',e.actual,'#38bdf8'],['Baseline expectation',e.expected,'#94a3b8']],fmt);
}
function renderAttention(parent,data){
 const items=Array.isArray(data.attention)?data.attention:[];
 const card=make('section',null,parent,'sx-card fs-attention-board');make('h3','Leadership attention centre',card);
 if(!Array.isArray(data.attention)){emptyState(card,'Review evidence unavailable','Refresh to check the latest evidence.');return;}
 const categories=[['objectives','Missed objectives'],['inactivity','Inactivity'],['goals','Overdue goals'],['efficiency','Efficiency'],['trend','Declining compliance']];
 const totalFlags=items.reduce((n,m)=>n+(Array.isArray(m.items)?m.items.length:0),0);
 const grid=make('div',null,card,'sx-grid');featureCard(grid,'Members to review',fmt(items.length));featureCard(grid,'Review flags',fmt(totalFlags));
 if(!items.length){make('p','No evidence-backed review flags',card,'sx-good');make('p','Missing data is not a failure.',card,'sx-caption');return;}
 const counts=categories.map(([key,label])=>[key,label,items.filter(m=>(m.items||[]).some(i=>i.kind===key)).length]);
 fsVisualBars(card,'Members affected by category',counts.map(([,label,n])=>[label,n,'#fbbf24']),fmt,items.length);
 make('p','Members can appear in multiple categories. Review evidence before taking action; missing data is not a failure.',card,'sx-caption');
 const tools=make('div',null,card,'fs-attention-tools'),filter=make('select',null,tools);filter.setAttribute('aria-label','Filter review flags');
 for(const [k,v,n] of [['all','All categories',items.length],...counts]){const o=make('option',v+' ('+n+')',filter);o.value=k;}
 const search=make('input',null,tools);search.type='search';search.placeholder='Find member';search.setAttribute('aria-label','Find member requiring review');
 const result=make('p',null,card,'sx-caption');result.setAttribute('role','status');
 const list=make('div',null,card,'fs-scan-list');const draw=()=>{list.replaceChildren();let shown=0;const query=search.value.trim().toLowerCase();
 for(const m of items){if(query&&!String(m.name).toLowerCase().includes(query))continue;const matched=(m.items||[]).filter(i=>filter.value==='all'||i.kind===filter.value);if(!matched.length)continue;shown++;
 const row=make('div',null,list,'sx-card fs-scan-player');row.style.setProperty('--fs-scan-colour','#fbbf24');const head=make('div',null,row,'fs-scan-title');make('strong',m.name,head);make('small',matched.length+' review flag'+(matched.length===1?'':'s'),head,'sx-warn');
 const reasons=make('ul',null,row,'fs-decision-list fs-decision-warnings');for(const i of matched)make('li',i.label,reasons);}
 result.textContent=shown+' of '+items.length+' members';if(!shown)make('p','No matching flags',list,'sx-caption');};filter.onchange=draw;search.oninput=draw;draw();
}
function renderFactionGoals(parent,goals){
 for(const g of goals||[]){const card=make('section',null,parent,'sx-card fs-development-goal');
 const head=make('div',null,card,'fs-goal-head');make('h3',g.days+'-day faction goal',head);make('strong','+'+g.percent+'%',head,'sx-accent');
 make('p','Due '+tctDate(g.due)+' TCT / '+({met:'Captured target met',ended:'Window ended; evidence may be incomplete',active:'In progress'}[g.status]||'Unknown'),card,g.status==='met'?'sx-good':'sx-caption');
 const grid=make('div',null,card,'sx-grid');featureCard(grid,'Captured gains',fmt(g.gain));featureCard(grid,'Target gains',fmt(g.target));
 const progress=make('div',null,card,'fs-visual-line');make('span','Goal progress',progress);make('strong',Number.isFinite(g.progress)?g.progress+'%':'Unknown',progress);fsVisualTrack(progress,g.progress,100,g.status==='met'?'#4ade80':'#38bdf8');
 const coverage=make('div',null,card,'fs-visual-line');make('span','Baseline cohort recorded',coverage);make('strong',fmt(g.recorded)+' / '+fmt(g.cohort),coverage);fsVisualTrack(coverage,g.recorded,g.cohort,'#a78bfa');
 make('p',fmt(g.available)+' currently eligible. Fixed starting cohort, not net stat growth.',card,'sx-caption');
 }
}
function renderMonthly(parent,data){
 const members=(data.members||[]).filter(m=>m.monthly),period=data.months;
 make('h3','Monthly faction performance',parent);
 if(!period){make('p','Monthly report unavailable; update the Worker.',parent,'sx-caption');return}
 make('p',tctDate(period.start)+' to '+tctDate(period.end)+' TCT (end exclusive)',parent,'sx-caption');
 const gain=members.filter(m=>Number.isFinite(m.monthly.captured?.gain)),scored=members.filter(m=>Number.isFinite(m.monthly.compliance)),up=members.filter(m=>m.monthly.change>0),down=members.filter(m=>m.monthly.change<0);
 const chart=make('div',null,parent,'fs-visual-ring-grid');warVisualMeasure(chart,'Comparable compliance',scored.length,members.length,scored.length+' / '+members.length,'#38bdf8');
 const grid=make('div',null,parent,'sx-grid');featureCard(grid,'Captured gym gains',gain.length?fmt(gain.reduce((n,m)=>n+m.monthly.captured.gain,0)):'Unknown');
 const unchanged=members.filter(m=>Number.isFinite(m.monthly.change)&&m.monthly.change===0).length,unknown=members.filter(m=>!Number.isFinite(m.monthly.change)).length;
 fsVisualBars(parent,'Monthly change by member count',[['Improved',up.length,'#4ade80'],['Unchanged',unchanged,'#38bdf8'],['Declined',down.length,'#fbbf24'],['Not comparable',unknown,'#94a3b8']],fmt,members.length);
 const filter=make('select',null,parent);filter.setAttribute('aria-label','Rank monthly results by');for(const [k,v] of [['gain','Captured gains'],['compliance','Compliance'],['change','Improvement'],['review','Attention required']]){const o=make('option',v,filter);o.value=k}
 const list=make('div',null,parent);function draw(){list.replaceChildren();const metric=m=>filter.value==='gain'?m.monthly.captured?.gain:filter.value==='compliance'?m.monthly.compliance:filter.value==='change'?m.monthly.change:m.monthly.review?.missed;
 const ranked=members.filter(m=>Number.isFinite(metric(m))).sort((a,b)=>metric(b)-metric(a)||a.id-b.id);
 const unknown=members.filter(m=>!Number.isFinite(metric(m)));let rank=0,last=null;
 for(const [idx,m] of [...ranked,...unknown].entries()){const x=m.monthly,c=make('details',null,list,'sx-card fs-player-card');const v=metric(m);if(Number.isFinite(v)&&v!==last)rank=idx+1;last=v;const key=filter.value,display=Number.isFinite(v)?key==='compliance'?v+'%':key==='change'?(v>0?'+':'')+v+' pp':fmt(v):'Unknown';
 fsPlayerSummary(c,(Number.isFinite(v)?'#'+rank+' \u00b7 ':'')+m.name,key==='gain'?'Captured gains':key==='compliance'?'Compliance':key==='change'?'Monthly change':'Review days',display,fmt(x.captured?.days)+' recorded gym days',!Number.isFinite(v)?'unknown':key==='review'&&v>0||key==='change'&&v<0?'warn':'neutral');
 if(key==='compliance'&&Number.isFinite(v))fsVisualTrack(c,v,100,'#4ade80');
 fsReadableMetrics(c,[['Gym gains',fmt(x.captured?.gain)],['Recorded days',fmt(x.captured?.days)],['Compliance',Number.isFinite(x.compliance)?x.compliance+'%':'Unknown'],['Change',Number.isFinite(x.change)?(x.change>0?'+':'')+x.change+' pp':'Unknown'],['Review days',fmt(x.review?.missed),x.review?.missed>0?'sx-warn':''],['Insufficient evidence',fmt(x.review?.unknown)],['Unknown phase',fmt(x.review?.unverified)]]);}
 }filter.onchange=draw;draw();
 fsReadableNotes(parent,'Ranking criteria',['Captured data only.','Compliance: at least 7 eligible days with complete outcome evidence.','Improvement compares consecutive completed TCT months.']);
}
function renderTrainingPlan(parent,plan){
 const card=make('div',null,parent,'sx-card');card.style.margin='6px 0';
 make('strong',plan.days+'-day goal \u00b7 '+fmt(plan.target),card);
 const labels={met:'Goal reached',overdue:'Deadline passed; review goal with leadership',absence:showAbsenceApprovals?'Paused for approved absence':'Training plan paused',paused:'Training paused during current faction phase',unknown_phase:'Awaiting verified faction phase',insufficient:'Insufficient verified goal evidence',active:'Training plan active'};
 make('p',labels[plan.state]||'Plan unavailable',card,plan.state==='active'||plan.state==='met'?'sx-good':'sx-caption');
 if(plan.state!=='active')return;
 const grid=make('div',null,card,'sx-grid');featureCard(grid,'Days remaining',fmt(plan.daysRemaining??plan.calendarDays));featureCard(grid,'Daily stat gain',fmt(plan.dailyGain));featureCard(grid,'Estimated gym E/day',fmt(plan.dailyEnergy));featureCard(grid,'Gain per energy',Number.isFinite(plan.gainPerEnergy)?plan.gainPerEnergy.toFixed(2):'Unknown');
 make('p',fmt(plan.sessions)+' captured sessions across '+fmt(plan.observedDays)+' days. Estimates assume every remaining calendar day is available; future wars and breaks may increase the required pace.',card,'sx-caption');
 make('p','Follow faction orders and cooldowns. Energy estimate is historical, not a guaranteed or mandatory target.',card,'sx-caption');
}
function circleEvidenceRows(members,now){
 return members.map(m=>({member:m,stats:statEvidence(m.stats,now),gym:gymHealthLabel(m.gymGains?.health,now)}));
}
function circleEvidenceFilter(rows,key){
 return rows.filter(r=>key==='all'||(key==='sync'?r.gym.key!=='captured':key==='aged'?r.stats.key==='delayed'||r.stats.key==='stale':r.stats.key===key));
}
function renderCircleHome(parent,data,me,auth,live){
 parent=make('section',null,parent,'fs-home-dashboard fs-home-circle');
 const rosterAvailable=Array.isArray(data?.members),members=rosterAvailable?data.members:[],now=Date.now();
 const phase=make('div',null,parent,'sx-card fs-circle-phase'),phaseMain=make('div',null,phase);phase.style.setProperty('--fs-tile-accent',phaseColor(me.war?.phase));
 make('p','CURRENT FACTION PHASE',phaseMain,'sx-caption');
 const status=make('strong',phaseName(me.war?.phase),phaseMain,'sx-number');status.style.color=phaseColor(me.war?.phase);
 make('div',phaseCountdown(me.war?.next)||'No scheduled change verified',phase,'sx-caption');
 make('h3','Faction at a glance',parent,'fs-home-heading');
 const overview=make('div',null,parent,'fs-responsive-chart-pair fs-circle-home-overview');const grid=make('div',null,overview,'fs-overview-grid');
 const rows=circleEvidenceRows(members,now);
 const known=rows.filter(r=>r.stats.key!=='unknown');
 const fresh=circleEvidenceFilter(rows,'fresh'),aged=circleEvidenceFilter(rows,'aged'),missing=circleEvidenceFilter(rows,'unknown'),needsSync=circleEvidenceFilter(rows,'sync');
 const gym=members.filter(m=>Number.isFinite(m.gymGains?.total));
 const goMembers=activity=>{if(!live()||!allowedFeature('stats_all'))return;rosterActivityView=activity;void selectFeature('stats_all')};
 const count=n=>rosterAvailable?fmt(n):'--';
 const tile=(label,value,color,note,action)=>{const c=action?button(null,grid,()=>{if(live())action()},'fs-overview-tile'):make('div',null,grid,'fs-overview-tile');c.style.setProperty('--fs-tile-accent',color);make('div',label,c,'fs-objective-label');const v=make('strong',value,c,'fs-member-value');v.style.color=color;make('div',note,c,'sx-caption');if(action)make('span','View details \u203a',c,'fs-tile-link');};
 const showEvidence=key=>{
  if(!live()||!rosterAvailable)return;
  evidence.open=true;filter.value=key;drawEvidence();
  evidence.scrollIntoView({block:'nearest'});
 };
 tile('Current members',count(members.length),'#38bdf8','Verified roster',()=>goMembers(false));
 tile('Verified stat subtotal',known.length?fmt(known.reduce((n,r)=>n+r.member.stats.total,0)):'--','#38bdf8',known.length+' / '+count(members.length)+' members',()=>showEvidence('all'));
 tile('7-day logged gains',gym.length?'+'+fmt(gym.reduce((n,m)=>n+m.gymGains.total,0)):'--','#4ade80',gym.length+' / '+count(members.length)+' members',()=>{if(live()&&allowedFeature('circle_development')){circleReviewMode='all';void selectFeature('circle_development')}else goMembers(false)});
 const coverage=make('div',null,overview,'sx-card fs-coverage-card');make('h3','Data coverage',coverage);
 const readingGroups=[['fresh','Fresh',fresh.length,'#4ade80'],['aged','Delayed / stale',aged.length,'#fbbf24'],['unknown','Missing stats',missing.length,'#94a3b8']];
 const bar=make('div',null,coverage,'fs-coverage-bar');bar.setAttribute('role','img');bar.setAttribute('aria-label',rosterAvailable?readingGroups.map(([,label,n])=>label+': '+n).join(', '):'Coverage unavailable');
 if(rosterAvailable&&members.length)for(const [,label,n,color] of readingGroups){const segment=make('span',null,bar);segment.style.width=(100*n/members.length)+'%';segment.style.background=color;segment.title=label+': '+n;}
 const coverageGrid=make('div',null,coverage,'fs-coverage-grid');
 for(const [key,label,n,color] of [...readingGroups,['sync','Gym sync review',needsSync.length,'#a78bfa']]){const b=button(null,coverageGrid,()=>showEvidence(key));make('span',label,b);const v=make('strong',count(n),b);v.style.color=color;b.disabled=!rosterAvailable;}
 make('p','Fresh: within 45m. Missing data is not zero contribution.',coverage,'sx-caption');
 if(!rosterAvailable)make('p','Roster data unavailable. Member totals and coverage are unknown.',parent,'sx-warn');
 const evidence=make('details',null,parent,'sx-card fs-home-evidence');
 make('summary','Data coverage & sync diagnostics',evidence);
 make('p','Collection problems and missing evidence are not member performance flags.',evidence,'sx-caption');
 const filter=caseSelect(evidence,'Show',[['all','All members'],['fresh','Fresh stats'],['aged','Delayed / stale stats'],['unknown','Missing stats'],['sync','Gym sync review']],'all');
 const query=make('input',null,evidence);query.type='search';query.placeholder='Find member or ID';query.style.width='100%';
 const results=make('div',null,evidence);
 function drawEvidence(){
  if(!live())return;
  results.replaceChildren();
  if(!rosterAvailable){make('p','Roster unavailable.',results,'sx-caption');return}
  const q=query.value.trim().toLowerCase(),shown=circleEvidenceFilter(rows,filter.value).filter(r=>!q||String(r.member.name||'').toLowerCase().includes(q)||String(r.member.id).includes(q));
  shown.sort((a,b)=>String(a.member.name||'').localeCompare(String(b.member.name||'')));
  make('p',shown.length+' / '+members.length+' members',results,'sx-caption');
  const fragment=document.createDocumentFragment();
  for(const r of shown){
   const row=make('div',null,fragment,'sx-card fs-scan-flat');row.style.setProperty('--fs-scan-colour',r.stats.key==='fresh'?'#4ade80':r.stats.key==='unknown'?'#94a3b8':'#fbbf24');
   const title=make('div',null,row,'fs-scan-title');link(r.member.name||String(r.member.id),'profiles.php?XID='+r.member.id,title);circleMemberButton(row,r.member.id,'circle_home',live);
   make('span',r.stats.key==='unknown'?'Unknown':r.stats.key[0].toUpperCase()+r.stats.key.slice(1),title,r.stats.key==='fresh'?'sx-good':r.stats.key==='unknown'?'sx-caption':'sx-warn');
   fsReadableMetrics(row,[['Stat snapshot',r.stats.label],['Gym sync',r.gym.label]]);
  }
  results.append(fragment);
  if(!shown.length)make('p','No matching members.',results,'sx-caption');
 }
 filter.onchange=drawEvidence;query.oninput=drawEvidence;evidence.ontoggle=()=>{if(evidence.open)drawEvidence()};
 const reviewCard=make('section',null,parent,'fs-compact-shortcuts fs-home-shortcuts');parent.insertBefore(reviewCard,evidence);make('h3','Quick review',reviewCard,'fs-home-heading');const review=make('div',null,reviewCard,'fs-quick-review');
 button('Daily activity',review,()=>{rosterDays=1;goMembers(true)},'sx-primary');
 if(allowedFeature('circle_summary'))button('Faction reports',review,()=>{if(live())void selectFeature('circle_summary')});
 if(allowedFeature('circle_development'))button('Growth & attention',review,()=>void selectFeature('circle_development'));
 if(allowedFeature('circle_resources'))button('Resource usage',review,()=>void selectFeature('circle_resources'));
 if(allowedFeature('circle_oc'))button('OC readiness',review,()=>void selectFeature('circle_oc'));
 if(allowedFeature('reports'))button('War intelligence',review,()=>void selectFeature('reports'));
 if(allowedFeature('case_management'))button('Member cases',review,()=>void selectFeature('case_management'));
 if(allowedFeature('reports')&&allowedFeature('review')){
  const card=make('div',null,parent,'sx-card fs-circle-health');make('h3','Faction health',card);
  const content=make('div',null,card);make('p','Checking completed-day evidence...',content,'sx-caption');
  const load=async()=>{
   try{
    const payload=await v3('war-intel?section=development&withAccess=1','GET',auth);
    if(!live()||!content.isConnected)return;
    const access=payload?.accessVersion===1?payload.access:await v3('me','GET',auth);
    if(!live()||!content.isConnected)return;
    if(accessSignature(access)!==accessSignature(verified)){invalidateConnection();drawIdentity();return}
    const report=(payload?.accessVersion===1?payload.data:payload)?.development,h=report?.health;
    content.replaceChildren();
    if(!h||!Array.isArray(h.components)){make('p','Health scoring awaits the updated Worker.',content,'sx-caption');return}
    const scoreColour=!Number.isFinite(h.score)?'#94a3b8':h.score>=80?'#4ade80':h.score>=60?'#fbbf24':'#f87171';
    const score=make('div',null,content,'fs-home-health-score');const ring=warVisualMeasure(score,'Completed-day health',h.score,100,Number.isFinite(h.score)?h.score+'/100':'Unscored',scoreColour);ring.querySelector('strong').style.color=scoreColour;
    fsReadableMetrics(score,[['Report date',tctDate(report.day)+' TCT'],['Phase',phaseName(report.phase)],['Eligible members',fmt(h.eligible)]]);
    const g=make('div',null,content,'fs-health-components');make('h3','Health breakdown',g);
    for(const c of h.components){const line=make('div',null,g,'fs-health-line');const label=c.key[0].toUpperCase()+c.key.slice(1);make('strong',label,line);make('strong',Number.isFinite(c.score)?c.score+'%':c.eligible?'Unknown':'Not targeted',line);fsVisualTrack(line,c.score,100,Number.isFinite(c.score)&&c.score<60?'#f87171':Number.isFinite(c.score)&&c.score<80?'#fbbf24':'#4ade80');make('small',c.known+'/'+c.eligible+' evidenced',line,'sx-caption');line.title=c.label;}
    const method=fsVisualDetails(content,'How faction health is calculated');make('p',h.method,method,'sx-caption');
    const hasReview=Array.isArray(report.members),flagged=hasReview?report.members.filter(m=>Array.isArray(m.actions)&&m.actions.length).sort((a,b)=>b.actions.length-a.actions.length||String(a.name).localeCompare(String(b.name))):[];
    make('h3','Attention required / '+(hasReview?flagged.length:'Unknown'),content);
    for(const m of flagged.slice(0,5)){const row=make('article',null,content,'fs-home-attention-row');const header=make('div',null,row,'fs-scan-title');link(m.name,'profiles.php?XID='+m.id,header);make('small',m.actions.length+' flags',header,'sx-warn');const list=make('ul',null,row,'fs-readable-list');for(const a of m.actions)make('li',a.text,list);circleMemberButton(row,m.id,'circle_home',live)}
    if(flagged.length>5)make('small','Showing 5 of '+flagged.length+' members. Full review below.',content,'sx-caption');
    if(!hasReview)make('p','Member review evidence unavailable.',content,'sx-caption');
    else if(!flagged.length)make('p','No evidence-backed flags. Missing data is not proof of compliance.',content,'sx-caption');
    if(allowedFeature('circle_development'))button('Open member review',content,()=>{if(!live())return;circleReviewMode='attention';circleReviewQuery='';void selectFeature('circle_development')},'sx-primary');
    const details=make('details',null,content,'sx-card');make('summary','Full development review',details);details.ontoggle=()=>{if(details.open&&live()&&details.childElementCount===1)renderDevelopment(details,report)};
   }catch(e){if(!live())return;if(e.status===401||e.status===403){invalidateConnection();drawIdentity();return}content.replaceChildren();make('p','Health report unavailable.',content,'sx-caption');button('Retry',content,()=>void load())}
  };
  setTimeout(()=>{if(live())void load()},250);
 }
 parent.append(evidence);make('p','Missing evidence is not zero contribution. Historical health uses eligible training days.',parent,'sx-caption');
}
function renderLeadershipHome(parent,data,navigate){
 parent=make('section',null,parent,'fs-home-dashboard fs-home-leadership');
 const summary=data?.summary;
 if(!summary){make('p','Leadership overview unavailable; update the Worker.',parent,'sx-caption');return}
 const phase=make('div',null,parent,'sx-card fs-circle-phase');phase.style.setProperty('--fs-tile-accent',phaseColor(data.phase?.phase));const phaseMain=make('div',null,phase);make('p','CURRENT FACTION PHASE',phaseMain,'sx-caption');const phaseTitle=make('strong',phaseName(data.phase?.phase),phaseMain,'sx-number');phaseTitle.style.color=phaseColor(data.phase?.phase);make('div',phaseCountdown(data.phase?.next)||'No verified phase change scheduled',phase,'sx-caption');
 make('h3','Faction overview',parent,'fs-home-heading');const grid=make('div',null,parent,'sx-grid fs-home-leadership-grid');
 for(const [label,value,tab] of [['Members',fmt(summary.members),'Members'],['Require review',fmt(summary.attention),'Development'],['Verified stat subtotal',fmt(summary.verifiedSubtotal),'Development'],['28-day captured gains',fmt(summary.capturedGain),'Development'],['Active goals',fmt(summary.activeGoals),'Goals'],['Overdue goals',fmt(summary.overdueGoals),'Goals']]){
 const c=button(null,grid,()=>navigate(tab),'sx-card fs-visual-link-tile');const warning=label==='Require review'||label==='Overdue goals';const raw=label==='Require review'?summary.attention:label==='Overdue goals'?summary.overdueGoals:null;const tone=warning?(Number.isFinite(raw)?raw>0?'sx-warn':'sx-good':'sx-caption'):'sx-accent';make('span',label,c,'sx-caption');make('strong',value,c,tone);make('span','View details >',c,'fs-tile-link');
 }
 const goalEvidence=button(null,grid,()=>navigate('Goals'),'sx-card fs-visual-link-tile');make('span','Goals awaiting evidence',goalEvidence,'sx-caption');make('strong',fmt(summary.unknownGoals),goalEvidence,'sx-caption');make('span','View details >',goalEvidence,'fs-tile-link');
 if(data.weeklyBrief){const b=data.weeklyBrief,weekly=make('section',null,parent,'sx-card fs-home-weekly');make('h3','Last completed week',weekly);fsVisualBars(weekly,'Completed-day outcomes',[['Days met',b.met,'#4ade80'],['Days missed',b.missed,'#fbbf24'],['Excluded days',b.excluded,'#94a3b8']]);const line=make('div',null,weekly,'fs-visual-line fs-home-weekly-coverage');make('span','Evidence coverage',line);make('strong',Number.isFinite(b.coverage)?b.coverage+'%':'Unknown',line);fsVisualTrack(line,b.coverage,100,'#38bdf8');button('Full weekly report',weekly,()=>navigate('Development'));}
 const coverage=make('section',null,parent,'sx-card fs-home-leadership-coverage');parent.insertBefore(coverage,grid.nextSibling);make('h3','Evidence & compliance',coverage);const measures=make('div',null,coverage,'fs-visual-ring-grid');
 warVisualMeasure(measures,'Verified stat coverage',summary.verifiedStats,summary.members,fmt(summary.verifiedStats)+' / '+fmt(summary.members),'#38bdf8',()=>navigate('Members'));
 warVisualMeasure(measures,'Fully evidenced compliance',summary.allMet,summary.comparable,fmt(summary.allMet)+' / '+fmt(summary.comparable),'#4ade80',()=>navigate('Development'));
 const review=make('section',null,parent,'sx-card fs-priority-card fs-home-attention');parent.insertBefore(review,coverage.nextSibling);make('h3','Attention overview',review);
 const attention=Array.isArray(data.attention)?data.attention:[];
 if(!Array.isArray(data.attention))make('p','Attention evidence unavailable.',review,'sx-warn');else if(!attention.length)make('p','No evidence-backed review flags.',review,'sx-good');
 else{make('p',attention.length+' members with evidence-backed flags',review,'sx-warn');const detail=make('div',null,review,'fs-scan-list');for(const m of attention.slice(0,5)){const row=make('div',null,detail,'fs-scan-flat');row.style.setProperty('--fs-scan-colour','#fbbf24');const header=make('div',null,row,'fs-scan-title');make('strong',m.name,header);make('small',m.items.length+' flags',header,'sx-warn');const reasons=make('ul',null,row,'fs-decision-list fs-decision-warnings');for(const i of m.items)make('li',i.label,reasons)}if(attention.length>5)make('small','Showing 5 of '+attention.length+' flagged members',detail,'sx-caption')}
 button('Open attention centre',review,()=>navigate('Development'),'sx-primary');
 if(data.factionGoals?.length){const goals=fsVisualDetails(parent,'Faction growth goals ('+data.factionGoals.length+')');renderFactionGoals(goals,data.factionGoals)}
 const links=make('div',null,parent,'fs-compact-shortcuts');
 const brief=make('div',null,links,'fs-home-shortcuts');make('h3','Reports',brief,'fs-home-heading');make('p',data.briefing?'Daily briefing available':'No verified daily briefing',brief,'sx-caption');const reportLinks=make('div',null,brief,'fs-quick-review');button('Monthly',reportLinks,()=>navigate('Monthly'));button('War intelligence',reportLinks,()=>void selectFeature('reports'));
 make('p','Updated '+stamp(data.asOf)+' \u00b7 TCT. Captured evidence only.',parent,'sx-caption');
}
function activityMetricColor(key){
 if(['gym','trains','gain','rankedWins'].includes(key))return '#6ee7a0';
 if(['attacks','hitE','rankedHits','conceded'].includes(key))return '#fda4af';
 if(key==='mugs')return '#fbbf24';
 if(['drugCount','rankedEnergy','personal','refills','points','meds','cans','boosters'].includes(key))return '#c4b5fd';
 return '#7dd3fc';
}
function memberTile(parent,label,value,color,note=''){
 return fsMetricCard(parent,label,value,{classes:'sx-card fs-member-tile',color,note,labelClass:'fs-objective-label',valueClass:'fs-member-value'});
}
function activityLabel(e){
 if(e.kind==='gym')return ['Gym training','+'+fmt(e.gain)+' '+String(e.stat).toUpperCase()+(Number.isFinite(e.energy)?' / '+fmt(e.energy)+' E':'')];
 if(e.kind==='item')return [e.label+' used',fmt(e.count)+' / '+e.source];
 if(e.kind==='attack')return [e.mug?'Mug':e.win?'Attack won':'Attack recorded',Number.isFinite(e.energy)?fmt(e.energy)+' E':'Energy unknown'];
 if(e.kind==='refill')return [e.refill+' refill',Number.isFinite(e.points)?fmt(e.points)+' points':'Points unknown'];
 if(e.kind==='points')return ['Points used',fmt(e.points)];
 return ['Flight departed','Travel'];
}
function renderActivityDashboard(parent,days,yesterday,fresh,gains){
 const chart=make('div',null,parent);const grid=make('div',null,parent,'fs-member-grid fs-compact-metrics'),tiles={};
 const specs=[['gymEnergy','Gym energy','#38bdf8'],['gymGain','Stat gains','#4ade80'],['gymTrains','Gym trains','#a78bfa'],['attacks','Attacks','#f87171'],['mugs','Mugs','#fbbf24'],['attackEnergy','Attack energy','#f87171'],['points','Points used','#38bdf8'],['xanax','Xanax','#a78bfa'],['flights','Flights','#38bdf8'],['items','Items used','#4ade80'],['personal','Own items','#38bdf8'],['faction','Faction items','#4ade80'],['unknown','Unknown source','#94a3b8']];
 const extra=fsVisualDetails(parent,'Additional activity metrics');extra.hidden=!memberPref('extraActivity');const extraGrid=make('div',null,extra,'fs-member-grid fs-compact-metrics');
 for(const [key,label,color] of specs){const primary=['gymGain','gymEnergy','gymTrains','attacks','attackEnergy','mugs','items','xanax'].includes(key);tiles[key]=memberTile(primary?grid:extraGrid,label,'--',color);}
 const sync=make('p','Reading activity evidence...',parent,'sx-caption');parent.insertBefore(sync,chart);sync.setAttribute('role','status');const overview=make('div',null,parent,'fs-responsive-chart-pair fs-personal-activity-overview');parent.insertBefore(overview,chart);overview.append(chart,grid);
 const reconcile=make('details',null,parent,'sx-card fs-member-detail');make('summary','Item source reconciliation',reconcile);const itemSources=make('div',null,reconcile);
 const detail=make('details',null,parent,'sx-card fs-member-detail');detail.open=false;detail.hidden=!memberPref('timeline');const timelineTitle=make('summary','Activity timeline',detail,'fs-timeline-summary');
 const filter=make('select',null,detail);filter.setAttribute('aria-label','Filter activity timeline');
 for(const [key,label] of [['all','All captured activity'],['gym','Gym'],['item','Items'],['attack','Attacks'],['refill','Refills'],['points','Points'],['flight','Travel']]){const o=make('option',label,filter);o.value=key}
 const hoursHost=make('div',null,parent,'fs-personal-hours');parent.insertBefore(hoursHost,extra);const list=make('div',null,detail);let rows=[],limit=12,selectedHour=null;
 const draw=()=>{timelineTitle.textContent='Activity timeline / '+fmt(rows.length)+' captured'+(selectedHour===null?'':' / '+String(selectedHour).padStart(2,'0')+':00 TCT');if(!detail.open)return;list.replaceChildren();const shown=rows.filter(e=>(filter.value==='all'||e.kind===filter.value)&&(selectedHour===null||new Date(e.at).getUTCHours()===selectedHour));for(const e of shown.slice(0,limit)){const [label,desc]=activityLabel(e),row=make('div',null,list,'sx-row fs-activity-event'),left=make('div',null,row);row.dataset.kind=e.kind;make('strong',label,left);make('div',desc,left,'sx-caption');make('span',Number.isFinite(e.at)?(days===1?stamp(e.at).slice(11,16)+' TCT':stamp(e.at)):'Unknown time',row,'sx-caption')}if(!shown.length)emptyState(list,'No captured entries','Try another filter or hour. Missing entries do not establish inactivity.');if(shown.length>limit){make('p','Showing '+limit+' of '+shown.length+' entries.',list,'sx-caption');button('Show more',list,()=>{if(fresh()){limit+=30;draw()}},'fs-timeline-more')}};filter.onchange=()=>{limit=12;drawHours();draw()};detail.ontoggle=()=>{if(detail.open&&fresh())draw()};
 function drawHours(){
  const focused=document.activeElement?.closest?.('button[data-personal-hour]');const focusHour=focused&&hoursHost.contains(focused)?focused.dataset.personalHour:null;
  hoursHost.replaceChildren();if(!memberPref('timeline')){hoursHost.hidden=true;return;}hoursHost.hidden=false;
  const board=make('section',null,hoursHost,'fs-visual-board');make('h3','Captured activity by TCT hour',board);make('p','Returned timeline sample only, not a complete activity history. Blank = no captured entry, not confirmed inactivity.',board,'sx-caption');
  const counts=fsCapturedHours(rows,filter.value),peak=Math.max(1,...counts.map(n=>n??0)),hours=make('div',null,board,'fs-personal-hour-grid');
  for(let h=0;h<24;h++){const n=counts[h],label=String(h).padStart(2,'0'),b=button(null,hours,()=>{if(!fresh())return;selectedHour=selectedHour===h?null:h;limit=12;detail.open=true;drawHours();draw();});b.dataset.personalHour=String(h);b.dataset.known=String(n!==null);b.setAttribute('aria-pressed',String(selectedHour===h));b.setAttribute('aria-label',label+':00 TCT / '+(n===null?'No captured entries':n+' captured entries'));make('small',label,b,'sx-caption');make('strong',n===null?'--':fmt(n),b);if(n!==null)b.style.setProperty('--fs-hour-intensity',String(.12+.7*n/peak));}
  if(focusHour!==null)hours.querySelector('button[data-personal-hour="'+focusHour+'"]')?.focus({preventScroll:true});
  const foot=make('div',null,board,'sx-row');make('span',selectedHour===null?'Select an hour to filter the timeline':String(selectedHour).padStart(2,'0')+':00 TCT / '+(counts[selectedHour]??0)+' captured in sample',foot,'sx-caption');if(selectedHour!==null)button('All hours',foot,()=>{selectedHour=null;limit=12;drawHours();draw()});
 }
 const player=identity.id,render=(local,server)=>{
  if(!fresh()||!parent.isConnected)return;
  const a=local?.activity,b=server,totals={};
  for(const [key] of specs){const v=[a?.totals?.[key],b?.totals?.[key],b?.combat?.[key],({gymEnergy:gains?.energy,gymTrains:gains?.trains,gymGain:gains?.total})[key]].filter(Number.isFinite);totals[key]=v.length?Math.max(...v):null;tiles[key].value.textContent=Number.isFinite(totals[key])?(key==='gymGain'?'+':'')+fmt(totals[key]):'--'}
  chart.replaceChildren();fsVisualBars(chart,'Captured energy use',[['Gym energy',totals.gymEnergy,'#4ade80'],['Attack energy',totals.attackEnergy,'#f87171']],v=>fmt(v)+' E');
  itemSources.replaceChildren();
  const groups=new Map();
  for(const source of [a?.items||[],b?.items||[]])for(const item of source){
   const name=String(item.label||'Unknown item'),key=name.toLowerCase(),x=groups.get(key)||{name,personal:null,faction:null,unknown:null,armory:null,public:null};
   for(const k of ['personal','faction','unknown'])if(Number.isFinite(item[k]))x[k]=Math.max(x[k]??0,item[k]);groups.set(key,x);
  }
  for(const item of b?.armory?.items||[]){const name=String(item.name),key=name.toLowerCase(),x=groups.get(key)||{name,personal:null,faction:null,unknown:null,armory:null,public:null};x.armory=item.faction;x.public=item.public;groups.set(key,x)}
  for(const x of groups.values()){const row=make('section',null,itemSources,'fs-activity-source-card');make('h4',x.name,row);const evidence=[['Own log',x.personal],['Faction log',x.faction],['Unknown source',x.unknown],['Armory use',x.armory],['Public total',x.public]].filter(v=>Number.isFinite(v[1])).map(([label,value])=>[label,fmt(value)]);if(evidence.length)fsReadableMetrics(row,evidence);else make('p','No confirmed source',row,'sx-caption');}
  if(!groups.size)make('p','No item source evidence captured yet.',itemSources,'sx-caption');
  make('p','Log and armory evidence may overlap. Withdrawals are not consumption; no unknown source is automatically labelled personal.',itemSources,'sx-caption');
  // Timelines deduplicate by source event ID; totals use the highest captured subtotal, never add overlapping sources.
  rows=[...new Map([...(b?.timeline||[]),...(a?.timeline||[])].map(e=>[e.id,e])).values()].sort((a,b)=>b.at-a.at);drawHours();draw();
  sync.textContent=(local?'Personal logs captured':'Personal log unavailable')+' / '+(b?.health?.at?'Server last checked '+stamp(b.health.at):activityConsentFor(player)?'Server activity not yet verified':'Sharing off')+' / Captured totals may be incomplete';
 };
 let local=null,server=null;
 memberActivityView={live:()=>fresh()&&parent.isConnected,update:d=>{local=d;render(local,server)}};
 void readOwnItemUsage(days,player,yesterday).then(d=>{local=d;render(local,server)}).catch(()=>render(local,server));
 if(activityConsentFor(player)&&days<=30)void v3('activity?days='+days+(yesterday?'&period=yesterday':'')).then(d=>{server=d;render(local,server)}).catch(()=>render(local,server));
}
function memberAlertText(o,resources,now=Date.now()){
 if(!o||o.absent||!['training','peace'].includes(o.phase))return '';
 const fields=(o.fields||[]).filter(f=>f.target>0&&!f.met),x=fields.find(f=>f.key==='xanax');
 if(x&&Number.isFinite(x.actual)&&Number.isFinite(resources?.drugReadyAt)&&resources.drugReadyAt<=now)return 'Drug cooldown ready; Xanax target outstanding.';
 if(fields.length&&tctResetAt(now)-now<=3600000)return 'Less than one hour until daily reset; '+fields.length+' targets not yet confirmed.';
 return '';
}
function chooseNextAction(o,resources){
 const phase=o?.phase||'unknown',fields=o?.fields||[],get=k=>fields.find(f=>f.key===k&&f.target>0),remaining=k=>{const f=get(k);return f&&Number.isFinite(f.actual)&&!f.met?Math.max(0,f.target-f.actual):null};
 if(o?.absent)return {title:showAbsenceApprovals?'Approved absence':'Objectives paused',detail:'No ranked targets today.',route:'faction'};
 if(phase==='war'||phase==='preparation')return {title:phase==='war'?'Review your war orders':'Prepare for war',detail:'Follow leadership instructions. Do not spend stacked energy on gym targets.',route:'war'};
 if(phase==='recovery')return {title:'Review recovery instructions',detail:'Check the faction plan before spending resources.',route:'faction'};
 if(!['peace','training'].includes(phase))return {title:'Check current faction phase',detail:'Training instructions are not verified yet.',route:'faction'};
 if(remaining('xanax')>0&&Number.isFinite(resources?.drugReadyAt)&&resources.drugReadyAt<=Date.now())return {title:'Review your next Xanax',detail:remaining('xanax')+' remaining / drug cooldown ready. Check energy stacking and inventory first.',route:'inventory'};
 if(remaining('gym')>0&&resources?.energy?.current>=5)return {title:'Train available energy',detail:fmt(remaining('gym'))+' E remaining against target. Review your gym plan.',route:'gym'};
 if(remaining('energyRefill')>0)return {title:'Review energy refill',detail:'Daily refill not recorded as used. Check available points and energy first.',route:'points'};
 if(remaining('nerveRefill')>0)return {title:'Review nerve refill',detail:'Daily nerve refill still outstanding.',route:'points'};
 if(remaining('hits')>0)return {title:'Review attack objective',detail:remaining('hits')+' wins remaining; choose a suitable target manually.',route:'faction'};
 if(fields.length&&fields.every(f=>f.met))return {title:'Daily targets complete',detail:'Check tomorrow and any leadership instructions.',route:'faction'};
 return {title:'Review remaining objectives',detail:'Unknown evidence is not a missed target.',route:'faction'};
}
function renderMemberCoach(parent,data,fresh){
 const card=make('div',null,parent,'sx-card fs-member-summary fs-coach-card'),title=make('div','YOUR NEXT ACTION',card,'sx-caption'),headline=make('strong','Reading your progress...',card,'fs-summary-value'),desc=make('p','',card,'sx-caption'),links=make('div',null,card,'fs-coach-actions');
 let resources=null,last=0;
 function draw(){
  if(!fresh()||!card.isConnected)return;
  const plan=chooseNextAction(data,resources);headline.textContent=plan.title;desc.textContent=plan.detail;links.replaceChildren();
  if(plan.route==='war'&&allowedFeature('war'))button('Open war orders',links,()=>{ordersBox.open=true;refresh.scrollIntoView({block:'center'});void load(true)},'sx-primary');
  else if(['inventory','gym','points'].includes(plan.route))link(({inventory:'Open inventory',gym:'Open gym',points:'Open points building'})[plan.route],({inventory:'item.php',gym:'gym.php',points:'points.php'})[plan.route],links);
  if(memberPref('alerts')){const alert=memberAlertText(data,resources);if(alert)make('p',alert,links,'sx-warn')}
 }
 if(data.instructions?.length)fsReadableNotes(card,'Leadership instructions',data.instructions);
 draw();
 const tick=()=>{if(!fresh()||!card.isConnected)return false;const now=Date.now();if(resourceCache?.player===identity.id&&now-resourceCache.at<180000){resources=resourceCache;const ready=resources.drugReadyAt<=now,key=resources.at+':'+ready+':'+Math.floor(now/60000);if(last!==key){last=key;draw()}}else if(resources){resources=null;draw()}return true};
 void readLiveResources(identity.id).then(r=>{if(fresh()){resources=r;draw()}}).catch(()=>{});
 memberCoachView={tick,draw};
}
let memberCoachView=null,memberLogView=null,memberActivityView=null;
function renderTomorrowBrief(parent,plan){
 const card=make('div',null,parent,'sx-card fs-member-summary');make('div','TOMORROW / 00:00 TCT',card,'sx-caption');
 const phase=make('strong',plan?phaseName(plan.phase):'Awaiting schedule',card,'fs-summary-value');phase.style.color=phaseColor(plan?.phase);
 if(!plan){make('p','Server schedule not available.',card,'sx-caption');return}
 if(plan.absent&&showAbsenceApprovals)make('p','Approved absence',card,'sx-good');
 const training=['training','peace'].includes(plan.phase);
 if(!training)make('p','Training targets paused. Follow leadership instructions.',card,'sx-warn');
 if(!plan.targets)make('p','Detailed targets are awaiting the updated faction server.',card,'sx-caption');
 for(const [k,label] of [['gym','Gym energy'],['xanax','Xanax'],['energyRefill','Energy refill'],['nerveRefill','Nerve refill'],['hits','Attack wins']])if((training||k==='hits')&&Number.isFinite(plan.targets?.[k])&&plan.targets[k]>0){const row=make('div',null,card,'sx-row');make('span',label,row);make('strong',fmt(plan.targets[k]),row,'sx-accent')}
 if(plan.instructions?.length)fsReadableNotes(card,'Leadership instructions',plan.instructions);
 make('p','Planned targets may change if war status changes.',card,'sx-caption');
}
let ocDays=7,ocView='active',ocReadinessView=null;
function ocSnapshotFresh(data,now=Date.now()/1000){return data.fresh===true&&Number.isFinite(data.activeAt)&&now-data.activeAt>=0&&now-data.activeAt<=1800;}
function ocReadiness(crime,data,now=Date.now()/1000){
 const slots=Array.isArray(crime.slots)?crime.slots:[],occupied=slots.filter(s=>s.occupied===true).length,open=slots.filter(s=>s.occupied===false).length,unknown=slots.length-occupied-open,missing=slots.filter(s=>s.item&&s.occupied===true&&s.available===false).length,unknownItems=slots.filter(s=>s.item&&s.occupied===true&&s.available!==true&&s.available!==false).length;
 const status=String(crime.status||'').toLowerCase(),fresh=ocSnapshotFresh(data,now),expired=Number.isFinite(crime.expires)&&crime.expires<=now;
 const ready=fresh&&!expired&&status==='planning'&&Number.isFinite(crime.ready)&&crime.ready<=now&&slots.length>0&&occupied===slots.length&&missing===0&&unknownItems===0;
 const state=!fresh?'stale':expired?'expired':ready?'ready':open?'open':missing?'missing':unknown||unknownItems||!slots.length?'unknown':status==='planning'&&Number.isFinite(crime.ready)&&crime.ready>now?'waiting':'review';
 return {state,ready,open,occupied,unknown,missing,unknownItems,slots:slots.length,blocked:fresh&&!expired&&(missing>0||unknown>0||unknownItems>0||!slots.length)};
}
function ocReadinessSignature(data,now=Date.now()/1000){return JSON.stringify([ocSnapshotFresh(data,now),...(data.crimes||[]).map(c=>ocReadiness(c,data,now).state)]);}
function ocSuccessRate(row){return Number.isSafeInteger(row.completed)&&row.completed>0&&Number.isSafeInteger(row.success)&&row.success>=0&&row.success<=row.completed?row.success/row.completed:null;}
function ocHistoryCompare(a,b,key,reverse=false){const metric=r=>key==='rate'?ocSuccessRate(r):r[key],x=metric(a),y=metric(b),ax=Number.isFinite(x),by=Number.isFinite(y);return ax!==by?(ax?-1:1):ax&&x!==y?(reverse?x-y:y-x):String(a.name).localeCompare(String(b.name));}
function fsOCDistribution(parent,label,entries,total){
 const block=make('div',null,parent,'fs-oc-distribution-block');make('strong',label,block);
 const valid=Number.isFinite(total)&&total>0&&entries.every(e=>Number.isFinite(e[1])&&e[1]>=0)&&entries.reduce((n,e)=>n+e[1],0)===total;
 if(valid){const bar=make('div',null,block,'fs-prize-segments');bar.setAttribute('aria-hidden','true');for(const [,n,colour] of entries){const segment=make('span',null,bar);segment.style.width=(100*n/total)+'%';segment.style.background=colour;}}
 const grid=make('div',null,block,'fs-prize-grid');for(const [name,n,colour] of entries){const cell=make('div',null,grid,'fs-prize-place');cell.style.setProperty('--fs-prize-colour',colour);make('small',name,cell);make('strong',fmt(n),cell);}
 make('small',Number.isFinite(total)?fmt(total)+' total captured records':'Total unknown',block,'sx-caption');
}
function renderOCIntel(parent,data,fresh){
 if(data?.version!==1||!Array.isArray(data.crimes)){make('p','OC reporting requires the updated Worker.',parent,'sx-caption');return}
 const summary=data.summary||{},people=new Map((data.members||[]).map(m=>[m.id,m])),when=n=>Number.isFinite(n)?stamp(n*1000):'Unknown';
 const grid=make('div',null,parent,'fs-operation-metrics fs-oc-overview'),snapshot=make('p','',parent,'sx-caption fs-operation-status');
 if(data.health!=='ok')make('p',data.health==='permission_required'?'Collector key needs faction crimes access.':'OC collector status: '+data.health,parent,'sx-warn');
 if(data.partial)make('p','Active crime list may be incomplete. Missing entries are not proof of availability.',parent,'sx-caption');
 const tabs=make('div',null,parent,'sx-tabs fs-operation-tabs fs-oc-nav'),buttons=[],body=make('div',null,parent,'fs-oc-body');
 const go=key=>{if(!fresh()||ocView===key)return;ocView=key;search.value='';draw()};
 for(const [key,label] of [['active','Active crimes'],['ready','Ready'],['open','Open positions'],['blocked','Review'],['members','Members'],['history','History'],['roles','Role history']])buttons.push([key,button(label,tabs,()=>go(key))]);
 const tiles=new Map();for(const [label,color,mode] of [['Recruiting','#38bdf8','active'],['Planning','#38bdf8','active'],['Ready to review','#4ade80','ready'],['Open slots','#fbbf24','open'],['Missing items','#fbbf24','blocked'],['Not in OC','#a78bfa','members']]){const t=operationMetric(grid,label,'--',color,()=>go(mode));tiles.set(label,{...t,mode});}
 const ocChart=make('section',null,parent,'fs-oc-charts');parent.insertBefore(ocChart,tabs);const chartBody=make('div',null,ocChart);
 const search=make('input',null,parent);search.type='search';search.placeholder='Crime, role or member';search.autocomplete='off';search.setAttribute('aria-label','Find OC crime, role or member');search.style.width='100%';
 // Keep the search above the results, not below a long list.
 parent.insertBefore(search,body);
 const memberFilter=caseSelect(parent,'Participation',[['all','Everyone'],['in','In OC'],['out','Not in OC'],['unknown','Unknown']],'all');parent.insertBefore(memberFilter.parentElement,body);
 const count=make('p','',parent,'sx-caption');count.setAttribute('role','status');parent.insertBefore(count,body);
 let historySort='completed',roleSort='lastAt',historyReverse=false,roleReverse=false;const openCrimes=new Set();
 const name=id=>people.get(id)?.name||'#'+id;
 function draw(){
  if(!fresh())return;
  for(const card of body.querySelectorAll('details[data-crime-id]')){if(card.open)openCrimes.add(card.dataset.crimeId);else openCrimes.delete(card.dataset.crimeId);}body.replaceChildren();for(const [k,b] of buttons)b.setAttribute('aria-pressed',String(k===ocView));
  const at=Date.now()/1000,liveSnapshot=ocSnapshotFresh(data,at),models=new Map(data.crimes.map(c=>[c,ocReadiness(c,data,at)]));
  snapshot.textContent=data.activeAt?'OC snapshot '+when(data.activeAt)+(liveSnapshot?'':' / stale'):'Awaiting first OC scan';snapshot.className='fs-operation-status fs-oc-snapshot '+(liveSnapshot?'sx-caption':'sx-warn');snapshot.dataset.state=liveSnapshot?'fresh':'unknown';
  const valid=data.crimes.filter(c=>models.get(c).state!=='expired');const values={'Recruiting':summary.recruiting,'Planning':summary.planning,'Ready to review':valid.filter(c=>models.get(c).ready).length,'Open slots':valid.reduce((n,c)=>n+models.get(c).open,0),'Missing items':valid.reduce((n,c)=>n+models.get(c).missing,0),'Not in OC':summary.unassigned};
  for(const [label,t] of tiles){const value=liveSnapshot||label==='Not in OC'?values[label]:null;t.value.textContent=fmt(value);t.card.dataset.unknown=String(!Number.isFinite(value));t.card.setAttribute('aria-pressed',String(t.mode===ocView));}
  chartBody.replaceChildren();
  const chart=make('section',null,chartBody,'fs-visual-board fs-oc-distribution');make('h3','OC participation & readiness',chart);const pair=make('div',null,chart,'fs-responsive-chart-pair');
  const peopleRows=Array.isArray(data.members)?data.members:null;
  if(peopleRows){const inOC=peopleRows.filter(m=>m.oc===true).length,outOC=peopleRows.filter(m=>m.oc===false).length,unknown=peopleRows.length-inOC-outOC;
   fsOCDistribution(pair,'Recorded member participation',[['In OC',inOC,'#4ade80'],['Not in OC',outOC,'#fbbf24'],['Unknown',unknown,'#94a3b8']],peopleRows.length);
  }else make('p','Member participation unavailable',pair,'sx-caption');
  const slots=valid.reduce((n,c)=>n+models.get(c).slots,0),filled=valid.reduce((n,c)=>n+models.get(c).occupied,0),open=values['Open slots'],unknownSlots=valid.reduce((n,c)=>n+models.get(c).unknown,0);
  if(liveSnapshot)fsOCDistribution(pair,'Captured crime positions',[['Filled',filled,'#38bdf8'],['Open',open,'#fbbf24'],['Unknown',unknownSlots,'#94a3b8']],slots);
  else make('p','Crime positions unavailable until a fresh scan. Recorded member participation may be stale.',pair,'sx-warn');
  make('small','Ready crimes may also be counted as planning. Participation does not establish eligibility or suitable CPR.',chart,'sx-caption');
  memberFilter.parentElement.hidden=ocView!=='members';count.textContent='';
  const q=search.value.trim().toLowerCase(),matches=(...v)=>v.some(x=>String(x??'').toLowerCase().includes(q));
  if(ocView==='members'){
   make('h3','Member OC status',body);
   const shown=(data.members||[]).filter(m=>matches(m.name,m.id)&&(memberFilter.value==='all'||(memberFilter.value==='in'?m.oc===true:memberFilter.value==='out'?m.oc===false:m.oc!==true&&m.oc!==false))).sort((a,b)=>Number(b.oc===false)-Number(a.oc===false)||a.name.localeCompare(b.name));
   count.textContent=shown.length+' / '+(data.members||[]).length+' members';if(!shown.length)make('p','No matching members.',body,'sx-caption');
   for(const m of shown){
    const row=make('div',null,body,'sx-row fs-oc-member fs-scan-flat');row.style.setProperty('--fs-scan-colour',m.oc===true?'#4ade80':m.oc===false?'#fbbf24':'#94a3b8');const left=make('div',null,row);link(m.name,'/profiles.php?XID='+m.id,left);circleMemberButton(left,m.id,'circle_oc',fresh,'Intel');
    make('p',[m.status,m.actionStatus].filter(Boolean).join(' / '),left,'sx-caption');
    const status=make('strong',m.oc===true?'In OC':m.oc===false?'Not in OC':'Unknown',row,'fs-oc-participation');status.dataset.tone=m.oc===true?'good':m.oc===false?'warn':'unknown';
   }
   make('p','Not in OC does not guarantee eligibility, availability or suitable CPR.',body,'sx-caption');return;
  }
  if(ocView==='history'||ocView==='roles'){
   make('p','Historical outcomes / '+data.days+' days / '+(data.historyAt?'last scan '+when(data.historyAt):'not collected'),body,'sx-caption');
   make('p','Captured records only; latest completed-crime page is bounded and earlier history may be incomplete.',body,'sx-caption');
   if(ocView==='history'){
    const g=make('div',null,body,'fs-member-grid');memberTile(g,'Completed',data.historyAt?fmt(summary.completed):'--','#38bdf8');memberTile(g,'Successful',data.historyAt?fmt(summary.success):'--','#4ade80');memberTile(g,'Gross rewards',Number.isFinite(summary.money)?'$'+fmt(summary.money):'--','#a78bfa','Before payouts');memberTile(g,'Respect',fmt(summary.respect),'#38bdf8');
    const rows=(data.history||[]).filter(c=>matches(c.name,c.level)).sort((a,b)=>ocHistoryCompare(a,b,historySort,historyReverse));count.textContent=rows.length+' crime types';
    if(data.historyAt){const outcome=make('div',null,body,'fs-visual-ring-grid');const known=Number.isFinite(summary.completed)&&Number.isFinite(summary.success)&&summary.completed>0&&summary.success>=0&&summary.success<=summary.completed;warVisualMeasure(outcome,'Captured success rate',known?summary.success:null,known?summary.completed:null,known?Math.round(100*summary.success/summary.completed)+'%':'Unknown','#4ade80');const top=rows.filter(c=>Number.isFinite(c.money)&&c.money>=0).sort((a,b)=>b.money-a.money).slice(0,5);if(top.length)fsVisualBars(body,'Top gross rewards by crime type',top.map(c=>[c.name,c.money,'#38bdf8']),v=>String.fromCharCode(36)+fmt(v));}
    const wrap=mobileTableWrap(body,'Organised crime historical outcomes'),table=make('table',null,wrap,'fs-roster-table fs-wide-table fs-roster-compare'),head=make('tr',null,make('thead',null,table));
    for(const [key,label] of [['name','Crime'],['level','Level'],['completed','Completed'],['success','Successes'],['rate','Success rate'],['money','Gross reward']]){const th=make('th',null,head);if(key==='name'){th.textContent=label;continue}button(label+(historySort===key?' *':''),th,()=>{if(fresh()){historyReverse=historySort===key?!historyReverse:false;historySort=key;draw()}});}
    const tbody=make('tbody',null,table);for(const c of rows){const row=make('tr',null,tbody),rate=ocSuccessRate(c);for(const value of [c.name,fmt(c.level),fmt(c.completed),fmt(c.success),rate===null?'--':(rate*100).toFixed(1)+'%',Number.isFinite(c.money)?'$'+fmt(c.money):'--'])make('td',value,row);}
    if(!rows.length)make('p','No matching historical crime records.',body,'sx-caption');
   }else{
    const rows=(data.memberHistory||[]).filter(r=>matches(name(r.player),r.player,r.name,r.role)).sort((a,b)=>ocHistoryCompare(a,b,roleSort,roleReverse));count.textContent=rows.length+' member-role records';
    const wrap=mobileTableWrap(body,'Historical member role outcomes'),table=make('table',null,wrap,'fs-roster-table fs-wide-table fs-roster-compare'),head=make('tr',null,make('thead',null,table));
    for(const [key,label] of [['player','Member'],['role','Crime / role'],['completed','Completed'],['rate','Success rate'],['lastCPR','Past CPR'],['lastAt','Observed']]){const th=make('th',null,head);if(key==='player'||key==='role'){th.textContent=label;continue}button(label+(roleSort===key?' *':''),th,()=>{if(fresh()){roleReverse=roleSort===key?!roleReverse:false;roleSort=key;draw()}});}
    const tbody=make('tbody',null,table);for(const r of rows){const row=make('tr',null,tbody),member=make('td',null,row),rate=ocSuccessRate(r);link(name(r.player),'/profiles.php?XID='+r.player,member);if(people.has(r.player))circleMemberButton(member,r.player,'circle_oc',fresh,'Intel');for(const value of [r.name+' / '+r.role,fmt(r.completed),rate===null?'--':(rate*100).toFixed(1)+'%',Number.isFinite(r.lastCPR)?r.lastCPR+'%':'--',when(r.lastAt)])make('td',value,row);}
    if(!rows.length)make('p','No matching historical role records.',body,'sx-caption');
    make('p','Past role CPR is evidence of a previous assignment, not a current success probability or recommendation for an empty slot.',body,'sx-caption');
   }return;
  }
  const crimes=data.crimes.filter(c=>{const v=models.get(c);return matches(c.name,c.id,...c.slots.map(s=>s.role),...c.slots.filter(s=>s.player).map(s=>name(s.player)))&&(ocView==='ready'?v.ready:ocView==='open'?liveSnapshot&&v.state!=='expired'&&v.open>0:ocView==='blocked'?v.blocked:true)}).sort((a,b)=>Number(models.get(b).ready)-Number(models.get(a).ready)||(a.ready??Infinity)-(b.ready??Infinity)||b.level-a.level);
  count.textContent=crimes.length+' / '+data.crimes.length+' captured crimes';if(!liveSnapshot&&ocView!=='active')make('p','Refresh for a current readiness or open-slot assessment.',body,'sx-warn');
  const states={ready:'Ready to review',open:'Open positions',missing:'Missing items',unknown:'Evidence incomplete',waiting:'Planning timer',review:'Review status',expired:'Expired',stale:'Stale snapshot'};
  for(const c of crimes){
   const card=make('details',null,body,'sx-card fs-member-detail fs-oc-card'),h=make('summary',null,card),line=make('div',null,h,'fs-oc-title');make('strong',c.name,line);const v=models.get(c);card.dataset.state=v.state;make('span',states[v.state],line,'fs-oc-state '+(v.ready?'sx-good':['open','missing','unknown','expired','stale'].includes(v.state)?'sx-warn':'sx-caption'));
   card.dataset.crimeId=String(c.id);card.open=openCrimes.has(card.dataset.crimeId);const overview=make('div',null,h,'fs-oc-card-metrics');for(const [label,value,tone] of [['Level',fmt(c.level),'normal'],['Filled',v.occupied+' / '+v.slots,'normal'],['Open',fmt(v.open),v.open?'warn':'normal'],['Missing items',fmt(v.missing),v.missing?'warn':'normal']]){const cell=make('div',null,overview);make('span',label,cell,'sx-caption');const number=make('strong',value,cell);number.dataset.tone=tone;}if(v.unknown+v.unknownItems)make('p',fmt(v.unknown+v.unknownItems)+' unknown checks',h,'sx-warn');
   if(v.slots>0){const bar=make('div',null,h,'fs-oc-slotbar');bar.setAttribute('aria-label',v.occupied+' filled, '+v.open+' open, '+v.unknown+' unknown');bar.setAttribute('role','img');for(const [n,color] of [[v.occupied,'#38bdf8'],[v.open,'#fbbf24'],[v.unknown,'#526176']]){const seg=make('span',null,bar);seg.style.width=(100*n/v.slots)+'%';seg.style.background=color;}}
   const timing=make('div',null,h,'fs-oc-timing');make('span','Scheduled ready',timing,'sx-caption');make('strong',when(c.ready),timing);
   card.ontoggle=()=>{if(!card.open||!fresh()||card.childElementCount>1)return;const content=make('div',null,card);
    for(const s of c.slots){const row=make('div',null,content,'sx-row fs-oc-role'),left=make('div',null,row);row.dataset.occupancy=s.player?'filled':s.occupied===false?'open':'unknown';make('strong',s.role,left);if(s.player){link(name(s.player),'/profiles.php?XID='+s.player,left);if(people.has(s.player))circleMemberButton(left,s.player,'circle_oc',fresh,'Intel');}else make('p',s.occupied===false?'Open slot':'Occupancy unknown',left,'sx-caption');if(s.item){const item=make('div',null,left,'fs-oc-item-check');make('small','Item #'+s.item,item,'sx-caption');make('strong',s.available===true?'Available':s.available===false?'Missing':'Unknown',item,s.available===true?'sx-good':s.available===false?'sx-warn':'sx-caption');}const cpr=make('div',null,row,'fs-oc-cpr');const number=make('strong',Number.isFinite(s.cpr)?s.cpr+'%':'--',cpr);number.dataset.tone=Number.isFinite(s.cpr)?'normal':'unknown';make('span','Recorded CPR',cpr,'sx-caption')}
    make('p','Expiry: '+when(c.expires),content,'sx-caption');
   };if(card.open)card.ontoggle();
  }
  if(!crimes.length)emptyState(body,'No matching captured crimes','Try a different view or search. Missing records are not confirmed zero.');
  fsReadableNotes(body,'Ready to review',['Planning timer has passed.','All slots are filled.','Required items are reported available.','Torn remains authoritative; no automatic join or execution.']);
 }
 search.oninput=draw;memberFilter.onchange=draw;draw();
 let lastSignature=ocReadinessSignature(data);
 ocReadinessView={tick:()=>{if(!fresh()||!parent.isConnected)return false;const next=ocReadinessSignature(data);if(next!==lastSignature){lastSignature=next;draw()}return true}};
}
let resourcePeriod=1;
function resourceValuation(items,prices){
 const v={faction:null,personal:null,priced:0,unpriced:0,unknown:0,factionUnits:0,personalUnits:0,factionPriced:0,personalPriced:0};
 for(const i of items){
  const p=prices[i.key],n=i.personal+i.faction;
  v.factionUnits+=i.faction;v.personalUnits+=i.personal;v.unknown+=i.unknown;
  if(Number.isFinite(p)&&p>=0){v.priced+=n;v.factionPriced+=i.faction;v.personalPriced+=i.personal;if(i.faction>0)v.faction=(v.faction??0)+i.faction*p;if(i.personal>0)v.personal=(v.personal??0)+i.personal*p}
  else v.unpriced+=n;
 }
 return v;
}
function resourceItemCompare(a,b,key,prices){const name=()=>String(a.label).localeCompare(String(b.label));if(key==='name')return name();const value=i=>key==='units'?i.faction+i.personal:resourceValuation([i],prices)[key],x=value(a),y=value(b),knownX=Number.isFinite(x),knownY=Number.isFinite(y);return knownX!==knownY?(knownX?-1:1):knownX&&x!==y?y-x:name();}
function resourceMemberRows(members,prices){
 return members.map(m=>({member:m,value:resourceValuation(m.items||[],prices)}));
}
function resourceRowMatches(row,filter){
 const v=row.value;return filter==='all'||(filter==='faction'?v.factionUnits>0:filter==='personal'?v.personalUnits>0:filter==='unpriced'?v.unpriced>0:filter==='unknown'?v.unknown>0:filter==='no-records'?v.factionUnits+v.personalUnits+v.unknown===0:false);
}
function resourceCompareRows(a,b,key,reverse=false){
 const name=()=>String(a.member.name).localeCompare(String(b.member.name))||a.member.id-b.member.id;
 if(key==='name')return (reverse?-1:1)*name();
 const metric=r=>key==='gym'?r.member.gymGain:key==='hits'?r.member.hits:key==='warHits'?r.member.warHits:r.value[key];
 const x=metric(a),y=metric(b),ax=Number.isFinite(x),by=Number.isFinite(y);
 return ax!==by?(ax?-1:1):ax&&x!==y?(reverse?x-y:y-x):name();
}
function resourceSpikes(daily,now=Date.now()){
 const today=Math.floor(now/86400000)*86400000,complete=daily.filter(d=>d.armoryComplete&&d.day<today).sort((a,b)=>a.day-b.day);
 const latest=complete.find(d=>d.day===today-86400000);
 if(!latest)return [];
 const history=complete.filter(d=>d.day<latest.day);
 if(history.length<3)return [];
 const use=(d,key)=>(d.items||[]).find(i=>i.key===key)?.armory??null;
 const flags=[];
 // Compare explicitly recorded armory quantities only, never merged logs
 // or partial days. Absent item rows have no confirmed zero.
 for(const item of latest.items||[]){
  const qty=use(latest,item.key),samples=history.map(d=>use(d,item.key)).filter(v=>Number.isFinite(v)&&v>0).sort((a,b)=>a-b);
  if(!Number.isFinite(qty)||samples.length<3)continue;
  const middle=Math.floor(samples.length/2),median=samples.length%2?samples[middle]:(samples[middle-1]+samples[middle])/2;
  if(qty>=median*2&&qty>=median+3)flags.push({label:item.label,qty,median,days:samples.length});
 }
 return flags;
}
function renderFactionResources(parent,data,fresh){
 if(data?.version!==1||!Array.isArray(data.members)){make('p','Resource reporting requires the updated Worker.',parent,'sx-caption');return}
 const storageKey='factionstaxx-resource-prices-'+identity.id,prices=Object.create(null),overrides=Object.create(null),market=Object.create(null);
 const marketAge=Date.now()-Number(data.market?.at);
 if(Number.isFinite(data.market?.at)&&marketAge>=0&&marketAge<=7*86400000)for(const [k,v] of Object.entries(data.market?.prices||{}))if(Number.isFinite(v)&&v>0)market[k]=v;
 Object.assign(prices,market);
 try{const saved=JSON.parse(localStorage.getItem(storageKey)||'{}');for(const [k,v] of Object.entries(saved))if(Number.isFinite(v)&&v>=0&&v<=1e12){overrides[k]=v;prices[k]=v}}catch{}
 const members=data.members,items=new Map();
 for(const m of members)for(const i of m.items||[]){const a=items.get(i.key)||{key:i.key,label:i.label,personal:0,faction:0,unknown:0};for(const k of ['personal','faction','unknown'])a[k]+=i[k];items.set(i.key,a)}
 const all=[...items.values()].sort((a,b)=>b.faction+b.personal-a.faction-a.personal),money=n=>Number.isFinite(n)?'$'+fmt(n):'--';
 const sumKnown=(key)=>{const known=members.filter(m=>Number.isFinite(m[key]));return known.length?known.reduce((n,m)=>n+m[key],0):null};
 make('h3','Resource & expenditure intelligence',parent);
 make('p',tctDate(data.from)+' to '+tctDate(data.to)+' TCT',parent,'sx-caption');
 const feedCoverage=make('section',null,parent,'fs-visual-board fs-resource-feed');make('h3','Collection coverage',feedCoverage);
 for(const [label,value] of [['Armory days',data.armoryDays],['Combat days',data.combatDays]]){const line=make('div',null,feedCoverage,'fs-visual-line');make('span',label,line);make('strong',Number.isFinite(value)&&Number.isFinite(data.days)?fmt(value)+' / '+fmt(data.days):'Unknown',line);fsVisualTrack(line,value,data.days,'#38bdf8');}
 make('small','Complete feed days, not a measure of individual contribution.',feedCoverage,'sx-caption');
 const summary=make('div',null,parent,'fs-member-grid fs-resource-overview');
 const coverage=make('div',null,parent,'fs-resource-coverage'),costChart=make('div',null,parent);
 const pricing=make('details',null,parent,'sx-card');make('summary','Estimated unit prices (Torn dollars)',pricing);
 fsReadableMetrics(pricing,[['Market price cache',Object.keys(market).length?stamp(data.market.at):'Awaiting catalogue'],['Price age',Object.keys(market).length?(marketAge>86400000?'Older than 24h':'Within 24h'):'Unknown']]);
 fsReadableNotes(pricing,'Valuation rules',['Manual overrides take priority.','Historical periods use current cached prices, not purchase prices.']);
 const priceStatus=make('p','',pricing,'sx-caption'),priceList=make('div',null,pricing);priceStatus.setAttribute('role','status');
 pricing.ontoggle=()=>{
  if(!pricing.open||!fresh()||priceList.childElementCount)return;
  for(const i of all){
   const row=make('label',null,priceList,'sx-row');make('span',i.label,row);
   const input=make('input',null,row);input.type='number';input.min='0';input.max='1000000000000';input.step='1';input.placeholder=Number.isFinite(market[i.key])?String(market[i.key]):'Unpriced';input.value=Number.isFinite(overrides[i.key])?String(overrides[i.key]):'';input.style.width='120px';
   input.onchange=()=>{if(!fresh())return;const value=input.value.trim(),n=Number(value);if(value&&(!Number.isFinite(n)||n<0||n>1e12)){input.value=prices[i.key]??'';priceStatus.textContent='Invalid unit price.';return}if(value){overrides[i.key]=n;prices[i.key]=n}else{delete overrides[i.key];if(Number.isFinite(market[i.key]))prices[i.key]=market[i.key];else delete prices[i.key]}try{localStorage.setItem(storageKey,JSON.stringify(overrides));priceStatus.textContent='Saved on this device.'}catch{priceStatus.textContent='Price retained for this page only.'}draw()};
  }
 };
 const prefs=fsViewState('faction-resources',()=>({mode:'items',query:'',itemSort:'units',layout:'table',reverse:false}));const mode={value:prefs.mode},modeTabs=make('div',null,parent,'sx-tabs fs-operation-tabs'),modeButtons=[];modeTabs.setAttribute('role','group');modeTabs.setAttribute('aria-label','Resource views');for(const [key,label] of [['items','Items'],['members','Members'],['trends','Trends'],['former','Former members']])modeButtons.push([key,button(label,modeTabs,()=>{if(fresh()){mode.value=key;search.value='';draw()}})]);
 const search=make('input',null,parent);search.type='search';search.placeholder='Find item or member';search.autocomplete='off';search.setAttribute('aria-label','Find resource item or member');search.style.width='100%';
 const searchUI=fsSearchControl(search);const itemSortBar=make('div',null,parent,'sx-tabs fs-resource-sort'),itemSortButtons=[];let itemSort=prefs.itemSort;for(const [key,label] of [['units','Most used'],['faction','Faction cost'],['personal','Own cost'],['name','Name']])itemSortButtons.push([key,button(label,itemSortBar,()=>{if(fresh()&&itemSort!==key){itemSort=key;draw()}})]);itemSortBar.setAttribute('role','group');itemSortBar.setAttribute('aria-label','Sort resource items');
 const filterGrid=make('div',null,parent,'fs-operation-filters');const sort=caseSelect(filterGrid,'Sort members by',[['faction','Estimated faction cost'],['personal','Estimated personal cost'],['factionUnits','Faction units'],['personalUnits','Personal units'],['unpriced','Unpriced units'],['unknown','Unknown source'],['gym','Captured gym gain'],['hits','Observed hits'],['warHits','War hits'],['name','Name A-Z']],'faction');
 const filter=caseSelect(filterGrid,'Member evidence',[['all','Everyone'],['faction','Faction-funded use'],['personal','Personal use'],['unpriced','Unpriced sourced units'],['unknown','Unknown-source use'],['no-records','No captured item use']],'all');
 const controls=make('div',null,parent,'sx-tabs');let memberLayout=prefs.layout,reverse=prefs.reverse;search.value=prefs.query;searchUI.update();fsBindSelects(prefs,{sort,filter});
 const tableButton=button('Compare table',controls,()=>{if(fresh()){memberLayout='table';draw()}}),cardButton=button('Member cards',controls,()=>{if(fresh()){memberLayout='cards';draw()}}),direction=button('Reverse sort',controls,()=>{if(fresh()){reverse=!reverse;draw()}});
 const reset=button('Clear filters',controls,()=>{if(!fresh())return;search.value='';filter.value='all';sort.value='faction';reverse=false;draw()});
 const memberOptions=fsCompactDetails(parent,'Member filters & layout',[filterGrid,controls]);
 const resourceEvidence=make('section',null,parent,'sx-card fs-resource-evidence');parent.insertBefore(resourceEvidence,modeTabs);make('h3','Resource evidence & totals',resourceEvidence);const funding=make('div',null,resourceEvidence,'fs-responsive-chart-pair');funding.append(costChart);const sourceChart=make('div',null,funding);resourceEvidence.append(coverage,summary);
 parent.insertBefore(pricing,modeTabs);
 const count=make('p','',parent,'sx-caption');count.setAttribute('role','status');
 const result=make('div',null,parent);
 function breakdown(host,i){
  const cost=resourceValuation([i],prices),row=make('div',null,host,'fs-resource-item'),left=make('div',null,row);
  make('strong',i.label,left);const sources=make('div',null,left,'fs-resource-sources');for(const [key,label] of [['faction','Faction'],['personal','Own'],['unknown','Unknown']]){const chip=make('span',label+' '+fmt(i[key]),sources);chip.dataset.source=key;}
  const right=make('div',null,row,'fs-resource-costs');for(const [key,label,color] of [['faction','Faction value','#7dd3fc'],['personal','Own value','#c4b5fd']]){const cell=make('div',null,right);make('span',label,cell,'sx-caption');const value=make('strong',money(cost[key]),cell);value.style.color=Number.isFinite(cost[key])?color:'#a6b9cb';}
  if(cost.unpriced)make('p',fmt(cost.unpriced)+' unpriced sourced units',right,'sx-warn');else if(Number.isFinite(overrides[i.key]))make('p','Manual value',right,'sx-caption');else if(Number.isFinite(market[i.key]))make('p','Torn market value',right,'sx-caption');
  const total=i.faction+i.personal;if(Number.isFinite(total)&&total>0&&Number.isFinite(i.faction)&&i.faction>=0&&Number.isFinite(i.personal)&&i.personal>=0){const mix=make('div',null,row,'fs-resource-mix');mix.setAttribute('aria-hidden','true');for(const [n,colour] of [[i.faction,'#38bdf8'],[i.personal,'#a78bfa']]){const seg=make('span',null,mix);seg.style.width=(100*n/total)+'%';seg.style.background=colour;}}
  
 }
 let summarySignature=null;
 function draw(){
  if(!fresh())return;searchUI.update();Object.assign(prefs,{mode:mode.value,query:search.value,itemSort,layout:memberLayout,reverse,sort:sort.value,filter:filter.value});
  const signature=JSON.stringify(prices);
  if(signature!==summarySignature){summarySignature=signature;
  const v=resourceValuation(all,prices);summary.replaceChildren();
  memberTile(summary,'Faction-funded units',fmt(v.factionUnits),'#38bdf8');memberTile(summary,'Personally funded units',fmt(v.personalUnits),'#a78bfa');
  memberTile(summary,'Unpriced sourced units',fmt(v.unpriced),'#fbbf24','Excluded from estimates');
  memberTile(summary,'Unknown-source uses',fmt(v.unknown),'#94a3b8','May overlap; not added to costs');
  memberTile(summary,'Armory points',fmt(sumKnown('armoryPoints')),'#38bdf8','Recorded separately');
  memberTile(summary,'Logged points',fmt(sumKnown('loggedPoints')),'#a78bfa','Funding unknown; may overlap');
  costChart.replaceChildren();const costs=fsVisualBars(costChart,'Estimated item expenditure',[['Faction-funded',v.faction,'#38bdf8'],['Personal',v.personal,'#a78bfa']],money);fsReadableMetrics(costs,[['Faction units priced',fmt(v.factionPriced)+' / '+fmt(v.factionUnits)],['Own units priced',fmt(v.personalPriced)+' / '+fmt(v.personalUnits)]]);
  sourceChart.replaceChildren();const sourceTotal=v.factionUnits+v.personalUnits;const sources=fsVisualBars(sourceChart,'Recorded item use by funding source',[['Faction',v.factionUnits,'#38bdf8'],['Personal',v.personalUnits,'#a78bfa']],fmt,sourceTotal);make('small','Unknown-source uses may overlap and are excluded from this comparison.',sources,'sx-caption');
  coverage.replaceChildren();const total=v.priced+v.unpriced,ratio=total>0?v.priced/total:null;const coverageHead=make('div',null,coverage,'sx-row');make('strong','Price coverage',coverageHead);make('strong',ratio===null?'Unknown':Math.round(ratio*100)+'%',coverageHead,ratio===1?'sx-good':'sx-caption');if(ratio!==null){const track=make('div',null,coverage,'fs-resource-coverage-track');const fill=make('span',null,track);fill.style.width=Math.max(0,Math.min(100,ratio*100))+'%';}make('p',fmt(v.priced)+' / '+fmt(total)+' sourced units priced. Unknown-source uses excluded.',coverage,'sx-caption');}
  itemSortBar.hidden=mode.value!=='items';for(const [key,b] of itemSortButtons)b.setAttribute('aria-pressed',String(itemSort===key));
  result.replaceChildren();for(const [key,b] of modeButtons)b.setAttribute('aria-pressed',String(key===mode.value));const memberMode=mode.value==='members';memberOptions.hidden=!memberMode;filterGrid.hidden=!memberMode;sort.parentElement.hidden=!memberMode;filter.parentElement.hidden=!memberMode;controls.hidden=!memberMode;searchUI.wrap.hidden=mode.value==='trends';count.textContent='';const q=search.value.trim().toLowerCase();
  tableButton.setAttribute('aria-pressed',String(memberLayout==='table'));cardButton.setAttribute('aria-pressed',String(memberLayout==='cards'));direction.setAttribute('aria-pressed',String(reverse));direction.textContent=reverse?'Reversed sort':'Default sort';
  reset.disabled=!q&&filter.value==='all'&&sort.value==='faction'&&!reverse;
  if(mode.value==='items'){const shown=all.filter(i=>i.label.toLowerCase().includes(q)).sort((a,b)=>resourceItemCompare(a,b,itemSort,prices));count.textContent=shown.length+' / '+all.length+' item types';
   const key=itemSort==='name'?'units':itemSort,metric=i=>key==='units'?i.faction+i.personal:resourceValuation([i],prices)[key];
   const top=shown.filter(i=>Number.isFinite(metric(i))).sort((a,b)=>metric(b)-metric(a)).slice(0,5);
   if(top.length)fsVisualBars(result,key==='units'?'Most used sourced items':key==='faction'?'Top estimated faction item values':'Top estimated personal item values',top.map(i=>[i.label,metric(i),key==='personal'?'#a78bfa':'#38bdf8']),key==='units'?fmt:money);
   if(shown.length){const legend=chartKey(result,[['Faction-funded','#38bdf8'],['Personally funded','#a78bfa']]);make('small','Item bars show known-source proportions only.',legend,'sx-caption');}
   for(const i of shown)breakdown(result,i);if(!shown.length)make('p',all.length?'No matching items.':'No captured item uses in this period.',result,'sx-caption');return}
  if(mode.value==='trends'){
   const daily=Array.isArray(data.daily)?data.daily:[];if(!daily.length){make('p','Trend data awaits the updated Worker.',result,'sx-caption');return}
   const vals=daily.map(d=>({...d,value:resourceValuation(d.items||[],prices)})),peak=Math.max(1,...vals.map(d=>d.value.faction||0));
   make('h3','Daily estimated faction item costs',result);
   const spikes=resourceSpikes(daily);const reviews=make('div',null,result,'sx-card');make('strong','Resource usage review',reviews);
   for(const a of spikes){const flag=make('section',null,reviews,'fs-resource-spike');make('h4',a.label,flag);const bars=fsVisualBars(flag,'Armory usage',[['Yesterday',a.qty,'#fbbf24'],['Historical median',a.median,'#38bdf8']]);make('small',a.days+' evidenced comparison days',bars,'sx-caption');}
   if(!spikes.length)make('p','No qualifying usage spike, or insufficient comparable evidence. Use 7d or 30d.',reviews,'sx-caption');
   make('p','Review only: a war or planned activity may explain changes.',reviews,'sx-caption');
   chartScale(result,money(peak),'Daily chart maximum');const chart=make('div',null,result,'fs-circle-gain-chart');chart.setAttribute('role','img');chart.setAttribute('aria-label','Daily estimated faction item costs; exact values listed below.');for(const d of vals){const bar=make('span',null,chart);evidenceBar(bar,d.value.faction,peak,d.armoryComplete?'#38bdf8':'#fbbf24');bar.title=tctDate(d.day)+' / '+money(d.value.faction)+(d.armoryComplete?'':' / partial armory')}
   chartDates(result,tctDate(vals[0].day),tctDate(vals[vals.length-1].day));chartKey(result,[['Complete armory feed','#38bdf8'],['Partial armory feed','#fbbf24'],['No valued evidence','#526176']]);make('p','Personal log coverage may still be incomplete.',result,'sx-caption');
   const dailyDetails=fsVisualDetails(result,'Daily cost values ('+vals.length+' days)');for(const d of vals.slice().reverse()){const row=make('div',null,dailyDetails,'sx-row'),left=make('div',null,row);make('strong',tctDate(d.day),left);make('p','Gym '+fmt(d.gymGain)+' / Hits '+fmt(d.hits)+' / '+d.value.unpriced+' unpriced units',left,'sx-caption');make('strong',money(d.value.faction),row,'sx-accent')}
   const weeks=new Map();for(const d of vals){const date=new Date(d.day),week=d.day-((date.getUTCDay()+6)%7)*86400000,list=weeks.get(week)||[];list.push(d);weeks.set(week,list)}
   const weekRows=[...weeks].sort((a,b)=>a[0]-b[0]).map(([week,ds])=>{const known=ds.filter(d=>Number.isFinite(d.value.faction));return {week,days:ds.length,known:known.length,value:known.length?known.reduce((n,d)=>n+d.value.faction,0):null};});
   const weekly=fsVisualBars(result,'Weekly estimated faction item costs',weekRows.map(w=>[tctDate(w.week)+' / '+w.known+' valued days of '+w.days+' shown',w.value,w.days===7&&w.known===7?'#38bdf8':'#94a3b8']),money);make('small','Monday TCT; grey bars have fewer than seven valued days. Valued days do not establish full log coverage.',weekly,'sx-caption');
   make('p','Partial observed values only; same cached unit prices across the selected period.',result,'sx-caption');return;
  }
  if(mode.value==='former'){
   make('h3','Former-member archive',result);make('p','Only public faction evidence within the selected period. Not included in current-member totals.',result,'sx-caption');
   const former=(data.former||[]).filter(m=>m.name.toLowerCase().includes(q)||String(m.id).includes(q));
   for(const m of former){const v=resourceValuation(m.items||[],prices),card=make('details',null,result,'sx-card fs-member-detail'),h=make('summary',null,card);make('strong',m.name,h);make('p','Last observed '+tctDate(m.lastSeen)+' / '+m.observedDays+' recorded membership days',h,'sx-caption');make('p','Captured faction value '+money(v.faction)+' / Observed hits '+fmt(m.hits)+' / War hits '+fmt(m.warHits),card,'sx-caption');for(const i of m.items||[])breakdown(card,i)}
   if(!former.length)make('p','No matching former members in recorded roster history.',result,'sx-caption');return;
  }
  const list=resourceMemberRows(members,prices).filter(row=>resourceRowMatches(row,filter.value)&&(String(row.member.name).toLowerCase().includes(q)||String(row.member.id).includes(q))).sort((a,b)=>resourceCompareRows(a,b,sort.value,reverse));
  count.textContent=list.length+' / '+members.length+' members shown / totals cover current faction';
  if(!list.length){emptyState(result,'No matching members','Try adjusting the expenditure filters.');return;}
  const valueKey=['faction','personal','factionUnits','personalUnits','unpriced','unknown'].includes(sort.value)?sort.value:'faction';
  const labels={faction:'Estimated faction item value',personal:'Estimated own item value',factionUnits:'Faction-funded units',personalUnits:'Personally funded units',unpriced:'Unpriced units',unknown:'Unknown-source uses'};
  const top=list.filter(r=>Number.isFinite(r.value[valueKey])).sort((a,b)=>b.value[valueKey]-a.value[valueKey]).slice(0,5);
  if(top.length)fsVisualBars(result,'Top '+top.length+' / '+labels[valueKey],top.map(r=>[r.member.name,r.value[valueKey],valueKey==='personal'||valueKey==='personalUnits'?'#a78bfa':'#38bdf8']),['faction','personal'].includes(valueKey)?money:fmt);
  if(memberLayout==='table'){
   make('p','Estimated replacement values, not confirmed spending. Priced units / recorded sourced units shown below each cost; missing prices are excluded.',result,'sx-caption');
   const wrap=mobileTableWrap(result,'Member expenditure and contribution comparison'),table=make('table',null,wrap,'fs-roster-table fs-wide-table fs-roster-compare'),head=make('tr',null,make('thead',null,table));
   for(const [key,label] of [['name','Member'],['faction','Faction value'],['personal','Own value'],['unpriced','Unpriced units'],['unknown','Unknown source'],['gym','Gym gain'],['hits','Hits'],['warHits','War hits']]){const th=make('th',null,head);th.scope='col';button(label+(sort.value===key?' *':''),th,()=>{if(!fresh())return;reverse=sort.value===key?!reverse:false;sort.value=key;draw()});}
   const body=make('tbody',null,table);
   for(const {member:m,value:v} of list){const tr=make('tr',null,body),name=make('td',null,tr);link(m.name,'profiles.php?XID='+m.id,name);circleMemberButton(name,m.id,'circle_resources',fresh,'Intel');
    for(const key of ['faction','personal']){const td=make('td',null,tr),cost=make('strong',money(v[key]),td);cost.style.color=v[key]===null?'#a6b9cb':key==='faction'?'#38bdf8':'#a78bfa';const priced=v[key+'Priced'],units=v[key+'Units'];make('div',fmt(priced)+' / '+fmt(units)+' units',td,'sx-caption');td.dataset.tone=priced<units?'warn':v[key]===null?'unknown':'normal';}
    for(const [n,tone] of [[v.unpriced,v.unpriced?'warn':'normal'],[v.unknown,v.unknown?'warn':'normal'],[m.gymGain,Number.isFinite(m.gymGain)?'good':'unknown'],[m.hits,Number.isFinite(m.hits)?'normal':'unknown'],[m.warHits,Number.isFinite(m.warHits)?'normal':'unknown']]){const td=make('td',fmt(n),tr);td.dataset.tone=tone;}
   }return;
  }
  for(const {member:m,value:v} of list){
   const card=make('details',null,result,'sx-card fs-member-detail fs-circle-member fs-player-card');
   const head=fsPlayerSummary(card,m.name,v.unpriced?v.unpriced+' unpriced units':'Captured item expenditure','Faction '+money(v.faction),'Own '+money(v.personal),v.unpriced?'warn':'neutral');
   const activity=make('span',null,head,'sx-caption fs-player-secondary fs-resource-member-metrics');for(const [label,value] of [['Gym gain',m.gymGain],['Hits',m.hits],['War hits',m.warHits]]){const cell=make('span',null,activity);make('small',label,cell);make('strong',fmt(value),cell);}
   card.ontoggle=()=>{if(!card.open||!fresh()||card.childElementCount>1)return;const body=make('div',null,card);circleMemberButton(body,m.id,'circle_resources',fresh);link('Torn profile','profiles.php?XID='+m.id,body);
    for(const i of m.items||[])breakdown(body,i);
    if(!m.items?.length)make('p','No captured item use; not confirmed zero.',body,'sx-caption');
    fsReadableMetrics(body,[['Armory points',fmt(m.armoryPoints)],['Logged points',fmt(m.loggedPoints)],['Attack wins',fmt(m.wins)],['Captured gym gains',fmt(m.gymGain)]]);
    make('p','Last activity-log sync: '+(m.logSync?.at?stamp(m.logSync.at):'Unknown'),body,'sx-caption');
    
    make('p','Expenditure and contribution are separate measures, not an efficiency or fairness ranking.',body,'sx-caption');
   };
  }
 }
 search.oninput=draw;sort.onchange=()=>{reverse=false;draw()};filter.onchange=draw;draw();
 fsReadableNotes(parent,'How costs are calculated',['Current-member totals exclude former members.','Costs are estimated replacement values. Unknown sources, unpriced items, withdrawals and points are excluded.','Matching daily faction-item observations use the larger count, not their sum.','Missing evidence and unmatched item names may affect totals.']);
}
let circleReviewMode='all',circleReviewSort='attention',circleReviewQuery='',circleReviewLayout='cards',circleReviewReverse=false;
function growthReviewModel(m){
 const r=m.rolling||{},c=m.consistency||{},g=m.growth||{},attention=Array.isArray(m.attention)?m.attention:[],gaps=Array.isArray(m.gaps)?m.gaps:[];
 const nonnegative=n=>Number.isFinite(n)&&n>=0?n:null;
 const comparable=Number.isFinite(r.met)&&Number.isFinite(r.eligible)&&r.eligible>0&&r.met>=0&&r.met<=r.eligible&&r.coverage===100;
 const noEligible=r.eligible===0&&!gaps.length&&r.unknown===0&&r.unverified===0;
 const status=m.absent?'absence':attention.length?'attention':gaps.length?'gaps':comparable?'clear':noEligible?'excluded':'gaps';
 return {status,attention:attention.length,gaps:gaps.length,compliance:comparable?r.met/r.eligible:null,met:nonnegative(r.met),eligible:nonnegative(r.eligible),coverage:nonnegative(r.coverage),streak:c.known>0?nonnegative(c.current):null,growth:nonnegative(g.captured),loggedDays:nonnegative(g.loggedDays),span:nonnegative(g.span),trend:Number.isFinite(m.trend)?m.trend:null,last:nonnegative(m.lastAction)};
}
function growthReviewMatches(m,v,mode){
 return mode==='all'||(mode==='attention'?v.attention>0:mode==='gaps'?v.status==='gaps'||v.gaps>0:mode==='streaks'?v.streak!==null&&v.streak>=3:mode==='improving'?v.trend>0:mode==='declining'?v.trend<0:mode==='absence'?!!m.absent:mode==='clear'?v.status==='clear':mode==='excluded'?v.status==='excluded':false);
}
function compareGrowthReview(a,b,key,reverse,models){
 const name=()=>String(a.name).localeCompare(String(b.name))||a.id-b.id;
 if(key==='name')return (reverse?-1:1)*name();
 const x=models.get(a.id),y=models.get(b.id);
 if(key==='attention'){const rank={attention:0,gaps:1,clear:2,excluded:3,absence:4};const d=rank[x.status]-rank[y.status];return (reverse?-d:d)||y.attention-x.attention||y.gaps-x.gaps||name();}
 const av=x[key],bv=y[key];if((av===null)!==(bv===null))return av===null?1:-1;
 return av!==null&&av!==bv?(key==='last'?(reverse?bv-av:av-bv):(reverse?av-bv:bv-av)):name();
}
function renderCircleDevelopment(parent,data,fresh){
 if(!data?.summary||!Array.isArray(data.members)||!Array.isArray(data.members[0]?.gaps)&&data.members.length){make('p','Faction growth review requires the updated Worker.',parent,'sx-caption');return}
 const members=data.members.filter(m=>validId(m?.id)&&typeof m.name==='string'&&Array.isArray(m.attention)&&Array.isArray(m.gaps)),models=new Map(members.map(m=>[m.id,growthReviewModel(m)]));
 const banner=make('div',null,parent,'fs-compact-context');make('p','Last 7 completed TCT days / '+phaseName(data.phase?.phase),banner,'sx-caption');
 if(data.paused)make('p','Training review alerts paused for the current phase. Historical outcomes remain visible.',banner,'sx-warn');
 const overview=make('div',null,parent,'fs-responsive-chart-pair fs-development-overview');const visual=make('div',null,overview,'fs-visual-ring-grid');const grid=make('div',null,overview,'fs-operation-metrics fs-review-metrics');
 const pick=mode=>{if(!fresh())return;circleReviewMode=mode;draw()};
 for(const [label,color,mode] of [['Review','#fbbf24','attention'],['Data gaps','#94a3b8','gaps'],['3+ day streak','#4ade80','streaks'],['Improving','#4ade80','improving'],['Declining','#fbbf24','declining'],['Approved absence','#a78bfa','absence']]){if(mode==='absence'&&!showAbsenceApprovals)continue;
  const n=members.filter(m=>growthReviewMatches(m,models.get(m.id),mode)).length;
  const tile=['attention','gaps','streaks'].includes(mode)?warVisualMeasure(visual,label,n,members.length,fmt(n)+' / '+members.length,color,()=>pick(mode)):operationMetric(grid,label,fmt(n),color,()=>pick(mode)).card;
  tile.dataset.reviewMode=mode;
 }
 const search=make('input',null,parent);search.type='search';search.placeholder='Find member or ID';search.value=circleReviewQuery;search.autocomplete='off';search.setAttribute('aria-label','Find development review member');search.style.width='100%';
 const searchUI=fsSearchControl(search);
 const choices=[['all','Everyone'],['attention','Needs review'],['gaps','Data gaps'],['streaks','Training streaks'],['improving','Improving'],['declining','Declining'],['absence','Approved absence'],['clear','No current flags'],['excluded','No eligible days']].filter(([mode])=>showAbsenceApprovals||mode!=='absence');
 if(!showAbsenceApprovals&&circleReviewMode==='absence')circleReviewMode='all';
 const filters=make('div',null,parent,'sx-tabs fs-review-filters'),tabs=choices.map(([key,label])=>[key,button(label,filters,()=>pick(key))]);
 const sort=caseSelect(parent,'Sort by',[['attention','Review priority'],['growth','Captured 28-day gains'],['streak','Gym streak'],['compliance','Verified days met'],['coverage','Objective evidence coverage'],['trend','Weekly trend'],['last','Last Torn action'],['name','Name A-Z']],circleReviewSort);sort.parentElement.classList.add('fs-review-sort');
 const controls=make('div',null,parent,'sx-tabs fs-review-controls'),layouts=[['cards',button('Review cards',controls,()=>{if(fresh()){circleReviewLayout='cards';draw()}})],['table',button('Compare table',controls,()=>{if(fresh()){circleReviewLayout='table';draw()}})]];
 const direction=button('Reverse sort',controls,()=>{if(fresh()){circleReviewReverse=!circleReviewReverse;draw()}});
 const reset=button('Clear filters',controls,()=>{if(!fresh())return;circleReviewMode='all';circleReviewQuery='';search.value='';sort.value=circleReviewSort='attention';circleReviewReverse=false;draw()});
 const options=fsCompactDetails(parent,'More filters & display',[grid,filters,sort.parentElement,controls]);
 const count=make('p','',parent,'sx-caption');count.setAttribute('role','status');
 const results=make('div',null,parent);const prefs=fsViewState('growth-review',()=>({expanded:new Set(),limit:25,filtersOpen:false}));const expanded=prefs.expanded;let limit=prefs.limit;options.open=prefs.filtersOpen;options.addEventListener('toggle',()=>{if(options.isConnected)prefs.filtersOpen=options.open;});
 const matches=m=>growthReviewMatches(m,models.get(m.id),circleReviewMode);
 function draw(){
  if(!fresh())return;searchUI.update();
  for(const [key,b] of tabs)b.setAttribute('aria-pressed',String(key===circleReviewMode));for(const b of parent.querySelectorAll('button[data-review-mode]'))b.setAttribute('aria-pressed',String(b.dataset.reviewMode===circleReviewMode));
  const q=search.value.trim().toLowerCase();
  const shown=members.filter(m=>matches(m)&&(!q||m.name.toLowerCase().includes(q)||String(m.id).includes(q)));
  shown.sort((a,b)=>compareGrowthReview(a,b,sort.value,circleReviewReverse,models));
  for(const [key,b] of layouts)b.setAttribute('aria-pressed',String(key===circleReviewLayout));
  direction.setAttribute('aria-pressed',String(circleReviewReverse));direction.textContent=circleReviewReverse?'Reversed sort':'Default sort';
  reset.disabled=!q&&circleReviewMode==='all'&&sort.value==='attention'&&!circleReviewReverse;
  options.querySelector('summary').textContent='Filters & display / '+(choices.find(([key])=>key===circleReviewMode)?.[1]||'Everyone');
  count.textContent=shown.length+' / '+members.length+' members match';fsCaptureRows(results,expanded);results.replaceChildren();prefs.limit=limit;
  if(!shown.length){emptyState(results,'No matching members','Try a different review filter or search.');return;}
  const metricKey=['growth','compliance','coverage','streak'].includes(sort.value)?sort.value:'growth';
  const rankTitle={growth:'Captured 28-day gains',compliance:'Verified 7-day compliance',coverage:'Objective evidence coverage',streak:'Current gym streak'}[metricKey];
  const leaders=shown.filter(m=>Number.isFinite(models.get(m.id)[metricKey])).sort((a,b)=>models.get(b.id)[metricKey]-models.get(a.id)[metricKey]||a.id-b.id).slice(0,5);
  if(leaders.length){const pct=metricKey==='coverage'||metricKey==='compliance';fsVisualBars(results,'Top '+leaders.length+' / '+rankTitle,leaders.map(m=>[m.name,models.get(m.id)[metricKey]*(metricKey==='compliance'?100:1),'#38bdf8']),v=>pct?Math.round(v)+'%':fmt(v)+(metricKey==='streak'?'d':''),pct?100:null);if(metricKey==='growth')make('small','Captured gains, not a training efficiency ranking.',results,'sx-caption');}
  if(circleReviewLayout==='table'){
   make('p','7-day compliance is ranked only with full evidence. 28-day gains are captured totals, not an efficiency ranking.',results,'sx-caption');
   const wrap=mobileTableWrap(results,'Member development comparison'),table=make('table',null,wrap,'fs-roster-table fs-wide-table fs-roster-compare'),head=make('tr',null,make('thead',null,table));
   for(const [key,label] of [['name','Member'],['attention','Review'],['compliance','7d met'],['coverage','Evidence'],['streak','Streak'],['growth','28d gain'],['trend','Trend']]){const th=make('th',null,head);th.scope='col';button(label+(sort.value===key?' *':''),th,()=>{if(!fresh())return;circleReviewReverse=sort.value===key?!circleReviewReverse:false;sort.value=circleReviewSort=key;draw()});}
   const body=make('tbody',null,table);for(const m of shown.slice(0,limit)){const v=models.get(m.id),tr=make('tr',null,body),name=make('td',null,tr);link(m.name,'profiles.php?XID='+m.id,name);circleMemberButton(name,m.id,'circle_development',fresh,'Intel');
    const statuses={absence:showAbsenceApprovals?'Approved absence':'Not assessed',attention:v.attention+' review',gaps:'Evidence gaps',clear:'No current flags',excluded:'No eligible days'};
    for(const [value,tone] of [[statuses[v.status],v.status==='attention'?'warn':v.status==='clear'?'good':'unknown'],[v.compliance===null?'--':fmt(v.met)+'/'+fmt(v.eligible),v.compliance===null?'unknown':v.compliance===1?'good':'normal'],[v.coverage===null?'--':fmt(v.coverage)+'%',v.coverage===100?'good':'unknown'],[v.streak===null?'--':fmt(v.streak)+'d',v.streak===null?'unknown':v.streak>=3?'good':'normal'],[v.growth===null?'--':'+'+fmt(v.growth)+(v.loggedDays!==null&&v.span!==null?' ('+v.loggedDays+'/'+v.span+'d)':''),v.growth===null?'unknown':'normal'],[v.trend===null?'--':(v.trend>0?'+':'')+fmt(v.trend)+' pp',v.trend===null?'unknown':v.trend>0?'good':v.trend<0?'warn':'normal']]){const td=make('td',value,tr);td.dataset.tone=tone;}
   }fsMoreRows(results,shown.length,limit,()=>{limit+=25;draw();});return;
  }
  const fragment=document.createDocumentFragment();
  for(const m of shown.slice(0,limit)){
   const r=m.rolling||{},c=m.consistency||{},g=m.growth,eff=m.efficiency,v=models.get(m.id);
   const card=make('details',null,fragment,'sx-card fs-member-detail fs-circle-member fs-player-card fs-scan-growth');card.style.setProperty('--fs-scan-colour',v.status==='attention'?'#fbbf24':v.status==='clear'?'#4ade80':v.status==='gaps'?'#94a3b8':'#60a5fa');fsRememberRow(card,m.id,expanded);
   const heading=make('summary',null,card,'fs-growth-player-summary'),line=make('div',null,heading,'sx-row');
   make('strong',m.name,line);
   make('span',v.status==='absence'?(showAbsenceApprovals?'Approved absence':'Not assessed'):v.status==='attention'?v.attention+' review':v.status==='gaps'?'Evidence gaps':v.status==='excluded'?'No eligible days':'No current flags',line,v.status==='attention'?'sx-warn':v.status==='clear'?'sx-good':'sx-caption');
   const summary=make('div',null,heading,'fs-circle-member-metrics');
   for(const [label,value,ratio,tone] of [['7d met',v.compliance===null?'--':fmt(v.met)+'/'+fmt(v.eligible),v.compliance,v.compliance===null?'unknown':v.compliance===1?'good':'normal'],['Evidence',v.coverage===null?'--':fmt(v.coverage)+'%',v.coverage===null?null:v.coverage/100,v.coverage===null?'unknown':v.coverage===100?'good':'normal'],['Gym streak',v.streak===null?'--':fmt(v.streak)+'d',null,v.streak===null?'unknown':'good'],['28d gain',v.growth===null?'--':'+'+fmt(v.growth),null,v.growth===null?'unknown':'good']]){
    const cell=make('span',null,summary);make('small',label,cell,'sx-caption');const number=make('strong',value,cell);number.dataset.tone=tone;
    if(Number.isFinite(ratio)){const track=make('span',null,cell,'fs-review-progress');track.setAttribute('aria-hidden','true');const fill=make('span',null,track);fill.style.width=Math.max(0,Math.min(100,ratio*100))+'%';}
   }
   fsLazyDetails(card,fresh,()=>{
    const content=make('div',null,card);circleMemberButton(content,m.id,'circle_development',fresh);link('Open Torn profile','profiles.php?XID='+m.id,content);
    if(m.attention.length)fsReadableNotes(content,'Evidence-backed review',m.attention.map(a=>a.label)).dataset.tone='warn';
    if(m.gaps.length)fsReadableNotes(content,'Evidence gaps (not failures)',m.gaps.map(a=>a.label)).dataset.tone='unknown';
    const tiles=make('div',null,content,'fs-member-grid');
    memberTile(tiles,'Training coverage',Number.isFinite(c.coverage)?c.coverage+'%':'--','#38bdf8',fmt(c.known)+' / '+fmt(c.eligible)+' eligible days');
    memberTile(tiles,'Longest streak',c.known?fmt(c.longest)+'d':'--','#4ade80','Eligible days');
    memberTile(tiles,'Weekly trend',Number.isFinite(m.trend)?(m.trend>0?'+':'')+m.trend+' pp':'--',m.trend>0?'#4ade80':m.trend<0?'#fbbf24':'#94a3b8','Completed weeks');
    memberTile(tiles,'Gym efficiency',eff?.comparable?Math.round(eff.ratio*100)+'%':'--','#38bdf8','Against personal baseline');
    memberTile(tiles,'Latest total',fmt(g?.baseline),'#38bdf8',g?.baselineAt?stamp(g.baselineAt):'No fresh reading');
    memberTile(tiles,'Logged gain / total',Number.isFinite(g?.loggedPercent)?g.loggedPercent.toFixed(2)+'%':'--','#4ade80','Gain / latest total; not period growth rate');
    make('p','Last Torn action: '+(Number.isFinite(m.lastAction)?stamp(m.lastAction*1000):'Unknown'),content,'sx-caption');
    const calendar=make('div',null,content,'fs-week-grid');
    for(const d of r.days||[]){const cell=make('div',null,calendar,'fs-week-cell');make('span',tctDate(d.day).slice(8),cell,'sx-caption');const status=make('strong',({met:'OK',review:'Review',excluded:'Rest',insufficient:'?',unknown_phase:'?',no_targets:'--'})[d.status]||'?',cell);status.style.color=d.status==='met'?'#4ade80':d.status==='review'?'#fbbf24':'#94a3b8';calendarCell(cell,d.status,tctDate(d.day))}
    if(g){
     make('h4','Captured gym gains',content);make('p',fmt(g.loggedDays)+' / '+fmt(g.span)+' calendar days with captured logs',content,'sx-caption');
     const gains=new Map((m.gains||[]).map(d=>[d.day,d.gain])),peak=Math.max(1,...gains.values()),chart=make('div',null,content,'fs-circle-gain-chart');
     chart.setAttribute('role','img');chart.setAttribute('aria-label','Daily captured gym gains; exact values listed below.');chartScale(content,fmt(peak),'Daily chart maximum');content.insertBefore(content.lastChild,chart);const gainRows=[];
     for(let day=g.from;Number.isFinite(day)&&day<g.to&&chart.childElementCount<28;day+=86400000){const n=gains.get(day),col=make('span',null,chart);col.title=tctDate(day)+': '+(Number.isFinite(n)?'+'+fmt(n):'No captured log');evidenceBar(col,n,peak,'#4ade80');gainRows.push([day,n]);}
     if(gainRows.length){chartDates(content,tctDate(gainRows[0][0]),tctDate(gainRows[gainRows.length-1][0]));chartKey(content,[['Captured gains','#4ade80'],['No captured log','#526176']]);const detail=make('details',null,content,'fs-member-detail');make('summary','Daily gain values / '+gainRows.length+' days',detail);for(const [day,n] of gainRows){const row=make('div',null,detail,'sx-row');make('span',tctDate(day),row);make('strong',Number.isFinite(n)?'+'+fmt(n):'Unknown',row,Number.isFinite(n)?'sx-good':'sx-caption');}}
     make('p','Grey = no captured log; not a confirmed zero.',content,'sx-caption');
     for(const p of g.projections||[])if(Number.isFinite(p.total)){const row=make('div',null,content,'sx-row');make('span',p.days+'-day scenario',row);make('strong',fmt(p.total),row,'sx-accent')}
    }
    for(const goal of m.goals||[])renderGoalCard(content,goal);
   });
  }
  results.append(fragment);fsMoreRows(results,shown.length,limit,()=>{limit+=25;draw();});
  if(!shown.length)make('p','No matching members.',results,'sx-caption');
 }
 search.addEventListener('input',()=>{if(fresh())circleReviewQuery=search.value;});fsDebouncedSearch(search,()=>{limit=25;draw();},fresh);sort.onchange=()=>{if(fresh()){limit=25;circleReviewSort=sort.value;circleReviewReverse=false;draw()}};draw();
 make('p','Review flags use recorded evidence, not proof of misconduct. Streaks count eligible days; unknown evidence interrupts a streak.',parent,'sx-caption');
}
function renderOwnDevelopment(parent,data,player){
 const m=(data?.members||[]).find(x=>x.id===player);
 if(!m){make('p','Personal development data unavailable.',parent,'sx-caption');return}
 const r=m.rolling||{},c=m.consistency||{},g=m.growth;
 const readiness=make('div',null,parent,'fs-visual-ring-grid');
 warVisualMeasure(readiness,'Eligible days met',r.met,r.eligible,Number.isFinite(r.eligible)&&r.eligible>0?fmt(r.met)+' / '+fmt(r.eligible):'Unknown','#4ade80');
 if(Number.isFinite(r.met)&&Number.isFinite(r.missed)&&Number.isFinite(r.eligible))warVisualMeasure(readiness,'Verified outcomes',r.met+r.missed,r.eligible,fmt(r.met+r.missed)+' / '+fmt(r.eligible),'#38bdf8');
 const summary=make('div',null,parent,'sx-card fs-member-summary');make('div','LAST 7 COMPLETED DAYS',summary,'sx-caption');
 make('strong','Training review',summary,'fs-summary-value');
 make('div',fmt(r.missed)+' review \u00b7 '+fmt(r.unknown)+' incomplete \u00b7 '+fmt(r.excluded)+' excluded',summary,'sx-caption');
 const grid=make('div',null,parent,'fs-member-grid');
 memberTile(grid,'Gym streak',Number.isFinite(c.current)?fmt(c.current)+'d':'\u2014','#4ade80','Eligible days');
 memberTile(grid,'Longest streak',Number.isFinite(c.longest)?fmt(c.longest)+'d':'\u2014','#38bdf8');
 memberTile(grid,'Captured growth',Number.isFinite(g?.captured)?'+'+fmt(g.captured):'\u2014','#4ade80','Completed log days');
 memberTile(grid,'Daily logged pace',Number.isFinite(g?.daily)?'+'+fmt(g.daily):'\u2014','#a78bfa','Historical scenario');
 const calendar=make('div',null,parent,'sx-card fs-member-detail');make('strong','Last 7 completed days',calendar);
 const days=make('div',null,calendar,'fs-week-grid'),today=Math.floor(Date.now()/86400000)*86400000;
 for(let offset=7;offset>0;offset--){const at=today-offset*86400000,d=(r.days||[]).find(x=>x.day===at),status=d?.status||'insufficient',cell=make('div',null,days,'fs-week-cell');make('span',new Date(at).toISOString().slice(8,10),cell,'sx-caption');const label=({met:'OK',review:'Review',excluded:'Rest',insufficient:'?',unknown_phase:'?',no_targets:'--'})[status]||'?';const value=make('strong',label,cell);value.style.color=status==='met'?'#4ade80':status==='review'?'#fbbf24':'#94a3b8';calendarCell(cell,status,new Date(at).toISOString().slice(0,10))}
 const comparison=fsVisualDetails(parent,'Weekly performance comparison');
 const weeks=(m.trends||[]).slice().sort((a,b)=>b.start-a.start).slice(0,2);
 for(const week of weeks){const row=make('div',null,comparison,'sx-row');make('span',stamp(week.start).slice(0,10),row);make('strong',fmt(week.met)+' / '+fmt(week.eligible)+' eligible days',row,'sx-good')}
 if(!weeks.length)make('p','No completed-week comparison captured.',comparison,'sx-caption');
 const records=fsVisualDetails(parent,'Personal records & milestones');
 const best=(m.gains||[]).filter(d=>Number.isFinite(d.gain)).sort((a,b)=>b.gain-a.gain)[0];
 if(best)make('p','Best captured gym day: +'+fmt(best.gain)+' / '+stamp(best.day).slice(0,10),records,'sx-good');
 if(c.longest>=7)make('p','Milestone: 7 eligible-day gym streak',records,'sx-good');
 if(c.longest>=30)make('p','Milestone: 30 eligible-day gym streak',records,'sx-good');
 if(g?.baseline>=1000000)make('p','Milestone: 1 million total battle stats',records,'sx-good');
 if(g?.baseline>=10000000)make('p','Milestone: 10 million total battle stats',records,'sx-good');
 if(!best&&!Number.isFinite(c.longest))make('p','Awaiting captured records.',records,'sx-caption');
 const priorities=developmentPriorities(r),plan=make('section',null,parent,'sx-card fs-priority-card');parent.insertBefore(plan,readiness);
 make('strong','Your next focus',plan);
 if(!priorities.length)make('p','No verified missed-objective flags. Continue following your current faction phase.',plan,'sx-good');
 for(const f of priorities.slice(0,3))fsFocusRow(plan,f.label,f.missed+' missed',developmentAdvice(f.key),f.priority==='priority');
 if(allowedFeature('objectives'))button('View today\u2019s objectives',plan,()=>{objectivePeriod='today';void selectFeature('objectives')},'sx-primary');
 if(m.goals?.length){const goals=fsVisualDetails(parent,'Your goals ('+m.goals.length+')');for(const goal of m.goals)renderGoalCard(goals,goal)}
 if(m.trainingPlans?.length){const plans=make('details',null,parent,'sx-card fs-member-detail');make('summary','Individual training plans',plans);for(const p of m.trainingPlans)renderTrainingPlan(plans,p)}
 const milestone=nextStatMilestone(g);
 if(milestone){
  const card=make('div',null,parent,'sx-card fs-member-detail');parent.insertBefore(card,calendar);make('div','NEXT STAT MILESTONE',card,'sx-caption');make('strong',fmt(milestone.target),card,'fs-summary-value');
  const bar=make('div',null,card,'fs-objective-track'),fill=make('span',null,bar);fill.style.width=milestone.progress+'%';
  make('p',fmt(milestone.remaining)+' remaining \u00b7 '+(milestone.days===null?'No reliable ETA':'~'+fmt(milestone.days)+' days at captured pace'),card,'sx-caption');
 }
 const evidence=make('details',null,parent,'sx-card fs-member-detail');make('summary','Weekly evidence & objective history',evidence);
 for(const day of m.weekly?.days||[]){const row=make('div',null,evidence,'sx-row');make('span',stamp(day.day).slice(0,10),row);make('span',({met:'Met',review:'Review',insufficient:'Incomplete',excluded:'Excluded',unknown_phase:'Unknown phase',no_targets:'No targets'})[day.status]||'Unknown',row,day.status==='met'?'sx-good':day.status==='review'?'sx-warn':'sx-caption')}
 renderTrendWeeks(evidence,m.trends);
 const more=make('details',null,parent,'sx-card fs-member-detail');make('summary','Training efficiency & growth scenarios',more);renderEfficiency(more,m.efficiency);
 const projections=make('div',null,more,'fs-member-grid');for(const p of g?.projections||[])memberTile(projections,p.days+' days',Number.isFinite(p.gain)?'+'+fmt(p.gain):'\u2014','#38bdf8','Captured pace');
 make('p','Missing evidence is not a missed target. Growth scenarios use historical captured gains, not a guaranteed forecast.',more,'sx-caption');
}
function renderMemberDevelopment(parent,data,leadership=false){
 const members=Array.isArray(data?.members)?data.members:[];
 if(!members.length){make('p','No development data available.',parent,'sx-caption');return}
 const statusName={met:'Met all targets',review:'Verified missed target',insufficient:'Insufficient evidence',excluded:'Excluded',unknown_phase:'Unverified phase',no_targets:'No active targets'};
 const grid=make('div',null,parent,'sx-grid');
 if(leadership){
  featureCard(grid,'Members',fmt(members.length));
  featureCard(grid,'Review required',fmt(members.filter(m=>m.rolling?.missed>0).length));
  featureCard(grid,'All eligible days met',fmt(members.filter(m=>m.rolling?.eligible>0&&m.rolling.met===m.rolling.eligible).length));
  featureCard(grid,'Evidence gaps',fmt(members.filter(m=>m.rolling?.unknown>0||m.rolling?.unverified>0).length));
  const priorities=members.filter(m=>developmentPriorities(m.rolling).some(f=>f.priority==='priority'));
  const alert=featureCard(grid,'Repeated missed objectives',fmt(priorities.length));if(priorities.length)alert.classList.add('sx-warn');
  if(priorities.length){const urgent=make('details',null,parent,'sx-card');urgent.open=true;make('summary','Priority review \u00b7 '+priorities.length+' members',urgent,'sx-warn');for(const m of priorities){const row=make('div',null,urgent,'sx-row');make('span',m.name,row);make('span',developmentPriorities(m.rolling).filter(f=>f.priority==='priority').map(f=>f.label+' \u00d7'+f.missed).join(', '),row,'sx-warn')}}
  const summary=make('details',null,parent,'sx-card');make('summary','Compact weekly report',summary);renderWeeklySummary(summary,data,members);
  renderAttention(parent,data);
  renderFactionGoals(parent,data.factionGoals);
  renderFactionGains(parent,data,members);
  const qualified=members.filter(m=>Number.isFinite(m.growth?.daily));
  const total=make('div',null,parent,'sx-card');make('strong','Faction growth scenario',total);
  make('p',qualified.length+' / '+members.length+' members have sufficient captured gym evidence.',total,'sx-caption');
  const tiles=make('div',null,total,'sx-grid');
  for(const d of [30,60,90])featureCard(tiles,d+'-day logged pace',qualified.length?'+'+fmt(qualified.reduce((n,m)=>n+m.growth.projections.find(p=>p.days===d).gain,0)):'Unknown');
  make('p','Only included members. Linear scenario at captured 28-day gym-log pace, not a guaranteed forecast.',total,'sx-caption');
 }
 make('h3','Training compliance \u00b7 last 7 completed days',parent);
 make('p','Missing evidence is not failure. Only eligible days are assessed.',parent,'sx-caption');
 const search=leadership?make('input',null,parent):null;if(search){search.type='search';search.placeholder='Find member';search.setAttribute('aria-label','Find member')}
 const filter=leadership?make('select',null,parent):null;
 if(filter)for(const [v,t] of [['all','All members'],['priority','Repeated missed objectives'],['review','Verified missed targets'],['gap','Evidence gaps'],['streak','3+ day gym streak'],['inactive','2+ verified zero gym days'],['met','All eligible days met']]){const o=make('option',t,filter);o.value=v}
 const list=make('div',null,parent);
 function draw(){
  list.replaceChildren();
  const visible=members.filter(m=>{const q=search?.value.trim().toLowerCase()||'',r=m.rolling||{};return (!q||String(m.name).toLowerCase().includes(q)||String(m.id).includes(q))&&(!filter||filter.value==='all'||filter.value==='priority'&&developmentPriorities(r).some(f=>f.priority==='priority')||filter.value==='review'&&r.missed>0||filter.value==='gap'&&(r.unknown>0||r.unverified>0)||filter.value==='streak'&&m.consistency?.current>=3||filter.value==='inactive'&&m.consistency?.zero>=2||filter.value==='met'&&r.eligible>0&&r.met===r.eligible)}).sort((a,b)=>(b.rolling?.missed||0)-(a.rolling?.missed||0)||String(a.name).localeCompare(String(b.name)));
  if(!visible.length){make('p','No matching members.',list,'sx-caption');return}
  for(const m of visible){
   const card=make('details',null,list,'sx-card');card.style.margin='8px 0';card.open=!leadership;
   const r=m.rolling||{},w=m.weekly||{},g=m.growth;
   make('summary',m.name+' \u00b7 '+(m.objectivesEnabled?fmt(r.met)+' / '+fmt(r.eligible)+' days met':'Objectives disabled'),card,r.missed?'sx-warn':'sx-accent');
   fsReadableMetrics(card,[['Review days',fmt(r.missed),r.missed>0?'sx-warn':''],['Insufficient evidence',fmt(r.unknown)],['Unknown phase',fmt(r.unverified)],['Excluded days',fmt(r.excluded)]]);
   if(m.consistency){const c=m.consistency,g=make('div',null,card,'sx-grid');featureCard(g,'Gym streak',fmt(c.current)+' days');featureCard(g,'Longest streak',fmt(c.longest)+' days');featureCard(g,'Gym evidence',Number.isFinite(c.coverage)?c.coverage+'%':'Unknown');featureCard(g,'Verified zero streak',fmt(c.zero)+' days');make('p','Completed eligible days only. Unknown data interrupts streaks.',card,'sx-caption');}
   const priorities=developmentPriorities(r);
   if(priorities.length){const plan=make('div',null,card,'sx-card');make('strong','Suggested improvement plan',plan);for(const f of priorities)fsFocusRow(plan,f.label,f.missed+' verified missed days'+(f.priority==='priority'?' / Priority':''),developmentAdvice(f.key),f.priority==='priority');make('p','Review suggestions with leadership; missing evidence is not a missed objective.',plan,'sx-caption')}
   make('h3','Previous completed TCT week',card);
   make('p',stamp(data.week?.start)+' to '+stamp(data.week?.end)+' (end exclusive)',card,'sx-caption');
   const wk=make('div',null,card,'sx-grid');featureCard(wk,'Days met',fmt(w.met));featureCard(wk,'Review days',fmt(w.missed));featureCard(wk,'Evidence gaps',fmt((w.unknown||0)+(w.unverified||0)));featureCard(wk,'Excluded',fmt(w.excluded));
   for(const f of Object.values(w.fields||{})){const row=make('div',null,card,'sx-row');make('span',f.label,row);make('span',f.met+' met / '+f.missed+' missed / '+f.unknown+' unknown',row,'sx-caption')}
   const detail=make('details',null,card);make('summary','Daily evidence',detail);
   for(const day of w.days||[]){const row=make('div',null,detail,'sx-row');make('span',stamp(day.day).slice(0,10),row);make('span',statusName[day.status]||'Unknown',row,day.status==='review'?'sx-warn':day.status==='met'?'sx-good':'sx-caption')}
   renderTrendWeeks(card,m.trends);
   renderEfficiency(card,m.efficiency);
   if(m.recommendations?.length){const rc=make('div',null,card,'sx-card');make('strong','Suggested targets at captured pace',rc);for(const g of m.recommendations)make('p',g.days+' days \u00b7 '+fmt(g.target),rc,'sx-caption');make('p','Linear captured gym pace, not guaranteed.',rc,'sx-caption')}
   if(m.goals?.length){make('h3','Leadership goals',card);for(const goal of m.goals)renderGoalCard(card,goal)}
   if(m.trainingPlans?.length){make('h3','Individual training plans',card);for(const plan of m.trainingPlans)renderTrainingPlan(card,plan)}
   make('h3','Battle-stat growth scenario',card);
   if(!g){make('p','Not available for this member.',card,'sx-caption');continue}
   make('p',fmt(g.loggedDays)+' days with gym logs in '+fmt(g.span)+' completed calendar days. Captured gains: '+fmt(g.captured)+'.',card,'sx-caption');
   const forecast=make('div',null,card,'sx-grid');
   for(const p of g.projections||[]){const c=featureCard(forecast,p.days+' days',Number.isFinite(p.gain)?'+'+fmt(p.gain):'Insufficient evidence');if(Number.isFinite(p.total))make('p','Scenario total '+fmt(p.total),c,'sx-caption')}
   const milestone=nextStatMilestone(g);
   if(milestone){const goal=make('div',null,card,'sx-card');make('strong','Next battle-stat milestone: '+fmt(milestone.target),goal);make('p',fmt(milestone.remaining)+' remaining \u00b7 '+milestone.progress+'% of milestone',goal,'sx-caption');const bar=make('progress',null,goal);bar.max=100;bar.value=milestone.progress;bar.style.cssText='width:100%;accent-color:#38bdf8';make('p',milestone.days===null?'No reliable pace estimate':'Scenario at captured pace: '+fmt(milestone.days)+' days',goal,'sx-caption')}
   make('p','Captured calendar-day pace only; missing logs may understate growth. No compounding or assumed future training schedule.',card,'sx-caption');
  }
 }
 if(search)search.oninput=draw;if(filter)filter.onchange=draw;draw();
}
function renderLeadership(parent,data,auth,fresh){
 if(data?.access!=='leadership'&&data?.access!=='owner'){make('p','Management access unavailable.',parent,'sx-warn');return}
 parent.classList.add('fs-visual-admin');
 const phases=['training','peace','preparation','war','recovery'],roles=['member','skull','officer','inner_circle','leadership'];
 const roleName=r=>({member:'Member',skull:'Black Skull',officer:'Officer',inner_circle:'Inner Circle',leadership:'Leadership'})[r]||r;
 const members=Array.isArray(data.members)?data.members:[];
 const section=make('div',null,parent,'sx-grid');section.hidden=true;
 featureCard(section,'Current phase',phaseName(data.effectivePhase));featureCard(section,'Next phase',phaseCountdown(data.nextPhase)||'No change scheduled');featureCard(section,'Members',fmt(members.length));featureCard(section,'Role objectives',data.roleObjectivesEnabled?'Enabled':'Disabled');
 const message=make('p','Changes verified by the server. Scheduled settings apply from Torn midnight.',parent,'sx-caption');
 let saving=false;
 const save=async body=>{
  if(saving||!fresh())return;saving=true;message.textContent='Saving\u2026';
  try{const result=await v3('admin','PUT',auth,body);if(!fresh())return;if(result?.saved!==true)throw Error('Save not confirmed');void selectFeature('manage_faction')}
  catch(e){if(fresh()){message.textContent=e.message||'Unable to save';message.className='sx-warn'}}finally{saving=false}
 };
 const nav=fsSubnav(parent,'Leadership sections','sx-tabs fs-admin-nav'),body=make('div',null,parent,'fs-workspace-surface fs-admin-body');
 const select=(host,label,options,value)=>{const l=make('label',label,host,'sx-field'),el=make('select',null,l);for(const [v,t] of options){const o=make('option',t,el);o.value=v}el.value=value;return el};
 const field=(host,label,type,value)=>{const l=make('label',label,host,'sx-field'),el=make('input',null,l);el.type=type;el.value=String(value??'');return el};
 const phaseOpts=[['unknown','Automatic'],...phases.map(p=>[p,phaseName(p)])];
 function drawSchedule(){
  const scheduled=make('section',null,body,'fs-admin-block');make('h3','Scheduled phases',scheduled);
  const inputs=make('div',null,scheduled,'fs-admin-fields');
  const day=field(inputs,'TCT date','date',new Date().toISOString().slice(0,10));day.min=day.value;day.max=new Date(Date.now()+90*86400000).toISOString().slice(0,10);
  const phase=select(inputs,'Phase',phaseOpts,'training');
  button('Save scheduled day',scheduled,()=>{const at=Date.parse(day.value+'T00:00:00Z');if(Number.isFinite(at))void save({type:'phase',phase:phase.value,day:at})},'sx-primary');
  const scheduledRows=make('div',null,scheduled,'fs-admin-schedule');if(!(data.schedule||[]).length)make('p','No dated overrides scheduled.',scheduledRows,'sx-caption');
  for(const row of data.schedule||[]){const r=make('div',null,scheduledRows,'fs-admin-phase-row');make('span',tctDate(row.day),r);const value=make('strong',row.phase==='unknown'?'Automatic':phaseName(row.phase),r);value.style.color=phaseColor(row.phase);}
  const weekly=make('section',null,body,'fs-admin-block');make('h3','Recurring weekly plan',weekly);make('p','Dated overrides and verified ranked wars take precedence. Weekly changes apply tomorrow.',weekly,'sx-caption');const weekFields=make('div',null,weekly,'fs-admin-fields fs-admin-week');
  const names=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const fields=names.map((n,i)=>select(weekFields,n,[['','Automatic'],...phases.filter(p=>p!=='war').map(p=>[p,phaseName(p)])],data.weekly?.[i]||''));
  button('Save weekly schedule',weekly,()=>void save({type:'weekly_phases',plan:fields.map(f=>f.value||null)}),'sx-primary');
 }
 function drawTargets(){
  make('h3','Objectives',body);fsReadableNotes(body,'Target rules',['Individual overrides take precedence.','Role targets apply only when enabled.','Changes start tomorrow.']);
  button(data.roleObjectivesEnabled?'Disable role objectives':'Enable role objectives',body,()=>void save({type:'role_settings',enabled:!data.roleObjectivesEnabled}),'sx-primary');
  const choose=select(body,'Target scope',[['default','Faction default'],...phases.map(p=>['phase:'+p,'Phase: '+phaseName(p)]),...roles.flatMap(r=>phases.map(p=>['role:'+r+':'+p,roleName(r)+' \u00b7 '+phaseName(p)])),...members.map(m=>['member:'+m.id,m.name])],'default');
  const editor=make('div',null,body,'fs-admin-block');
  function edit(){
   editor.replaceChildren();make('h4','Target values',editor);const targetFields=make('div',null,editor,'fs-admin-fields');const [scope,a,b]=choose.value.split(':');
   const targets=scope==='role'?(data.roleTargets?.[a]?.[b]||data.phaseTargets?.[b]):scope==='phase'?data.phaseTargets?.[a]:scope==='member'?members.find(m=>m.id===Number(a))?.targets:data.defaultTargets;
   const fields=[['gym','Gym energy',100000],['xanax','Xanax',10],['energyRefill','Energy refill',1],['nerveRefill','Nerve refill',1],['hits','Attack wins',1000]].map(([key,label,max])=>{const input=field(targetFields,label,'number',targets?.[key]??0);input.min='0';input.max=String(max);input.step='1';return {key,max,input}});
   button('Save targets',editor,()=>{if(fields.some(f=>f.input.value===''||!Number.isSafeInteger(Number(f.input.value))||Number(f.input.value)<0||Number(f.input.value)>f.max)){message.textContent='Enter valid whole-number targets.';return}const targets=Object.fromEntries(fields.map(f=>[f.key,Number(f.input.value)]));void save(scope==='role'?{type:'role_targets',role:a,phase:b,targets}:scope==='phase'?{type:'phase_targets',phase:a,targets}:{type:'targets',id:scope==='member'?Number(a):0,targets})},'sx-primary');
  }choose.onchange=edit;edit();
 }
 function drawMembers(){
  make('h3',showAbsenceApprovals?'Member roles and absences':'Member roles',body);
  make('p','Leadership can change ordinary roles only; protected roles and permission overrides stay owner-controlled.',body,'sx-caption');
  const who=select(body,'Member',[['','Select member'],...members.map(m=>[String(m.id),m.name])],'');
  const editor=make('div',null,body);
  who.onchange=()=>{editor.replaceChildren();const m=members.find(x=>x.id===Number(who.value));if(!m)return;
   const protectedMember=m.id===identity?.id||m.groups.some(g=>!['member','skull','officer'].includes(g));
   make('p',m.groups.map(roleName).join(' \u00b7 '),editor,'sx-caption');
   if(!protectedMember){const boxes=['member','skull','officer'].map(r=>{const l=make('label',null,editor,'sx-field'),input=make('input',null,l);input.type='checkbox';input.checked=r==='member'||m.groups.includes(r);input.disabled=r==='member';make('span',' '+roleName(r),l);return [r,input]});button('Save ordinary roles',editor,()=>void save({type:'member',id:m.id,groups:boxes.filter(([,i])=>i.checked).map(([r])=>r),overrides:m.overrides||{}}),'sx-primary')}
   else make('p','Role protected by owner.',editor,'sx-caption');
   if(showAbsenceApprovals)for(const approved of [true,false])button(approved?'Approve absence today':'Remove absence',editor,()=>void save({type:'absence',id:m.id,approved}));
  };
 }
 async function drawDevelopment(){
  const section=make('div',null,body);make('p','Building evidence-based development reports\u2026',section,'sx-caption');
  try{const result=await v3('admin?view=development','GET',auth);if(!fresh()||!section.isConnected)return;section.replaceChildren();renderMemberDevelopment(section,result,true)}
  catch(e){if(fresh()&&section.isConnected){section.replaceChildren();make('p',e.message||'Development reports unavailable',section,'sx-warn')}}
 }
 async function drawGoals(){
  const host=make('div',null,body);make('h3','Individual battle-stat goals',host);fsReadableNotes(host,'Goal rules',['One absolute stat-total target per member for each 30, 60 or 90-day horizon.','Saving replaces that slot and restarts its deadline.']);
  const who=select(host,'Member',[['','Select member'],...members.map(m=>[String(m.id),m.name])],'');
  const slot=select(host,'Horizon',[30,60,90].map(d=>[String(d),d+' days']),'30');
  const target=field(host,'Target total battle stats','number','');target.min='1';target.step='1';
  const current=make('div',null,host);
  let report=null;
  const draw=()=>{current.replaceChildren();const m=report?.members?.find(x=>x.id===Number(who.value)),g=m?.goals?.find(x=>x.days===Number(slot.value));target.value=g?String(g.target):'';if(g)renderGoalCard(current,g)};
  who.onchange=draw;slot.onchange=draw;
  button('Use suggested target',host,()=>{const m=report?.members?.find(x=>x.id===Number(who.value)),g=m?.recommendations?.find(x=>x.days===Number(slot.value));if(g)target.value=String(g.target);else message.textContent='Not enough captured gym evidence for a recommendation.'});
  button('Save goal',host,()=>{const id=Number(who.value),n=Number(target.value);if(!validId(id)||!Number.isSafeInteger(n)||n<=0){message.textContent='Select a member and enter a positive whole-number target.';return}if(confirm('Save goal and restart this deadline?'))void save({type:'development_goal',id,days:Number(slot.value),target:n})},'sx-primary');
  button('Remove goal',host,()=>{const id=Number(who.value);if(validId(id)&&confirm('Remove this goal?'))void save({type:'development_goal',id,days:Number(slot.value),target:null})});
  try{report=await v3('admin?view=development','GET',auth);if(fresh()&&host.isConnected)draw()}catch(e){if(fresh()&&host.isConnected)make('p',e.message||'Unable to load goals',current,'sx-warn')}
 }
 async function drawFactionGoals(){
 const host=make('div',null,body);make('h3','Faction growth targets',host);fsReadableNotes(host,'Faction goal rules',['Target: captured gym gains as a percentage of the fresh verified starting subtotal.','The starting cohort is fixed.','Incomplete sharing is reported.']);
 const slot=select(host,'Horizon',[30,60,90].map(d=>[String(d),d+' days']),'90'),percent=field(host,'Growth target (%)','number','20');percent.min='1';percent.max='1000';percent.step='1';
 button('Save faction goal',host,()=>{const n=Number(percent.value);if(!Number.isInteger(n)||n<1||n>1000){message.textContent='Enter a whole percentage from 1 to 1000.';return}if(confirm('Capture a fresh verified cohort and restart this goal?'))void save({type:'faction_growth_goal',days:Number(slot.value),percent:n})},'sx-primary');
 button('Remove faction goal',host,()=>{if(confirm('Remove this faction goal?'))void save({type:'faction_growth_goal',days:Number(slot.value),percent:null})});
 try{const result=await v3('admin?view=development','GET',auth);if(fresh()&&host.isConnected)renderFactionGoals(host,result.factionGoals)}catch(e){if(fresh()&&host.isConnected)make('p',e.message||'Unable to load faction goals',host,'sx-warn')}
 }
 async function drawMonthly(){
 const host=make('div',null,body);try{const result=await v3('admin?view=development','GET',auth);if(fresh()&&host.isConnected)renderMonthly(host,result)}catch(e){if(fresh()&&host.isConnected)make('p',e.message||'Monthly report unavailable',host,'sx-warn')}
 }
 async function drawHome(){
  const host=make('div',null,body);make('p','Loading leadership overview\u2026',host,'sx-caption');
  try{const report=await v3('admin?view=home','GET',auth);if(!fresh()||!host.isConnected)return;host.replaceChildren();renderLeadershipHome(host,report,name=>{const tab=tabs.find(t=>t[0]===name);if(tab)show(...tab)})}catch(e){if(fresh()&&host.isConnected){host.replaceChildren();make('p',e.message||'Leadership overview unavailable',host,'sx-warn');button('Retry',host,()=>show('Home',drawHome))}}
 }
 async function drawRoutines(){
 const host=make('div',null,body);make('h3','Daily phase routines',host);make('p','Set faction-wide or member-specific instructions for each phase.',host,'sx-caption');
 const who=select(host,'Member',[['0','Entire faction'],...members.map(m=>[String(m.id),m.name])],'0'),phase=select(host,'Phase',phases.map(p=>[p,phaseName(p)]),'training');
 const input=make('textarea',null,host);input.rows=5;input.maxLength=1500;input.style.cssText='width:100%;background:#14243a;color:inherit';
 let rows=[];const draw=()=>{input.value=rows.find(r=>r.player===Number(who.value)&&r.phase===phase.value)?.instructions||''};who.onchange=draw;phase.onchange=draw;
 button('Save routine',host,()=>void save({type:'routine',id:Number(who.value),phase:phase.value,instructions:input.value}),'sx-primary');
 try{const result=await v3('admin?view=routines','GET',auth);if(fresh()&&host.isConnected){rows=result.routines||[];draw()}}catch(e){if(fresh()&&host.isConnected)make('p','Routines require the updated Worker.',host,'sx-warn')}
 }
 const tabs=[['Home',drawHome],['Routines',drawRoutines],['Development',drawDevelopment],['Members',drawMembers],['Schedule',drawSchedule],['Objectives',drawTargets],['Goals',drawGoals],['Faction goals',drawFactionGoals],['Monthly',drawMonthly]];
 const prefs=fsViewState('leadership-tab',()=>({tab:'Home'}));const show=(name,draw)=>{if(!fresh())return;prefs.tab=name;body.replaceChildren();section.hidden=name==='Home';fsSelectTab(nav,name);draw()};
 for(const [name,draw] of tabs){const b=button(name,nav,()=>show(name,draw));b.dataset.tab=name;}show(...(tabs.find(t=>t[0]===prefs.tab)||tabs[0]));
}
function competitionMoney(n){return Number.isSafeInteger(n)&&n>=0?String.fromCharCode(36)+n.toLocaleString('en-GB'):'--'}
function competitionDuration(ms){
 if(!Number.isFinite(ms)||ms<0)return '--';
 const mins=Math.ceil(ms/60000),days=Math.floor(mins/1440),hours=Math.floor(mins%1440/60),rest=mins%60;
 return [days?days+'d':'',hours?hours+'h':'',rest?rest+'m':''].filter(Boolean).join(' ')||'0m';
}
function competitionChallengeName(metric){return ({gym_energy:'Energy used at the gym',ranked_war:'Successful ranked-war attacks',ranked_war_respect:'Recorded ranked-war respect',ranked_war_energy:'Ranked-war energy spent'})[metric]||'Unknown challenge'}
function competitionScoringName(mode,metric){if(mode==='standard'&&['ranked_war','ranked_war_respect','ranked_war_energy'].includes(metric))return competitionChallengeName(metric);return ({standard:'Total energy trained (E)',handicap:'Gym energy with handicap',percentage:'Percentage of expected gym energy',improvement:'Improvement against gym baseline'})[mode]||mode}
function competitionItemText(items){return (items||[]).filter(Boolean).map(p=>p.quantity+' x '+p.name).join(', ');}
function parseCompetitionItemPrizes(text){
 const rows=text.trim()?text.trim().split(/\r?\n/):[];
 if(rows.length>20)throw Error('Enter up to 20 item prize positions.');
 const items=rows.map(row=>{row=row.trim();if(row==='-'||!row)return null;const m=row.match(/^(\d+)\s*[xX]\s*([A-Za-z0-9][A-Za-z0-9 .&'()+/-]{0,79})$/);if(!m||!Number.isSafeInteger(Number(m[1]))||Number(m[1])<1||Number(m[1])>1000000)throw Error('Use quantity x item name, e.g. 10 x Xanax.');return {name:m[2].trim(),quantity:Number(m[1])};});
 while(items.length&&items.at(-1)===null)items.pop();return items;
}
function competitionCreateBody({id,title,date,time,duration,customDays,mode,prizes,practice=false,metric='gym_energy',itemText='',warId=null},now=Date.now()){
 const ranked=['ranked_war','ranked_war_respect','ranked_war_energy'].includes(metric);
 if(metric!=='gym_energy'&&!ranked)throw Error('This challenge is not yet supported by verified scoring.');
 if(ranked&&(!Number.isSafeInteger(warId)||warId<=0||mode!=='standard'))throw Error('Choose a verified ranked war and raw scoring.');
 const startAt=Date.parse(date+'T'+time+':00Z'),days=duration==='custom'?Number(customDays):Number(duration);
 const values=prizes.trim()?prizes.split(/[\n,]/).map(x=>x.trim()):[],itemPrizes=parseCompetitionItemPrizes(itemText);
 if(itemPrizes.length&&(practice||values.some(v=>Number(v)!==0)))throw Error('Item prizes require a regular competition with no cash prizes.');
 if(typeof id!=='string'||!/^[a-f0-9]{32}$/.test(id)||!title.trim()||title.trim().length>100)throw Error('Enter a competition title of 1-100 characters.');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^\d{2}:\d{2}$/.test(time)||!Number.isFinite(startAt)||new Date(startAt).toISOString().slice(0,16)!==date+'T'+time||startAt<now||startAt>now+365*86400000)throw Error('Choose a future TCT start date within one year.');
 if(!['1','7','30','custom'].includes(duration)||!Number.isInteger(days)||days<1||days>90)throw Error('Choose 1-90 whole days.');
 if(!['standard','handicap','percentage','improvement'].includes(mode))throw Error('Choose a scoring mode.');
 if(values.length>20||values.some(v=>!/^\d+$/.test(v)||!Number.isSafeInteger(Number(v)))||!Number.isSafeInteger(values.reduce((n,v)=>n+Number(v),0)))throw Error('Enter up to 20 whole-dollar prizes, one per line, without currency symbols or thousands separators.');
 if(typeof practice!=='boolean'||(practice&&(title.trim().length>89||values.some(v=>Number(v)!==0))))throw Error('Practice competitions require a title of up to 89 characters and no cash prizes.');
 return {type:'create',id,title:title.trim(),metric,mode,startAt,durationMs:days*86400000,...(ranked?{warId}:{}),prizes:practice?[]:values.map(Number),...(practice?{practice:true}:{}),...(itemPrizes.length?{itemPrizes}:{})};
}
const competitionReadinessLabels={
 'lifecycle-disabled':'Automatic competition lifecycle is disabled',
 'scoring-disabled':'Scoring is disabled',
 'collection-disabled':'Gym data collection is disabled',
 'roster-unverified':'Current faction roster is not verified',
 'phase-unverified':'Current faction phase is not verified',
 'ranked-war':'Ranked war matched or in progress: training pauses',
 'recent-evidence-missing':'Some members have no recent verified gym coverage',
 'baseline-missing':'Some members lack a verified positive baseline',
 'settlement-disabled':'Automatic result settlement is disabled',
 'discord-disabled':'Competition Discord announcements are disabled',
 'extra-prize-positions':'More prize positions than current roster members',
 'ranked-coverage-pending':'Final attack-log coverage will be verified after scoring closes',
 'ranked-coverage-disabled':'Ranked combat coverage collection disabled',
 'ranked-settlement-disabled':'Ranked prize settlement disabled'
};
function competitionPrizeBreakdown(parent,competition){
 const prizes=competition?.prizes,section=make('section',null,parent,'fs-prize-pool');
 const header=make('div',null,section,'fs-prize-heading');make('h3','Prize pool',header);
 const ordinal=['1st','2nd','3rd'],place=i=>ordinal[i]||'#'+(i+1);
 if(!competition.practice&&Array.isArray(competition.itemPrizes)&&competition.itemPrizes.some(Boolean)){
  const items=competition.itemPrizes;make('strong',items.filter(Boolean).reduce((n,p)=>n+p.quantity,0).toLocaleString('en-GB')+' items',header,'sx-accent');
  const grid=make('div',null,section,'fs-prize-grid');
  for(const [i,p] of items.entries()){if(!p)continue;const cell=make('div',null,grid,'fs-prize-place');make('small',place(i),cell);make('strong',competitionItemText([p]),cell);}
  make('p','Ties share whole items equally; indivisible remainders remain unallocated.',section,'sx-caption');return;
 }
 if(!Array.isArray(prizes)||!prizes.every(n=>Number.isSafeInteger(n)&&n>=0)||!Number.isSafeInteger(prizes.reduce((a,b)=>a+b,0))){make('span','Unavailable',header,'sx-caption');return}
 const total=competition.practice?0:prizes.reduce((a,b)=>a+b,0);
 make('strong',total?competitionMoney(total):competition.practice?'Practice - no prizes':'No prizes',header,'sx-accent');
 if(!total)return;
 const colours=['#38bdf8','#a78bfa','#94a3b8'],bar=make('div',null,section,'fs-prize-segments');bar.setAttribute('aria-hidden','true');
 const grid=make('div',null,section,'fs-prize-grid');
 for(const [i,n] of prizes.entries()){const colour=colours[i]||'#64748b';const seg=make('span',null,bar);seg.style.background=colour;seg.style.width=(100*n/total)+'%';const cell=make('div',null,grid,'fs-prize-place');cell.style.setProperty('--fs-prize-colour',colour);make('small',place(i),cell);make('strong',competitionMoney(n),cell);}
 make('p','Tied positions share their combined cash prizes.',section,'sx-caption');
}
function fsCompetitionChallenge(parent,challenge,scoring){
 const grid=make('dl',null,parent,'fs-comp-challenge-grid');
 for(const [label,value] of [['Challenge',challenge],['Scoring',scoring]]){const cell=make('div',null,grid);make('dt',label,cell);make('dd',value,cell);}
}
function fsCompetitionTiming(parent,c){
 const line=make('div',null,parent,'fs-competition-timing');const paused=c.status==='paused';
 const state=make('strong',c.awaitingResults?'Awaiting verification':paused?'Paused':'Active',line,'fs-competition-state');state.dataset.state=c.awaitingResults?'pending':c.status;
 make('strong',c.awaitingResults?'Scoring complete':Number.isFinite(c.remainingMs)&&c.remainingMs>=0?competitionDuration(c.remainingMs)+' remaining':'Time unavailable',line);
 const total=c.durationMs,left=c.remainingMs;
 if(Number.isFinite(total)&&total>0&&Number.isFinite(left)&&left>=0&&left<=total){const progress=make('div',null,parent,'fs-visual-line fs-comp-time-track');make('span','Scoring window',progress);make('strong',Math.round(100*(total-left)/total)+'% elapsed',progress);fsVisualTrack(progress,total-left,total,paused?'#fbbf24':'#38bdf8');}
 make('small',paused?'Paused at last verified update':'At last verified update',parent,'sx-caption');
}
function competitionHomeLeaderboard(parent,standings,memberId){
 const rows=Array.isArray(standings?.rankings)?standings.rankings.slice(0,5):[];
 const partial=new Set(standings?.provisionalIds||[]);
 const section=make('section',null,parent,'fs-comp-home-board');
 const h=make('div',null,section,'fs-comp-board-heading');make('h3','Leaderboard',h);make('span',standings?.asOf?'Updated '+stamp(standings.asOf):'Awaiting logs',h,'sx-caption');
 if(!rows.length){make('p','No ranked scores yet. Missing logs are not zero.',section,'sx-caption');return}
 const max=Math.max(0,...rows.map(r=>Number.isFinite(r.score)?r.score:0));
 const medals=['\ud83e\udd47','\ud83e\udd48','\ud83e\udd49'];
 for(const r of rows){
  const line=make('div',null,section,'fs-visual-rank fs-comp-home-rank');line.dataset.mine=String(r.id===memberId);line.dataset.place=String(r.rank);
  const top=make('div',null,line,'sx-row');top.style.cssText='display:flex;align-items:center;gap:8px;justify-content:space-between';
  const name=make('span',(medals[r.rank-1]||'#'+r.rank)+' '+r.name+(r.id===memberId?' (you)':''),top);name.style.cssText='min-width:0;overflow-wrap:anywhere;font-weight:600';
  const score=make('strong',Number.isFinite(r.score)?r.score.toLocaleString('en-GB',{maximumFractionDigits:2}):'Unranked',top,'sx-accent');score.style.cssText='white-space:nowrap;font-variant-numeric:tabular-nums;font-size:1em';
  if(partial.has(r.id))make('small','Partial logs',line,'sx-caption');
  fsVisualTrack(line,r.score,max,r.rank===1?'#4ade80':r.id===memberId?'#38bdf8':'#7893aa');
 }
 const mine=standings?.mine;
 if(mine?.rank&&!rows.some(r=>r.id===memberId))make('p','Your position: #'+mine.rank+' / '+(Number.isFinite(mine.score)?mine.score.toLocaleString('en-GB',{maximumFractionDigits:2}):'Unranked')+(partial.has(memberId)?' (partial logs)':''),section,'sx-caption');
 make('p',(standings.rankings.length>5?'Top 5 of '+standings.rankings.length+' ranked \u00b7 ':'')+(standings.unrankedCount??0)+' awaiting verification \u00b7 provisional standings',section,'sx-caption');
}
// Never borrow the primary leaderboard for a different competition.
function competitionStandingsFor(data,id){
 const lane=data?.standingsByCompetition;
 const board=lane&&Object.hasOwn(lane,id)?lane[id]:data?.standings;
 return board?.competitionId===id?board:null;
}
function openCompetitionLanes(competitions){
 const priority=c=>c.status==='active'?(c.warId||['ranked_war','ranked_war_respect','ranked_war_energy'].includes(c.metric)?0:1):(c.warId||['ranked_war','ranked_war_respect','ranked_war_energy'].includes(c.metric)?2:3);
 return competitions.filter(c=>['active','paused'].includes(c.status)).sort((a,b)=>priority(a)-priority(b));
}
function competitionLaneName(c){return ['ranked_war','ranked_war_respect','ranked_war_energy'].includes(c.metric)?'Ranked-war competition':'Ordinary competition'}
async function renderCompetitionHome(parent,auth,fresh){
 const host=make('section',null,parent,'sx-card fs-member-section fs-competition-home');host.hidden=true;
 try{
  const data=await v3('competition-home','GET',auth);
  if(!fresh()||!host.isConnected||!Array.isArray(data?.competitions))return;
  host.hidden=false;const heading=make('div',null,host,'sx-row');make('h3','Faction competitions',heading);
  if(allowedFeature('competitions'))button('View competitions',heading,()=>{if(fresh())void selectFeature('competitions')});
  const openLanes=openCompetitionLanes(data.competitions);
  const queue=data.competitions.filter(c=>c.status==='scheduled');
  // A single authorised standings request serves all active lanes.
  let standingsTask=null;
  for(const current of openLanes){
   const card=make('div',null,host,'sx-action');
   make('p',competitionLaneName(current),card,'sx-caption');
   card.style.cssText='border-radius:10px;padding:10px 12px;background:linear-gradient(135deg,rgba(14,116,144,.17),rgba(15,23,42,.3));border:1px solid rgba(56,189,248,.35)';
   make('h3',current.title,card,'fs-competition-title');fsCompetitionTiming(card,current);
   if(current.pauseReason)make('p',current.pauseReason==='ranked-war'?'Ranked war matched - scoring paused.':'Awaiting verified faction phase.',card,'sx-warn');
   if(current.pilot)make('p','Inner Circle practice pilot - not open to general enrolment.',card,'sx-caption');
   fsCompetitionChallenge(card,competitionChallengeName(current.metric),competitionScoringName(current.mode,current.metric));
   const cash=Array.isArray(current.prizes)&&current.prizes.every(n=>Number.isSafeInteger(n)&&n>=0)?current.prizes.reduce((a,b)=>a+b,0):null;
   const itemCount=Array.isArray(current.itemPrizes)?current.itemPrizes.filter(Boolean).reduce((n,p)=>n+(Number.isSafeInteger(p.quantity)?p.quantity:0),0):0;
   const prizeLabel=current.practice?'Practice / no prizes':itemCount?fmt(itemCount)+' items':Number.isSafeInteger(cash)?competitionMoney(cash):'Unavailable';
   const prizes=make('section',null,card,'fs-competition-prize-visible');prizes.setAttribute('aria-label','Prize pool / '+prizeLabel);competitionPrizeBreakdown(prizes,current);if(prizeLabel==='Unavailable')make('small','Prize allocation unavailable',prizes,'sx-caption');
   if(allowedFeature('competitions')){
    const board=make('div',null,card);make('p','Loading leaderboard\u2026',board,'sx-caption');
    standingsTask??=v3('competitions','GET',auth);void standingsTask.then(result=>{
     if(!fresh()||!board.isConnected||!allowedFeature('competitions'))return;
     board.replaceChildren();
     if(!result?.competitions?.some(c=>c.id===current.id&&['active','paused'].includes(c.status))){make('p','Competition changed. Refresh to see current standings.',board,'sx-caption');return}
     competitionHomeLeaderboard(board,competitionStandingsFor(result,current.id),verified?.id);
    }).catch(()=>{if(fresh()&&board.isConnected){board.replaceChildren();make('p','Leaderboard unavailable. Refresh to try again.',board,'sx-caption');}});
   }
  }
  const upcoming=fsVisualDetails(host,'Upcoming competitions ('+queue.length+')');
  if(queue.length)make('p','Next: '+queue[0].title+' / '+stamp(queue[0].startAt),host,'sx-caption');
  for(const item of queue){
   const row=make('div',null,upcoming,'sx-row'),left=make('div',null,row);
   make('strong',item.title,left);
   make('p',stamp(item.startAt)+' / '+competitionDuration(item.durationMs)+' / '+competitionChallengeName(item.metric),left,'sx-caption');
   if(item.pilot)make('span','Inner Circle pilot',row,'sx-caption');
   competitionPrizeBreakdown(upcoming,item);
  }
  if(!queue.length)make('p','No upcoming competitions scheduled.',upcoming,'sx-caption');
  if(!openLanes.length)make('p','No active competition.',host,'sx-caption');
 }catch{if(host.isConnected)host.remove();}
}
// BEGIN CHRISTMAS COMPETITION PLANNER
const fsChristmasChallenges=Object.freeze([
 {id:'christmas_presents',label:'Presents found',rule:'One point per verified map present collected.'},
 {id:'christmas_chests',label:'Chests opened',rule:'One point per verified successful chest opening.'},
 {id:'christmas_coupons',label:'Prize coupons earned',rule:'One point per verified coupon earned, not redeemed.'},
 {id:'christmas_bucks',label:'Christmas Bucks earned',rule:'One point per verified Buck earned, excluding existing balance.'}
]);
function fsChristmasDraft(raw,year){
 if(!Number.isInteger(year)||year<2000||year>9998||!raw||!fsChristmasChallenges.some(x=>x.id===raw.metric)||typeof raw.title!=='string'||!raw.title.trim()||raw.title.trim().length>100)return null;
 const startAt=Date.parse(raw.start),endAt=Date.parse(raw.end);
 if(!Number.isFinite(startAt)||!Number.isFinite(endAt)||startAt<Date.UTC(year,11,1)||endAt>Date.UTC(year+1,0,1)||endAt<=startAt)return null;
 if(!Array.isArray(raw.prizes)||raw.prizes.length>20||raw.prizes.some(x=>!Number.isSafeInteger(x)||x<0)||!Number.isSafeInteger(raw.prizes.reduce((s,x)=>s+x,0)))return null;
 return {title:raw.title.trim(),metric:raw.metric,start:new Date(startAt).toISOString(),end:new Date(endAt).toISOString(),prizes:raw.prizes.slice(),pauseForWar:true,mode:'standard'};
}
function renderChristmasCompetitionPlanner(parent,me,fresh,canManage){
 if(!canManage||!fresh())return;
 const {event}=fsSeasonalContext(),year=event.year,key='factionstaxx-christmas-comp-draft-v1:'+me.id+':'+year;
 let saved=null;try{saved=fsChristmasDraft(JSON.parse(localStorage.getItem(key)||'null'),year)}catch{}
 const card=make('details',null,parent,'sx-card');card.style.cssText='border:1px solid #477e70;margin:8px 0;padding:12px';
 make('summary','Christmas challenge planner (draft only)',card);
 make('p','Plan a Christmas challenge before the event. Verified log collection and scoring are not connected; drafts do not schedule a competition, post to Discord or create prize obligations.',card,'sx-caption');
 const metric=caseSelect(card,'Challenge',fsChristmasChallenges.map(x=>[x.id,x.label]),saved?.metric||fsChristmasChallenges[0].id);
 const rule=make('p','',card,'sx-caption');
 const field=(label,type,value)=>{const l=make('label',label,card,'sx-field'),n=make('input',null,l);n.type=type;n.value=value;return n};
 const title=field('Competition title','text',saved?.title||'Christmas Town Challenge');title.maxLength=100;
 const start=field('Proposed start (TCT)','datetime-local',saved?.start.slice(0,16)||year+'-12-19T00:00');
 const end=field('Proposed finish (TCT)','datetime-local',saved?.end.slice(0,16)||(year+1)+'-01-01T00:00');
 const l=make('label','Proposed cash prizes, one per place (whole dollars)',card,'sx-field'),prizes=make('textarea',null,l);prizes.rows=3;prizes.value=saved?saved.prizes.join('\n'):'';
 prizes.placeholder='600000\n300000\n100000';prizes.style.cssText='width:100%;background:var(--sx-card);color:inherit;padding:8px;border:1px solid var(--sx-border);border-radius:8px';
 const preview=make('div',null,card),notice=make('p','',card,'sx-caption');notice.setAttribute('role','status');
 function draft(){
  const raw=prizes.value.trim()?prizes.value.trim().split(/[\n,]/).map(x=>x.trim()):[];
  if(raw.some(x=>!/^\d+$/.test(x)))return null;
  return fsChristmasDraft({title:title.value,metric:metric.value,start:start.value+':00Z',end:end.value+':00Z',prizes:raw.map(Number)},year);
 }
 function draw(){
  rule.textContent=fsChristmasChallenges.find(x=>x.id===metric.value)?.rule||'';
  preview.replaceChildren();const data=draft();
  if(data){competitionPrizeBreakdown(preview,{prizes:data.prizes,practice:false});}
  else make('p','Enter a valid December window, title and up to 20 whole-dollar prizes.',preview,'sx-warn');
 }
 for(const n of [metric,title,start,end,prizes]){n.addEventListener('input',draw);n.addEventListener('change',draw)}
 button('Save private draft',card,()=>{
  if(!fresh()||!canManage)return;
  const data=draft();if(!data){notice.textContent='Check draft fields.';return}
  try{localStorage.setItem(key,JSON.stringify(data));notice.textContent='Draft saved on this device. Nothing scheduled or shared.'}catch{notice.textContent='Could not save the draft.'}
 },'sx-primary');
 make('p','Raw scoring only. War pauses and confirmed event cutoff will apply. Dates are provisional. Item prizes and leaderboard activation require verified server integration.',card,'sx-caption');
 draw();
}
// END CHRISTMAS COMPETITION PLANNER
function renderCompetitions(parent,data,me,auth,fresh){
 if(!Array.isArray(data?.competitions)||!Array.isArray(data.history))throw Error('Invalid competition response');
 const canManage=data.manage===true&&['inner_circle','leadership'].some(r=>me.groups?.includes(r))&&['reports','targets'].every(p=>me.permissions?.includes(p));
 const host=make('section',null,parent,'fs-member-section');
 const openLanes=openCompetitionLanes(data.competitions);
 const prefs=fsViewState('competition-tab',()=>({tab:'overview',id:null}));let current=openLanes.find(c=>c.id===prefs.id)||openLanes[0]||null;
 const queue=data.competitions.filter(c=>c.status==='scheduled');
 const finished=data.competitions.filter(c=>c.status==='finished');
 let standings=current?competitionStandingsFor(data,current.id):null;const career=data.career||{};
 const modeName=competitionScoringName;
 const scoreName=n=>Number.isFinite(n)?n.toLocaleString('en-GB',{maximumFractionDigits:2}):'Unranked';
 const statusName=c=>c.awaitingResults?'Awaiting verification':c.status==='paused'?'Paused':c.status==='active'?'Active':c.status==='scheduled'?'Scheduled':'Finished';
 const actionNotice=make('p','',host,'sx-caption');actionNotice.setAttribute('role','status');
 let busy=false;
 async function save(body,control){
  if(!fresh()||!canManage||busy)return;
  busy=true;control.disabled=true;actionNotice.textContent='Saving...';
  try{const r=await v3('competitions','PUT',auth,body);if(!fresh())return;if(!r?.competition&&!r?.saved&&!r?.payment)throw Error('Save not confirmed');prefs.tab='overview';void selectFeature('competitions',true);}
  catch(e){if(!fresh())return;actionNotice.textContent=e.message||'Could not save competition';actionNotice.className='sx-warn';}
  finally{busy=false;if(control.isConnected)control.disabled=false;}
 }
 const nav=fsSubnav(host,'Competition sections','sx-tabs fs-period'),body=make('div',null,host,'fs-workspace-surface');
 const tabs=[['overview','Overview',drawOverview],...(canManage?[['create','Create',drawCreate],['queue','Queue',drawQueue],['prizes','Prizes',drawPrizes],['delivery','Discord',drawDelivery]]:[]),['history','History',drawHistory]];
 function show(key){if(!fresh())return;const tab=tabs.find(t=>t[0]===key)||tabs[0];prefs.tab=tab[0];prefs.id=current?.id??null;body.replaceChildren();fsSelectTab(nav,tab[0]);tab[2](body);}
 for(const [key,label] of tabs){const b=button(label,nav,()=>show(key));b.dataset.tab=key;}
 function completionCard(parent,competition){
  if(!canManage)return;
  const host=make('div',null,parent,'sx-card');
  const controls=make('div',null,host,'sx-tabs');
  const result=make('div',null,host);
  const notice=make('p','',host,'sx-caption');notice.setAttribute('role','status');
  const refresh=button('View completion report',controls,async()=>{
   if(!fresh()||!canManage||busy)return;
   busy=true;refresh.disabled=true;result.replaceChildren();notice.textContent='Checking final evidence...';notice.className='sx-caption';
   try{
    const response=await v3('competitions','PUT',auth,{type:'completion_report',id:competition.id});
    if(!fresh()||!host.isConnected)return;
    const report=response?.completion;
    if(!report||report.id!==competition.id||!['ready','finished','awaiting-verification'].includes(report.status)||!Array.isArray(report.results))throw Error('Invalid completion response');
    const final=report.status==='finished',ready=report.status==='ready';
    notice.textContent='Checked '+stamp(report.asOf);
    make('h3',final?'Final results':ready?'Verified settlement preview':'Awaiting final verification',result);
    if(report.practice===true)make('p','Practice competition - no cash prizes or career credit.',result,'sx-caption');
    const grid=make('div',null,result,'sx-grid');
    if(report.itemPrizes?.length){competitionPrizeBreakdown(result,{prizes:[],itemPrizes:report.itemPrizes});if(report.unallocatedItems?.length)make('p','Unallocated items: '+competitionItemText(report.unallocatedItems),result,'sx-caption');}else{
    featureCard(grid,'Prize pool',competitionMoney(report.prizePool));
    featureCard(grid,final?'Allocated':'Proposed allocation',competitionMoney(report.allocated));
    featureCard(grid,'Unallocated',competitionMoney(report.unallocated));
    }
    if(final){
     if(!report.itemPrizes?.length){featureCard(grid,'Outstanding',competitionMoney(report.outstanding));
     featureCard(grid,'Recorded paid (visible)',competitionMoney(report.visiblePaid));
     }
     if(report.erasedOutstandingCount>0)make('p','Outstanding includes '+fmt(report.erasedOutstandingCount)+' obligation(s) with erased history. Their identities are not shown here.',result,'sx-caption');
     make('p','Finalized '+stamp(report.finalizedAt)+'. Transfer prizes in Torn before marking them paid under Prizes.',result,'sx-caption');
    }else{
     featureCard(grid,'Verified scores',fmt(report.ranked)+' / '+fmt(report.eligible));
     make('p',report.cutoffRosterVerified?'Finish roster verified.':'Finish roster not verified.',result,report.cutoffRosterVerified?'sx-caption':'sx-warn');
     make('p',ready?'Preview only. No payment obligations exist until the server finalizes the competition.':'No prize allocations until all remaining scores and the finish roster are verified.',result,ready?'sx-caption':'sx-warn');
     for(const entry of report.unranked||[]){const row=make('div',null,result,'sx-row');make('strong',entry.name,row);make('span',entry.reason==='baseline-unavailable'?'Baseline unavailable':'Awaiting logs',row,'sx-caption');}
    }
    for(const entry of report.results){
     const row=make('div',null,result,'sx-row'),left=make('div',null,row);
     make('strong','#'+entry.rank+' '+entry.name,left);
     make('p','Score '+scoreName(entry.score),left,'sx-caption');
     make('span',entry.items?.length?competitionItemText(entry.items)+(final?(entry.itemPaidAt!=null?' sent':' due'):''):competitionMoney(entry.prize)+(final&&entry.prize>0?(entry.paidAt!=null?' paid':' due'):''),row);
    }
    refresh.textContent='Refresh completion report';
   }catch(e){if(fresh()&&host.isConnected){notice.textContent=e.message||'Completion report unavailable';notice.className='sx-warn';}}
   finally{busy=false;if(refresh.isConnected)refresh.disabled=false;}
  });
 }
 function drawOverview(out){
  if(openLanes.length>1){
   make('h3','Competition lanes',out);
   for(const c of openLanes){
    const lane=make('div',null,out,'sx-card');const header=make('div',null,lane,'sx-row');
    make('strong',competitionLaneName(c),header);make('span',statusName(c),header,c.status==='paused'?'sx-warn':'sx-accent');
    make('p',c.title,lane);
    make('p',c.awaitingResults?'Awaiting final evidence':competitionDuration(c.remainingMs)+' remaining'+(c.status==='paused'?' when resumed':''),lane,'sx-caption');
    const board=competitionStandingsFor(data,c.id);
    if(c.id!==current?.id){
     competitionPrizeBreakdown(lane,c);competitionHomeLeaderboard(lane,board,me.id);
     button('View full leaderboard',lane,()=>{if(!fresh())return;current=c;standings=competitionStandingsFor(data,c.id);show('overview')});
    }else make('p','Full leaderboard shown below',lane,'sx-caption');
   }
  }
  if(!current){emptyState(out,'No active competition',queue.length?'Next scheduled: '+queue[0].title+' / '+stamp(queue[0].startAt):'The Inner Circle has not scheduled a competition.');if(canManage)button('Create competition',out,()=>show('create'),'sx-primary');}
  else{
   const card=make('section',null,out,'sx-action fs-competition-feature');make('span',competitionLaneName(current),card,'sx-caption');make('h3',current.title,card,'fs-competition-title');
   fsCompetitionChallenge(card,competitionChallengeName(current.metric),modeName(current.mode,current.metric));
   fsCompetitionTiming(card,current);
   if(current.pauseReason)make('p',current.pauseReason==='ranked-war'?'Ranked war matched. Training scoring is paused.':'Waiting for verified faction phase.',card,'sx-warn');
   if(current.awaitingResults)make('p','Scoring has ended. Verified evidence is required before prizes are allocated.',card,'sx-warn');
   if(canManage&&current.awaitingResults&&current.cutoffRosterVerified===false)make('p','Finish roster requires review.',card,'sx-warn');
   if(canManage&&current.awaitingResults)completionCard(out,current);
   const grid=make('div',null,out,'sx-grid');
   competitionPrizeBreakdown(card,current);
   featureCard(grid,'Your rank',standings?.mine?.rank?'#'+standings.mine.rank:'Unranked');
   const partial=new Set(standings?.provisionalIds||[]);
   featureCard(grid,'Your score',scoreName(standings?.mine?.score)+(partial.has(me.id)?' (partial)':''));
   featureCard(grid,'Awaiting evidence',String(standings?.unrankedCount??'--'));
   featureCard(grid,'Ranked members',Array.isArray(standings?.rankings)?fmt(standings.rankings.length):'Unknown');
   if(partial.has(me.id))make('p','Your score includes captured activity; more evidence may still arrive. Final prizes require complete evidence.',out,'sx-caption');
   if(standings?.mine?.reason)make('p',standings.mine.reason==='baseline-unavailable'?'Your handicap baseline is unavailable.':'Your activity evidence is awaiting verification.',out,'sx-caption');
   make('h3','Leaderboard',out);
   if(!standings?.rankings?.length)emptyState(out,'Awaiting verified evidence',competitionLaneName(current)==='Ranked-war competition'?'Scores will appear when ranked-war combat evidence is collected. Missing evidence does not count as zero.':'Captured energy will appear after member gym log synchronisation. Missing logs do not count as zero.');
   else{
    make('p','Updated '+stamp(standings.asOf),out,'sx-caption');
    const changes=new Map((standings.dailyTop10||[]).map(r=>[r.id,r.change]));
    const max=Math.max(0,...standings.rankings.filter(r=>Number.isFinite(r.score)&&r.score>=0).map(r=>r.score));
    const tools=make('div',null,out,'fs-comp-rank-tools'),search=make('input',null,tools);search.type='search';search.placeholder='Find member';search.setAttribute('aria-label','Search competition leaderboard');
    const mine=button('My position',tools,()=>{if(!fresh())return;search.value='';drawRanks();const target=list.querySelector('[data-mine=true]');if(target){target.scrollIntoView({block:'nearest'});target.focus({preventScroll:true});}});mine.disabled=!standings.rankings.some(r=>r.id===me.id);
    const count=make('p',null,out,'sx-caption');count.setAttribute('role','status');const list=make('div',null,out,'fs-comp-rank-list');
    function drawRanks(){list.replaceChildren();const q=search.value.trim().toLowerCase(),rows=standings.rankings.filter(r=>!q||String(r.name).toLowerCase().includes(q)||String(r.rank)===q);count.textContent=rows.length+' of '+standings.rankings.length+' ranked members';
     for(const row of rows){const card=make('div',null,list,'fs-visual-rank');card.dataset.mine=String(row.id===me.id);card.tabIndex=-1;const line=make('div',null,card,'fs-visual-line'),identity=make('span',null,line,'fs-rank-name');make('span','#'+row.rank,identity,'fs-rank-number');make('span',row.name+(row.id===me.id?' (you)':''),identity);
      make('strong',scoreName(row.score),line,'sx-accent');fsVisualTrack(line,row.score,max,row.rank===1?'#4ade80':row.id===me.id?'#38bdf8':'#64748b');
      const change=changes.get(row.id),note=[partial.has(row.id)?'Partial evidence':'',Number.isFinite(change)&&change!==0?(change>0?'Up '+change:'Down '+Math.abs(change))+' places':''].filter(Boolean).join(' / ');if(note)make('small',note,card,'sx-caption');}
     if(!rows.length)make('p','No matching ranked members',list,'sx-caption');
    }search.oninput=()=>{if(fresh())drawRanks()};drawRanks();
   }
   if(canManage){
    const unranked=standings?.unranked||[];
    const d=make('details',null,out,'sx-card');make('summary','Competition review ('+unranked.length+' awaiting evidence)',d);
    if(current.awaitingResults&&!current.reviewAvailable)make('p','Allow 48 hours after scoring closes for missing logs to recover.',d,'sx-caption');
    if(current.awaitingResults&&!current.cutoffRosterVerified)make('p','Finish roster could not be verified. Do not guess eligibility; cancellation is available.',d,'sx-warn');
    make('p','No manual scores. Review actions require an audit reason and cannot be undone here.',d,'sx-caption');
    const label=make('label','Review reason (10-300 characters)',d,'sx-field'),reason=make('textarea',null,label);reason.rows=3;reason.maxLength=300;reason.style.cssText='width:100%;background:var(--sx-card);color:inherit;padding:8px;border:1px solid var(--sx-border);border-radius:8px';
    const sendReview=(type,control,player)=>{
     if(!fresh()||busy)return;
     const why=reason.value.trim();
     if(why.length<10||why.length>300||/[\x00-\x1f\x7f]/.test(why)){actionNotice.textContent='Enter a single-line review reason of 10-300 characters.';actionNotice.className='sx-warn';return;}
     const message=type==='cancel_open'?'Cancel this competition without awarding prizes?':'Exclude this unverified participant from the final ranking?';
     if(confirm(message))void save({type,id:current.id,expectedRevision:current.revision,reason:why,...(player?{player}:{})},control);
    };
    for(const r of unranked){
     const card=make('div',null,d,'sx-row'),info=make('div',null,card);make('strong',r.name,info);make('p',r.reason==='baseline-unavailable'?'Baseline unavailable':'Awaiting logs',info,'sx-caption');
     if(current.reviewAvailable&&current.cutoffRosterVerified&&standings?.rankings?.length){const b=button('Exclude',card,()=>sendReview('exclude_unverified',b,r.id));}
    }
    const cancel=button('Cancel competition without prizes',d,()=>sendReview('cancel_open',cancel));cancel.style.marginTop='8px';
   }
  }
  if(queue.length){make('h3','Upcoming',out);for(const c of queue.slice(0,3)){const row=make('div',null,out,'sx-row');make('strong',c.title,row);make('span',stamp(c.startAt),row,'sx-caption');competitionPrizeBreakdown(out,c);}}
 }
 function drawCreate(out){
  if(fsSeasonalContext().phase!=='off-season')renderChristmasCompetitionPlanner(out,me,fresh,canManage);
  const card=make('div',null,out,'sx-card');make('h3','Schedule a competition',card);
  make('p','Choose the challenge separately from how scores are calculated. Training challenges pause when ranked war is matched.',card,'sx-caption');
  const field=(label,type,value)=>{const l=make('label',label,card,'sx-field'),n=make('input',null,l);n.type=type;n.value=value;return n;};
  const kind=caseSelect(card,'Competition type',[['practice','Practice - no cash prizes'],['regular','Regular competition']],'practice');
  const title=field('Competition name','text','');title.maxLength=89;title.placeholder='Weekly Training Challenge';
  fsReadableNotes(card,'Practice competitions',['Use actual member gym evidence and occupy the normal competition slot.','May post labelled Discord announcements.','Results do not count towards competitive career totals.']);
  const next=new Date(Math.ceil((Date.now()+60000)/3600000)*3600000).toISOString();
  const date=field('Start date (TCT / UTC)','date',next.slice(0,10)),time=field('Start time (TCT / UTC)','time',next.slice(11,16));
  const duration=caseSelect(card,'Duration',[['1','Daily - 1 day'],['7','Weekly - 7 days'],['30','Monthly - 30 days'],['custom','Custom']], '7');
  const custom=field('Custom duration (days)','number','7');custom.min='1';custom.max='90';custom.parentElement.hidden=true;duration.onchange=()=>{custom.parentElement.hidden=duration.value!=='custom'};
  const rankedEnabled=data.launch?.ranked===true&&Number.isSafeInteger(data.rankedMatch?.warId);
  const metric=caseSelect(card,'Challenge',[['gym_energy','Energy used at the gym'],...(rankedEnabled?[['ranked_war','Successful ranked-war attacks'],['ranked_war_respect','Recorded ranked-war respect'],['ranked_war_energy','Ranked-war energy spent']]:[])],'gym_energy');
  const challengeHint=make('p','Counts energy actually spent on gym training from timestamped gym logs. Energy gained, attacking and refills do not count.',card,'sx-caption');
  const matchHint=make('p','',card,'sx-caption');matchHint.hidden=true;
  const mode=caseSelect(card,'Scoring method',[['standard','Total energy trained (E)'],['handicap','Gym energy with automatic handicap'],['percentage','Percentage of expected gym energy'],['improvement','Improvement against gym baseline']], 'standard');
  const scoringHint=make('p','Adjusted modes require a verified 30-day baseline. Missing baselines remain unranked.',card,'sx-caption');
  const label=make('label','Prizes by finishing position (whole dollars, one per line)',card,'sx-field'),prizes=make('textarea',null,label);prizes.rows=4;prizes.placeholder='50000000\n30000000\n20000000';prizes.style.cssText='width:100%;background:var(--sx-card);color:inherit;padding:8px;border:1px solid var(--sx-border);border-radius:8px';
  const prizeType=caseSelect(card,'Prize type',data.itemPrizesEnabled===true?[['cash','Cash'],['items','Items']]:[['cash','Cash']],'cash');
  const itemLabel=make('label','Item prizes by finishing position (one line per place)',card,'sx-field'),itemInput=make('textarea',null,itemLabel);
  itemInput.rows=4;itemInput.placeholder='10 x Xanax\n1 x Drug Pack\n4 x Energy Drink';itemInput.style.cssText=prizes.style.cssText;
  const prizePreview=make('div',null,card);
  const syncPrizePreview=()=>{prizePreview.replaceChildren();const values=prizes.value.trim()?prizes.value.split(/[\n,]/).map(v=>v.trim()):[];if(kind.value==='practice'){competitionPrizeBreakdown(prizePreview,{practice:true,prizes:[]});return}if(prizeType.value==='items'){try{competitionPrizeBreakdown(prizePreview,{prizes:[],itemPrizes:parseCompetitionItemPrizes(itemInput.value)})}catch(e){make('p',e.message,prizePreview,'sx-warn')}return}if(values.length>20||values.some(v=>!/^\d+$/.test(v)||!Number.isSafeInteger(Number(v)))){make('p','Enter up to 20 whole-dollar amounts, one per position.',prizePreview,'sx-warn');return}competitionPrizeBreakdown(prizePreview,{prizes:values.map(Number)});};
  const isRanked=()=>metric.value!=='gym_energy';
  const syncKind=()=>{if(isRanked()&&!(data.launch?.rankedCoverage&&data.launch?.rankedSettlement))kind.value='practice';const practice=kind.value==='practice';const items=prizeType.value==='items';prizeType.disabled=practice;prizes.disabled=practice||items;label.hidden=practice||items;itemLabel.hidden=practice||!items;itemInput.disabled=practice||!items;title.maxLength=practice?89:100;syncPrizePreview();};
  prizes.addEventListener('input',syncPrizePreview);itemInput.addEventListener('input',syncPrizePreview);prizeType.addEventListener('change',syncKind);
  const syncMetric=()=>{const ranked=isRanked();kind.disabled=ranked&&!(data.launch?.rankedCoverage&&data.launch?.rankedSettlement);mode.disabled=ranked;if(ranked){mode.value='standard';const earliest=Math.max(Date.now()+60000,data.rankedMatch.startAt);const chosen=Date.parse(date.value+'T'+time.value+':00Z');if(chosen<earliest){const iso=new Date(Math.ceil(earliest/60000)*60000).toISOString();date.value=iso.slice(0,10);time.value=iso.slice(11,16);}matchHint.textContent='Bound to '+(data.rankedMatch.opponentName||'opponent '+data.rankedMatch.opponentId)+' | war #'+data.rankedMatch.warId+' | Starts '+stamp(data.rankedMatch.startAt)+(kind.disabled?' | Practice only during verification':'');challengeHint.textContent=metric.value==='ranked_war'?'One point per successful attack against the matched opponent.':metric.value==='ranked_war_respect'?'Recorded respect earned from successful attacks, not official individual score.':'25 E per recognised ranked attack, including losses and stalemates.';scoringHint.textContent='Raw scoring only. Ends at the earlier of configured duration or war completion.';}else{challengeHint.textContent='Counts energy actually spent on gym training. Attacking and refills do not count.';scoringHint.textContent='Adjusted modes require a verified 30-day baseline.';}matchHint.hidden=!ranked;syncKind();};
  syncMetric();metric.addEventListener('change',syncMetric);kind.addEventListener('change',syncKind);
  let requestId=null,previewRevision=0;
  const notice=make('p','',card,'sx-caption');notice.setAttribute('role','status');
  const actions=make('div',null,card,'sx-tabs');
  const previewOutput=make('div',null,card,'sx-card');previewOutput.hidden=true;previewOutput.setAttribute('role','status');
  const draft=()=>{
   if(!requestId)requestId=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
   return competitionCreateBody({id:requestId,title:title.value,date:date.value,time:time.value,duration:duration.value,customDays:custom.value,metric:metric.value,mode:mode.value,warId:isRanked()?data.rankedMatch.warId:null,practice:kind.value==='practice',prizes:kind.value==='practice'?'':(prizeType.value==='items'?'':prizes.value),itemText:kind.value==='regular'&&prizeType.value==='items'?itemInput.value:''});
  };
  function invalidatePreview(){previewRevision++;previewOutput.hidden=true;previewOutput.replaceChildren();notice.textContent='';}
  for(const control of [kind,title,date,time,duration,custom,metric,mode,prizes,prizeType,itemInput]){control.addEventListener('input',invalidatePreview);control.addEventListener('change',invalidatePreview);}
  const preview=button('Check readiness',actions,async()=>{
   if(!fresh()||!canManage||busy)return;
   let payload;try{payload=draft()}catch(e){notice.textContent=e.message;notice.className='sx-warn';return;}
   const revision=++previewRevision;busy=true;preview.disabled=true;create.disabled=true;previewOutput.hidden=true;
   notice.textContent='Checking verified faction evidence...';notice.className='sx-caption';
   try{
    const result=await v3('competitions','PUT',auth,{...payload,type:'preview'});
    if(!fresh()||revision!==previewRevision||!card.isConnected)return;
    const r=result?.readiness;
    if(!r||!Array.isArray(r.blockers)||!Array.isArray(r.warnings)||!r.prizes)throw Error('Invalid readiness response');
    notice.textContent='';previewOutput.replaceChildren();previewOutput.hidden=false;
    make('h3',r.blockers.length?'Not ready to start now':r.warnings.length?'Ready with warnings':'Current checks passed',previewOutput);
    const grid=make('div',null,previewOutput,'sx-grid');
    const count=v=>Number.isInteger(v)&&v>=0?String(v):'Unknown';
    featureCard(grid,'Verified roster',count(r.rosterCount));
    featureCard(grid,r.ranked?'Combat coverage':'Recent gym evidence',r.ranked?'Verified after scoring':count(r.recentEvidenceCount)+' / '+count(r.rosterCount));
    featureCard(grid,'Baseline ready',r.baselineRequired?count(r.baselineReadyCount)+' / '+count(r.rosterCount):'Not required');
    featureCard(grid,'Current phase',r.phaseVerified?phaseName(r.phase):'Unknown');
    for(const code of r.blockers)make('p',competitionReadinessLabels[code]||'Readiness check unavailable',previewOutput,'sx-warn');
    for(const code of r.warnings)make('p',competitionReadinessLabels[code]||'Review required',previewOutput,'sx-caption');
    if(r.itemPrizes?.length)competitionPrizeBreakdown(previewOutput,{prizes:[],itemPrizes:r.itemPrizes});else make('p','Prize pool: '+competitionMoney(r.prizes.total)+' / '+count(r.prizes.positions)+' positions',previewOutput);
    if(r.prizes.twoWayFirstTie)make('p','Example: two tied first-place players receive '+competitionMoney(r.prizes.twoWayFirstTie.each)+' each; '+competitionMoney(r.prizes.twoWayFirstTie.unallocated)+' remains unallocated from the tied pool.',previewOutput,'sx-caption');
    make('p','Checked '+stamp(r.asOf)+'. '+(r.ranked?'Ranked contest is tied to the verified match; final coverage is checked separately.':'Recent evidence means verified gym coverage within 24 hours, not current consent or guaranteed eligibility. Baselines and roster are checked again at enrolment.')+' This preview does not allocate prizes.',previewOutput,'sx-caption');
   }catch(e){if(fresh()&&revision===previewRevision&&card.isConnected){notice.textContent=e.message||'Readiness check unavailable';notice.className='sx-warn';}}
   finally{busy=false;if(preview.isConnected)preview.disabled=false;if(create.isConnected)create.disabled=false;}
  });
  const create=button('Schedule competition',actions,()=>{
   if(!fresh()||!canManage||busy)return;
   try{
    const payload=draft();
    if(confirm(payload.practice?'Schedule practice competition '+payload.title+'? No prizes; actual challenge evidence and its designated competition slot.':'Schedule '+payload.title+' with '+(payload.itemPrizes?.length?competitionItemText(payload.itemPrizes):competitionMoney(payload.prizes.reduce((a,b)=>a+b,0)))+' in prizes?'))void save(payload,create);
   }catch(e){notice.textContent=e.message;notice.className='sx-warn';}
  },'sx-primary');
 }
 function drawQueue(out){
  make('h3','Scheduled competitions',out);
  if(!queue.length)emptyState(out,'Queue empty','Create a competition to schedule it.');
  for(const c of queue){const card=make('div',null,out,'sx-card');make('strong',c.title,card);make('p',stamp(c.startAt)+' / '+competitionDuration(c.durationMs)+' / '+competitionChallengeName(c.metric)+' / '+modeName(c.mode,c.metric),card,'sx-caption');competitionPrizeBreakdown(card,c);
   const b=button('Cancel scheduled competition',card,()=>{if(fresh()&&confirm('Cancel '+c.title+'?'))void save({type:'cancel',id:c.id,expectedRevision:c.revision},b);});}
 }
 function drawPrizes(out){
  make('h3','Outstanding prize payments',out);
  const pending=Array.isArray(data.outstandingPrizes)?data.outstandingPrizes:[];
  featureCard(out,'Outstanding total (listed)',competitionMoney(pending.reduce((a,b)=>a+b.prize,0)));
  make('p','Send money in Torn separately. Mark paid only after confirming the transfer.',out,'sx-caption');
  if(!pending.length)emptyState(out,'No outstanding prizes','Verified prize obligations will appear here.');
  for(const p of pending){const card=make('div',null,out,'sx-card');make('strong',p.title+(p.rank===null?' / History erased':' / #'+p.rank),card);link('Player '+p.player,'profiles.php?XID='+p.player,card);make('p',competitionMoney(p.prize),card);
   const b=button('Mark paid',card,()=>{if(fresh()&&confirm('Confirm '+competitionMoney(p.prize)+' already paid to player '+p.player+'?'))void save({type:'mark_paid',id:p.competition,player:p.player},b);},'sx-primary');}
 }
 function drawDelivery(out){
  if(!canManage)return;
  const launch=data.launch;
  const setup=make('div',null,out,'sx-card');make('h3','Competition launch controls',setup);
  if(!launch)make('p','Launch configuration is not reported by this Worker version.',setup,'sx-warn');
  else{
   for(const [key,label] of [['lifecycle','Automatic lifecycle'],['scoring','Verified scoring'],['collection','Gym evidence collection'],['settlement','Automatic settlement'],['discord','Discord announcements'],['destinationConfigured','Separate Discord destination']]){
    const row=make('div',null,setup,'sx-row');make('strong',label,row);
    make('span',launch[key]===true?(key==='destinationConfigured'?'Configured':'Enabled'):'Not enabled',row,launch[key]===true?'sx-good':'sx-warn');
   }
   if(!launch.destinationConfigured)make('p','Configure a dedicated competition webhook and channel in Cloudflare. The adoption report webhook is never used as a fallback.',setup,'sx-warn');
   make('p','Configuration status only: Discord verifies the actual destination before publishing. Settings are managed in Cloudflare; no credentials or channel IDs are displayed here.',setup,'sx-caption');
  }
  const itemPending=Array.isArray(data.outstandingItems)?data.outstandingItems:[];
  if(data.itemPrizesEnabled===true){make('h3','Outstanding item prizes',out);if(!itemPending.length)make('p','No outstanding item prizes.',out,'sx-caption');for(const p of itemPending){const card=make('div',null,out,'sx-card');make('strong',p.title+(p.rank===null?' / History erased':' / #'+p.rank),card);link('Player '+p.player,'profiles.php?XID='+p.player,card);make('p',competitionItemText(p.items),card);const b=button('Mark items sent',card,()=>{if(fresh()&&confirm('Confirm '+competitionItemText(p.items)+' already sent to player '+p.player+' in Torn?'))void save({type:'mark_item_paid',id:p.competition,player:p.player},b);},'sx-primary');}}
  make('h3','Discord delivery review',out);
  const issues=Array.isArray(data.deliveryIssues)?data.deliveryIssues:[];
  make('p','Check the configured Discord channel before retrying. An uncertain request may already have posted.',out,'sx-caption');
  if(!issues.length)emptyState(out,'No unresolved announcement deliveries','Rate limits are retried automatically; uncertain sends are not.');
  for(const issue of issues){
   const card=make('div',null,out,'sx-card');make('strong',issue.title,card);make('p',issue.eventKey+' / '+issue.state+' / '+stamp(issue.updatedAt),card,'sx-caption');
   const actions=make('div',null,card,'sx-tabs');
   for(const [decision,label,question] of [['retry','Retry','I checked Discord and confirmed this message was not posted. Retry?'],['skip','Skip','Close this delivery without sending another message?']]){
    const b=button(label,actions,()=>{if(fresh()&&confirm(question))void save({type:'resolve_delivery',id:issue.competition,eventKey:issue.eventKey,decision,confirmed:true,expectedUpdatedAt:issue.updatedAt},b);});
   }
  }
 }
 function drawHistory(out){
  make('h3','Your competition career',out);
  make('p','Practice results remain in history but are excluded from career totals.',out,'sx-caption');
  const grid=make('div',null,out,'sx-grid');
  for(const [label,value] of [['Entered',fmt(career.entered)],['Wins',fmt(career.wins)],['Podiums',fmt(career.podiums)],['Average rank',Number.isFinite(career.averageRank)?career.averageRank.toFixed(1):'--'],['Win rate',Number.isFinite(career.winRate)?career.winRate.toFixed(1)+'%':'--'],['Prize earnings',competitionMoney(career.earned)],['Paid',competitionMoney(career.paid)],['Outstanding',competitionMoney(career.outstanding)]])featureCard(grid,label,value);
  const valid=Number.isFinite(career.entered)&&career.entered>0&&Number.isFinite(career.wins)&&Number.isFinite(career.podiums)&&career.wins>=0&&career.wins<=career.podiums&&career.podiums<=career.entered;
  if(valid)fsVisualBars(out,'Career finishing positions',[['Wins',career.wins,'#4ade80'],['Other podiums',career.podiums-career.wins,'#38bdf8'],['Outside podium',career.entered-career.podiums,'#94a3b8']],fmt,career.entered);
  if(Number.isFinite(career.paid)&&Number.isFinite(career.outstanding)&&career.paid>=0&&career.outstanding>=0)fsVisualBars(out,'Cash prize payments',[['Paid',career.paid,'#4ade80'],['Outstanding',career.outstanding,'#fbbf24']],competitionMoney,career.paid+career.outstanding);
  const list=make('div',null,out,'fs-comp-rank-list');for(const r of data.history){const row=make('div',null,list,'sx-card fs-comp-history-row');const head=make('div',null,row,'fs-prize-heading');make('strong',r.title,head);make('strong','#'+r.rank,head,'sx-accent');make('span',r.items?.length?competitionItemText(r.items)+(r.itemPaidAt?' sent':' due'):competitionMoney(r.prize)+(r.prize>0?(r.paidAt?' paid':' due'):''),row,'sx-caption');}
  if(!data.history.length)make('p','No ranked results yet.',out,'sx-caption');
  if(canManage&&finished.length){make('h3','Completed faction competitions',out);for(const c of finished){const d=make('details',null,out,'sx-card');make('summary',c.title+' / '+(c.itemPrizes?.length?'Item prizes':competitionMoney(c.allocated)),d);completionCard(d,c);}}
 }
 show(prefs.tab);
}

function featureRoute(k){
 if(k==='stats_all'&&!innerCircleMember(verified)&&rosterDays==='yesterday')rosterDays=1;
 return ({personal:'history?days='+(historyYesterday?3:historyDays),objectives:'objectives?period='+objectivePeriod,leaderboard:'leaderboard?period='+rankPeriod,circle_home:'roster?days=7',circle_summary:'roster?days='+(circleSummaryPeriod==='yesterday'?'1&period=yesterday':circleSummaryPeriod),circle_member:'profile?player='+circleMemberId+'&days='+circleMemberDays,circle_development:'development?scope=faction',circle_oc:'oc-report?days='+ocDays,circle_resources:'resource-report?days='+(resourcePeriod==='yesterday'?'1&period=yesterday':resourcePeriod),stats_all:'roster?days='+(rosterDays==='yesterday'?'1&period=yesterday':rosterDays),case_management:'cases',reports:'war-intel?section=summary'+(innerCircleMember(verified)?'&strategic=1':'')+(intelPlayer?'&player='+encodeURIComponent(intelPlayer):''),manage_faction:'admin',development:'development',competitions:'competitions'})[k];
}
async function loadFeatureRead(k,auth,route=featureRoute(k)){
 if(!route)throw Error('Unknown faction section');
 const bundle=!['personal','circle_home','circle_member','manage_faction','competitions'].includes(k);
 const ask=bundle&&accessEnvelopeMode!==false;
 const dataTask=v3(route+(ask?(route.includes('?')?'&':'?')+'withAccess=1':''),'GET',auth);
 // The first visit probes the optional envelope and verifies the account in
 // parallel. On older Workers continue using the parallel path. Never paint
 // protected data before validating the same account and fresh permissions.
 const meTask=(!bundle||accessEnvelopeMode!==true)?v3('me','GET',auth):null;
 const [payload,full]=await Promise.all([dataTask,meTask]);
 if(ask&&payload?.accessVersion===1){
  const a=payload.access;
  if(!a||!Array.isArray(a.permissions)||!Array.isArray(a.groups)||!Object.hasOwn(payload,'data'))throw Error('Invalid faction access envelope');
  if(session?.token===auth)accessEnvelopeMode=true;
  return {data:payload.data,me:{...(full||verified),...a}};
 }
 if(ask&&session?.token===auth)accessEnvelopeMode=false;
 return {data:payload,me:full||await v3('me','GET',auth)};
}
const PAGE_CACHE_MS=30000;
function featureCacheKey(k,route){return k+'|'+route}
function accessSignature(a){return JSON.stringify([a?.id,[...(a?.groups||[])].sort(),[...(a?.permissions||[])].sort(),a?.competitionsEnabled===true])}
function cacheableFeature(k){return ['circle_home','circle_summary','stats_all','circle_development','circle_resources','circle_oc','reports','leaderboard','development','objectives','personal'].includes(k)}
function readFeatureCache(k,route,auth){
 const entry=featureCache.get(featureCacheKey(k,route)),age=Date.now()-Number(entry?.at);
  if(entry&&Math.floor(entry.at/86400000)!==Math.floor(Date.now()/86400000))return null;
 if(!entry||!cacheableFeature(k)||entry.auth!==auth||session?.token!==auth||age<0||age>=PAGE_CACHE_MS||entry.signature!==accessSignature(verified)||!allowedFeature(k))return null;
 return entry;
}
function fetchFeatureCached(k,route,auth){
 const key=featureCacheKey(k,route),pending=featurePending.get(key);
 if(pending?.auth===auth)return pending.task;
 const revision=featureCacheRevision,requestDay=Math.floor(Date.now()/86400000);
 const task=(async()=>{
  const result=await loadFeatureRead(k,auth,route);
  if(revision===featureCacheRevision&&requestDay===Math.floor(Date.now()/86400000)&&cacheableFeature(k)&&session?.token===auth&&allowedFeature(k)&&!document.hidden&&accessSignature(result.me)===accessSignature(verified)){
   featureCache.set(key,{...result,auth,at:Date.now(),signature:accessSignature(result.me)});
   if(featureCache.size>12)featureCache.delete(featureCache.keys().next().value);
  }
  return result;
 })();
 featurePending.set(key,{auth,task});
 const clean=()=>{if(featurePending.get(key)?.task===task)featurePending.delete(key)};
 task.then(clean,clean);
 return task;
}
function backgroundFeatureCheck(k,route,auth){
 const revision=featureCacheRevision;
 return fetchFeatureCached(k,route,auth).then(({me})=>{
  if(session?.token!==auth||revision!==featureCacheRevision)return;
  if(!me||!Array.isArray(me.permissions)||accessSignature(me)!==accessSignature(verified)){invalidateConnection();drawIdentity();return}
 },e=>{
  if(session?.token===auth&&revision===featureCacheRevision&&(e.status===401||e.status===403)){invalidateConnection();drawIdentity()}
 });
}
function queueFeaturePrefetch(current,auth){
 if(featurePrefetchTimer||!innerCircleMember(verified)||document.hidden||panel.hidden)return;
 featurePrefetchTimer=setTimeout(()=>{
  featurePrefetchTimer=null;
  if(session?.token!==auth||panel.hidden||document.hidden)return;
  if(activeFeature!==current)return;
  const candidate=['stats_all','circle_home','reports'].find(k=>k!==current&&allowedFeature(k)&&!readFeatureCache(k,featureRoute(k),auth)&&!featurePending.has(featureCacheKey(k,featureRoute(k))));
  if(candidate)void backgroundFeatureCheck(candidate,featureRoute(candidate),auth);
 },300);
}
async function selectFeature(k,force=false){
 if(!allowedFeature(k)){clearFeatureAccess();return}
 if(panel.hidden||document.hidden)return;
 const previousFeature=activeFeature,previousScroll=panel.scrollTop;activeFeature=k;if(!innerCircleMember(verified))lastMemberWorkspace={player:verified.id,key:k};ocReadinessView=null;clearTimeout(featurePrefetchTimer);featurePrefetchTimer=null;const epoch=++featureEpoch,auth=session.token,started=performance.now();
 const fresh=()=>epoch===featureEpoch&&activeFeature===k&&!panel.hidden&&!document.hidden&&allowedFeature(k)&&session.token===auth;
 for(const b of featureTabs.querySelectorAll('button')){const active=b.dataset.feature===k;b.setAttribute('aria-pressed',String(active));if(b.dataset.feature){if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}}
 if(featureTabs.classList.contains('fs-grouped-nav'))syncCircleSectionNav(k);
 if(previousFeature!==k)panel.scrollTop=0;
 featureBody.replaceChildren();
 const circle=innerCircleMember(verified),title=sectionLabel(k,featureDefs.find(x=>x[0]===k)[1],circle);
 const {bar:heading,actions:headingActions,refresh:refreshControl}=fsToolbar(featureBody,title,()=>{if(fresh()){restoreWorkspaceRefreshFocus=document.activeElement===refreshControl;void selectFeature(k,true)}},{topLevel:true});
 const headingFocused=previousFeature===k&&restoreWorkspaceRefreshFocus;restoreWorkspaceRefreshFocus=false;
 if(headingFocused)refreshControl.focus({preventScroll:true});
 if(k==='seasonal'){renderSeasonalPreparation(featureBody,fresh);return}
 if(k==='circle_member'){
  const controls=make('div',null,featureBody,'sx-card fs-member-lookup');
  if(allowedFeature(circleMemberFrom)&&circleMemberFrom!=='circle_member')button('Back to '+(featureDefs.find(x=>x[0]===circleMemberFrom)?.[1]||'Members'),controls,()=>{if(fresh())void selectFeature(circleMemberFrom)});
  const lookup=make('div',null,controls,'fs-inline-lookup');const label=make('label','Player ID',lookup,'sx-field'),input=make('input',null,label);input.type='text';input.inputMode='numeric';input.value=circleMemberId||'';input.placeholder='Member ID';
  button('Find member',lookup,()=>{
   const v=input.value.trim(),id=Number(v);
   if(!/^[1-9][0-9]{0,9}$/.test(v)||!validId(id)){input.setCustomValidity('Enter a valid player ID');input.reportValidity();return}
   openCircleMember(id,circleMemberFrom,fresh);
  },'sx-primary');
  input.oninput=()=>input.setCustomValidity('');
  input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();const v=input.value.trim();if(/^[1-9][0-9]{0,9}$/.test(v))openCircleMember(Number(v),circleMemberFrom,fresh)}};
  periodButtons(controls,[[7,'7d'],[14,'14d'],[30,'30d']],circleMemberDays,d=>{if(fresh()){circleMemberDays=d;void selectFeature(k)}});
  if(!validId(circleMemberId)){make('p','Choose Member intel on any member row, or enter a current faction member ID.',controls,'sx-caption');return}
 }
 if(k==='reports'){
  const lookup=make('div',null,featureBody,'fs-inline-lookup fs-combat-lookup');const label=make('label','Combat history / player ID (optional)',lookup,'sx-field');
  const input=make('input',null,label);input.type='text';input.inputMode='numeric';input.value=intelPlayer;input.placeholder='All players';
  const search=button('Search',lookup,()=>{if(!fresh())return;const v=input.value.trim();if(v&&!/^[1-9][0-9]{0,9}$/.test(v)){input.setCustomValidity('Enter a valid player ID');input.reportValidity();return}intelPlayer=v;void selectFeature(k)});input.oninput=()=>input.setCustomValidity('');input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();search.click()}};
  if(intelPlayer)button('All players',lookup,()=>{if(fresh()){intelPlayer='';void selectFeature(k)}});
 }
 if(k==='circle_summary')periodButtons(featureBody,[[1,'Today'],['yesterday','Yesterday'],[3,'3d'],[7,'7d'],[30,'30d']],circleSummaryPeriod,p=>{if(fresh()){circleSummaryPeriod=p;void selectFeature(k)}});
 if(k==='circle_oc')periodButtons(featureBody,[[7,'7d'],[30,'30d'],[90,'90d']],ocDays,p=>{if(fresh()){ocDays=p;void selectFeature(k)}});
 if(k==='circle_resources')periodButtons(featureBody,[[1,'Today'],['yesterday','Yesterday'],[3,'3d'],[7,'7d'],[30,'30d']],resourcePeriod,p=>{if(fresh()){resourcePeriod=p;void selectFeature(k)}});
 if(k==='personal')periodButtons(featureBody,[[1,'Today'],['yesterday','Yesterday'],[3,'3d'],[7,'7d'],[14,'14d'],[30,'30d'],[90,'90d']],historyYesterday?'yesterday':historyDays,d=>{historyYesterday=d==='yesterday';historyDays=historyYesterday?1:d;void selectFeature(k)});
 if(k==='objectives'||k==='leaderboard')periodButtons(featureBody,[['today','Today'],['yesterday','Yesterday']],k==='objectives'?objectivePeriod:rankPeriod,p=>{if(k==='objectives')objectivePeriod=p;else rankPeriod=p;void selectFeature(k)});
 const output=make('div',null,featureBody,'fs-workspace-content fs-workspace-surface');
 try{
  const route=featureRoute(k);
  const cached=!force?readFeatureCache(k,route,auth):null;
  if(force)clearPageCache();
  fsSetWorkspaceState(output,cached?'ready':'loading');if(!cached)loadingState(output,'Loading verified faction data',true);
  const {me,data:rawData}=cached?{me:verified,data:cached.data}:await fetchFeatureCached(k,route,auth);
  // Personal evidence is a view-local overlay, never a mutation of the verified cache.
  const data=k==='objectives'&&rawData?{...rawData,fields:Array.isArray(rawData.fields)?rawData.fields.map(field=>({...field})):[]}:rawData;
  if(!fresh())return;
  if(me?.id!==identity?.id||!Array.isArray(me.permissions))throw Error('Invalid faction access');
  const changed=accessSignature(me)!==accessSignature(verified);verified=me;updateBriefingNotice();
  if(changed){clearPageCache();clearProfile();if(!me.permissions.includes('status_bar'))hideBar();if(!me.permissions.includes('war')){clearOrders('War access changed.');metrics.hidden=true;refresh.hidden=true;}drawIdentity();renderFeatureAccess();return}
  if(innerCircleMember(me)&&k!=='circle_member'){
   const choices=featureDefs.filter(([key])=>allowedFeature(key));
   const home=innerCircleStart(choices);
   const pin=button(home===k?'Start page':'Set as start',headingActions,()=>{
    if(!fresh()||!innerCircleMember(verified))return;
    try{localStorage.setItem('factionstaxx-circle-start-'+me.id,k);pin.textContent='Start page';pin.disabled=true}
    catch{pin.textContent='Could not save on this device'}
   });
   pin.disabled=home===k;
  }
  if(!fresh())return;
  output.replaceChildren();fsSetWorkspaceState(output,'ready');
  const elapsed=Math.round(performance.now()-started);heading.title=(cached?'Recent snapshot':'Verified data')+' loaded in '+elapsed+' ms';console.debug('[FactionStaxx] '+k+' '+(cached?'cached':'verified')+' data '+elapsed+'ms');
  const sourceNote=make('p',cached?'Recent snapshot / '+Math.floor((Date.now()-cached.at)/1000)+'s old / Refresh for latest':'Access verified / '+new Date().toISOString().slice(11,16)+' TCT',output,'sx-caption fs-data-source');
  sourceNote.title=heading.title+(cached?' / Refresh for latest.':'');sourceNote.dataset.source=cached?'cached':'verified';
  if(cached)void backgroundFeatureCheck(k,route,auth);
  queueFeaturePrefetch(k,auth);
  if(k==='circle_member'){
   const player=circleMemberId;
   if(data?.id!==player||!Array.isArray(data.sections))throw Error('Invalid member intelligence response');
   make('h3',String(data.name||player)+' ['+player+']',output);
   make('p','Current faction member / '+(Number.isSafeInteger(data.days)?data.days+' days in faction':'Tenure unavailable'),output,'sx-caption');
   const actions=make('div',null,output,'sx-tabs fs-profile-actions');link('Torn profile','profiles.php?XID='+player,actions);
   if(allowedFeature('reports'))button('Combat history',actions,()=>{if(fresh()){intelPlayer=String(player);void selectFeature('reports')}});
   if(allowedFeature('circle_development'))button('Growth review',actions,()=>{if(fresh()){circleReviewMode='all';circleReviewQuery=String(player);void selectFeature('circle_development')}});
   if(allowedFeature('case_management'))button('Cases',actions,()=>{if(fresh()){caseFilter='all';caseQuery=String(player);void selectFeature('case_management')}});
   renderProfileSections(output,data,me,player,circleMemberDays,()=>{if(fresh()){caseFilter='all';caseQuery=String(player);void selectFeature('case_management')}});
   return;
  }
  if(k==='circle_summary'){
   if(!Array.isArray(data?.members)||data.days!==(circleSummaryPeriod==='yesterday'?1:circleSummaryPeriod)||data.period!==(circleSummaryPeriod==='yesterday'?'yesterday':'current'))throw Error('Selected report period unavailable.');
   await renderCircleSummary(output,data.members,circleSummaryPeriod,auth,fresh);return;
  }
  if(k==='competitions'){renderCompetitions(output,data,me,auth,fresh);return}
  // Render primary workspace controls before optional competitions.
  if(k==='circle_home'){renderCircleHome(output,data,me,auth,fresh);void renderCompetitionHome(output,auth,fresh);return}
  if(k==='circle_development'){renderCircleDevelopment(output,data,fresh);return}
  if(k==='circle_resources'){renderFactionResources(output,data,fresh);return}
  if(k==='circle_oc'){renderOCIntel(output,data,fresh);return}
  if(k==='manage_faction'){renderLeadership(output,data,auth,fresh);void renderCompetitionHome(output,auth,fresh);return}
  if(k==='development'){renderOwnDevelopment(output,data,me.id);return}
  if(k==='personal'){
   const activity=make('section',null,output,'fs-member-section');make('h3',historyYesterday?'Yesterday':historyDays===1?'Today':historyDays+' days',activity);
   const gains=historyYesterday?null:data.gymGains;
   renderActivityDashboard(activity,historyDays,historyYesterday,fresh,gains);
   void renderCompetitionHome(output,auth,fresh);
   const itemDetail=fsVisualDetails(output,'Item-use breakdown');renderOwnItemUsage(itemDetail,historyDays,fresh,historyYesterday);
   const statsDetail=make('details',null,output,'sx-card fs-member-detail');make('summary','Current battle stats',statsDetail);showStats(statsDetail,me.stats);
   const gymDetail=make('details',null,output,'sx-card fs-member-detail');make('summary','Captured gym-log breakdown',gymDetail);gymDetail.hidden=historyYesterday;renderLoggedGains(gymDetail,gains);
   const c=make('details',null,output,'sx-card');
   make('summary','Snapshot comparison (net change only)',c);
   make('div','OBSERVED NET CHANGE',c,'sx-caption');
   make('strong',data.gain===null||!Number.isFinite(data.gain)?'Insufficient readings':(data.gain>0?'+':'')+fmt(data.gain),c,'sx-number');
   if(Number.isFinite(data.percent))make('p',(data.percent>0?'+':'')+data.percent.toFixed(2)+'%',c,'sx-caption');
   make('p',stamp(data.firstAt)+' \u2192 '+stamp(data.lastAt),c,'sx-caption');
   make('p','Observed interval only; missing readings are not zero gains.',c,'sx-caption');
   renderGrowth(c,data);c.hidden=historyYesterday;
   const sync=make('details',null,output,'sx-card fs-member-detail');sync.style.marginTop='8px';
   make('summary','Data sharing & collection health',sync);
   const labels={disabled:'Disabled by leadership',permission_disabled:'Your role does not allow collection',not_attempted:'Awaiting first collection',verified:'Verified',key_restricted:'API key does not allow this selection',selection_denied:'Torn denied the API selection',rate_limited:'Torn API rate limited',timeout:'Torn request timed out',request_failed:'Torn or storage request failed',invalid_response:'Unexpected or incomplete API response'};
   const h=me.syncHealth;
   make('p','Battle stats: '+(labels[h?.status]||(!me.collectionEnabled?labels.disabled:me.stats?'Snapshot available':'Awaiting collection diagnostics')),sync,h?.status==='verified'?'sx-good':'sx-caption');
   make('p','Refill flags: '+(labels[h?.refills]||'Not reported'),sync,'sx-caption');
   if(Number.isFinite(h?.at))make('p','Last attempted: '+stamp(h.at),sync,'sx-caption');
   button(gymConsentFor(identity.id)?'Disable gym log sharing':'Enable gym log sharing',sync,()=>void toggleGymConsent(),'sx-primary');
   fsReadableNotes(sync,'Gym log sharing & privacy',['Gym log sharing is enabled by default after acknowledgement.','Competition scores and ranks may appear on faction leaderboards and Discord.','Opting out stops collection and excludes your open competition entry when confirmed by the server.','Erase removes shared competition results; unpaid obligations retain only the player ID, competition and prize until paid.']);
   if(gymWithdrawalPending(identity.id)){make('p','Gym sharing is off locally. Server withdrawal is awaiting confirmation; reconnect to retry.',sync,'sx-warn');button('Retry withdrawal',sync,()=>{lastSessionAttempt=0;void recognize(true)},'sx-primary');}
   button('Erase shared stat history',sync,async()=>{
    if(!fresh()||!confirm('Erase your shared battle-stat history, gym gains, refill flags and competition results, and disconnect? Unpaid prizes remain recorded until paid. Known competition Discord messages will be queued for deletion; unknown or copied messages may remain.'))return;
    try{await v3('erase','PUT',auth);if(!fresh())return;localStorage.setItem('factionstaxx-gym-consent-'+identity.id,'0');setGymWithdrawalPending(identity.id,false);localStorage.setItem('factionstaxx-resource-consent-'+identity.id,'0');localStorage.setItem('factionstaxx-activity-consent-'+identity.id,'0');await disconnect()}
    catch(e){if(fresh())make('p','Erase not confirmed: '+String(e.message||'request failed'),sync,'sx-warn')}
   });
   button('Sync now',sync,()=>void recognize(true),'sx-primary');
   make('p','Automatic checks while Torn is open; collection refreshes around every 15\u201320 minutes. Manual retry is limited to once every two minutes. No API key is stored by the Worker.',sync,'sx-caption');
  }else if(k==='objectives'){
   if(objectivePeriod==='today'){barObjectives=data;barObjectiveAt=Date.now();paintStatusBar();renderMemberCoach(output,data,fresh);}
   const phaseRow=make('div',null,output,'sx-row');phaseRow.style.border='0';const phaseChip=make('span',phaseName(data.phase),phaseRow,'fs-phase');phaseChip.style.color=phaseColor(data.phase);make('span','Evidence '+fmt(data.coverage)+'%',phaseRow,'sx-caption');
   if(data.phase==='war'&&!data.absent){
    make('p','Ranked war \u00b7 training targets paused',output,'sx-accent');
    if(objectivePeriod==='today'&&allowedFeature('war'))button('View my current war orders',output,()=>{ordersBox.open=true;refresh.scrollIntoView({block:'center'});void load(true)},'sx-primary');
   }
   if(!['peace','training'].includes(data.phase)||data.absent)make('p',data.absent?(showAbsenceApprovals?'Approved absence \u00b7 objectives not ranked.':'Objectives paused \u00b7 not ranked.'):'Peacetime objectives are suspended; follow faction orders.',output,'sx-warn');
   const fields=Array.isArray(data.fields)?data.fields.filter(m=>Number.isFinite(m.target)&&m.target>0):[];
   const eligible=['peace','training'].includes(data.phase)&&!data.absent;
   const summary=make('div',null,output,'sx-card fs-member-summary fs-objective-overview');
   make('div',objectivePeriod==='today'?'TODAY\u2019S OBJECTIVES':'YESTERDAY\u2019S OBJECTIVES',summary,'sx-caption');
   const summaryValue=make('strong','',summary,'fs-summary-value'),summaryTrack=make('div',null,summary,'fs-objective-track'),summaryFill=make('span',null,summaryTrack),summaryNote=make('div','',summary,'sx-caption');
   const breakdown=make('div',null,summary,'fs-objective-breakdown');
    function refreshSummary(){
     const met=fields.filter(f=>f.met).length,unknown=fields.filter(f=>!f.met&&!f.known).length,remaining=fields.length-met-unknown;
     summaryValue.textContent=eligible?(fields.length?met+' / '+fields.length+' complete':'No active targets'):'Paused';
     summaryTrack.hidden=!eligible||!fields.length;breakdown.hidden=summaryTrack.hidden;
     summaryFill.style.width='100%';summaryFill.style.background=fields.length?`linear-gradient(to right,#4ade80 0% ${100*met/fields.length}%,#38bdf8 ${100*met/fields.length}% ${100*(met+remaining)/fields.length}%,#64748b ${100*(met+remaining)/fields.length}% 100%)`:'';
     summaryTrack.setAttribute('role','img');summaryTrack.setAttribute('aria-label',met+' complete, '+remaining+' known outstanding, '+unknown+' awaiting evidence');
     breakdown.replaceChildren();if(!breakdown.hidden)for(const [label,value,tone] of [['Complete',met,'good'],['Outstanding',remaining,'active'],['Awaiting evidence',unknown,'unknown']]){const cell=make('div',null,breakdown);cell.dataset.tone=tone;make('strong',fmt(value),cell);make('small',label,cell);}
     summaryNote.textContent=!eligible?'Follow current faction phase':!fields.length?'No active objectives':met===fields.length?'All daily targets reached':'Server and personal evidence / '+(fields.length-met)+' not yet complete';
    }refreshSummary();
   const objectiveGrid=make('div',null,output,'fs-objectives'),objectiveNodes=new Map();
   const icons={gym:'\u26a1',xanax:'\u25c8',energyRefill:'\u21bb',nerveRefill:'\u21bb',hits:'\u2694'};
   for(const m of fields){
    const c=make('div',null,objectiveGrid,'sx-card fs-objective');c.dataset.met=String(!!m.met);c.dataset.evidence=Number.isFinite(m.actual)?'captured':'unknown';
    const color=m.met?'#4ade80':m.actual===null?'#94a3b8':m.key==='xanax'?'#a78bfa':'#38bdf8';
    const label=make('div',(icons[m.key]||'\u2022')+' '+String(m.label),c,'fs-objective-label');label.style.color=color;
    const value=make('div',m.actual===null?'\u2014':fmt(m.actual)+' / '+fmt(m.target),c,'fs-objective-value');value.style.color=color;
    const track=make('div',null,c,'fs-objective-track');const fill=make('span',null,track);fill.style.width=Number.isFinite(m.actual)&&m.target>0?Math.max(0,Math.min(100,100*m.actual/m.target))+'%':'0%';
    if(!Number.isFinite(m.actual))track.hidden=true;
    const status=make('div',m.met?'\u2713 Target reached':m.actual===null?'Awaiting evidence':m.known?fmt(Math.max(0,m.target-m.actual))+' remaining':'Partial evidence',c,'sx-caption');
    objectiveNodes.set(m.key,{value,status,track,fill,c,m});
   }
   const contribution=make('div',null,output,'sx-card fs-contribution'),contributionLabel=make('div',null,contribution);make('strong','Contribution progress',contributionLabel);const contributionValue={note:make('div','Captured progress, not a ranking',contributionLabel,'sx-caption'),value:make('strong','--',contribution,'fs-member-value')};contributionValue.value.style.color='#38bdf8';
   if(objectivePeriod==='today'&&memberPref('resources')){const liveHost=make('div',null,output);output.insertBefore(liveHost,contribution);renderLiveResources(liveHost,fresh,data.tomorrow);}
   void renderCompetitionHome(output,auth,fresh);
   const itemsHost=fsVisualDetails(output,'Item-use breakdown');
   function refreshContribution(totals){const p=contributionProgress(data.phase,fields,{...(totals||{}),rankedWins:data.rankedWins},data.targets,data.absent);contributionValue.value.textContent=Number.isFinite(p.score)?p.score+'%':'--';contributionValue.note.textContent=p.reason}
   refreshContribution(null);
   renderOwnItemUsage(itemsHost,1,fresh,objectivePeriod==='yesterday',logs=>{
    const t=logs.activity?.totals||{},mapping={gym:t.gymEnergy,xanax:t.xanax,energyRefill:t.energyRefill,nerveRefill:t.nerveRefill,hits:t.wins};
    for(const [key,n] of objectiveNodes){const amount=mapping[key];if(!Number.isFinite(amount)||Number.isFinite(n.m.actual)&&n.m.actual>=amount)continue;
     n.m.actual=amount;n.m.met=amount>=n.m.target;n.m.known=n.m.met;n.m.localEvidence=true;n.value.textContent=fmt(amount)+' / '+fmt(n.m.target);n.value.style.color=n.m.met?'#4ade80':'#38bdf8';n.status.textContent='Own log / '+(n.m.met?'Target reached':'Captured so far');n.track.hidden=false;n.fill.style.width=Math.min(100,100*amount/n.m.target)+'%';n.c.dataset.met=String(n.m.met);n.c.dataset.evidence='captured';n.fill.style.background=n.m.met?'#4ade80':'#38bdf8';
    }
    refreshSummary();refreshContribution(t);if(objectivePeriod==='today'){barObjectives={...data,fields};paintStatusBar();document.dispatchEvent(new CustomEvent('fs:member-evidence'))}
   });
   if(objectivePeriod==='today'&&memberPref('tomorrow')){const tomorrow=make('details',null,output,'sx-card fs-tomorrow');const plan=data.tomorrow||verified?.war?.tomorrow;make('summary','Tomorrow / '+(plan?phaseName(plan.phase):'Awaiting schedule'),tomorrow);renderTomorrowBrief(tomorrow,plan);output.insertBefore(tomorrow,itemsHost);}
   if(Number.isFinite(data.score))make('p','Faction-verified objective score: '+fmt(data.score)+'%',output,'sx-caption');
  }else if(k==='leaderboard'){
   make('p','Phase: '+phaseName(data.phase)+' \u00b7 '+fmt(data.eligible)+' / '+fmt(data.total)+' eligible',output,'sx-caption');
   const rows=Array.isArray(data.rows)?data.rows:[];
   if(!rows.length)make('p','No comparable completed peacetime results for this day.',output,'sx-caption');
   for(const m of rows){const own=m.id===me.id||(!m.id&&m.name===identity?.name);const row=make('div',null,output,'fs-rank-row'+(own?' fs-rank-own':''));make('strong','#'+fmt(m.rank),row,'fs-rank-number');make('span',String(m.name)+(own?' \u00b7 You':''),row);make('strong',fmt(m.score)+'%',row,'sx-good')}
  }else if(k==='reports'){
   renderWarIntel(output,data,auth,fresh);
  }else if(k==='case_management'){
   renderCases(output,data,auth,fresh);
  }else{
   const members=Array.isArray(data.members)?data.members:[];
   const now=Date.now(),evidence=new Map(members.map(m=>[m.id,statEvidence(m.stats,now)]));
   const counts={fresh:0,delayed:0,stale:0,unknown:0};
   for(const e of evidence.values())counts[e.key]++;
   const known=members.length-counts.unknown;
   const circle=innerCircleMember(me);
   const canReadRosterResources=circle&&me.permissions.includes('stats_all')&&me.permissions.includes('activity_all');
   const sharedResources=new Map();let resourcesLoading=false;
   if(circle&&allowedFeature('activity_all')){
    periodButtons(output,[[false,'Member details'],[true,'Daily activity']],rosterActivityView,value=>{rosterActivityView=value;void selectFeature('stats_all')});
    if(rosterActivityView){
     periodButtons(output,[[1,'Today'],['yesterday','Yesterday'],[3,'3 days'],[7,'7 days'],[30,'30 days']],rosterDays,d=>{rosterDays=d;void selectFeature('stats_all')});
     if(rosterDays==='yesterday'&&data.period!=='yesterday'){make('p','Yesterday unavailable on the faction server.',output);return}
     await renderRosterActivity(output,members,rosterDays,auth,fresh);return;
    }
   }
   const quick=circle?make('div',null,output,'sx-tabs fs-roster-quick'):null;
   const overviewHost=circle?make('details',null,output,'sx-card'):output;
   if(circle)make('summary','Faction totals and data coverage',overviewHost);
   const overview=make('div',null,overviewHost,'sx-grid');
   featureCard(overview,'Verified readings',known+' / '+members.length);
   featureCard(overview,'Fresh (45m)',fmt(counts.fresh));
   featureCard(overview,'Delayed (up to 24h)',fmt(counts.delayed));
   featureCard(overview,'Stale / missing',fmt(counts.stale+counts.unknown));
   make('p','Current stats are verified snapshots. Gains below are separate Torn gym-log totals.',overviewHost,'sx-caption');
   periodButtons(output,[1,...(circle?['yesterday']:[]),3,7,14,30].map(d=>[d,d===1?'Today':d==='yesterday'?'Yesterday':d+'d']),rosterDays,d=>{rosterDays=d;void selectFeature('stats_all')});
   if(rosterDays==='yesterday'&&data.period!=='yesterday'){
    make('p','Yesterday is waiting for the faction server update.',output,'sx-caption');return;
   }
   const gainKnown=members.filter(m=>Number.isFinite(m.gymGains?.total));
   const gymHealth=new Map(members.map(m=>[m.id,gymHealthLabel(m.gymGains?.health,now)]));
   featureCard(overview,'Log sync needs review',fmt(members.filter(m=>gymHealth.get(m.id).key!=='captured').length));
   featureCard(overview,'Members with logged gains',gainKnown.length+' / '+members.length);
   featureCard(overview,'Captured faction gym gains',gainKnown.length?'+'+fmt(gainKnown.reduce((sum,m)=>sum+m.gymGains.total,0)):'Unknown');
   const filterPanel=make('div',null,output,'sx-card fs-filter-panel');const searchLabel=make('label','Find member',filterPanel,'sx-field'),search=make('input',null,searchLabel);search.type='search';search.placeholder='Name or player ID';search.autocomplete='off';if(circle)search.value=circleRosterQueries.details;
   const filterFields=make('div',null,filterPanel,'fs-filter-fields');const sortLabel=make('label','Sort by',filterFields,'sx-field'),sort=make('select',null,sortLabel);
   for(const [key,label] of [['total','Total stats'],['strength','Strength'],['defense','Defense'],['speed','Speed'],['dexterity','Dexterity'],['at','Latest reading'],['gymGain','Actual gym gains'],['name','Name A-Z']]){const o=make('option',label,sort);o.value=key}
   if(canReadRosterResources)for(const [key,label] of ROSTER_LIVE_COLUMNS.filter(([key])=>key!=='status')){const o=make('option',label,sort);o.value=key}
   const rosterPrefs=fsViewState('member-roster',()=>({expanded:new Set(),limit:25,query:'',sort:'total',filter:'all',reversed:false,layout:'comparison',compareView:'overview',tableScroll:0}));const expanded=rosterPrefs.expanded,activityReads=new Map();let rosterLimit=rosterPrefs.limit;let reversed=rosterPrefs.reversed,rosterLayout=rosterPrefs.layout,compareView=rosterPrefs.compareView;const filterTools=make('div',null,filterPanel,'fs-filter-tools');
   const direction=button('Highest first',filterTools,()=>{reversed=!reversed;rememberView()});
   const filterLabel=make('label','Evidence',filterFields,'sx-field'),filter=make('select',null,filterLabel);
   for(const [key,label] of [['all','All members'],['known','Any verified stats'],['fresh','Fresh (45 minutes)'],['delayed','Delayed (45m to 24h)'],['stale','Stale (over 24h)'],['unknown','No verified stats'],['gym-known','Captured gym gains'],['gym-missing','No gym log gains'],['gym-review','Log sync needs review']]){const o=make('option',label,filter);o.value=key}
   const prefKey='factionstaxx-roster-view-'+me.id;
   if(circle){
    try{
     const saved=JSON.parse(localStorage.getItem(prefKey));
     if(saved){
      if([...sort.options].some(o=>o.value===saved.sort))sort.value=saved.sort;
      if([...filter.options].some(o=>o.value===saved.filter))filter.value=saved.filter;
      reversed=saved.reversed===true;
      if(['comparison','cards'].includes(saved.layout))rosterLayout=saved.layout;if(['overview','attributes','evidence','all',...(canReadRosterResources?['live']:[])].includes(saved.compareView))compareView=saved.compareView;
     }
    }catch{}
   }
   if(!circle){search.value=rosterPrefs.query;fsRestoreSelect(sort,rosterPrefs.sort);fsRestoreSelect(filter,rosterPrefs.filter);}else if(!search.value)search.value=rosterPrefs.query;
   const layouts=[];
   if(circle){const bar=make('div',null,filterPanel,'sx-tabs fs-roster-quick');for(const [key,label] of [['comparison','Compare table'],['cards','Member cards']])layouts.push([key,button(label,bar,()=>{if(fresh()){rosterLayout=key;rememberView()}})]);}
   const compareModes=circle?make('div',null,output,'sx-tabs fs-roster-quick'):null,compareButtons=[];if(compareModes)for(const [key,label] of [['overview','Overview'],...(canReadRosterResources?[['live','Live resources']]:[]),['attributes','Battle stats'],['evidence','Evidence'],['all','All columns']])compareButtons.push([key,button(label,compareModes,()=>{if(fresh()){compareView=key;rememberView()}})]);
   function rememberView(){
    if(circle&&fresh())try{localStorage.setItem(prefKey,JSON.stringify({sort:sort.value,filter:filter.value,reversed,layout:rosterLayout,compareView}))}catch{}
    drawRoster();
   }
   const quickFilters=[];
   if(circle){
    const missing=members.filter(m=>gymHealth.get(m.id).key!=='captured').length;
    for(const [key,label] of [['all','Everyone \u00b7 '+members.length],['fresh','Fresh \u00b7 '+counts.fresh],['stale','Stale \u00b7 '+counts.stale],['unknown','No stats \u00b7 '+counts.unknown],['gym-review','Check log sync \u00b7 '+missing]]){
     const control=button(label,quick,()=>{filter.value=key;search.value='';rememberView()});
     quickFilters.push([key,control]);
    }
   }
   const resetFilters=circle?button('Clear filters',filterTools,()=>{if(!fresh())return;search.value='';filter.value='all';sort.value='total';reversed=false;rememberView()}):null;
   const count=make('p','',output,'sx-caption'),rows=make('div',null,output);
   if(circle)count.setAttribute('role','status');
   function liveResourceLine(parent,m){if(!canReadRosterResources)return;const row=make('div',null,parent,'fs-roster-live-line');for(const [key,label] of [['energy','E'],['drug','CD']]){const v=rosterLiveCell(m,key,sharedResources);const item=make('span',label+' '+(v.value===null&&resourcesLoading?'...':v.text),row);item.dataset.tone=v.tone;item.title=v.title;}}
   function drawRoster(){
    if(!fresh())return;
    Object.assign(rosterPrefs,{query:search.value,sort:sort.value,filter:filter.value,reversed,layout:rosterLayout,compareView,limit:rosterLimit});
    if(circle){circleRosterQueries.details=search.value;resetFilters.disabled=!search.value&&filter.value==='all'&&sort.value==='total'&&!reversed;}
    for(const [key,control] of quickFilters)control.setAttribute('aria-pressed',String(filter.value===key));
    for(const [key,control] of layouts)control.setAttribute('aria-pressed',String(rosterLayout===key));if(compareModes)compareModes.hidden=rosterLayout!=='comparison';for(const [key,control] of compareButtons)control.setAttribute('aria-pressed',String(compareView===key));
    const q=search.value.trim().toLowerCase(),metric=sort.value;
    const filtered=members.filter(m=>{
     if(q&&!String(m.name).toLowerCase().includes(q)&&!String(m.id).includes(q))return false;
     const v=filter.value,k=evidence.get(m.id)?.key;
     if(v==='gym-known')return Number.isFinite(m.gymGains?.total);
     if(v==='gym-missing')return !Number.isFinite(m.gymGains?.total);
     if(v==='gym-review')return gymHealth.get(m.id)?.key!=='captured';
     return v==='all'||(v==='known'?k!=='unknown':k===v);
    });
    direction.textContent=metric==='name'?(reversed?'Z to A':'A to Z'):metric==='at'?(reversed?'Oldest first':'Newest first'):(reversed?'Lowest first':'Highest first');
    direction.setAttribute('aria-pressed',String(reversed));
    filtered.sort((a,b)=>{
     if(circle&&canReadRosterResources&&ROSTER_LIVE_COLUMNS.some(([key])=>key===metric)){
      const av=rosterLiveCell(a,metric,sharedResources).value,bv=rosterLiveCell(b,metric,sharedResources).value;
      if((av===null)!==(bv===null))return av===null?1:-1;
      return av!==null&&av!==bv?(reversed?av-bv:bv-av):String(a.name).localeCompare(String(b.name));
     }
     if(circle)return compareCircleRoster(a,b,metric,reversed,evidence);
     if(metric==='name')return (reversed?-1:1)*String(a.name).localeCompare(String(b.name));
     const av=metric==='gymGain'?a.gymGains?.total:a.stats?.[metric],bv=metric==='gymGain'?b.gymGains?.total:b.stats?.[metric],ak=Number.isFinite(av),bk=Number.isFinite(bv);
     return ak!==bk?(ak?-1:1):ak&&av!==bv?(reversed?av-bv:bv-av):String(a.name).localeCompare(String(b.name));
    });
    count.textContent=filtered.length+' of '+members.length+' members';fsCaptureRows(rows,expanded);const oldWrap=rows.querySelector('.fs-table-scroll');if(oldWrap)rosterPrefs.tableScroll=oldWrap.scrollLeft;rows.replaceChildren();
    if(!filtered.length){emptyState(rows,'No matching members','Change your search or evidence filters.');return;}
    if(circle&&rosterLayout==='comparison'){
     make('p',compareView==='live'?'Latest shared resources. * = over 15m old; Ready~ = estimated cooldown elapsed. Missing is unknown.':'Tap a column to sort. Missing values sort last.'+(canReadRosterResources?' E / CD are shared snapshots; * older than 15m. Ready~ is estimated.':''),rows,'sx-caption');
     const wrap=mobileTableWrap(rows,'Faction battle stats and gym gain comparison');
     const table=make('table',null,wrap,'fs-roster-table fs-wide-table fs-roster-compare'),header=make('tr',null,make('thead',null,table));
     const visibleColumns=compareView==='live'&&canReadRosterResources?[['name','Member'],...ROSTER_LIVE_COLUMNS]:[...circleCompareColumns(compareView),...(compareView==='all'&&canReadRosterResources?ROSTER_LIVE_COLUMNS:[])];for(const [key,label] of visibleColumns){const th=make('th',null,header);th.scope='col';if(key==='sync'||key==='status'){th.textContent=label;continue;}const b=button(label+(metric===key?((key==='name'?!reversed:reversed)?' +':' -'):''),th,()=>{if(!fresh())return;reversed=metric===key?!reversed:false;sort.value=key;rememberView()});th.setAttribute('aria-sort',metric===key?((key==='name'?!reversed:reversed)?'ascending':'descending'):'none');}
     const body=make('tbody',null,table),frag=document.createDocumentFragment();
     for(const m of filtered.slice(0,rosterLimit)){const tr=make('tr',null,frag),name=make('td',null,tr),ev=evidence.get(m.id),health=gymHealth.get(m.id);name.classList.add('fs-roster-identity');const line=make('div',null,name,'fs-roster-name-line');link(String(m.name),'profiles.php?XID='+m.id,line);circleMemberButton(line,m.id,'stats_all',fresh,'Intel');if(compareView!=='live')liveResourceLine(name,m);
      for(const [key] of visibleColumns.slice(1)){if(ROSTER_LIVE_COLUMNS.some(([k])=>k===key)){const v=rosterLiveCell(m,key,sharedResources);const td=make('td',v.value===null&&resourcesLoading&&!['status','last'].includes(key)?'...':v.text,tr);td.dataset.tone=v.tone;td.title=v.title;continue;}let value,tone='normal';const n=circleRosterMetric(m,key,ev);
       if(key==='at'){value=ev.key==='unknown'?'Unknown':ev.label;tone=ev.key==='fresh'?'good':ev.key==='unknown'?'unknown':'warn';}
       else if(key==='sync'){value=health.label;tone=health.key==='captured'?'good':health.key==='missing'?'unknown':'warn';}
       else if(key==='gymGain'){value=n===null?fmt(null):'+'+fmt(n);tone=n===null?'unknown':health.key==='captured'?'good':'warn';}
       else{value=fmt(n);tone=n===null?'unknown':ev.key==='fresh'?'normal':'warn';}
       const td=make('td',value,tr);td.dataset.tone=tone;td.title=key==='gymGain'||key==='sync'?health.label:ev.label;
      }
     }body.append(frag);wrap.scrollLeft=rosterPrefs.tableScroll;wrap.addEventListener('scroll',()=>{rosterPrefs.tableScroll=wrap.scrollLeft;},{passive:true});fsMoreRows(rows,filtered.length,rosterLimit,()=>{rosterLimit+=25;drawRoster();});return;
    }
    for(const m of filtered.slice(0,rosterLimit)){
     const c=make('details',null,rows,'sx-card fs-roster-member-card fs-player-card fs-scan-growth');const scanEvidence=evidence.get(m.id);c.style.setProperty('--fs-scan-colour',scanEvidence?.key==='fresh'?'#4ade80':scanEvidence?.key==='unknown'?'#94a3b8':'#fbbf24');fsRememberRow(c,m.id,expanded);
     const summary=make('summary',null,c,'fs-roster-card-summary'),value=metric==='gymGain'?m.gymGains?.total:metric==='name'?m.stats?.total:m.stats?.[metric];
     summary.style.cursor='pointer';const top=make('div',null,summary,'fs-roster-card-top');make('strong',String(m.name),top);make('span',null,top,'fs-disclosure-chevron').setAttribute('aria-hidden','true');
     if(circle){const metricGrid=make('div',null,summary,'fs-roster-card-metrics');for(const [label,n,color] of [['Total stats',circleRosterMetric(m,'total',evidence.get(m.id)),'#38bdf8'],['Gym log gains',circleRosterMetric(m,'gymGain',evidence.get(m.id)),'#4ade80']]){const tile=make('div',null,metricGrid);make('span',label,tile,'sx-caption');const v=make('strong',n===null?fmt(null):(label==='Gym log gains'?'+':'')+fmt(n),tile);v.style.color=n===null?'#a6b9cb':color;}const state=m.status&&m.status!=='Okay'?m.status:m.actionStatus;if(state){const indicator=make('span',state,summary,'fs-roster-status');indicator.dataset.tone=state==='Online'?'good':/Hospital|Jail|Travel/i.test(state)?'warn':'unknown';indicator.title='Last collected roster status'}}
     if(circle&&canReadRosterResources)liveResourceLine(summary,m);
      if(circle&&!['total','name'].includes(metric))make('div',sort.selectedOptions[0].textContent+' '+(ROSTER_LIVE_COLUMNS.some(([key])=>key===metric)?rosterLiveCell(m,metric,sharedResources).text:metric==='at'?stamp(value):fmt(value)),summary,'sx-caption');
     if(!circle)
     make('span',' \u00b7 '+(Number.isFinite(value)?metric==='at'?stamp(value):fmt(value):'Not verified'),summary,Number.isFinite(value)?'sx-accent':'sx-warn');
     const ev=evidence.get(m.id);
     const evidenceLine=make('div',null,summary,'fs-roster-evidence');const evidenceTag=make('span',({fresh:'Fresh stats',delayed:'Delayed',stale:'Stale',unknown:'No stats'})[ev.key]||'Unknown',evidenceLine,'fs-evidence-tag');evidenceTag.dataset.tone=ev.key==='fresh'?'good':ev.key==='unknown'?'unknown':'warn';make('span',ev.label,evidenceLine,'sx-caption');
     if(!circle&&ev.key!=='unknown'){
      const compact=make('div',null,c,'sx-caption');compact.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2px 8px;margin-top:4px;';
      for(const [k,l] of [['strength','STR'],['defense','DEF'],['speed','SPD'],['dexterity','DEX']])make('span',l+' '+fmt(m.stats[k]),compact);
     }
     if(!circle)make('div','Gym log gains: '+(Number.isFinite(m.gymGains?.total)?'+'+fmt(m.gymGains.total):'Unknown'),summary,Number.isFinite(m.gymGains?.total)?'sx-good':'sx-caption');
     const h=gymHealth.get(m.id);const syncLabel=make('div',circle?'Gym log sync: '+h.label:h.label,circle?c:summary,'fs-roster-sync');syncLabel.dataset.tone=h.key==='captured'?'good':h.key==='missing'?'unknown':'warn';
     if(circle&&allowedFeature('activity_all')){
      const activity=make('div',null,c);activity.style.cssText='display:grid;gap:6px;margin:10px 0;padding:8px 0;border-top:1px solid #2a4964;line-height:1.4';let loaded=false;
      c.ontoggle=async()=>{
       if(!c.open||loaded||!fresh())return;
       loaded=true;activity.textContent='Loading member activity...';
       try{
        const period=rosterDays==='yesterday'?'1&period=yesterday':rosterDays;
        const key=m.id+'|'+period;let task=activityReads.get(key);if(!task){task=v3('activity?player='+m.id+'&days='+period,'GET',auth);activityReads.set(key,task);task.catch(()=>{if(activityReads.get(key)===task)activityReads.delete(key);});}
        const report=await task;
        if(!fresh()||!c.isConnected)return;
        activity.replaceChildren();make('strong','Captured activity',activity);
        const combat=[];
        for(const [key,label] of [['attacks','Attacks'],['mugs','Mugs']]){
         const counts=[report.combat?.[key],report.totals?.[key]].filter(Number.isFinite);
         if(counts.length)combat.push(label+' '+fmt(Math.max(...counts)));
        }
        make('div',combat.length?combat.join(' / '):'No attack or mug counts captured for this period.',activity,combat.length?'sx-accent':'sx-caption');
        make('strong','Items used',activity);
        for(const item of report.items||[]){
         const sources=[['personal','Own'],['faction','Faction'],['unknown','Source unknown']].filter(([k])=>item[k]>0);
         make('div',item.label+' / '+sources.map(([k,label])=>label+' '+fmt(item[k])).join(' / '),activity,'sx-caption');
        }
        for(const item of report.armory?.items||[])if(item.faction>0)make('div',item.name+' / Armory use '+fmt(item.faction),activity,'sx-caption');
        if(!report.items?.length&&!report.armory?.items?.some(i=>i.faction>0))make('p','No captured item use in this period.',activity,'sx-caption');
       }catch{
        if(fresh()&&c.isConnected){activity.textContent='Member activity unavailable. Reopen to retry.';loaded=false}
       }
      };
     }
     const breakdown=circle?make('details',null,c,'fs-member-detail'):c;
     if(circle){make('summary','Gym gains and battle-stat breakdown',breakdown);fsLazyDetails(breakdown,fresh,()=>{renderLoggedGains(breakdown,m.gymGains,false);showStats(breakdown,m.stats);});}
     else{renderLoggedGains(breakdown,m.gymGains,false);showStats(breakdown,m.stats);}
     if(validId(m.id)){circleMemberButton(c,m.id,'stats_all',fresh);link('Open profile','profiles.php?XID='+m.id,c);}
    }
    fsMoreRows(rows,filtered.length,rosterLimit,()=>{rosterLimit+=25;drawRoster();});
   }
   search.addEventListener('input',()=>{if(fresh()){rosterPrefs.query=search.value;if(circle)circleRosterQueries.details=search.value;}});fsDebouncedSearch(search,()=>{rosterLimit=25;drawRoster();},fresh);sort.onchange=filter.onchange=()=>{rosterLimit=25;rememberView();};
   resourcesLoading=canReadRosterResources&&members.length>0;drawRoster();
   if(resourcesLoading){
    // Bounded background reads use the existing permission-checked endpoint. No persistent cache.
    const queue=members.map(m=>m.id).filter(validId);let next=0;
    const read=async()=>{while(fresh()&&rows.isConnected&&next<queue.length){const id=queue[next++];try{const response=await v3('resources?player='+id,'GET',auth);if(fresh()&&rows.isConnected&&response?.player===id)sharedResources.set(id,response.resources||null);}catch(e){if(e.status===401)return;}}};
    void Promise.allSettled(Array.from({length:Math.min(3,queue.length)},()=>read())).then(()=>{if(fresh()&&rows.isConnected){resourcesLoading=false;drawRoster()}});
   }
  }
 }catch(e){
  if(!fresh())return;
  if(e.status===401||e.status===403){invalidateConnection();drawIdentity();identityNote.textContent='Faction access changed. Check your account to reconnect.';return}
  output.replaceChildren();fsSetWorkspaceState(output,'error');fsWorkspaceError(output,k==='circle_member'&&e.status===404?'Not a current faction member, or profile service unavailable.':e.message||'Faction data unavailable.',()=>{if(fresh())void selectFeature(k,true)},title);
 }finally{if(force&&previousFeature===k&&fresh()&&output.dataset.workspaceState==='ready')panel.scrollTop=previousScroll;}
}

// Local DOM bridge exposes only an idempotent UI-open action, never credentials or private data.
const hubOpener=button('Open FactionStaxx',root,()=>{const route=hubOpener.getAttribute('data-staxx-route');hubOpener.removeAttribute('data-staxx-route');open(true);const feature=({'briefing':'reports','development':'manage_faction'})[route];if(feature&&allowedFeature(feature))void selectFeature(feature)});hubOpener.id='factionstaxx-hub-open';hubOpener.hidden=true;hubOpener.setAttribute('aria-hidden','true');hubOpener.tabIndex=-1;
document.addEventListener('staxx:closeall',()=>{if(!panel.hidden)open(false)});
// Keep the full-screen workspace keyboard-accessible without changing permission checks.
let panelReturnFocus=null;
document.addEventListener('staxx:panel',event=>{
 if(event.detail?.id!=='faction')return;
 if(event.detail.open){
  panelReturnFocus=document.activeElement;
  if(!panel.hidden)closePanel.focus({preventScroll:true});
 }else{
  const restore=panelReturnFocus;panelReturnFocus=null;
  requestAnimationFrame(()=>{
   if(!panel.hidden||!(document.activeElement===document.body||panel.contains(document.activeElement)))return;
   const visible=node=>node?.isConnected&&!node.disabled&&node.getClientRects().length>0;
   const target=visible(restore)&&!panel.contains(restore)?restore:visible(barOpen)?barOpen:visible(toggle)?toggle:null;
   target?.focus({preventScroll:true});
  });
 }
});
panel.addEventListener('keydown',event=>{
 if(event.key!=='Tab'||panel.hidden)return;
 const stops=[...panel.querySelectorAll('button,a[href],input,select,textarea,summary,[tabindex]')].filter(node=>!node.disabled&&node.tabIndex>=0&&!node.closest('[hidden]')&&node.getClientRects().length>0);
 if(!stops.length){event.preventDefault();return}
 const first=stops[0],last=stops[stops.length-1],active=document.activeElement;
 if(event.shiftKey&&(active===first||!panel.contains(active))){event.preventDefault();last.focus()}
 else if(!event.shiftKey&&(active===last||!panel.contains(active))){event.preventDefault();first.focus()}
});
compactSkin.textContent+=`
#factionstaxx-root .fs-feature-nav button[aria-current=page]{color:#fff!important;border-color:#38bdf8!important;font-weight:800}
#factionstaxx-root .fs-feature-body{min-width:0;overflow-wrap:anywhere}
#factionstaxx-root .fs-feature-body :is(.sx-number,.fs-objective-value,td){font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-section-heading{gap:8px;align-items:center}
#factionstaxx-root .fs-section-heading>strong{min-width:0;overflow-wrap:anywhere}
#factionstaxx-root .fs-heading-actions{flex-wrap:wrap;justify-content:flex-end}
#factionstaxx-root .fs-connection{white-space:normal;overflow-wrap:anywhere}
#factionstaxx-root .fs-data-source[data-source=cached]{color:#b9c8da}
#factionstaxx-root .fs-data-source[data-source=verified]{color:#9bc9b1}
@media(pointer:coarse){#factionstaxx-root .fs-header-actions button,#factionstaxx-root .fs-feature-nav button,#factionstaxx-root .fs-period button,#factionstaxx-root .fs-heading-actions button{min-height:44px!important}#factionstaxx-root .fs-period{scrollbar-width:thin}}
@media(max-width:360px){#factionstaxx-root .fs-header-actions{gap:3px}#factionstaxx-root .fs-header-actions button{padding-inline:5px!important}#factionstaxx-root .fs-welcome-row{gap:2px 4px}#factionstaxx-root .fs-section-heading{flex-wrap:wrap}}
`;
// Shared presentation refinements, scoped to the faction workspace.
compactSkin.textContent+=`
#factionstaxx-root .fs-feature-body h3{font-size:15px;line-height:1.3;letter-spacing:-.15px;color:#e8f6ff;margin:12px 0 7px}
#factionstaxx-root .fs-feature-body .sx-card>h3:first-child{margin-top:0}
#factionstaxx-root .fs-feature-body .fs-member-tile{border:1px solid #30485f!important;border-top:2px solid var(--fs-tile-accent,#396e93)!important;text-align:left}
#factionstaxx-root .fs-feature-body .fs-member-tile .sx-caption:empty{display:none}
#factionstaxx-root .fs-feature-body .fs-member-value{font-size:clamp(18px,4.3vw,23px);letter-spacing:-.4px;line-height:1.15}
#factionstaxx-root .fs-feature-body .fs-member-tile .fs-objective-label{color:#b9cadd;font-weight:650}
#factionstaxx-root .fs-feature-body .fs-member-tile[data-unknown=true]{border-top-color:#64748b!important}
#factionstaxx-root .fs-overview-tile{border-top:2px solid var(--fs-tile-accent,#396e93)!important;display:flex;flex-direction:column;align-items:flex-start;gap:3px}
#factionstaxx-root .fs-overview-tile .fs-member-value{margin:2px 0;overflow-wrap:anywhere;max-width:100%}
#factionstaxx-root .fs-overview-tile .fs-tile-link{margin-top:auto;padding-top:4px;font-weight:650}
#factionstaxx-root .fs-circle-phase{border-left:3px solid var(--fs-tile-accent,#396e93)!important;background:#10243a!important}
#factionstaxx-root .fs-coverage-bar{height:9px}
#factionstaxx-root .fs-coach-card{background:#10243a!important;padding:12px!important}
#factionstaxx-root .fs-coach-card .fs-summary-value{display:block;margin:3px 0 6px;color:#e8f6ff}
#factionstaxx-root .fs-coach-actions :is(button,a){min-height:44px}
#factionstaxx-root .fs-feature-body details.sx-card>summary{font-weight:750;color:#dbeafe;line-height:1.4}
#factionstaxx-root .fs-feature-body details.sx-card[open]>summary{margin-bottom:7px}
#factionstaxx-root .fs-roster-totals{grid-template-columns:repeat(auto-fit,minmax(105px,1fr));gap:6px;margin:8px 0}
#factionstaxx-root .fs-feature-body .fs-roster-totals .fs-member-tile{padding:7px!important}
#factionstaxx-root .fs-feature-body .fs-roster-totals .fs-member-value{font-size:clamp(15px,3.8vw,20px)}
#factionstaxx-root .fs-activity-presets button[aria-pressed=true]{background:#155a82!important;border-color:#38bdf8!important;color:#fff!important}
#factionstaxx-root .fs-table-scroll .fs-roster-table th:first-child{z-index:2;box-shadow:1px 0 #396e93}
#factionstaxx-root .fs-table-scroll .fs-roster-table td:first-child a{text-decoration:none}
#factionstaxx-root .fs-table-scroll .fs-roster-table td:first-child a:focus-visible{text-decoration:underline}
#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=refills],#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=points],#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=meds],#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=cans],#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=boosters]{color:#c4b5fd!important}
#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-unknown=true]{color:#a6b9cb!important}
#factionstaxx-root .fs-table-scroll .fs-roster-table tr.fs-faction-total td{background:#12334b!important;border-bottom:2px solid #38bdf8}
#factionstaxx-root .fs-table-scroll .fs-roster-table tr.fs-faction-total td[data-unknown=true]{color:#a6b9cb!important}
@media(max-width:719px){#factionstaxx-root .fs-overview-grid>.fs-overview-tile:last-child:nth-child(odd){grid-column:1/-1}#factionstaxx-root .fs-coverage-grid button{min-height:44px!important}#factionstaxx-root .fs-feature-body .fs-member-grid{gap:6px}}
@media(hover:hover){#factionstaxx-root button.fs-overview-tile:hover{border-color:#7dd3fc!important;background:#17334b!important}#factionstaxx-root .fs-table-scroll .fs-roster-table tbody tr:not(.fs-faction-total):hover td:not(:first-child){background:#203d55!important}}
`;
const memberPolish=make('style',null,document.head);
memberPolish.textContent=`
#factionstaxx-root .fs-roster-member-card{border:1px solid #30485f!important;padding:10px!important}
#factionstaxx-root .fs-roster-member-card[open]{border-color:#4c7999!important}
#factionstaxx-root .fs-roster-card-top{gap:8px}
#factionstaxx-root .fs-roster-card-top>strong{font-size:16px;letter-spacing:-.2px;min-width:0;overflow-wrap:anywhere}
#factionstaxx-root .fs-disclosure-chevron{display:inline-block;width:8px;height:8px;border-right:2px solid #94a3b8;border-bottom:2px solid #94a3b8;transform:rotate(45deg);flex:none;margin:0 3px 4px 0}
#factionstaxx-root .fs-roster-member-card[open]>summary .fs-disclosure-chevron{transform:rotate(225deg);margin-bottom:0}
#factionstaxx-root .fs-roster-card-metrics{gap:6px;margin:7px 0}
#factionstaxx-root .fs-roster-card-metrics>div{padding:7px 8px;border:1px solid #2a4964;border-radius:8px}
#factionstaxx-root .fs-roster-card-metrics strong{font-size:clamp(16px,4.5vw,20px);letter-spacing:-.3px}
#factionstaxx-root .fs-roster-evidence{display:flex;align-items:center;flex-wrap:wrap;gap:4px 7px;margin:5px 0 0}
#factionstaxx-root .fs-roster-evidence .sx-caption{margin:0;min-width:0}
#factionstaxx-root :is(.fs-evidence-tag,.fs-roster-status){display:inline-block;border:1px solid #49627a;background:#10263e;border-radius:6px;padding:2px 6px;font-size:10px;font-weight:750;line-height:1.4;max-width:100%;overflow-wrap:anywhere}
#factionstaxx-root .fs-roster-status{margin-top:2px}
#factionstaxx-root :is(.fs-evidence-tag,.fs-roster-status,.fs-roster-sync,.fs-circle-member-metrics strong)[data-tone=good]{color:#6ee7a0}
#factionstaxx-root :is(.fs-evidence-tag,.fs-roster-status,.fs-roster-sync,.fs-circle-member-metrics strong)[data-tone=unknown]{color:#a6b9cb}
#factionstaxx-root :is(.fs-evidence-tag,.fs-roster-status,.fs-roster-sync)[data-tone=warn]{color:#fbbf24}
#factionstaxx-root .fs-roster-sync{font-size:11px;margin:6px 0}
#factionstaxx-root .fs-roster-member-card>summary{min-height:44px}
#factionstaxx-root .fs-circle-member-metrics{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
#factionstaxx-root .fs-circle-member-metrics>span{border:1px solid #30485f;padding:7px;border-radius:7px}
#factionstaxx-root .fs-circle-member-metrics strong{font-size:17px;font-variant-numeric:tabular-nums;line-height:1.3}
#factionstaxx-root .fs-review-progress{display:block;height:4px;margin-top:5px;border-radius:5px;background:#30485f;overflow:hidden}
#factionstaxx-root .fs-review-progress>span{display:block;height:100%;background:#38bdf8;border-radius:5px}
#factionstaxx-root .fs-circle-member-metrics strong[data-tone=good]+.fs-review-progress>span{background:#4ade80}
#factionstaxx-root .fs-circle-gain-chart{height:80px;border:1px solid #30485f;background:#10263e}
#factionstaxx-root .fs-feature-body details.fs-member-detail>summary,#factionstaxx-profile-intel details.fs-profile-fold>summary{padding:5px 0;cursor:pointer}
#factionstaxx-profile-intel .fs-native-profile-head{border:0;padding:0;gap:8px}
#factionstaxx-profile-intel .fs-native-brand{font-size:16px;letter-spacing:-.3px;color:#7dd3fc}
#factionstaxx-profile-intel .fs-native-profile-head .sx-caption{margin:1px 0}
#factionstaxx-profile-intel .fs-native-profile-body{margin-top:10px;border-top:1px solid #30485f;padding-top:10px;min-width:0;overflow-wrap:anywhere}
#factionstaxx-profile-intel .fs-native-profile-title{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap}
#factionstaxx-profile-intel .fs-native-profile-title strong{font-size:18px;color:#e8f6ff}
#factionstaxx-profile-intel .fs-native-period{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;padding:0;margin:8px 0;border:0}
#factionstaxx-profile-intel .fs-native-period button{padding:5px;min-height:40px;min-width:0}
#factionstaxx-profile-intel .fs-profile-compact h3{font-size:15px;line-height:1.3;color:#e8f6ff;margin:14px 0 7px}
#factionstaxx-profile-intel .fs-profile-evidence>div{border-top:2px solid #38bdf8}
#factionstaxx-profile-intel .fs-profile-compact .fs-profile-fold{padding:8px 10px}
#factionstaxx-profile-intel .fs-profile-compact .fs-stat-bar{height:5px}
#factionstaxx-profile-intel .fs-profile-compact .fs-table-scroll{border:1px solid #30485f;border-radius:8px}
#factionstaxx-profile-intel .fs-profile-compact .fs-wide-table tr:nth-child(even){background:#142d43}
@media(min-width:720px){#factionstaxx-root .fs-circle-member-metrics{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(pointer:coarse){#factionstaxx-profile-intel .fs-native-period button,#factionstaxx-profile-intel .fs-native-profile-head button{min-height:44px}}
`;
memberPolish.textContent+=`
#factionstaxx-root .fs-circle-group-bar{gap:3px;padding:3px;border-radius:8px;background:#09192b}
#factionstaxx-root .fs-circle-group-bar button{border:1px solid transparent!important;background:transparent!important;box-shadow:none!important;color:#a9bfd2!important}
#factionstaxx-root .fs-circle-group-bar button[aria-expanded=true]{background:#173950!important;color:#e8f6ff!important;border-color:#396e93!important;box-shadow:inset 0 -2px #38bdf8!important}
#factionstaxx-root .fs-circle-nav-group{padding-top:3px}
#factionstaxx-root .fs-circle-nav-buttons button[data-feature]{justify-content:flex-start;text-align:left;padding:6px!important}
#factionstaxx-root .fs-circle-nav-buttons button[aria-current=page]{background:#124561!important;border-color:#38bdf8!important}
#factionstaxx-root .fs-chart-scale{display:flex;justify-content:space-between;gap:6px;align-items:baseline;font-size:11px;color:#a6b9cb;margin:6px 0 3px}
#factionstaxx-root .fs-chart-scale strong{color:#e8f6ff;font-variant-numeric:tabular-nums}
#factionstaxx-root :is(.fs-circle-gain-chart,.fs-strategy-chart){height:110px;background:repeating-linear-gradient(to top,#10263e 0,#10263e calc(25% - 1px),#29435a calc(25% - 1px),#29435a 25%)!important}
#factionstaxx-root :is(.fs-circle-gain-chart,.fs-strategy-chart) span[data-evidence=missing]{background:repeating-linear-gradient(135deg,#526176 0 2px,#26374e 2px 4px)!important}
#factionstaxx-root :is(.fs-circle-gain-chart,.fs-strategy-chart) span[data-evidence=zero]{opacity:.85}
#factionstaxx-root .fs-chart-counts{white-space:nowrap;font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-strategy-hours{grid-template-columns:repeat(6,minmax(0,1fr));gap:4px}
#factionstaxx-root .fs-strategy-hours>div{flex-direction:column;gap:2px;padding:6px 2px;min-width:0;min-height:52px;border:1px solid #36536c}
#factionstaxx-root .fs-heat-hour{font-size:10px;color:#d5e5f2}
#factionstaxx-root .fs-heat-count{font-size:13px;line-height:1.2;color:#fff;overflow-wrap:anywhere}
#factionstaxx-root .fs-strategy-hours>[data-evidence=missing]{border-style:dashed}
#factionstaxx-root .fs-strategy-hours>[data-evidence=missing] .fs-heat-count{color:#a6b9cb}
#factionstaxx-root .fs-week-cell{border:1px solid #30485f}
#factionstaxx-root .fs-week-cell[data-evidence=met]{background:#102e2d;border-color:#32745a}
#factionstaxx-root .fs-week-cell[data-evidence=review]{background:#342b1c;border-color:#785c2c}
#factionstaxx-root .fs-week-cell:is([data-evidence=insufficient],[data-evidence=unknown_phase]){border-style:dashed}
@media(max-width:360px){#factionstaxx-root .fs-circle-nav-buttons{grid-template-columns:repeat(2,minmax(0,1fr))}#factionstaxx-root .fs-strategy-hours{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(min-width:720px){#factionstaxx-root .fs-strategy-hours{grid-template-columns:repeat(12,minmax(0,1fr))}}
`;
memberPolish.textContent+=`
#factionstaxx-root .fs-oc-overview .fs-operation-metric[data-unknown=true] strong{color:#a6b9cb!important}
#factionstaxx-root .fs-oc-snapshot{margin:5px 0 8px;padding:6px 8px;background:#10263e;border:1px solid #30485f;border-radius:7px}
#factionstaxx-root .fs-oc-snapshot[data-state=fresh]{border-left:3px solid #4ade80}
#factionstaxx-root .fs-oc-snapshot[data-state=unknown]{border-left:3px solid #fbbf24}
#factionstaxx-root .fs-oc-card .fs-oc-title{align-items:flex-start;gap:8px}
#factionstaxx-root .fs-oc-card .fs-oc-state{border:1px solid #36536c;border-radius:6px;padding:3px 6px;background:#10263e;line-height:1.3}
#factionstaxx-root .fs-oc-card-metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin:7px 0}
#factionstaxx-root .fs-oc-card-metrics>div{background:#10263e;border:1px solid #30485f;border-radius:6px;padding:5px;min-width:0}
#factionstaxx-root .fs-oc-card-metrics strong{display:block;font-size:15px;font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-oc-card-metrics strong[data-tone=warn]{color:#fbbf24}
#factionstaxx-root .fs-oc-card .fs-oc-slotbar{height:8px}
#factionstaxx-root .fs-oc-timing{display:flex;justify-content:space-between;align-items:center;gap:6px;margin:5px 0;font-size:11px}
#factionstaxx-root .fs-oc-role{margin:5px 0;padding:7px!important;border:1px solid #30485f;border-radius:7px;background:#10263e}
#factionstaxx-root .fs-oc-role[data-occupancy=open]{border-left:3px solid #fbbf24}
#factionstaxx-root .fs-oc-role[data-occupancy=unknown]{border-style:dashed}
#factionstaxx-root .fs-oc-cpr{text-align:right;flex:none}
#factionstaxx-root .fs-oc-cpr strong{display:block;font-size:17px;color:#7dd3fc}
#factionstaxx-root .fs-oc-cpr strong[data-tone=unknown]{color:#a6b9cb}
#factionstaxx-root .fs-oc-participation{font-size:11px;padding:4px 7px;border:1px solid #36536c;border-radius:6px;background:#10263e}
#factionstaxx-root .fs-oc-participation[data-tone=good]{color:#6ee7a0}
#factionstaxx-root .fs-oc-participation[data-tone=warn]{color:#fbbf24}
#factionstaxx-root .fs-oc-participation[data-tone=unknown]{color:#a6b9cb}
#factionstaxx-root .fs-resource-coverage{margin:5px 0 8px;padding:9px!important}
#factionstaxx-root .fs-resource-coverage>.sx-row{border:0;padding:0 0 5px}
#factionstaxx-root .fs-resource-coverage-track{height:6px;background:#30485f;border-radius:5px;overflow:hidden}
#factionstaxx-root .fs-resource-coverage-track span{display:block;height:100%;background:#38bdf8;border-radius:5px}
#factionstaxx-root .fs-resource-sort{margin:6px 0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}
#factionstaxx-root .fs-resource-sort button{min-width:0;padding:4px!important;font-size:11px}
#factionstaxx-root .fs-resource-item{grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start}
#factionstaxx-root .fs-resource-item .fs-resource-costs{max-width:none;display:grid;gap:4px;text-align:right}
#factionstaxx-root .fs-resource-costs strong{display:block;font-size:14px;line-height:1.25;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
#factionstaxx-root .fs-resource-costs .sx-caption{margin:0}
#factionstaxx-root .fs-resource-sources span{border:1px solid #30485f}
@media(max-width:360px){#factionstaxx-root .fs-oc-card-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}#factionstaxx-root .fs-resource-sort{grid-template-columns:repeat(2,minmax(0,1fr))}}
`;
memberPolish.textContent+=`
#factionstaxx-root .fs-war-share{padding:8px!important;margin:6px 0;background:#10263e!important}
#factionstaxx-root .fs-war-share>.sx-row{border:0;padding:0 0 6px}
#factionstaxx-root .fs-war-share-track{height:7px;background:#30485f;border-radius:5px;overflow:hidden}
#factionstaxx-root .fs-war-share-track span{display:block;height:100%;background:#4ade80;border-radius:5px}
#factionstaxx-root .fs-war-presets{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin:6px 0}
#factionstaxx-root .fs-war-presets button{min-width:0;padding:5px!important;font-size:11px}
#factionstaxx-root .fs-war-presets button[aria-pressed=true]{border-color:#38bdf8!important;background:#124561!important;color:#e8f6ff!important}
#factionstaxx-root .fs-strategy-report .fs-roster-table td[data-metric=winShare]{color:#7dd3fc!important}
#factionstaxx-root .fs-strategy-report .fs-roster-table td[data-metric=winShare][data-unknown=true]{color:#a6b9cb!important}
#factionstaxx-root .fs-combat-card{margin:5px 0;padding:8px!important}
#factionstaxx-root .fs-combat-pair{display:flex;align-items:center;gap:6px;font-weight:700;overflow-wrap:anywhere}
#factionstaxx-root .fs-combat-pair a{min-width:0;color:#c7eaff}
#factionstaxx-root .fs-combat-meta{display:flex;align-items:center;gap:5px 8px;flex-wrap:wrap;margin:5px 0}
#factionstaxx-root .fs-combat-kind{font-size:10px;font-weight:700;border:1px solid #36536c;background:#10263e;border-radius:5px;padding:2px 5px;color:#b1c4d8}
#factionstaxx-root .fs-combat-kind[data-ranked=true]{color:#7dd3fc;border-color:#396e93}
#factionstaxx-root .fs-combat-card>p:last-child{margin:0;font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-travel-group[data-fresh=false]{border-style:dashed}
#factionstaxx-root .fs-travel-row{gap:6px}
#factionstaxx-root .fs-travel-time{text-align:right;max-width:50%;font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-travel-time strong{display:block;font-size:11px;color:#7dd3fc}
@media(max-width:360px){#factionstaxx-root .fs-war-presets{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(pointer:coarse){#factionstaxx-root .fs-war-presets button{min-height:44px}}
`;
memberPolish.textContent+=`
#factionstaxx-root .fs-notices:not(:has(button:not([hidden]))){display:none}
#factionstaxx-root .fs-notices button[hidden]{display:none!important}
#factionstaxx-root .fs-notices button{border:1px solid #396e93!important;background:#102a43!important;color:#bfeaff!important;box-shadow:none!important;text-align:left;padding:7px 10px!important}
#factionstaxx-root .fs-notices button[data-notice=development]{border-color:#785c2c!important;border-left:3px solid #fbbf24!important;background:#30291d!important;color:#fde68a!important}
#factionstaxx-root .fs-notices button[data-notice=briefing]{border-left:3px solid #38bdf8!important}
#factionstaxx-root .fs-settings-head>strong{font-size:16px;color:#e8f6ff}
#factionstaxx-root .fs-account .fs-pref-copy{display:flex;flex-direction:column;gap:2px}
#factionstaxx-root .fs-pref-copy strong{font-size:12px}
#factionstaxx-root .fs-pref-copy small{font-size:10px}
#factionstaxx-root .fs-account .fs-setting-row{min-height:44px;padding:8px 0}
#factionstaxx-root .fs-account .fs-setting-row input[role=switch]{appearance:none;width:34px;height:20px;border-radius:12px;background:#30485f;border:1px solid #57738a;position:relative;margin:0;cursor:pointer}
#factionstaxx-root .fs-account .fs-setting-row input[role=switch]:before{content:"";position:absolute;top:2px;left:2px;width:14px;height:14px;background:#e8f6ff;border-radius:50%}
#factionstaxx-root .fs-account .fs-setting-row input[role=switch]:checked{background:#155a82;border-color:#38bdf8}
#factionstaxx-root .fs-account .fs-setting-row input[role=switch]:checked:before{left:16px}
#factionstaxx-root .fs-sharing-controls button[data-sharing=on]{border-color:#32745a!important;color:#6ee7a0!important}
#factionstaxx-root .fs-sharing-controls button[data-sharing=off]{border-color:#49627a!important;color:#b1c4d8!important}
@media(pointer:coarse){#factionstaxx-root .fs-notices button{min-height:44px}}
`;
memberPolish.textContent+="\n/* Compact density layer: isolate sizing from native Torn button rules. */\n#factionstaxx-root .sx-panel :is(button,select,input:not([type=checkbox]):not([type=radio])),#factionstaxx-profile-intel :is(button,select){box-sizing:border-box;aspect-ratio:auto!important;height:auto!important;max-height:none!important}\n#factionstaxx-root .fs-circle-group-bar{grid-template-columns:repeat(auto-fit,minmax(65px,1fr));grid-auto-rows:auto;align-items:center;align-content:start;gap:3px;padding:2px}\n#factionstaxx-root .fs-circle-workspace .fs-circle-nav :is(.fs-circle-group-bar,.fs-circle-nav-buttons) button{height:auto!important;aspect-ratio:auto!important;min-height:34px!important;max-height:none!important;align-self:center;line-height:1.2!important;padding:5px 4px!important}\n#factionstaxx-root .fs-circle-workspace .fs-circle-nav .fs-circle-group-bar button{min-height:34px!important;width:100%;display:flex;align-items:center;justify-content:center}\n#factionstaxx-root .fs-circle-workspace .fs-circle-nav{gap:3px!important;padding:3px!important;margin:4px 0 6px!important;border-radius:7px}\n#factionstaxx-root .fs-circle-nav-group{padding-top:0;gap:3px}\n#factionstaxx-root .fs-circle-nav-buttons{gap:3px}\n#factionstaxx-root .fs-circle-nav-buttons button[data-feature]{padding:4px 5px!important}\n#factionstaxx-root .fs-feature-body .fs-profile-compare td,#factionstaxx-profile-intel .fs-profile-compare td{color:#e8f6ff!important;background:transparent!important;text-shadow:none!important;font-weight:650}\n#factionstaxx-root .fs-feature-body .fs-profile-compare th,#factionstaxx-profile-intel .fs-profile-compare th{color:#b1c4d8!important;background:transparent!important}\n#factionstaxx-root .fs-feature-body .fs-profile-compare td[data-tone=good],#factionstaxx-profile-intel .fs-profile-compare td[data-tone=good]{color:#4ade80!important}\n#factionstaxx-root .fs-feature-body .fs-profile-compare td[data-tone=unknown],#factionstaxx-profile-intel .fs-profile-compare td[data-tone=unknown]{color:#a6b9cb!important}\n#factionstaxx-root .fs-feature-body .fs-profile-compare td[data-tone=warn],#factionstaxx-profile-intel .fs-profile-compare td[data-tone=warn]{color:#fbbf24!important}\n#factionstaxx-root .fs-feature-body .fs-circle-member>summary{padding:0!important}\n#factionstaxx-root .fs-feature-body .fs-circle-member>summary>.sx-row{padding:0 17px 3px 0!important;gap:5px}\n#factionstaxx-root .fs-feature-body .fs-circle-member>summary:after{top:5px;right:3px;font-size:0}\n#factionstaxx-root .fs-circle-member-metrics{grid-template-columns:repeat(4,minmax(0,1fr));gap:3px}\n#factionstaxx-root .fs-circle-member-metrics>span{border:0;border-left:1px solid #30485f;border-radius:0;background:transparent;padding:1px 4px}\n#factionstaxx-root .fs-circle-member-metrics>span:first-child{border-left:0;padding-left:0}\n#factionstaxx-root .fs-circle-member-metrics small{margin:0 0 2px!important;font-size:10px;line-height:1.15}\n#factionstaxx-root .fs-circle-member-metrics strong{font-size:13px;line-height:1.2}\n#factionstaxx-root .fs-review-progress{height:2px;margin-top:3px}\n#factionstaxx-root .fs-feature-body .fs-roster-member-card{padding:6px!important;margin-bottom:3px!important}\n#factionstaxx-root .fs-roster-card-metrics{gap:4px;margin:3px 0}\n#factionstaxx-root .fs-roster-card-metrics>div{padding:1px 4px;background:transparent;border:0;border-left:1px solid #30485f;border-radius:0}\n#factionstaxx-root .fs-roster-card-metrics>div:first-child{padding-left:0;border-left:0}\n#factionstaxx-root .fs-roster-card-metrics .sx-caption{margin:0}\n#factionstaxx-root .fs-roster-card-metrics strong{font-size:14px;line-height:1.2}\n#factionstaxx-root .fs-roster-evidence{margin:2px 0;gap:3px 5px}\n#factionstaxx-root .fs-roster-card-top>strong{font-size:14px}\n@media(max-width:719px){\n #factionstaxx-root .sx-panel{font-size:13px;line-height:1.25;scroll-padding-top:86px}\n #factionstaxx-root .sx-header{gap:4px!important;margin-bottom:3px!important;padding-block:4px!important}\n #factionstaxx-root .sx-header .sx-title{font-size:19px}\n #factionstaxx-root .sx-header .fs-welcome-row{margin-top:2px;gap:2px 5px}\n #factionstaxx-root .sx-header .fs-header-actions button{min-height:36px!important;min-width:36px!important;padding:4px 6px!important}\n #factionstaxx-root .sx-panel .sx-tabs{gap:3px!important;margin-block:4px!important;padding:3px!important}\n #factionstaxx-root .sx-panel .sx-tabs button,#factionstaxx-root .fs-circle-workspace .fs-feature-body .sx-tabs button{min-height:32px!important;padding:4px 5px!important;font-size:11px!important;line-height:1.2!important;border-radius:6px!important}\n #factionstaxx-root .fs-circle-workspace .fs-feature-body :is(button,select,input:not([type=checkbox]):not([type=radio])){min-height:34px!important;padding-block:4px}\n #factionstaxx-root .fs-circle-workspace .fs-feature-body .sx-tabs:not(.fs-period) button{flex:1 1 auto}\n #factionstaxx-root .fs-feature-body .fs-section-heading,#factionstaxx-root .fs-circle-workspace .fs-section-heading{margin:3px 0!important;padding:3px 0!important;gap:4px}\n #factionstaxx-root .fs-section-heading>strong{font-size:16px!important}\n #factionstaxx-root .fs-feature-body .fs-data-source,#factionstaxx-root .fs-circle-workspace .fs-feature-body .fs-data-source{margin:2px 0 4px;line-height:1.2}\n #factionstaxx-root .fs-feature-body :is(h3,h4),#factionstaxx-root .fs-circle-workspace .fs-feature-body :is(h3,h4){margin:7px 0 4px;font-size:14px;line-height:1.2}\n #factionstaxx-root .fs-feature-body h4{font-size:12px}\n #factionstaxx-root .fs-feature-body p{margin-block:3px}\n #factionstaxx-root .fs-feature-body .sx-caption,#factionstaxx-root .fs-circle-workspace .fs-feature-body .sx-caption{line-height:1.2;margin-block:2px}\n #factionstaxx-root .sx-panel .sx-card,#factionstaxx-root .fs-circle-workspace .fs-feature-body .sx-card{padding:6px!important;border-radius:7px}\n #factionstaxx-root .sx-panel .sx-grid,#factionstaxx-root .sx-panel .fs-member-grid,#factionstaxx-root .sx-panel .fs-objectives{gap:4px;margin:4px 0}\n #factionstaxx-root .fs-feature-body .fs-member-value,#factionstaxx-root .fs-circle-workspace .fs-member-value,#factionstaxx-root .sx-panel .sx-number{font-size:17px;line-height:1.15;margin:2px 0}\n #factionstaxx-root .fs-feature-body .fs-objective-value{font-size:17px;margin:3px 0}\n #factionstaxx-root .fs-feature-body .fs-objective-track{height:4px;margin:3px 0}\n #factionstaxx-root .sx-panel .sx-row,#factionstaxx-root .fs-feature-body .sx-row{padding-block:4px;gap:5px}\n #factionstaxx-root .fs-feature-body details>summary,#factionstaxx-root .fs-circle-workspace .fs-feature-body details>summary,#factionstaxx-root .fs-feature-body details.fs-member-detail>summary{min-height:30px;padding-block:2px}\n #factionstaxx-root .fs-feature-body details.fs-member-detail>summary:after,#factionstaxx-root .fs-feature-body details.fs-tomorrow>summary:after{top:9px}\n #factionstaxx-root .fs-feature-body .fs-circle-member>summary:after{top:5px}\n #factionstaxx-root .fs-feature-body .fs-member-detail{margin:3px 0}\n #factionstaxx-root .fs-feature-body .fs-circle-phase{padding:5px 7px!important;margin:4px 0;gap:5px}\n #factionstaxx-root .fs-overview-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin:4px 0}\n #factionstaxx-root .fs-overview-grid>.fs-overview-tile:last-child:nth-child(odd){grid-column:auto}\n #factionstaxx-root .fs-overview-tile{padding:5px!important;border-radius:7px!important;gap:2px;justify-content:flex-start}\n #factionstaxx-root .fs-overview-tile .fs-objective-label{font-size:10px;line-height:1.15}\n #factionstaxx-root .fs-overview-tile .fs-member-value{font-size:clamp(12px,3.8vw,17px);margin:1px 0;white-space:normal}\n #factionstaxx-root .fs-overview-tile .sx-caption{font-size:10px}\n #factionstaxx-root .fs-overview-tile .fs-tile-link{font-size:10px;margin:0;padding:0}\n #factionstaxx-root .fs-feature-body .fs-coverage-card{margin:4px 0}\n #factionstaxx-root .fs-coverage-bar{height:5px;margin:4px 0}\n #factionstaxx-root .fs-coverage-grid{gap:3px}\n #factionstaxx-root .fs-circle-workspace .fs-feature-body .fs-coverage-grid button{min-height:32px!important;padding:3px 5px}\n #factionstaxx-root .fs-coverage-grid strong{font-size:14px}\n #factionstaxx-root .fs-operation-metrics{grid-template-columns:repeat(3,minmax(0,1fr));gap:3px;margin:4px 0}\n #factionstaxx-root .fs-circle-workspace .fs-feature-body .fs-operation-metric{min-height:34px!important;padding:4px 5px!important;border-radius:6px}\n #factionstaxx-root .fs-operation-metric strong{font-size:16px;margin:1px 0}\n #factionstaxx-root .fs-operation-metric .sx-caption{font-size:10px}\n #factionstaxx-root .fs-review-filters,#factionstaxx-root .fs-review-controls{display:flex;flex-wrap:wrap}\n #factionstaxx-root .fs-circle-workspace .fs-feature-body .fs-review-filters button,#factionstaxx-root .fs-circle-workspace .fs-feature-body .fs-review-controls button{flex:1 1 auto;min-height:30px!important;font-size:10px!important;padding:3px 5px!important}\n #factionstaxx-root .fs-review-sort{display:flex!important;align-items:center;gap:6px;margin:4px 0!important;font-size:11px;white-space:nowrap}\n #factionstaxx-root .fs-review-sort select{flex:1;min-width:0;width:auto!important;font-size:12px;padding:4px 6px}\n #factionstaxx-root .fs-feature-body .fs-review-filters,#factionstaxx-root .fs-feature-body .fs-review-controls{background:transparent!important;border:0!important;padding:0!important}\n #factionstaxx-root .fs-profile-actions{align-items:center}\n #factionstaxx-root .fs-profile-actions a{padding:3px 5px;font-size:11px;flex:0 0 auto}\n #factionstaxx-root .fs-profile-compact .fs-profile-evidence,#factionstaxx-profile-intel .fs-profile-compact .fs-profile-evidence{gap:4px;margin:3px 0}\n #factionstaxx-root .fs-profile-compact .fs-profile-evidence>div,#factionstaxx-profile-intel .fs-profile-compact .fs-profile-evidence>div{padding:5px;border-radius:6px}\n #factionstaxx-root .fs-profile-compact .fs-profile-evidence strong,#factionstaxx-profile-intel .fs-profile-compact .fs-profile-evidence strong{font-size:16px;margin:2px 0}\n #factionstaxx-root .fs-profile-compact .fs-profile-compare,#factionstaxx-profile-intel .fs-profile-compact .fs-profile-compare{margin:3px 0}\n #factionstaxx-root .fs-profile-compact .fs-profile-compare :is(td,th),#factionstaxx-profile-intel .fs-profile-compact .fs-profile-compare :is(td,th){padding:3px 3px;font-size:11px;line-height:1.2}\n #factionstaxx-root .fs-profile-compare .fs-stat-bar,#factionstaxx-profile-intel .fs-profile-compare .fs-stat-bar{height:3px;margin-top:2px}\n #factionstaxx-root .fs-profile-compact .fs-profile-fold,#factionstaxx-profile-intel .fs-profile-compact .fs-profile-fold{margin:3px 0;padding:3px 6px;border-radius:6px}\n #factionstaxx-root .fs-feature-body .fs-profile-compact .fs-profile-fold>summary,#factionstaxx-profile-intel .fs-profile-compact .fs-profile-fold>summary{min-height:30px;padding:2px 0;font-size:12px}\n #factionstaxx-root .fs-profile-compact .fs-profile-objective,#factionstaxx-profile-intel .fs-profile-compact .fs-profile-objective{gap:3px 5px;margin:3px 0;padding:5px}\n #factionstaxx-root .fs-circle-workspace .fs-feature-body .fs-roster-table :is(td,th){padding:3px 4px;line-height:1.2}\n #factionstaxx-root .fs-circle-workspace .fs-feature-body .fs-roster-table :is(td,th) button{min-height:28px!important;padding:2px 4px!important;font-size:10px}\n #factionstaxx-root .fs-feature-body .fs-activity-event{padding:4px 2px!important}\n #factionstaxx-root .fs-feature-body :is(.fs-oc-role,.fs-combat-card,.fs-resource-coverage,.fs-war-share){padding:5px!important;margin:3px 0}\n #factionstaxx-root .fs-oc-card-metrics{gap:3px;margin:3px 0}\n #factionstaxx-root .fs-oc-card-metrics>div{padding:3px}\n #factionstaxx-root .fs-oc-card-metrics strong{font-size:13px}\n #factionstaxx-root .fs-strategy-hours>div{min-height:36px;padding:3px 1px}\n #factionstaxx-root .fs-account .fs-setting-row{min-height:36px;padding:4px 0}\n #factionstaxx-root .fs-notices button{min-height:32px!important;padding:4px 6px!important}\n #factionstaxx-root .fs-feature-body .fs-report-sheet{padding:8px!important}\n}\n@media(max-width:340px){\n #factionstaxx-root .fs-overview-grid{grid-template-columns:repeat(2,minmax(0,1fr))}\n #factionstaxx-root .fs-overview-grid>.fs-overview-tile:last-child:nth-child(odd){grid-column:1/-1}\n #factionstaxx-root .fs-circle-member-metrics strong{font-size:12px}\n}\n";
memberPolish.textContent+="\n/* Content-sized workspace navigation: no inherited tall grid tracks or flex growth. */\n#factionstaxx-root .fs-circle-workspace .fs-circle-nav{display:block!important;height:auto!important;min-height:0!important;max-height:none!important;aspect-ratio:auto!important;flex:none!important;margin:3px 0 5px!important;padding:3px!important}\n#factionstaxx-root .fs-circle-workspace .fs-circle-nav>.fs-circle-group-bar{display:flex!important;flex-flow:row nowrap!important;align-items:center!important;justify-content:space-between!important;gap:3px!important;height:36px!important;min-height:0!important;max-height:36px!important;aspect-ratio:auto!important;flex:none!important;margin:0 0 3px!important;padding:2px!important}\n#factionstaxx-root .fs-circle-workspace .fs-circle-nav>.fs-circle-group-bar>button{flex:1 1 0!important;width:0!important;min-width:0!important;height:32px!important;min-height:32px!important;max-height:32px!important;aspect-ratio:auto!important;margin:0!important;padding:3px 4px!important;font-size:11px!important;line-height:1.15!important}\n#factionstaxx-root .fs-circle-workspace .fs-circle-nav>.fs-circle-nav-group:not([hidden]){display:block!important;height:auto!important;min-height:0!important;max-height:none!important;aspect-ratio:auto!important;flex:none!important;margin:0!important;padding:0!important}\n#factionstaxx-root .fs-circle-workspace .fs-circle-nav>.fs-circle-nav-group[hidden]{display:none!important}\n#factionstaxx-root .fs-circle-workspace .fs-circle-nav .fs-circle-nav-buttons{display:grid!important;grid-template-rows:none!important;grid-auto-rows:auto!important;align-items:start!important;align-content:start!important;height:auto!important;min-height:0!important;max-height:none!important;gap:3px!important;margin:0!important;padding:0!important}\n#factionstaxx-root .fs-circle-workspace .fs-circle-nav .fs-circle-nav-buttons>button{min-height:32px!important;height:auto!important;max-height:none!important;margin:0!important;padding:4px 5px!important;line-height:1.15!important}\n@media(max-width:719px){\n #factionstaxx-root.fs-circle-mobile-ready .fs-circle-workspace .fs-circle-nav{display:block!important}\n #factionstaxx-root.fs-circle-mobile-ready .sx-panel{padding-top:0!important}\n #factionstaxx-root.fs-circle-mobile-ready .sx-header{margin:0 0 3px!important;padding:4px 2px!important;gap:3px!important;min-height:0!important;height:auto!important}\n #factionstaxx-root .sx-header .sx-title{font-size:18px!important}\n #factionstaxx-root .sx-header .sx-caption{font-size:10px!important;line-height:1.15!important}\n #factionstaxx-root .sx-header .fs-welcome-row{margin-top:1px!important}\n #factionstaxx-root.fs-circle-mobile-ready .sx-header .fs-header-actions button{min-height:34px!important;min-width:34px!important;padding:3px 5px!important}\n}\n";
memberPolish.textContent+="\n/* Ignore native WarStaxx decorations even during mixed-version upgrades. */\n#factionstaxx-root .ws-page-bse,#factionstaxx-profile-intel .ws-page-bse{display:none!important}\n#factionstaxx-root .fs-roster-name-line{display:flex;align-items:center;gap:4px;flex-wrap:wrap;min-width:0}\n#factionstaxx-root .fs-roster-name-line>a{display:inline!important;padding:0!important;min-width:0;overflow-wrap:anywhere}\n#factionstaxx-root .fs-circle-workspace .fs-roster-table .fs-roster-name-line>button{display:inline-flex!important;align-items:center;justify-content:center;min-width:0!important;min-height:23px!important;height:auto!important;padding:2px 5px!important;margin:0!important;font-size:10px!important;line-height:1.1!important}\n#factionstaxx-root .fs-roster-live-line{display:flex;flex-wrap:wrap;gap:2px 6px;margin-top:3px;font-size:10px;line-height:1.3;color:#c7eaff;font-variant-numeric:tabular-nums}\n#factionstaxx-root .fs-roster-live-line [data-tone=good]{color:#6ee7a0!important}\n#factionstaxx-root .fs-roster-live-line [data-tone=warn]{color:#fbbf24!important}\n#factionstaxx-root .fs-roster-live-line [data-tone=unknown]{color:#a6b9cb!important}\n#factionstaxx-root .fs-roster-table .fs-roster-identity{vertical-align:middle}\n";
memberPolish.textContent+="\n/* Consolidation pass 1: shared visual hierarchy and task-oriented War Mode. */\n#factionstaxx-root .fs-feature-body{min-width:0}\n#factionstaxx-root .fs-feature-body h3{font-size:15px;line-height:1.35;letter-spacing:-.15px;color:#e8f6ff;margin:12px 0 7px}\n#factionstaxx-root .fs-feature-body .sx-caption{line-height:1.4;overflow-wrap:anywhere}\n#factionstaxx-root .fs-feature-body :is(.sx-card,.sx-action,.fs-empty,.fs-loading){min-width:0;max-width:100%;overflow-wrap:anywhere}\n#factionstaxx-root .fs-section-heading{gap:8px;padding:8px 0;border-bottom:1px solid #304b64;margin-bottom:8px;flex-wrap:wrap}\n#factionstaxx-root .fs-section-heading>strong{font-size:16px;line-height:1.25}\n#factionstaxx-root .fs-feature-body .sx-number{font-variant-numeric:tabular-nums;letter-spacing:-.35px}\n#factionstaxx-root .fs-feature-body details.sx-card>summary{cursor:pointer;line-height:1.45;font-weight:720;overflow-wrap:anywhere}\n#factionstaxx-root .fs-feature-body details.sx-card[open]>summary{border-bottom:1px solid #304b64;padding-bottom:8px;margin-bottom:8px;color:#c9efff}\n#factionstaxx-root .fs-war-phase-hero{border:1px solid #3b6789!important;background:linear-gradient(150deg,#122b44,#14243a)!important;padding:12px!important}\n#factionstaxx-root .fs-war-phase-hero .sx-grid>.sx-card{background:#0c1e32!important;border:1px solid #2d4863!important}\n#factionstaxx-root .fs-war-command-workspace{display:grid;gap:10px;min-width:0;margin:14px 0}\n#factionstaxx-root .fs-war-command-workspace>h3{margin:0}\n#factionstaxx-root .fs-war-jump{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(120px,100%),1fr));gap:6px}\n#factionstaxx-root .fs-war-jump>button{min-width:0!important;min-height:44px!important;height:auto!important;white-space:normal!important;padding:8px!important;line-height:1.25!important;background:#102b43!important;border-color:#365b78!important}\n#factionstaxx-root .fs-war-group{display:grid;gap:7px;min-width:0;scroll-margin-top:105px;padding:10px;border:1px solid #2d4863;border-radius:12px;background:#0c1d30}\n#factionstaxx-root .fs-war-group-heading{border-bottom:1px solid #2d4863;padding-bottom:7px}\n#factionstaxx-root .fs-war-group-heading h3{color:#c9efff;margin:0 0 3px}\n#factionstaxx-root .fs-war-group-heading p{margin:0}\n#factionstaxx-root .fs-war-group>details.sx-card{margin:0!important}\n#factionstaxx-root .fs-war-shortcuts{display:flex;flex-wrap:wrap;gap:6px!important}\n#factionstaxx-root .fs-war-shortcuts>a{display:inline-flex!important;align-items:center;justify-content:center;flex:1 1 auto;min-height:40px;min-width:0;border:1px solid #365b78;border-radius:8px;padding:6px 9px!important;background:#102b43;color:#c9efff;text-decoration:none;font-weight:650}\n@media(max-width:600px){\n #factionstaxx-root .fs-war-phase-hero .sx-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px!important}\n #factionstaxx-root .fs-war-jump{grid-template-columns:repeat(2,minmax(0,1fr))}\n #factionstaxx-root .fs-war-group{padding:8px;scroll-margin-top:125px}\n #factionstaxx-root .fs-war-group>details.sx-card>summary{min-height:34px;align-content:center}\n}\n";
memberPolish.textContent+=`
#factionstaxx-root .fs-data-source[data-source]{display:inline-flex;align-items:center;gap:5px;font-size:11px!important;padding:4px 7px;margin:0 0 6px;border:1px solid #2d4863;border-radius:6px;background:#0b1c30;color:#a6b9cb}
#factionstaxx-root .fs-data-source[data-source]::before{content:'';width:6px;height:6px;border-radius:50%;background:#4ade80;flex:0 0 auto}
#factionstaxx-root .fs-data-source[data-source="cached"]::before{background:#fbbf24}
#factionstaxx-root .fs-competition-home .fs-competition-state{display:inline-block;border:1px solid #385b75;border-radius:5px;padding:3px 7px;font-size:11px;font-weight:750;margin:3px 0 7px}
#factionstaxx-root .fs-competition-home .fs-competition-state[data-state="active"]{color:#6ee7a0;border-color:#37694f}
#factionstaxx-root .fs-competition-home .fs-competition-state[data-state="paused"],#factionstaxx-root .fs-competition-home .fs-competition-state[data-state="pending"]{color:#fbbf24;border-color:#76623a}
`;
memberPolish.textContent+="\n/* War workspace: visible destinations, one active page, no nested outer cards. */\n#factionstaxx-root .fs-war-workspace-nav{display:grid;gap:7px;margin:6px 0 12px;min-width:0}\n#factionstaxx-root .fs-war-workspace-phase{display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:4px 10px}\n#factionstaxx-root .fs-war-workspace-phase h2{font-size:20px!important;margin:0}\n#factionstaxx-root .fs-war-workspace-phase p{margin:0}\n#factionstaxx-root .fs-war-main-tabs,#factionstaxx-root .fs-war-sub-tabs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(112px,100%),1fr));gap:5px;min-width:0}\n#factionstaxx-root .fs-war-main-tabs>button,#factionstaxx-root .fs-war-sub-tabs>button{min-width:0!important;width:100%!important;height:auto!important;min-height:42px!important;padding:7px 6px!important;white-space:normal!important;font-size:12px!important;font-weight:700;line-height:1.25!important;background:#10263e!important;border:1px solid #304b64!important;color:#c5d7e8!important}\n#factionstaxx-root .fs-war-main-tabs>button[aria-pressed=true],#factionstaxx-root .fs-war-sub-tabs>button[aria-pressed=true]{background:#174b68!important;color:#e8f6ff!important;border-color:#38bdf8!important;box-shadow:inset 0 -2px #38bdf8}\n#factionstaxx-root .fs-war-sub-tabs{padding:5px;background:#0a1c30;border-radius:8px}\n#factionstaxx-root .fs-war-sub-tabs[hidden]{display:none!important}\n#factionstaxx-root .fs-war-sub-tabs>button{min-height:38px!important;font-size:11px!important}\n#factionstaxx-root .fs-war-view{min-width:0;display:grid;gap:9px}\n#factionstaxx-root .fs-war-view>.sx-card,#factionstaxx-root .fs-war-lazy-view>.sx-card{margin:0!important}\n#factionstaxx-root .fs-war-lazy-view{padding:0!important;border:0!important;background:transparent!important;margin:0!important;min-width:0}\n#factionstaxx-root .fs-war-lazy-view>summary{display:none!important}\n#factionstaxx-root .fs-war-view .sx-row>h3{margin:0!important;font-size:15px!important}\n#factionstaxx-root .fs-war-view .sx-grid{gap:6px!important}\n#factionstaxx-root .fs-war-view .sx-grid>.sx-card{padding:8px!important;background:#0e2237!important}\n#factionstaxx-root .fs-war-view .sx-grid>.sx-card .sx-caption{font-size:11px!important}\n#factionstaxx-root .fs-war-view .sx-grid>.sx-card .sx-number{font-size:clamp(16px,4vw,22px)!important;line-height:1.2}\n@media(max-width:600px){#factionstaxx-root .fs-war-main-tabs{grid-template-columns:repeat(3,minmax(0,1fr))}#factionstaxx-root .fs-war-sub-tabs{grid-template-columns:repeat(2,minmax(0,1fr))}#factionstaxx-root .fs-war-view .sx-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}\n";
memberPolish.textContent+="\n#factionstaxx-root .fs-war-roster-summary{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(85px,auto);gap:8px;align-items:center;min-height:44px!important;list-style:none;padding-right:16px;position:relative}\n#factionstaxx-root .fs-war-roster-summary::-webkit-details-marker,#factionstaxx-root .fs-war-pair-summary::-webkit-details-marker{display:none}\n#factionstaxx-root .fs-war-roster-summary:after,#factionstaxx-root .fs-war-pair-summary:after{content:'';position:absolute;right:3px;top:calc(50% - 4px);width:6px;height:6px;border-right:2px solid #7dd3fc;border-top:2px solid #7dd3fc;transform:rotate(45deg)}\n#factionstaxx-root details[open]>.fs-war-roster-summary:after,#factionstaxx-root details[open]>.fs-war-pair-summary:after{transform:rotate(135deg)}\n#factionstaxx-root .fs-war-roster-identity,#factionstaxx-root .fs-war-roster-stat{display:grid;gap:3px;min-width:0}\n#factionstaxx-root .fs-war-roster-stat{text-align:right}\n#factionstaxx-root .fs-war-roster-stat [data-tone=good]{color:#6ee7a0}\n#factionstaxx-root .fs-war-roster-stat [data-tone=warn]{color:#fbbf24}\n#factionstaxx-root .fs-war-pair-summary{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,auto);gap:7px;align-items:center;min-height:38px!important;position:relative;padding-right:16px;list-style:none}\n#factionstaxx-root .fs-war-pair-summary>span{text-align:right}\n#factionstaxx-root .fs-war-comparison-table{margin:8px 0;padding:7px;background:#0b1d30;border-radius:8px}\n#factionstaxx-root .fs-war-comparison-table .sx-row:first-child{color:#7dd3fc;font-weight:750}\n";
memberPolish.textContent+="\n/* Preparation polish: decision-first summaries and compact expandable members. */\n#factionstaxx-root .fs-prep-overview{padding:12px!important;margin:6px 0 10px!important}\n#factionstaxx-root .fs-prep-overview h3{margin:0 0 8px!important}\n#factionstaxx-root .fs-prep-overview .sx-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}\n#factionstaxx-root .fs-prep-extra{font-size:12px;flex-wrap:wrap;color:#b7d1e4}\n#factionstaxx-root .fs-prep-attention{font-size:13px;font-weight:650;background:#0b1d30;border-radius:7px;padding:8px;margin:8px 0 0}\n#factionstaxx-root .fs-prep-attention:empty{display:none}\n#factionstaxx-root .fs-prep-attention[data-tone=warn]{color:#fbbf24}\n#factionstaxx-root .fs-prep-attention[data-tone=good]{color:#6ee7a0}\n#factionstaxx-root .fs-stacking-controls[hidden]{display:none!important}\n#factionstaxx-root .fs-stacking-controls .sx-tabs{display:flex!important;flex-wrap:wrap;gap:4px!important}\n#factionstaxx-root .fs-stacking-controls .sx-tabs>button{flex:1 1 auto!important;min-height:36px!important;width:auto!important}\n#factionstaxx-root .fs-stacking-polish .fs-stacking-members{gap:5px}\n#factionstaxx-root .fs-stacking-polish .fs-stacking-member{margin:0!important;padding:6px 8px!important}\n#factionstaxx-root .fs-stacking-row{min-height:44px!important}\n#factionstaxx-root .fs-opening-content{display:grid;gap:9px;min-width:0}\n#factionstaxx-root .fs-opening-content>.sx-card{margin:0!important}\n#factionstaxx-root .fs-opening-hero{padding:12px!important;background:#102a43!important}\n#factionstaxx-root .fs-opening-hero h2{font-size:22px!important;margin:5px 0}\n#factionstaxx-root .fs-opening-hero p{margin:6px 0}\n#factionstaxx-root .fs-opening-plan h3,#factionstaxx-root .fs-opening-risks h3{margin:0 0 9px!important}\n#factionstaxx-root .fs-opening-step{display:grid;grid-template-columns:26px minmax(0,1fr);gap:9px;align-items:start;padding:10px 0;border-bottom:1px solid #304b64}\n#factionstaxx-root .fs-opening-step:last-child{border-bottom:0;padding-bottom:2px}\n#factionstaxx-root .fs-opening-step-number{display:grid;place-items:center;background:#174b68;border-radius:50%;width:26px;height:26px;color:#bcecff;font-weight:750}\n#factionstaxx-root .fs-opening-step p{margin:4px 0 0;line-height:1.45}\n";
memberPolish.textContent+="\n/* Attendance and tactical windows: clear decision hierarchy and lighter rows. */\n#factionstaxx-root .fs-tactical-content,#factionstaxx-root .fs-attendance-content{display:grid;gap:9px;min-width:0}\n#factionstaxx-root .fs-tactical-content>.sx-card,#factionstaxx-root .fs-attendance-content>.sx-card{margin:0!important}\n#factionstaxx-root .fs-tactical-horizons{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px!important;margin:8px 0}\n#factionstaxx-root .fs-tactical-horizons>button{width:100%!important;min-height:40px!important}\n#factionstaxx-root .fs-tactical-hero{background:#102a43!important;padding:12px!important}\n#factionstaxx-root .fs-tactical-hero h2{margin:5px 0;font-size:20px!important}\n#factionstaxx-root .fs-tactical-event{border-bottom:1px solid #304b64;padding:8px 0}\n#factionstaxx-root .fs-tactical-event:last-child{border-bottom:0}\n#factionstaxx-root .fs-tactical-event p{margin:4px 0;line-height:1.35}\n#factionstaxx-root .fs-tactical-event-kind{font-weight:650}\n#factionstaxx-root .fs-attendance-coverage progress{display:block;width:100%;margin:7px 0;accent-color:#38bdf8}\n#factionstaxx-root .fs-attendance-coverage progress[hidden],#factionstaxx-root .fs-attendance-content>[hidden]{display:none!important}\n#factionstaxx-root .fs-attendance-controls{display:grid;gap:6px}\n#factionstaxx-root .fs-attendance-controls h3,#factionstaxx-root .fs-attendance-timeline h3{margin:0 0 5px!important}\n#factionstaxx-root .fs-attendance-roster{background:#10263b;border:1px solid #304b64;border-radius:9px;padding:0 9px}\n#factionstaxx-root .fs-attendance-roster:empty{display:none}\n#factionstaxx-root .fs-attendance-member{padding:9px 0;border-bottom:1px solid #304b64}\n#factionstaxx-root .fs-attendance-member:last-child{border-bottom:0}\n#factionstaxx-root .fs-attendance-member .sx-row{border:0;padding:0}\n#factionstaxx-root .fs-attendance-member p{margin:4px 0 0}\n#factionstaxx-root .fs-availability-content{display:grid;gap:7px}\n#factionstaxx-root .fs-availability-current{padding:9px;background:#0c1d30;border-radius:7px;font-size:15px;font-weight:750}\n#factionstaxx-root .fs-availability-current[data-tone=good]{color:#6ee7a0}\n#factionstaxx-root .fs-availability-current[data-tone=warn]{color:#fbbf24}\n";
memberPolish.textContent+="\n/* Phone-first activity heatmaps: 6-hour blocks fit without horizontal scrolling. */\n#factionstaxx-root .fs-activity-filters{margin:8px 0}\n#factionstaxx-root .fs-activity-filters select,#factionstaxx-root .fs-activity-options select{width:100%;min-width:0}\n#factionstaxx-root .fs-activity-hours{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin:8px 0}\n#factionstaxx-root .fs-activity-hours[hidden],#factionstaxx-root .fs-activity-detail[hidden]{display:none!important}\n#factionstaxx-root .fs-activity-hours>button{width:100%!important;min-width:0!important;min-height:36px!important;padding:4px!important}\n#factionstaxx-root .fs-activity-chart{display:grid;gap:8px;min-width:0}\n#factionstaxx-root .fs-activity-block{background:#0c1d30;border:1px solid #304b64;padding:6px;border-radius:8px;min-width:0}\n#factionstaxx-root .fs-activity-grid{display:grid;grid-template-columns:minmax(38px,1fr) repeat(6,minmax(0,1fr));gap:3px;align-items:center;margin-bottom:4px}\n#factionstaxx-root .fs-activity-grid>small{text-align:center;font-size:10px!important;overflow-wrap:normal}\n#factionstaxx-root .fs-activity-grid>button{min-width:0!important;width:100%!important;min-height:32px!important;height:32px!important;font-size:11px!important;padding:0!important;border-radius:4px!important;overflow:hidden}\n#factionstaxx-root .fs-activity-grid>button[aria-pressed=true]{outline:2px solid #e8f6ff;outline-offset:-2px}\n#factionstaxx-root .fs-activity-coverage p{margin:3px 0}\n";
memberPolish.textContent+="\n/* Live command: score and chain first, compact member decisions. */\n#factionstaxx-root .fs-live-command{display:grid;gap:8px;min-width:0}\n#factionstaxx-root .fs-live-command>.sx-card{margin:0!important}\n#factionstaxx-root .fs-live-strategy h2{font-size:22px!important;margin:5px 0}\n#factionstaxx-root .fs-command-scores{grid-template-columns:repeat(3,minmax(0,1fr))!important}\n#factionstaxx-root .fs-command-scores>.sx-card{padding:6px!important}\n#factionstaxx-root .fs-command-scores .sx-number{font-size:clamp(13px,3.4vw,19px)!important;overflow-wrap:anywhere}\n#factionstaxx-root .fs-command-chain h4,#factionstaxx-root .fs-command-distribution h3,#factionstaxx-root .fs-command-controls h3{margin:0 0 6px!important}\n#factionstaxx-root .fs-command-chain{background:#0b1d30!important;border-color:#365b78!important}\n#factionstaxx-root .fs-command-reasons p{margin:5px 0}\n#factionstaxx-root .fs-command-controls[hidden]{display:none!important}\n#factionstaxx-root .fs-command-controls .sx-tabs{display:flex!important;flex-wrap:wrap;gap:4px!important}\n#factionstaxx-root .fs-command-controls .sx-tabs>button{flex:1 1 auto!important;width:auto!important;min-height:36px!important}\n#factionstaxx-root .fs-command-member{padding:6px 8px!important;margin:0!important}\n#factionstaxx-root .fs-command-orders .fs-stacking-grid label{display:grid;gap:5px}\n#factionstaxx-root .fs-command-orders .fs-stacking-grid label[hidden]{display:none!important}\n";
memberPolish.textContent+="\n/* Screenshot-driven layout corrections: explicit metric hierarchy and compact war navigation. */\n#factionstaxx-root .fs-war-view .sx-grid>.sx-card:has(>.sx-number){display:flex!important;flex-direction:column!important;align-items:flex-start!important;justify-content:flex-start!important;gap:4px!important;line-height:1.25!important}\n#factionstaxx-root .fs-war-view .sx-grid>.sx-card>.sx-number{display:block!important;white-space:normal!important;margin:0!important;line-height:1.15!important;font-variant-numeric:tabular-nums}\n#factionstaxx-root .fs-war-view .sx-grid>.sx-card>.sx-caption{display:block!important;margin:0!important;line-height:1.3!important}\n#factionstaxx-root .fs-war-view .sx-grid>.sx-card:has(>small+strong){display:flex!important;flex-direction:column!important;align-items:flex-start!important;gap:4px!important}\n#factionstaxx-root .fs-war-view .sx-grid>.sx-card>small+strong{display:block!important}\n#factionstaxx-root .fs-war-workspace-phase{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 8px;align-items:center}\n#factionstaxx-root .fs-war-workspace-phase h2{grid-column:1;grid-row:1;font-size:19px!important}\n#factionstaxx-root .fs-war-workspace-phase p{grid-column:1;grid-row:2;min-width:0}\n#factionstaxx-root .fs-war-workspace-phase>button{grid-column:2;grid-row:1/3;min-height:34px!important;padding:5px 8px!important;font-size:11px!important}\n#factionstaxx-root .fs-war-workspace-nav{gap:6px!important;margin:4px 0 9px!important}\n#factionstaxx-root .fs-war-main-tabs>button,#factionstaxx-root .fs-war-sub-tabs>button{min-height:35px!important;padding:5px 4px!important}\n#factionstaxx-root .fs-war-sub-tabs{padding:3px!important}\n#factionstaxx-root .fs-war-view .sx-tabs.fs-war-shortcuts{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px!important}\n#factionstaxx-root .fs-war-shortcuts>a{min-height:32px!important;font-size:11px!important}\n#factionstaxx-root .fs-war-readiness-heading h3{margin:0!important}\n#factionstaxx-root .fs-war-next-action{padding:8px;background:#102d46;border-left:3px solid #38bdf8;border-radius:5px;font-weight:650;margin:7px 0}\n#factionstaxx-root .fs-compare-hero{padding:10px!important;background:#102a43!important}\n#factionstaxx-root .fs-compare-hero h3{margin:0 0 8px!important}\n#factionstaxx-root .fs-compare-metric{padding:8px 0;border-bottom:1px solid #304b64}\n#factionstaxx-root .fs-compare-metric:last-child{border-bottom:0}\n#factionstaxx-root .fs-compare-line{display:grid;grid-template-columns:43px minmax(0,1fr) minmax(52px,auto);gap:6px;align-items:center;margin:5px 0}\n#factionstaxx-root .fs-compare-line>strong{text-align:right;font-variant-numeric:tabular-nums}\n#factionstaxx-root .fs-compare-track{height:8px;background:#304b64;border-radius:5px;overflow:hidden}\n#factionstaxx-root .fs-compare-track>div{height:100%;border-radius:5px}\n#factionstaxx-root .fs-compare-metric>.sx-caption{margin:2px 0 4px}\n#factionstaxx-root .fs-compare-insight{font-weight:650;margin:6px 0;color:#dbeafe}\n#factionstaxx-root .fs-compare-distribution{display:grid;grid-template-columns:minmax(65px,1fr) minmax(0,1.8fr);align-items:center;gap:9px;padding:5px 0;border-bottom:1px solid #263c53}\n#factionstaxx-root .fs-compare-dist-line{display:grid;grid-template-columns:minmax(0,1fr) 3ch;gap:5px;align-items:center;margin:4px 0}\n#factionstaxx-root .fs-compare-dist-line>small{text-align:right;white-space:nowrap!important}\n";
memberPolish.textContent+="\n/* Visual overview: purposeful charts and navigable metrics, less prose. */\n#factionstaxx-root .fs-war-measures{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;background:#0d2237;border-radius:10px;padding:9px 4px}\n#factionstaxx-root .fs-war-measures>.fs-war-measure{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:flex-start!important;gap:5px!important;background:transparent!important;border:0!important;box-shadow:none!important;padding:3px!important;min-width:0!important;width:100%!important;height:auto!important;white-space:normal!important}\n#factionstaxx-root .fs-war-ring{position:relative;display:grid;place-items:center;isolation:isolate;width:min(100%,68px);aspect-ratio:1;background:conic-gradient(var(--ring-colour) var(--ring-fill),#304b64 0);border-radius:50%;color:#e8f6ff}\n#factionstaxx-root .fs-war-ring::before{content:'';position:absolute;inset:5px;background:#0d2237;border-radius:50%;z-index:-1}\n#factionstaxx-root .fs-war-ring[data-known=false]{background:#304b64}\n#factionstaxx-root .fs-war-ring>strong{font-size:clamp(10px,3vw,16px)!important;white-space:nowrap!important;letter-spacing:-.4px;font-variant-numeric:tabular-nums}\n#factionstaxx-root .fs-war-measure-label{font-size:11px;line-height:1.25;font-weight:650;text-align:center}\n#factionstaxx-root .fs-war-measure>.sx-caption{font-size:9px!important;line-height:1.2;color:#7dd3fc}\n#factionstaxx-root .fs-war-action-list,#factionstaxx-root .fs-war-opening-chart{background:#0d2237;border:1px solid #304b64;border-radius:9px;padding:10px;min-width:0}\n#factionstaxx-root .fs-war-action-list h3,#factionstaxx-root .fs-war-opening-chart h3{margin:0 0 8px!important}\n#factionstaxx-root .fs-war-action-list>.fs-war-action-row{display:grid!important;grid-template-columns:minmax(0,1fr) auto 10px;gap:8px;align-items:center;text-align:left;width:100%!important;min-height:40px!important;padding:8px 2px!important;background:transparent!important;border:0!important;border-bottom:1px solid #304b64!important;border-radius:0!important;white-space:normal!important;font-size:12px!important}\n#factionstaxx-root .fs-war-action-row:last-child{border-bottom:0!important}\n#factionstaxx-root .fs-war-action-row>strong{font-size:16px!important}\n#factionstaxx-root .fs-war-chart-legend{display:flex;gap:12px;font-size:11px}\n#factionstaxx-root .fs-war-legend-ours{color:#38bdf8}#factionstaxx-root .fs-war-legend-enemy{color:#f87171}\n#factionstaxx-root .fs-war-chart-columns{display:flex;gap:8px;align-items:end;justify-content:space-around}\n#factionstaxx-root .fs-war-chart-column{flex:1;min-width:0;display:grid;text-align:center;gap:3px}\n#factionstaxx-root .fs-war-chart-pair{display:flex;align-items:end;justify-content:center;gap:4px;height:82px;border-bottom:1px solid #304b64}\n#factionstaxx-root .fs-war-chart-bar{flex:1;max-width:32px;height:100%;position:relative;display:flex;align-items:end;justify-content:center}\n#factionstaxx-root .fs-war-chart-bar>div{width:100%;border-radius:3px 3px 0 0}\n#factionstaxx-root .fs-war-chart-bar>small{position:absolute;bottom:2px;font-size:10px;color:#f1f5f9;text-shadow:0 1px 2px #000}\n#factionstaxx-root .fs-war-coverage-track{display:flex;height:12px;overflow:hidden;border-radius:6px;background:#304b64;margin:6px 0 10px}\n#factionstaxx-root .fs-war-coverage-labels{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}\n#factionstaxx-root .fs-war-coverage-labels>.fs-war-coverage-tile{display:grid!important;justify-items:center;gap:4px;white-space:normal!important;padding:5px!important;min-width:0!important;width:100%!important;background:transparent!important;border:0!important}\n#factionstaxx-root .fs-war-coverage-tile>strong{font-size:20px!important}\n#factionstaxx-root .fs-war-coverage-tile>span{line-height:1.25;text-align:center}\n";
root.setAttribute('data-factionstaxx-version','0.5.105');
let profileHost=null,profilePlayer=null,profileEpoch=0,profileDays=7,profileLast=0,profileOpen=false,profileLoading=false;
function profileId(href=location.href){
 try{
  const u=new URL(href);
  if(u.protocol!=='https:'||!['www.torn.com','torn.com'].includes(u.hostname)||u.pathname!=='/profiles.php')return null;
  const raw=u.searchParams.get('XID')??u.searchParams.get('xid');
  return raw&&/^[1-9]\d{0,9}$/.test(raw)&&validId(Number(raw))?Number(raw):null;
 }catch{return null}
}
function mayProfile(player){
 if(!validId(player)||!session?.token||session.expires<=Date.now()||!Array.isArray(verified?.permissions))return false;
 const own=player===verified.id,p=verified.permissions;
 return (own&&(p.includes('personal')||p.includes('objectives')))||(!own&&(p.includes('stats_all')||p.includes('review')))||p.includes('activity_all')||p.includes('case_management');
}
function clearProfile(){
 profileEpoch++;profileOpen=false;profileLoading=false;profileLast=0;profilePlayer=null;
 if(profileHost){profileHost.remove();profileHost=null}
}
function profileStatModel(stats,gym,now=Date.now()){
 const evidence=statEvidence(stats,now),hasSnapshot=evidence.key!=='unknown';
 const metric=n=>Number.isFinite(n)&&n>=0?n:null;
 const rows=[['strength','STR'],['defense','DEF'],['speed','SPD'],['dexterity','DEX']].map(([key,label])=>({label,current:hasSnapshot?metric(stats[key]):null,gain:metric(gym?.gains?.[key])}));
 return {evidence,total:hasSnapshot?metric(stats.total):null,gain:metric(gym?.total),rows};
}
function compactProfileStats(parent,data,daysRange){
 const model=profileStatModel(data.stats,data.gymGains),ev=model.evidence,gym=data.gymGains;
 const heading=make('h3','Battle stats & gym growth',parent);
 const evidence=make('div',null,parent,'fs-profile-evidence');
 const tile=(label,value,note,tone)=>{const c=make('div',null,evidence);make('span',label,c,'sx-caption');const v=make('strong',value,c);v.dataset.tone=tone;make('div',note,c,'sx-caption')};
 tile('Verified total',fmt(model.total),({fresh:'Fresh',delayed:'Delayed',stale:'Stale',unknown:'Unknown'})[ev.key]+' / '+ev.label,ev.key==='fresh'?'good':ev.key==='unknown'?'unknown':'warn');
 const health=gymHealthLabel(gym?.health);
 tile('Logged gains / '+daysRange+'d',model.gain===null?fmt(null):'+'+fmt(model.gain),health.label,model.gain===null?'unknown':'good');
 const table=make('table',null,parent,'fs-profile-compare'),head=make('tr',null,make('thead',null,table));
 for(const label of ['Stat','Verified snapshot','Gym log gain']){const th=make('th',label,head);th.scope='col'}
 const body=make('tbody',null,table);
 for(const row of model.rows){
  const tr=make('tr',null,body),name=make('th',row.label,tr);name.scope='row';
  const current=make('td',fmt(row.current),tr);current.dataset.tone=row.current===null?'unknown':'normal';if(Number.isFinite(row.current)&&Number.isFinite(model.total)&&model.total>0){const track=make('div',null,current,'fs-stat-bar');track.setAttribute('aria-hidden','true');const fill=make('span',null,track);fill.style.width=Math.max(0,Math.min(100,100*row.current/model.total))+'%';track.title='Share of verified total stats';}
  const gain=make('td',row.gain===null?fmt(null):'+'+fmt(row.gain),tr);gain.dataset.tone=row.gain===null?'unknown':row.gain>0?'good':'normal';
 }
 make('p','Snapshot and captured gym gains are separate evidence. Unknown is not zero.',parent,'sx-caption');
 const detail=make('details',null,parent,'fs-profile-fold');make('summary','Gym logs, efficiency & sync details',detail);renderLoggedGains(detail,gym);
}
function fsProfileDailyRows(days,today,range,key){
 const byDay=new Map();
 for(const d of days){if(!d?.recorded||!Number.isSafeInteger(d.day)||d.day%86400!==0||d.day>today||d.day<=today-range*86400||!Number.isFinite(d[key])||d[key]<0)continue;byDay.set(d.day,d[key]);}
 return Array.from({length:range},(_,i)=>{const day=today-(range-1-i)*86400;return {day:day*1000,value:byDay.get(day)??null};});
}
function fsProfileContributionChart(parent,days,today,range){
 const card=make('section',null,parent,'sx-card fs-profile-contribution-chart');make('h3','Daily contribution',card);
 const options=[['gym','Gym energy','#4ade80'],['hitE','Attack energy','#f87171'],['warE','War energy','#38bdf8'],['friendlyE','Friendly attack energy','#a78bfa'],['hits','Hits','#38bdf8'],['xanax','Xanax','#a78bfa'],['refills','Refills','#38bdf8']];
 const controls=make('div',null,card,'fs-profile-chart-controls'),select=make('select',null,controls);select.setAttribute('aria-label','Contribution chart metric');for(const [key,label] of options){const o=make('option',label,select);o.value=key;}
 const chart=make('div',null,card),draw=()=>{chart.replaceChildren();const [key,label,colour]=options.find(o=>o[0]===select.value)||options[0];const rows=fsProfileDailyRows(days,today,range,key),known=rows.filter(d=>Number.isFinite(d.value));const unit=['gym','hitE','warE','friendlyE'].includes(key)?' E':'',format=v=>fmt(v)+unit;
 const totals=make('div',null,chart,'sx-grid');featureCard(totals,'Captured total',known.length?format(known.reduce((n,d)=>n+d.value,0)):'Unknown');featureCard(totals,'Observed days',known.length+' / '+range);
 fsDailyLine(chart,label,rows,format,colour);};select.onchange=draw;draw();
 make('small','Today is partial. Missing days are not zero; energy categories may overlap.',card,'sx-caption');
}
function fsProfileFacts(parent,items){
 const grid=make('dl',null,parent,'fs-profile-facts');
 for(const [label,value,tone] of items){const cell=make('div',null,grid);make('dt',label,cell);make('dd',value,cell,tone||'');}
 return grid;
}
function fsProfileEvidenceNotes(parent,items){
 const section=make('section',null,parent,'fs-profile-evidence-notes');make('h4','Evidence notes',section);
 const list=make('ul',null,section);for(const item of items)make('li',item,list);return section;
}
function renderProfileSections(output,data,me,player,daysRange,openCases){
   const sections=new Set(data.sections),perm=me.permissions,own=me.id===player,compact=innerCircleMember(me);
   output=make('div',null,output,'fs-profile-sections'+(compact?' fs-profile-compact':''));
   if(sections.has('stats')&&(own?perm.includes('personal'):perm.includes('stats_all'))){
    if(compact)compactProfileStats(output,data,daysRange);
    else{make('h3','Verified battle stats',output);showStats(output,data.stats);renderLoggedGains(output,data.gymGains);}
    const growth=data.growth,comparison=make('details',null,output,compact?'fs-profile-fold':'sx-card');
    make('summary','Net snapshot comparison',comparison);
    if(Number.isFinite(growth?.gain)){const c=featureCard(comparison,'Observed '+daysRange+'d net change',(growth.gain>0?'+':'')+fmt(growth.gain));make('p',stamp(growth.firstAt)+' \u2192 '+stamp(growth.lastAt),c,'sx-caption')}
    else make('p','Insufficient verified readings for net comparison.',comparison,'sx-caption');
   }
   if(sections.has('objectives')&&(own?perm.includes('objectives'):perm.includes('review'))){
    make('h3','Today\u2019s objectives',output);const o=data.objectives||{};
    fsProfileFacts(output,[['Phase',phaseName(o.phase)],...(o.absent&&showAbsenceApprovals?[['Absence','Approved']]:[])]);
    if(o.phase==='war')make('p','Training targets paused for ranked war.',output,'sx-accent fs-profile-phase-notice');
    const activeFields=o.phase!=='war'&&Array.isArray(o.fields)?o.fields:[];const assessed=activeFields.filter(f=>Number.isFinite(f.target)&&f.target>0);
    if(assessed.length){const board=make('div',null,output,'fs-profile-objective-overview fs-visual-line');const met=assessed.filter(f=>f.met===true).length;make('span','Targets recorded met',board);make('strong',met+' / '+assessed.length,board);fsVisualTrack(board,met,assessed.length,'#4ade80');make('small','Unconfirmed targets are not necessarily missed.',board,'sx-caption');}
    for(const f of activeFields){
     const row=make('div',null,output,'fs-profile-objective fs-profile-objective-visual');row.dataset.met=String(!!f.met);const left=make('div',null,row);make('strong',String(f.label||f.key),left);make('div',f.met?'Met':f.known?'Observed':'Partial / unknown',left,'sx-caption');
     make('strong',fmt(f.actual)+' / '+fmt(f.target),row,f.met?'sx-good':'');
     if(Number.isFinite(f.target)&&f.target>0)fsVisualTrack(row,f.actual,f.target,f.met?'#4ade80':'#38bdf8');
    }
   }
   if(sections.has('activity')&&perm.includes('activity_all')){
    make('h3','Recorded faction contribution',output);
    const days=Array.isArray(data.activity)?data.activity.slice().sort((a,b)=>b.day-a.day):[];
    const nowDay=Math.floor(Date.now()/86400000)*86400,today=days.find(d=>d.day===nowDay),grid=make('div',null,output,compact?'fs-profile-activity-grid':'sx-grid');
    for(const [key,label] of [['gym','Today \u00b7 Gym E'],['hits','Today \u00b7 Hits'],['hitE','Today \u00b7 Attack E'],['xanax','Today \u00b7 Xanax']])featureCard(grid,label,fmt(today?.recorded?today[key]:null));
    fsProfileContributionChart(output,days,nowDay,daysRange);
    const pattern=trainingPattern(days,nowDay,daysRange);
    const coverage=trainingCoverage(days,nowDay,daysRange);
    const summary=make('details',null,output,compact?'fs-profile-fold':'sx-card');
    summary.open=!compact;
    make('summary','Training \u00b7 '+pattern.trained+' of '+pattern.observed+' observed days'+(compact?' / '+pattern.streak+'d streak':''),summary);
    const trainingGrid=make('div',null,summary,'fs-profile-training');
    fsProfileFacts(trainingGrid,[['Training streak',pattern.streak+'d','sx-good'],['No increase observed',coverage.zeroRun+'d',coverage.zeroRun>=2?'sx-warn':''],['Unchanged days',fmt(coverage.zero)],['Insufficient evidence',coverage.unknown+' / '+coverage.completed],['Last recorded training',pattern.last?new Date(pattern.last*1000).toISOString().slice(0,10):'None in this period']]);
    const coverageLine=make('div',null,trainingGrid,'fs-visual-line');make('span','Completed days with evidence',coverageLine);make('strong',(coverage.completed-coverage.unknown)+' / '+coverage.completed,coverageLine);fsVisualTrack(coverageLine,coverage.completed-coverage.unknown,coverage.completed,'#38bdf8');
    fsProfileEvidenceNotes(summary,['Unchanged days count completed days with both gym counters unchanged; they do not prove inactivity.','Today is excluded from inactivity checks.','The confirmed streak counts consecutive TCT days; missing days interrupt confirmation.']);
    const history=compact?make('details',null,output,'fs-profile-fold'):output;
    if(compact)make('summary','Daily contribution history / '+daysRange+'d',history);else make('h4','Daily contribution history / '+daysRange+'d',history);
    const wrap=mobileTableWrap(history,'Recorded member contribution history');
    const table=make('table',null,wrap,'fs-wide-table');table.style.cssText='width:100%;border-collapse:collapse;white-space:nowrap;font-size:12px';
    table.classList.add('fs-profile-history-table');const tr=make('tr',null,make('thead',null,table));
    for(const h of ['TCT day','Gym E','Hits','War E','Friendly E','Xanax','Refills']){const th=make('th',h,tr);th.scope='col';th.style.padding='5px'}
    const historyBody=make('tbody',null,table);for(const d of days){
     const row=make('tr',null,historyBody);
     for(const value of [new Date(d.day*1000).toISOString().slice(5,10),...['gym','hits','warE','friendlyE','xanax','refills'].map(k=>fmt(d.recorded?d[k]:null))]){
      const td=make('td',value,row);td.style.cssText='padding:5px;border-top:1px solid #26374e';
     }
    }
    if(!days.length)make('p','No observed activity history in this range.',history,'sx-caption');
    make('p','Observed contributions only. Incomplete logs and counters may undercount; \u2014 is unavailable.',output,'sx-caption');
   }
   if(sections.has('cases')&&perm.includes('case_management')){
    const caseHost=compact?make('details',null,output,'fs-profile-fold'):output;
    make(compact?'summary':'h3','Leadership cases \u00b7 latest 3 entries',caseHost);
    for(const e of Array.isArray(data.cases)?data.cases:[]){
     const c=make('article',null,caseHost,'sx-card fs-profile-case');
     const h=make('div',null,c,'fs-profile-case-head');make('strong',caseLabel(caseKinds,e.kind),h);make('span',caseLabel(caseStates,e.state),h,'fs-profile-case-state');
     fsProfileFacts(c,[['Revision','#'+e.revision],['Author','['+e.actor+']'],['Recorded',stamp(e.at)],...(Number.isFinite(e.due)?[['Follow-up',tctDate(e.due)]]:[])]);
     const note=make('div',null,c,'fs-profile-case-note');make('h4','Case note',note);make('p',String(e.note||''),note);
    }
    if(!data.cases?.length)make('p','No case entries recorded.',caseHost,'sx-caption');
    button('Open leadership cases',caseHost,openCases);
   }
   if(!sections.size)make('p','No authorised intelligence sections are available.',output,'sx-caption');
}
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
   const changed=accessSignature(me)!==accessSignature(verified);verified=me;updateBriefingNotice();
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

async function resumeOrRecognize(){
 const saved=readSession(identityCache),old=readSession(sessionCache),resume=readSession(resumeCache),now=Date.now();
 const recent=saved&&validId(saved.id)&&saved.member&&Number.isFinite(saved.at)&&now>=saved.at&&now-saved.at<300000;
 const canResume=saved&&validId(saved.id)&&saved.member&&old?.id===saved.id&&old.expires>now+300000&&/^[a-f0-9]{64}$/.test(old.token||'')&&resume?.id===saved.id&&Number.isFinite(resume.at)&&now>=resume.at&&now-resume.at<300000&&consentFor(saved.id);
 if(resume){
  identityKeyProof=await keyProof();
  if(identityKeyProof&&identityKeyProof===resume.proof&&Number.isFinite(resume.lastSync)&&resume.lastSync<=now)lastSessionAttempt=resume.lastSync;
 }
 if(canResume&&identityKeyProof&&identityKeyProof===resume.proof){
  identity=saved;identityCheckedAt=saved.at;
  if(resume.bar&&barEnabled()){barResuming=true;barHost.hidden=false;barText.textContent='Connecting...';barPlan.textContent='Checking faction server';barHint.textContent='Restoring verified status';mountStatusBar();paintStatusBar();}
  drawIdentity();if(recent)await connect();else await recognize();return;
 }
 // If the key has changed, don't use the old session. Full recognition
 // remains the fallback when there is no resume record.
 if(resume&&identityKeyProof!==resume.proof){writeSession(sessionCache,null);writeSession(resumeCache,null)}
 await recognize();
}
compactSkin.textContent+=`
#factionstaxx-root .fs-compact-workspace .fs-workspace-content{min-width:0}
#factionstaxx-root .fs-compact-workspace .fs-compact-context>p{margin:2px 0 6px}
#factionstaxx-root .fs-compact-workspace .fs-compact-shortcuts{padding:0;margin:6px 0 10px}
#factionstaxx-root .fs-compact-workspace .fs-priority-card{border-left:3px solid #38bdf8;margin:6px 0 8px}
#factionstaxx-root .fs-compact-workspace .fs-compact-details{padding:6px 8px!important;margin:5px 0!important}
#factionstaxx-root .fs-compact-workspace .fs-compact-details:not([open]){background:transparent!important}
#factionstaxx-root .fs-compact-workspace .fs-compact-details>summary{padding:5px 2px;min-height:26px;box-sizing:border-box}
#factionstaxx-root .fs-compact-workspace .fs-compact-metrics{grid-template-columns:repeat(auto-fit,minmax(min(100%,102px),1fr));gap:5px;margin:5px 0}
#factionstaxx-root .fs-compact-workspace .fs-compact-metrics .fs-member-tile{padding:7px!important}
#factionstaxx-root .fs-compact-workspace .fs-compact-metrics .fs-member-value{font-size:18px;line-height:1.1;margin:3px 0}
#factionstaxx-root .fs-compact-workspace .fs-compact-metrics .sx-caption:empty{display:none}
#factionstaxx-root .fs-compact-workspace .fs-visual-board{gap:6px;margin:6px 0;padding:8px}
#factionstaxx-root .fs-compact-workspace .fs-visual-ring-grid{gap:5px;margin:5px 0}
#factionstaxx-root .fs-compact-workspace .fs-visual-link-tile{gap:3px;padding:7px!important}
#factionstaxx-root .fs-compact-workspace .fs-visual-section>summary{overflow-wrap:anywhere}
#factionstaxx-root .fs-compact-workspace .fs-section-heading{margin-top:3px!important;margin-bottom:4px!important}
#factionstaxx-root .fs-compact-workspace .fs-data-source{margin:2px 0 5px!important}
#factionstaxx-root .fs-compact-workspace .fs-competition-home>.sx-action{margin:5px 0;padding:8px!important}
#factionstaxx-root .fs-compact-workspace .fs-competition-home .fs-visual-section{margin:5px 0;padding:5px 7px!important}
#factionstaxx-root .fs-compact-workspace .fs-competition-home .fs-visual-section:not([open]){background:transparent!important}
#factionstaxx-root .fs-compact-workspace .fs-visual-section .fs-item-list{border:0!important;background:transparent!important;padding:0!important;margin:0!important}
#factionstaxx-root .fs-compact-workspace .fs-visual-section .fs-resource-coverage{padding:5px 0}
#factionstaxx-root .fs-compact-workspace .fs-visual-section .fs-review-controls{margin:4px 0!important}
#factionstaxx-root .fs-compact-workspace .fs-visual-section[hidden]{display:none!important}
`;
compactSkin.textContent+=`
#factionstaxx-root .fs-feature-nav.fs-grouped-nav{display:flex!important;flex-direction:column!important;gap:5px!important}
#factionstaxx-root .fs-grouped-nav .fs-circle-group-bar{display:flex;gap:4px;padding:3px;overflow-x:auto;scrollbar-width:thin}
#factionstaxx-root .fs-grouped-nav .fs-circle-group-bar button{flex:1 0 auto;min-width:0;white-space:nowrap;padding:5px 10px!important}
#factionstaxx-root .fs-grouped-nav .fs-circle-nav-group[hidden]{display:none!important}
#factionstaxx-root .fs-grouped-nav .fs-circle-nav-buttons{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,100px),1fr));gap:4px}
#factionstaxx-root .fs-grouped-nav button[data-feature],#factionstaxx-root .fs-simple-nav button[data-feature]{display:flex;align-items:center;justify-content:flex-start;text-align:left;gap:6px;min-width:0}
#factionstaxx-root .fs-grouped-nav button[data-feature] .fs-nav-label,#factionstaxx-root .fs-simple-nav button[data-feature] .fs-nav-label{overflow-wrap:anywhere;line-height:1.2}
#factionstaxx-root .fs-simple-nav{grid-template-columns:repeat(auto-fit,minmax(min(100%,96px),1fr))!important}
#factionstaxx-root .fs-player-card{border:1px solid #29435a!important;border-radius:8px!important;padding:7px 9px!important;margin:4px 0!important}
#factionstaxx-root .fs-player-summary{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,auto) 12px;align-items:center;gap:8px;min-height:38px;cursor:pointer;list-style:none;min-width:0}
#factionstaxx-root .fs-player-summary::-webkit-details-marker{display:none}
#factionstaxx-root .fs-player-summary::after{content:'>';position:static;right:auto;top:auto;width:auto;height:auto;border:0;transform:none;font-size:14px;color:#94a3b8;justify-self:end;grid-column:3;grid-row:1}
#factionstaxx-root details[open]>.fs-player-summary::after{transform:rotate(90deg)}
#factionstaxx-root .fs-player-summary .fs-player-secondary{grid-column:1/-1;grid-row:2;text-align:left}
#factionstaxx-root .fs-feature-nav[hidden],#factionstaxx-root .fs-feature-nav.fs-grouped-nav[hidden],#factionstaxx-root .fs-circle-workspace .fs-feature-nav[hidden]{display:none!important}
#factionstaxx-root .fs-player-summary{padding-right:0}
#factionstaxx-root .fs-growth-player-summary{position:relative;padding-right:14px}
#factionstaxx-root .fs-growth-player-summary::after{content:'>';position:absolute;top:3px;right:0;color:#94a3b8}
#factionstaxx-root details[open]>.fs-growth-player-summary::after{transform:rotate(90deg)}
#factionstaxx-root .fs-player-summary .fs-war-roster-identity,#factionstaxx-root .fs-player-summary .fs-war-roster-stat{display:grid;gap:2px;min-width:0}
#factionstaxx-root .fs-player-summary .fs-war-roster-stat{text-align:right;max-width:100%}
#factionstaxx-root .fs-player-summary :is(strong,small){overflow-wrap:anywhere;white-space:normal!important;line-height:1.25}
#factionstaxx-root .fs-player-summary strong{font-size:13px;font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-player-summary[data-tone=good] .fs-player-status{color:#4ade80}
#factionstaxx-root .fs-player-summary[data-tone=warn] .fs-player-status{color:#fbbf24}
#factionstaxx-root .fs-player-summary[data-tone=danger] .fs-player-status{color:#f87171}
#factionstaxx-root .fs-player-summary[data-tone=unknown] .fs-player-status{color:#94a3b8}
#factionstaxx-root .fs-player-card[open]>.fs-player-summary{border-bottom:1px solid #29435a;padding-bottom:7px;margin-bottom:6px}
#factionstaxx-root .fs-war-main-tabs,#factionstaxx-root .fs-war-sub-tabs{gap:4px!important}
#factionstaxx-root .fs-war-sub-tabs button[aria-current=page]{box-shadow:inset 0 -2px #38bdf8}
#factionstaxx-root .fs-compact-workspace .fs-visual-board strong{color:inherit}
#factionstaxx-root .fs-compact-workspace .sx-caption{overflow-wrap:anywhere}
#factionstaxx-root .fs-compact-workspace .fs-visual-ring-grid{grid-template-columns:repeat(auto-fit,minmax(min(100%,110px),1fr))}
#factionstaxx-root .fs-compact-workspace .fs-report-sheet .fs-visual-board{padding:6px;gap:4px}
@media(max-width:719px){
 #factionstaxx-root .fs-grouped-nav button[data-feature],#factionstaxx-root .fs-simple-nav button[data-feature],#factionstaxx-root .fs-player-summary{min-height:44px!important}
 #factionstaxx-root .fs-grouped-nav .fs-circle-nav-buttons{grid-template-columns:repeat(2,minmax(0,1fr))}
 #factionstaxx-root .fs-player-summary{grid-template-columns:minmax(0,1fr) minmax(0,42%) 12px;gap:5px}
 #factionstaxx-root .fs-player-summary strong{font-size:12px}
}
@media(min-width:720px){
 #factionstaxx-root.fs-circle-expanded .fs-grouped-nav .fs-circle-nav-buttons{grid-template-columns:repeat(auto-fit,minmax(125px,1fr))}
 #factionstaxx-root.fs-circle-expanded .fs-compact-workspace .fs-visual-ring-grid{grid-template-columns:repeat(auto-fit,minmax(140px,1fr))}
 #factionstaxx-root.fs-circle-expanded .fs-player-card{padding:9px 12px!important}
}
`;
compactSkin.textContent+=`
#factionstaxx-root .fs-control-icon{width:15px;height:15px;flex:0 0 15px;vertical-align:middle;margin-right:5px}
#factionstaxx-root .fs-search-control{position:relative;display:flex;align-items:center;gap:5px;margin:4px 0 7px;min-width:0}
#factionstaxx-root .fs-search-control[hidden],#factionstaxx-root .fs-search-control button[hidden],#factionstaxx-root .fs-personal-hours[hidden]{display:none!important}
#factionstaxx-root .fs-search-control>.fs-control-icon{position:absolute;left:9px;margin:0;color:#94a3b8;pointer-events:none}
#factionstaxx-root .fs-search-control>input{flex:1;min-width:0;width:100%;padding-left:30px!important}
#factionstaxx-root .fs-search-control>button{flex:none;min-height:34px!important;padding:4px 8px!important;font-size:11px}
#factionstaxx-root .fs-filter-pair{grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
#factionstaxx-root .fs-empty-heading{display:flex;align-items:center;justify-content:center;gap:3px;color:#cbd5e1}
#factionstaxx-root .fs-empty-heading svg{color:#94a3b8;width:20px;height:20px}
#factionstaxx-root .fs-empty p{margin:5px 0 0}
#factionstaxx-root .fs-loading{padding:10px;margin:5px 0}
#factionstaxx-root .fs-loading .fs-skeleton-grid{gap:5px;margin-top:8px}
#factionstaxx-root .fs-loading .fs-skeleton-grid span{height:40px;background:linear-gradient(110deg,#192e45 25%,#233d56 45%,#192e45 65%);background-size:200% 100%;animation:fs-skeleton-shimmer 1.5s ease-in-out infinite}
@keyframes fs-skeleton-shimmer{from{background-position:100% 0}to{background-position:-100% 0}}
#factionstaxx-root .fs-heatmap-legend{display:flex;align-items:center;flex-wrap:wrap;justify-content:space-between;gap:5px}
#factionstaxx-root .fs-activity-coverage-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px;align-items:center;margin:6px 0}
#factionstaxx-root .fs-activity-coverage-row .fs-visual-track{grid-column:1/-1}
#factionstaxx-root .fs-personal-hour-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:3px}
#factionstaxx-root .fs-personal-hour-grid button{display:grid;gap:2px;min-height:38px!important;min-width:0;padding:4px 2px!important;border:1px solid #304b64;background:#10263e}
#factionstaxx-root .fs-personal-hour-grid button[data-known=true]{background:rgba(56,189,248,var(--fs-hour-intensity,.12))}
#factionstaxx-root .fs-personal-hour-grid button[data-known=false]{border-style:dashed;color:#94a3b8}
#factionstaxx-root .fs-personal-hour-grid button[aria-pressed=true]{outline:2px solid #7dd3fc;outline-offset:-2px}
#factionstaxx-root .fs-personal-hour-grid button strong{font-size:12px;font-variant-numeric:tabular-nums}
@media(min-width:720px){#factionstaxx-root.fs-circle-expanded .fs-personal-hour-grid{grid-template-columns:repeat(12,minmax(0,1fr))}}
@media(max-width:719px){#factionstaxx-root .fs-search-control>input,#factionstaxx-root .fs-search-control>button,#factionstaxx-root .fs-personal-hour-grid button{min-height:44px!important}}
@media(prefers-reduced-motion:reduce){#factionstaxx-root .fs-loading .fs-skeleton-grid span{animation:none}}
`;
compactSkin.textContent+=`
/* Shared dashboard shell. Existing specialist table and chart layouts remain intact. */
#factionstaxx-root .fs-workspace-toolbar{display:flex;align-items:center;justify-content:space-between;gap:6px 10px;flex-wrap:wrap;border-bottom:1px solid #29435a;padding:4px 0 7px!important;margin:3px 0 7px!important}
#factionstaxx-root .fs-workspace-toolbar>h3,#factionstaxx-root .fs-workspace-toolbar>strong{margin:0!important;min-width:0;flex:1 1 110px;font-weight:750;overflow-wrap:anywhere;letter-spacing:-.2px}
#factionstaxx-root .fs-workspace-toolbar>h3{font-size:15px!important}
#factionstaxx-root .fs-toolbar-actions{display:flex;align-items:center;gap:4px;flex-wrap:wrap}
#factionstaxx-root .fs-toolbar-actions:empty{display:none}
#factionstaxx-root .fs-toolbar-actions button{display:inline-flex;align-items:center;justify-content:center;gap:4px;min-height:34px!important;font-size:11px;padding:4px 8px!important}
#factionstaxx-root .fs-toolbar-actions .fs-control-icon{margin:0}
#factionstaxx-root .fs-metric-card{min-width:0;overflow-wrap:anywhere}
#factionstaxx-root .fs-metric-card>strong{display:block;line-height:1.2;font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-metric-card>.sx-caption:empty{display:none}
#factionstaxx-root .fs-workspace-subnav{display:flex!important;flex-wrap:wrap;gap:4px!important;margin:5px 0 9px!important;padding:3px!important;border-radius:8px;background:#0b1c30!important}
#factionstaxx-root .fs-workspace-subnav button{flex:1 1 85px;min-width:0;min-height:34px!important;font-size:11px!important}
#factionstaxx-root .fs-workspace-subnav button[aria-current=page]{border-color:#38bdf8!important;background:#123950!important;box-shadow:inset 0 -2px #38bdf8!important}
#factionstaxx-root .fs-workspace-surface{min-width:0}
#factionstaxx-root .fs-workspace-surface[data-workspace-state=loading]{min-height:96px}
#factionstaxx-root .fs-workspace-error{border-color:#75513a!important}
#factionstaxx-root .fs-workspace-error button{margin-top:8px}
#factionstaxx-root .fs-workspace-period{scrollbar-width:thin}
@media(min-width:720px){
 #factionstaxx-root.fs-circle-expanded .fs-workspace-surface>.fs-member-grid,
 #factionstaxx-root.fs-circle-expanded .fs-workspace-surface>.fs-operation-metrics{grid-template-columns:repeat(auto-fit,minmax(140px,1fr))}
 #factionstaxx-root.fs-circle-expanded .fs-workspace-subnav button{flex:0 1 auto;min-width:86px}
 #factionstaxx-root.fs-circle-expanded .fs-workspace-toolbar{padding:4px 0 6px!important}
}
@media(max-width:719px){
 #factionstaxx-root .fs-toolbar-actions button,#factionstaxx-root .fs-workspace-subnav button{min-height:44px!important}
}
`;
compactSkin.textContent+=`
#factionstaxx-root .fs-more-rows{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:7px 0;padding:5px 7px;border-top:1px solid #29435a}
#factionstaxx-root .fs-more-rows button{min-height:36px!important;flex:none}
#factionstaxx-root .fs-roster-member-card .fs-member-detail{margin:4px 0}
#factionstaxx-root .fs-workspace-surface .fs-player-card{margin:4px 0!important}
@media(min-width:720px){#factionstaxx-root.fs-circle-expanded .fs-workspace-surface .fs-player-card{padding:6px 9px!important}#factionstaxx-root.fs-circle-expanded .fs-workspace-surface .fs-player-summary{min-height:36px!important}}
@media(max-width:719px){#factionstaxx-root .fs-more-rows button{min-height:44px!important}}
`;
compactSkin.textContent+=`
#factionstaxx-root .fs-war-enemy-roster .fs-enemy-context{font-size:11px;overflow-wrap:anywhere}
#factionstaxx-root .fs-activity-peaks{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:6px;margin:6px 0}
#factionstaxx-root .fs-activity-peak-card{padding:8px;border:1px solid #29435a;border-radius:9px;background:#102238;min-width:0}
#factionstaxx-root .fs-activity-peak-card[data-side=friendly]>strong{color:#38bdf8}
#factionstaxx-root .fs-activity-peak-card[data-side=enemy]>strong{color:#f87171}
#factionstaxx-root .fs-activity-peak-slots{display:flex;flex-wrap:wrap;gap:4px;margin-top:5px}
#factionstaxx-root .fs-activity-peak-slot{display:grid;flex:1 1 60px;min-width:0;gap:1px;text-align:center;background:#0b1c30;border-radius:5px;padding:5px 3px;font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-activity-peak-slot small{color:#a9bfd2;font-size:11px}
#factionstaxx-root .fs-history-scorecard{padding:8px!important;margin:5px 0!important}
#factionstaxx-root .fs-history-heading{display:flex;align-items:center;justify-content:space-between;gap:8px}
#factionstaxx-root .fs-history-identity{display:grid;min-width:0;gap:1px;overflow-wrap:anywhere}
#factionstaxx-root .fs-history-identity>a,#factionstaxx-root .fs-history-member a{padding:0!important;font-weight:700}
#factionstaxx-root .fs-history-result{border:1px solid #526176;background:#16283b;border-radius:5px;padding:3px 6px;font-size:11px;white-space:nowrap;color:#94a3b8}
#factionstaxx-root .fs-history-result[data-result=win]{color:#4ade80;border-color:#245a45}
#factionstaxx-root .fs-history-result[data-result=loss]{color:#f87171;border-color:#74404a}
#factionstaxx-root .fs-history-scores{border:0!important;padding:4px 0!important;margin:4px 0!important;gap:5px!important;background:transparent!important}
#factionstaxx-root .fs-history-scores h3{font-size:11px!important;color:#94a3b8;margin:0!important}
#factionstaxx-root .fs-history-scores .fs-visual-line{font-size:12px;gap:2px 8px}
#factionstaxx-root .fs-history-scores .fs-visual-track{height:5px}
#factionstaxx-root .fs-history-member{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;align-items:center;border-bottom:1px solid #29435a;padding:6px 0}
#factionstaxx-root .fs-history-member>div{display:grid;min-width:0;gap:1px;overflow-wrap:anywhere}
#factionstaxx-root .fs-history-member>div:last-child{text-align:right;font-variant-numeric:tabular-nums}
`;
compactSkin.textContent+=`
/* Clear hierarchy throughout FactionStaxx; leave compact player summaries alone. */
#factionstaxx-root .fs-workspace-toolbar{border-bottom:1px solid #41647e!important;padding:7px 0 9px!important;margin:5px 0 10px!important}
#factionstaxx-root .fs-workspace-toolbar>h3,#factionstaxx-root .fs-workspace-toolbar>strong,#factionstaxx-root .fs-section-heading>strong{font-size:19px!important;font-weight:850!important;color:#f1f8ff!important;letter-spacing:-.35px!important;line-height:1.25}
#factionstaxx-root :is(.fs-feature-body,.fs-workspace-surface,.sx-panel) h3:not(.fs-workspace-toolbar>h3):not(.fs-history-scores h3){font-size:16px!important;font-weight:800!important;color:#e2f3ff!important;line-height:1.3;margin:9px 0 7px!important;padding-left:8px;border-left:3px solid #38bdf8}
#factionstaxx-root :is(.fs-feature-body,.fs-workspace-surface,.sx-panel) h4{font-size:14px!important;font-weight:750!important;color:#d3eaff!important;margin:8px 0 5px!important}
#factionstaxx-root details:not(.fs-player-card)>summary:not(.fs-player-summary):not(.fs-war-pair-summary){font-weight:750!important;color:#d6edff!important;line-height:1.3}
#factionstaxx-root .fs-visual-board{gap:6px}
#factionstaxx-root .fs-visual-line .fs-visual-track{height:8px}
#factionstaxx-root .fs-strength-distribution{margin:7px 0}
#factionstaxx-root .fs-strength-distribution .fs-compare-distribution{padding:5px 0;border-bottom:1px solid #263c50}
#factionstaxx-root .fs-strength-distribution .fs-compare-dist-line{display:grid;grid-template-columns:minmax(0,1fr) 32px;gap:6px;align-items:center}
#factionstaxx-root .fs-strength-distribution .fs-compare-dist-line .fs-visual-track{grid-column:auto;height:8px}
#factionstaxx-root .fs-strength-distribution .fs-compare-dist-line small{text-align:right;font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-decision-list{list-style:none;display:grid;gap:4px;padding:0;margin:6px 0}
#factionstaxx-root .fs-decision-list li{border-left:3px solid #38bdf8;background:#10253a;padding:6px 8px;border-radius:3px;overflow-wrap:anywhere;font-size:12px;line-height:1.4}
#factionstaxx-root .fs-decision-warnings li{border-color:#fbbf24;background:#332b22;color:#ffe4b0}
#factionstaxx-root .fs-war-form{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0}
#factionstaxx-root .fs-war-form span{min-width:25px;padding:4px;text-align:center;font-weight:800;border:1px solid #526176;border-radius:5px;background:#172a3d}
#factionstaxx-root .fs-war-form span[data-result=win]{color:#4ade80;border-color:#245a45}
#factionstaxx-root .fs-war-form span[data-result=loss]{color:#f87171;border-color:#74404a}
#factionstaxx-root .fs-trend-counts{display:grid;grid-template-columns:repeat(auto-fit,minmax(58px,1fr));gap:4px;margin:4px 0}
#factionstaxx-root .fs-trend-counts>div{display:grid;gap:1px;padding:4px;background:#10253a;border-radius:5px;min-width:0}
#factionstaxx-root .fs-trend-counts>div[data-tone=good]>strong{color:#4ade80}
#factionstaxx-root .fs-trend-counts>div[data-tone=warn]>strong{color:#fbbf24}
#factionstaxx-root .fs-health-line{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 8px;margin:6px 0}
#factionstaxx-root .fs-health-line>small{grid-column:1/-1}
#factionstaxx-root .fs-health-line>strong:last-of-type{font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-tactical-pace .fs-visual-line{margin:6px 0}
`;
compactSkin.textContent+=`
#factionstaxx-root .fs-daily-line svg{width:100%;height:auto;max-height:180px;display:block;overflow:visible}
#factionstaxx-root .fs-chart-topline{display:flex;justify-content:space-between;align-items:center;gap:6px;min-width:0}
#factionstaxx-root .fs-chart-topline>strong{font-size:20px;font-variant-numeric:tabular-nums;color:#d9f3ff}
#factionstaxx-root .fs-signed-track{grid-column:1/-1;position:relative;height:9px;border-radius:5px;background:#23384a;overflow:hidden}
#factionstaxx-root .fs-signed-track:after{content:'';position:absolute;top:0;bottom:0;left:50%;width:1px;background:#b6cadb}
#factionstaxx-root .fs-signed-track span{position:absolute;height:100%;border-radius:2px}
#factionstaxx-root .fs-signed-track[data-known=false]{background:repeating-linear-gradient(135deg,#344155 0 4px,#202b3c 4px 8px)}
#factionstaxx-root .fs-command-momentum .fs-signed-board{margin:5px 0;padding:6px}
`;
compactSkin.textContent+=`
#factionstaxx-root .fs-live-resource-track{margin-top:6px;height:6px}
#factionstaxx-root .fs-oc-charts{display:grid;gap:4px;margin:6px 0}
#factionstaxx-root .fs-competition-duration{margin:8px 0}
#factionstaxx-root .fs-competition-prize-visible{margin-top:6px}
#factionstaxx-root .fs-resource-evidence{margin:6px 0}
`;
compactSkin.textContent+=`
#factionstaxx-root .fs-workspace-toolbar>h3,#factionstaxx-root .fs-workspace-toolbar>strong{font-size:20px!important;font-weight:850!important}
#factionstaxx-root .fs-scan-list{display:grid;gap:3px!important;margin-top:5px}
#factionstaxx-root .fs-scan-list>.fs-scan-player{margin:0!important;padding:5px 8px 5px 9px!important;border:1px solid #29435b!important;border-left:4px solid var(--fs-scan-colour,#94a3b8)!important;background:#102338!important;border-radius:6px!important;min-width:0}
#factionstaxx-root .fs-scan-list>.fs-scan-player:nth-child(even){background:#142b40!important}
#factionstaxx-root .fs-scan-list>.fs-scan-player[open]{background:#152f46!important;border-color:#3f6b89!important;border-left-color:var(--fs-scan-colour,#94a3b8)!important}
#factionstaxx-root .fs-scan-player>.fs-player-summary{grid-template-columns:minmax(0,1fr) minmax(0,auto) 10px!important;gap:5px!important;min-height:44px!important;padding:0!important}
#factionstaxx-root .fs-scan-player .fs-war-roster-identity>strong{font-size:15px!important;line-height:1.2!important;font-weight:800!important;color:#f2f8ff!important}
#factionstaxx-root .fs-scan-player .fs-war-roster-stat>strong{font-size:15px!important;font-weight:800!important;color:#7dd3fc!important;white-space:normal!important;font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-scan-player .fs-war-roster-stat>strong[data-known=false]{font-size:12px!important;color:#b1c0cf!important;font-weight:650!important}
#factionstaxx-root .fs-scan-player .fs-player-status{color:var(--fs-scan-colour)!important;font-size:12px!important;font-weight:750!important}
#factionstaxx-root .fs-scan-player .fs-war-roster-stat>small{font-size:11px!important;color:#c0d3e5;line-height:1.2!important}
#factionstaxx-root .fs-scan-player .fs-war-roster-stat>small[data-tone=good]{color:#4ade80!important;font-weight:750}
#factionstaxx-root .fs-scan-player .fs-war-roster-stat>small[data-tone=warn]{color:#fbbf24!important}
#factionstaxx-root .fs-scan-player .fs-war-roster-stat>small[data-tone=danger]{color:#f87171!important;font-weight:750}
#factionstaxx-root .fs-scan-player .fs-war-roster-stat>small[data-tone=travel]{color:#7dd3fc!important;font-weight:750}
#factionstaxx-root .fs-scan-player .fs-war-roster-stat>small[data-tone=offline],#factionstaxx-root .fs-scan-player .fs-war-roster-stat>small[data-tone=unknown]{color:#b1c0cf!important}
#factionstaxx-root .fs-scan-player .fs-enemy-context{color:#c1d5e7;font-size:11px!important}
#factionstaxx-root .fs-scan-mini-track{display:block;min-width:64px;margin-top:1px}
#factionstaxx-root .fs-scan-mini-track>.fs-visual-track{height:4px!important}
#factionstaxx-root .fs-scan-spent{font-size:11px;font-weight:700}
#factionstaxx-root .fs-scan-coverage{margin:6px 0;padding:5px 0}
#factionstaxx-root .fs-scan-count{display:block;margin:5px 0;color:#bfd3e5!important}
#factionstaxx-root .fs-prep-overview .sx-number{font-size:22px!important}
#factionstaxx-root .fs-prep-attention[data-tone=warn]{border-left:3px solid #fbbf24;background:#302b20!important}
@media(max-width:719px){
 #factionstaxx-root .fs-war-main-tabs>button,#factionstaxx-root .fs-war-sub-tabs>button{font-size:12px!important;font-weight:750!important;min-height:36px!important}
 #factionstaxx-root .fs-war-enemy-roster .fs-visual-ring-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:center}
 #factionstaxx-root .fs-war-enemy-roster .fs-war-measure{display:flex!important;flex-direction:row!important;align-items:center!important;gap:6px!important}
 #factionstaxx-root .fs-war-enemy-roster .fs-war-ring{width:48px!important;height:48px!important;min-width:48px!important}
 #factionstaxx-root .fs-war-enemy-roster .fs-war-ring strong{font-size:11px!important}
}
`;
compactSkin.textContent+=`
/* Shared scan hierarchy. Do not overwrite the specialised stacking/enemy colours. */
#factionstaxx-root .fs-player-card:has(>.fs-player-summary),#factionstaxx-root .fs-scan-growth,#factionstaxx-root .fs-scan-flat{border:1px solid #304a61!important;border-left:4px solid var(--fs-scan-colour,#60a5fa)!important;border-radius:6px!important;background:#102338!important;padding:6px 8px!important;margin:4px 0!important;min-width:0}
#factionstaxx-root .fs-player-card:has(>.fs-player-summary[data-tone=good]){--fs-scan-colour:#4ade80}
#factionstaxx-root .fs-player-card:has(>.fs-player-summary[data-tone=warn]){--fs-scan-colour:#fbbf24}
#factionstaxx-root .fs-player-card:has(>.fs-player-summary[data-tone=danger]){--fs-scan-colour:#f87171}
#factionstaxx-root .fs-player-card:has(>.fs-player-summary[data-tone=unknown]){--fs-scan-colour:#94a3b8}
#factionstaxx-root :is(.fs-player-card:has(>.fs-player-summary),.fs-scan-growth,.fs-scan-flat):nth-child(even){background:#142b40!important}
#factionstaxx-root .fs-player-card>.fs-player-summary{min-height:44px!important;gap:5px!important;grid-template-columns:minmax(0,1fr) minmax(0,auto) 10px!important}
#factionstaxx-root .fs-player-card>.fs-player-summary .fs-war-roster-identity>strong,#factionstaxx-root .fs-scan-growth :is(.fs-roster-card-top,.fs-growth-player-summary>.sx-row)>strong,#factionstaxx-root .fs-scan-title>a,#factionstaxx-root .fs-oc-member a{font-size:15px!important;font-weight:800!important;color:#f2f8ff!important;line-height:1.25}
#factionstaxx-root .fs-player-card>.fs-player-summary .fs-war-roster-stat>strong{font-size:15px!important;color:#7dd3fc;font-weight:800!important}
#factionstaxx-root .fs-player-card>.fs-player-summary .fs-player-status{font-size:12px!important;font-weight:750!important;color:var(--fs-scan-colour,#bcd0e3)}
#factionstaxx-root .fs-player-card>.fs-player-summary small{line-height:1.3!important}
#factionstaxx-root .fs-scan-title{display:flex;justify-content:space-between;align-items:center;gap:8px;min-width:0}
#factionstaxx-root .fs-scan-title>a{min-width:0;overflow-wrap:anywhere}
#factionstaxx-root .fs-scan-title>strong{font-size:15px;font-weight:800;overflow-wrap:anywhere;text-align:right}
#factionstaxx-root .fs-matchup-target .fs-scan-title>strong{color:#7dd3fc}
#factionstaxx-root .fs-scan-context{font-size:12px;margin:3px 0 5px}
#factionstaxx-root .fs-scan-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(65px,1fr));gap:4px;margin:4px 0}
#factionstaxx-root .fs-scan-metrics>div{display:grid;gap:1px;border:1px solid #2e4960;background:#0c1c2d;padding:4px 6px;border-radius:4px;min-width:0}
#factionstaxx-root .fs-scan-metrics strong{font-size:15px;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
#factionstaxx-root .fs-matchup-preview{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,125px),1fr));gap:3px;margin:6px 0}
#factionstaxx-root .fs-matchup-preview>strong{grid-column:1/-1;color:#dbeeff;font-size:12px}
#factionstaxx-root .fs-matchup-candidate{display:grid;gap:1px;border-left:2px solid var(--fs-scan-colour);background:#0c1e30;padding:3px 6px;border-radius:3px;min-width:0}
#factionstaxx-root .fs-matchup-candidate>a{font-size:12px!important;font-weight:700;overflow-wrap:anywhere;padding:0!important}
#factionstaxx-root .fs-matchup-candidate>small{font-size:11px;overflow-wrap:anywhere}
#factionstaxx-root .fs-scan-growth :is(.fs-circle-member-metrics,.fs-roster-card-metrics) strong{font-size:15px!important;font-weight:800!important}
#factionstaxx-root .fs-scan-growth .fs-growth-player-summary>.sx-row>span{font-size:12px!important;color:var(--fs-scan-colour)!important;font-weight:750}
#factionstaxx-root .fs-visual-rank{border-left:3px solid #526b81!important;padding:6px 8px!important}
#factionstaxx-root .fs-visual-rank[data-mine=true]{border-left-color:#38bdf8!important;background:#16354c!important}
#factionstaxx-root .fs-visual-rank .fs-rank-name{font-weight:750;color:#e8f5ff}
#factionstaxx-root .fs-visual-rank strong{font-size:15px!important}
#factionstaxx-root .fs-rank-row{border-bottom:1px solid #2e4960;min-height:36px}
#factionstaxx-root .fs-rank-row:nth-child(even){background:#142b40}
#factionstaxx-root .fs-rank-row.fs-rank-own{background:#16354c!important;border-left:3px solid #38bdf8}
#factionstaxx-root .fs-oc-card{border-left:3px solid #94a3b8!important}
#factionstaxx-root .fs-oc-card[data-state=ready]{border-left-color:#4ade80!important}
#factionstaxx-root .fs-oc-card[data-state=open],#factionstaxx-root .fs-oc-card[data-state=missing]{border-left-color:#fbbf24!important}
#factionstaxx-root .fs-oc-title>strong{font-size:15px!important;color:#f2f8ff}
#factionstaxx-root .fs-oc-card-metrics strong{font-size:15px!important}
#factionstaxx-root .fs-roster-table tbody tr:nth-child(even){background:#142b40}
#factionstaxx-root .fs-roster-table td{font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-roster-table th{color:#c9e3f7!important;font-weight:750!important}
#factionstaxx-root .fs-war-workspace-nav{gap:4px!important}
@media(max-width:719px){
 #factionstaxx-root .fs-war-main-tabs,#factionstaxx-root .fs-war-sub-tabs{display:flex!important;flex-wrap:wrap!important;gap:3px!important}
 #factionstaxx-root .fs-war-main-tabs>button,#factionstaxx-root .fs-war-sub-tabs>button{flex:1 1 28%;width:auto!important;min-height:34px!important;padding:4px 5px!important;font-size:12px!important}
 #factionstaxx-root .fs-workspace-subnav{gap:3px!important;padding:2px!important}
 #factionstaxx-root .fs-workspace-subnav button{font-size:12px!important;min-height:34px!important}
}
`;
compactSkin.textContent+=`
#factionstaxx-root .fs-hour-pairs{display:grid;grid-template-columns:repeat(24,minmax(0,1fr));gap:2px;align-items:start;margin-top:5px}
#factionstaxx-root .fs-hour-column{display:grid;gap:3px;min-width:0}
#factionstaxx-root .fs-hour-column>small{font-variant-numeric:tabular-nums;white-space:nowrap;font-size:10px!important}
#factionstaxx-root .fs-hour-pair{display:flex!important;align-items:flex-end!important;justify-content:center!important;gap:1px!important;min-width:0!important;width:100%!important;height:104px!important;min-height:104px!important;padding:0!important;background:repeating-linear-gradient(to top,#294258 0 1px,transparent 1px 25%)!important;border:0!important;border-radius:0!important}
#factionstaxx-root .fs-hour-pair>span{flex:1;min-width:0;max-width:10px;border-radius:2px 2px 0 0}
#factionstaxx-root .fs-hour-pair[aria-pressed=true]{outline:2px solid #e8f6ff;outline-offset:1px}
#factionstaxx-root .fs-hour-readout{margin-top:6px}
#factionstaxx-root .fs-hour-readout .fs-visual-board{margin:3px 0;padding:4px}
#factionstaxx-root .fs-activity-axis>small{font-weight:750;color:#c5dcee!important}
#factionstaxx-root .fs-activity-grid>button{font-size:12px!important;font-weight:750!important;font-variant-numeric:tabular-nums;min-height:35px!important}
#factionstaxx-root .fs-activity-grid[data-side=friendly]>small:first-child{color:#7dd3fc!important;font-weight:750}
#factionstaxx-root .fs-activity-grid[data-side=enemy]>small:first-child{color:#fca5a5!important;font-weight:750}
#factionstaxx-root .fs-activity-grid>button[data-known=false]{background:repeating-linear-gradient(135deg,#233447 0 3px,#15263a 3px 6px)!important;color:#a6b9ca!important}
#factionstaxx-root .fs-activity-grid>button[data-partial=true]{border-style:dashed!important}
#factionstaxx-root .fs-activity-coverage-row{margin:6px 0}
#factionstaxx-root .fs-visual-board>h3{font-size:16px!important;line-height:1.25;color:#e2f3ff!important}
#factionstaxx-root .fs-chart-axis{font-size:11px!important;font-variant-numeric:tabular-nums;color:#c2d6e8}
#factionstaxx-root .fs-visual-line>strong{font-size:14px;font-weight:800;font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-visual-line>span:first-child{font-weight:650}
#factionstaxx-root .fs-metric-card>strong{font-variant-numeric:tabular-nums;letter-spacing:-.25px}
#factionstaxx-root .fs-feature-body>.sx-card,#factionstaxx-root .fs-workspace-surface>.sx-card{border-color:#36536b}
@media(max-width:719px){
 #factionstaxx-root .fs-war-view>.fs-war-lazy-view,#factionstaxx-root .fs-war-view>.fs-war-lazy-view[open]{padding:0!important;border:0!important;background:transparent!important}
 #factionstaxx-root .fs-war-activity{padding:6px!important}
 #factionstaxx-root .fs-activity-block{padding:4px!important}
 #factionstaxx-root .fs-activity-grid{gap:2px!important}
 #factionstaxx-root .fs-visual-board{padding:6px!important}
}
`;
compactSkin.textContent+=`
#factionstaxx-root .fs-history-series-row{padding:5px 0;border-bottom:1px solid #304a61;display:grid;gap:4px}
#factionstaxx-root .fs-history-series-row .fs-scan-title>strong{font-size:13px;text-align:left}
#factionstaxx-root .fs-history-series-row .fs-visual-line{gap:2px 5px}
#factionstaxx-root .fs-history-series-row .fs-visual-line>span:first-child{font-size:11px;color:#bcd0e3}
#factionstaxx-root .fs-history-series-row .fs-visual-track{height:6px!important}
#factionstaxx-root .fs-archive-member .fs-player-secondary{margin:2px 0}
#factionstaxx-root .fs-combat-card .fs-combat-pair{font-size:14px!important;font-weight:750!important}
#factionstaxx-root .fs-combat-card .fs-combat-meta{font-variant-numeric:tabular-nums;gap:6px}
#factionstaxx-root .fs-combat-card .fs-combat-meta>strong{font-size:14px!important;color:#e2f3ff}
`;
compactSkin.textContent+=`
#factionstaxx-root .fs-attention-board>h3,#factionstaxx-root .fs-development-goal h3{font-size:16px!important;line-height:1.25;color:#e2f3ff!important;margin:0}
#factionstaxx-root .fs-development-goal{margin:7px 0;padding:10px!important}
#factionstaxx-root .fs-goal-head{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
#factionstaxx-root .fs-goal-head>strong{font-size:13px}
#factionstaxx-root .fs-development-goal .fs-visual-line{margin-top:7px}
#factionstaxx-root .fs-attention-tools{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:8px 0}
#factionstaxx-root .fs-attention-tools>*{width:100%;min-width:0;font-size:13px!important}
#factionstaxx-root .fs-attention-board .fs-scan-title>strong{font-size:15px;color:#e2f3ff}
#factionstaxx-root .fs-attention-board .fs-decision-list{margin:3px 0!important}
#factionstaxx-root .fs-development-gain-chart{display:flex;align-items:flex-end;gap:2px;height:112px;background:repeating-linear-gradient(to top,#294258 0 1px,transparent 1px 25%);margin:5px 0}
#factionstaxx-root .fs-development-gain-chart>div{flex:1;min-width:0;border-radius:2px 2px 0 0}
#factionstaxx-root .fs-weekly-table td:first-child{font-weight:700;color:#e2f3ff}
#factionstaxx-root .fs-weekly-table td{font-variant-numeric:tabular-nums}
@media(max-width:380px){#factionstaxx-root .fs-attention-tools{grid-template-columns:1fr}}
`;
compactSkin.textContent+=`
#factionstaxx-root .fs-prize-pool{margin:7px 0;padding:8px;border:1px solid #36536b;border-radius:8px;background:#102338}
#factionstaxx-root .fs-prize-heading,#factionstaxx-root .fs-competition-timing{display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap}
#factionstaxx-root .fs-prize-heading>h3{margin:0;font-size:15px!important;color:#e2f3ff}
#factionstaxx-root .fs-prize-heading>strong{font-size:16px!important;font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-prize-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin:5px 0}
#factionstaxx-root .fs-prize-place{display:grid;gap:2px;min-width:0;padding:5px;background:#172f46;border-top:2px solid var(--fs-prize-colour,#38bdf8);border-radius:5px}
#factionstaxx-root .fs-prize-place>small{font-size:11px;color:#c5d9eb}
#factionstaxx-root .fs-prize-place>strong{font-size:13px!important;color:#e8f6ff!important;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-prize-segments{display:flex;overflow:hidden;height:9px;border-radius:5px;background:#26374e;margin:5px 0}
#factionstaxx-root .fs-prize-segments>span{height:100%;flex-shrink:0}
#factionstaxx-root .fs-competition-title{font-size:19px!important;font-weight:800;color:#e2f3ff!important;margin:4px 0}
#factionstaxx-root .fs-competition-challenge{font-weight:650;margin:4px 0}
#factionstaxx-root .fs-competition-timing>strong{font-size:14px!important;color:#e2f3ff!important}
#factionstaxx-root .fs-competition-timing>.fs-competition-state{font-size:12px!important;color:#4ade80!important;padding:3px 6px;border:1px solid #37694f;border-radius:5px}
#factionstaxx-root .fs-competition-timing>.fs-competition-state:is([data-state=paused],[data-state=pending]){color:#fbbf24!important;border-color:#76623a}
#factionstaxx-root .fs-comp-time-track{margin:5px 0}
#factionstaxx-root .fs-comp-rank-tools{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;align-items:center}
#factionstaxx-root .fs-comp-rank-tools>input{width:100%;min-width:0}
#factionstaxx-root .fs-comp-rank-list{display:grid;gap:3px;margin:4px 0}
#factionstaxx-root .fs-comp-rank-list>.fs-visual-rank{margin:0!important}
#factionstaxx-root .fs-comp-rank-list>.fs-visual-rank:focus{outline:2px solid #38bdf8}
#factionstaxx-root .fs-comp-rank-list .fs-rank-name{display:flex;align-items:baseline;gap:6px;min-width:0;overflow-wrap:anywhere}
#factionstaxx-root .fs-rank-number{color:#b1c4d8;font-variant-numeric:tabular-nums;flex:none}
#factionstaxx-root .fs-comp-history-row{padding:7px!important;margin:0!important}
#factionstaxx-root .fs-oc-distribution-block{margin:6px 0}
#factionstaxx-root .fs-oc-distribution-block>strong{font-size:13px;color:#e2f3ff}
`;
compactSkin.textContent+=`
#factionstaxx-root .fs-resource-mix{grid-column:1/-1;height:6px;display:flex;overflow:hidden;border-radius:4px;background:#26374e}
#factionstaxx-root .fs-resource-mix>span{height:100%;flex-shrink:0}
#factionstaxx-root .fs-resource-item>div.fs-resource-mix:last-child{max-width:none}
#factionstaxx-root .fs-resource-member-metrics{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;width:100%;grid-column:1/-1}
#factionstaxx-root .fs-resource-member-metrics>span{display:grid;gap:2px;padding:4px;background:#172f46;border-radius:4px}
#factionstaxx-root .fs-resource-member-metrics strong{color:#e2f3ff;font-size:12px;overflow-wrap:anywhere}
#factionstaxx-root .fs-resource-item>div:first-child>strong{font-size:15px;color:#e2f3ff}
#factionstaxx-root .fs-resource-item .fs-resource-costs strong{font-size:15px;font-variant-numeric:tabular-nums}
:is(#factionstaxx-root,#factionstaxx-profile-intel) .fs-profile-contribution-chart{margin:8px 0;padding:8px!important}
:is(#factionstaxx-root,#factionstaxx-profile-intel) .fs-profile-contribution-chart h3{font-size:16px!important;margin:3px 0 7px;color:#e2f3ff}
:is(#factionstaxx-root,#factionstaxx-profile-intel) .fs-profile-chart-controls>select{width:100%;min-height:36px}
:is(#factionstaxx-root,#factionstaxx-profile-intel) .fs-profile-objective-visual,:is(#factionstaxx-root,#factionstaxx-profile-intel) .fs-profile-objective-overview{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 8px;align-items:center;padding:7px;border:1px solid #30485f;border-radius:7px;background:#14283e;margin:4px 0}
:is(#factionstaxx-root,#factionstaxx-profile-intel) .fs-profile-objective-overview>small{grid-column:1/-1}
:is(#factionstaxx-root,#factionstaxx-profile-intel) .fs-profile-objective-visual>strong{font-variant-numeric:tabular-nums}
#factionstaxx-profile-intel .fs-visual-track{grid-column:1/-1;height:7px;background:#26374e;border-radius:8px;overflow:hidden}
#factionstaxx-profile-intel .fs-visual-track>span{display:block;height:100%;border-radius:8px}
#factionstaxx-profile-intel .fs-visual-track[data-known=false]{background:repeating-linear-gradient(135deg,#344155 0 4px,#202b3c 4px 8px)}
#factionstaxx-profile-intel .fs-daily-line svg{width:100%;height:auto;max-height:180px;display:block}
#factionstaxx-profile-intel .fs-chart-topline,#factionstaxx-profile-intel .fs-chart-axis{display:flex;justify-content:space-between;align-items:center;gap:5px}
#factionstaxx-profile-intel .fs-chart-topline>strong{font-size:19px;color:#d9f3ff;font-variant-numeric:tabular-nums}
#factionstaxx-profile-intel .fs-chart-axis{font-size:11px;color:#c2d6e8}
`;
compactSkin.textContent+=`
/* Common finishing layer: keep controls and content aligned without changing data or permissions. */
#factionstaxx-root .fs-workspace-toolbar{gap:8px!important;align-items:center}
#factionstaxx-root .fs-workspace-toolbar>.fs-toolbar-actions{margin-left:auto}
#factionstaxx-root .fs-toolbar-actions>button{min-height:36px!important;font-size:12px!important;white-space:nowrap}
#factionstaxx-root .fs-feature-nav.fs-grouped-nav{padding:4px!important;background:#0b1c30!important;border:1px solid #29435a!important;border-radius:8px!important}
#factionstaxx-root .fs-grouped-nav .fs-circle-group-bar{overflow:visible;flex-wrap:wrap;gap:4px;padding:2px;background:transparent}
#factionstaxx-root .fs-grouped-nav .fs-circle-group-bar>button{flex:1 1 auto;min-height:38px!important;font-size:13px!important}
#factionstaxx-root .fs-grouped-nav .fs-circle-nav-buttons{padding:2px 0 0;gap:4px}
#factionstaxx-root .fs-feature-nav button[data-feature]{font-size:13px!important;font-weight:700!important}
#factionstaxx-root .fs-feature-nav button[data-feature][aria-current=page]{background:#164360!important;border-color:#38bdf8!important;box-shadow:inset 3px 0 #38bdf8!important}
#factionstaxx-root .fs-workspace-subnav>button{font-size:12px!important;font-weight:700!important;line-height:1.25}
#factionstaxx-root .fs-workspace-period:not(.fs-workspace-subnav){display:flex!important;flex-wrap:wrap!important;gap:4px!important;padding:3px!important;margin:6px 0!important;background:#0b1c30;border:1px solid #29435a;border-radius:8px}
#factionstaxx-root .fs-workspace-period:not(.fs-workspace-subnav)>button{flex:1 1 auto;min-width:0;min-height:36px!important;padding:4px 8px!important;font-size:12px!important;font-weight:700}
#factionstaxx-root .fs-workspace-period>button[aria-pressed=true]{box-shadow:inset 0 -2px #38bdf8!important}
#factionstaxx-root .fs-inline-lookup{display:flex;align-items:flex-end;gap:6px;flex-wrap:wrap;margin:5px 0}
#factionstaxx-root .fs-inline-lookup>.sx-field{flex:1 1 140px;min-width:0;margin:0!important;padding:0!important;display:grid;gap:4px}
#factionstaxx-root .fs-inline-lookup>.sx-field>input{width:100%;min-height:40px}
#factionstaxx-root .fs-inline-lookup>button{flex:0 0 auto;min-height:40px!important}
#factionstaxx-root .fs-member-lookup{padding:8px!important;margin:5px 0}
#factionstaxx-root .fs-combat-lookup{padding:6px 8px;border:1px solid #30485f;border-radius:7px;background:#102338}
#factionstaxx-root .fs-workspace-surface :is(.fs-visual-board,.fs-resource-evidence){min-width:0}
#factionstaxx-root .fs-workspace-surface .fs-resource-evidence .fs-visual-board,#factionstaxx-root .fs-attention-board>.fs-visual-board,#factionstaxx-root .fs-development-goal .fs-visual-board{background:transparent!important;border:0!important;border-top:1px solid #30485f!important;border-radius:0!important;padding:8px 0 2px!important;margin:7px 0 3px!important}
#factionstaxx-root :is(.fs-prize-pool,.fs-oc-distribution,.fs-profile-contribution-chart) .fs-visual-board{background:transparent!important;border:0!important;border-radius:0!important;padding:5px 0!important}
#factionstaxx-root .fs-workspace-surface .fs-visual-board>h3,#factionstaxx-root .fs-feature-body .fs-visual-board>h3{font-size:15px!important;line-height:1.25;margin:0 0 4px!important;padding-left:0!important;border-left:0!important;color:#e2f3ff!important}
#factionstaxx-root .fs-prize-heading>h3,#factionstaxx-root .fs-goal-head>h3,#factionstaxx-root .fs-competition-title{border-left:0!important;padding-left:0!important;margin:0!important}
#factionstaxx-root .fs-feature-body :is(p.sx-caption,small.sx-caption),#factionstaxx-profile-intel :is(p.sx-caption,small.sx-caption){line-height:1.45;color:#b8cada}
#factionstaxx-root .fs-feature-body :is(p.sx-caption,small.sx-caption):is(.sx-good,.sx-warn,.sx-danger){color:inherit}
#factionstaxx-root .fs-feature-body p.sx-caption:empty,#factionstaxx-root .fs-workspace-surface p[role=status]:empty{display:none}
#factionstaxx-root .fs-table-scroll:focus-visible{outline:2px solid #38bdf8;outline-offset:2px}
#factionstaxx-root .fs-feature-body .fs-table-swipe{margin:3px 0;font-size:11px}
#factionstaxx-root .fs-workspace-surface .fs-compact-details>summary{min-height:36px;align-content:center}
@media(pointer:coarse){#factionstaxx-root .fs-workspace-subnav>button,#factionstaxx-root .fs-workspace-period>button,#factionstaxx-root .fs-grouped-nav .fs-circle-group-bar>button,#factionstaxx-root .fs-toolbar-actions>button,#factionstaxx-root .fs-inline-lookup>button{min-height:44px!important}}
@media(max-width:380px){#factionstaxx-root .fs-workspace-period[data-period-count="7"]>button{flex:1 1 21%}#factionstaxx-root .fs-inline-lookup>.sx-field{flex-basis:120px}}
@media(prefers-reduced-motion:reduce){#factionstaxx-root .fs-loading-line:before{animation:none!important}#factionstaxx-root .fs-loading .fs-skeleton-grid span{animation:none!important}}
`;
compactSkin.textContent+=`
/* Responsive pairs respond to the actual panel width, not the viewport. */
:is(#factionstaxx-root,#factionstaxx-profile-intel) .fs-responsive-chart-pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:7px;align-items:start;min-width:0;margin:5px 0}
:is(#factionstaxx-root,#factionstaxx-profile-intel) .fs-responsive-chart-pair>*{min-width:0;margin:0!important}
#factionstaxx-root .fs-responsive-chart-pair>div>.fs-visual-board:first-child{margin-top:0!important}
#factionstaxx-root .fs-responsive-chart-pair>.fs-coverage-card{padding:8px!important}
#factionstaxx-root .fs-circle-home-overview>.fs-overview-grid{align-self:start}
#factionstaxx-root .fs-circle-home-overview .fs-overview-tile{min-width:0}
#factionstaxx-root .fs-development-overview>.fs-visual-ring-grid{grid-template-columns:repeat(auto-fit,minmax(min(100%,95px),1fr));gap:5px}
#factionstaxx-root .fs-development-overview>.fs-operation-metrics{align-self:center}
#factionstaxx-root .fs-oc-distribution .fs-responsive-chart-pair{margin:0}
#factionstaxx-root .fs-oc-distribution .fs-oc-distribution-block{padding:6px;background:#102338;border-radius:6px}
#factionstaxx-root .fs-resource-evidence .fs-responsive-chart-pair .fs-visual-board{border-top:0!important;margin:0!important;padding:4px 0!important}
#factionstaxx-root .fs-resource-evidence>.fs-resource-coverage{border-top:1px solid #30485f;padding-top:7px}
:is(#factionstaxx-root,#factionstaxx-profile-intel) .fs-chart-latest{display:grid;gap:2px}
:is(#factionstaxx-root,#factionstaxx-profile-intel) .fs-chart-latest>strong{font-size:20px;font-variant-numeric:tabular-nums;color:#d9f3ff}
:is(#factionstaxx-root,#factionstaxx-profile-intel) .fs-chart-range{font-variant-numeric:tabular-nums;gap:6px;flex-wrap:wrap}
#factionstaxx-root .fs-chart-key{gap:4px 9px!important;flex-wrap:wrap}
#factionstaxx-root .fs-chart-key>span{font-size:11px;line-height:1.3}
#factionstaxx-root .fs-personal-activity-overview .fs-member-grid{grid-template-columns:repeat(auto-fit,minmax(min(100%,105px),1fr));gap:4px}
#factionstaxx-root .fs-personal-activity-overview .fs-member-tile{padding:6px!important}
#factionstaxx-root .fs-personal-activity-overview .fs-member-value{font-size:clamp(16px,4vw,22px);line-height:1.15}
#factionstaxx-root.fs-circle-expanded .fs-workspace-content{max-width:1600px;margin-inline:auto}
#factionstaxx-root.fs-circle-expanded .fs-feature-nav{max-width:1600px;margin-inline:auto!important}
`;
compactSkin.textContent+=`
/* Action-first command centre: visible evidence stays visible, with explicit review shortcuts. */
#factionstaxx-root .fs-command-action-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,105px),1fr));gap:5px}
#factionstaxx-root .fs-command-action-grid>.sx-card{padding:7px!important;margin:0!important;min-width:0;text-align:left}
#factionstaxx-root .fs-command-action-tile{display:grid;gap:3px;min-height:70px;border-color:#36536b!important;background:#14283e!important}
#factionstaxx-root .fs-command-action-tile[aria-pressed=true]{border-color:#38bdf8!important;box-shadow:inset 0 -2px #38bdf8}
#factionstaxx-root .fs-command-action-tile:disabled{opacity:.65}
#factionstaxx-root .fs-command-action-tile>small:last-child{font-size:10px;color:#b8cada}
#factionstaxx-root .fs-live-strategy>.fs-command-distribution{margin:7px 0;padding:7px!important;border-color:#41647e!important}
#factionstaxx-root .fs-command-critical-risks{border-left:3px solid #fbbf24!important;background:#28271f!important;margin:6px 0!important}
#factionstaxx-root .fs-command-priority-metrics{gap:5px!important}
#factionstaxx-root .fs-command-priority-metrics>.sx-card{padding:7px!important;margin:0!important}
#factionstaxx-root .fs-live-command .fs-scan-list .fs-command-member{border-left-color:#396e93!important}
#factionstaxx-root .fs-live-command .fs-command-member:has(.fs-player-summary[data-tone=danger]){border-left-color:#f87171!important}
#factionstaxx-root .fs-opening-content>.fs-war-action-list{padding:7px!important;border:1px solid #36536b;border-left:3px solid #38bdf8;border-radius:8px;background:#102338;margin:6px 0}
#factionstaxx-root .fs-opening-content>.fs-war-action-list>h3{margin:2px 0 5px!important}
#factionstaxx-root .fs-opening-content .fs-opening-plan,#factionstaxx-root .fs-opening-content .fs-opening-risks{margin:5px 0!important;padding:7px!important}
@media(pointer:coarse){#factionstaxx-root .fs-command-action-tile{min-height:76px}}
`;
compactSkin.textContent+=`
#factionstaxx-root .fs-enemy-quick-filters{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,86px),1fr));gap:4px;margin:6px 0}
#factionstaxx-root .fs-enemy-quick-filters[hidden]{display:none!important}
#factionstaxx-root .fs-enemy-quick-filters>button{min-height:36px;padding:5px!important;white-space:normal;font-weight:700;font-size:12px}
#factionstaxx-root .fs-enemy-quick-filters>button[aria-pressed=true]{border-color:#38bdf8!important;background:#164360!important;box-shadow:inset 0 -2px #38bdf8}
#factionstaxx-root .fs-enemy-timing{font-variant-numeric:tabular-nums;color:#d1e5f5!important}
#factionstaxx-root .fs-enemy-eta{color:#7dd3fc!important;font-weight:700}
#factionstaxx-root .fs-enemy-eta[data-tone=warn],#factionstaxx-root .fs-enemy-stale{color:#fbbf24!important}
#factionstaxx-root .fs-enemy-eta[data-tone=unknown]{color:#94a3b8!important}
#factionstaxx-root .fs-matchup-evidence-strip{margin:6px 0;display:grid;gap:4px}
#factionstaxx-root .fs-matchup-segments{display:flex;overflow:hidden;border-radius:4px;height:6px;background:#26374e}
#factionstaxx-root .fs-matchup-segments>span{height:100%;flex-shrink:0}
#factionstaxx-root .fs-matchup-evidence-key{display:flex;flex-wrap:wrap;gap:3px 7px}
#factionstaxx-root .fs-matchup-evidence-key>span{font-size:11px;color:#d1e5f5;white-space:nowrap;display:inline-flex;gap:4px;align-items:center}
#factionstaxx-root .fs-matchup-evidence-key>span:before{content:'';width:6px;height:6px;border-radius:2px;background:var(--fs-match-colour)}
#factionstaxx-root .fs-tactical-risks{border-left:3px solid #fbbf24!important}
#factionstaxx-root .fs-tactical-chart-pair>.fs-visual-board{padding:7px!important}
#factionstaxx-root .fs-event-scan{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,44%);gap:6px;padding:6px 8px;margin:4px 0;border:1px solid #30485f;border-left:3px solid #38bdf8;border-radius:6px;background:#102338;align-items:start}
#factionstaxx-root .fs-event-scan[data-side=enemy]{border-left-color:#f87171}
#factionstaxx-root .fs-event-person,#factionstaxx-root .fs-event-clock{display:grid;gap:3px;min-width:0;overflow-wrap:anywhere}
#factionstaxx-root .fs-event-clock{text-align:right;font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-event-clock>strong{font-size:12px;line-height:1.3;color:#d1e5f5}
@media(pointer:coarse){#factionstaxx-root .fs-enemy-quick-filters>button{min-height:44px!important}}
`;
compactSkin.textContent+=`#factionstaxx-root .fs-target-fit{font-size:11px;font-weight:700;color:#7dd3fc;line-height:1.3}#factionstaxx-root .fs-target-fit[data-tier=B]{color:#94a3b8}`;
compactSkin.textContent+="\n/* 0.5.75: war-only visual hierarchy; retain all evidence and action controls. */\n#factionstaxx-root .fs-war-workspace-nav{gap:8px!important;margin:6px 0 12px!important}\n#factionstaxx-root .fs-war-workspace-phase{padding:10px 11px;border:1px solid #365c78;border-left:4px solid #38bdf8;background:#10273d;border-radius:10px;align-items:center;gap:5px 9px}\n#factionstaxx-root .fs-war-workspace-phase h2{font-size:22px!important;line-height:1.15!important;flex:1 1 100%;font-weight:850!important}\n#factionstaxx-root .fs-war-opponent{font-size:14px!important;font-weight:700;color:#e1effa!important;flex:1;min-width:0;overflow-wrap:anywhere}\n#factionstaxx-root .fs-war-main-tabs{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(min(100%,100px),1fr))!important;gap:5px!important}\n#factionstaxx-root .fs-war-main-tabs>button{display:flex!important;align-items:center!important;justify-content:center!important;gap:5px!important;min-height:44px!important;padding:6px!important;font-size:12px!important;line-height:1.2!important;font-weight:750!important}\n#factionstaxx-root .fs-war-main-tabs .fs-nav-icon{width:16px;height:16px}\n#factionstaxx-root .fs-war-sub-tabs{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(min(100%,110px),1fr))!important;gap:4px!important;padding:5px!important;border:1px solid #30485e}\n#factionstaxx-root .fs-war-sub-tabs[hidden]{display:none!important}\n#factionstaxx-root .fs-war-sub-tabs>button{min-height:40px!important;padding:5px!important;font-size:12px!important}\n#factionstaxx-root .fs-war-view{gap:10px!important;min-width:0}\n#factionstaxx-root .fs-war-view :is(.fs-war-lazy-view,.fs-war-lazy-view[open]){padding:0!important;background:transparent!important;border:0!important;box-shadow:none!important}\n#factionstaxx-root .fs-war-view :is(.fs-war-comparison,.fs-war-enemy-roster,.fs-war-matchups,.fs-war-activity,.fs-skull-planning,.fs-opening-strategy,.fs-tactical-windows,.fs-war-contribution,.fs-roll-call,.fs-live-command,.fs-stacking-command){min-width:0;padding:8px!important;border-radius:11px!important}\n#factionstaxx-root .fs-war-view .fs-workspace-toolbar{padding:3px 0 9px!important;border-bottom:1px solid #3a5c74!important;gap:7px!important;align-items:center!important}\n#factionstaxx-root .fs-war-view .fs-workspace-toolbar>h3{font-size:19px!important;line-height:1.2!important;font-weight:850!important;color:#eaf6ff!important;overflow-wrap:anywhere}\n#factionstaxx-root .fs-war-view h3{font-size:17px!important;line-height:1.25!important;color:#e2f3ff!important;font-weight:800!important;margin:4px 0 7px!important}\n#factionstaxx-root .fs-war-view h4{font-size:14px!important;line-height:1.3!important;color:#b8def7!important;margin:7px 0 4px!important}\n#factionstaxx-root .fs-war-view .sx-title{font-size:clamp(20px,5vw,27px)!important;line-height:1.2!important}\n#factionstaxx-root .fs-war-view :is(.sx-caption,small){line-height:1.4!important;overflow-wrap:anywhere}\n#factionstaxx-root .fs-war-view .sx-caption{color:#b6c9dc;font-size:12px!important}\n#factionstaxx-root .fs-war-view :is(.fs-command-reasons,.fs-decision-list){padding-left:19px!important;margin:6px 0!important;display:grid;gap:5px}\n#factionstaxx-root .fs-war-view :is(.fs-command-reasons,.fs-decision-list)>li{line-height:1.38!important}\n#factionstaxx-root .fs-war-view .sx-grid{gap:6px!important;grid-template-columns:repeat(auto-fit,minmax(min(100%,115px),1fr))!important;align-items:stretch}\n#factionstaxx-root .fs-war-view .sx-grid>.sx-card{min-width:0;margin:0!important;padding:8px!important;border:1px solid #36536b!important;background:#10263b!important;box-shadow:none!important}\n#factionstaxx-root .fs-war-view .sx-grid>.sx-card .sx-number{font-size:clamp(18px,4.5vw,25px)!important;font-weight:850!important;font-variant-numeric:tabular-nums;line-height:1.15!important;overflow-wrap:anywhere}\n#factionstaxx-root .fs-war-view .sx-grid>.sx-card .sx-caption{font-size:11px!important;font-weight:650!important}\n#factionstaxx-root .fs-war-view :is(.fs-war-phase-hero,.fs-opening-hero,.fs-tactical-hero,.fs-live-strategy,.fs-prep-overview){border-color:#426b85!important;border-radius:10px!important}\n#factionstaxx-root .fs-war-view .fs-war-next-action:not(:empty){padding:9px!important;border-left:3px solid #38bdf8!important;border-radius:5px;background:#16364b!important;font-size:14px!important;font-weight:750!important;margin:7px 0!important}\n#factionstaxx-root .fs-war-view .fs-visual-board{padding:9px!important;margin:7px 0!important;background:#0e2236!important;border:1px solid #36536b!important;border-radius:9px!important}\n#factionstaxx-root .fs-war-view .fs-visual-track{height:9px!important}\n#factionstaxx-root .fs-war-view .fs-visual-line{gap:4px 8px!important}\n#factionstaxx-root .fs-war-view .fs-visual-line>strong{font-size:15px!important;font-weight:800!important}\n#factionstaxx-root .fs-war-view .fs-visual-line>span:first-child{font-size:12px!important}\n#factionstaxx-root .fs-war-view .fs-war-chart-slot:empty{display:none}\n#factionstaxx-root .fs-war-view .fs-war-roster-summary{min-height:58px!important;gap:8px!important;padding:7px!important;align-items:start!important}\n#factionstaxx-root .fs-war-view .fs-war-roster-identity>strong{font-size:15px!important;line-height:1.25!important;color:#e9f5ff!important}\n#factionstaxx-root .fs-war-view .fs-war-roster-stat>strong{font-size:15px!important;font-variant-numeric:tabular-nums;line-height:1.25!important}\n#factionstaxx-root .fs-war-view .fs-player-status{font-size:12px!important;font-weight:700!important}\n#factionstaxx-root .fs-war-view .fs-scan-player{margin:4px 0!important;border-radius:8px!important;background:#12283d!important}\n#factionstaxx-root .fs-war-view .fs-scan-player[open]{background:#142d43!important}\n#factionstaxx-root .fs-war-view .fs-scan-list{gap:5px!important}\n#factionstaxx-root .fs-war-view details:not(.fs-war-lazy-view):not(.fs-player-card)>summary{font-weight:750!important;color:#d7edff;min-height:34px;align-content:center}\n#factionstaxx-root .fs-war-view :is(.fs-command-critical-risks,.fs-opening-risks,.fs-tactical-risks){border-left:3px solid #fbbf24!important;background:#242c32!important}\n#factionstaxx-root .fs-war-view .fs-opening-step{padding:7px 0!important;border-bottom:1px solid #30485f}\n#factionstaxx-root .fs-war-view .fs-opening-step:last-child{border-bottom:0}\n#factionstaxx-root .fs-war-view .fs-opening-step p{margin:3px 0!important;line-height:1.4!important}\n#factionstaxx-root .fs-war-view .fs-attendance-timeline>.sx-row{align-items:start!important;gap:7px!important}\n#factionstaxx-root .fs-war-view .fs-attendance-timeline>.sx-row>span{text-align:right;font-variant-numeric:tabular-nums}\n#factionstaxx-root .fs-war-view .fs-compare-score-row{padding:7px 0!important;font-variant-numeric:tabular-nums}\n#factionstaxx-root .fs-war-view .fs-compare-score-row>strong{font-size:15px!important}\n#factionstaxx-root .fs-war-view .fs-compare-track{min-height:9px!important}\n#factionstaxx-root .fs-war-view .fs-history-series-row{padding:8px 0!important}\n#factionstaxx-root .fs-war-view .fs-war-form{gap:5px!important}\n#factionstaxx-root .fs-war-view .fs-matchup-candidate{padding:7px!important;gap:4px!important}\n#factionstaxx-root .fs-war-view .fs-activity-block{min-width:0}\n#factionstaxx-root .fs-war-view .fs-hour-pair{height:120px!important;min-height:120px!important}\n#factionstaxx-root .fs-war-view .fs-hour-pairs{gap:2px!important}\n#factionstaxx-root .fs-war-view .fs-war-shortcuts{gap:5px!important;display:flex!important;flex-wrap:wrap!important}\n#factionstaxx-root .fs-war-view .fs-war-shortcuts>a{padding:7px 9px!important;border:1px solid #36536b!important;border-radius:7px!important;background:#10263b!important;font-weight:700!important}\n#factionstaxx-root .fs-war-view progress{height:10px!important;max-width:100%;accent-color:#38bdf8}\n#factionstaxx-root .fs-war-view :is(input,select){font-size:13px!important}\n@media(pointer:coarse){#factionstaxx-root .fs-war-sub-tabs>button,#factionstaxx-root .fs-war-view .fs-toolbar-actions>button{min-height:44px!important}}\n@media(max-width:380px){#factionstaxx-root .fs-war-main-tabs{grid-template-columns:repeat(2,minmax(0,1fr))!important}#factionstaxx-root .fs-war-sub-tabs{grid-template-columns:repeat(2,minmax(0,1fr))!important}#factionstaxx-root .fs-war-view .fs-workspace-toolbar>h3{font-size:17px!important}}\n";
compactSkin.textContent+="\n/* 0.5.76 war scan controls and compact evidence. */\n#factionstaxx-root .fs-war-quick-filters{grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,94px),1fr));gap:4px;margin:5px 0;min-width:0}\n#factionstaxx-root .fs-war-quick-filters[hidden]{display:none!important}\n#factionstaxx-root .fs-war-quick-filters>button{font-size:12px!important;line-height:1.25!important;min-height:40px!important;padding:5px!important;white-space:normal!important;font-weight:750!important;background:#10283d!important;border:1px solid #39566d!important}\n#factionstaxx-root .fs-war-quick-filters>button[aria-pressed=true]{background:#164460!important;border-color:#38bdf8!important;box-shadow:inset 0 -2px #38bdf8}\n#factionstaxx-root .fs-war-result-count{display:block;font-weight:700;color:#c5d9eb!important;padding:4px 0;border-bottom:1px solid #304a61}\n#factionstaxx-root .fs-war-result-count:empty{display:none}\n#factionstaxx-root .fs-war-matchups .fs-search-control{grid-column:1/-1;min-width:0}\n#factionstaxx-root .fs-war-matchups .fs-matchup-target{padding:8px!important;margin:4px 0!important}\n#factionstaxx-root .fs-war-matchups .fs-scan-context>strong{font-size:13px!important;font-weight:750!important}\n#factionstaxx-root .fs-war-matchups .fs-scan-metrics{gap:4px!important;margin:5px 0!important}\n#factionstaxx-root .fs-war-matchups .fs-scan-metrics>div{padding:5px 7px!important;background:#0e2336;border-radius:6px}\n#factionstaxx-root .fs-war-priority-preview{background:#102b36!important;border-left:3px solid #4ade80!important;padding:6px!important;margin:5px 0!important}\n#factionstaxx-root .fs-war-priority-preview>strong{font-size:13px;color:#d7f7e7}\n#factionstaxx-root .fs-war-view .fs-matchup-candidate{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:center;gap:2px 6px!important;padding:4px 5px!important;margin:3px 0!important}\n#factionstaxx-root .fs-war-view .fs-matchup-candidate>a{font-size:13px!important;font-weight:750!important;overflow-wrap:anywhere}\n#factionstaxx-root .fs-war-view .fs-matchup-candidate>small{text-align:right;font-size:11px!important}\n#factionstaxx-root .fs-war-view .fs-matchup-candidate>.fs-target-fit{grid-column:1/-1;text-align:left;font-size:10px!important}\n#factionstaxx-root .fs-war-review-preview{border-left:3px solid #fbbf24!important}\n#factionstaxx-root .fs-war-view .fs-matchup-evidence-strip{display:block!important;margin:4px 0!important}\n#factionstaxx-root .fs-war-view .fs-matchup-evidence-strip[open]>*:not(summary){margin-top:5px}\n#factionstaxx-root .fs-war-view .fs-war-member-cd[data-tone=good]{color:#4ade80!important}\n#factionstaxx-root .fs-war-view .fs-war-member-cd[data-tone=warn]{color:#fbbf24!important}\n#factionstaxx-root .fs-war-view .fs-war-member-order{color:#c084fc!important;font-weight:700}\n#factionstaxx-root .fs-war-view .fs-war-enemy-fit{color:#b9d8ec!important;font-weight:700}\n@media(pointer:coarse){#factionstaxx-root .fs-war-quick-filters>button{min-height:44px!important}}\n";
compactSkin.textContent+="\n/* 0.5.77: visual reporting, shared segmented controls and compact war results. */\n#factionstaxx-root .fs-war-segments{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,75px),1fr));gap:4px;grid-column:1/-1;min-width:0;margin:4px 0}\n#factionstaxx-root .fs-war-segments>button{min-height:40px!important;padding:6px!important;font-size:12px!important;line-height:1.25!important;font-weight:750!important;white-space:normal!important;background:#10283d!important;border-color:#3a566d!important}\n#factionstaxx-root .fs-war-segments>button[aria-pressed=true]{background:#164460!important;border-color:#38bdf8!important;box-shadow:inset 0 -2px #38bdf8}\n#factionstaxx-root .fs-war-view select[hidden]{display:none!important}\n#factionstaxx-root .fs-war-chart-context{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:3px 8px;padding:7px 8px;background:#122d43;border-left:3px solid #38bdf8;border-radius:7px;margin:5px 0}\n#factionstaxx-root .fs-war-chart-context>strong{font-size:13px}\n#factionstaxx-root .fs-war-matched-overview>.sx-grid{margin:4px 0!important}\n#factionstaxx-root .fs-war-view .fs-hour-pair[aria-pressed=true]{outline-offset:-1px}\n#factionstaxx-root .fs-war-view .fs-activity-grid>button{font-variant-numeric:tabular-nums;min-width:0!important;padding:3px 1px!important}\n#factionstaxx-root .fs-war-view .fs-activity-grid>button[aria-pressed=true]{outline:2px solid #e8f6ff;outline-offset:-2px}\n#factionstaxx-root .fs-war-view .fs-activity-peak-card{border-left:3px solid #38bdf8!important;padding:8px!important}\n#factionstaxx-root .fs-war-view .fs-activity-peak-card[data-side=enemy]{border-left-color:#f87171!important}\n#factionstaxx-root .fs-war-view .fs-history-scorecard{display:grid;gap:6px;padding:9px!important}\n#factionstaxx-root .fs-war-history-scoreline{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}\n#factionstaxx-root .fs-war-history-scoreline>div{display:grid;gap:3px;background:#10263b;padding:7px;border-radius:6px}\n#factionstaxx-root .fs-war-history-scoreline strong{font-size:20px;font-weight:850;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}\n#factionstaxx-root .fs-war-history-margin{display:flex;justify-content:space-between;align-items:center;gap:6px}\n#factionstaxx-root .fs-war-history-margin strong{font-size:15px;font-variant-numeric:tabular-nums}\n#factionstaxx-root .fs-war-view .fs-history-scorecard>.fs-visual-track{height:6px!important}\n#factionstaxx-root .fs-war-horizon-row{display:grid;grid-template-columns:minmax(60px,22%) minmax(0,1fr);gap:8px;padding:6px;border:1px solid #30485f;border-radius:7px;background:#102338;align-items:start}\n#factionstaxx-root .fs-war-horizon-row[data-selected=true]{border-color:#38bdf8;background:#14334a}\n#factionstaxx-root .fs-war-horizon-row>button{min-height:42px!important;padding:4px!important;font-weight:750!important;font-size:12px!important}\n#factionstaxx-root .fs-war-horizon-values{display:grid;gap:4px;min-width:0}\n#factionstaxx-root .fs-war-horizon-values>.fs-visual-line{gap:2px 5px!important}\n#factionstaxx-root .fs-war-horizon-values .fs-visual-track{height:6px!important}\n#factionstaxx-root .fs-war-hitter-chips{display:flex;flex-wrap:wrap;gap:4px;margin:5px 0}\n#factionstaxx-root .fs-war-hitter-chips>strong{flex-basis:100%;font-size:12px}\n#factionstaxx-root .fs-war-hitter-chip{padding:3px 6px;border-radius:5px;border:1px solid #36536b;background:#102338;font-size:12px;overflow-wrap:anywhere}\n#factionstaxx-root .fs-war-view .fs-war-contribution-member>.fs-player-summary{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,42%);gap:5px!important;padding-right:18px!important}\n#factionstaxx-root .fs-war-contrib-strip{grid-column:1/-1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}\n#factionstaxx-root .fs-war-contrib-strip>span{display:grid;gap:2px;min-width:0;padding:5px;background:#0e2336;border-radius:5px}\n#factionstaxx-root .fs-war-contrib-strip strong{font-size:14px;font-weight:800;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}\n#factionstaxx-root .fs-war-contrib-strip small{font-size:10px!important}\n@media(pointer:coarse){#factionstaxx-root .fs-war-segments>button{min-height:44px!important}}\n";
compactSkin.textContent+="\n/* 0.5.81: action-first hierarchy and loading feedback */\n#factionstaxx-root .fs-war-view .fs-war-live-score .fs-visual-line>strong{font-size:21px!important;font-weight:850!important}\n#factionstaxx-root .fs-war-score-gap{display:flex;justify-content:space-between;align-items:center;gap:8px;border-top:1px solid #36536b;padding-top:6px}\n#factionstaxx-root .fs-war-score-gap>strong{font-size:21px;font-variant-numeric:tabular-nums}\n#factionstaxx-root .fs-war-command-shortcuts{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,124px),1fr));gap:4px;margin:7px 0}\n#factionstaxx-root .fs-war-command-shortcuts>button{min-height:40px!important;padding:6px!important;font-size:12px!important;font-weight:750!important;white-space:normal!important}\n#factionstaxx-root .fs-war-order-status{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 7px;align-items:center;padding:9px;background:#10283d;border:1px solid #3c5870;border-left:3px solid #c084fc;border-radius:8px;margin:7px 0}\n#factionstaxx-root .fs-war-order-status>strong{font-size:15px}\n#factionstaxx-root .fs-war-order-status>small{grid-column:1;grid-row:2}\n#factionstaxx-root .fs-war-order-status>button{grid-column:2;grid-row:1/3;min-height:40px!important;font-size:12px!important}\n#factionstaxx-root .fs-war-order-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,100px),1fr));gap:5px;margin:5px 0}\n#factionstaxx-root .fs-war-order-grid>div{display:grid;gap:2px;background:#0e2336;border-radius:6px;padding:5px;min-width:0}\n#factionstaxx-root .fs-war-order-grid strong{font-size:12px;overflow-wrap:anywhere}\n#factionstaxx-root .fs-war-view .fs-war-active-order{border-left:3px solid #c084fc!important;margin:5px 0!important}\n#factionstaxx-root .fs-war-view .fs-war-personal-target{padding:8px!important;border-left:3px solid #38bdf8!important}\n#factionstaxx-root .fs-war-personal-target-metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin:5px 0}\n#factionstaxx-root .fs-war-personal-target-metrics>div{display:grid;gap:3px;background:#0e2336;padding:5px;border-radius:6px;min-width:0}\n#factionstaxx-root .fs-war-personal-target-metrics strong{font-size:14px;font-weight:800;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}\n#factionstaxx-root .fs-war-personal-target-metrics small{font-size:10px!important}\n#factionstaxx-root .fs-war-personal-evidence{margin:5px 0!important}\n#factionstaxx-root .fs-war-view .fs-loading{background:#10263b;border-color:#36536b;margin:7px 0;padding:12px}\n#factionstaxx-root .fs-war-view .fs-empty{margin:7px 0;padding:12px;text-align:left}\n#factionstaxx-root .fs-war-view .fs-empty strong{font-size:15px}\n@media(pointer:coarse){#factionstaxx-root .fs-war-command-shortcuts>button,#factionstaxx-root .fs-war-order-status>button{min-height:44px!important}}\n";
compactSkin.textContent+=`
#factionstaxx-root .fs-skull-load-board{gap:6px;margin:6px 0}
#factionstaxx-root .fs-skull-load-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 7px;padding:4px 0;border-bottom:1px solid #30485f;align-items:center}
#factionstaxx-root .fs-skull-load-row>strong{overflow-wrap:anywhere}
#factionstaxx-root .fs-skull-load-row>small{text-align:right}
#factionstaxx-root .fs-skull-load-track{display:flex;height:7px;border-radius:4px;background:#26374e;overflow:hidden}
#factionstaxx-root .fs-skull-load-track>span{height:100%;flex-shrink:0}
#factionstaxx-root .fs-skull-candidate{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;padding:6px;margin:4px 0;background:#102338;border:1px solid #30485f;border-radius:6px}
#factionstaxx-root .fs-skull-candidate-main,#factionstaxx-root .fs-skull-candidate-metrics{display:grid;gap:2px;min-width:0;overflow-wrap:anywhere}
#factionstaxx-root .fs-skull-candidate-metrics{text-align:right;font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-skull-candidate-metrics>strong{font-size:12px;color:#7dd3fc}
#factionstaxx-root .fs-skull-backup-picks{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,110px),1fr));gap:4px;margin:5px 0}
#factionstaxx-root .fs-skull-backup-picks>button{min-height:36px;font-size:12px;overflow-wrap:anywhere}
#factionstaxx-root .fs-skull-backup-picks>button[aria-pressed=true]{border-color:#38bdf8!important;background:#164360!important}
@media(pointer:coarse){#factionstaxx-root .fs-skull-backup-picks>button{min-height:44px}}
`;
compactSkin.textContent+=`
#factionstaxx-root .fs-contrib-charts .fs-responsive-chart-pair{margin:5px 0}
#factionstaxx-root .fs-contrib-totals>.sx-caption{grid-column:1/-1}
#factionstaxx-root .fs-contrib-energy-mix{grid-column:1/-1;display:grid;gap:3px;min-width:0}
#factionstaxx-root .fs-contrib-energy-track{display:flex;height:6px;overflow:hidden;border-radius:4px;background:#26374e}
#factionstaxx-root .fs-contrib-energy-track>span{height:100%;flex-shrink:0}
#factionstaxx-root .fs-contrib-efficiency{grid-column:1/-1;color:#b9d9ee!important;font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-war-contribution-member .fs-visual-board{padding:6px!important;margin:4px 0!important}
#factionstaxx-root .fs-war-contribution-member .fs-war-contrib-strip{gap:4px}
`;
compactSkin.textContent+=`
#factionstaxx-root .fs-defence-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,90px),1fr));gap:4px;margin:5px 0}
#factionstaxx-root .fs-defence-metrics>div{display:grid;gap:3px;padding:6px;background:#102338;border:1px solid #30485f;border-radius:5px;min-width:0}
#factionstaxx-root .fs-defence-metrics strong{font-size:14px;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
#factionstaxx-root .fs-war-personal-advice .fs-war-target{margin:5px 0;padding:7px!important}
`;
compactSkin.textContent+="\n/* 0.5.82 - shared visual hierarchy, legible detail and compact structured evidence. */\n#factionstaxx-root .sx-panel{font-size:14px;line-height:1.45;color:#e9f3fc}\n#factionstaxx-root .sx-header .sx-title{font-size:26px!important;letter-spacing:-.65px!important;line-height:1.15!important}\n#factionstaxx-root .fs-welcome{font-size:14px!important;line-height:1.35}\n#factionstaxx-root .fs-workspace-toolbar,#factionstaxx-root .fs-section-heading{padding:10px 0 9px!important;margin:10px 0 9px!important;border-bottom:1px solid #41647e!important}\n#factionstaxx-root .fs-workspace-toolbar>h3,#factionstaxx-root .fs-workspace-toolbar>strong,#factionstaxx-root .fs-section-heading>strong{font-size:clamp(19px,4vw,23px)!important;line-height:1.2!important;letter-spacing:-.4px!important}\n#factionstaxx-root .fs-feature-body :is(.sx-card,.fs-visual-board) h3{font-size:16px!important;line-height:1.3!important;text-wrap:balance}\n#factionstaxx-root .fs-feature-body :is(p,li),#factionstaxx-root .fs-war-view :is(p,li){overflow-wrap:anywhere;line-height:1.48}\n#factionstaxx-root .fs-feature-body p.sx-caption,#factionstaxx-root .fs-war-view p.sx-caption{font-size:12px!important;line-height:1.5!important;color:#b9cde0}\n#factionstaxx-root :is(.fs-feature-body,.fs-war-view) p.sx-caption:not(:empty){margin-block:5px}\n#factionstaxx-root :is(.fs-feature-body,.fs-war-view) .sx-row{min-width:0;gap:7px}\n#factionstaxx-root :is(.fs-feature-body,.fs-war-view) .sx-row>*{min-width:0;overflow-wrap:anywhere}\n#factionstaxx-root .fs-metric-card{display:grid;align-content:start;gap:4px;min-width:0;border:1px solid #34516b;border-radius:9px}\n#factionstaxx-root .fs-metric-card>.sx-caption:first-child,#factionstaxx-root .fs-metric-card>.fs-objective-label{font-size:12px!important;line-height:1.3!important;color:#bdd2e5;font-weight:650}\n#factionstaxx-root .fs-metric-card :is(.sx-number,.fs-member-value){font-variant-numeric:tabular-nums;line-height:1.15;overflow-wrap:anywhere}\n#factionstaxx-root .fs-readable-notes{margin:9px 0;min-width:0;padding:8px 9px;background:#10263a;border:1px solid #34516b;border-radius:9px}\n#factionstaxx-root .fs-readable-notes>h4{font-size:14px!important;line-height:1.3!important;font-weight:800!important;color:#d9edff!important;margin:0 0 6px!important}\n#factionstaxx-root .fs-readable-list{display:grid;gap:5px;margin:0!important;padding:0 0 0 17px!important;list-style:disc!important}\n#factionstaxx-root .fs-readable-list>li{padding:2px 0;font-size:13px;color:#d5e5f3;white-space:pre-wrap;overflow-wrap:anywhere}\n#factionstaxx-root .fs-readable-list>li::marker{color:#7dd3fc}\n#factionstaxx-root .fs-readable-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,105px),1fr));gap:5px;margin:8px 0;min-width:0}\n#factionstaxx-root .fs-readable-metrics>div{padding:8px;border:1px solid #304a61;background:#10263a;border-radius:7px;min-width:0}\n#factionstaxx-root .fs-readable-metrics dt{font-size:12px;color:#b9cde0;font-weight:650;line-height:1.3;overflow-wrap:anywhere}\n#factionstaxx-root .fs-readable-metrics dd{margin:4px 0 0;font-size:17px;font-weight:800;font-variant-numeric:tabular-nums;line-height:1.2;overflow-wrap:anywhere}\n#factionstaxx-root .fs-readable-focus{padding:9px;margin:6px 0;border:1px solid #34516b;border-left:3px solid #38bdf8;background:#10263a;border-radius:7px}\n#factionstaxx-root .fs-readable-focus[data-priority=true]{border-left-color:#fbbf24}\n#factionstaxx-root .fs-readable-focus-head{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 8px;align-items:baseline}\n#factionstaxx-root .fs-readable-focus-head>strong{font-size:14px;color:#e6f4ff}\n#factionstaxx-root .fs-readable-focus-head>span{font-size:12px;font-weight:700}\n#factionstaxx-root .fs-readable-focus>p{margin:4px 0 0!important;font-size:13px;color:#cbddec}\n#factionstaxx-root .fs-grouped-nav .fs-circle-group-bar>button,#factionstaxx-root .fs-feature-nav button[data-feature]{white-space:normal!important;line-height:1.2!important;overflow-wrap:anywhere;min-width:0}\n#factionstaxx-root .fs-grouped-nav .fs-circle-group-bar>button[aria-pressed=true]{background:#173e58!important;border-color:#65cafa!important;box-shadow:inset 0 -3px #38bdf8!important}\n#factionstaxx-root .fs-feature-nav button[data-feature][aria-current=page]{color:#eff9ff!important}\n#factionstaxx-root .fs-feature-body :is(.fs-visual-section,.fs-compact-details)>summary{font-size:14px!important;line-height:1.35!important;overflow-wrap:anywhere}\n#factionstaxx-root .fs-feature-body .fs-visual-board>h3{margin-bottom:7px!important}\n#factionstaxx-root .fs-feature-body .fs-visual-track{height:9px}\n#factionstaxx-root .fs-feature-body .fs-visual-line>strong{font-size:15px;font-weight:800}\n#factionstaxx-root .fs-feature-body .fs-visual-line>span:first-child{font-size:13px;line-height:1.3}\n@media(pointer:coarse){#factionstaxx-root .fs-feature-nav button[data-feature],#factionstaxx-root .fs-feature-body :is(.fs-visual-section,.fs-compact-details)>summary{min-height:44px!important}}\n@media(max-width:380px){#factionstaxx-root .fs-readable-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}#factionstaxx-root .fs-readable-metrics dd{font-size:16px}}\n";
compactSkin.textContent+="\n/* 0.5.83 - visual objective progress and competition cards. */\n#factionstaxx-root .fs-objective-overview{padding:12px!important;border:1px solid #39627c!important;background:linear-gradient(145deg,#142e45,#102236)!important}\n#factionstaxx-root .fs-objective-overview>.fs-summary-value{font-size:24px!important;line-height:1.2!important;font-variant-numeric:tabular-nums}\n#factionstaxx-root .fs-objective-overview>.fs-objective-track{height:11px!important;margin:9px 0!important}\n#factionstaxx-root .fs-objective-breakdown{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin:8px 0}\n#factionstaxx-root .fs-objective-breakdown>div{display:grid;gap:4px;background:#0e2235;border:1px solid #34516b;border-top:3px solid #64748b;padding:7px;border-radius:7px;min-width:0}\n#factionstaxx-root .fs-objective-breakdown>div[data-tone=good]{border-top-color:#4ade80}\n#factionstaxx-root .fs-objective-breakdown>div[data-tone=active]{border-top-color:#38bdf8}\n#factionstaxx-root .fs-objective-breakdown strong{font-size:21px;line-height:1.15;font-variant-numeric:tabular-nums}\n#factionstaxx-root .fs-objective-breakdown small{font-size:11px;line-height:1.25;color:#bed2e4;overflow-wrap:anywhere}\n#factionstaxx-root .fs-objective-breakdown [data-tone=good]>strong{color:#4ade80}\n#factionstaxx-root .fs-objective-breakdown [data-tone=active]>strong{color:#7dd3fc}\n#factionstaxx-root .fs-objective-breakdown [data-tone=unknown]>strong{color:#c1cfdf}\n#factionstaxx-root .fs-objectives .fs-objective{min-width:0;display:grid;align-content:start;gap:5px;padding:9px!important}\n#factionstaxx-root .fs-objectives .fs-objective-label{font-size:13px!important;line-height:1.3!important;overflow-wrap:anywhere}\n#factionstaxx-root .fs-objectives .fs-objective-value{font-size:20px!important;line-height:1.2!important;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}\n#factionstaxx-root .fs-objectives .fs-objective-track{height:8px!important}\n#factionstaxx-root .fs-comp-challenge-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,135px),1fr));gap:5px;margin:8px 0}\n#factionstaxx-root .fs-comp-challenge-grid>div{min-width:0;padding:8px;border-radius:7px;background:#0e2337;border:1px solid #34516b}\n#factionstaxx-root .fs-comp-challenge-grid dt{font-size:11px;font-weight:700;color:#b9cde0;margin-bottom:4px}\n#factionstaxx-root .fs-comp-challenge-grid dd{margin:0;font-size:13px;font-weight:700;line-height:1.35;color:#e1f2ff;overflow-wrap:anywhere}\n#factionstaxx-root .fs-comp-home-board{display:grid;gap:5px;margin-top:10px;min-width:0}\n#factionstaxx-root .fs-comp-board-heading{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:4px 8px}\n#factionstaxx-root .fs-comp-board-heading>h3{margin:0!important}\n#factionstaxx-root .fs-comp-home-rank{margin:0!important;padding:7px 9px!important}\n#factionstaxx-root .fs-comp-home-rank[data-place=\"1\"]{border-left:3px solid #4ade80}\n#factionstaxx-root .fs-comp-home-rank[data-mine=true]{border:1px solid #38bdf8!important;border-left:3px solid #38bdf8!important;background:#153a50!important}\n#factionstaxx-root .fs-comp-home-rank .fs-visual-track{height:6px!important;margin-top:5px}\n#factionstaxx-root .fs-comp-home-rank .sx-row>strong{white-space:normal!important;text-align:right;overflow-wrap:anywhere}\n#factionstaxx-root .fs-activity-source-card{padding:7px 8px;border-bottom:1px solid #34516b}\n#factionstaxx-root .fs-activity-source-card:last-of-type{border-bottom:0}\n#factionstaxx-root .fs-activity-source-card>.fs-readable-metrics{margin:5px 0;gap:4px}\n#factionstaxx-root .fs-activity-source-card .fs-readable-metrics>div{padding:6px}\n#factionstaxx-root .fs-activity-source-card .fs-readable-metrics dd{font-size:15px}\n@media(max-width:350px){#factionstaxx-root .fs-objective-breakdown>div{padding:5px}#factionstaxx-root .fs-objective-breakdown small{font-size:10px}}\n";
compactSkin.textContent+="\n/* 0.5.84 - leadership form groups and historical comparison. */\n#factionstaxx-root .fs-admin-nav{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(min(100%,92px),1fr));gap:5px!important}\n#factionstaxx-root .fs-admin-nav>button{min-height:40px!important;white-space:normal!important;line-height:1.25!important;font-weight:750!important}\n#factionstaxx-root .fs-admin-nav>button[aria-pressed=true]{background:#164360!important;border-color:#38bdf8!important;box-shadow:inset 0 -3px #38bdf8}\n#factionstaxx-root .fs-admin-body{min-width:0}\n#factionstaxx-root .fs-admin-block{min-width:0;background:#10263a;border:1px solid #34516b;border-radius:10px;padding:10px;margin:9px 0}\n#factionstaxx-root .fs-admin-block>h3,#factionstaxx-root .fs-admin-block>h4{margin-top:0!important}\n#factionstaxx-root .fs-admin-fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,130px),1fr));gap:6px 9px;margin:6px 0}\n#factionstaxx-root .fs-admin-fields>.sx-field{min-width:0;margin:0!important;padding:3px 0!important;border:0!important;font-size:13px;font-weight:650}\n#factionstaxx-root .fs-admin-fields>.sx-field :is(input,select){width:100%;font-size:14px;min-height:40px}\n#factionstaxx-root .fs-admin-schedule{margin-top:8px;display:grid;gap:5px}\n#factionstaxx-root .fs-admin-phase-row{display:flex;flex-wrap:wrap;justify-content:space-between;gap:5px 8px;padding:7px;border-radius:6px;background:#0c2033;border:1px solid #30485f;font-variant-numeric:tabular-nums}\n#factionstaxx-root .fs-readable-notes[data-tone=warn]{border-left:3px solid #fbbf24}\n#factionstaxx-root .fs-readable-notes[data-tone=warn] li::marker{color:#fbbf24}\n#factionstaxx-root .fs-readable-notes[data-tone=unknown]{border-left:3px solid #94a3b8}\n#factionstaxx-root .fs-trend-week-row{border:1px solid #34516b;border-radius:8px;background:#10263a;margin:6px 0;padding:8px;min-width:0}\n#factionstaxx-root .fs-trend-week-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:5px 8px;font-variant-numeric:tabular-nums}\n#factionstaxx-root .fs-trend-week-head>strong:first-child{font-size:14px}\n#factionstaxx-root .fs-trend-week-head>strong.sx-accent{font-size:18px}\n#factionstaxx-root .fs-trend-week-bar{display:flex;height:10px;overflow:hidden;border-radius:5px;background:#526176;margin:6px 0}\n#factionstaxx-root .fs-trend-week-bar>span{height:100%;flex-shrink:0}\n#factionstaxx-root .fs-trend-week-row .fs-trend-counts{grid-template-columns:repeat(auto-fit,minmax(min(100%,75px),1fr));gap:5px}\n#factionstaxx-root .fs-trend-week-row .fs-trend-counts>div{padding:5px;background:#0c2033}\n#factionstaxx-root .fs-trend-week-row .fs-trend-counts strong{font-size:16px;font-variant-numeric:tabular-nums}\n@media(pointer:coarse){#factionstaxx-root .fs-admin-nav>button,#factionstaxx-root .fs-admin-fields>.sx-field :is(input,select){min-height:44px!important}}\n";
compactSkin.textContent+="\n/* 0.5.85 - resource coverage and crime readiness. */\n#factionstaxx-root .fs-resource-feed{margin:7px 0!important;padding:9px!important}\n#factionstaxx-root .fs-resource-feed .fs-visual-track{height:9px!important}\n#factionstaxx-root .fs-resource-item{padding:10px!important;gap:8px!important}\n#factionstaxx-root .fs-resource-item .fs-resource-costs{gap:5px}\n#factionstaxx-root .fs-resource-costs>div{background:#0c2033;border-radius:6px;padding:5px 7px;min-width:0}\n#factionstaxx-root .fs-resource-costs>div>strong{display:block;overflow-wrap:anywhere;font-size:17px!important}\n#factionstaxx-root .fs-resource-coverage-track{height:10px!important}\n#factionstaxx-root .fs-resource-spike{border-left:3px solid #fbbf24;padding-left:7px;margin:7px 0}\n#factionstaxx-root .fs-resource-spike .fs-visual-board{padding:6px!important;margin:4px 0!important}\n#factionstaxx-root .fs-oc-nav{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(min(100%,95px),1fr));gap:5px!important}\n#factionstaxx-root .fs-oc-nav>button{min-height:40px!important;white-space:normal!important}\n#factionstaxx-root .fs-oc-body .fs-oc-card{margin:6px 0!important;padding:9px!important}\n#factionstaxx-root .fs-oc-card .fs-oc-title>strong{font-size:16px!important;line-height:1.25;overflow-wrap:anywhere}\n#factionstaxx-root .fs-oc-card .fs-oc-state{font-size:12px!important}\n#factionstaxx-root .fs-oc-card[data-state=ready] .fs-oc-state{border-color:#357b58;background:#153d32}\n#factionstaxx-root .fs-oc-card[data-state=stale] .fs-oc-state{border-color:#64748b;background:#26374a}\n#factionstaxx-root .fs-oc-card .fs-oc-slotbar{height:10px!important}\n#factionstaxx-root .fs-oc-card-metrics>div{padding:6px!important}\n#factionstaxx-root .fs-oc-card-metrics strong{font-size:17px!important;overflow-wrap:anywhere}\n#factionstaxx-root .fs-oc-item-check{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:baseline;margin:5px 0;padding:5px;background:#0c2033;border-radius:5px}\n#factionstaxx-root .fs-oc-item-check>strong{font-size:12px}\n@media(max-width:380px){#factionstaxx-root .fs-oc-card-metrics{grid-template-columns:repeat(2,minmax(0,1fr))!important}}\n@media(pointer:coarse){#factionstaxx-root .fs-oc-nav>button{min-height:44px!important}}\n";
compactSkin.textContent+="\n/* 0.5.86 - native member profile intelligence. */\n#factionstaxx-profile-intel .fs-native-profile-body{min-width:0;color:#e8f3fc;line-height:1.45}\n#factionstaxx-profile-intel .fs-profile-sections{min-width:0}\n#factionstaxx-profile-intel .fs-profile-sections>h3{margin:15px 0 8px!important;padding-bottom:6px;border-bottom:1px solid #41647e;color:#eaf5ff;font-size:18px!important;line-height:1.25}\n#factionstaxx-profile-intel .fs-profile-facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,115px),1fr));gap:5px;margin:7px 0;min-width:0}\n#factionstaxx-profile-intel .fs-profile-facts>div{min-width:0;padding:7px 8px;background:#10263a;border:1px solid #34516b;border-radius:7px}\n#factionstaxx-profile-intel .fs-profile-facts dt{font-size:11px;font-weight:700;color:#bed2e4;line-height:1.3;overflow-wrap:anywhere}\n#factionstaxx-profile-intel .fs-profile-facts dd{margin:4px 0 0;font-weight:750;font-size:15px;line-height:1.25;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}\n#factionstaxx-profile-intel .fs-profile-evidence-notes{padding:7px 9px;margin:8px 0;border-left:3px solid #64849e;background:#0d2135;border-radius:6px}\n#factionstaxx-profile-intel .fs-profile-evidence-notes h4,#factionstaxx-profile-intel .fs-profile-case-note h4{margin:0 0 5px!important;font-size:13px!important;color:#d8ecfc}\n#factionstaxx-profile-intel .fs-profile-evidence-notes ul{margin:0;padding-left:16px;list-style:disc;display:grid;gap:4px;color:#bdd2e4;font-size:12px}\n#factionstaxx-profile-intel .fs-profile-training .fs-visual-line{padding:7px 8px;background:#0d2135;border-radius:6px;margin-top:5px}\n#factionstaxx-profile-intel .fs-profile-phase-notice{padding:8px;border:1px solid #39627c;border-left:3px solid #38bdf8;background:#10263a;border-radius:6px;font-weight:700}\n#factionstaxx-profile-intel .fs-profile-objective-overview,#factionstaxx-profile-intel .fs-profile-objective-visual{padding:9px!important;gap:5px 8px}\n#factionstaxx-profile-intel .fs-profile-objective-visual[data-met=true]{border-color:#32745a}\n#factionstaxx-profile-intel .fs-profile-objective-overview>.fs-visual-track,#factionstaxx-profile-intel .fs-profile-objective-visual>.fs-visual-track{grid-column:1/-1;height:8px}\n#factionstaxx-profile-intel .fs-profile-objective-overview>strong,#factionstaxx-profile-intel .fs-profile-objective-visual>strong{font-size:16px;font-variant-numeric:tabular-nums}\n#factionstaxx-profile-intel .fs-profile-case{padding:9px!important;margin:6px 0!important;min-width:0}\n#factionstaxx-profile-intel .fs-profile-case-head{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:baseline;justify-content:space-between}\n#factionstaxx-profile-intel .fs-profile-case-head>strong{font-size:16px;overflow-wrap:anywhere}\n#factionstaxx-profile-intel .fs-profile-case-state{font-size:12px;font-weight:700;color:#d5e8f9;border:1px solid #41647e;border-radius:5px;padding:3px 6px}\n#factionstaxx-profile-intel .fs-profile-case-note{padding:7px 8px;background:#0d2135;border-radius:6px}\n#factionstaxx-profile-intel .fs-profile-case-note p{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px;line-height:1.5}\n#factionstaxx-profile-intel .fs-profile-history-table th{background:#17364e;color:#d9efff;text-align:right}\n#factionstaxx-profile-intel .fs-profile-history-table td{text-align:right;font-variant-numeric:tabular-nums}\n#factionstaxx-profile-intel .fs-profile-history-table :is(th,td):first-child{text-align:left}\n#factionstaxx-profile-intel .fs-profile-history-table tbody tr:nth-child(even){background:#10263a}\n#factionstaxx-profile-intel .fs-native-period>button[aria-pressed=true]{background:#173e58!important;border-color:#65cafa!important;box-shadow:inset 0 -3px #38bdf8!important}\n#factionstaxx-profile-intel :is(button,summary,select):focus-visible{outline:2px solid #7dd3fc;outline-offset:2px}\n@media(max-width:380px){#factionstaxx-profile-intel .fs-profile-facts{grid-template-columns:repeat(2,minmax(0,1fr))}#factionstaxx-profile-intel .fs-profile-facts dd{font-size:14px}}\n";
compactSkin.textContent+="\n/* 0.5.87 - faction and leadership dashboard hierarchy. */\n#factionstaxx-root .fs-home-dashboard{display:grid;gap:9px;min-width:0}\n#factionstaxx-root .fs-home-dashboard>.sx-card{margin:0!important;min-width:0}\n#factionstaxx-root .fs-home-dashboard .fs-home-heading{font-size:19px!important;margin:4px 0 0!important;padding-bottom:5px;border-bottom:1px solid #41647e}\n#factionstaxx-root .fs-home-dashboard .fs-circle-phase{margin:0!important}\n#factionstaxx-root .fs-home-dashboard .fs-circle-phase .sx-caption{margin:0}\n#factionstaxx-root .fs-home-circle .fs-circle-home-overview{gap:7px;margin:0}\n#factionstaxx-root .fs-home-circle .fs-overview-tile{padding:10px!important;gap:5px}\n#factionstaxx-root .fs-home-circle .fs-coverage-card{margin:0!important}\n#factionstaxx-root .fs-home-circle .fs-coverage-bar{height:12px}\n#factionstaxx-root .fs-home-circle .fs-coverage-grid button{white-space:normal!important;line-height:1.3!important;overflow-wrap:anywhere}\n#factionstaxx-root .fs-home-circle .fs-coverage-grid button>span{font-size:12px;min-width:0}\n#factionstaxx-root .fs-home-dashboard .fs-home-shortcuts{min-width:0;margin:0!important}\n#factionstaxx-root .fs-home-dashboard .fs-quick-review>button{min-height:40px!important;white-space:normal!important;line-height:1.25!important}\n#factionstaxx-root .fs-home-health-score{display:grid;grid-template-columns:minmax(82px,1fr) minmax(0,2fr);gap:8px;align-items:center;margin:8px 0}\n#factionstaxx-root .fs-home-health-score>.fs-war-measure{display:grid;justify-items:center;gap:5px;text-align:center}\n#factionstaxx-root .fs-home-health-score .fs-war-ring{width:min(100%,86px)}\n#factionstaxx-root .fs-home-health-score .fs-war-ring>strong{font-size:15px!important}\n#factionstaxx-root .fs-home-health-score .fs-readable-metrics{margin:0}\n#factionstaxx-root .fs-home-health-score .fs-readable-metrics dd{font-size:14px}\n#factionstaxx-root .fs-home-circle .fs-health-line{padding:7px 8px;margin:5px 0;background:#10263a;border:1px solid #34516b;border-radius:7px}\n#factionstaxx-root .fs-home-circle .fs-health-line .fs-visual-track{grid-column:1/-1;height:9px}\n#factionstaxx-root .fs-home-attention-row{margin:6px 0;padding:8px;border:1px solid #34516b;border-left:3px solid #fbbf24;border-radius:7px;background:#10263a}\n#factionstaxx-root .fs-home-attention-row .fs-readable-list{margin:6px 0!important}\n#factionstaxx-root .fs-home-evidence>summary{font-weight:750;min-height:36px;cursor:pointer}\n#factionstaxx-root .fs-home-evidence .fs-readable-metrics dd{font-size:13px}\n#factionstaxx-root .fs-home-leadership-grid{grid-template-columns:repeat(auto-fit,minmax(min(100%,135px),1fr))!important;gap:6px!important}\n#factionstaxx-root .fs-home-leadership-grid>.fs-visual-link-tile{margin:0!important;min-height:84px!important;white-space:normal!important;padding:8px!important;align-content:start}\n#factionstaxx-root .fs-home-leadership-grid .fs-tile-link{font-size:11px;color:#7dd3fc;font-weight:650}\n#factionstaxx-root .fs-home-leadership-coverage .fs-visual-ring-grid{grid-template-columns:repeat(2,minmax(0,1fr));margin:6px 0}\n#factionstaxx-root .fs-home-weekly>.fs-visual-board{border:0!important;padding:0!important;background:transparent!important;margin:6px 0!important}\n#factionstaxx-root .fs-home-weekly>.fs-visual-board>h3{font-size:13px!important;color:#bdd2e5}\n#factionstaxx-root .fs-home-weekly-coverage{padding:8px;background:#10263a;border:1px solid #34516b;border-radius:7px;margin:7px 0}\n#factionstaxx-root .fs-home-weekly-coverage .fs-visual-track{height:9px}\n#factionstaxx-root .fs-home-dashboard :is(button,summary,select,input):focus-visible{outline:2px solid #7dd3fc;outline-offset:2px}\n@media(max-width:400px){#factionstaxx-root .fs-home-health-score{grid-template-columns:minmax(0,1fr)}#factionstaxx-root .fs-home-health-score .fs-readable-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}#factionstaxx-root .fs-home-leadership-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}}\n@media(pointer:coarse){#factionstaxx-root .fs-home-dashboard .fs-quick-review>button,#factionstaxx-root .fs-home-evidence>summary,#factionstaxx-root .fs-home-circle .fs-coverage-grid button{min-height:44px!important}}\n";
compactSkin.textContent+="\n/* 0.5.88 - preparation decision dashboard. */\n#factionstaxx-root .fs-prep-dashboard{display:grid;gap:8px;min-width:0}\n#factionstaxx-root .fs-prep-dashboard>.sx-card{margin:0!important}\n#factionstaxx-root .fs-prep-dash-hero{display:grid;grid-template-columns:1fr auto;gap:4px 8px;align-items:baseline;background:#102a43!important;border-left:3px solid #38bdf8!important}\n#factionstaxx-root .fs-prep-dash-hero>strong{font-size:22px!important;text-align:right}\n#factionstaxx-root .fs-prep-dash-hero>span{grid-column:1/-1}\n#factionstaxx-root .fs-prep-dash-metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}\n#factionstaxx-root .fs-prep-dash-tile{display:grid!important;text-align:left;align-content:start;gap:5px;min-width:0;white-space:normal!important;padding:8px!important;background:#10263a!important;border:1px solid #34516b!important;min-height:78px!important}\n#factionstaxx-root .fs-prep-dash-tile>strong{font-size:clamp(15px,4vw,22px)!important;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}\n#factionstaxx-root .fs-prep-dash-tile>span{font-size:11px;line-height:1.25}\n#factionstaxx-root .fs-prep-dash-alerts h3,#factionstaxx-root .fs-prep-dash-assign h3,#factionstaxx-root .fs-prep-dash-links h3{font-size:18px!important;margin:0 0 8px!important}\n#factionstaxx-root .fs-prep-dash-alert{display:grid!important;grid-template-columns:minmax(0,1fr) auto 8px;align-items:center;gap:7px;width:100%!important;text-align:left;white-space:normal!important;min-height:40px!important;margin:4px 0;background:#14283e!important;border:1px solid #34516b!important;border-left:3px solid #fbbf24!important;padding:7px!important}\n#factionstaxx-root .fs-prep-dash-alert[data-tone=danger]{border-left-color:#f87171!important}\n#factionstaxx-root .fs-prep-dash-alert[data-tone=unknown]{border-left-color:#94a3b8!important}\n#factionstaxx-root .fs-prep-dash-alert>strong{color:#fbbf24;font-size:17px;font-variant-numeric:tabular-nums}\n#factionstaxx-root .fs-prep-dash-alert[data-tone=danger]>strong{color:#f87171}\n#factionstaxx-root .fs-prep-dash-alert[data-tone=unknown]>strong{color:#b9cde0;font-size:12px}\n#factionstaxx-root .fs-prep-dash-posture{display:grid!important;width:100%!important;text-align:left;gap:4px;padding:8px!important;margin-top:6px;white-space:normal!important}\n#factionstaxx-root .fs-prep-dash-assign input,#factionstaxx-root .fs-prep-dash-assign select{width:100%;min-width:0;min-height:40px!important}\n#factionstaxx-root .fs-prep-dash-fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,160px),1fr));gap:6px;margin:8px 0}\n#factionstaxx-root .fs-prep-dash-fields>label{display:grid;gap:4px;font-weight:650;min-width:0}\n#factionstaxx-root .fs-prep-dash-assignment-info .fs-readable-metrics dd{font-size:14px}\n#factionstaxx-root .fs-prep-dash-assign .sx-primary{width:100%!important;margin-top:8px;min-height:42px!important}\n#factionstaxx-root .fs-prep-dash-shortcuts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}\n#factionstaxx-root .fs-prep-dash-shortcuts button{white-space:normal!important;min-height:38px!important;font-size:12px!important}\n@media(pointer:coarse){#factionstaxx-root .fs-prep-dashboard :is(button,select,input){min-height:44px!important}}\n";
compactSkin.textContent+="\n/* Faction target assignment board */\n#factionstaxx-root .fs-faction-target-board input,#factionstaxx-root .fs-faction-target-board select{width:100%;min-width:0;min-height:40px!important}\n#factionstaxx-root .fs-faction-target-row{padding:8px 9px;background:#10263a;border:1px solid #34516b;border-radius:7px;margin:6px 0;min-width:0}\n#factionstaxx-root .fs-faction-target-row p{margin:4px 0!important}\n#factionstaxx-root .fs-faction-target-picks{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0}\n#factionstaxx-root .fs-faction-target-picks button{white-space:normal!important;font-size:12px!important;min-height:34px!important;text-align:left}\n#factionstaxx-root .fs-faction-target-backups{margin:8px 0!important}\n#factionstaxx-root .fs-faction-target-board h3{margin:0 0 8px!important;font-size:18px!important}\n@media(pointer:coarse){#factionstaxx-root .fs-faction-target-board :is(button,select,input,summary){min-height:44px!important}}\n";
compactSkin.textContent+="\n/* Reviewable suggested faction battle plan */\n#factionstaxx-root .fs-target-generator{min-width:0}\n#factionstaxx-root .fs-target-generator>.sx-primary{width:100%!important;margin:6px 0!important}\n#factionstaxx-root .fs-target-draft-list{display:grid;gap:5px;margin:8px 0;max-height:60vh;overflow:auto}\n#factionstaxx-root .fs-target-draft-row{display:grid;gap:5px;margin:0!important}\n#factionstaxx-root .fs-target-draft-row label{display:flex;gap:7px;align-items:center;min-width:0}\n#factionstaxx-root .fs-target-draft-row input[type=checkbox]{width:auto!important;min-height:0!important;flex-shrink:0}\n#factionstaxx-root .fs-target-draft-backups details{font-size:12px}\n#factionstaxx-root .fs-target-draft-backups summary{white-space:normal;overflow-wrap:anywhere;cursor:pointer;padding:6px 0}\n#factionstaxx-root .fs-target-draft-backups select{margin:4px 0}\n";
compactSkin.textContent+="\n/* Enemy-first battle assignment matrix */\n#factionstaxx-root .fs-target-matrix-filters{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,145px),1fr));gap:5px;margin:6px 0}\n#factionstaxx-root .fs-target-matrix-filters>input{grid-column:1/-1}\n#factionstaxx-root .fs-target-matrix-chips{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0}\n#factionstaxx-root .fs-target-matrix-chips>button{font-size:11px!important;white-space:normal!important;padding:5px 8px!important}\n#factionstaxx-root .fs-target-matrix-chips>button[aria-pressed=true]{background:#164360!important;border-color:#38bdf8!important;color:#e8f5ff!important}\n#factionstaxx-root .fs-target-matrix-rows{display:grid;gap:5px;margin:6px 0}\n#factionstaxx-root .fs-target-matrix-row{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr) minmax(0,1.2fr) minmax(0,.7fr) auto;align-items:start;gap:6px;padding:8px;background:#10263a;border:1px solid #34516b;border-left:3px solid #38bdf8;border-radius:7px}\n#factionstaxx-root .fs-target-matrix-row[data-state=unassigned]{border-left-color:#fbbf24}\n#factionstaxx-root .fs-target-matrix-row[data-state=suspended]{border-left-color:#f87171}\n#factionstaxx-root .fs-target-matrix-row[data-state=reserved]{border-left-color:#a78bfa}\n#factionstaxx-root .fs-target-matrix-row>div{display:grid;gap:3px;min-width:0;overflow-wrap:anywhere}\n#factionstaxx-root .fs-target-matrix-row strong,#factionstaxx-root .fs-target-matrix-enemy>a{font-size:13px;font-weight:750}\n#factionstaxx-root .fs-target-matrix-row small{font-size:11px;line-height:1.25}\n#factionstaxx-root .fs-target-matrix-backup details>small{display:block;margin:3px 0}\n#factionstaxx-root .fs-target-matrix-action{font-size:11px!important;white-space:normal!important;min-height:34px!important}\n#factionstaxx-root .fs-target-workload-row{display:grid!important;grid-template-columns:minmax(0,1fr) auto;gap:4px;text-align:left;width:100%!important;margin:4px 0;padding:7px!important;white-space:normal!important}\n#factionstaxx-root .fs-target-workload-row>.fs-visual-track{grid-column:1/-1}\n#factionstaxx-root .fs-target-manual>summary{font-weight:750;cursor:pointer;padding:5px 0}\n@media(max-width:600px){#factionstaxx-root .fs-target-matrix-row{grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}#factionstaxx-root .fs-target-matrix-action{grid-column:1/-1;width:100%!important}#factionstaxx-root .fs-target-matrix-state{text-align:right}}\n@media(pointer:coarse){#factionstaxx-root .fs-target-matrix-row button,#factionstaxx-root .fs-target-workload-row{min-height:44px!important}}\n";
console.info('[FactionStaxx 0.5.105] Launcher mounted; restoring connection.');
void resumeOrRecognize();
setInterval(()=>{if(!document.hidden&&!barHost.hidden&&(barResuming||statusBarAllowed())&&(!barHost.isConnected||!barHost.parentElement?.getClientRects().length))mountStatusBar();if(resourceView?.live())resourceView.tick();else resourceView=null;if(memberCoachView&&!memberCoachView.tick())memberCoachView=null;if(memberLogView?.live())memberLogView.tick();else memberLogView=null;paintStatusBar();tickWarWorkspace();syncChristmasManualOverlay();void pollStatusBar();void pollWarAdvice()},1000);
window.addEventListener('focus',()=>{if(memberLogView?.live())memberLogView.refresh()});
document.addEventListener('fs:member-evidence',()=>memberCoachView?.draw());
setInterval(()=>{if(ocReadinessView&&!ocReadinessView.tick())ocReadinessView=null;updatePhaseCountdown();publishFactionActions();tickSeasonalWorkspace();if(session&&session.expires<=Date.now()){invalidateConnection();drawIdentity()}if(!document.hidden&&Date.now()-identityCheckedAt>=300000)void recognize();if(profileOpen&&profileLast&&Date.now()-profileLast>=60000)clearProfile();syncProfile()},30000);
window.addEventListener('blur',closeChristmasManualOverlay);document.addEventListener('visibilitychange',()=>{if(document.hidden){closeChristmasManualOverlay();clearPageCache();clearProfile();clearFeatureAccess();return}if(session&&session.expires<=Date.now()){invalidateConnection();drawIdentity()}if(!panel.hidden&&verified)renderFeatureAccess();paintStatusBar();void pollStatusBar();if(Date.now()-identityCheckedAt>=300000)void recognize();syncProfile()});
let barMountQueued=false;
const barObserver=new MutationObserver(()=>{if(barHost.hidden||barHost.isConnected||barMountQueued||(!barResuming&&!statusBarAllowed()))return;barMountQueued=true;requestAnimationFrame(()=>{barMountQueued=false;if(!barHost.hidden&&(barResuming||statusBarAllowed()))mountStatusBar()})});
barObserver.observe(document.body,{childList:true,subtree:true});
window.addEventListener('popstate',syncProfile);window.addEventListener('hashchange',syncProfile);
let lastProfileLocation=location.href;setInterval(()=>{if(location.href!==lastProfileLocation){lastProfileLocation=location.href;clearProfile();syncProfile();if(memberLogView?.live())memberLogView.refresh()}else if(!document.hidden&&profileHost&&!profileHost.isConnected)syncProfile()},1000);
}
if(document.body&&document.head)boot();else document.addEventListener('DOMContentLoaded',boot,{once:true});
})();
