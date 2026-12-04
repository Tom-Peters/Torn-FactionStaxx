'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
test('command view supports conserve and labels mature evidence without issuing orders',()=>{
 const block=src.slice(src.indexOf('function drawStrategy(){'),src.indexOf('function updateChainClock(){'));
 assert.match(block,/conserve:'#fbbf24'/);
 assert.match(block,/const eff=d.efficiency/);
 assert.match(block,/Mature checked window; not a live total/);
 assert.match(block,/if\(d.suggestedOrder&&!d.override\)/);
 assert.match(block,/confirm.checked=false/);
});
