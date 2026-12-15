// Dormant Casino settings; no automatic activation.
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
function fsCreateCasinoSettings(){return fsCasinoSettingsFactory([{"id":"blackjack","label":"Blackjack"},{"id":"poker","label":"Poker"},{"id":"high-low","label":"High-Low"},{"id":"roulette","label":"Roulette"},{"id":"russian-roulette","label":"Russian Roulette"},{"id":"slots","label":"Slots"},{"id":"spin-the-wheel","label":"Spin the Wheel"},{"id":"bookie","label":"Bookie"},{"id":"keno","label":"Keno"},{"id":"craps","label":"Craps"},{"id":"lottery","label":"Lottery"}]);}
