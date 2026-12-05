'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const code=src.slice(src.indexOf('function fsPageBadgeGap('),src.indexOf('function fsPageBadgeBounds('));
const {gap,fit}=new Function(code+';return {gap:fsPageBadgeGap,fit:fsPageBadgeFit}')();
const rect=(left,top,right,bottom)=>({left,top,right,bottom,width:right-left,height:bottom-top});
test('full, compact, minimal and no-room modes are bounded by actual free space',()=>{
 assert.deepEqual(fit(120,110,34),{mode:'full',width:110});
 assert.deepEqual(fit(50,110,34),{mode:'compact',width:34});
 assert.deepEqual(fit(20,110,34),{mode:'minimal',width:16});
 assert.equal(fit(15,110,34),null);
});
test('two players in the same row: respect the defender or arrow before the viewport edge',()=>{
 const a=rect(80,20,180,40),defender=rect(230,20,320,40);
 assert.equal(gap(a,360,[defender],20,40),43);
 assert.equal(fit(gap(a,360,[defender],20,40),110,34).mode,'compact');
 assert.equal(gap(a,360,[rect(181,20,220,40)],20,40),0);
});
test('clipped containers and already placed badges prevent overflow; separate rows do not collide',()=>{
 const a=rect(80,20,180,40);
 assert.equal(gap(a,199,[],20,40),15);
 assert.equal(gap(a,360,[rect(202,20,220,40)],20,40),15);
 assert.equal(gap(a,360,[rect(190,42,250,62)],20,40),176);
});
test('page badges never insert inline content next to a Torn player link',()=>{
 const renderer=src.slice(src.indexOf('function fsSyncFFBadges('),src.indexOf('// Read only official public faction endpoints'));
 assert.match(renderer,/document\.body\.append\(node\)/);
 assert.doesNotMatch(renderer,/insertAdjacentElement/);
 assert.match(renderer,/\.fsnw-enhanced/);
 assert.match(src,/\.fs-page-bse\[hidden\]\{display:none!important\}/);
 assert.match(src,/fsPageBadgePopup/);
 assert.match(src,/fsCombatTarget\(fsCombatPlayerId\(a\)\)/);
 assert.doesNotMatch(src,/[^\x00-\x7f]/);
 assert.doesNotThrow(()=>new Function(src));
});
