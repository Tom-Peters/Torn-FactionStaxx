'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const src=require('./support/readable-bundle.cjs').readReadableBundle();
function between(start,end){const a=src.indexOf(start),b=src.indexOf(end,a);assert(a>=0&&b>a);return src.slice(a,b);}
test('main directory groups every existing route once and filters permissions',()=>{
 const declarations=between('const fsUiGroups=[','let fsUiRoute=');
 const options=between('function fsUiOptions(){','function fsUiCombatId(');
 const build=new Function('fsUiAllowed',declarations+options+';return {groups:fsUiGroups,labels:fsUiLabels,options:fsUiOptions()}');
 const all=build(()=>true),keys=all.groups.flatMap(([,routes])=>routes);
 const expected=['circle_home','objectives','stats_all','circle_member','personal','leaderboard','@war','reports','development','circle_development','my_oc','circle_oc','circle_resources','competitions','seasonal','@event_archive','circle_summary','war_history','manage_faction','case_management','@settings'];
 assert.deepEqual([...keys].sort(),expected.sort());
 assert.equal(new Set(keys).size,keys.length);
 assert.deepEqual(all.groups.find(([name])=>name==='Organised crime')[1],['my_oc','circle_oc']);
 assert.equal(all.labels['@settings'],'Settings');
 const limited=build(k=>['objectives','my_oc','@settings'].includes(k));
 assert.deepEqual(limited.options.flatMap(([,routes])=>routes),['objectives','my_oc','@settings']);
});
test('home puts actionable briefing and shortcuts ahead of the calendar and shares directory vocabulary',()=>{
 const home=between('function fsUiDrawHome(){','// END DASHBOARD HOME RENDERER');
 assert(home.indexOf('Faction briefing')<home.indexOf('fsHubPaintHomeTools(shortcuts)'));
 assert(home.indexOf('fsHubPaintHomeTools(shortcuts)')<home.indexOf('renderPersonalTornCalendar('));
 assert(home.indexOf('renderPersonalTornCalendar(')<home.indexOf('Open in Torn'));
 const shortcuts=between('function fsHubPaintHomeTools(host){','// END DASHBOARD HOME RENDERER');
 assert(shortcuts.includes("draw('Quick tools',routes.quick)"));
 assert(shortcuts.includes('button(labels[key]||fsUiLabels[key],grid'));
 assert(shortcuts.includes("if(fsUiValid()&&fsUiRoute?.key==='@home'&&fsUiAllowed(key))void fsUiGo({key})"));
});
test('Settings omits irrelevant related shortcuts without removing permitted routes elsewhere',()=>{
 const source=between('function fsUiDrawRelatedStrip(','function fsUiShowRelated(');
 const make=(tag,label,parent)=>{const node={tag,label,attrs:{},setAttribute(k,v){this.attrs[k]=v}};parent.children.push(node);return node;};
 const button=(label,parent,fn)=>{const node=make('button',label,parent);node.click=fn;return node;};
 const draw=new Function('make','button','fsUiRelatedRoutes','fsUiRelatedLabel',source+';return fsUiDrawRelatedStrip')(make,button,()=>[{key:'manage_faction'},{key:'personal'}],r=>r.key);
 const host={children:[],hidden:false,replaceChildren(){this.children=[]}};
 draw(host,{key:'@settings'},()=>{},()=>true);assert(host.hidden);assert.equal(host.children.length,0);
 const opened=[];draw(host,{key:'personal'},r=>opened.push(r.key),r=>r.key==='personal');assert(!host.hidden);assert.equal(host.children.length,2);host.children[1].click();assert.deepEqual(opened,['personal']);
});
test('compact navigation retains full accessible names despite abbreviated visible labels',()=>{
 const nav=between('function fsUiPaintNav(){','// END CORE NAVIGATION MAIN RENDERER');
 assert(nav.includes("make('span','Tools',search,'fs-nav-label')"));
 assert(nav.includes("search.setAttribute('aria-label','All tools')"));
 assert(nav.includes("addNavigationIcon(notifications,'nav_bell','Alerts')"));
 assert(nav.includes("notifications.setAttribute('aria-label','Notifications')"));
});
test('hourly activity peak remains high contrast with readable text',()=>{
 const section=src.slice(src.indexOf('Physical PDA readability:'));
 const color=section.match(/rgba\((\d+),(\d+),(\d+),var\(--fs-hour-intensity/).slice(1).map(Number);
 const mix=color.map((channel,i)=>Math.round(channel*.82+[25,25,31][i]*.18));
 const luminance=rgb=>rgb.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
 const ratio=(luminance([229,226,235])+.05)/(luminance(mix)+.05);
 assert(ratio>=4.5,'Peak contrast '+ratio);
});

test('personal activity groups related details without changing evidence filters or hidden preferences',()=>{
 const start=src.indexOf('function renderActivityDashboard(');assert(start>=0);const end=src.indexOf('return evidence;',start);assert(end>start);const dashboard=src.slice(start,end+16); 
 assert(dashboard.includes("make('h3','Activity details',evidence"));
 assert(dashboard.includes("make('label','Activity type',detail"));
 assert(dashboard.includes("extra.hidden=!memberPref('extraActivity')"));
 assert(dashboard.includes("detail.hidden=!memberPref('timeline')"));
 assert(dashboard.includes("return evidence;"));
 const dispatch=between("if(k==='personal'){","}else if(k==='objectives')");
 assert(dispatch.includes("fsVisualDetails(activityDetails,'Items used')"));
 assert(dispatch.includes("make('h3','Training & battle stats',training"));
 assert(dispatch.includes("gymDetail.hidden=historyYesterday"));
 assert(dispatch.includes("c.hidden=historyYesterday"));
 assert(dispatch.includes("make('h3','Data & privacy',privacy"));
 assert(dispatch.includes("renderCompetitionHome(output,auth,fresh)"));
});
test('competition home avoids empty expandable queues while retaining pending and active results',()=>{
 const start=src.indexOf('async function renderCompetitionHome(');assert(start>=0);
 const home=src.slice(start,start+10000);
 assert(home.includes("if(!queue.length&&!openLanes.length){make('p','No active or upcoming competitions.'"));
 assert(home.includes("const upcoming=queue.length?fsVisualDetails("));
 assert(home.includes("if(pendingCount)"));
});

test('decorated disclosure preserves the native summary and isolates live label changes',()=>{
 const start=src.indexOf('function fsDecorateDisclosure(');assert(start>=0);
 const end=src.indexOf('\n}',start)+2;
 const icon={type:'icon',hidden:true};
 const summary={textContent:'Activity timeline',children:[],classList:{add(c){this.value=c}},replaceChildren(){this.children=[]}};
 const make=(tag,text,host,cls)=>{const n={tag,textContent:text,cls};host.children.push(n);return n};
 const decorate=new Function('make','fsControlIcon',src.slice(start,end)+';return fsDecorateDisclosure')(make,(n,key)=>{assert.equal(key,'chart');n.children.push(icon)});
 const label=decorate({querySelector:q=>{assert.equal(q,':scope > summary');return summary}},'chart');
 assert.equal(summary.classList.value,'fs-disclosure-trigger');assert.equal(label.textContent,'Activity timeline');
 label.textContent='Activity timeline / 101 captured';assert.deepEqual(summary.children,[icon,label]);
});

test('faction palette is route scoped and actionable metrics are distinguished from passive metrics',()=>{
 assert(src.includes('output.dataset.fsWorkspace=k'));
 const start=src.indexOf('Faction workspace visual roles:');assert(start>=0);
 const css=src.slice(start,src.indexOf('\n',start));
 for(const route of ['circle_home','stats_all','circle_development','circle_resources','circle_oc','manage_faction','leaderboard','case_management'])assert(css.includes('[data-fs-workspace='+route+']'));
 for(const route of ['war','reports'])assert(!css.includes('[data-fs-workspace='+route+']'));
 assert(css.includes('button.fs-metric-card'));
 assert(css.includes('aria-pressed=true'));
 assert(src.includes("const overviewSummary=fsDecorateDisclosure(overview,'dashboard')"));
 assert(src.includes('overviewSummary.textContent=liveSnapshot'));
});
