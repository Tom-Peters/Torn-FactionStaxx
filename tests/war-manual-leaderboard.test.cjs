'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const src=require('./support/readable-bundle.cjs').readReadableBundle();
const manager=src.slice(src.indexOf('function renderCompetitions('),src.indexOf('function featureRoute('));
const warWorkspace=src.slice(src.indexOf('function renderWarCompetitionWorkspace('),src.indexOf('function warWorkspaceSections('));
test('war competition overview offers a safe manual recalculate action',()=>{
 assert.match(manager,/button\('Refresh leaderboard',controls/);
 assert.match(manager,/type:'refresh_leaderboard',id:current\.id,post/);
 assert.match(manager,/if\(!fresh\(\)\|\|!warOnly\|\|!canManage\|\|!current\|\|current\.status!=='active'\|\|busy\)return/);
 assert.match(manager,/Recalculates verified scores from collected attack logs/);
 assert.match(manager,/data\.standingsByCompetition\[requested\]=board/);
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

function refreshFixture(mode='ok'){
 const rows=n=>Array.from({length:n},(_,i)=>({id:i+1,rank:i+1,score:30-i}));
 const member={id:12,permissions:['reports','targets']},war={id:'war',status:'active',metric:'ranked_war'};
 const board=asOf=>({competitionId:war.id,asOf,rankings:rows(12),mine:rows(12)[mode==='wrong-owner'&&asOf===300?10:11],unrankedCount:0});
 const initial=board(200),gym={competitionId:'gym'},data={standingsByCompetition:{war:initial,gym}};
 const calls=[],notice={},control={isConnected:true};
 const ctx={data,current:war,me:member,verified:member,auth:'test',host:{isConnected:true},actionNotice:notice,
  prefs:{tab:'overview'},warOnly:true,canManage:true,busy:false,standings:initial,control,
  accessSignature:JSON.stringify,fsWarCompetitionMetric:m=>m==='ranked_war',fresh:()=>true,stamp:String,
  fsPaintStatusNotice:(n,text,cls)=>Object.assign(n,{textContent:text,className:cls}),show:()=>{},
  async v3(route,method,auth,body){
   calls.push([route,method,body.post]);
   return {leaderboardRefresh:{status:'ok',competitionId:'war',rankings:rows(10),asOf:300,refreshed:true,queued:body.post}};
  },
  async loadFeatureRead(k,auth){
   calls.push([k,'GET',auth]);
   if(mode==='detached')ctx.host.isConnected=false;
   if(mode==='lost')throw Error('offline');
   return {me:mode==='revoked'?{...member,permissions:[]}:member,
    data:{manage:true,competitions:[war],standings:board(mode==='old'?199:mode==='lag'?299:300)}};
  }};
 const section=manager.slice(manager.indexOf('async function requestWarLeaderboard('),manager.indexOf('const nav=fsSubnav(host'));
 const lookup=src.slice(src.indexOf('function competitionStandingsFor('),src.indexOf('function openCompetitionLanes('));
 require('node:vm').runInNewContext(lookup+section,ctx);
 return {ctx,calls,initial,gym,notice,run:(post=false)=>ctx.requestWarLeaderboard(post,control)};
}
test('a ten-place war announcement cannot replace a full board or erase the twelfth member',async()=>{
 const f=refreshFixture();await f.run();
 assert.equal(f.ctx.standings.rankings.length,12);
 assert.equal(f.ctx.standings.mine.rank,12);
 assert.equal(f.ctx.standings.asOf,300);
 assert.equal(f.ctx.data.standingsByCompetition.war,f.ctx.standings);
 assert.equal(f.ctx.data.standingsByCompetition.gym,f.gym);
 assert.deepEqual(f.calls,[['competitions','PUT',false],['competitions','GET','test']]);
});
test('an older, lagging, denied, failed or detached read cannot replace standings or resend a post',async()=>{
 for(const mode of ['old','lag','revoked','lost','detached','wrong-owner']){
  const f=refreshFixture(mode);await f.run(true);
  assert.equal(f.ctx.standings,f.initial,mode);
  assert.equal(f.ctx.data.standingsByCompetition.war,f.initial,mode);
  assert.equal(f.calls.filter(c=>c[1]==='PUT').length,1);
  if(mode!=='detached'){assert.match(f.notice.textContent,/queued/i);assert.equal(f.notice.className,'sx-warn');}
  assert.equal(f.ctx.busy,false);
 }
});
