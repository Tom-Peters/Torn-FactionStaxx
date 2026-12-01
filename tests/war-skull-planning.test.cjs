'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
test('Skull planning is lazy, server-authorised, confirmed and revisioned',()=>{
 const code=src.slice(src.indexOf('function renderSkullPlanning('),src.indexOf('function periodButtons('));
 for(const t of ["v3('war-skulls','GET',auth)","v3('war-skulls','PUT',auth,{warId,revision:data.revision,command})","canViewWarReadiness(verified)","r.canManage===true","data?.rosterComplete","!parent.open","token!==serial","Confirm shared plan change","warViewNodes.skulls?.tick()"])assert.ok(code.includes(t),t);
 assert.doesNotThrow(()=>new Function(src));assert.doesNotMatch(src,/[^\x00-\x7f]/);
});
