'use strict';
// Source-only candidate: builds a native historical workspace in memory.
// Installed code remains unchanged until canonical registration is validated.
const {games,manifest,candidateSource,prepareCasinoCatalog}=require('./casino-module-foundation.cjs');
const {assemble,regions}=require('./sync-feature-sources.cjs');
const {validateCatalog}=require('./module-registry.cjs');
const vm=require('node:vm');
const region=Object.freeze({name:'Native Casino dashboard',file:candidateSource,begin:'// BEGIN CASINO FOUNDATION\n',end:'\n// END CASINO FOUNDATION'});
// Serialized as ordinary browser source. Existing shared workspace helpers
// are supplied by the installed lexical scope, never a new style system.
// Deliberately no transport, identity, preferences, timers, game actions,
// links or callbacks. Every metric remains explicitly unavailable.
function fsCasinoDashboardFactory(gameDefinitions){
 const views=new WeakMap();
 return Object.freeze({
  mount(host){
   if(!host||typeof host.appendChild!=='function')throw Error('Invalid Casino workspace host');
   const previous=views.get(host);if(previous)previous.dispose();
   const root=make('section',null,null,'fs-casino-workspace');
   root.setAttribute('aria-label','Private Casino history');
   fsToolbar(root,'Casino history',null,{topLevel:true});
   fsSetWorkspaceState(root,'unavailable');
   const status=make('div',null,root,'fs-empty');status.setAttribute('role','status');
   make('strong','History unavailable',status);
   make('p','CoreStaxx Casino service is not released. No personal history has been loaded.',status,'sx-caption');
   const metrics=make('div',null,root,'fs-ui-category-grid');
   metrics.setAttribute('aria-label','Historical metrics');
   for(const [label,note] of [['Historical profit/loss','Financial data not verified'],['Recorded transactions','No verified transaction data'],['History coverage','Not verified'],['Last synchronisation','Unavailable']])
    fsMetricCard(metrics,label,'--',{note});
   make('h3','Historical tools',root,'fs-ui-home-section');
   const list=make('div',null,root,'fs-ui-category-grid');list.setAttribute('role','list');list.setAttribute('aria-label','Casino history tools');
   for(const game of gameDefinitions){
    const tile=make('div',null,list,'sx-card fs-feature-tile');tile.setAttribute('role','listitem');
    make('strong',game.label,tile);make('p','History unavailable',tile,'sx-caption');
   }
   make('p','Personal history is intended for the account owner only. No faction or leadership sharing.',root,'sx-caption');
   host.appendChild(root);
   let disposed=false;
   const handle=Object.freeze({dispose(){if(disposed)return;disposed=true;root.remove();if(views.get(host)===handle)views.delete(host);}});
   views.set(host,handle);return handle;
  }
 });
}
function renderCasinoDashboardSource(){
 return '// Native Casino workspace; no automatic activation.\n'+fsCasinoDashboardFactory.toString()+
  '\nfunction fsCreateCasinoDashboard(){return fsCasinoDashboardFactory('+JSON.stringify(games)+');}\n';
}
function prepareCasinoDashboardCandidate({read,bundle,manifests,appVersion,coreContract}){
 const existing=validateCatalog(manifests,regions.map(r=>r.file),appVersion,coreContract);
 if(assemble(bundle,read,existing)!==bundle)throw Error('Existing canonical source parity required');
 const report=prepareCasinoCatalog(manifests,regions.map(r=>r.file),appVersion,coreContract);
 const source=renderCasinoDashboardSource();
 if(/[^\x00-\x7f]/.test(source)||/\brequire\s*\(|\bmodule\.exports\b/.test(source))throw Error('Invalid browser source');
 if(regions.some(r=>r.file===candidateSource)){
  if(read(candidateSource)!==source)throw Error('Casino canonical source parity required');
  return Object.freeze({candidate:assemble(bundle,read,report),source,region,manifest,report});
 }
 const anchor='// END CORE RUNTIME MODULE REGISTRY\n';
 if(bundle.split(anchor).length!==2||bundle.includes(region.begin)||bundle.includes(region.end))throw Error('Unexpected Casino insertion anchor');
 const candidate=assemble(bundle.replace(anchor,anchor+region.begin+source.slice(0,-1)+region.end+'\n'),read,report);
 new vm.Script(candidate);
 return Object.freeze({candidate,source,region,manifest,report});
}
module.exports={renderCasinoDashboardSource,prepareCasinoDashboardCandidate,region};
