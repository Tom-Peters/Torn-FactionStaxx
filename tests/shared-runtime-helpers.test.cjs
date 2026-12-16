'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const src=require('./support/readable-bundle.cjs').readReadableBundle();
function between(start,end){const a=src.indexOf(start),b=src.indexOf(end,a+start.length);assert.ok(a>=0&&b>a,start);return src.slice(a,b);}
function segment(name){return between('function '+name+'(','\nfunction ');}
test('seasonal account and year checks retain short circuit order and caller-specific restrictions',()=>{
 const code=segment('fsSeasonalOwnerCurrent');
 const build=new Function('verified','fsSeasonalContext',code+'\nreturn [fsSeasonalOwnerCurrent,(check,member,year)=>check()&&verified?.id===member&&fsSeasonalContext().event.year===year];');
 function run(which,{active=true,owner=3,year=2026,missing=false}={}){
  const calls=[];const verify=missing?null:{get id(){calls.push('owner');return owner;}};
  const guard=build(verify,()=>{calls.push('season');return {event:{year}};})[which];
  return [guard(()=>{calls.push('caller');return active;},3,2026),calls];
 }
 for(const example of [{},{active:false},{active:0},{active:null},{missing:true},{owner:4},{year:2027}]){
  assert.deepEqual(run(0,example),run(1,example));
 }
 assert.deepEqual(run(0),[true,['caller','owner','season']]);
 assert.equal(src.split('()=>fsSeasonalOwnerCurrent(fresh,member,year)').length-1,6);
 assert.equal(src.split('()=>fsSeasonalOwnerCurrent(active,member,year)').length-1,2);
 assert.ok(src.includes('()=>fsSeasonalOwnerCurrent(fresh,member,year)&&!!editing'));
 assert.ok(src.includes('()=>fsSeasonalOwnerCurrent(fresh,member,year)&&box.isConnected'));
});
test('seasonal JSON fallback preserves false, zero, empty text, missing, parse and storage failures',()=>{
 const build=new Function('localStorage',segment('fsSeasonalReadJson')+'\n'+segment('fsSeasonalReadPrefixedJson')+'\nreturn [fsSeasonalReadJson,fsSeasonalReadPrefixedJson];');
 const fallback={unknown:true};
 for(const raw of [null,'','null','false','0','""','"value"','{"x":0}','[]','broken',new Error('blocked')]){
  const calls=[];const storage={getItem(key){calls.push(key);if(raw instanceof Error)throw raw;return raw;}};
  const [direct,prefixed]=build(storage);
  const baseline=(k,f)=>{try{return JSON.parse(storage.getItem(k)||'null')??f}catch{return f}};
  const expected=baseline('owner:year',fallback);
  assert.deepEqual(direct('owner:year',fallback),expected);
  assert.deepEqual(prefixed('owner:', 'year',fallback),expected);
  assert.deepEqual(calls,['owner:year','owner:year','owner:year']);
  if(expected===fallback)assert.equal(direct('owner:year',fallback),fallback);
  const before=calls.length;assert.equal(prefixed('owner:',Symbol(),fallback),fallback);assert.equal(calls.length,before);
 }
 assert.equal(src.split('const read=fsSeasonalReadJson;').length-1,4);
 assert.equal(src.split('=>fsSeasonalReadPrefixedJson(prefix,suffix,fallback)').length-1,2);
});
test('both training integration paths retain foreground, phase, permission and event guards',()=>{
 const code=segment('fsModulePilotGymForeground');
 const old="!document.hidden&&document.hasFocus()&&location.pathname==='/gym.php'&&statusBarAllowed()&&['training','peace'].includes(verified?.war?.phase)&&!warWorkspaceActive()&&fsChristmasDisplayMode(Date.now())!=='event'&&!fsOtherActiveEvent(Date.now())";
 const build=new Function('document','location','statusBarAllowed','verified','warWorkspaceActive','fsChristmasDisplayMode','fsOtherActiveEvent','Date',code+'\nreturn [fsModulePilotGymForeground,()=>'+old+'];');
 function run(which,options){
  const p={hidden:false,focused:true,path:'/gym.php',allowed:true,phase:'training',war:false,season:'normal',other:false,...options},calls=[];
  const f=build({get hidden(){calls.push('hidden');return p.hidden;},hasFocus(){calls.push('focus');return p.focused;}},{get pathname(){calls.push('path');return p.path;}},()=>{calls.push('allowed');return p.allowed;},{war:{phase:p.phase}},()=>{calls.push('war');return p.war;},()=>{calls.push('season');return p.season;},()=>{calls.push('other');return p.other;},{now(){calls.push('now');return 1;}})[which];
  return [f(),calls];
 }
 for(const p of [{},{phase:'peace'},{hidden:true},{focused:false},{path:'/index.php'},{allowed:false},{phase:'war'},{phase:undefined},{war:true},{season:'event'},{other:true}])assert.deepEqual(run(0,p),run(1,p));
 assert.equal(run(0,{})[0],true);
 assert.equal(src.split('isGymForeground:fsModulePilotGymForeground,').length-1,2);
});
test('shared gym evidence keeps separate row ID, deduplication, range and unknown handling',()=>{
 const code=between('const STATS=','function parseActivityEvent(')+'\n'+between('function summarizeOwnGym(','const ownItemCache=');
 const {parseGymLog:parse,summarizeOwnGym:sum}=new Function(code+'\nreturn {parseGymLog,summarizeOwnGym};')();
 const row=(id,data,timestamp=100,category='Gym')=>({id,timestamp,details:{category},data});
 const simple=row('a',{strength_increased:'1,234.25',energy_used:'25',trains:0});
 const alternate=row('b',{stat:'defence',gain:'50.5',energy_used:-1,trains:'2'});
 const nested=row('c',{stat:'speed',gain:99,result:{stat:'dexterity',gain:3}});
 const many=row('bad',{strength_increased:1,defense_increased:1});
 const invalid=row('invalid',{stat:'strength',gain:'1,2'});
 const empty=row('',{strength_increased:2});
 const long=row('x'.repeat(129),{strength_increased:4});
 assert.deepEqual(parse(simple,0,200),{id:'a',at:100000,stat:'strength',gain:1234.25,energy:25,trains:0});
 assert.deepEqual(parse(alternate,0,200),{id:'b',at:100000,stat:'defense',gain:50.5,energy:null,trains:2});
 assert.equal(parse(nested,0,200).stat,'dexterity');
 for(const r of [many,invalid,empty,long,row('late',{strength_increased:1},201),row('other',{strength_increased:1},100,'Attack'),row('overflow',{stat:'speed',gain:'9'.repeat(400)}),row('zero',{stat:'speed',gain:0})])assert.equal(parse(r,0,200),null);
 assert.deepEqual(sum([simple,simple,alternate,nested,many,invalid,empty,long,row('late',{strength_increased:1},201)],0,200),{gain:1293.75,energy:25,trains:2});
 assert.deepEqual(sum([many,invalid],0,200),{gain:null,energy:null,trains:null});
});
test('shared navigation grouping retains order, ignoring unknown keys in definitions and preserving extras',()=>{
 const nav=between('const CIRCLE_NAV_GROUPS=','function circleGroupFor(');
 const {group,normal,circle}=new Function(nav+'\nreturn {group:fsGroupPermittedNavigation,normal:fsNavigationGroups,circle:circleNavGroups};')();
 function old(available,sections){
  const byKey=new Map(available),used=new Set();
  const groups=sections.map(([label,keys])=>[label,keys.filter(k=>byKey.has(k)).map(k=>{used.add(k);return [k,byKey.get(k)]})]).filter(([,items])=>items.length);
  const extra=available.filter(([k])=>!used.has(k));if(extra.length)groups.push(['Other',extra]);return groups;
 }
 const sections=[['A',['b','a','missing']],['B',['c','a']],['Empty',['missing']]];
 for(const available of [[],[['a','A']], [['a','A'],['b','B'],['c','C'],['other','O']],[['a','first'],['a','last'],['extra','X'],['extra','Y']]])assert.deepEqual(group(available,sections),old(available,sections));
 assert.deepEqual(normal([['unknown','Unknown']],false),[]);
 assert.deepEqual(normal([['unknown','Unknown']],true),circle([['unknown','Unknown']]));
});
test('shared resource metric and OC estimated-share display preserve unavailable values and zero',()=>{
 const rc=between('function resourceValuation(','function resourceMemberRows(');
 const {metric,valuation,compare}=new Function(rc+'\nreturn {metric:resourceItemMetric,valuation:resourceValuation,compare:resourceItemCompare};')();
 const money=new Function(segment('fsPersonalOcMoney')+'\nreturn fsPersonalOcMoney;')();
 const items=[{key:'a',label:'A',personal:0,faction:5,unknown:4},{key:'b',label:'B',personal:2,faction:0,unknown:0},{key:'c',label:'C',personal:0,faction:0,unknown:3}],prices={a:0,b:10};
 for(const i of items)for(const key of ['units','faction','personal','unknown','unpriced'])assert.equal(metric(i,key,prices),key==='units'?i.faction+i.personal:valuation([i],prices)[key]);
 assert.equal(metric(items[0],'faction',prices),0);assert.equal(metric(items[2],'personal',prices),null);
 assert.deepEqual([...items].sort((a,b)=>compare(a,b,'personal',prices)).map(i=>i.key),['b','a','c']);
 for(const v of [0,1,99999,-1,1.5,null,NaN,Infinity,'1000',Number.MAX_SAFE_INTEGER+1])assert.equal(money(v),Number.isSafeInteger(v)&&v>=0?'$'+v.toLocaleString('en-US'):'Not enough data');
});
