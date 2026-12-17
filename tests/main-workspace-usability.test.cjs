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
 assert(home.indexOf('Faction briefing')<home.indexOf('Quick tools'));
 assert(home.indexOf('Quick tools')<home.indexOf('renderPersonalTornCalendar('));
 assert(home.indexOf('renderPersonalTornCalendar(')<home.indexOf('Open in Torn'));
 assert(home.includes('button(labels[key]||fsUiLabels[key],grid'));
 assert(home.includes('if(fsUiAllowed(key))void fsUiGo({key})'));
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
