'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const part=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)+1));
const summary=new Function(part('function fsNativeImpactNumber(','function fsNativeFriendlyNet(')+part('function fsExpandedCombatSummary(','function fsRenderExpandedCombat(')+'return fsExpandedCombatSummary')();
const base={enemy:true,place:{country:'Torn',phase:'present'},status:'hospital',last:41,history:{wins:30,losses:0,draws:0,average:9.02,incoming:3,other:0},personal:{count:1000}};
test('enemy expansion separates compact outcomes and secondary information',()=>{
 const m=summary(base);assert.deepEqual(m.metrics.map(x=>x.slice(0,2)),[['Wins','30'],['Losses','0'],['Stalemates','0'],['Avg respect','9.02']]);assert.match(m.note,/not lifetime/);assert.deepEqual(m.extra.find(x=>x[0]==='Incoming encounters'),['Incoming encounters','3']);
});
test('missing history is unknown, not zero; provisional friendly net retains marker',()=>{
 assert.equal(summary({...base,personal:null}).metrics[0][1],'Unknown');
 const m=summary({...base,enemy:false,earned:21,net:{value:21,assumed:true}});assert.equal(m.metrics[2][1],'21*');assert.match(m.note,/Provisional/);
});
test('expanded detail preserves manual navigation and an independent more-details control',()=>{
 assert.match(src,/fsnw-detail-more/);assert.match(src,/details.dataset.more=String\(shown\)/);assert.match(src,/attack.hidden=!enemy\|\|status!=='ready'/);assert.doesNotThrow(()=>new Function(src));
});
