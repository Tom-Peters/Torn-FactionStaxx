'use strict';
// Development-only native Casino module candidate. No installed code, DOM,
// network, storage or game interaction. An eventual server-admitted runtime
// must supply verified identity, consent and capabilities, never page claims.
const {validateCatalog}=require('./module-registry.cjs');
const games=Object.freeze([
 ['blackjack','Blackjack'],['poker','Poker'],['high-low','High-Low'],
 ['roulette','Roulette'],['russian-roulette','Russian Roulette'],['slots','Slots'],
 ['spin-the-wheel','Spin the Wheel'],['bookie','Bookie'],['keno','Keno'],
 ['craps','Craps'],['lottery','Lottery']
].map(([id,label])=>Object.freeze({id,label})));
const gameIds=new Set(games.map(g=>g.id));
const candidateSource='src/features/casino/casino-foundation.js';
const manifest=Object.freeze({
 schemaVersion:1,id:'feature.casino',version:'0.1.0',appSeries:'0.8',coreContract:'1.0.0',
 stage:'source-only',loadingMode:'legacy-inline',capabilities:Object.freeze([]),extensions:Object.freeze([]),
 sources:Object.freeze([candidateSource,'src/features/casino/casino-runtime.js','src/features/casino/casino-settings.js']),
 required:Object.freeze(['core.registry','core.navigation','ui.workspace'].map(id=>Object.freeze({id,version:'0.1.0'}))),
 optional:Object.freeze([])
});
// Validate against the actual existing module registry, not a separate system.
// This is a proposed catalogue only; the canonical file, manifest and bundle
// must be generated together in a later separately validated release.
function prepareCasinoCatalog(manifests,sourceFiles,appVersion,coreContract){
 const installed=manifests.filter(m=>m.id===manifest.id);
 if(installed.length){
  if(installed.length!==1||!manifest.sources.every(file=>sourceFiles.includes(file)))throw Error('Invalid installed Casino registration');
  const report=validateCatalog(manifests,sourceFiles,appVersion,coreContract);
  const expected=validateCatalog([...manifests.filter(m=>m.id!==manifest.id),manifest],sourceFiles,appVersion,coreContract);
  if(JSON.stringify(report)!==JSON.stringify(expected))throw Error('Casino manifest parity required');
  return report;
 }
 return validateCatalog([...manifests,manifest],[...sourceFiles,...manifest.sources],appVersion,coreContract);
}
// Publicly documented page IDs only; all others remain unclassified until
// checked against current Torn routes. URL recognition is not admission:
// self-exclusion, foreground visibility and page structure need independent
// checks before ANY contextual mount. No navigation or gameplay links.
const routes=Object.freeze({russianRoulette:'russian-roulette',holdem:'poker',bookie:'bookie',spinTheWheel:'spin-the-wheel'});
function classifyCasinoCandidate(href){
 if(typeof href!=='string')return null;
 let url;try{url=new URL(href);}catch{return null;}
 if(url.protocol!=='https:'||!['torn.com','www.torn.com'].includes(url.host)||url.username||url.password||url.pathname!=='/page.php')return null;
 const sid=url.searchParams.getAll('sid');
 if(sid.length!==1||!Object.hasOwn(routes,sid[0]))return null;
 return routes[sid[0]];
}
const validPlayer=id=>Number.isSafeInteger(id)&&id>0&&id<=9999999999;
// Strict preferences projection, owner-scoped; no stored state is created.
// Missing/wrong-owner/malformed preferences leave individual toggles unknown.
function casinoPreferences(record,owner){
 if(!validPlayer(owner)||!record||record.version!==1||record.owner!==owner||
    !['basic','advanced'].includes(record.mode)||!['inherit','light','dark'].includes(record.theme)||
    !record.games||typeof record.games!=='object'||Array.isArray(record.games)||
    Reflect.ownKeys(record.games).some(id=>typeof id!=='string'||!gameIds.has(id)||typeof record.games[id]!=='boolean'))
  return null;
 return Object.freeze({mode:record.mode,theme:record.theme,games:Object.freeze(Object.fromEntries(games.map(g=>[g.id,Object.hasOwn(record.games,g.id)?record.games[g.id]:null])))});
}
// No data payload or authentication secret is accepted or returned. The live
// module gate intentionally remains false even if a synthetic fixture says
// a user is admitted. This only builds safe unavailable/disabled UI states.
function casinoModuleCandidate({href,owner,preferences}={}){
 const settings=casinoPreferences(preferences,owner),context=classifyCasinoCandidate(href);
 return Object.freeze({id:manifest.id,title:'Casino',mode:settings?.mode??'basic',theme:settings?.theme??'inherit',
  status:'unavailable',reason:'Casino service not released',context,
  showContextControl:false,canSync:false,canEditPreferences:false,financialCoverageVerified:false,
  games:Object.freeze(games.map(game=>Object.freeze({...game,enabled:settings?.games[game.id]??null,
   status:'unavailable',historicalData:null,liveAssistance:false})))});
}
module.exports={games,manifest,candidateSource,prepareCasinoCatalog,classifyCasinoCandidate,casinoPreferences,casinoModuleCandidate};
