'use strict';
// Candidate registration adapter, not registered in installer.
function createAttackLifecycleAdapter({document,readShell,subscribe,subscribeTick,createModule,createBridge,installStyles,required=[]}={}){
 if(!document||[readShell,subscribe,subscribeTick,createModule,createBridge,installStyles].some(f=>typeof f!=='function')||!Array.isArray(required)||new Set(required).size!==required.length)throw TypeError('Missing lifecycle services');
 const id=v=>Number.isSafeInteger(v)&&v>0;
 return {id:'feature.attack-assistant',required:required.slice(),initialize(){},activate(scope){
  let current=null;
  function clear(){
   const previous=current;current=null;
   if(!previous)return;
   try{previous.bridge?.dispose();}finally{try{previous.module?.destroy();}finally{previous.slot.remove();}}
  }
  scope.own(clear);
  const releaseStyles=installStyles();
  if(typeof releaseStyles!=='function')throw Error('Style cleanup required');
  scope.own(releaseStyles);
  function shell(){
   if(!scope.isCurrent())return null;
   const s=readShell();
   if(s?.enabled!==true||s.permitted!==true||s.consent!==true||s.foreground!==true||!id(s.actorId)||typeof s.epoch!=='string'||!s.epoch||typeof s.pageToken!=='string'||!s.pageToken||!s.barHost?.isConnected||s.barHost.hidden||s.barHost.id!=='factionstaxx-status-host'||!s.bar?.isConnected||s.bar.parentElement!==s.barHost||!s.bar.classList?.contains('sx-bar')||!s.barMain||s.barMain.parentElement!==s.bar)return null;
   if(s.commandStrip===true){const c=s.commandHost,r=c?.parentElement;if(!c?.isConnected||c.hidden||!c.classList?.contains('fs-command-actions')||!r?.isConnected||r.hidden||!r.classList?.contains('fs-command-strip')||r.parentElement!==s.barHost)return null;}
   return s;
  }
  function same(s,p){return !!s&&!!p&&s.actorId===p.actorId&&s.epoch===p.epoch&&s.pageToken===p.pageToken&&s.bar===p.bar&&s.barMain===p.barMain&&s.commandStrip===p.commandStrip&&s.commandHost===p.commandHost&&p.slot.parentElement===(s.commandStrip===true?s.commandHost:s.bar);}
  const sync=scope.guard(()=>{
   try{
    const s=shell();if(!s){clear();return;}
    if(same(s,current)){current.module.refresh();return;}
    clear();
    const slot=document.createElement('div');slot.className=s.commandStrip===true?'fs-aa-command-slot':'fs-aa-shell-slot';slot.setAttribute('data-fs-aa-owned','1');
    // Preserve existing mandatory controls and their order; append directly after main phase/plan group.
    if(s.commandStrip===true)s.commandHost.insertBefore(slot,null);else s.bar.insertBefore(slot,s.barMain.nextSibling);
    const p={actorId:s.actorId,epoch:s.epoch,pageToken:s.pageToken,bar:s.bar,barMain:s.barMain,commandStrip:s.commandStrip,commandHost:s.commandHost,slot,module:null,bridge:null};current=p;
    const isCurrent=()=>current===p&&same(shell(),p);
    p.module=createModule({context:{actorId:p.actorId,epoch:p.epoch,pageToken:p.pageToken},slot,isCurrent,commandStrip:s.commandStrip===true});
    p.bridge=createBridge({context:{actorId:p.actorId,epoch:p.epoch,pageToken:p.pageToken},isCurrent,onRefresh:()=>{if(isCurrent())p.module.refresh();}});
    p.module.attach({actorId:p.actorId,pageToken:p.pageToken},slot);
   }catch{clear();}
  });
  const tick=scope.guard(async()=>{
   const p=current;
   try{const s=shell();if(!same(s,p)){sync();return;}await p.bridge.tick();}catch{if(current===p)clear();}
  });
  // Subscribe only to existing shell signals and scheduler; no additional observers or timers.
  const unsubscribe=subscribe(sync);if(typeof unsubscribe!=='function')throw Error('Shell subscription cleanup required');scope.own(unsubscribe);
  const unsubscribeTick=subscribeTick(tick);if(typeof unsubscribeTick!=='function')throw Error('Scheduler subscription cleanup required');scope.own(unsubscribeTick);
  sync();
 }};
}
module.exports={createAttackLifecycleAdapter};
