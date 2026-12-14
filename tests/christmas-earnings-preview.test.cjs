'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const a=src.indexOf('// BEGIN CHRISTMAS EARNINGS PREVIEW'),b=src.indexOf('// END CHRISTMAS EARNINGS PREVIEW');
assert.ok(a>=0&&b>a);
const preview=new Function(src.slice(a,b)+'\nreturn fsCtEarningsPreview;')();
const member=(id,complete=true,consent=true,eligible=true)=>({id,complete,consent,eligible});
const event=(id,member,items=[{id:1,quantity:2}])=>({id,member,at:2,source:'fixture',kind:'reward',items});
const base=()=>({from:1,to:10,priceVersion:'fixed-v1',prices:[{id:1,price:100}],roster:[member(1),member(2),member(3,false),member(4,true,false),member(5,true,true,false),member(6)],events:[event('a',1),event('b',2),event('c',3),event('d',4),event('e',5)]});
test('only consenting eligible complete participants are ranked; ties and explicit zero handled',()=>{
 const r=preview(base()),by=new Map(r.rows.map(x=>[x.id,x]));
 assert.equal(by.get(1).rank,1);assert.equal(by.get(2).rank,1);assert.equal(by.get(6).rank,3);assert.equal(by.get(6).value,0);
 assert.equal(by.get(3).rank,null);assert.equal(by.get(3).value,200);
 assert.equal(by.get(4).rank,null);assert.equal(by.get(4).value,null);assert.equal(by.get(5).value,null);
});
test('duplicate event IDs never count twice; conflicts fail closed',()=>{
 const d=base();
 assert.equal(preview({...d,events:[...d.events,d.events[0]]}).rows[0].value,200);
 assert.equal(preview({...d,events:[...d.events,{...d.events[0],member:2}]}),null);
 assert.equal(preview({...d,events:[...d.events,{...d.events[0],items:[{id:1,quantity:3}]}]}),null);
});
test('missing prices, empty reward payloads and incomplete coverage cannot produce a rank',()=>{
 const d=base();d.events[0].items.push({id:2,quantity:1});d.events[1].items=[];
 const by=new Map(preview(d).rows.map(x=>[x.id,x]));
 assert.equal(by.get(1).value,200);assert.equal(by.get(1).unknown,1);assert.equal(by.get(1).rank,null);
 assert.equal(by.get(2).value,null);assert.equal(by.get(2).rank,null);
});
test('nonreward activities, manual evidence and out-of-window events cannot score',()=>{
 const d=base();
 assert.equal(preview({...d,events:[...d.events,{...event('purchase',1),kind:'excluded'}]}).rows[0].value,200);
 assert.equal(preview({...d,events:[{...d.events[0],source:'manual'}]}),null);
 assert.equal(preview({...d,events:[{...d.events[0],source:'official'}]}),null);
 assert.equal(preview({...d,events:[{...d.events[0],at:10}]}),null);
 assert.equal(preview({...d,prices:[...d.prices,d.prices[0]]}),null);
});
test('example remains explicitly isolated from real scoring and transport',()=>{
 const ui=src.slice(a,b);
 assert.match(src,/id:'christmas_earnings'/);
 assert.match(ui,/Fictional examples, not faction members or actual earnings/);
 assert.match(ui,/source!=='fixture'/);
 assert.match(src,/renderChristmasEarningsPreview\(card\)/);
 assert.doesNotMatch(ui,/\b(?:fetch|v3|fsReadTornUrl|localStorage|setInterval)\s*\(/);
});
