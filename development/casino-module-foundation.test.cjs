'use strict';
const {readableBundlePath}=require('./readable-bundle.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path');
const {discover,catalog,CORE_CONTRACT}=require('./module-registry.cjs');
const {regions}=require('./sync-feature-sources.cjs');
const {games,manifest,candidateSource,prepareCasinoCatalog,classifyCasinoCandidate,casinoPreferences,casinoModuleCandidate}=require('./casino-module-foundation.cjs');
const root=path.resolve(__dirname,'..');
test('Casino candidate extends the actual native registry without modifying installed catalogue',()=>{
 const existing=catalog(root,regions,readableBundlePath()),manifests=discover(root),sources=regions.map(r=>r.file);
 const next=prepareCasinoCatalog(manifests,sources,existing.appVersion,CORE_CONTRACT);
 assert.equal(next.sourceCount,existing.sourceCount);
 const entry=next.modules.find(m=>m.id==='feature.casino');
 assert.deepEqual(entry.sources,[candidateSource,'src/features/casino/casino-runtime.js','src/features/casino/casino-settings.js']);
 for(const dep of manifest.required)assert.ok(next.order.indexOf(dep.id)<next.order.indexOf(manifest.id));
 assert.ok(existing.modules.some(m=>m.id===manifest.id));
 assert.deepEqual(next,existing);
 assert.throws(()=>prepareCasinoCatalog([...manifests,manifest],sources,existing.appVersion,CORE_CONTRACT));
});
test('11 native tools remain unavailable with no fabricated data or gameplay assistance',()=>{
 const model=casinoModuleCandidate({owner:123,href:'https://www.torn.com/page.php?sid=russianRoulette',serverApproved:true});
 assert.equal(games.length,11);assert.equal(new Set(games.map(g=>g.id)).size,11);
 assert.equal(model.context,'russian-roulette');assert.equal(model.mode,'basic');assert.equal(model.theme,'inherit');
 assert.equal(model.showContextControl,false);assert.equal(model.canSync,false);assert.equal(model.canEditPreferences,false);
 assert.ok(model.games.every(g=>g.enabled===null&&g.status==='unavailable'&&g.historicalData===null&&g.liveAssistance===false));
});
test('recognition accepts only known exact Torn page routes, never enables a mount',()=>{
 for(const [sid,id] of [['russianRoulette','russian-roulette'],['holdem','poker'],['bookie','bookie'],['spinTheWheel','spin-the-wheel']])
  assert.equal(classifyCasinoCandidate('https://www.torn.com/page.php?sid='+sid+'#/'),id);
 for(const href of ['https://evil.invalid/page.php?sid=bookie','http://www.torn.com/page.php?sid=bookie','https://www.torn.com/loader.php?sid=bookie','https://www.torn.com/page.php?sid=bookie&sid=holdem','https://www.torn.com/page.php?sid=unknown','https://user@www.torn.com/page.php?sid=bookie','https://www.torn.com/page.php?sid=blackjack'])
  assert.equal(classifyCasinoCandidate(href),null);
});
test('candidate preferences are strict, owner scoped and never override unavailable state',()=>{
 const prefs={version:1,owner:123,mode:'advanced',theme:'dark',games:{'russian-roulette':true,slots:false}};
 assert.equal(casinoPreferences(prefs,456),null);
 assert.equal(casinoPreferences({...prefs,games:{unknown:true}},123),null);
 assert.equal(casinoPreferences({...prefs,games:{slots:'true'}},123),null);
 const model=casinoModuleCandidate({owner:123,preferences:prefs});
 assert.equal(model.mode,'advanced');assert.equal(model.theme,'dark');
 assert.equal(model.games.find(g=>g.id==='slots').enabled,false);
 assert.equal(model.games.find(g=>g.id==='russian-roulette').enabled,true);
 assert.equal(model.games.find(g=>g.id==='blackjack').enabled,null);
 assert.ok(model.games.every(g=>g.status==='unavailable'&&!g.liveAssistance));
});
