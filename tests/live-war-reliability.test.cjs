'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const part=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i+1);assert.ok(i>=0&&j>i);return src.slice(i,j);};
const status=part('function fsNativeStatus(','function fsOrderNativeRows(');
const shared=part('function fsSharedPublicRoster(','function fsLiveClock(');
const now=1760000000000;
test('CoreStaxx public observations recover hospital countdown and last action without extending freshness',()=>{
 const parse=new Function(status+shared+'return fsSharedPublicRoster')();
 const rows=new Map([[1,{state:'Hospital',stateUntil:now/1000+120,last:now/1000-60,actionStatus:'Idle',observedAt:now-180000}],[2,{state:'Okay',observedAt:now-600001}],[3,{state:'Okay',observedAt:now+1}]]);
 const r=parse(rows,now);
 assert.equal(r.size,1);assert.equal(r.get(1).until,now+120000);assert.equal(r.get(1).lastAt,now-60000);assert.equal(r.get(1).status,'hospital');assert.equal(r.get(1).source,'CoreStaxx');
 assert.equal(parse(rows,now+600002),null);
});
test('fresh official status wins over shared state and incompatible hospital deadlines are not borrowed',()=>{
 const official=new Map([[1,{status:'ready',until:null,lastAt:null,lastStatus:''}],[2,{status:'hospital',until:null,lastAt:null}]]);
 const rows=new Map([[1,{state:'Hospital',stateUntil:now/1000+120,last:now/1000-60,observedAt:now-1000}],[2,{state:'Hospital',stateUntil:now/1000+90,observedAt:now-1000}]]);
 const effective=new Function('fsLiveValue','fsNativeMemberData',status+part('const fsCountryPatterns=','function fsClearCountryHeadings(')+shared+'return fsEffectiveEnemyRoster')(()=>official,()=>({enemies:rows}));
 const r=effective(now);assert.equal(r.get(1).status,'ready');assert.equal(r.get(1).until,null);assert.equal(r.get(1).lastAt,now-60000);assert.equal(r.get(2).until,now+90000);
});
test('score orientation can be recovered from the visible verified opponent header without an API score',()=>{
 const label={textContent:'LEAD TARGET 846 / 2,700',contains:()=>false};
 const header={textContent:'Animal farm vs Syndicate of the Godless'};
 const cell=(text,position)=>({textContent:text,childElementCount:0,getClientRects:()=>[{}],compareDocumentPosition:()=>position});
 const left=cell('189',4),right=cell('1,035',2);
 const box={textContent:header.textContent+' '+left.textContent+' '+label.textContent+' '+right.textContent,contains:el=>el===box,querySelectorAll:()=>[header,left,right],parentElement:null};
 label.parentElement=box;
 const doc={body:{},createTreeWalker:el=>{let pending=true;return {nextNode:()=>pending?(pending=false,{nodeValue:el.textContent}):null};}};
 const read=new Function('document','NodeFilter','Node','verified',part('function fsReadFinishNative(','function fsFinishForecast(')+'return fsReadFinishNative')(doc,{SHOW_TEXT:4},{DOCUMENT_POSITION_FOLLOWING:4,DOCUMENT_POSITION_PRECEDING:2},{war:{opponentName:'Animal farm'}});
 const result=read({label,box},null);
 assert.deepEqual(result,{net:846,ours:1035,theirs:189,target:2700,lead:846,nativeSigned:true});
 assert.equal(read({label,box},{enemyName:'Other faction',gap:99}).nativeSigned,false);
});
test('member layout keeps advisory skull semantics and removes duplicate energy only when top bar is visible',()=>{
 assert.match(src,/skullSignal\?\.kind==='potential'\?'Potential Black Skull'/);
 assert.match(src,/energyLine\.hidden=!barHost\.hidden&&!fsLiveWarStrip\.hidden/);
 assert.match(src,/feedLine\.hidden=!canViewWarReadiness\(verified\)/);
 assert.match(src,/\.fsnw-enhanced > \.fsnw-skull-mark\{position:absolute!important;right:4px!important/);
 assert.doesNotThrow(()=>new Function(src));
});
