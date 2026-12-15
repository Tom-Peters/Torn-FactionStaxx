'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {renderIntegrationRuntime}=require('./sync-feature-sources.cjs');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
const source=read('src/core/registry/integration-runtime.js');
test('integration runtime is deterministically composed from tested static dependencies',()=>{
 assert.equal(source,renderIntegrationRuntime(read));
 assert.doesNotMatch(source,/\brequire\s*\(|\bmodule\.exports\b/);
 assert.throws(()=>renderIntegrationRuntime(p=>p.endsWith('torn-context-manager.cjs')?read(p).replace('./torn-page-context.cjs','./unapproved.cjs'):read(p)),/Unexpected integration dependency/);
});
test('generated browser factory is dormant and requires explicit admission and start',async()=>{
 const window=new EventTarget(),document=new EventTarget(),timers=new Map(),events=[];
 let next=0,admitted=false;
 window.location={href:'https://www.torn.com/gym.php'};
 window.setInterval=fn=>{timers.set(++next,fn);return next;};
 window.clearInterval=id=>timers.delete(id);
 document.hidden=false;document.hasFocus=()=>true;
 // Evaluating the bundle must not access browser globals or construct a scope.
 const create=vm.runInNewContext(source+'\nfsCreateBrowserActivationBoundary',{URL,AbortController});
 const boundary=create({platform:{window,document},admitted:()=>admitted,
  adapters:[{id:'gym',required:[],initialize(){events.push('init');},activate(scope){events.push('start');scope.own(()=>events.push('stop'));}}],
  readPlan:()=>({mounts:[{id:'gym',contexts:['gym'],requires:[],permitted:true,available:true,enabled:true}],services:[]})});
 assert.equal(timers.size,0);assert.deepEqual(events,[]);
 assert.equal((await boundary.start()).status,'UNAVAILABLE');assert.equal(timers.size,0);
 admitted=true;assert.equal((await boundary.start()).status,'APPLIED');assert.equal(timers.size,1);
 assert.deepEqual(events,['init','start']);
 window.location.href='https://www.torn.com/item.php';window.dispatchEvent(new Event('popstate'));
 await new Promise(resolve=>setImmediate(resolve));assert.deepEqual(events,['init','start','stop']);
 assert.equal((await boundary.close()).status,'CLOSED');assert.equal(timers.size,0);
});
