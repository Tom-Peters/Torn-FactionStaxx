'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=n=>fs.readFileSync(path.join(__dirname,'..','src/ui/shell',n+'.js'),'utf8');
const paint=read('status-paint-poll'),lifecycle=read('status-lifecycle');
const energy=new Function(paint+'\nreturn fsCommandEnergyView')();
const helpers=lifecycle.slice(lifecycle.indexOf('function fsCompactHeaderOffset'),lifecycle.indexOf('function fsSyncCompactHeaderStickiness'));
test('personal energy prefers native and preserves stacks, threshold and unknown',()=>{
 assert.deepEqual(energy({current:24,maximum:150},{current:99,maximum:150}),{current:24,attacks:0,text:'24/150',tone:'danger',source:'Visible Torn energy'});
 assert.equal(energy({current:25,maximum:150},null).tone,'good');
 assert.equal(energy(null,{current:1000,maximum:150}).text,'1000/150');
 assert.equal(energy(null,{current:0,maximum:150}).tone,'danger');
 assert.equal(energy(null,null).attacks,null);
 assert.equal(energy(null,{current:1000,maximum:150}).attacks,40);
 assert.equal(energy({current:90,maximum:150},{current:1000,maximum:150}).attacks,3);
 assert.equal(energy({current:25,maximum:150},null).attacks,1);
 assert.equal(energy({current:0,maximum:0},null).tone,'unknown');
});
test('header display preferences are account-local, bounded and permission gated',()=>{
 let allowed=true;const storage=new Map(),identity={id:1};
 const f=new Function('statusBarAllowed','identity','localStorage',helpers+'\nreturn {read:fsHeaderDisplayPrefs,save:fsSaveHeaderDisplayPrefs,normalize:fsNormalizeHeaderPrefs}')(()=>allowed,identity,{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)});
 assert.deepEqual(f.read(),{mode:'compact',sticky:true,chainWarning:90});
 assert.equal(f.save({mode:'minimal',sticky:false,chainWarning:45}),true);
 assert.deepEqual(f.read(),{mode:'minimal',sticky:false,chainWarning:45});
 identity.id=2;assert.deepEqual(f.read(),{mode:'compact',sticky:true,chainWarning:90});
 allowed=false;assert.equal(f.save({mode:'full',chainWarning:10}),false);
 assert.deepEqual(f.normalize({mode:'bogus',chainWarning:999}),{mode:'compact',sticky:true,chainWarning:90});
});
test('sticky offset fails closed if unknown or cramped and respects fixed native header',()=>{
 const offset=new Function(helpers+'\nreturn fsCompactHeaderOffset')();
 const header=(position,top,bottom)=>({position,getBoundingClientRect:()=>({top,bottom,height:bottom-top})});
 const style=n=>({position:n.position});
 assert.equal(offset([header('fixed',0,42)],700,230,style),42);
 assert.equal(offset([header('static',0,42)],700,230,style),0);
 assert.equal(offset([header('fixed',0,80)],500,180,style),null);
 assert.equal(offset([],700,100,style),null);
});
test('combat telemetry does not create a new network request and resume locks relocated controls',()=>{
 const fn=paint.slice(paint.indexOf('function fsPaintCommandTelemetry'));
 assert.doesNotMatch(fn,/\b(?:fetch|tornRead|v3|readLiveResources)\s*\(/);
 assert.match(fn,/statusBarAllowed\(\).*verified.permissions.includes\('personal'\)/);
 assert.match(read('status-resume'),/fsCommandHost.inert=on/);
 assert.match(read('status-structure'),/if\(key==='drug'\)\{if\(statusBarAllowed\(\)&&!barResuming&&verified.permissions.includes\('personal'\)\)/);
});

test('sticky minimal is temporary and never hides war, stacking or seasonal information',()=>{
 const display=new Function(helpers+'\nreturn fsStickyHeaderDisplay')();
 assert.equal(display('full',false,'normal:peace'),'full');
 assert.equal(display('full',true,'normal:peace'),'minimal');
 assert.equal(display('compact',true,'normal:event'),'compact');
 assert.equal(display('full',true,'war'),'full');
 assert.equal(display('compact',true,'stacking'),'compact');
});

test('sticky transition uses a boundary observer and transform, not a scroll frame layout mutation',()=>{
 const sync=lifecycle.slice(lifecycle.indexOf('function fsSyncCompactHeaderStickiness'),lifecycle.indexOf('function syncLauncher'));
 assert.match(sync,/new window.IntersectionObserver/);
 assert.match(sync,/offsetTop-heading.offsetTop-heading.offsetHeight/);
 assert.doesNotMatch(sync,/scrollTo|scrollBy|marginBottom|--fs-sticky-reserve|min-height/);
 assert.doesNotMatch(read('startup-event-hooks'),/addEventListener\('scroll'/);
 const css=fs.readFileSync(path.join(__dirname,'../src/ui/legacy-styles/workspace-typography.js'),'utf8');
 assert.match(css,/transform:translateY\(var\(--fs-sticky-command-shift/);
 assert.match(css,/visibility:hidden!important;pointer-events:none!important/);
});

test('sticky layer outranks ordinary content without using the overlay ceiling',()=>{
 const css=fs.readFileSync(path.join(__dirname,'../src/ui/legacy-styles/workspace-typography.js'),'utf8');
 assert.match(css,/\[data-compact-sticky=true\]\{position:sticky;top:var\(--fs-native-header-offset,0px\);z-index:500;/);
});

test('next hit uses the actual tick and increment and hides stale, unknown or mismatched estimates',()=>{
 const wait=new Function(paint+'\nreturn fsNextAttackWait')(),at=1000000;
 const energy={current:10,maximum:150},sample={at,energy,energyRegen:{ticktime:50,interval:600,increment:5}};
 assert.equal(wait(sample,null,at),1250);
 assert.equal(wait(sample,energy,at+50000),1200);
 assert.equal(wait(sample,{...energy,current:0},at),null);
 assert.equal(wait({...sample,energy:{...energy,current:25}},null,at),null);
 assert.equal(wait(sample,null,at+180000),null);
 assert.equal(wait({...sample,energyRegen:null},null,at),null);
 assert.equal(wait({...sample,energy:{...energy,current:20}},null,at+50000),null);
});

test('stack shortcut shares the toolbar reading, respects the target and preserves warnings',()=>{
 const mode=fs.readFileSync(path.join(__dirname,'../src/features/war/status-mode.js'),'utf8');
 const jump={dataset:{},setAttribute(k,v){this[k]=v;}},travel={hidden:false},hint={dataset:{kind:'routine'}};
 let cell,target;
 const render=new Function('fsSharedPrepCurrent','fsStackJump','fsTravelJump','barHint','setWarBarCell',
  mode+'\n'+read('war-status-paint')+'\nreturn fsPaintStackEnergy')(
   ()=>target===undefined?null:{energyTarget:target},jump,travel,hint,(_key,_label,value)=>cell=value);
 const paint=(native,cached)=>render(energy(native,cached).current,100);
 paint({current:40,maximum:150},{current:0,maximum:150});
 assert.equal(jump.hidden,false);assert.equal(jump.textContent,'960 E left');assert.equal(cell,'960 E');
 assert.match(hint.textContent,/40 \/ 1000 E/);
 target=750;hint.dataset.kind='alert';hint.textContent='Equipment warning';
 paint(null,{current:0,maximum:150});
 assert.equal(jump.textContent,'750 E left');assert.equal(hint.textContent,'Equipment warning');
 for(const current of [750,1000]){
  paint({current,maximum:150},null);
  assert.equal(jump.textContent,'Stacked');assert.equal(jump.dataset.complete,'true');assert.equal(cell,'0 E');
 }
 paint(null,null);assert.equal(jump.hidden,true);assert.equal(cell,'\u2014');
 assert.doesNotMatch(jump['aria-label'],/750|1000|Stacked/);
 travel.hidden=true;paint({current:40,maximum:150},null);assert.equal(jump.hidden,true);
});
