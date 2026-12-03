'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const p=new Function(src.slice(src.indexOf('function fsPulseEnemy('),src.indexOf('function fsNativeEnemyHeader('))+';return {enemy:fsPulseEnemy,count:fsPulseCount,label:fsPulseLabel,self:fsPulseSelfThreat}')();
test('pulse distinguishes complete counts, lower bounds and unknown evidence',()=>{
 const rows=[p.enemy('ready',null,{heavy:'assigned',recentHits:2},3,{recommended:true}),p.enemy('hospital',{seconds:45},{heavy:'unresolved',recentHits:null},0,null),p.enemy('ready',null,null,null,null)];
 for(const [key,value] of [['ready','2'],['heavy','>=1'],['soon','1'],['scorers','>=1'],['recent','>=1']])assert.equal(p.label(p.count(rows,key)),value);
 assert.equal(p.label(p.count([p.enemy('ready',null,null,null,null)],'heavy')),'?');
 assert.equal(p.label(p.count([],'ready')),'?');
});
test('personal under-fire indicator never counts outgoing or old attacks',()=>{
 const now=1000000;
 assert.equal(p.self(null,now),null);
 assert.equal(p.self({rows:new Map([[1,[{outgoing:false,win:true,at:now-1000},{outgoing:true,win:true,at:now-2000},{outgoing:false,win:true,at:now-400000}]]])},now),1);
});
