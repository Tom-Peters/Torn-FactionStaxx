'use strict';
// Run: node development/v070-smoke-tests.cjs
const fs=require('node:fs');
const path=require('node:path');
const s=fs.readFileSync(path.join(__dirname,'FactionStaxx-0.7.0-candidate.js'),'utf8');
new Function(s);
const explainStart=s.indexOf('function fsUiExplain('),explainEnd=s.indexOf('function fsReadableNotes(',explainStart);
const makeNote=(tag,text,parent,cls)=>{const n={tag,text,cls,children:[]};parent?.children.push(n);return n;};const explain=new Function('make',s.slice(explainStart,explainEnd)+';return fsUiExplain;')(makeNote);const noteRoot={children:[]};const explained=explain(noteRoot,'Method','Important limitation',['Rule 1','Rule 2']);if(explained.note.text!=='Important limitation'||explained.detail.tag!=='details'||explained.detail.children[1].children.length!==2)throw Error('Explanation structure');console.log('PASS visible evidence summary and expandable methodology');
const typography=JSON.parse(s.match(/fsUiTypography\.textContent=("(?:[^"\\]|\\.)*");/)[1]);
if(!typography.includes('font-size:20px!important')||!typography.includes('font-size:12px!important')||!typography.includes('font-variant-numeric:tabular-nums')||!typography.includes('.fs-metric-note:empty'))throw Error('Typography hierarchy missing');
if(typography.split('\n').filter(l=>l.trim().startsWith('#')).some(l=>!l.trim().startsWith('#factionstaxx-root[data-open=true] .sx-panel')))throw Error('Typography leaked outside application');
console.log('PASS scoped application typography and metric hierarchy');

const reportStyleMatch=s.match(/\/\/ Beta 28: shared visual hierarchy[^\n]*\nfsUiTypography\.textContent\+=("(?:[^"\\]|\\.)*");/);
if(!reportStyleMatch)throw Error('Shared report styles missing');
const reportStyle=JSON.parse(reportStyleMatch[1]);
for(const selector of ['.fs-readable-metrics dt','.fs-readable-metrics dd','.fs-readable-notes[data-tone=warn]','.fs-readable-notes[data-tone=unknown]','.fs-readable-focus[data-priority=true]','[aria-current=page]','[aria-pressed=true]'])if(!reportStyle.includes(selector))throw Error('Missing report style '+selector);
if(!reportStyle.includes('@media(max-width:360px)')||!reportStyle.includes('grid-template-columns:1fr'))throw Error('Narrow-screen report layout missing');
if(reportStyle.split('\n').filter(l=>l.startsWith('#')).some(l=>!l.startsWith('#factionstaxx-root[data-open=true] .sx-panel ')))throw Error('Report style escaped FactionStaxx scope');
console.log('PASS scoped report styles, semantic warning tones and responsive metrics');

const stripSource=s.slice(s.indexOf('function fsUiDrawRelatedStrip('),s.indexOf('function fsUiShowRelated('));
const stripMake=(tag,text,parent,cls)=>{const n={tag,text,cls,children:[],attrs:{},setAttribute(k,v){this.attrs[k]=v;}};parent.children.push(n);return n;};
const stripButton=(text,parent,action,cls)=>{const b=stripMake('button',text,parent,cls);b.action=action;return b;};
let stripAllowed=true,stripGo=null;
const strip=new Function('make','button','fsUiRelatedRoutes','fsUiRelatedLabel',stripSource+';return fsUiDrawRelatedStrip;')(stripMake,stripButton,r=>r?[{key:'reports',id:r.id},{key:'case_management',id:r.id}]:[],r=>r.key);
const stripHost={children:[],replaceChildren(){this.children=[];}};
strip(stripHost,{key:'circle_member',id:654},r=>stripGo=r,r=>stripAllowed&&r.key==='reports');
if(stripHost.hidden||stripHost.children.length!==2||stripHost.children[1].attrs['aria-label']!=='Open reports')throw Error('Related tools permission filtering failed');
stripHost.children[1].action();if(stripGo?.id!==654)throw Error('Related tool lost member context');
stripAllowed=false;stripGo=null;stripHost.children[1].action();if(stripGo)throw Error('Related tool allowed revoked permission');
strip(stripHost,null,()=>{},()=>true);if(!stripHost.hidden||stripHost.children.length)throw Error('Related tools not cleared');
const clutterStyle=JSON.parse(s.match(/\/\/ Beta 29: quiet nested metrics[^\n]*\nfsUiTypography\.textContent\+=("(?:[^"\\]|\\.)*");/)[1]);
if(!clutterStyle.includes('.fs-metric-card:not(button)')||!clutterStyle.includes('.fs-ui-related-strip[hidden]')||!clutterStyle.includes('.fs-ui-overlay) .fs-ui-related-strip'))throw Error('Clutter guard styles missing');
console.log('PASS contextual related tools, permission recheck, empty state and quiet nested metrics');
const extract=(a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);if(i<0||j<0)throw Error('Missing '+a);return s.slice(i,j)};
const sections=["\nconst panel={hidden:false,scrollTop:0},document={hidden:false},identity={id:123,member:true},identityBox={hidden:true};\nlet verified={id:123,groups:[],permissions:['personal','leaderboard','objectives']},session={token:'test-only',expires:Date.now()+100000},connectionEpoch=1,warActive=false,featureCacheRevision=0;\nconst allowedFeature=k=>verified.permissions.includes(k),warWorkspaceActive=()=>warActive,canViewWarReadiness=()=>verified.groups.includes('leadership'),accessSignature=x=>JSON.stringify([x?.id,x?.groups,x?.permissions]);\nconst validId=x=>Number.isInteger(x)&&x>0,showAccountSettings=v=>identityBox.hidden=!v,fmt=String;\nlet circleMemberDays=7,circleMemberFrom='stats_all',intelPlayer='',warWorkspaceSelection=null,rosterDays=7,rosterActivityView=false,historyDays=1,historyYesterday=false,objectivePeriod='today',rankPeriod='today',circleSummaryPeriod=7,ocDays=7,resourcePeriod=1,circleReviewMode='all',circleReviewQuery='',circleReviewSort='attention',circleReviewLayout='cards',circleReviewReverse=false,caseFilter='all',caseQuery='',ocView='readiness';\nconst circleRosterQueries={details:'',activity:''};\nconst warMode=(w)=>w?.mode||(warActive?'war':'normal'),phaseName=p=>p||'Unknown',phaseCountdown=()=>'',warTime=()=> '1h';\nconst prefs=new Map(),fsViewState=(k,f)=>{if(!prefs.has(k))prefs.set(k,f());return prefs.get(k)},fsSeasonalContext=()=>({event:{year:2026}});\nconst nativeURL='https://www.torn.com/factions.php?step=your#tab=info',location={href:nativeURL},history={state:{native:1},pushes:0,backs:0,pushState(state,title,url){this.state=state;location.href=url;this.pushes++},back(){this.backs++;this.state={native:1};location.href=nativeURL}};\nconst localStorage={length:3,key:i=>['factionstaxx-christmas-sessions-v1:123:2025:sessions','factionstaxx-christmas-sessions-v1:456:2024:sessions','factionstaxx-christmas-sessions-v1:123:2027:daily'][i]};\nfunction open(v){panel.hidden=!v;if(!v)fsUiExitHistory();}\n",extract("function ocSnapshotFresh(","function ocPlanFresh("),extract("// FactionStaxx 0.7.0 candidate UI shell.","function canViewWarReadiness(member){"),extract("function fsUiTimelineRows(","function fsUiRenderTimeline("),"\nconst results=[];function check(name,v){if(!v)throw Error('failed '+name);results.push(name)}\nfsUiSyncOwner();\ncheck('member cannot see leadership intel',!fsUiAllowed('circle_member')&&!fsUiAllowed('war_history')&&!fsUiAllowed('reports'));\ncheck('member sees permitted personal routes',fsUiAllowed('personal')&&fsUiOptions().some(g=>g[1].includes('personal')));\ncheck('archive is account scoped',fsUiEventYears(Date.UTC(2026,11,7)).join(',')==='2025');\nwarActive=true;check('seasonal archive hidden during war',!fsUiAllowed('@event_archive'));warActive=false;\nfsUiIndexRows('circle_member',[{id:4,name:'Restricted'}]);check('restricted index rejected',fsUiIndex.size===0);\nverified={id:123,groups:['leadership'],permissions:['personal','leaderboard','objectives','circle_member','reports','war_history','stats_all','war','competitions','targets','circle_development','circle_oc','case_management']};fsUiSyncOwner();\ncheck('leadership routes available',fsUiAllowed('circle_member')&&fsUiAllowed('war_history'));\nfsUiIndexRows('circle_member',[{id:5,name:'Member A'}]);check('authorised index stored',fsUiIndex.has('circle_member:5'));\nfsUiIndexRows('circle_member',[{id:6,name:'Member B'}]);check('stale index replaced',!fsUiIndex.has('circle_member:5')&&fsUiIndex.has('circle_member:6'));\nfsUiIndexRows('circle_member',[]);check('empty successful search scan is cached',fsUiIndexFresh('circle_member')&&fsUiIndex.size===0);featureCacheRevision++;check('cache invalidation requires a new search scan',!fsUiIndexFresh('circle_member'));fsUiIndexRows('circle_member',[{id:6,name:'Member B'}]);\nfsUiRecord({key:'stats_all'},false);panel.scrollTop=234;rosterDays=14;fsUiRecord({key:'circle_member',id:6},false);\ncheck('history retains scroll and period',fsUiStack.length===1&&fsUiStack[0].scroll===234&&fsUiStack[0].rosterDays===14);\nlet restored=null;fsUiGo=async (route,restore)=>{restored={route,restore};fsUiRoute=route;};\nfsUiEnterHistory();check('opaque history preserves native state',history.state.native===1&&typeof history.state.__factionStaxxUI==='string'&&Object.keys(history.state).length===2);\nfsUiOverlay={remove(){}};check('back dismisses overlay first',fsUiBack()&&fsUiStack.length===1&&!fsUiOverlay);\ncheck('history marker preserves original query and hash',location.href===nativeURL.replace('#','&__factionstaxx_ui='+encodeURIComponent(fsUiMarker)+'#'));\nlet stopped=0;history.state=null;history.back();fsUiPop({stopImmediatePropagation(){stopped++}});check('phone pop restores internal route',restored?.route?.key==='stats_all'&&restored.restore===true&&history.state.__factionStaxxUI===fsUiMarker&&stopped===1);\ncheck('history marker rearmed after internal Back',location.href===fsUiHistoryURL(nativeURL,fsUiMarker)&&history.pushes===2);\nfsUiStack=[];history.back();fsUiPop({stopImmediatePropagation(){stopped++}});check('root Back closes panel without extra native traversal',panel.hidden&&location.href===nativeURL&&history.backs===2&&fsUiMarker===null&&stopped===2);panel.hidden=false;\nfsUiStack=[];fsUiRoute={key:'@war',tab:'mine:mine'};warActive=true;warWorkspaceSelection={key:'123:1:war',section:'mine',views:{mine:'mine'}};\nfsUiRecord({key:'@war',tab:'enemy:matchups',id:77},false);check('nested war history captures previous view',fsUiStack[0].tab==='mine:mine'&&fsUiStack[0].war.section==='mine');\ncheck('nested war back restores previous view',fsUiBack()&&restored.route.tab==='mine:mine');\nfsUiStack=[];fsUiRoute={key:'competitions',tab:'history'};Object.assign(fsViewState('competition-tab',()=>({})),{tab:'history',archiveId:'old-comp',historyQuery:'Christmas'});\nfsUiRecord({key:'personal'},false);check('competition archive filters retained',fsUiStack[0].id==='old-comp'&&fsUiStack[0].historyQuery==='Christmas');\nfsUiActionRemember('competitions',{competitions:[{awaitingResults:true}],manage:true,outstandingPrizes:[],outstandingItems:[]});\ncheck('verified action value cached',fsUiActionValue('competitions','comp-pending').n===1);\ncheck('expired action value unknown',fsUiActionValue('competitions','comp-pending',Date.now()+61000)===null);\nverified.permissions=['personal'];fsUiSyncOwner();check('revocation clears history index and action cache',fsUiIndex.size===0&&fsUiStack.length===0&&fsUiRecent.length===0&&fsUiActionCache.size===0&&!fsUiAllowed('circle_member'));\nsession.expires=Date.now()-1;check('expired session blocks routes',!fsUiAllowed('@home')&&!fsUiAllowed('personal'));\nconst now=Date.UTC(2026,11,7),m=fsUiActionModel;\ncheck('unknown review not zero',m('circle_development',{},now)['member-review'].n===null);\ncheck('review flags counted',m('circle_development',{members:[{attention:[{}],gaps:[]},{attention:[],gaps:[{}]}]},now)['member-review'].n===1);\ncheck('evidence gaps counted',m('circle_development',{members:[{attention:[],gaps:[{}]}]},now)['member-gaps'].n===1);\ncheck('pending competition count',m('competitions',{competitions:[{awaitingResults:true},{awaitingResults:false}]},now)['comp-pending'].n===1);\ncheck('no payout count for ordinary member',!m('competitions',{outstandingPrizes:[{}],outstandingItems:[]},now,false)['comp-prizes']);\ncheck('verified payout count',m('competitions',{outstandingPrizes:[{}],outstandingItems:[{}]},now,true)['comp-prizes'].n===2);\ncheck('unknown obligations not zero',m('competitions',{outstandingPrizes:[]},now,true)['comp-prizes'].n===null);\ncheck('stale OC not zero',m('circle_oc',{fresh:false,crimes:[]},now)['oc-open'].n===null);\ncheck('partial OC not zero',m('circle_oc',{fresh:true,activeAt:now/1000,partial:true,crimes:[]},now)['oc-open'].n===null);\ncheck('fresh OC counts',m('circle_oc',{fresh:true,activeAt:now/1000,crimes:[{slots:[{occupied:false}],status:'recruiting'}]},now)['oc-open'].n===1);\ncheck('due cases exclude resolved',m('case_management',{members:[{case:{due:now,state:'open'}},{case:{due:now,state:'resolved'}}]},now)['cases-due'].n===1);\nconst sample={activity:[{day:now/1000,recorded:true,gym:100,hits:2},{day:now/1000-86400,recorded:false,gym:50}],contribution:{oc:{roles:[{at:now/1000-100,name:'Example',role:'Role',success:true}]}},scouterHistory:[{at:now-500,value:1000,source:'FFS'}]};\ncheck('timeline combines dated authorised evidence',fsUiTimelineRows(sample,{activity:true,stats:true},['reports'],7,now).length===3);\ncheck('timeline blocks ungranted evidence',fsUiTimelineRows(sample,{activity:false,stats:false},[],7,now).length===0);\ncheck('timeline enforces report permission',fsUiTimelineRows(sample,{activity:true,stats:false},[],7,now).length===1);\ncheck('Discord unlinked is one actionable item',m('discord-personal',{enabled:true,linked:false},now).discord.n===1);\ncheck('Discord linked is zero actionable items',m('discord-personal',{enabled:true,linked:true},now).discord.n===0);\ncheck('Discord disabled is unknown not zero',m('discord-personal',{enabled:false,linked:false},now).discord.n===null);\ncheck('missing Discord evidence is unknown',m('discord-personal',{},now).discord.n===null);\nverified={id:123,groups:['leadership'],permissions:['circle_member','reports','stats_all','circle_development']};session.expires=Date.now()+100000;fsUiSyncOwner();\ncheck('member related route carries player to combat',fsUiRelatedRoutes({key:'circle_member',id:6}).some(r=>r.key==='reports'&&r.id===6));\ncheck('ungranted related cases hidden',!fsUiRelatedRoutes({key:'circle_member',id:6}).some(r=>r.key==='case_management'));\nverified.permissions=['personal'];fsUiSyncOwner();\ncheck('ordinary member related routes do not expose leadership',!fsUiRelatedRoutes({key:'personal'}).some(r=>r.key==='circle_development'||r.key==='circle_summary'));\ncheck('own Discord source is allowed without leadership',fsUiActionSourceAllowed('discord-personal'));\nsession.expires=Date.now()-1;check('expired session cannot read Discord status',!fsUiActionSourceAllowed('discord-personal'));\nverified={id:123,groups:['leadership'],permissions:['circle_member','circle_oc','reports']};session.expires=Date.now()+100000;fsUiSyncOwner();\nfsUiRoute={key:'circle_oc',id:null,tab:'history'};ocView='history';Object.assign(fsUiOcPreferences(),{query:'crime',participation:'out',historySort:'rate',historyReverse:true});\nconst savedOc=fsUiSnapshot();check('OC history captures query, participation and sorting',savedOc.ocFilters.query==='crime'&&savedOc.ocFilters.participation==='out'&&savedOc.ocFilters.historySort==='rate'&&savedOc.ocFilters.historyReverse);\nfsUiOcPreferences().query='changed';check('OC snapshot independent of later edits',savedOc.ocFilters.query==='crime');\nfsUiRoute={key:'circle_member',id:6,tab:null};fsViewState('ui-member-view:6',()=>({tab:'overview'})).tab='training';check('member snapshot captures actual tab',fsUiSnapshot().tab==='training');\nconst dates=fsUiTimelineGroups([{at:now,type:'OC',text:'a'},{at:now-1000,type:'Training',text:'b'},{at:now-2000,type:'OC',text:'c'}]);check('timeline groups by UTC day',dates.length===2&&dates[1].entries.length===2);\ncheck('timeline filter does not invent evidence',fsUiTimelineGroups([{at:now,type:'OC',text:'a'}],'Training').length===0);\ncheck('timeline filters by evidence type',fsUiTimelineGroups([{at:now,type:'OC',text:'a'},{at:now,type:'Training',text:'b'}],'OC')[0].entries.length===1);\nverified={id:123,groups:['leadership'],permissions:['manage_faction','personal']};session.expires=Date.now()+100000;fsUiSyncOwner();\nfsUiRoute={key:'manage_faction',tab:null};fsViewState('leadership-tab',()=>({tab:'Home'})).tab='Discord';check('leadership snapshot reflects displayed tab',fsUiSnapshot().tab==='Discord');\nfsUiStack=[];fsUiRecord({key:'manage_faction',tab:'Discord'},false);check('same actual tab does not create duplicate history',fsUiStack.length===0);\nfsUiRecord({key:'manage_faction',tab:'Schedule'},false);check('leadership tab change captures previous tab',fsUiStack.length===1&&fsUiStack[0].tab==='Discord');\nfsUiRoute={key:'stats_all'};circleRosterQueries.details='Example';const rp=fsUiRosterPrefs();rp.sort='name';rp.expanded.add(5);const savedRoster=fsUiSnapshot();rp.expanded.add(6);rp.sort='total';circleRosterQueries.details='changed';check('roster snapshot keeps independent search sort and expanded rows',savedRoster.rosterQueries.details==='Example'&&savedRoster.rosterPrefs.sort==='name'&&savedRoster.rosterPrefs.expanded.has(5)&&!savedRoster.rosterPrefs.expanded.has(6));\nfsUiRoute={key:'war_history'};const wp=fsUiWarReportPrefs();Object.assign(wp,{range:'all',query:'example',view:'timeline',timelinePage:2,selected:{id:5,warId:7}});const savedWar=fsUiSnapshot();wp.selected.id=8;wp.query='changed';check('war reports default to comparison and a selected war opens single-war view',fsUiWarHistoryMode({key:'war_history'})==='comparison'&&fsUiWarHistoryMode({key:'war_history',id:7})==='archive'&&fsUiWarHistoryMode({key:'war_history',tab:'archive'})==='archive'&&fsUiWarHistoryMode({key:'war_history',tab:'comparison',id:7})==='comparison');\ncheck('war report snapshot keeps independent filters and member detail',savedWar.warReport.range==='all'&&savedWar.warReport.view==='timeline'&&savedWar.warReport.timelinePage===2&&savedWar.warReport.query==='example'&&savedWar.warReport.selected.id===5);\nfsUiRoute={key:'circle_member',id:6};Object.assign(fsUiMemberPrefs(6),{tab:'timeline',timelineType:'Training'});check('member timeline filter included in route snapshot',fsUiSnapshot().timelineType==='Training');\nverified={id:123,groups:[],permissions:['personal','my_oc','objectives']};session.expires=Date.now()+100000;fsUiSyncOwner();\ncheck('search recognizes OC role aliases',fsUiSearchMatches('cpr').some(r=>r.key==='my_oc'));\ncheck('search excludes leadership aliases without grants',!fsUiSearchMatches('cpr').some(r=>r.key==='circle_oc'));\ncheck('search opens personal Discord integration',fsUiSearchMatches('discord verify').some(r=>r.key==='@settings'&&r.tab==='discord'));\ncheck('same-workspace related routes remain reachable',fsUiRelatedRoutes({key:'my_oc'}).some(r=>r.key==='objectives'));\nverified={id:123,groups:['leadership'],permissions:['circle_member','reports','stats_all','war_history','circle_oc']};fsUiSyncOwner();\nfsUiIndexRows('circle_member',[{id:654,name:'Black Skull Example'}]);check('search accepts multiple tokens in any order',fsUiSearchMatches('example black').some(r=>r.id==='654'));\ncheck('exact member ID ranks above other matches',fsUiSearchMatches('654')[0]?.id==='654');\ncheck('expired records cannot appear in search',!fsUiSearchMatches('654',Date.now()+300001).length);\nverified={id:123,groups:['leadership'],permissions:['circle_member','reports','circle_development','case_management']};fsUiSyncOwner();\nconst contextRoutes=fsUiRelatedRoutes({key:'circle_member',id:654});check('member combat context carries selected ID',contextRoutes.find(r=>r.key==='reports')?.id===654);\nfsUiApplyMemberContext(contextRoutes.find(r=>r.key==='circle_development'));check('member growth shortcut sets exact member filter',circleReviewQuery==='654'&&circleReviewMode==='all');\nfsUiApplyMemberContext(contextRoutes.find(r=>r.key==='case_management'));check('member cases shortcut sets exact member filter',caseQuery==='654'&&caseFilter==='all');\nverified.permissions=['circle_member'];fsUiSyncOwner();check('context shortcuts still respect revoked permissions',fsUiRelatedRoutes({key:'circle_member',id:654}).length===0);\nfunction make(tag,text,parent,cls){const node={tag,text,cls,dataset:{},attrs:{},children:[],setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]}};if(parent)parent.children.push(node);return node;}\nfunction fsControlIcon(){} function button(text,parent,action){const b=make('button',text,parent);b.action=action;return b;}\nconst pickerHost=make('nav');pickerHost.classList={add(){}};let picked='';const pickSync=fsUiWorkspacePicker(pickerHost,'More views',[['home','Overview'],['history','History']],[['Empty',[]],['Management',[['queue','Queue']]]],k=>picked=k);const pick=pickerHost.children.find(n=>n.tag==='select');pickSync('queue');check('workspace picker retains selected secondary view',pick.value==='queue'&&pick.attrs['aria-label']==='More views');pick.value='unknown';pick.onchange();check('workspace picker rejects absent destinations',picked==='');pick.value='queue';pick.onchange();check('workspace picker opens permitted secondary view',picked==='queue');pickSync('home');check('workspace picker selects primary view and resets secondary selection',pick.value===''&&pickerHost.children[0].attrs['aria-current']==='page');const plain=make('nav');plain.classList={add(){}};fsUiWorkspacePicker(plain,'More views',[['home','Home']],[],()=>{});check('workspace picker omits empty secondary control',!plain.children.some(n=>n.tag==='select'));\nconst stateHost=make('div');const busy=fsUiStatus(stateHost,'loading','Loading','Check');check('loading state announces progress accessibly',busy.attrs.role==='status'&&busy.attrs['aria-busy']==='true');\nlet retries=0;const err=fsUiStatus(stateHost,'error','Report unavailable','Check',()=>retries++);err.children.find(n=>n.tag==='button').action();check('error state supports explicit retry',err.attrs.role==='alert'&&retries===1);\nconst empty=fsUiStatus(stateHost,'empty','No records','Only captured evidence');check('empty state is not an error or a retry',empty.attrs.role==='status'&&!empty.children.some(n=>n.tag==='button'));\nverified={id:123,groups:['leadership'],permissions:['war','personal'],war:{warId:7,opponentId:9,phase:'preparation',mode:'stacking',startAt:Date.now()+3600000}};warActive=true;fsUiSyncOwner();\ncheck('stacking phase has explicit label',fsUiPhaseLabel()==='War stacking');\ncheck('stacking phase timing uses scheduled start',fsUiPhaseTiming().startsWith('War starts in'));\nconst pastWar={key:'@war',id:42,tab:'enemy:matchups',warContext:fsUiWarContext()};fsUiStack=[{key:'personal'},pastWar];fsUiRecent=[pastWar];\nverified.war={warId:8,opponentId:10,phase:'war',mode:'war'};fsUiPruneRoutes();check('new war cannot restore old target context',fsUiStack.length===1&&fsUiStack[0].key==='personal'&&fsUiRecent.length===0&&!fsUiRouteAllowed(pastWar));\ncheck('active war defaults to warfare',fsUiLanding(null).key==='@war');check('unrelated permitted workspace survives phase transition',fsUiLanding({key:'personal'}).key==='personal');\nwarActive=false;verified.war={phase:'recovery',mode:'normal'};check('ended war returns to command centre',fsUiLanding(pastWar).key==='@home');\ncheck('expired war start is not represented as verified active war',fsUiPhaseTiming({mode:'stacking',startAt:1},2)==='Scheduled start passed; awaiting verified phase');\nverified={id:123,groups:['leadership'],permissions:['reports','circle_member','circle_development']};fsUiSyncOwner();fsUiIndexRows('circle_member',[{id:654,name:'Example Player'}]);\ncheck('combat IDs are canonical and invalid inputs rejected',fsUiCombatId('654')===654&&fsUiCombatId('0')===null&&fsUiCombatId('123x')===null&&fsUiCombatId('')===null);\nfsUiRoute={key:'reports',id:111};intelPlayer='654';check('combat snapshot reflects displayed player',fsUiSnapshot().id===654);\nfsUiStack=[];fsUiRecord({key:'reports',id:789},false);check('changing combat player preserves previous player',fsUiStack.length===1&&fsUiStack[0].id===654&&fsUiStack[0].combat==='654');\ncheck('contextual recent routes identify selected member',fsUiName({key:'reports',id:654}).includes('Example Player'));\ncheck('expired member labels fall back to player ID',fsUiName({key:'reports',id:654},Date.now()+300001)==='Combat history / #654');\nverified.permissions=['reports'];check('revoked member grant hides name even before owner reset',fsUiName({key:'reports',id:654})==='Combat history / #654');\nlet focused=0;fsUiOverlay={remove(){}};fsUiOverlayReturn={isConnected:true,focus(){focused++}};fsUiCloseOverlay();check('overlay back returns keyboard focus',focused===1&&fsUiOverlayReturn===null);\nfsUiOverlay={remove(){}};fsUiOverlayReturn={isConnected:true,focus(){focused++}};fsUiCloseOverlay(false);check('route changes do not restore removed overlay focus',focused===1);\nreturn results;\n"];
const tests=new Function(sections.join('\n'))();
for(const t of tests)console.log('PASS '+t);
console.log(tests.length+' smoke checks passed. No DOM or live server integration exercised.');

// Beta 33: preserve the assessment and evidence disclosure in member overview.
const assert=require('node:assert/strict');
assert(s.includes("fsIntelAssessment(parent,data,daysRange,access,go);"));
assert(s.includes("fs-intel-evidence-fold"));
assert(s.includes("parent.append(evidence);"));
assert(s.includes("fsIntelActivityCalendar(evidence,data,7)"));

// Beta 34: keep scoped evidence and filters in the correct workspaces.
for(const token of ['fs-comp-personal-summary','Competition standings','fs-oc-filter-bar','filters.append(search,memberFilter.parentElement,count)','card.dataset.priority=c.state','War comparison filters','Search war comparison members'])assert(s.includes(token),'Missing workspace component '+token);

// Beta 35: scoped navigation and grouped administrative controls.
for(const token of ['fs-settings-jump','Settings sections','fs-discord-link-status','Discord service health','fs-discord-destination-fields','fs-management-workspace','fs-seasonal-overview-metrics'])assert(s.includes(token),'Missing workspace component '+token);

// Beta 36: all competition navigation entry points share the same permission and history checks.
for(const token of ["function navigateCompetition(key)","!tabs.some(t=>t[0]===key)","()=>navigateCompetition('history')","()=>navigateCompetition('create')","fsUiSame(fsUiSnapshot(),r)"])assert(s.includes(token),'Missing navigation guard '+token);

// Beta 37: no speculative background page fetch during war.
const prefetchCode=s.slice(s.indexOf('function queueFeaturePrefetch('),s.indexOf('async function selectFeatureLegacy('));
assert((prefetchCode.match(/warWorkspaceActive\(\)/g)||[]).length===2,'Prefetch checks war both before scheduling and before reading');

// Beta 39: unknown evidence is never represented as a cleared action.
const actionGroupSource=extract('function fsUiActionGroup(', 'function fsUiActions(');
const classifyAction=new Function(actionGroupSource+'\nreturn fsUiActionGroup;')();
assert.equal(classifyAction('competitions',{n:3}),'attention');
assert.equal(classifyAction('competitions',{n:0}),'clear');
assert.equal(classifyAction('competitions',{n:null}),'unknown');
assert.equal(classifyAction('competitions',null),'unknown');
assert.equal(classifyAction(null,null),'shortcuts');
assert(s.includes("group.dataset.kind=kind"),'Action groups remain distinct');
assert(!/[^\x00-\x7f]/.test(s),'Candidate must remain ASCII for Torn PDA');


// Beta 40: clear actions collapse without hiding unknown or outstanding work.
const actionFn=s.slice(s.indexOf('function fsUiActionGroup('),s.indexOf('function fsUiActions('));
const actionStart=s.indexOf('function fsUiActions(');
const actionEnd=s.indexOf('\nfunction ',actionStart+1);
const mockActions=new Function(actionFn+s.slice(actionStart,actionEnd)+String.raw`
const fsUiOwner='test',fsUiRoute={key:'@home'},fsUiActionCache=new Map(),verified={groups:[],permissions:[]};
const fsUiValid=()=>true,fsUiAllowed=k=>['circle_development','competitions','my_oc'].includes(k),fmt=String;
const fsUiActionValue=(source,id)=>id==='member-review'?{n:2}:id==='member-gaps'?{n:0}:null;
const fsUiGo=()=>{},fsUiReadActionSource=async()=>{};
function make(tag,text,parent,cls){
 const n={tag,text,cls,children:[],dataset:{},isConnected:true,open:false,setAttribute(){},replaceChildren(){this.children=[]},querySelector(){return this.children.find(x=>x.tag==='details'&&x.dataset.kind==='clear')}};
 if(parent)parent.children.push(n);return n;
}
function button(text,parent,action,cls){const n=make('button',text,parent,cls);n.action=action;return n;}
const root=make('div');fsUiActions(root);
const list=root.children.find(x=>x.cls==='fs-ui-action-list');
const get=k=>list.children.find(x=>x.dataset.kind===k);
if(get('attention').children[0].text!=='Needs attention (1)')throw Error('Missing outstanding count');
if(get('unknown').tag!=='section'||get('unknown').children[0].text!=='Not verified (1)')throw Error('Unknown evidence hidden');
if(get('clear').tag!=='details'||get('clear').open||get('clear').children[0].tag!=='summary')throw Error('Clear actions must start collapsed');
if(get('shortcuts').tag!=='section')throw Error('Quick links hidden');
get('clear').open=true;
const refresh=root.children.find(x=>x.cls==='sx-row').children[0];refresh.action();
if(!get('clear').open)throw Error('Refresh lost expanded clear section');
return true;
`);
assert(mockActions());
console.log('PASS Action Centre collapse, visible unknowns, group counts and refresh state');

// Beta 41: directory styling stays inside the open application and preserves navigation semantics.
const directoryStyle=JSON.parse(s.match(/\/\/ Beta 41: consistent overlay headings[^\n]*\nfsUiTypography\.textContent\+=("(?:[^"\\]|\\.)*");/)[1]);
assert(directoryStyle.split('\n').every(l=>l.startsWith('#factionstaxx-root[data-open=true] .sx-panel ')));
for(const selector of ['.fs-ui-overlay-head>strong','.fs-ui-directory-search','.fs-ui-directory-group>h4','.fs-ui-directory-results .fs-ui-result[aria-current=page]','.fs-ui-directory-results .fs-ui-result:focus-visible'])assert(directoryStyle.includes(selector),selector);
assert(directoryStyle.includes('grid-template-columns:minmax(0,1fr)'));
assert(directoryStyle.includes('min-height:44px!important'));
assert(s.includes("heading.setAttribute('role','heading');heading.setAttribute('aria-level','2')"));
assert(s.includes("input.setAttribute('aria-label','Search FactionStaxx')"));
assert(s.includes("results.setAttribute('aria-live','polite')"));
assert(s.includes("if(!live()||!fsUiRouteAllowed(r))return;"));
console.log('PASS directory scope, responsive rows, selected state, semantic heading and search safeguards');

// Beta 42: direct action access without automatic background reads and compact phase-aware shortcuts.
const quickSource=extract('function fsUiQuickRoutes(', 'function fsUiPaintNav(');
const quickRoutes=new Function('fsUiAllowed','innerCircleMember','verified',quickSource+';return fsUiQuickRoutes();');
let allowed=new Set(['objectives','my_oc','development','seasonal','competitions','personal']);
assert.equal(quickRoutes(k=>allowed.has(k),()=>false,{}).join(','),'personal,objectives,my_oc,development');
allowed=new Set(['@war','personal','stats_all','competitions','my_oc','objectives']);
assert.equal(quickRoutes(k=>allowed.has(k),()=>true,{}).join(','),'@war,personal,stats_all,competitions');
assert.equal(quickRoutes(()=>false,()=>false,{}).length,0);
const homeSource=extract('function fsUiDrawHome(', 'function fsUiShowSettingsTab(');
const homeCheck=new Function(homeSource+String.raw`
const featureBody={children:[],replaceChildren(){this.children=[]}};
const verified={war:{}},fsUiRoute={key:'@home'},fsUiLabels={};let valid=true,opened=0,navigated=0;
const fsUiPhaseLabel=()=> 'Normal',fsUiPhaseTiming=()=> 'No change',phaseColor=()=> '',warMode=()=> 'normal',fsUiValid=()=>valid,fsUiAllowed=k=>valid&&k==='my_oc',fsUiQuickRoutes=()=>['my_oc'],fsUiGo=()=>navigated++,fsUiActions=()=>opened++,fsUiActionSourceAllowed=()=>true,fsUiActionValue=()=>null,fmt=String;
function make(tag,text,parent,cls){const n={tag,text,cls,children:[],attrs:{},style:{},dataset:{},setAttribute(k,v){this.attrs[k]=v}};parent.children.push(n);return n;}
function button(text,parent,action,cls){const b=make('button',text,parent,cls);b.action=action;return b;}
function link(text,url,parent){return make('a',text,parent);}
fsUiDrawHome();
const action=featureBody.children.find(n=>n.cls==='fs-ui-home-action'),grid=featureBody.children.find(n=>n.cls?.includes('fs-ui-quick-list'));
if(opened||!action||action.attrs['aria-label']!=='Open Action Centre')throw Error('Action Centre must be directly accessible, not auto-loaded');
action.action();if(opened!==1)throw Error('Action Centre shortcut failed');
grid.children[0].action();if(navigated!==1)throw Error('Quick route failed');
valid=false;action.action();grid.children[0].action();if(opened!==1||navigated!==1)throw Error('Revoked access must block home shortcuts');
return true;
`);
assert(homeCheck());
const homeStyle=JSON.parse(s.match(/\/\/ Beta 42: action-first home[^\n]*\nfsUiTypography\.textContent\+=("(?:[^"\\]|\\.)*");/)[1]);
assert(homeStyle.split('\n').every(l=>l.startsWith('#factionstaxx-root[data-open=true] .sx-panel ')));
assert(homeStyle.includes('min-height:64px!important'));
console.log('PASS home shortcut ordering, direct Action Centre, permission rechecks and scoped styling');

// Beta 43: maintain personal activity access while war remains the highest priority.
allowed=new Set(['personal','leaderboard','objectives','development']);
assert.equal(quickRoutes(k=>allowed.has(k),()=>false,{}).join(','),'personal,objectives,development,leaderboard');
const workspaceStyle=JSON.parse(s.match(/\/\/ Beta 43: flat shared workspace headings[^\n]*\nfsUiTypography\.textContent\+=("(?:[^"\\]|\\.)*");/)[1]);
assert(workspaceStyle.split('\n').every(l=>l.startsWith('#factionstaxx-root[data-open=true] .sx-panel ')));
for(const token of ['.fs-workspace-toolbar>[role=heading]','.fs-toolbar-actions>button','.fs-ui-workspace-picker>select','[aria-current=page]',':focus-visible','min-height:44px!important','min-width:0'])assert(workspaceStyle.includes(token),token);
console.log('PASS restored personal shortcut and scoped responsive workspace controls');

// Beta 44: opt-in information density, without flattening interactive cards.
const evidenceStyle=JSON.parse(s.match(/\/\/ Beta 44: compact read-only evidence groups[^\n]*\nfsUiTypography\.textContent\+=("(?:[^"\\]|\\.)*");/)[1]);
assert(evidenceStyle.split('\n').every(l=>l.startsWith('#factionstaxx-root[data-open=true] .sx-panel ')));
assert(evidenceStyle.includes('.fs-ui-evidence-grid>.fs-metric-card:not(button)'));
assert(evidenceStyle.includes('.fs-ui-evidence-grid>button.fs-metric-card{min-height:44px!important'));
assert(evidenceStyle.includes('.fs-ui-evidence-grid>.fs-ui-status{grid-column:1/-1}'));
assert(evidenceStyle.includes('minmax(min(100%,132px),1fr)'));
for(const label of ['Seasonal archive summary','Member evidence summary','Historical report coverage','War comparison evidence','Captured combat totals','Captured organised crime totals'])assert(s.includes("setAttribute('aria-label','"+label+"')"),label);
assert(s.includes("'fs-ui-evidence-row'"));
console.log('PASS scoped compact evidence grids, accessible group labels, full-width statuses and separate interactive cards');

// Beta 45: briefings use authorised captured evidence, not additional reads.
const briefingSource=extract('function fsUiBriefingRows(', 'function fsUiShowSettingsTab(');
const briefingModel=new Function('fsUiAllowed','fsUiActionSourceAllowed','fsUiActionValue',briefingSource+';return fsUiBriefingRows(123);');
let briefingReads=[];
const briefingRows=briefingModel(k=>['circle_oc','competitions','@settings'].includes(k),k=>k!=='discord-personal',(source,id,now)=>{briefingReads.push([source,id,now]);return id==='oc-open'?{n:2,note:'Captured vacancies'}:null;});
assert.deepEqual(briefingRows.map(r=>r.id),['oc-ready','oc-open','comp-pending']);
assert.equal(briefingRows[1].value.n,2);
assert.equal(briefingRows[0].value,null);
assert(briefingReads.every(r=>r[2]===123));
assert.equal(briefingModel(()=>false,()=>true,()=>{throw Error('Unauthorised cache access');}).length,0);
assert(homeSource.includes('urgent.slice(0,3)'));
assert(!homeSource.includes('fsUiReadActionSource('));
console.log('PASS cached briefing permission gates and unknown evidence');

// Beta 46: decision-first war comparison, explicitly retaining evidence coverage and ties.
const focusSource=extract('function fsUiWarFocus(', 'function renderHistoricalWarComparison(');
const warFocus=new Function(focusSource+';return fsUiWarFocus;')();
const focusMember=(id,name,hits,score,given,known=2)=>({id,name,stats:{officialHits:{value:hits,known},officialScore:{value:score,known},given:{value:given,known}}});
const focusRows=warFocus([focusMember(1,'Zed',12,40,null),focusMember(2,'Ada',12,30,3),focusMember(3,'Unknown',null,null,null,0)]);
assert.equal(focusRows[0].member.id,2);assert.equal(focusRows[0].ties,2);assert.equal(focusRows[0].known,2);assert.equal(focusRows[0].total,3);
assert.equal(focusRows[1].member.id,1);assert.equal(focusRows[2].member.id,2);assert.equal(focusRows[2].known,1);
assert.equal(warFocus([])[0].member,null);assert.equal(warFocus([focusMember(4,'Zero',0,0,0)])[2].member,null);
assert(s.includes("if(view==='overview'&&!query)"));assert(s.includes("if(live())showMember(p);"));
console.log('PASS war overview captured priorities, ties and incomplete evidence');

// Beta 47: paired completed-day comparisons use the already fetched daily sheets.
const dailySource=extract('function fsUiDailyActivityComparison(', 'function fsUiDrawDailyActivityComparison(');
const dailyCompare=new Function(dailySource+';return fsUiDailyActivityComparison;')();
const day0=86400*20000,day1=day0+86400,day2=day1+86400;
const sheet=(players,complete=true)=>({players,attacksComplete:complete});
const dailySheets=new Map([[day0,sheet([{id:1,gym:100,trains:10,attacks:2},{id:2,gym:200},{id:4,gym:900}])],[day1,sheet([{id:1,gym:150,trains:15,attacks:3},{id:3,gym:100},{id:4,gym:990}],false)],[day2,sheet([{id:1,gym:9999}])]]);
const daily=dailyCompare(dailySheets,[1,2,3],day2,day2);
assert.equal(daily.latest,day1);assert.equal(daily.previous,day0);assert.equal(daily.metrics[0].known,1);assert.equal(daily.metrics[0].total,3);assert.equal(daily.metrics[0].before,100);assert.equal(daily.metrics[0].after,150);assert.equal(daily.metrics[0].percent,50);assert.equal(daily.metrics[2].delta,null);
assert.equal(dailyCompare(new Map(),[1],day2,day2).metrics[0].before,null);
const zero=dailyCompare(new Map([[day0,sheet([{id:1,gym:0}])],[day1,sheet([{id:1,gym:20}])]]),[1],day1,day2);assert.equal(zero.metrics[0].delta,20);assert.equal(zero.metrics[0].percent,null);
assert(!dailySource.includes('v3('));
console.log('PASS paired activity comparisons, completed days, roster scope, incomplete feeds and zero baselines');

// Beta 48: only consecutive fully verified completed weeks support a percentage-point comparison.
const weekProgressSource=extract('function fsUiWeeklyProgress(', 'function fsUiDrawWeeklyProgress(');
const weekProgress=new Function(weekProgressSource+';return fsUiWeeklyProgress;')();
const weekMs=7*86400000,weekStart=weekMs*2900;
const wk=(start,met,eligible=7)=>({start,met,eligible,missed:eligible-met,unknown:0,unverified:0});
const weekly=weekProgress([wk(weekStart,3,6),wk(weekStart+weekMs,6,6),wk(weekStart+2*weekMs,7)],weekStart+2*weekMs+1000);
assert.equal(weekly.before,50);assert.equal(weekly.after,100);assert.equal(weekly.delta,50);
assert.equal(weekProgress([wk(weekStart,3),wk(weekStart+2*weekMs,6)],weekStart+3*weekMs).delta,null);
assert.equal(weekProgress([wk(weekStart,0,0),wk(weekStart+weekMs,6)],weekStart+2*weekMs).delta,null);
assert.equal(weekProgress([wk(weekStart,3),{...wk(weekStart+weekMs,6),unknown:1}],weekStart+2*weekMs).delta,null);
assert.equal(weekProgress([],weekStart).delta,null);
assert(/^[\x00-\x7F]*$/.test(s));
console.log('PASS consecutive completed weeks, excluded and missing evidence, ASCII compatibility');


 // Beta 49: reciprocal member routes preserve identity, never reinterpret competition IDs.
const contextCode=extract('function fsUiContextRoute(', 'function fsUiActionModel(');
const memberRoutes=new Function('validId','fsUiAllowed',contextCode+';return fsUiRelatedRoutes;')(x=>Number.isInteger(x)&&x>0,k=>k!=='case_management');
assert(memberRoutes({key:'reports',id:654}).some(r=>r.key==='circle_member'&&r.id===654));
assert(memberRoutes({key:'circle_development',id:654}).some(r=>r.key==='circle_member'&&r.id===654));
assert(memberRoutes({key:'case_management',id:654}).some(r=>r.key==='circle_development'&&r.id===654));
assert(!memberRoutes({key:'reports',id:null}).some(r=>r.key==='circle_member'));
assert(!memberRoutes({key:'circle_member',id:654}).some(r=>r.key==='case_management'));
assert(memberRoutes({key:'competitions',id:654}).every(r=>r.id==null));
assert(s.includes('fsUiDrawRelatedStrip(fsUiRelatedHost,fsUiSnapshot());'));
console.log('PASS reciprocal member routes, missing identity, unrelated IDs and permission filtering');


 // Beta 50: comparison markup is shared, readable and contains no inferred positive/negative tones.
const comparisonValueSource=extract('function fsUiComparisonValues(', 'function fsUiDrawDailyActivityComparison(');
const comparisonValues=new Function('make',comparisonValueSource+';return fsUiComparisonValues;')(makeNote);
const comparisonRoot={children:[]};
const comparisonGrid=comparisonValues(comparisonRoot,'Previous day','0','Latest day','150','+150');
assert.equal(comparisonGrid.tag,'dl');
assert.deepEqual(comparisonGrid.children.map(c=>c.children.map(v=>v.text)),[['Previous day','0'],['Latest day','150'],['Change','+150']]);
assert.equal(comparisonGrid.children[2].children[1].cls,'sx-caption');
assert.equal(comparisonValues(comparisonRoot,'Previous week','100%','Latest week','50%','-50 pp','sx-warn').children[2].children[1].cls,'sx-warn');
const comparisonSkin=JSON.parse(s.match(/\/\/ Beta 50: consistent comparison typography[^\n]*\nfsUiTypography\.textContent\+=("(?:[^"\\]|\\.)*");/)[1]);
assert(comparisonSkin.includes('.fs-toolbar-actions:empty{display:none!important}'));
assert(comparisonSkin.includes('.fs-ui-comparison-row{background:transparent!important'));
assert(comparisonSkin.includes('@media(max-width:360px)'));
assert(comparisonSkin.includes('.fs-ui-related-link{min-height:44px!important'));
assert(comparisonSkin.split('\n').filter(l=>l.startsWith('#')).every(l=>l.startsWith('#factionstaxx-root[data-open=true] .sx-panel ')));
assert(!comparisonSkin.includes('.fs-war-roster'));
console.log('PASS shared comparison markup, explicit zero, descriptive changes, narrow screens and scoped controls');


 // Beta 51: workspace selector reflects the active route and never activates an unknown choice.
const pickerSource=extract('function fsUiWorkspacePicker(', 'function fsUiQuickRoutes(');
const pickerMake=(tag,text,parent,cls)=>{const n={tag,text,cls,children:[],dataset:{},attrs:{},value:'',classList:{add(){}},setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this.attrs[k];}};if(parent)parent.children.push(n);return n;};
const pickerButton=(text,parent,action)=>{const b=pickerMake('button',text,parent);b.action=action;return b;};
const pickerRoot=pickerMake('nav',null,null);let pickerRoute=null;
const buildPicker=new Function('make','button',pickerSource+';return fsUiWorkspacePicker;')(pickerMake,pickerButton);
const syncTestPicker=buildPicker(pickerRoot,'Other views',[['home','Overview'],['members','Members'],['discord','Discord']],[['Reports',[['monthly','Monthly']]]],k=>pickerRoute=k);
const pickerSelect=pickerRoot.children[3];
assert.equal(pickerRoot.dataset.primaryCount,'3');
syncTestPicker('monthly');assert.equal(pickerSelect.dataset.active,'true');assert.equal(pickerSelect.value,'monthly');assert.equal(pickerRoot.children[0].attrs['aria-pressed'],'false');
syncTestPicker('home');assert.equal(pickerSelect.dataset.active,'false');assert.equal(pickerSelect.value,'');assert.equal(pickerRoot.children[0].attrs['aria-current'],'page');
pickerSelect.value='unknown';pickerSelect.onchange();assert.equal(pickerRoute,null);
pickerSelect.value='monthly';pickerSelect.onchange();assert.equal(pickerRoute,'monthly');
const recoverySource=extract('function fsWorkspaceError(', 'function statEvidence(');
const recovery=new Function('make','button','fsControlIcon',recoverySource+';return fsWorkspaceError;')(pickerMake,pickerButton,()=>{});
const errorRoot=pickerMake('div',null,null);let retried=false;const errorCard=recovery(errorRoot,'Evidence unavailable',()=>{retried=true;},'member evidence');
assert.equal(errorCard.attrs.role,'alert');assert.equal(errorCard.dataset.state,'error');assert.equal(errorCard.children[1].text,'Evidence unavailable');assert.equal(errorCard.children[2].attrs['aria-label'],'Retry member evidence');errorCard.children[2].action();assert(retried);
const controlSkin=JSON.parse(s.match(/\/\/ Beta 51: shared disclosure[^\n]*\nfsUiTypography\.textContent\+=("(?:[^"\\]|\\.)*");/)[1]);
assert(controlSkin.includes('select[data-active=true]'));assert(controlSkin.includes('data-primary-count="3"'));assert(controlSkin.includes('summary:focus-visible'));assert(controlSkin.includes('data-known=false'));assert(controlSkin.includes('repeating-linear-gradient'));assert(!controlSkin.includes('.fs-war-roster'));assert(controlSkin.split('\n').filter(l=>l.startsWith('#')).every(l=>l.startsWith('#factionstaxx-root[data-open=true] .sx-panel ')));
console.log('PASS active dropdown state, invalid selection protection, error recovery, accessible disclosure and scoped chart styles');


 // Beta 52: compact member navigation preserves existing permission boundaries.
const intelNavigationSource=extract('function fsIntelNavigation(', 'function fsIntelViews(');
const intelNavigation=new Function(intelNavigationSource+';return fsIntelNavigation;')();
const memberKeys=n=>[...n.primary,...n.groups.flatMap(g=>g[1])].map(r=>r[0]);
const allIntel=intelNavigation({activity:true,stats:true,objectives:true,cases:true},['reports']);
assert.deepEqual(allIntel.primary.map(r=>r[0]),['overview','activity','training']);
assert.equal(memberKeys(allIntel).length,10);
assert.deepEqual(memberKeys(intelNavigation({},[])),['overview']);
assert(!memberKeys(intelNavigation({activity:true},[])).includes('combat'));
assert(!memberKeys(intelNavigation({activity:true},[])).includes('oc'));
assert(!memberKeys(intelNavigation({stats:true},['reports'])).includes('activity'));
assert(memberKeys(intelNavigation({stats:true},[])).includes('timeline'));
assert(memberKeys(intelNavigation({cases:true},[])).includes('cases'));
const intelToneSource=extract('function fsIntelAssessmentTone(', 'function fsIntelAssessment(');
const intelTone=new Function(intelToneSource+';return fsIntelAssessmentTone;')();
assert.equal(intelTone({age:100,absent:false},false),'unknown');
assert.equal(intelTone({age:null,absent:false},true),'unknown');
assert.equal(intelTone({age:48,absent:true},true),'normal');
assert.equal(intelTone({age:24,absent:false},true),'warn');
assert.equal(intelTone({age:23,absent:false},true),'normal');
const intelSkin=JSON.parse(s.match(/\/\/ Beta 52: compact member navigation[^\n]*\nfsUiTypography\.textContent\+=("(?:[^"\\]|\\.)*");/)[1]);
assert(intelSkin.includes('.fs-intel-assessment{background:transparent!important'));
assert(intelSkin.includes('data-tone=unknown'));
assert(intelSkin.includes('data-state=trained'));
assert(intelSkin.includes('background:#163b30;border-color'));
assert(!intelSkin.includes('.fs-war-roster'));
assert(intelSkin.split('\n').filter(l=>l.startsWith('#')).every(l=>l.startsWith('#factionstaxx-root[data-open=true] .sx-panel .fs-intel-dashboard ')));
console.log('PASS compact member navigation, permission filtering, unknown assessment tone and scoped member styles');


 // Beta 53: member-specific navigation must follow the current exact filter, not stale route identity.
const filteredMemberSource=extract('function fsUiFilteredMemberId(', 'function fsUiSnapshot(');
const combatIdSource=extract('function fsUiCombatId(', 'function fsUiSame(');
const filteredMember=new Function(combatIdSource+filteredMemberSource+';return fsUiFilteredMemberId;')();
assert.equal(filteredMember(654,'654'),654);
assert.equal(filteredMember('654',' 654 '),654);
assert.equal(filteredMember(654,''),null);
assert.equal(filteredMember(654,'65'),null);
assert.equal(filteredMember(654,'655'),null);
assert.equal(filteredMember(654,'member name'),null);
assert.equal(filteredMember(null,'654'),null);
assert(s.includes('id:fsUiFilteredMemberId(r.id,circleReviewQuery)'));
assert(s.includes('id:fsUiFilteredMemberId(r.id,caseQuery)'));
assert(s.includes('const current=fsUiSnapshot(),related=fsUiRelatedRoutes(current)'));
assert(s.includes('caseQuery=search.value;fsUiRefreshRelated();drawRows()'));
assert(s.includes('circleReviewQuery=search.value;fsUiRefreshRelated();'));
console.log('PASS exact member filter context, cleared or changed filters and related navigation refresh');


 // Beta 54: member disclosures remain account-local and scroll callbacks cannot apply to stale routes.
const memberFoldSource=extract('function fsUiMemberFold(', '// Only retain a member context');
const scrollPanel={scrollTop:0},scrollFrames=[];
const memberUi=new Function('panel','requestAnimationFrame',memberFoldSource+';return {fsUiMemberFold,fsUiScrollValue,fsUiRestoreScroll};')(scrollPanel,fn=>scrollFrames.push(fn));
const makeFold=()=>({open:false,isConnected:true,addEventListener(name,fn){this[name]=fn;}});
const foldPrefs={},otherMemberPrefs={};
const firstFold=memberUi.fsUiMemberFold(makeFold(),foldPrefs,'training',true);
assert.equal(firstFold.open,true);
firstFold.open=false;firstFold.toggle();
assert.equal(memberUi.fsUiMemberFold(makeFold(),foldPrefs,'training',true).open,false);
assert.equal(memberUi.fsUiMemberFold(makeFold(),otherMemberPrefs,'training',true).open,true);
firstFold.isConnected=false;firstFold.open=true;firstFold.toggle();assert.equal(foldPrefs.folds.training,false);
assert.equal(memberUi.fsUiScrollValue(-10),0);assert.equal(memberUi.fsUiScrollValue(Infinity),0);assert.equal(memberUi.fsUiScrollValue(123),123);
let scrollLive=true;
memberUi.fsUiRestoreScroll(340,()=>scrollLive);scrollFrames.shift()();assert.equal(scrollPanel.scrollTop,340);
memberUi.fsUiRestoreScroll(900,()=>scrollLive);scrollLive=false;scrollFrames.shift()();assert.equal(scrollPanel.scrollTop,340);
assert(s.includes("scrolls[displayed]=fsUiScrollValue(panel.scrollTop)"));
assert(s.includes("if(!views[key]||displayed===key)return;"));
assert(s.includes("serial===tabSerial&&parent.isConnected&&fsUiValid()"));
assert(s.includes("fsUiRestoreScroll(previousScroll,fresh)"));
for(const key of ['picker','gymLogs','evidence','snapshot','training','dailyHistory','cases'])assert(s.includes("'"+key+"'"),'Missing member disclosure '+key);
console.log('PASS member-specific disclosures, explicit closed state, detached views, scroll normalization and stale route guards');
