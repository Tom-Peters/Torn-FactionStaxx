const root=make('div',null,document.body,'staxx-v2');root.id='factionstaxx-root';
const toggle=button('FS',root,()=>open(panel.hidden),'sx-primary sx-launch');toggle.title='FactionStaxx '+fsVersion;toggle.style.cssText='visibility:visible!important;opacity:1!important;min-width:44px;min-height:40px;pointer-events:auto!important';toggle.setAttribute('aria-label','Open FactionStaxx');toggle.setAttribute('aria-expanded','false');
const panel=make('section',null,root,'sx-panel');panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','FactionStaxx');
const barHost=fsLocalTopBarHost??make('div',null,null,'staxx-v2');barHost.id='factionstaxx-status-host';barHost.hidden=!fsLocalTopBarView;
const bar=make('div',null,barHost,'sx-bar');
const barOpen=button('FS',bar,()=>open(panel.hidden),'sx-primary');
barOpen.setAttribute('aria-label','Open FactionStaxx');
const fsNotificationBell=button('\ud83d\udd14',bar,()=>void fsOpenNotifications());fsNotificationBell.hidden=true;fsNotificationBell.setAttribute('aria-label','Open Notification Centre');fsNotificationBell.style.cssText='flex:0 0 auto;white-space:nowrap;min-width:36px';
const barText=make('span','',bar,'fs-top-phase');
const barMain=make('div',null,bar,'fs-top-main');barMain.append(barText);
const barPlan=make('span','',barMain,'fs-top-plan');
const fsWarCompetitionPosition=button('',barMain,()=>openCompetitionLeaderboardFromBar(),'fs-war-comp-rank');fsWarCompetitionPosition.hidden=true;barMain.insertBefore(fsWarCompetitionPosition,barPlan);
// Same account-local preference as Appearance settings. No extra network read.
const fsHeaderStyleSelect=make('select',null,bar,'fs-header-style-select');
fsHeaderStyleSelect.setAttribute('aria-label','Header style');fsHeaderStyleSelect.title='Header style';
for(const [value,label] of [['full','Full'],['compact','Compact'],['static','Static'],['minimal','Minimal']]){const option=make('option',label,fsHeaderStyleSelect);option.value=value;}
fsHeaderStyleSelect.value='compact';fsHeaderStyleSelect.disabled=true;
// Static is the existing unpinned compact layout, including for saved preferences.
function fsHeaderStyleChoice(prefs){
 return prefs.mode==='compact'&&!prefs.sticky?'static':prefs.mode;
}
// Combat has a page-local display choice. Never write this override to Appearance.
let fsAttackHeaderOverride=null;
function fsAttackHeaderRoute(){
 if(typeof location==='undefined'||!['/loader.php','/page.php'].includes(location.pathname))return '';
 const params=new URLSearchParams(location.search);
 return params.get('sid')==='attack'&&params.getAll('sid').length===1?location.pathname+location.search:'';
}
function fsPageHeaderPrefs(prefs,id){
 const route=fsAttackHeaderRoute();
 if(fsAttackHeaderOverride?.route!==route||fsAttackHeaderOverride?.id!==id)fsAttackHeaderOverride=null;
 if(!route)return prefs;
 return {...prefs,...(fsAttackHeaderOverride?.style||{mode:'minimal'})};
}
fsHeaderStyleSelect.onchange=()=>{
 const prior=fsHeaderDisplayPrefs(),choice=fsHeaderStyleSelect.value;
 if(barResuming||!statusBarAllowed()){fsHeaderStyleSelect.value=fsHeaderStyleChoice(prior);return;}
 const next={...prior,mode:choice};
 if(choice==='static'||choice==='compact'){
  next.mode='compact';
  next.sticky=choice==='compact';
 }
 const route=fsAttackHeaderRoute();
 if(route)fsAttackHeaderOverride={id:identity.id,route,style:{mode:next.mode,sticky:next.sticky}};
 else if(!fsSaveHeaderDisplayPrefs(next)){fsHeaderStyleSelect.value=fsHeaderStyleChoice(prior);return;}
 barHost.style.removeProperty('min-height');
 paintStatusBar();
 fsRefreshHeaderDisplaySettings();
};
const barData=make('div',null,barHost,'fs-top-data');
const barValues={};
for(const [key,label] of [['drug','Drug cooldown'],['objectives','Objectives'],['reset','Daily reset']]){
 const cell=make('button',null,barData,'fs-top-cell');cell.type='button';cell.dataset.metric=key;if(key==='reset')cell.hidden=true;cell.setAttribute('aria-label',({drug:'Drug cooldown',objectives:'Daily objectives',reset:'Daily reset'})[key]);
 make('span',label,cell,'fs-top-label');barValues[key]=make('strong','\u2014',cell,'fs-top-value');
 cell.onclick=()=>{if(key==='drug'){if(statusBarAllowed()&&!barResuming&&verified.permissions.includes('personal'))location.href=fsFactionPath+'#/tab=armoury&start=0&sub=drugs';return;}if(key==='objectives'&&fsChristmasDisplayMode()==='event'){fsOpenChristmasStatus('overview');return;}open(true);if(!fsUiValid())return;if(warWorkspaceActive()&&fsUiAllowed('@war')){void fsUiGo({key:'@war',tab:'mine:mine'});return;}if(key==='drug'&&fsUiAllowed('circle_resources')){void fsUiGo({key:'circle_resources'});return;}if(fsUiAllowed('objectives'))void fsUiGo({key:'objectives',prepare:()=>{objectivePeriod='today';}});else if(fsUiAllowed('personal'))void fsUiGo({key:'personal'});};
}
const fsPersonalEnergyCell=make('span',null,barData,'fs-top-cell fs-command-energy');fsPersonalEnergyCell.hidden=true;
make('span','E',fsPersonalEnergyCell,'fs-top-label');
const fsPersonalEnergyValue=make('strong','\u2014',fsPersonalEnergyCell,'fs-top-value');
const fsEnergyAttacks=make('span',null,fsPersonalEnergyCell,'fs-energy-attacks');fsEnergyAttacks.hidden=true;
fsPersonalEnergyCell.setAttribute('aria-label','Personal energy unavailable');
const barTrainCell=make('button',null,barData,'fs-top-cell');barTrainCell.type='button';barTrainCell.hidden=true;
make('span','Trains',barTrainCell,'fs-top-label');barValues.trains=make('strong','\u2014',barTrainCell,'fs-top-value');
barTrainCell.onclick=()=>{location.href='https://www.torn.com/gym.php';};
const barCompCell=make('button',null,barData,'fs-top-cell');
barCompCell.type='button';barCompCell.hidden=true;barCompCell.setAttribute('aria-label','Your competition position');
make('span','Competition',barCompCell,'fs-top-label');barValues.competition=make('strong','--',barCompCell,'fs-top-value');
barCompCell.onclick=()=>openCompetitionLeaderboardFromBar();
const barHint=make('div','',barHost,'fs-top-hint');
let fsWarPrepBarState=null;
const barRetryNotice=make('span','',bar,'fs-api-retry-mark');barRetryNotice.hidden=true;barRetryNotice.setAttribute('role','status');
const fsNavMark=make('small','Cached',bar,'fs-api-retry-mark');fsNavMark.hidden=true;fsNavMark.title='Recent readings from this session; awaiting a fresh response.';
 const fsLiveWarStrip=make('div',null,barHost,'fs-live-war-strip');fsLiveWarStrip.hidden=true;
const fsLiveScore=make('div',null,fsLiveWarStrip,'fs-war-score');
 make('small','Score',fsLiveScore,'fs-war-metric-label');
 const fsScoreNumbers=make('div',null,fsLiveScore,'fs-war-numbers');
 const fsScoreUs=make('strong','?',fsScoreNumbers,'fs-war-us'),fsScoreLead=make('strong','?',fsScoreNumbers,'fs-war-lead'),fsScoreThem=make('strong','?',fsScoreNumbers,'fs-war-them');
 const fsScoreMeter=make('div',null,fsLiveScore,'fs-live-energy-meter');fsScoreMeter.hidden=true;fsScoreMeter.setAttribute('aria-hidden','true');
 const fsScoreUsFill=make('span',null,fsScoreMeter,'fs-live-energy-us'),fsScoreThemFill=make('span',null,fsScoreMeter,'fs-live-energy-them');
const fsChainCell=make('button',null,barData,'fs-top-cell fs-war-only-cell');fsChainCell.type='button';fsChainCell.setAttribute('aria-label','Open faction war chain');fsChainCell.onclick=()=>{if(statusBarAllowed()&&warMode(verified?.war)==='war')location.href=fsFactionPath+'#/war';};fsChainCell.hidden=true;make('span','Chain',fsChainCell,'fs-top-label');
 const fsLiveChain=make('strong','Unknown',fsChainCell,'fs-top-value');
const fsFinishCell=make('button',null,barData,'fs-top-cell fs-war-only-cell');fsFinishCell.type='button';fsFinishCell.setAttribute('aria-label','Open current war workspace');fsFinishCell.onclick=()=>{if(!statusBarAllowed())return;open(true);if(fsUiAllowed('@war'))void fsUiGo({key:'@war'});};fsFinishCell.hidden=true;make('span','End',fsFinishCell,'fs-top-label');
 const fsLiveFinish=make('strong','Unknown',fsFinishCell,'fs-top-value');
const fsLiveMomentum=make('small','Measuring pace',fsLiveWarStrip);fsLiveMomentum.classList.add('fs-live-momentum');
const fsLiveEnergy=make('div',null,fsLiveWarStrip,'fs-live-energy');fsLiveEnergy.style.gridColumn='1/-1';
 make('small','War E',fsLiveEnergy,'fs-war-metric-label');
 const fsEnergyNumbers=make('div',null,fsLiveEnergy,'fs-war-numbers');
 const fsLiveEnergyText=make('span','Us ?',fsEnergyNumbers,'fs-war-us');
 const fsEnergyThemText=make('span','Them ?',fsEnergyNumbers,'fs-war-them');
 const fsLiveEnergyMeter=make('span',null,fsLiveEnergy,'fs-live-energy-meter');fsLiveEnergyMeter.hidden=true;fsLiveEnergyMeter.setAttribute('aria-hidden','true');
 const fsLiveEnergyUs=make('span',null,fsLiveEnergyMeter,'fs-live-energy-us'),fsLiveEnergyThem=make('span',null,fsLiveEnergyMeter,'fs-live-energy-them');
const fsLiveRadar=make('small','',fsLiveWarStrip,'fs-live-radar');
