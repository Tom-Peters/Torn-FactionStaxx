'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const manager=src.slice(src.indexOf('function renderCompetitions('),src.indexOf('function featureRoute('));
const warWorkspace=src.slice(src.indexOf('function renderWarCompetitionWorkspace('),src.indexOf('function warWorkspaceSections('));
test('war competition overview offers a safe manual recalculate action',()=>{
 assert.match(manager,/button\('Refresh leaderboard',controls/);
 assert.match(manager,/type:'refresh_leaderboard',id:current\.id,post/);
 assert.match(manager,/if\(!fresh\(\)\|\|!warOnly\|\|!canManage\|\|!current\|\|current\.status!=='active'\|\|busy\)return/);
 assert.match(manager,/Recalculates verified scores from collected attack logs/);
 assert.match(manager,/data\.standingsByCompetition\[current\.id\]=preview/);
});
test('leaders can post to Discord with confirmation and a two-minute limit',()=>{
 assert.match(manager,/button\('Refresh and post leaderboard'/);
 assert.match(manager,/confirm\('Post the latest ranked-war leaderboard in the faction Discord channel\?'\)/);
 assert.match(manager,/requestWarLeaderboard\(true,post\)/);
 assert.match(manager,/Next Discord post in /);
 assert.match(manager,/Shared 2-minute cooldown|2-minute shared cooldown/);
});
test('new view does not change normal gym competition route or war-only access',()=>{
 assert.match(warWorkspace,/allowedFeature\('competitions'\)/);
 assert.match(manager,/if\(warOnly&&canManage&&current\?\.status==='active'\)/);
 assert.match(manager,/if\(warOnly\)\{\s*make\('h3','Ranked-war Discord bot'/);
 assert.match(src,/if\(k==='competitions'\)\{renderCompetitions\(output,data,me,auth,fresh\);return\}/);
 assert.doesNotThrow(()=>new Function(src));
});
