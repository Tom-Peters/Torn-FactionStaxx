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
