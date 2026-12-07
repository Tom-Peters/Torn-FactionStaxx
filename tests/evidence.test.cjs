const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'../FactionStaxx.user.js'),'utf8');
const section=source.slice(source.indexOf('function statEvidence('),source.indexOf('function renderGrowth('));
const {statEvidence,observedStatChanges,trainingPattern,trainingCoverage}=new Function(section+'return {statEvidence,observedStatChanges,trainingPattern,trainingCoverage}')();
test('PDA source and document wrapper parse',()=>{assert.doesNotMatch(source,/[\u2018\u2019\u201c\u201d]/);assert.doesNotThrow(()=>new Function(source));assert.doesNotThrow(()=>new Function('if(!window.__pdaOnce){(function(){'+source+'}())}'))});
test('stat freshness distinguishes missing, future, fresh, delayed and stale',()=>{const now=Date.UTC(2026,10,29,18);for(const [minutes,key] of [[0,'fresh'],[45,'fresh'],[46,'delayed'],[1440,'delayed'],[1441,'stale'],[-1,'unknown']])assert.equal(statEvidence({total:100,at:now-minutes*60000},now).key,key);assert.equal(statEvidence(null,now).key,'unknown')});
test('per-stat growth needs two verified timestamps and preserves unknown components',()=>{const first={at:1,total:10,strength:2,defense:2,speed:3,dexterity:3},last={at:2,total:16,strength:4,defense:2,speed:5,dexterity:5},data={firstAt:1,lastAt:2,history:[{first,last}]};assert.deepEqual(observedStatChanges(data),{strength:2,defense:0,speed:2,dexterity:2});assert.equal(observedStatChanges({...data,lastAt:1}),null);delete last.speed;assert.equal(observedStatChanges(data).speed,null)});

test('training streak respects missing days, range and incomplete today',()=>{
 const D=86400,today=20*D;
 const rows=[[0,null],[-1,40],[-2,10],[-4,20],[-5,0],[-9,50]].map(([offset,gym])=>({day:today+offset*D,gym,recorded:true}));
 assert.deepEqual(trainingPattern(rows,today,7),{observed:4,trained:3,streak:2,last:today-D});
 rows[0].trains=1;
 assert.equal(trainingPattern(rows,today,7).streak,3);
 assert.equal(trainingPattern([],today,7).last,null);
});

test('inactivity evidence excludes today and cannot treat missing counters as zero',()=>{
 const D=86400,today=20*D;
 const day=(offset,gym,trains,recorded=true)=>({day:today+offset*D,gym,trains,recorded});
 const rows=[day(0,0,0),day(-1,0,0),day(-2,0,0),day(-3,0,null),day(-4,20,null),day(-5,0,0,false),day(-6,0,0),day(-7,0,0)];
 assert.deepEqual(trainingCoverage(rows,today,7),{zeroRun:2,unknown:2,zero:3,completed:6});
 assert.deepEqual(trainingCoverage([],today,7),{zeroRun:0,unknown:6,zero:0,completed:6});
 assert.equal(trainingCoverage([day(0,0,0),day(-1,0,null)],today,7).zeroRun,0);
 assert.equal(trainingCoverage([day(-1,0,0),day(-1,25,1)],today,7).zeroRun,0);
});
test('briefing comparison safely renders missing weekly metrics',()=>{
 const fn=source.slice(source.indexOf('function renderBriefingComparison('),source.indexOf('function renderGrowth('));
 const make=(tag,text,parent,cls)=>{const n={tag,text,cls,style:{},children:[]};if(parent)parent.children.push(n);return n};
 const fmt=n=>Number.isFinite(n)?String(n):'unknown';
 const render=new Function('make','fmt',fn+'return renderBriefingComparison')(make,fmt);
 const out=make('div'),card=render(out,{players:10,totals:{gym:{value:0,known:4}}},{totals:{gym:{value:100,days:2}}});
 const rows=card.children[0].children[1].children;
 assert.equal(rows.length,8);
 assert.equal(rows[0].children[1].children[0].text,'0');
 assert.equal(rows[0].children[1].children[1].text,'4/10 players');
 assert.equal(rows[0].children[2].children[1].text,'2/7 days');
 assert.equal(rows[1].children[2].children[0].text,'unknown');
});

test('actual log gain display preserves unavailable values and keeps snapshots separate',()=>{
 const fn=source.slice(source.indexOf('function renderLoggedGains('),source.indexOf('function renderGrowth('));
 const make=(tag,text,parent,cls)=>{const n={tag,text,cls,style:{},children:[],classList:{add(){}}};Object.defineProperty(n,'lastChild',{get(){return n.children.at(-1)}});if(parent)parent.children.push(n);return n};
 const fmt=n=>Number.isFinite(n)?String(n):'unknown',featureCard=(p,l,v)=>{const c=make('div',l,p);make('strong',v,c);return c};
 const render=new Function('make','fmt','featureCard','stamp','tctDate',fn+'return renderLoggedGains')(make,fmt,featureCard,String,String);
 assert.equal(render(make('div'),null).children[1].text,'No captured gains');
 const c=render(make('div'),{total:123.5,gains:{strength:123.5,defense:0,speed:0,dexterity:0},sessions:2});
 assert.equal(c.children[1].text,'+123.5');
 assert.match(source,/gymLogConsent:gymConsentFor\(memberId\)/);
 assert.match(source,/Snapshot comparison \(net change only\)/);
});

test('default gym sharing remembers an explicit opt-out',()=>{
 const fn=source.slice(source.indexOf('const gymChoice='),source.indexOf('const activityConsentFor='))+source.slice(source.indexOf('function chooseDefaultGymSharing('),source.indexOf('async function toggleGymConsent('));
 const map=new Map();let prompts=0,answer=false;
 const localStorage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
 const api=new Function('localStorage','confirm',fn+'return {chooseDefaultGymSharing,gymConsentFor}')(localStorage,()=>{prompts++;return answer});
 api.chooseDefaultGymSharing(1);assert.equal(api.gymConsentFor(1),false);answer=true;api.chooseDefaultGymSharing(1);assert.equal(prompts,1);assert.equal(api.gymConsentFor(1),false);
 api.chooseDefaultGymSharing(2);assert.equal(api.gymConsentFor(2),true);
});
test('development review identifies actions and does not label missing evidence as failure',()=>{
 const fn=source.slice(source.indexOf('function renderDevelopment('),source.indexOf('function renderLoggedGains('));
 const make=(tag,text,parent,cls)=>{const n={tag,text,cls,dataset:{},style:{setProperty(k,v){this[k]=v}},children:[],insertBefore(child,before){this.children.splice(this.children.indexOf(child),1);this.children.splice(this.children.indexOf(before),0,child)}};if(parent)parent.children.push(n);return n};
 const featureCard=(p,l,v)=>make('div',l+': '+v,p),link=(name,url,p)=>make('a',name,p);
 const a=source.indexOf('function warVisualMeasure('),b=source.indexOf('\nfunction ',a+1);
 const render=new Function('make','featureCard','link','fmt','tctDate','phaseName','showAbsenceApprovals',source.slice(a,b)+'\n'+fn+'\nreturn renderDevelopment')(make,featureCard,link,String,String,String,false);
 const out=make('div');render(out,{day:0,phase:'peace',members:[{id:2,name:'Member',score:null,coverage:50,actions:[{priority:'high',text:'Review missed energy refill',actual:0,target:1}]}]});
 assert.match(JSON.stringify(out),/Review missed energy refill/);assert.match(JSON.stringify(out),/Unscored/);
});

test('gym sync health distinguishes stale, pending, blocked and missing evidence',()=>{
 const fn=source.slice(source.indexOf('function gymHealthLabel('),source.indexOf('function renderDevelopment('));
 const label=new Function(fn+'return gymHealthLabel')();
 const now=2*86400000;
 assert.equal(label(null,now).key,'missing');
 assert.equal(label({status:'captured',at:now},now).key,'captured');
 assert.equal(label({status:'captured',at:now-86400001},now).key,'stale');
 assert.equal(label({status:'history_pending',at:now},now).key,'partial');
 assert.equal(label({status:'pagination_blocked',at:now},now).key,'attention');
 assert.equal(label({status:'selection_denied',at:now},now).label,'Log selection denied');
});

test('full-screen workspace has explicit open state, close and scroll restoration',()=>{assert.match(source,/data-open="true"/);assert.match(source,/height:100dvh/);assert.match(source,/document.body.style.overflow=priorBodyOverflow/);assert.match(source,/phaseName/)});

test('phase recommendation preserves war, recovery, absence and missing evidence boundaries',()=>{
 const fn=source.slice(source.indexOf('function phaseRecommendation('),source.indexOf('let recommendationAt='));
 const recommend=new Function('showAbsenceApprovals',fn+'return phaseRecommendation')(false);
 assert.match(recommend('war',['skull'],{current:100},null,null).title,/Black Skull/);
 assert.match(recommend('training',[],{current:100},{strength:1,defense:2,speed:3,dexterity:4},{fields:[{key:'gym',actual:20,target:750,met:false}]}).detail,/Lowest recorded stat: strength/);
 assert.equal(recommend('training',[],null,null,{absent:true}).title,'Objectives paused');
 const withAbsences=new Function('showAbsenceApprovals',fn+'return phaseRecommendation')(true);assert.equal(withAbsences('training',[],null,null,{absent:true}).title,'Approved absence');
 assert.equal(recommend('unknown',[],null,null,null).title,'Verify faction phase');
 assert.match(recommend('recovery',[],null,null,null).title,/Recover/);
});

test('planned phase countdown shows elapsed schedules as unavailable',()=>{
 const fn=source.slice(source.indexOf('function phaseCountdown('),source.indexOf('function phaseRecommendation('));
 const countdown=new Function('phaseName',fn+'return phaseCountdown')(String);
 assert.equal(countdown({phase:'war',at:60000},0),'war in 1m (planned)');
 assert.equal(countdown({phase:'war',at:60000},60000),'');
 assert.equal(countdown(null,0),'');
});
test('leadership workspace is permission-gated and exposes all planning controls',()=>{
 assert.match(source,/\['manage_faction','Overview'\]/);
 assert.match(source,/manage_faction:'admin'/);
 assert.match(source,/const route=featureRoute\(k\)/);
 assert.match(source,/if\(!allowedFeature\(k\)\)\{clearFeatureAccess\(\);return\}/);
 for(const operation of ['weekly_phases','role_settings','role_targets','member','absence'])assert.ok(source.includes(operation));
});


test('development priorities count verified misses, not unknown days',()=>{
 const fn=source.slice(source.indexOf('function developmentPriorities('),source.indexOf('function renderWeeklySummary('));
 const {developmentPriorities,nextStatMilestone,developmentAdvice}=new Function(fn+'return {developmentPriorities,nextStatMilestone,developmentAdvice}')();
 const priorities=developmentPriorities({fields:{gym:{label:'Gym energy',missed:2,met:1,unknown:4},energyRefill:{label:'Energy refill',missed:1,unknown:6},nerve:{label:'Nerve',missed:0,unknown:7}}});
 assert.deepEqual(priorities.map(p=>[p.key,p.priority]),[['gym','priority'],['energyRefill','review']]);
 assert.deepEqual(developmentPriorities(null),[]);
 assert.match(developmentAdvice('gym'),/training phase/);
 assert.equal(nextStatMilestone({baseline:null,daily:100}),null);
 assert.deepEqual(nextStatMilestone({baseline:1000000,daily:10000}),{target:2000000,remaining:1000000,progress:50,days:100});
 assert.equal(nextStatMilestone({baseline:1000,daily:null}).days,null);
 assert.equal(nextStatMilestone({baseline:1000,daily:0}).days,null);
 assert.equal(nextStatMilestone({baseline:1000,daily:10}).target,2000);
});
test('weekly report preserves missing counts and does not hide excluded days',()=>{
 const fn=source.slice(source.indexOf('function renderWeeklySummary('),source.indexOf('function renderMemberDevelopment('));
 const make=(tag,text,parent,cls)=>{const n={tag,text,cls,style:{},children:[]};if(parent)parent.children.push(n);return n};
 const fmt=n=>Number.isFinite(n)?String(n):'unknown';
 const helpers=source.slice(source.indexOf('function fsVisualDetails('),source.indexOf('\n',source.indexOf('function fsVisualDetails(')));
 const explanation=source.includes('function fsUiExplain(')?source.slice(source.indexOf('function fsUiExplain('),source.indexOf('function fsReadableNotes(')):' ';
 const render=new Function('make','fmt','stamp',helpers+'\n'+explanation+'\n'+fn+'return renderWeeklySummary')(make,fmt,n=>new Date(n).toISOString());
 const card=render(make('div'),{week:{start:0,end:604800000}},[{name:'Missing',weekly:{}},{name:'Review',weekly:{met:1,missed:2,unknown:1,unverified:1,excluded:3}}]);
 const roster=card.children.find(c=>c.tag==='details');assert.ok(roster);const table=roster.children.find(c=>c.tag==='table');const rows=table.children.find(c=>c.tag==='tbody').children;
 assert.deepEqual(rows[0].children.map(c=>c.text),['Review','1','2','2','3']);
 assert.deepEqual(rows[1].children.map(c=>c.text),['Missing','unknown','unknown','—','unknown']);
 assert.match(source,/admin\?view=development/);
});

test('goal card distinguishes unknown evidence and overdue target',()=>{
 const fn=source.slice(source.indexOf('function renderGoalCard('),source.indexOf('function renderTrendWeeks('));
 const make=(tag,text,parent,cls)=>{const n={tag,text,cls,style:{},children:[]};if(parent)parent.children.push(n);return n};
 const fmt=n=>Number.isFinite(n)?String(n):'unknown';
 const track=source.slice(source.indexOf('function fsVisualTrack('),source.indexOf('function fsVisualBars('));
 const create=(...args)=>{const n=make(...args);n.dataset={};n.setAttribute=()=>{};return n};
 const featureCard=(p,l,v)=>{const c=create('div',l,p);create('strong',v,c);return c};
 const render=new Function('make','fmt','tctDate','featureCard',track+fn+'return renderGoalCard')(create,fmt,String,featureCard);
 const root=make('div');render(root,{days:30,target:1000,status:'unknown',progress:null,eta:null,due:123});
 assert.match(JSON.stringify(root),/Awaiting verified stats/);
 assert.match(JSON.stringify(root),/"known":"false"/);
 render(root,{days:60,target:1000,status:'overdue',progress:40,remaining:600,eta:20,due:123});
 assert.match(JSON.stringify(root),/Past due/);assert.match(JSON.stringify(root),/"width":"40%"/);
});
test('leadership alerts are permission gated, throttled and use verified server evidence',()=>{
 assert.match(source,/function developmentAlertAllowed\(\)/);
 assert.match(source,/verified\?\.groups\?\.includes\('leadership'\)/);
 assert.match(source,/Date\.now\(\)-developmentAlertAt<15\*60000/);
 assert.match(source,/epoch!==connectionEpoch\|\|session\?\.token!==auth/);
 assert.match(source,/type:'development_goal'/);
 assert.match(source,/Four-week performance trend/);
 assert.match(source,/28-day captured gym gains/);
});

test('efficiency display does not label partial evidence as poor performance',()=>{
 const fn=source.slice(source.indexOf('function renderEfficiency('),source.indexOf('function renderAttention('));
 function extract(name){const i=source.indexOf('function '+name+'('),j=source.indexOf('\nfunction ',i+1);return source.slice(i,j);}
 const make=(tag,text,parent,cls)=>{const n={tag,text,cls,style:{setProperty(k,v){this[k]=v}},dataset:{},children:[],setAttribute(k,v){this[k]=v}};if(parent)parent.children.push(n);return n};
 const fmt=n=>Number.isFinite(n)?String(n):'unknown';
 const render=new Function('make','fmt',extract('fsVisualTrack')+'\n'+extract('fsVisualBars')+'\n'+extract('warVisualMeasure')+'\n'+fn+'return renderEfficiency')(make,fmt);
 const root=make('div');render(root,{ratio:.5,matched:2,sessions:5,comparable:false,actual:20,expected:40});
 assert.match(JSON.stringify(root),/Partial evidence/);assert.doesNotMatch(JSON.stringify(root),/sx-warn/);
 assert.match(JSON.stringify(root),/"--ring-colour":"#94a3b8"/);
 const other=make('div');render(other,{ratio:.5,matched:5,sessions:5,comparable:true});assert.match(JSON.stringify(other),/sx-warn/);
 assert.match(JSON.stringify(other),/"--ring-colour":"#fbbf24"/);
 const unknown=make('div');render(unknown,{matched:0,sessions:5,comparable:false});
 assert.match(JSON.stringify(unknown),/"known":"false"/);
});
test('development tabs and compact alert route are wired',()=>{
 assert.match(source,/admin\?view=attention/);
 assert.match(source,/Use suggested target/);
 assert.match(source,/type:'faction_growth_goal'/);
 assert.match(source,/Leadership attention centre/);
 assert.match(source,/Monthly faction performance/);
});

test('training plans suppress energy advice in war and show active estimates',()=>{
 const fn=source.slice(source.indexOf('function renderTrainingPlan('),source.indexOf('function renderLeadershipHome('));
 const make=(tag,text,parent,cls)=>{const n={tag,text,cls,style:{},children:[]};if(parent)parent.children.push(n);return n};
 const fmt=n=>Number.isFinite(n)?String(n):'Unknown';
 const render=new Function('make','fmt','featureCard','showAbsenceApprovals',fn+'return renderTrainingPlan')(make,fmt,(p,l,v)=>make('div',l+': '+v,p),false);
 const paused=make('div');render(paused,{days:30,target:1000,state:'paused',dailyEnergy:500});assert.match(JSON.stringify(paused),/Training paused/);assert.doesNotMatch(JSON.stringify(paused),/Estimated gym E/);
 const active=make('div');render(active,{days:30,daysRemaining:10,target:1000,state:'active',dailyGain:100,dailyEnergy:50});assert.match(JSON.stringify(active),/Days remaining: 10/);assert.match(JSON.stringify(active),/Estimated gym E\/day: 50/);
});
test('leadership defaults to Home and uses the scoped overview endpoint',()=>{
 assert.match(source,/admin\?view=home/);
 assert.match(source,/show\('Home',drawHome\)/);
 assert.match(source,/function renderLeadershipHome/);
 assert.match(source,/Open attention centre/);
});

test('Inner Circle starts in a permitted section for the verified player',()=>{
 const code=source.slice(source.indexOf('function innerCircleMember('),source.indexOf('function renderFeatureAccess('));
 const choose=new Function('verified','identity','localStorage','available',code+'return innerCircleStart(available)');
 const player={id:12,groups:['inner_circle']},identity={id:12};
 const prefs={getItem:key=>key==='factionstaxx-circle-start-12'?'reports':null};
 assert.equal(choose(player,identity,prefs,[['stats_all'],['reports']]),'reports');
 assert.equal(choose(player,identity,prefs,[['stats_all']]),'stats_all');
 assert.equal(choose(player,{id:13},prefs,[['reports']]),null);
 assert.equal(choose({...player,groups:['member']},identity,prefs,[['reports']]),null);
});

test('profile contribution chart preserves unknown, recorded zero and TCT date bounds',()=>{
 const fn=source.slice(source.indexOf('function fsProfileDailyRows('),source.indexOf('function fsProfileContributionChart('));
 const rows=new Function(fn+'return fsProfileDailyRows')();const day=86400*20000;
 const data=[{day,recorded:true,gym:0},{day:day-86400,recorded:false,gym:90},{day:day-172800,recorded:true,gym:55},{day:day-259200,recorded:true,gym:10}];
 assert.deepEqual(rows(data,day,3,'gym'),[{day:(day-172800)*1000,value:55},{day:(day-86400)*1000,value:null},{day:day*1000,value:0}]);
 assert.deepEqual(rows(data,day,3,'warE').map(r=>r.value),[null,null,null]);
});
