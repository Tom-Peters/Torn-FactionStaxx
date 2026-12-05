'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const part=src.slice(src.indexOf('function fsPageBadgeRect('),src.indexOf('function fsPageBadgeStyle('));
const {rect,place,intersects}=new Function(part+';return {rect:fsPageBadgeRect,place:fsPageBadgeCandidates,intersects:fsPageBadgeIntersects}')();
const bounds=(obstacles=[],left=0,right=360,topLimit=0,bottomLimit=80)=>({left,right,topLimit,bottomLimit,obstacles});
const widths={fullWidth:110,compactWidth:26};
test('a wide empty layout displays a full badge',()=>{
 const a=rect(30,20,80,20),p=place(a,bounds(),widths,[]);
 assert.equal(p.fit.mode,'full');assert.equal(p.rect.left,112);
});
test('two crowded native name cells can show separate compact numbers below the names',()=>{
 const a=rect(30,12,80,20),b=rect(140,12,80,20);
 const obstacles=[rect(0,12,30,20),rect(110,12,30,20),rect(220,12,20,20),rect(0,49,240,20)];
 const A=place(a,bounds([...obstacles,b],0,240),widths,[]);
 const B=place(b,bounds([...obstacles,a],0,240),widths,[A.rect]);
 assert.equal(A.fit.mode,'compact');assert.equal(B.fit.mode,'compact');
 assert.ok(A.rect.top>=a.bottom&&B.rect.top>=b.bottom);
 assert.equal(intersects(A.rect,B.rect),false);
 assert.equal(intersects(A.rect,a),false);
});
test('left space is used when a defender blocks the right',()=>{
 const a=rect(120,20,90,20),p=place(a,bounds([rect(210,0,150,80)]),widths,[]);
 assert.ok(p.rect.right<=a.left);
});
test('tiny safe gap shows an indicator; fully occupied rows stay untouched',()=>{
 const a=rect(20,20,60,20);
 const p=place(a,bounds([rect(0,0,20,80),rect(94,0,20,80),rect(20,0,60,20),rect(20,40,60,40)],0,114),widths,[]);
 assert.equal(p.fit.mode,'minimal');assert.equal(p.rect.width,12);
 assert.equal(place(a,bounds([rect(0,0,20,80),rect(80,0,34,80),rect(20,0,60,20),rect(20,40,60,40)],0,114),widths,[]),null);
});
test('obstruction hit test may reject a candidate and try another direction',()=>{
 const a=rect(120,20,60,20),p=place(a,bounds(),widths,[],r=>r.right<=a.left);
 assert.ok(p.rect.right<=a.left);
});
test('renderer measures content, ignores its own overlay in hit testing, and never changes native row dimensions',()=>{
 assert.match(src,/fsPageBadgeAnchor\(a,styles,inkCache\)/);
 assert.match(src,/fsPageBadgeCandidates\(r,bounds,b.widths,placed/);
 assert.match(src,/document\.elementsFromPoint/);
 assert.match(src,/document\.body\.append\(node\)/);
 assert.doesNotThrow(()=>new Function(src));
});
