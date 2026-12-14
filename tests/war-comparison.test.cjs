'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
test('pre-war comparison is role-gated, war-scoped and refreshed only while visible',()=>{
 const code=src.slice(src.indexOf('function renderWarComparison('),src.indexOf('function periodButtons('));
 assert.match(code,/canViewWarReadiness\(verified\)/);
 assert.match(code,/v3\('war-comparison','GET',auth\)/);
 assert.match(code,/r\?\.phase\?\.warId!==warId/);
 assert.match(code,/featureEpoch===epoch/);
 assert.match(code,/!document\.hidden/);
 assert.match(code,/warViewNodes\.comparison\?\.tick\(\)/);
 assert.match(code,/view\[0\]==='comparison'&&readinessAllowed/);
 assert.match(code,/view\[0\]==='stacking'&&readinessAllowed\)renderStackingCommand\(content\)/);
});
test('comparison displays separate BSE, BSS, verified stats and unknown coverage',()=>{
 const code=src.slice(src.indexOf('function renderWarComparison('),src.indexOf('function renderWarWorkspace('));
 for(const text of ['Verified total','Estimated BSE','Public BSS','Coverage','Potential heavy targets','Unknown'])assert.ok(code.includes(text),text);
 assert.doesNotThrow(()=>new Function(src));
 assert.doesNotMatch(src,/[^\x00-\x7f]/);
});

test('comparison prioritises complete strength comparisons and keeps supporting details expandable',()=>{
 const w=src.slice(src.indexOf('function renderWarComparison('),src.indexOf('function renderEnemyRoster('));
 assert.ok(w.indexOf('Strength at a glance')<w.indexOf('Provisional heavy-hitter coverage'));
 assert.match(w,/ours.known===a.count&&enemy.known===b.count/);
 assert.match(w,/Coverage incomplete; no reliable total-strength ratio/);
 assert.match(w,/full.append\(table\)/);
 assert.match(w,/expanded.has\(key\)/);
 assert.match(w,/fs-compare-dist-line/);
 assert.match(w,/if\(a.skulls===0\)/);
});
test('war readiness reads personal resources while visible independently of the status bar',()=>{
 const w=src.slice(src.indexOf('function refreshWarResources('),src.indexOf('function periodButtons('));
 assert.match(w,/panel.hidden\|\|document.hidden/);
 assert.match(w,/Date.now\(\)-warResourceAttempt<60000/);
 assert.match(w,/readLiveResources\(id,force\)/);
 assert.match(w,/epoch===connectionEpoch&&verified\?\.id===id/);
 assert.match(w,/refreshWarResources\(\);/);
 assert.match(w,/Resource refresh failed/);
 if(src.includes('function fsUiOptions(){')){if(src.includes('function fsUiQuickRoutes(){')){const unified=src.includes('function fsUiDrawDirectory('),nav=src.slice(src.indexOf(unified?'function fsUiDrawDirectory(':'function fsUiOpenAllTools('),src.indexOf('function fsUiPhaseTiming('));if(unified){assert.match(nav,/fsUiOverlay===o&&fsUiRouteAllowed\(r\)/);assert.match(nav,/if\(fsUiAllowed\(key\)\)row\(fsUiLabels\[key\],\{key\}\)/);assert.match(nav,/new Set\(keys\.filter\(fsUiAllowed\)\)\]\.slice\(0,4\)/);}else{assert.match(nav,/if\(fsUiOverlay===o&&fsUiAllowed\(key\)\)void fsUiGo\(\{key\}\)/);assert.match(nav,/keys\.filter\(fsUiAllowed\)\.slice\(0,6\)/);}assert.match(nav,/const keys=\['@war',/);if(src.includes('function fsUiPrimaryDestinations(')){assert.match(src,/fsUiQuickRoutes\(\)\.filter\(key=>!primaryKeys\.has\(key\)\)/);assert.match(src,/for\(const key of routes\).*if\(fsUiAllowed\(key\)\)void fsUiGo\(\{key\}\)/);assert.match(nav,/if\(fsUiAllowed\(key\)&&fsUiRoute\?\.key!==key\)void fsUiGo\(\{key\}\)/);}else assert.match(src,/for\(const key of fsUiQuickRoutes\(\)\).*if\(fsUiAllowed\(key\)\)void fsUiGo\(\{key\}\)/);}else{const nav=src.slice(src.indexOf('function fsUiOpenCategory('),src.indexOf('function fsUiPhaseTiming('));assert.match(nav,/if\(keys\.length===1\)\{void fsUiGo\(\{key:keys\[0\]\}\)/);assert.match(nav,/if\(fsUiOverlay===o&&fsUiAllowed\(key\)\)void fsUiGo\(\{key\}\)/);assert.match(src,/button\('Open war room',featureBody,\(\)=>void fsUiGo\(\{key:'@war'\}\)/);}assert.match(src,/if\(k==='@war'\).*renderWarWorkspace\(warMode\(verified.war\),r\)/);}else assert.match(src,/phase.append\(warViewToggle\)/);
 assert.match(src,/headerActions.insertBefore\(warViewToggle,settingsButton\)/);
 assert.match(src,/clearFeatureAccess\(true\);warViewToggle.hidden=true/);
 assert.match(src,/warViewToggle.hidden=!fsUiAllowed\('@war'\)/);
 assert.match(src,/if\(fsUiValid\(\)&&fsUiAllowed\('@war'\)\)void fsUiGo\(\{key:fsUiRoute\?\.key==='@war'\?'@home':'@war'\}\)/);
});

test('opposition overview combines current comparison with independent cached historical panels',()=>{
 const w=src.slice(src.indexOf('function renderWarComparison('),src.indexOf('function renderEnemyRoster('));
 for(const token of ['Opposition overview','Observed roster','Online / known','BSE coverage','Peak activity (7 days)','Recent enemy wars','content.insertBefore(supplement,rosterDetail)','Date.now()-extrasAt<300000','serial===extraSerial','r.phase.opponentId===opponentId',"v3('war-activity?days=7&side=all&group=all'","v3('war-opponent-history','GET',auth)","go('activity')","go('opponentHistory')"])assert.ok(w.includes(token),token);
 assert.ok(w.indexOf('Target coverage')<w.indexOf('content.insertBefore(supplement,rosterDetail)'));
 assert.match(w,/catch\(e\)\{if\(current\(\)\)\{activityBody.replaceChildren\(\)/);
 assert.match(w,/catch\(e\)\{if\(current\(\)\)\{historyBody.replaceChildren\(\)/);
 assert.doesNotThrow(()=>new Function(src));
});
test('win rate excludes unknown outcomes and never represents missing history as zero percent',()=>{
 const start=src.indexOf('function fsOpponentResults('),end=src.indexOf('\nfunction ',start+1);
 const results=new Function(src.slice(start,end)+'\n;return fsOpponentResults')();
 assert.deepEqual(results([{result:'win'},{result:'loss'},{result:null}]),{wins:1,losses:1,unknown:1,rate:50});
 assert.deepEqual(results([{result:null}]),{wins:0,losses:0,unknown:1,rate:null});
 assert.deepEqual(results([]),{wins:0,losses:0,unknown:0,rate:null});
 assert.equal(results([{result:'loss'}]).rate,0);
});
