'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const code=src.split('// BEGIN OWNER SUITE MODULE SETTINGS\n')[1].split('// END OWNER SUITE MODULE SETTINGS')[0];
const now=Date.now(),identity={member:true,id:2},verified={id:2,suiteOwner:true,permissions:['personal']},session={token:'fixture',expires:now+60000};
const rows=['training','profit','company','hub'].map(id=>({id,available:id!=='hub',enabled:false}));
const view={version:1,stage:'catalogue-preview',modules:rows};
function node(text,parent){const n={textContent:text,children:[],hidden:false,disabled:false,setAttribute(){},replaceChildren(){this.children=[]}};parent?.children.push(n);return n;}
function fixture(read){const a={...verified},i={...identity},ss={...session},box=node(),panel=node(),calls=[];
 const f=new Function('make','button','identityBox','panel','verified','identity','session','v3','let connectionEpoch=1;'+code+'return {scope:fsSuiteOwnerScope,parse:fsSuiteModuleView,sync:fsSuiteSettingsSync,request:fsSuiteRequest,section:fsSuiteSettings,rows:fsSuiteRows,message:fsSuiteMessage,refresh:fsSuiteRefresh};')((tag,text,parent)=>node(text,parent),(text,parent,fn)=>Object.assign(node(text,parent),{onclick:fn}),box,panel,a,i,ss,async(...args)=>{calls.push(args);return read(...args)});
 return {...f,a,i,ss,box,panel,calls};}
test('module settings fail closed for ordinary members, expired session, and identity mismatch',()=>{
 const f=fixture(async()=>view);assert.ok(f.scope(verified,identity,session,1,now));
 for(const [a,i,s] of [[{...verified,suiteOwner:false},identity,session],[verified,{...identity,id:1},session],[verified,identity,{...session,expires:now}],[{...verified,permissions:[]},identity,session]])assert.equal(f.scope(a,i,s,1,now),null);
 f.a.suiteOwner=false;f.sync(true);assert.equal(f.section.hidden,true);assert.equal(f.calls.length,0);
});
test('server-confirmed toggles, unavailable modules and hidden panel issue no extra requests',async()=>{
 const f=fixture(async(route,method,auth,change)=>change?{...view,modules:rows.map(m=>m.id===change.module?{...m,enabled:change.enabled}:m)}:view);
 f.sync(true);assert.equal(f.section.hidden,false);assert.equal(f.calls.length,0);
 await f.request();assert.equal(f.rows.children.length,4);assert.equal(f.rows.children[3].children[1].disabled,true);
 await f.request({module:'training',enabled:true});assert.equal(f.rows.children[0].children[1].checked,true);
 assert.deepEqual(f.calls[1],['suite-modules','PUT','fixture',{module:'training',enabled:true}]);
 await f.request({module:'hub',enabled:true});assert.equal(f.calls.length,2);f.sync(false);await f.request();assert.equal(f.calls.length,2);
});
test('discard in-flight responses after owner revocation or settings closure',async()=>{
 let release;const f=fixture(()=>new Promise(r=>release=r));f.sync(true);const p=f.request();f.a.suiteOwner=false;f.sync(true);release(view);await p;assert.equal(f.section.hidden,true);assert.equal(f.rows.children.length,0);
 assert.equal(f.parse({...view,modules:rows.map(m=>({...m,enabled:true}))}),null);
});
test('denied saves never remain optimistically enabled',async()=>{
 const f=fixture(async(route,method)=>{if(method==='PUT')throw Object.assign(Error('denied'),{status:403});return view;});f.sync(true);await f.request();await f.request({module:'training',enabled:true});assert.equal(f.section.hidden,true);assert.equal(f.rows.children.length,0);
});
