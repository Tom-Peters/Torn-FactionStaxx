'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const owner=read('src/features/attack-assistant/owner.js');
const navigate=owner.slice(owner.indexOf('function fsAttackOpenCombatSettings('),owner.indexOf('function fsAttackRuntimeOwner()'));
function fixture({allowed=true,hidden=false,resuming=false,permissions=['personal','status_bar','war'],switchAccount=false}={}){
 const panel={hidden:true},document={hidden},identity={id:123},session={token:'token'},verified={permissions},routes=[];
 let opened=0;
 const run=new Function('document','barResuming','statusBarAllowed','session','verified','identity','open','fsUiAllowed','fsUiGo',navigate+'\nreturn fsAttackOpenCombatSettings;')(document,resuming,()=>allowed,session,verified,identity,()=>{opened++;panel.hidden=false;if(switchAccount)identity.id=456;},key=>!panel.hidden&&key==='@settings',async route=>routes.push(route));
 return {run,panel,routes,opened:()=>opened};
}
test('Attack Assistant Settings opens a closed panel before checking the route',()=>{
 const x=fixture();assert.equal(x.run(),true);assert.equal(x.panel.hidden,false);assert.deepEqual(x.routes,[{key:'@settings',tab:'attack'}]);assert.equal(x.opened(),1);
});
test('FFScouter setup opens only the approved tab and keeps the same account checks',()=>{
 const x=fixture();assert.equal(x.run('ffscouter'),true);
 assert.deepEqual(x.routes,[{key:'@settings',tab:'ffscouter'}]);
 const fallback=fixture();fallback.run('other');
 assert.deepEqual(fallback.routes,[{key:'@settings',tab:'attack'}]);
 for(const opts of [{allowed:false},{hidden:true},{resuming:true},{permissions:['personal','status_bar']},{switchAccount:true}]){
  const denied=fixture(opts);assert.equal(denied.run('ffscouter'),false);assert.equal(denied.routes.length,0);
 }
});
test('Attack Settings cannot navigate on stale, hidden, resuming or under-permissioned account',()=>{
 for(const opts of [{allowed:false},{hidden:true},{resuming:true},{permissions:['personal','status_bar']}]){const x=fixture(opts);assert.equal(x.run(),false);assert.equal(x.opened(),0);assert.equal(x.routes.length,0);}
 const changed=fixture({switchAccount:true});assert.equal(changed.run(),false);assert.equal(changed.routes.length,0);
});
test('Compact deduplicates only presentation and retains full controls and urgent chain',()=>{
 const style=read('src/ui/legacy-styles/workspace-typography.js');
 assert.match(style,/\[data-header-display=compact\]:has\(\.fs-command-drug:not\(\[hidden\]\)\) \.fs-drugs-jump/);
 assert.match(style,/\[data-current-gym=true\] \.fs-gym-jump/);
 assert.match(style,/\[data-chain-state=unknown\],\[data-chain-state=inactive\]\):not\(\[data-chain-warning=true\]\)/);
 assert.match(style,/\[data-layout-phase\^=normal\] \.fs-top-hint\[data-kind=routine\]/);
 assert.match(read('src/features/war/native-chain.js'),/dataset.chainState=!chain\?'unknown'/);
});

test('verified resume releases cached height even when the phase is unchanged',()=>{
 const text=read('src/ui/shell/status-resume.js'),body=text.slice(text.indexOf('function fsStatusResumeLock('),text.indexOf('function fsApplyStatusLayout('));
 const calls=[],barHost={dataset:{layoutPhase:'normal:peace'},setAttribute(){},style:{removeProperty:k=>calls.push(k)}},nodes=Array.from({length:7},()=>({}));
 const lock=new Function('barHost','barData','fsCommandHost','fsPersonalEnergyCell','fsCombatControls','barMain','fsLiveWarStrip','fsWarDetails','fsHeaderStyleSelect','statusBarAllowed','fsStopStickyPresentation',body+'\nreturn fsStatusResumeLock;')(barHost,...nodes,{disabled:true},()=>true,()=>calls.push('stop-sticky'));
 lock(true);assert.deepEqual(calls,['stop-sticky']);lock(false);assert.deepEqual(calls,['stop-sticky','min-height']);assert.equal(barHost.dataset.resuming,'false');
});
test('header selector shares the verified saved style, clears reserve and paints once',()=>{
 const text=read('src/ui/shell/status-structure.js'),body=text.slice(text.indexOf('const fsHeaderStyleSelect='),text.indexOf('const barData='));
 let allowed=true,mode='compact',paints=0,refreshes=0;const removed=[];
 const barHost={style:{removeProperty:k=>removed.push(k)}};
 const select=new Function('make','bar','barResuming','statusBarAllowed','fsHeaderDisplayPrefs','fsSaveHeaderDisplayPrefs','barHost','paintStatusBar','fsRefreshHeaderDisplaySettings',body+'\nreturn fsHeaderStyleSelect;')(()=>({setAttribute(){},value:''}),{},false,()=>allowed,()=>({mode,chainWarning:90}),p=>{mode=p.mode;return true;},barHost,()=>paints++,()=>refreshes++);
 select.value='minimal';select.onchange();assert.equal(mode,'minimal');assert.equal(paints,1);assert.equal(refreshes,1);assert.deepEqual(removed,['min-height']);
 allowed=false;select.value='full';select.onchange();assert.equal(mode,'minimal');assert.equal(select.value,'minimal');assert.equal(paints,1);
});
