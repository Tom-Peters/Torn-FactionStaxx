'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const code=src.slice(src.indexOf('function fsPageBadgeLocalRect('),src.indexOf('function fsPageBadgeHost('));
const local=new Function(code+';return fsPageBadgeLocalRect')();
const host={left:100,top:200,scaleX:1,scaleY:1,clientLeft:0,clientTop:0,scrollLeft:0,scrollTop:0};
const badge={left:120,top:224,width:30,height:14};
test('scrolling the row and its name together leaves badge local coordinates unchanged',()=>{
 const p=local(badge,host);
 assert.deepEqual(p,{left:20,top:24,width:30,height:14});
 assert.deepEqual(local({...badge,top:badge.top-140},{...host,top:host.top-140}),p);
});
test('scaled and internally scrolled host uses its padding-box coordinates',()=>{
 assert.deepEqual(local({left:144,top:264,width:60,height:28},{...host,scaleX:2,scaleY:2,clientLeft:2,clientTop:3,scrollLeft:5,scrollTop:8}),{left:25,top:37,width:30,height:14});
});
test('badges attach to native hosts and only the opened detail popup is viewport fixed',()=>{
 assert.match(src,/host\.append\(b.node\)/);
 assert.match(src,/\.fs-page-bse\{position:absolute!important/);
 assert.match(src,/\.fs-page-bse-popup:not\(\[hidden\]\)\{position:fixed!important/);
 assert.match(src,/if\(scrolling&&b.placed&&!b.node.hidden\)continue/);
 assert.match(src,/fsPageBadgeLocalRect\(candidate.rect,fsPageBadgeHostBox\(b.host\)\)/);
 assert.match(src,/fsPageBadgeRelease\(b\)/);
 assert.doesNotThrow(()=>new Function(src));
});
