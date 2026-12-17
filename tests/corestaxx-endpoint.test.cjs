'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const host='corestaxx.tom-peters.workers.dev';
const previous='warstaxx-shared-orders.tom-peters.workers.dev';
for(const file of ['FactionStaxx.user.js','development/FactionStaxx.readable.user.js']){
 test(file+' uses only the verified CoreStaxx endpoint and matching native grant',()=>{
  const source=fs.readFileSync(path.join(__dirname,'..',file),'utf8');
  const header=source.slice(0,source.indexOf('// ==/UserScript=='));
  const connects=[...header.matchAll(/^\/\/\s+@connect\s+(\S+)\s*$/gm)].map(m=>m[1]);
  assert.equal(connects.filter(x=>x===host).length,1);
  assert.ok(!connects.includes(previous));
  assert.ok(!connects.includes('*'));
  assert.equal(source.split('https://'+host).length-1,1);
  assert.ok(!source.includes(previous));
 });
}
