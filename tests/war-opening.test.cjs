'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
test('opening strategy is lazy, advisory, current-war scoped and leadership restricted',()=>{
 const code=src.slice(src.indexOf('function renderOpeningStrategy('),src.indexOf('function periodButtons('));
 for(const t of ["v3('war-opening','GET',auth)","canViewWarReadiness(verified)","r?.phase?.warId!==warId","token!==serial","!parent.open","No orders or assignments are published","warViewNodes.opening?.tick()","Historical opening-hour activity"])assert.ok(code.includes(t),t);
 assert.doesNotThrow(()=>new Function(src));assert.doesNotMatch(src,/[^\x00-\x7f]/);
});

test('opening dashboard measures distinguish missing data from a measured zero',()=>{
 const code=src.slice(src.indexOf('function warVisualMeasure('),src.indexOf('function renderOpeningStrategy('));
 function make(tag,text,parent,cls){const el={tag,textContent:text,className:cls,dataset:{},children:[],attrs:{},style:{setProperty(k,v){this[k]=v}},setAttribute(k,v){this.attrs[k]=v}};if(parent)parent.children.push(el);return el;}
 const measure=new Function('make',code+';return warVisualMeasure')(make);
 const host=make('div');let clicked=0;
 const zero=measure(host,'Readiness',0,12,'0 / 12','#38bdf8',()=>clicked++);
 assert.equal(zero.children[0].dataset.known,'true');assert.equal(zero.children[0].style['--ring-fill'],'0%');zero.onclick();assert.equal(clicked,1);
 const unknown=measure(host,'Readiness',null,12,'Unknown','#38bdf8');
 assert.equal(unknown.children[0].dataset.known,'false');
 const half=measure(host,'Attendance',6,12,'6 / 12','#38bdf8');
 assert.equal(half.children[0].style['--ring-fill'],'50%');
});
test('opening activity separates metrics and full assessment remains available',()=>{
 const w=src.slice(src.indexOf('function renderOpeningStrategy('),src.indexOf('function renderTacticalWindows('));
 assert.match(w,/\['online','scannerActive'\]/);
 assert.match(w,/w.metric===metric&&Number.isFinite\(w.ours\)&&Number.isFinite\(w.theirs\)/);
 assert.match(w,/Historical matched hours \(TCT\), not a live forecast/);
 assert.match(w,/detail\(content,'plan','Suggested battle plan'\)/);
 assert.match(w,/detail\(content,'risks','Assessment warnings/);
 assert.match(w,/if\(live\(\)\)navigate/);
});
