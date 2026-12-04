'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const part=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i+1);assert.ok(i>=0&&j>i);return src.slice(i,j);};
const api=new Function(part('function fsChainTacticalCue(','function fsNativePlanSelection(')+'return {cue:fsChainTacticalCue,native:fsNativeChainAdvice}')();
const chain={count:49,cooldown:0,remaining:25,source:'native'},primary={id:20};
test('critical and urgent warnings preserve current order and require an eligible target',()=>{
 const c=api.cue(chain,'attack',primary);assert.equal(c.critical,true);assert.equal(c.short,'Chain critical 25s');
 assert.match(c.guidance,/Coordinate with leadership before chain hit/);
 for(const order of ['hold','turtle','travel','unknown'])assert.match(api.cue(chain,order,primary).guidance,/Follow current order/);
 assert.match(api.cue(chain,'attack',null).guidance,/Follow current order/);
 assert.equal(api.cue({...chain,remaining:90},'attack',primary).critical,false);
 assert.equal(api.native(chain,'attack',primary),c.text);
});
test('native unknown count can warn on an active timer; API estimates remain labelled',()=>{
 assert.equal(api.cue({...chain,count:null},'hold',null).critical,true);
 assert.equal(api.cue({...chain,count:null,source:'api'},'hold',null),null);
 assert.equal(api.cue({...chain,source:'api'},'attack',primary).short,'Chain critical ~25s');
 for(const patch of [{remaining:0},{remaining:-1},{remaining:NaN},{cooldown:1},{count:0}])assert.equal(api.cue({...chain,...patch},'attack',primary),null);
 assert.match(api.cue({...chain,remaining:180},'attack',primary).short,/Milestone 50/);
 assert.equal(api.cue({...chain,count:30,remaining:180},'attack',primary),null);
});
test('shared cue uses existing top bar hint and an independently updated dashboard notice',()=>{
 assert.match(src,/fsChainTacticalCue\(fsChainSnapshot\(now\),advice.order,advice.next\)/);
 assert.match(src,/barHint.textContent=cue.short/);
 assert.doesNotMatch(src,/barPlan.textContent='Chain '/);
 assert.match(src,/chainNotice.hidden=!cue/);
 assert.match(src,/fsNativeChainAdvice\(chain,displayOrder,decision.next\)/);
 assert.doesNotThrow(()=>new Function(src));
});
