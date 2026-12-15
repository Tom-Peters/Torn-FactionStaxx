'use strict';
// Development-only settings contract and dormant view. No storage, network,
// credential handling, sync consent mutation or runtime admission.
const {games}=require('./casino-module-foundation.cjs');
const ids=new Set(games.map(g=>g.id));
const ranges=Object.freeze(['today','yesterday','7d','30d','90d','year','lifetime','custom']);
const validOwner=id=>Number.isSafeInteger(id)&&id>0&&id<=9999999999;
const plain=v=>v!==null&&typeof v==='object'&&[Object.prototype,null].includes(Object.getPrototypeOf(v));
const keys=['version','owner','mode','theme','games','reportRange','inactivitySeconds'];
// Display preferences are intentionally distinct from server-side consent.
// Reject extra fields (including credentials and consent) rather than copy them.
function normalizeCasinoSettings(record,owner){
 if(!validOwner(owner)||!plain(record)||Reflect.ownKeys(record).length!==keys.length||
    !keys.every(k=>Object.hasOwn(record,k))||record.version!==1||record.owner!==owner||
    !['basic','advanced'].includes(record.mode)||!['inherit','light','dark'].includes(record.theme)||
    !ranges.includes(record.reportRange)||!Number.isSafeInteger(record.inactivitySeconds)||
    record.inactivitySeconds<60||record.inactivitySeconds>86400||!plain(record.games)||
    Reflect.ownKeys(record.games).some(k=>typeof k!=='string'||!ids.has(k)||typeof record.games[k]!=='boolean'))return null;
 return Object.freeze({mode:record.mode,theme:record.theme,reportRange:record.reportRange,
   inactivitySeconds:record.inactivitySeconds,
   games:Object.freeze(Object.fromEntries(games.map(g=>[g.id,Object.hasOwn(record.games,g.id)?record.games[g.id]:null])))});
}
// Defaults are proposed presentation defaults only, not saved preferences or
// consent. Dormant renderer must not consume personal account records.
const defaults=Object.freeze({mode:'basic',theme:'inherit',reportRange:'30d',inactivitySeconds:1800});
function fsCasinoSettingsFactory(gameDefinitions){
 const mounts=new WeakMap();
 return Object.freeze({mount(host){
  if(!host||typeof host.appendChild!=='function')throw Error('Invalid Casino settings host');
  mounts.get(host)?.dispose();
  const root=make('section',null,null,'fs-casino-settings');
  root.setAttribute('aria-label','Private Casino settings');
  fsToolbar(root,'Casino settings',null,{topLevel:true});
  fsSetWorkspaceState(root,'unavailable');
  const status=make('p','Settings unavailable until the private Casino service is released. No preferences or consent have been saved.',root,'sx-caption');
  status.setAttribute('role','status');
  function group(title){
   const field=make('fieldset',null,root,'sx-card');field.disabled=true;
   make('legend',title,field);return field;
  }
  function choice(parent,title,options,selected){
   const label=make('label',null,parent);make('span',title,label);
   const control=make('select',null,label);control.disabled=true;
   for(const [value,text] of options){const item=make('option',text,control);item.value=value;}
   control.value=selected;return control;
  }
  function unavailableCheck(parent,title){
   const label=make('label',null,parent,'sx-row'),input=make('input',null,label);
   input.type='checkbox';input.disabled=true;input.indeterminate=true;input.setAttribute('aria-checked','mixed');
   make('span',title,label);make('small','Not loaded',label,'sx-caption');
  }
  const display=group('Presentation');
  choice(display,'Mode',[['basic','Basic'],['advanced','Advanced']],'basic');
  choice(display,'Theme',[['inherit','Follow FactionStaxx'],['light','Light'],['dark','Dark']],'inherit');
  make('p','Proposed defaults, not saved settings.',display,'sx-caption');
  const tools=group('Individual historical tools');
  for(const game of gameDefinitions)unavailableCheck(tools,game.label);
  const reporting=group('Historical reporting');
  choice(reporting,'Default date range',[['today','Today'],['yesterday','Yesterday'],['7d','7 days'],['30d','30 days'],['90d','90 days'],['year','This year'],['lifetime','Lifetime'],['custom','Custom']],'30d');
  const threshold=make('label',null,reporting);make('span','Session inactivity threshold (minutes)',threshold);
  const minutes=make('input',null,threshold);minutes.type='number';minutes.min='1';minutes.max='1440';minutes.step='1';minutes.value='30';minutes.disabled=true;
  make('p','Derived historical observation sessions, not actual playing duration.',reporting,'sx-caption');
  const privacy=group('Private data and synchronisation');
  unavailableCheck(privacy,'Opt in to personal history synchronisation');
  make('p','Casino history must remain owner-only. No faction, leadership or Discord sharing. Consent is separate from display preferences.',privacy,'sx-caption');
  for(const label of ['Synchronise history','Delete stored Casino history']){
   const control=make('button',label,privacy);control.type='button';control.disabled=true;
  }
  make('p','Deletion and synchronisation are unavailable. No operation will be performed.',privacy,'sx-caption');
  host.appendChild(root);
  let disposed=false;const handle=Object.freeze({dispose(){if(disposed)return;disposed=true;root.remove();if(mounts.get(host)===handle)mounts.delete(host);}});
  mounts.set(host,handle);return handle;
 }});
}
function renderCasinoSettingsSource(){
 return '// Dormant Casino settings; no automatic activation.\n'+fsCasinoSettingsFactory.toString()+'\nfunction fsCreateCasinoSettings(){return fsCasinoSettingsFactory('+JSON.stringify(games)+');}\n';
}
module.exports={normalizeCasinoSettings,defaults,renderCasinoSettingsSource};
