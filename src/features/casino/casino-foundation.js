// Native Casino workspace; no automatic activation.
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
function fsCreateCasinoDashboard(){return fsCasinoDashboardFactory([{"id":"blackjack","label":"Blackjack"},{"id":"poker","label":"Poker"},{"id":"high-low","label":"High-Low"},{"id":"roulette","label":"Roulette"},{"id":"russian-roulette","label":"Russian Roulette"},{"id":"slots","label":"Slots"},{"id":"spin-the-wheel","label":"Spin the Wheel"},{"id":"bookie","label":"Bookie"},{"id":"keno","label":"Keno"},{"id":"craps","label":"Craps"},{"id":"lottery","label":"Lottery"}]);}
