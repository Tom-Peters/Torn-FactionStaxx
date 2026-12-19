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
test('native map proof is local, foreground, permission and war scoped; official mode alone also permits personal overlay tools',()=>{
 const code=region(context,'function fsChristmasNativeLivePage','function fsChristmasStatusProgress');
 const state={path:'/christmas_town.php',focus:true,visible:true,permission:true,war:false,native:true,overlay:true,mode:'preview'};
 const map={isConnected:true,getClientRects:()=>[1],getBoundingClientRect:()=>({width:320,height:320})};
 const town={getClientRects:()=>[1],querySelector:()=>map};
 const doc={get hidden(){return !state.visible;},hasFocus:()=>state.focus,querySelector:()=>state.native?town:null};
 const loc={get pathname(){return state.path;}};
 const f=new Function('state','document','location','allowedFeature','warWorkspaceActive','getComputedStyle','fsChristmasOverlayCurrent','fsChristmasDisplayMode',code+'\nreturn {native:fsChristmasNativeLivePage,tools:fsChristmasPersonalToolsActive}')(state,doc,loc,()=>state.permission,()=>state.war,()=>({visibility:'visible'}),()=>state.overlay,()=>state.mode);
 assert.equal(f.tools(),true);assert.equal(f.native(),true);
 for(const [name,value] of [['path','/gym.php'],['focus',false],['visible',false],['permission',false],['war',true],['native',false]]){const before=state[name];state[name]=value;assert.equal(f.native(),false,name);state[name]=before;}
 state.native=false;assert.equal(f.tools(),false);state.mode='event';assert.equal(f.tools(),true);state.overlay=false;assert.equal(f.tools(),false);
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
