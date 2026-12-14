'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const model=src.split('// BEGIN FLAT PRIMARY NAVIGATION')[1].split('// END FLAT PRIMARY NAVIGATION')[0];
const {primary,secondary}=new Function(model+'return {primary:fsUiPrimaryDestinations,secondary:fsUiSecondaryKeys}')();
const keys=(...allowed)=>primary(k=>allowed.includes(k)).map(r=>r[0]);
test('war is directly available only when authorised; members or today replace it outside war',()=>{
 assert.deepEqual(keys('@home','@war','stats_all','objectives','personal','my_oc','circle_oc'),['@home','@war','personal','my_oc']);
 assert.deepEqual(keys('@home','stats_all','objectives','personal','my_oc'),['@home','stats_all','personal','my_oc']);
 assert.deepEqual(keys('@home','objectives','personal','circle_oc'),['@home','objectives','personal','circle_oc']);
 assert.deepEqual(keys('@home'),['@home']);
 assert.deepEqual(keys(),[]);
});
test('all primary destinations are unique, bounded and permitted across every access combination',()=>{
 const routes=['@home','@war','stats_all','objectives','personal','my_oc','circle_oc'];
 for(let mask=0;mask<(1<<routes.length);mask++){
  const allowed=new Set(routes.filter((_,i)=>mask&(1<<i))),rows=primary(k=>allowed.has(k));
  assert.ok(rows.length<=4);assert.equal(new Set(rows.map(r=>r[0])).size,rows.length);
  assert.ok(rows.every(r=>allowed.has(r[0])));
 }
});
test('direct navigation preserves existing route gates, back, notifications and all-tools search',()=>{
 const nav=src.slice(src.indexOf('function fsUiPaintNav(){'),src.indexOf('function fsUiPhaseTiming('));
 assert.ok(nav.includes('fsUiPrimaryDestinations(fsUiAllowed)'));
 assert.ok(nav.includes('if(fsUiAllowed(key)&&fsUiRoute?.key!==key)void fsUiGo({key})'));
 assert.ok(nav.includes("button('Back',utility,fsUiBack)"));
 assert.ok(nav.includes('if(fsNotificationsAllowed())'));
 assert.ok(nav.includes("button('More',tools,fsUiOpenAllTools)"));
 assert.ok(nav.includes('fsUiDrawRelatedStrip'));
 const home=src.slice(src.indexOf('function fsUiDrawHome(){'),src.indexOf('function fsUiBriefingRows('));
 assert.ok(home.includes('for(const key of fsUiQuickRoutes())'));
 assert.ok(src.includes('keys.splice(0,keys.length,...fsUiSecondaryKeys(keys,primaryKeys))'));
 assert.deepEqual(secondary(['@home','@war','personal','seasonal','development'],new Set(['@home','@war','seasonal'])),['personal','development']);
 assert.ok(home.includes('renderPersonalTornCalendar'));
 assert.ok(home.includes('fsUiBriefingRows()'));
 assert.ok(home.includes('fsUiActions()'));
 assert.doesNotMatch(nav,/\bfetch\(|\bsetInterval\(|\bfsReadTornUrl\(/);
});
