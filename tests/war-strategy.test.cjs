'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
test('live strategy shows official scores, stale chain estimates and drafts only',()=>{
 const code=src.slice(src.indexOf('function renderLiveWarCommand('),src.indexOf('function renderWarComparison('));
 for(const t of ["drawStrategy()","Official score","Observed score momentum","age>120000","chain break not confirmed","Review suggested order","confirm.checked=false","Draft only","canViewWarCommand(verified)","r?.phase?.warId!==warId"])assert.ok(code.includes(t),t);
 assert.doesNotThrow(()=>new Function(src));assert.doesNotMatch(src,/[^\x00-\x7f]/);
});

test('live command prioritises official scores and chain, and expands member details without bypassing order validation',()=>{
 const w=src.slice(src.indexOf('function renderLiveWarCommand('),src.indexOf('function warLoadError('));
 assert.match(w,/strategyBox.insertBefore\(scoreChart,reasoning\)/);
 assert.match(w,/strategyBox.insertBefore\(chain,pace\)/);
 assert.match(w,/fsRememberRow\(card,m.id,expandedMembers\)/);assert.match(src,/card.open=expanded.has\(id\)/);
 assert.match(w,/filterCounts\[k\]/);
 assert.match(w,/issue.disabled=true/);
 assert.match(w,/issue.disabled=!data\?\.summary/);
 assert.match(w,/!confirm.checked\|\|!order.value\|\|!reason.value.trim\(\)/);
 assert.match(w,/if\(!live\(\)\|\|mutating\|\|busy\|\|!data\?\.summary\)return/);
});

test('live strategy distinguishes immediate distinct command-ready coverage and blocks unverified push drafts',()=>{
 const block=src.slice(src.indexOf('function drawStrategy(){'),src.indexOf('function updateChainClock(){'));
 assert.ok(block.includes("['Push-ready matches',o.commandDistinct]"));
 assert.ok(block.includes("Immediate targets: "));
 assert.ok(block.includes("Distinct immediate matches: "));
 assert.ok(block.includes("Number.isSafeInteger(o.commandDistinct)&&o.commandDistinct>=3"));
 assert.ok(block.includes("Number.isSafeInteger(data.strategy.opportunities?.commandDistinct)&&data.strategy.opportunities.commandDistinct>=3"));
 assert.ok(block.includes("Push coverage not verified"));
});

test('command allocations are advisory, separate from existing personal targets, and unavailable without current data',()=>{
 const block=src.slice(src.indexOf('function renderLiveWarCommand('),src.indexOf('function renderWarComparison('));
 for(const marker of ['Target allocation','Unmatched hitters','Review member targets','Suggested allocation','No distinct eligible primary','Suggestions only','Allocation unavailable','allocationRow(m.id)'])assert.ok(block.includes(marker),marker);
 assert.ok(block.includes("alloc?.primary&&m.order==='attack'"));
 assert.ok(block.includes("if(alloc&&m.order==='attack')"));
 assert.ok(block.includes("Top '+m.targets.length+' favourable targets"));
 assert.doesNotMatch(src,/[^\x00-\x7f]/);
});

test('leadership shows contention and post-attack rechecks as distinct metrics',()=>{
 assert.ok(src.includes("['Contested targets',allocation.contested]"));
 assert.ok(src.includes("['Awaiting recheck',allocation.recentChanges]"));
 assert.ok(src.includes('not duplicate assignments'));
});

test('chain coverage shows advisory shortlist and suppresses expired intelligence',()=>{
 for(const marker of ['fs-chain-coverage','Regular hitters with distinct targets','No milestone ownership or order is assigned','data.allocation.asOf>60000','Median '])assert.ok(src.includes(marker),marker);
});

test('tactical radar displays dated and uncertain windows separately',()=>{
 for(const marker of ['Upcoming opportunity radar','Strongest dated review window','Uncertain arrivals','Historical activity context','Each 15-minute bucket is independent','Future enemy movements unknown','Upcoming dated opportunities'])assert.ok(src.includes(marker),marker);
});

test('leadership command is decision-first with detailed panels still accessible',()=>{
 for(const marker of ['fs-command-decision','Member recommendations and readiness','Full score, momentum and efficiency','Target allocation | ','Assessment reasoning and data sources','decision.append(review)','extraTools.append(shortcuts)'])assert.ok(src.includes(marker),marker);
 assert.ok(src.includes("mode==='war'&&commandAllowed||mode!=='war'&&readinessAllowed?'command':'mine'"));
});
test('personal queue projects only fresh allocation roles, with other observations separate',()=>{
 const start=src.indexOf('function fsPersonalQueue('),end=src.indexOf('function renderPersonalWarAdvice(',start),queue=new Function(src.slice(start,end)+'return fsPersonalQueue')();
 const now=2000000000000,data={enemyAt:now,targets:[{id:1},{id:2},{id:3}],allocation:{source:'coordinated',asOf:now,primary:{id:3},backups:[{id:2}]}};
 assert.deepEqual(queue(data,now).primary.map(t=>[t.id,t.queueRole]),[[3,'Primary'],[2,'Backup']]);assert.deepEqual(queue(data,now).other.map(t=>t.id),[1]);
 assert.equal(queue(data,now+61000).primary.length,0);assert.equal(queue(data,now+121000).fresh,false);
 assert.equal(queue({...data,allocation:null},now).primary.length,3);
 assert.ok(src.includes("allowAttack&&shownOrder==='attack'&&projection.fresh"));
});

test('Inner Circle command is action-first but keeps authorization, filters and confirmation',()=>{
 const w=src.slice(src.indexOf('function renderLiveWarCommand('),src.indexOf('function warLoadError('));
 for(const marker of [
  "'War command'",'fs-command-focus-scores','Our score','Enemy score','Difference',
  "'Needs attention'",'Under repeated attack','Unmatched hitters',"['Unmatched hitters',data.allocation?.unmatched,'unmatched']",
  "'Reason: '+d.reasons[0]","d.risks.length+' risk'",
  "membersSection=make('details'",'membersSummary.textContent=',
  "membersSection.open=true", 'prefs.membersOpen=true',
  'if(!data?.summary||!membersSection.open)return',
  "const extraTools=detail('tools','Other war tools')",
  "if(d.chainPlan?.urgency==='critical')chainDetail.open=true",
  "strategyBox.after(orderStatus)",
  'confirm.checked=false', 'if(!confirm.checked||!order.value||!reason.value.trim()'
 ])assert.ok(w.includes(marker),marker);
 assert.ok(!w.includes('decision.append(shortcuts)'));
 assert.ok(!w.includes("make('small','Specialist coverage gaps',tile"));
});

test('unmatched hitter tile filters only verified unallocated attackers',()=>{
 const block=src.slice(src.indexOf('function renderLiveWarCommand('),src.indexOf('function warLoadError('));
 for(const term of ["const unmatched=m=>data?.allocation?.ready===true", "filter==='unmatched'&&unmatched(m)","unmatched:data.members.filter(unmatched).length", "tile.disabled=true;tile.title='Allocation has not been verified"]){assert.ok(block.includes(term),term);}
});
