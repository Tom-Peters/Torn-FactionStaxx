'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const select=new Function(src.slice(src.indexOf('function fsSharedPanStock('),src.indexOf('function fsFryingAttackCompliance('))+'return fsSharedPanStock')();
test('shared preparation stock is fresh, internally consistent and never assumes unknown zero',()=>{
 const now=1797174600000,panStock={at:now-1000,available:4,loaned:1,total:5,loans:[{id:9,name:'Member'}]};
 assert.equal(select({panStock},now),panStock);
 assert.equal(select({panStock},now+1200000),null);
 assert.equal(select({panStock:{...panStock,total:6}},now),null);
 assert.equal(select({},now),null);
 assert.equal(select({panStock:{...panStock,at:now+1}},now),null);
});
test('leadership preparation load consumes shared armoury instead of personal inventory',()=>{
 assert.ok(src.includes('Promise.resolve(fsSharedPanStock(shared))'));
 assert.ok(!src.includes('stock&&!officialRefresh?Promise.resolve(stock):fsFactionPanInventory()'));
});
