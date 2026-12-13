'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const engine=src.slice(src.indexOf('// BEGIN SEASONAL ENGINE\n')+'// BEGIN SEASONAL ENGINE\n'.length,src.indexOf('\nconst fsSeasonalObjectives'));
const helpers=src.slice(src.indexOf('function fsSeasonalContext('),src.indexOf('function fsSeasonalTiming('));
const build=verified=>new Function('verified',engine+'\n'+helpers+'\nreturn {fsSeasonalContext,fsSeasonalAllowed}')(verified);
const f=build(null);
test('seasonal access requires verified matching member, unexpired session and no war',()=>{
 const now=Date.parse('2026-12-02T23:00:00Z'),m={id:1},a={id:1,member:true},g={token:'test',expires:now+60000};
 assert.equal(f.fsSeasonalAllowed(m,a,g,false,now),true);
 assert.equal(f.fsSeasonalAllowed(m,a,g,true,now),false);
 assert.equal(f.fsSeasonalAllowed(m,{...a,id:2},g,false,now),false);
 assert.equal(f.fsSeasonalAllowed(m,a,{...g,expires:now},false,now),false);
 assert.equal(f.fsSeasonalAllowed(m,a,null,false,now),false);
});
test('calendar is provisional and rolls across the new year',()=>{
 assert.equal(f.fsSeasonalContext(Date.parse('2026-12-19T00:00:00Z')).phase,'awaiting-confirmation');
 assert.equal(f.fsSeasonalContext(Date.parse('2027-01-05T00:00:00Z')).event.year,2026);
 assert.equal(f.fsSeasonalContext(Date.parse('2027-06-01T00:00:00Z')).phase,'off-season');
});
test('only a confirmed valid server calendar activates the event',()=>{
 const now=Date.parse('2026-12-20T12:00:00Z'),startAt=Date.parse('2026-12-19T00:00:00Z'),endAt=Date.parse('2027-01-01T00:00:00Z');
 const event={id:'christmas',confirmed:true,startAt,endAt};
 assert.equal(build({eventCalendar:[event]}).fsSeasonalContext(now).phase,'active');
 for(const invalid of [{...event,confirmed:false},{...event,endAt:startAt},{...event,startAt:Date.parse('2026-11-01T00:00:00Z')}])
  assert.equal(build({eventCalendar:[invalid]}).fsSeasonalContext(now).phase,'awaiting-confirmation');
});
test('seasonal route returns before the server feature loader and war takes priority',()=>{
 assert.match(src,/if\(k==='seasonal'\)\{renderSeasonalPreparation\(featureBody,fresh\);return\}/);
 if(src.includes('function fsUiOptions(){')){if(src.includes('function fsUiLanding(')){assert.ok(src.includes("if(active&&activeFeature==='seasonal'){void fsUiGo(fsUiLanding(null),true);return;}"));assert.ok(src.includes("return {key:fsUiAllowed('@war')&&!(fsUiDashboardChoice?.context===context&&fsUiDashboardChoice.key==='@home')?'@war':'@home'}"));}else assert.ok(src.includes("if(active&&activeFeature==='seasonal'){void fsUiGo({key:'@war'});return;}"));assert.ok(src.includes("if(k==='@event_archive')return identity?.member===true&&!warWorkspaceActive()"));}else assert.ok(src.includes("if(active&&activeFeature==='seasonal'){usualWarView=false;renderFeatureAccess();return;}"));
 assert.ok(src.includes('factionstaxx-season-preparation-v1:'));
 assert.doesNotThrow(()=>new Function(src));
 assert.doesNotMatch(src,/[^\x00-\x7f]/);
});
