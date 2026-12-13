'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
test('Faction panel publishes only real transitions and closes other tools before opening',()=>{
 const code=src.slice(src.indexOf('function open(v){'),src.indexOf("document.addEventListener('keydown'"));
 const events=[],overlayCalls=[],historyCalls=[],panel={hidden:true},root={setAttribute(){}},toggle={setAttribute(){}},document={body:{style:{overflow:'auto'}},dispatchEvent(e){events.push([e.type,e.detail]);}};
 const CustomEvent=class{constructor(type,opts={}){this.type=type;this.detail=opts.detail;}};
 const open=new Function('panel','root','toggle','document','CustomEvent','overlayCalls','historyCalls',"function closeChristmasManualOverlay(){overlayCalls.push('close')}function syncChristmasManualOverlay(){overlayCalls.push('sync')}let priorBodyOverflow=null,verified=true,identityCheckedAt=Date.now();const featureHost={hidden:false};function showAccountSettings(){}function syncLauncher(){}function renderFeatureAccess(){featureHost.hidden=false}function clearFeatureAccess(){featureHost.hidden=true}function setCircleExpanded(){}function fsUiEnterHistory(){historyCalls.push('enter')}function fsUiExitHistory(){historyCalls.push('exit')}"+code+';return open;')(panel,root,toggle,document,CustomEvent,overlayCalls,historyCalls);
 open(true);open(true);open(false);open(false);
 assert.deepEqual(events,[['staxx:closeall',undefined],['staxx:panel',{id:'faction',open:true}],['staxx:panel',{id:'faction',open:false}]]);
 assert.equal(document.body.style.overflow,'auto');
 assert.deepEqual(overlayCalls,['close','close','sync','sync']);
 if(code.includes('fsUiEnterHistory()'))assert.deepEqual(historyCalls,['enter','exit','exit'],'history is armed only on a real panel opening');
});

 test('Both role views reset scroll on navigation and expose retry controls',()=>{
 assert.match(src,/if\(previousFeature!==k\)panel\.scrollTop=0/);
 assert.match(src,/fsWorkspaceError\(output,.*\(\)=>\{if\(fresh\(\)\)void selectFeature\(k,true\)\},title\)/);
 if(src.includes('function fsUiOptions(){')){assert.match(src,/if\(allowedFeature\(circleMemberFrom\)&&circleMemberFrom!=='circle_member'\)button/);if(src.includes('function fsUiRouteAllowed(')){assert.match(src,/while\(fsUiStack.length\)\{const r=fsUiStack.pop\(\);if\(fsUiRouteAllowed\(r\)\)/);assert.match(src,/!!r&&fsUiAllowed\(r.key\)/);}else assert.match(src,/while\(fsUiStack.length\)\{const r=fsUiStack.pop\(\);if\(fsUiAllowed\(r.key\)\)/);}else assert.match(src,/activeFeature==='circle_member'\?circleMemberFrom:activeFeature/);
 });
 test('Objective overlays are isolated from the server cache and cache respects TCT rollover',()=>{
 const line=src.split('\n').find(l=>l.includes("const data=k==='objectives'&&rawData?"));
 assert.ok(line);
 const clone=new Function('k','rawData',line+';return data;');
 const raw={fields:[{actual:1,target:2}]};const view=clone('objectives',raw);view.fields[0].actual=2;
 assert.equal(raw.fields[0].actual,1);
 assert.match(src,/Math\.floor\(entry\.at\/86400000\)!==Math\.floor\(Date\.now\(\)\/86400000\)/);
 assert.match(src,/requestDay===Math\.floor\(Date\.now\(\)\/86400000\)/);
 });

test('war navigation exposes only phase and role permitted destinations',()=>{
 const code=src.slice(src.indexOf('function warWorkspaceSections('),src.indexOf('let warWorkspaceSelection='));
 const sections=new Function(code+';return warWorkspaceSections')();
 const keys=(...args)=>sections(...args).flatMap(s=>s.views.map(v=>v[0]));
 assert.deepEqual(keys('preparing',true,false,false),['mine']);
 assert.deepEqual(keys('war',true,false,false),['mine','memberContribution','myContribution']);
 const opposition=['comparison','enemies','matchups','activity','opponentHistory'];
 if(src.includes('function renderOpponentScouting('))opposition.push('scouting');
 assert.deepEqual(keys('stacking',true,true,false),['mine','prepDashboard','stacking','attendance','opening','tactical','xanax',...opposition,'factionTargets','skulls']);
 assert.deepEqual(keys('war',true,true,true),['mine','live','attendance','tactical','xanax',...opposition,'factionTargets','skulls','factionContribution','myContribution']);
 assert.deepEqual(keys('war',true,false,false,false,false),['mine','memberContribution','myContribution']);
 assert.deepEqual(keys('war',true,false,false,true,false),['mine','memberContribution','myContribution','warCompetitions']);
 assert.deepEqual(keys('war',true,false,false,false,true),['mine','medical','memberContribution','myContribution']);
 assert.deepEqual(keys('stacking',true,false,false,false,true),['mine','medical']);
 assert.deepEqual(keys('stacking',true,false,false,true,false),['mine']);
 assert.deepEqual(keys('war',false,false,false),['mine']);
});
test('war workspace mounts only the selected view, clears stale state and keeps personal actions first',()=>{
 const w=src.slice(src.indexOf('function renderWarWorkspace('),src.indexOf('function tickWarWorkspace()'));
 assert.ok(w.indexOf('renderPersonalWarAdvice(content)')<w.indexOf('renderWarRollCall(content)'));
 assert.match(w,/const readinessAllowed=canViewWarReadiness\(verified\),commandAllowed=mode==='war'&&canViewWarCommand\(verified\)/);
 assert.match(w,/featureEpoch\+\+;warReadinessView=null;warViewNodes=\{\};content.replaceChildren\(\)/);
 assert.match(w,/const controller=fn\(wrapper\);wrapper.open=true/);
 assert.ok(w.includes('mountLazy(content,renderWarActivity)'));assert.ok(w.includes('mountLazy(content,p=>renderSkullPlanning(p,targetId))'));
 assert.match(w,/view\[0\]==='prepDashboard'&&readinessAllowed/);assert.match(w,/view\[0\]==='factionTargets'&&readinessAllowed/);
 assert.ok(w.includes('mountLazy(content,p=>renderEnemyRoster(p,show))'));assert.ok(w.includes('mountLazy(content,p=>renderWarMatchups(p,targetId))'));
 assert.match(w,/if\(scroll\)panel.scrollTop=0/);
 assert.match(src,/if\(!n.countdown\)return/);
 assert.doesNotThrow(()=>new Function(src));
});

test('stacking readiness renders compact rows, preserves expanded members and rejects stale responses',async()=>{
 const code=src.slice(src.indexOf('function renderStackingCommand('),src.indexOf('function renderWarProtection('));
 const all=[];
 const node=(tag,text,parent,cls)=>{
  const el={tag,textContent:text??'',className:cls||'',children:[],style:{setProperty(k,v){this[k]=v}},dataset:{},hidden:false,open:false,isConnected:true,value:'',attrs:{},
   setAttribute(k,v){this.attrs[k]=v},replaceChildren(){this.children=[]},addEventListener(){},prepend(c){this.children.unshift(c)},append(c){this.children.push(c)},
   insertBefore(c,b){this.children.splice(this.children.indexOf(c),1);this.children.splice(this.children.indexOf(b),0,c)},
   querySelectorAll(selector){return this.children.filter(c=>selector==='details[data-player]'&&c.tag==='details'&&c.dataset.player)},
   querySelector(selector){for(const c of this.children){if(selector.startsWith('.')?c.className.split(' ').includes(selector.slice(1)):c.tag===selector)return c;const nested=c.querySelector(selector);if(nested)return nested;}return null}};
  el.classList={add(k){el.className+=' '+k}};
  all.push(el);if(parent)parent.children.push(el);return el;
 };
 const root=node('div');
 const now=Date.now(),session={token:'test',expires:now+600000},verified={id:1,war:{warId:7}};
 const members=[{id:1,name:'Ready member',status:'ready',energy:1000,drugReadyAt:now-1,spent:0,doses:0,resourceState:'fresh'},
 {id:2,name:'Risk member',status:'at_risk',energy:250,drugReadyAt:now+3600000,spent:25,doses:3,resourceState:'fresh'},
 {id:3,name:'Unknown member',status:'unknown',energy:null,drugReadyAt:null,spent:null,doses:null,resourceState:'unknown'},
 {id:4,name:'Stale member',status:'unknown',energy:null,lastSeenEnergy:750,lastSeenEnergyAt:now-7200000,drugReadyAt:null,lastSeenDrugReadyAt:now+3600000,lastSeenDrugAt:now-7200000,lastSeenDrugExpiresAt:now+79200000,spent:null,doses:null,resourceState:'unknown'},
 {id:5,name:'Zero member',status:'unknown',energy:null,lastSeenEnergy:0,lastSeenEnergyAt:now-1800000,drugReadyAt:null,lastSeenDrugReadyAt:now-1,lastSeenDrugAt:now-1800000,lastSeenDrugExpiresAt:now+1800000,spent:null,doses:null,resourceState:'stale'}];
 const payload={phase:{warId:7},summary:{members:5,known:2,energy:1250,ready:1,fullyStacked:1,atRisk:1,unknown:3,spent:25,spenders:1},members,asOf:now,from:now-1000,to:now};
 let next=()=>Promise.resolve(payload);
 const extract=name=>{const i=src.indexOf('function '+name+'('),j=src.indexOf('\nfunction ',i+1);return src.slice(i,j)+'\n'};
 const helpers=['fsToolbar','fsVisualTrack','fsPlayerSummary','fsRememberRow','fsMoreRows','fsDebouncedSearch','loadingState','fsVisualBars'].map(extract).join('\n');
 const api=new Function('parent','make','button','link','session','verified','v3','fmt','stamp','warTime','canViewWarReadiness','warLoadError',
 "const panel={hidden:false},document={hidden:false};let usualWarView=false,featureEpoch=1,warReadinessView=null;function fsControlIcon(){};const states=new Map();function fsViewState(k,init){if(!states.has(k))states.set(k,init());return states.get(k)};"+helpers+code+";renderStackingCommand(parent);return {invalidate(){featureEpoch++}};")
 (root,node,(label,parent,action)=>Object.assign(node('button',label,parent),{action}),(label,url,parent)=>node('a',label,parent),session,verified,()=>next(),String,()=> 'TCT',()=> '1h',()=>true,()=> 'Failed');
 await new Promise(resolve=>setImmediate(resolve));
 const list=all.find(el=>el.className.split(' ').includes('fs-stacking-members'));
 const controls=all.find(el=>el.className==='fs-stacking-controls');
 assert.equal(controls.hidden,false);
 assert.deepEqual(list.children.map(el=>el.dataset.player),['2','1','4','3','5']);
 assert.ok(all.some(el=>el.textContent==='Live energy: 1250 E (2 members)'));
 assert.ok(all.some(el=>el.textContent==='Last seen energy: 750 E (2 members; historical only)'));
 const stale=list.children.find(el=>el.dataset.player==='4'),zero=list.children.find(el=>el.dataset.player==='5'),unknown=list.children.find(el=>el.dataset.player==='3');
 assert.equal(stale.querySelector('progress').hidden,false);
 assert.equal(stale.querySelector('progress').value,750);
 assert.ok(stale.querySelector('progress').style.cssText.includes('#fbbf24'));
 assert.equal(stale.querySelector('.fs-visual-track').children[0].style.width,'75%');
 assert.equal(zero.querySelector('progress').hidden,false);
 assert.equal(zero.querySelector('progress').value,0);
 assert.equal(unknown.querySelector('progress').hidden,true);
 assert.ok(stale.querySelector('.fs-war-roster-stat').querySelector('small').textContent.includes('Drug: Last seen · 1h'));
 assert.ok(zero.querySelector('.fs-war-roster-stat').querySelector('small').textContent.includes('Expected ready'));

 for(const [label,ids] of [['Last seen (2)',['4','5']],['No reading (1)',['3']],['Live energy (2)',['2','1']],['Readiness unknown (3)',['4','3','5']]]){
  all.find(el=>el.tag==='button'&&el.textContent===label).action();assert.deepEqual(list.children.map(el=>el.dataset.player),ids);
 }
 all.find(el=>el.tag==='button'&&el.textContent==='All (5)').action();
 assert.equal(list.children.every(el=>el.tag==='details'&&!el.open),true);
 assert.equal(list.children[0].children[0].tag,'summary');
 list.children[0].open=true;
 all.find(el=>el.tag==='button'&&el.textContent==='At risk (1)').action();
 assert.deepEqual(list.children.map(el=>el.dataset.player),['2']);
 assert.equal(list.children[0].open,true);
 const refresh=all.find(el=>el.tag==='button'&&el.textContent==='Refresh');
 let resolve;next=()=>new Promise(r=>{resolve=r});
 refresh.action();api.invalidate();resolve({...payload,members:[]});
 await new Promise(r=>setImmediate(r));
 assert.equal(list.children[0].dataset.player,'2');
});
test('opening strategy prioritises actions and retains collapsible evidence state',()=>{
 const w=src.slice(src.indexOf('function renderOpeningStrategy('),src.indexOf('function renderTacticalWindows('));
 assert.match(w,/content.insertBefore\(risks,plan\)/);assert.match(w,/content.insertBefore\(actions,grid\)/);
 assert.match(w,/fs-opening-step-number/);
 assert.match(w,/openSections.has\(key\)/);
 assert.match(w,/querySelectorAll\('details\[data-opening-section\]'\)/);
 assert.match(w,/Detailed readiness and coverage/);
 assert.match(w,/Data sources and limitations/);
});

test('active war pins contribution and keeps targets and More reachable without widening permissions',()=>{
 const w=src.slice(src.indexOf('function renderWarWorkspace('),src.indexOf('let warResourceAttempt='));
 assert.ok(w.includes("['contribution',contributionView,'Contribution']"));
 assert.ok(w.includes("nav.insertBefore(more,sub)"));
 assert.ok(w.includes("grid-template-columns:repeat(2,minmax(0,1fr))"));
 assert.ok(w.includes("section.id==='enemy'||section.id==='skulls'"));
 assert.ok(w.includes("moreSummary.parentElement.open=false"));
 assert.ok(w.includes("view[0]==='memberContribution'&&personal&&mode==='war'"));
 assert.ok(w.includes("view[0]==='factionContribution'&&commandAllowed&&readinessAllowed"));
 const c=src.slice(src.indexOf('function renderWarContribution('),src.indexOf('// A war workspace is one task at a time.'));
 assert.ok(c.includes("memberScope?'?scope=members':all?'?scope=all':''"));
 assert.ok(c.includes("Charts & score reconciliation"));
 assert.ok(c.includes("About these figures"));
 assert.ok(c.includes("sort:all?'net':'earned'"));
 assert.doesNotThrow(()=>new Function(src));
});
