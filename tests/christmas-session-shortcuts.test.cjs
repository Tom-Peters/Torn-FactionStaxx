'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const block=src.split('// BEGIN CHRISTMAS SESSION ANALYTICS')[1].split('// END CHRISTMAS SESSION ANALYTICS')[0];
const f=new Function(block+'return {fsCtRecentMaps,fsCtHistoryPage,fsCtEntryEstimate,fsCtRemoveSession,fsCtSession}')();
const now=Date.parse('2026-12-22T12:00:00Z');
const row=(id,map,at)=>({id,map,at,minutes:30,presents:0,chests:0,bucks:0,coupons:0,value:null,cost:null});
test('recent maps are bounded, case-insensitive, newest-first and exclude future records',()=>{
 const names=['North','South','East','West','Central','Other'];
 const rows=names.map((name,i)=>row('map-'+i,name,now-i*1000));
 rows.push(row('duplicate','north',now-500),row('future','Future',now+1000),row('invalid','',now));
 assert.deepEqual(f.fsCtRecentMaps(rows,now),names.slice(0,5));
 assert.deepEqual(f.fsCtRecentMaps([],now),[]);
});
test('history pagination clamps invalid or stale page requests without losing rows',()=>{
 const rows=Array.from({length:29},(_,i)=>i);
 assert.deepEqual(f.fsCtHistoryPage(rows,1),{page:1,pages:3,total:29,rows:rows.slice(12,24)});
 assert.deepEqual(f.fsCtHistoryPage(rows,9).rows,rows.slice(24));
 assert.equal(f.fsCtHistoryPage(rows,-1).page,0);
 assert.deepEqual(f.fsCtHistoryPage([],9),{page:0,pages:1,total:0,rows:[]});
});
test('overview and journal expose manual shortcuts, with full totals independent of page',()=>{
 assert.ok(src.includes("dispatchEvent(new Event('fs:ct-open-session'))"));
 assert.ok(src.includes("parent.addEventListener('fs:ct-open-session',openEditor)"));
 assert.ok(src.includes('for(const r of page.rows)'));
 assert.ok(src.includes('fsCtValuationReview(s.rows,historyFilter.value)'));
 assert.ok(src.includes('fsCtHistoryPage(review.rows,historyPage)'));
 assert.ok(src.includes("for(const n of [15,30,45,60,90,120])"));
 assert.doesNotThrow(()=>new Function(src));
});

test('session estimate preserves unknowns, zero, negative net and invalid values',()=>{
 assert.deepEqual(f.fsCtEntryEstimate('100',''),{valid:true,gross:100,expense:null,net:null});
 assert.deepEqual(f.fsCtEntryEstimate('0','0'),{valid:true,gross:0,expense:0,net:0});
 assert.deepEqual(f.fsCtEntryEstimate('20','50'),{valid:true,gross:20,expense:50,net:-30});
 assert.deepEqual(f.fsCtEntryEstimate('',''),{valid:true,gross:null,expense:null,net:null});
 for(const invalid of ['-1','1.5','100000000001','abc'])assert.equal(f.fsCtEntryEstimate(invalid,'0').valid,false);
});
test('last-session shortcut only reuses map and duration and is disabled in correction mode',()=>{
 const ui=src.slice(src.indexOf('function renderSeasonalSessions('),src.indexOf('function renderChristmasChecklist('));
 assert.ok(ui.includes("defaults=fsCtJournalFilter(raw,'all','')[0]"));
 assert.ok(ui.includes("if(defaults&&!editing)button('Reuse last map & duration"));
 assert.ok(ui.includes('if(fresh()&&!editing){map.value=defaults.map;minutes.value=String(defaults.minutes);}'));
 assert.ok(ui.includes("renderChristmasLootValuation(add,value,fresh,paintEntryEstimate)"));
 assert.ok(ui.includes("cost.value='0';paintEntryEstimate()"));
 assert.ok(ui.includes("cost.value='';paintEntryEstimate()"));
});
test('late market estimates cannot repopulate a reset or superseded session editor',()=>{
 const ui=src.slice(src.indexOf('function renderChristmasLootValuation('),src.indexOf('// END CHRISTMAS ACHIEVEMENTS AND LOOT'));
 assert.ok(ui.includes('const request=++generation'));
 assert.ok(ui.includes('if(fresh()&&request===generation){snapshot=prices;draw()}'));
 assert.ok(ui.includes('if(request===generation&&card.isConnected)load.disabled=false'));
 assert.ok(ui.includes('return ()=>{generation++;load.disabled=false;'));
 assert.ok(ui.includes('value.value=String(estimate.total);onApply()'));
});

test('removal requires the same canonical session snapshot and preserves other entries',()=>{
 const a=f.fsCtSession(row('a','Town',now)),b=f.fsCtSession(row('b','Other',now-1000)),changed={...a,cost:0};
 assert.deepEqual(f.fsCtRemoveSession([a,b],a),[b]);
 assert.deepEqual(f.fsCtRemoveSession([a],a),[]);
 assert.equal(f.fsCtRemoveSession([changed,b],a),null);
 assert.equal(f.fsCtRemoveSession([b],a),null);
 assert.equal(f.fsCtRemoveSession([a],null),null);
});
test('journal protects open drafts and rechecks stale removals after confirmation',()=>{
 const ui=src.slice(src.indexOf('function renderSeasonalSessions('),src.indexOf('function renderChristmasChecklist('));
 assert.ok(ui.includes('if(editing?.id===row.id){openEditor();return;}'));
 assert.ok(ui.includes("editorState()!==editorBaseline&&!window.confirm('Discard unsaved session changes?')"));
 assert.ok(ui.includes('JSON.stringify(current)!==JSON.stringify(row)'));
 const remove=ui.slice(ui.indexOf("button('Remove session'"));
 assert.ok(remove.indexOf('window.confirm(')<remove.indexOf('const next=fsCtRemoveSession('));
 assert.ok(remove.includes('verified?.id!==account'));
 assert.ok(remove.includes('if(!next)'));
});

test('journal styling is scoped and preserves signed, unknown and partial estimate semantics',()=>{
 const block=src.split('// BEGIN CHRISTMAS JOURNAL UI POLISH')[1].split('// END CHRISTMAS JOURNAL UI POLISH')[0];
 const css=block.slice(block.indexOf('`')+1,block.lastIndexOf('`'));
 for(const line of css.split('\n').filter(x=>x.startsWith('#')))assert.ok(line.startsWith('#factionstaxx-root .fs-christmas-sessions'));
 assert.doesNotMatch(css,/[{;]\s*(?:display|visibility|pointer-events|position|z-index|animation|background|color|opacity)\s*:/);
 assert.ok(css.includes('repeat(auto-fit,minmax(min(100%,115px),1fr))'));
 assert.ok(css.includes('min-height:44px'));
 assert.ok(css.includes(':focus-visible'));
 const ui=src.slice(src.indexOf('function renderSeasonalSessions('),src.indexOf('function renderChristmasChecklist('));
 assert.ok(ui.includes("if(['net','cumulativeNet','netHourly'].includes(key))make('small','Red bars show negative estimates; bar length represents absolute magnitude."));
 assert.ok(ui.includes("if(value===null)return;"));
 assert.ok(ui.includes("n<0?'#f87171':'#38bdf8'"));
 assert.ok(ui.includes('fsCtCumulativeTrend(fsCtJournalFilter'));
});
test('ledger imports and filter precede activity records using existing guarded controls',()=>{
 const ui=src.slice(src.indexOf('function renderChristmasRewardEvidence('),src.indexOf('// END CHRISTMAS REWARD EVIDENCE LEDGER'));
 assert.ok(ui.includes("imports.append(latest,older);card.insertBefore(imports,list);card.insertBefore(filter,list);"));
 assert.ok(ui.includes("if(!e.isTrusted||pending||!canRead()||backfill&&(!cursor||!category))return;"));
 assert.ok(ui.includes('Never add these totals to the session journal'));
 const card={children:['summary','status','list','filter','estimates','editor','latest','older'],insertBefore(node,before){this.children=this.children.filter(x=>x!==node);this.children.splice(this.children.indexOf(before),0,node)}};
 const imports={append(...nodes){card.children=card.children.filter(x=>!nodes.includes(x));card.children.push(this);this.children=nodes}};
 const statement=ui.slice(ui.indexOf('imports.append(latest,older)'),ui.indexOf(';',ui.indexOf('card.insertBefore(filter,list)'))+1);
 new Function('imports','latest','older','card','list','filter',statement)(imports,'latest','older',card,'list','filter');
 assert.ok(card.children.indexOf(imports)<card.children.indexOf('filter'));
 assert.ok(card.children.indexOf('filter')<card.children.indexOf('list'));
 assert.ok(imports.children.join(',')==='latest,older');
});

test('collection styling remains scoped to seasonal collection and goals surfaces',()=>{
 const block=src.split('// BEGIN CHRISTMAS COLLECTION UI POLISH')[1].split('// END CHRISTMAS COLLECTION UI POLISH')[0];
 const css=block.slice(block.indexOf('`')+1,block.lastIndexOf('`'));
 for(const line of css.split('\n').filter(x=>x.startsWith('#')))assert.ok(line.startsWith('#factionstaxx-root :is(.fs-seasonal-globes,.fs-seasonal-ornaments,.fs-ct-personal-goals,.fs-ct-season-review,.fs-ct-season-comparison)'));
 assert.doesNotMatch(css,/[{;]\s*(?:display|visibility|pointer-events|position|z-index|animation|background|color|opacity)\s*:/);
 assert.ok(css.includes('repeat(auto-fit,minmax(min(100%,115px),1fr))'));
 assert.ok(css.includes('min-height:44px'));
 assert.ok(css.includes(':focus-visible'));
 assert.doesNotMatch(block,/\b(?:fetch|v3|setInterval|setTimeout|localStorage|dispatchEvent)\s*\(/);
});
test('collection presentation hooks preserve manual ownership, budget and goal models',()=>{
 for(const [variable,name] of [['stats','globe-total'],['resume','globe-resume'],['metrics','collection-metrics'],['plan','budget-plan'],['roadmap','collection-roadmap'],['card','personal-goals'],['review','season-review'],['compare','season-comparison']])assert.ok(src.includes(variable+".classList.add('fs-ct-"+name+"')"));
 assert.ok(src.includes('marking ownership does not deduct Bucks'));
 assert.ok(src.includes("fsChristmasCollectionRoadmap(state,fsGlobeSummary(ownedGlobes),goals.targets)"));
 assert.ok(src.includes("Missing days are unknown, not failed."));
 assert.ok(src.includes("Collection carries across event years."));
});
