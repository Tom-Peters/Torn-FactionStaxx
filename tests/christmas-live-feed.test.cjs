'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const context=fs.readFileSync(require.resolve('../src/features/events/event-context.js'),'utf8');
const evidence=fs.readFileSync(require.resolve('../src/features/events/reward-evidence.js'),'utf8');
const region=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const model=region(evidence,'const fsCtEvidenceLimit','function renderChristmasRewardEvidence')+region(evidence,'function fsCtLiveActivitySummary','let fsCtLiveFeed=null');
const {summary,ids,refs,window,merge}=new Function(model+'\nreturn {summary:fsCtLiveActivitySummary,ids:fsCtLiveItemIds,refs:fsCtLiveItemRefs,window:fsCtLiveActivityWindow,merge:fsCtEvidenceMerge}')();
const now=Date.UTC(2026,11,19,18),w=window(now),row=(id,type,data,category='Christmas town')=>({id,timestamp:w.to-10,details:{id:type,title:'Fixture activity',category},data});
test('today-only official IDs distinguish item and key finds, not quantities',()=>{
 const a=row('a',8930,{item:206}),b=row('b',8931,{key:'gold'}),c=row('c',8999,{item:1});
 const rows=merge([], [a,a,b,c],w);assert.deepEqual(summary(rows),{items:1,keys:1,activities:3});
 assert.equal(merge([], [row('x',8930,{},'Gym')],w),null);
 assert.equal(merge([], [{...a,timestamp:w.from-1}],w),null);
 assert.equal(merge(rows,[{...a,details:{...a.details,id:8931}}],w),null);
});
test('only explicit item IDs on known item finds; no inferred quantities or unrelated data',()=>{
 assert.deepEqual(ids(row('a',8930,{items:[{id:206,quantity:9},{id:206},{id:7}]})),[7,206]);
 assert.deepEqual(ids(row('a',8930,{item:'206'})),[206]);
 assert.deepEqual(ids(row('a',8930,{item:'206 bottles'})),[]);
 assert.deepEqual(ids(row('a',8930,{item:0})),[]);
 assert.deepEqual(ids(row('a',8931,{item:206})),[]);
 assert.deepEqual(ids(row('a',8930,{quantity:999})),[]);
 const out=refs({a:[206,206],b:[17],x:[12]},[row('a',8930),row('b',8931)]);
 assert.deepEqual({...out},{a:[206]});
});
test('native map proof tolerates zero-size positioned layers; only trusted manual interaction can operate during PDA focus loss',()=>{
 const code=region(context,'function fsChristmasNativeMapContext','function fsChristmasStatusProgress');
 const state={path:'/christmas_town.php',focus:true,visible:true,permission:true,war:false,native:true,overlay:true,mode:'preview',hiddenLayer:false,offscreen:false};
 const town={isConnected:true,getClientRects:()=>[1],getBoundingClientRect:()=>state.offscreen?{left:0,top:900,right:300,bottom:1200,width:300,height:300}:{left:0,top:10,right:300,bottom:310,width:300,height:300},querySelector:sel=>sel==='.items-layer'?map:null};
 const map={isConnected:true,parentElement:town,getClientRects:()=>[],getBoundingClientRect:()=>({width:0,height:0})};
 const doc={get hidden(){return !state.visible;},hasFocus:()=>state.focus,querySelector:()=>state.native?town:null};
 const loc={get pathname(){return state.path;}};
 const f=new Function('state','document','location','window','allowedFeature','warWorkspaceActive','getComputedStyle','fsChristmasOverlayCurrent','fsChristmasOverlayChromeAllowed','fsChristmasDisplayMode',code+'\nreturn {native:fsChristmasNativeLivePage,tools:fsChristmasPersonalToolsActive,manual:fsChristmasManualMapAccess}')(state,doc,loc,{innerWidth:400,innerHeight:800},()=>state.permission,()=>state.war,el=>({visibility:'visible',display:el===map&&state.hiddenLayer?'none':'block',opacity:'1'}),()=>state.overlay&&state.focus,()=>state.overlay&&state.visible&&state.permission&&!state.war&&state.path==='/christmas_town.php',()=>state.mode);
 assert.equal(f.native(),true);assert.equal(f.tools(),true);
 state.focus=false;assert.equal(f.native(),false);assert.equal(f.tools(),false);assert.equal(f.manual({isTrusted:false}).map,undefined);assert.equal(f.manual({isTrusted:true}).map,map);
 for(const [name,value] of [['path','/gym.php'],['visible',false],['permission',false],['war',true],['native',false],['hiddenLayer',true],['offscreen',true]]){const before=state[name];state[name]=value;assert.equal(f.manual({isTrusted:true}).map,undefined,name);state[name]=before;}
 state.focus=true;state.native=false;assert.equal(f.tools(),false);state.mode='event';assert.equal(f.tools(),true);state.overlay=false;assert.equal(f.tools(),false);
 assert.doesNotMatch(code,/eventCalendar\s*=|fsConfirmedChristmasWindows\s*=/);
});
test('live tracker keeps personal logs device-local and uses guarded budgeted transport',()=>{
 const runtime=evidence.slice(evidence.indexOf('let fsCtLiveFeed=null;'));
 assert.match(runtime,/state\.scope===fsCtLiveFeedScope\(\)/);
 assert.match(runtime,/owner\?\.profile\?\.id!==state\.member/);
 assert.match(runtime,/e\?\.isTrusted!==true/);
 assert.match(runtime,/state\.last<\(manual\?15000:60000\)/);
 assert.match(runtime,/state\.generation===generation/);
 assert.match(runtime,/fsReadTornUrl\(url,apiKey,true,null,live\)/);
 assert.doesNotMatch(runtime,/\b(?:fetch|v3|GM_xmlhttpRequest|setInterval|fsEventScheduleSync)\s*\(/);
});
