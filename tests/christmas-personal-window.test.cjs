'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const src=require('./support/readable-bundle.cjs').readReadableBundle();
const block=src.split('// BEGIN CHRISTMAS PERSONAL WINDOW')[1].split('// END CHRISTMAS PERSONAL WINDOW')[0];
const f=new Function(block+'return {fsChristmasPersonalWindow,fsChristmasPersonalStatus}')();
const base={year:2026,start:'2026-12-19T14:15',end:'2026-12-31T14:15'};
test('manual personal dates validate TCT and cannot become verified evidence',()=>{
 const w=f.fsChristmasPersonalWindow({...base,confirmed:true,source:'official-verified'},2026);
 assert.equal(w.startAt,Date.parse('2026-12-19T14:15:00Z'));assert.equal(w.confirmed,false);assert.equal(w.source,'manual');
 for(const patch of [{year:2025},{start:'2026-12-32T10:00'},{end:'2026-12-19T14:15'},{end:'2027-01-16T00:00'},{start:'2026-11-30T23:00'}])assert.equal(f.fsChristmasPersonalWindow({...base,...patch},2026),null);
});
test('personal countdown handles boundaries without asserting live event access',()=>{
 const w=f.fsChristmasPersonalWindow(base,2026);
 assert.deepEqual(f.fsChristmasPersonalStatus(w,w.startAt-1),{phase:'before',remaining:1});
 assert.equal(f.fsChristmasPersonalStatus(w,w.startAt).phase,'within');
 assert.equal(f.fsChristmasPersonalStatus(w,w.endAt).phase,'after');
 assert.equal(f.fsChristmasPersonalStatus(null,w.startAt).phase,'unknown');
 assert.ok(src.includes("factionstaxx-christmas-personal-window-v1:"));
 assert.ok(src.includes("does not unlock rewards, prove eligibility or confirm official dates"));
 assert.doesNotThrow(()=>new Function(src));
});
// Exercise the actual readable editor with a synthetic DOM, not just source-string checks.
function localEditorFixture(){
 const state={connected:true,allowed:true},writes=[],effects=[],nodes=[];
 function make(tag,text,parent,classes){
  const listeners=new Map(),node={tag,textContent:text??'',className:classes||'',children:[],dataset:{},value:'',
   get isConnected(){return state.connected},addEventListener(name,handler){listeners.set(name,handler)},emit(name){listeners.get(name)?.()}};
  nodes.push(node);if(parent)parent.children.push(node);return node;
 }
 function button(label,parent,action,classes){const node=make('button',label,parent,classes);node.click=action;return node;}
 const begin=src.indexOf('function renderChristmasPersonalWindow(');
 const finish=src.indexOf('\n}',begin)+2;
 const editor=src.slice(begin,finish);
 const clockModel=src.split('// BEGIN PERSONAL TORN CALENDAR MODEL')[1].split('// END PERSONAL TORN CALENDAR MODEL')[0];
 const code=new Function('make','button','state','writes','effects','base',clockModel+'\n'+block+'\n'+
  'const fsSeasonalOwnerCurrent=(fresh,member,year)=>fresh()&&member===123&&year===2026;'+
  'const fsChristmasPersonalRead=()=>fsChristmasPersonalWindow(base,2026),fsChristmasPersonalText=()=>"";'+
  'const fsInputControl=(parent,type)=>make("input",null,parent,type),fsStatusNotice=(parent,text)=>make("p",text,parent,"notice");'+
  'const localStorage={setItem:(key,value)=>writes.push(["set",key,JSON.parse(value)]),removeItem:key=>writes.push(["remove",key])};'+
  'const syncChristmasFestive=()=>effects.push("festive"),fsEventAutoEnabled=()=>true,fsEventScheduleSync=(member,year)=>effects.push([member,year]);'+
  editor+';return {renderChristmasPersonalWindow,fsPersonalCalendarLocalClock};');
 const api=code(make,button,state,writes,effects,base);
 const root=make('div');api.renderChristmasPersonalWindow(root,123,2026,()=>state.allowed);
 const [start,end]=nodes.filter(n=>n.tag==='input');
 const preview=nodes.find(n=>n.tag==='p'&&n.textContent.startsWith('Opening - Local:'));
 assert.ok(preview,'saved valid TCT values have an initial local preview');
 const click=label=>nodes.find(n=>n.tag==='button'&&n.textContent===label).click();
 return {state,writes,effects,start,end,preview,click,local:api.fsPersonalCalendarLocalClock};
}
test('local preview updates without writes, then explicit save keeps TCT values authoritative',()=>{
 const x=localEditorFixture();
 assert.equal(x.preview.textContent,'Opening - '+x.local(Date.parse(base.start+':00Z'))+' | Closing - '+x.local(Date.parse(base.end+':00Z')));
 x.start.value='2026-12-20T01:15';x.start.emit('input');
 assert.match(x.preview.textContent,/Opening - Local:/);
 assert.equal(x.preview.textContent,'Opening - '+x.local(Date.parse(x.start.value+':00Z'))+' | Closing - '+x.local(Date.parse(base.end+':00Z')));
 assert.deepEqual(x.writes,[]);assert.deepEqual(x.effects,[]);
 x.click('Save personal times');
 assert.equal(x.writes.length,1);assert.equal(x.writes[0][2].start,'2026-12-20T01:15');
 assert.equal(x.writes[0][2].startAt,Date.UTC(2026,11,20,1,15));assert.equal(x.writes[0][2].confirmed,false);
 assert.deepEqual(x.effects,['festive',[123,2026]]);
});
test('invalid or revoked editor cannot save, and clear resets the local preview',()=>{
 const x=localEditorFixture();
 x.end.value='2026-12-18T01:15';x.end.emit('input');
 assert.equal(x.preview.textContent,'Enter both valid TCT times to see their local equivalents.');
 x.click('Save personal times');assert.deepEqual(x.writes,[]);assert.deepEqual(x.effects,[]);
 x.state.allowed=false;x.end.value=base.end;x.end.emit('input');x.click('Save personal times');x.click('Clear personal times');
 assert.equal(x.preview.textContent,'Enter both valid TCT times to see their local equivalents.');
 assert.deepEqual(x.writes,[]);assert.deepEqual(x.effects,[]);
 x.state.allowed=true;x.state.connected=false;x.end.emit('input');x.click('Save personal times');assert.deepEqual(x.writes,[]);
 x.state.connected=true;x.end.emit('input');assert.match(x.preview.textContent,/Opening - Local:/);
 x.click('Clear personal times');assert.equal(x.start.value,'');assert.equal(x.end.value,'');
 assert.equal(x.preview.textContent,'Enter both valid TCT times to see their local equivalents.');
 assert.deepEqual(x.writes,[['remove','factionstaxx-christmas-personal-window-v1:123:2026']]);
 assert.deepEqual(x.effects,['festive',[123,2026]]);
});
