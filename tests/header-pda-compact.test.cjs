'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const owner=read('src/features/attack-assistant/owner.js');
const navigate=owner.slice(owner.indexOf('function fsAttackOpenCombatSettings()'),owner.indexOf('function fsAttackRuntimeOwner()'));
function fixture({allowed=true,hidden=false,resuming=false,permissions=['personal','status_bar','war'],switchAccount=false}={}){
 const panel={hidden:true},document={hidden},identity={id:123},session={token:'token'},verified={permissions},routes=[];
 let opened=0;
 const run=new Function('document','barResuming','statusBarAllowed','session','verified','identity','open','fsUiAllowed','fsUiGo',navigate+'\nreturn fsAttackOpenCombatSettings;')(document,resuming,()=>allowed,session,verified,identity,()=>{opened++;panel.hidden=false;if(switchAccount)identity.id=456;},key=>!panel.hidden&&key==='@settings',async route=>routes.push(route));
 return {run,panel,routes,opened:()=>opened};
}
test('Attack Assistant Settings opens a closed panel before checking the route',()=>{
 const x=fixture();assert.equal(x.run(),true);assert.equal(x.panel.hidden,false);assert.deepEqual(x.routes,[{key:'@settings',tab:'combat'}]);assert.equal(x.opened(),1);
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
