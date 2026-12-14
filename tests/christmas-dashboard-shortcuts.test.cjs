'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const section=src.split('// BEGIN CHRISTMAS DASHBOARD SHORTCUTS')[1].split('// END CHRISTMAS DASHBOARD SHORTCUTS')[0];
const shortcuts=new Function(section+'\nreturn fsCtDashboardShortcuts;')();
const m={done:3,globes:{owned:5,total:17}};
test('dashboard presents existing personal destinations without enabling helpers or leader access',()=>{
 const rows=shortcuts({phase:'active',event:{confirmed:true}},m);
 assert.equal(rows.length,6);assert.equal(rows[0].detail,'3/8 rewards recorded');
 assert.deepEqual(rows.map(x=>x.view),['rewards','tools','tools','tools','collection','goals']);
 assert.deepEqual(rows.filter(x=>x.target).map(x=>x.target),['locations','games','radar']);
 assert.ok(rows.find(x=>x.id==='radar').detail.includes('manual scans'));
});
test('unconfirmed and inactive event does not imply active reward availability',()=>{
 for(const context of [{phase:'active',event:{confirmed:false}},{phase:'preparation',event:{confirmed:true}},{phase:'review',event:{confirmed:true}}])assert.equal(shortcuts(context,m)[0].detail,'Reward journal and history');
});
test('shortcuts mount existing sections with guarded targets and no new network or gameplay',()=>{
 assert.ok(section.includes('if(fresh())open(item.view,item.target)'));
 assert.doesNotMatch(section,/\b(?:fetch|v3|fsReadTornUrl|setInterval|setTimeout|localStorage|dispatchEvent)\s*\(/);
 for(const key of ['locations','games','radar'])assert.ok(src.includes("dataset.ctToolDestination='"+key+"'"));
 const shell=src.slice(src.indexOf('function renderSeasonalPreparation('),src.indexOf('// END CHRISTMAS WORKSPACE'));
 assert.ok(shell.includes('if(selected===view&&current())fsCtRevealDashboardDestination(views.get(view),target)'));
 assert.ok(shell.includes('renderChristmasReadiness(section,active);renderChristmasVisibleRadar(section,active,true);renderChristmasManualAssistant(section,active)'));
 assert.ok(shell.includes('Advent, challenges, achievements & prizes'));
 assert.ok(shell.indexOf('renderChristmasDashboardShortcuts(section')<shell.indexOf('renderChristmasDailyGuide(section'));
 assert.ok(shell.indexOf('renderChristmasDailyGuide(section')<shell.indexOf('renderChristmasAdvent(extras'));
});

const reveal=new Function(section+'\nreturn fsCtRevealDashboardDestination;')();
function fixture({connected=true,hidden=false,detail=true,detailConnected=true,detailHidden=false,summary=true}={}){
 const calls=[];const heading={isConnected:true,focus:options=>calls.push(['summary focus',options])};
 const node={tagName:'DETAILS',isConnected:detailConnected,hidden:detailHidden,open:false,querySelector:key=>key==='summary'&&summary?heading:null,scrollIntoView:options=>calls.push(['detail scroll',options])};
 const root={isConnected:connected,hidden,querySelector:key=>{calls.push(['lookup',key]);return detail?node:null},focus:options=>calls.push(['section focus',options]),scrollIntoView:options=>calls.push(['section scroll',options])};
 return {root,node,calls};
}
test('targeted shortcut expands and focuses the visible details summary',()=>{
 const {root,node,calls}=fixture();
 assert.equal(reveal(root,'games'),true);assert.equal(node.open,true);
 assert.deepEqual(calls,[['lookup','[data-ct-tool-destination="games"]'],['summary focus',{preventScroll:true}],['detail scroll',{block:'nearest',inline:'nearest',behavior:'instant'}]]);
});
test('untargeted, invalid or unavailable destinations focus the selected section without querying invalid selectors',()=>{
 for(const [target,opts] of [[undefined,{}],['invalid"]',{}],['radar',{detail:false}],['radar',{detailHidden:true}],['radar',{detailConnected:false}]]){
  const {root,node,calls}=fixture(opts);
  assert.equal(reveal(root,target),true);assert.equal(root.tabIndex,-1);assert.equal(node.open,false);
  assert.deepEqual(calls.slice(-2),[['section focus',{preventScroll:true}],['section scroll',{block:'nearest',inline:'nearest',behavior:'instant'}]]);
  if(!['radar','games','locations'].includes(target))assert.equal(calls.length,2);
 }
});
test('hidden or detached workspace destination is ignored',()=>{
 for(const opts of [{connected:false},{hidden:true}]){
  const {root,node,calls}=fixture(opts);assert.equal(reveal(root,'games'),false);assert.equal(node.open,false);assert.deepEqual(calls,[]);
 }
 assert.equal(reveal(null,'games'),false);
});
test('missing details summary falls back to section focus and still reveals the target',()=>{
 const {root,node,calls}=fixture({summary:false});assert.equal(reveal(root,'locations'),true);assert.equal(node.open,true);assert.equal(root.tabIndex,-1);
 assert.deepEqual(calls.slice(-2),[['section focus',{preventScroll:true}],['detail scroll',{block:'nearest',inline:'nearest',behavior:'instant'}]]);
});

const disclosureModel=new Function(section+'\nreturn {capture:fsCtToolDisclosureState,restore:fsCtRestoreToolDisclosures};')();
function disclosureFixture(states={locations:true,games:false,radar:true}){
 const nodes=Object.fromEntries(Object.entries(states).map(([key,open])=>[key,{isConnected:true,tagName:'DETAILS',hidden:false,open}]));
 const root={isConnected:true,hidden:false,querySelector:selector=>nodes[selector.match(/"([^"]+)"/)?.[1]]||null};
 return {root,nodes};
}
test('only known visible tool disclosures are remembered and restored after rebuild',()=>{
 const first=disclosureFixture({locations:true,games:false,radar:true,other:true});
 assert.deepEqual(disclosureModel.capture(first.root),['locations','radar']);
 const rebuilt=disclosureFixture({locations:false,games:true,radar:false,other:true});
 disclosureModel.restore(rebuilt.root,disclosureModel.capture(first.root));
 assert.equal(rebuilt.nodes.locations.open,true);
 assert.equal(rebuilt.nodes.games.open,false);
 assert.equal(rebuilt.nodes.radar.open,true);
 assert.equal(rebuilt.nodes.other.open,true);
});
test('disconnected or hidden disclosure nodes are not captured or restored',()=>{
 const {root,nodes}=disclosureFixture();
 nodes.locations.hidden=true;nodes.radar.isConnected=false;
 assert.deepEqual(disclosureModel.capture(root),[]);
 disclosureModel.restore(root,['games','unknown']);
 assert.equal(nodes.locations.open,true);assert.equal(nodes.radar.open,true);assert.equal(nodes.games.open,true);
 root.hidden=true;assert.deepEqual(disclosureModel.capture(root),[]);
 disclosureModel.restore(root,[]);assert.equal(nodes.games.open,true);
 assert.deepEqual(disclosureModel.capture(null),[]);
});
test('invalid disclosure preferences reset known panels without touching unrelated controls',()=>{
 const {root,nodes}=disclosureFixture({locations:true,games:true,radar:true,other:true});
 disclosureModel.restore(root,{games:true});
 for(const key of ['locations','games','radar'])assert.equal(nodes[key].open,false);
 assert.equal(nodes.other.open,true);
});
test('mobile section navigation wraps, and tool view refresh preserves only disclosure state',()=>{
 const shell=src.slice(src.indexOf('function renderSeasonalPreparation('),src.indexOf('// END CHRISTMAS WORKSPACE'));
 assert.ok(shell.includes('repeat(auto-fit,minmax(min(100%,120px),1fr))'));
 assert.ok(shell.includes('min-height:44px;min-width:0;white-space:normal;overflow-wrap:anywhere'));
 assert.ok(shell.includes("pref.view='overview';pref.toolsOpen=[]"));
 assert.ok(shell.indexOf('pref.toolsOpen=fsCtToolDisclosureState(views.get(previous))')<shell.indexOf('node.hidden=id!==key'));
 assert.ok(shell.includes("['tools','goals','sharing','leadership'].includes(key)&&previous!==key&&views.has(key)"));
 assert.ok(shell.includes('renderChristmasManualAssistant(section,active);fsCtRestoreToolDisclosures(section,pref.toolsOpen)'));
});

const dashboardBlock=name=>src.split('// BEGIN CHRISTMAS '+name)[1].split('// END CHRISTMAS '+name)[0];
const personalDashboard=new Function(dashboardBlock('SESSION ANALYTICS')+dashboardBlock('PERSONAL GOALS')+'return fsCtPersonalDashboard')();
const dashboardNow=Date.parse('2026-12-22T12:00:00Z');
const dashboardRow=(id,at,value,cost,map='Town')=>({id,at,map,minutes:30,presents:1,chests:0,bucks:0,coupons:0,value,cost});
const dashboardCollection={globes:{owned:2},ornaments:{spawn:[],speed:[]}};
test('personal dashboard separates today from recorded season, excluding future and prior-season records',()=>{
 const rows=[dashboardRow('a',dashboardNow,0,0),dashboardRow('b',dashboardNow-86400000,100,150),dashboardRow('c',dashboardNow-86400000,200,null),dashboardRow('future',dashboardNow+1,999,0),dashboardRow('old',Date.parse('2025-12-22'),1000,0)];
 const d=personalDashboard(rows,{day:'2026-12-22',coupons:0},2026,dashboardNow,{targets:{globes:3,presents:2}},dashboardCollection);
 assert.deepEqual(d.today,{sessions:1,minutes:30,gross:0,net:0,valued:1,costed:1,hourly:0});
 assert.equal(d.season.sessions,3);assert.equal(d.season.gross,300);assert.equal(d.season.net,-50);assert.equal(d.season.costed,2);
 assert.equal(d.daily,0);assert.equal(d.met,1);assert.equal(d.targets.length,2);
 assert.deepEqual(d.best,{map:'Town',hourly:200,valued:3,sessions:3});
});
test('unknown earnings, missing daily history and small map samples are not treated as zero or ranked',()=>{
 const d=personalDashboard([dashboardRow('a',dashboardNow,100000,null),dashboardRow('b',dashboardNow,100000,null),dashboardRow('c',dashboardNow,null,null)],{},2026,dashboardNow,{targets:{}},dashboardCollection);
 assert.equal(d.season.net,null);assert.equal(d.best,null);assert.equal(d.mapCount,1);assert.equal(d.daily,null);assert.equal(d.recordedDays,0);
 const empty=personalDashboard([],{},2026,dashboardNow,{targets:{}},dashboardCollection);
 assert.equal(empty.today.gross,null);assert.equal(empty.today.net,null);assert.equal(empty.best,null);
});
test('overview provides a guarded shortcut to the existing map comparison without network access',()=>{
 const shell=src.slice(src.indexOf('function renderSeasonalPreparation('),src.indexOf('// END CHRISTMAS WORKSPACE'));
 assert.ok(shell.includes('personal.targets.filter(row=>!row.met)'));
 assert.ok(shell.includes("if(current()&&selected==='rewards')views.get('rewards')?.dispatchEvent(new Event('fs:ct-open-map-performance'))"));
 assert.ok(src.includes("parent.addEventListener('fs:ct-open-map-performance',()=>{"));
 assert.doesNotMatch(dashboardBlock('PERSONAL GOALS'),/\b(?:fetch|fsReadTornUrl|setInterval|setTimeout|localStorage)\s*\(/);
});

test('quick priorities open daily controls or the session editor without marking a reward',()=>{
 const model=new Function(dashboardBlock('QUICK PRIORITIES')+'return fsChristmasQuickPriorities')();
 const m={rewards:{coupons:2,santa:false,wheel:true,present:false}};
 const rows=model('active',m);
 assert.deepEqual(rows.map(r=>r.label),['Prize coupons','Santa gift','Pick Your Present','Log completed loot session']);
 assert.equal(rows.at(-1).target,'session');
 assert.ok(rows.slice(0,-1).every(r=>r.target===undefined));
 assert.equal(model('ending',{rewards:{coupons:5,santa:true,wheel:true,present:true}})[0].label,'Daily rewards complete');
 assert.ok(model('review',m).every(r=>r.target===undefined));
 const shell=src.slice(src.indexOf('function renderSeasonalPreparation('),src.indexOf('// END CHRISTMAS WORKSPACE'));
 assert.ok(shell.includes("current()&&selected===p.view&&p.view==='rewards'&&['active','ending'].includes(fsSeasonalContext().phase)"));
 assert.ok(shell.includes("p.target==='session'?'fs:ct-open-session':'fs:ct-open-daily-rewards'"));
});
test('daily controls precede evidence and guarded navigation only focuses and scrolls',()=>{
 const start=src.indexOf('function renderSeasonalSessions(');
 const section=src.slice(start,src.indexOf('const journalFilters=',start));
 assert.ok(section.indexOf("daily.dataset.ctDailyDay=fsCtDay()")<section.indexOf('renderChristmasRewardEvidence(card,fresh)'));
 const listener=section.slice(section.indexOf("parent.addEventListener('fs:ct-open-daily-rewards'"),section.indexOf('renderChristmasRewardEvidence(card,fresh)'));
 assert.ok(listener.includes('if(!fresh()||!daily.isConnected||daily.hidden)return;'));
 assert.ok(listener.includes('daily.focus({preventScroll:true})'));
 assert.doesNotMatch(listener,/changeDaily\(|fsEventScheduleSync\(|localStorage|\.click\(/);
 let handler,active=true;const calls=[];
 const parent={addEventListener:(name,fn)=>{assert.equal(name,'fs:ct-open-daily-rewards');handler=fn}};
 const daily={isConnected:true,hidden:false,focus:opts=>calls.push(['focus',opts]),scrollIntoView:opts=>calls.push(['scroll',opts])};
 new Function('parent','fresh','daily',listener)(parent,()=>active,daily);
 active=false;handler();active=true;daily.hidden=true;handler();daily.hidden=false;daily.isConnected=false;handler();
 assert.deepEqual(calls,[]);
 daily.isConnected=true;handler();
 assert.equal(daily.tabIndex,-1);assert.deepEqual(calls,[['focus',{preventScroll:true}],['scroll',{block:'nearest',inline:'nearest',behavior:'instant'}]]);
});
