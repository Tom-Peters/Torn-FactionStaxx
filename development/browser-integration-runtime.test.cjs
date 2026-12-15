'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {renderIntegrationRuntime}=require('./sync-feature-sources.cjs');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
const source=read('src/core/registry/integration-runtime.js');
test('integration runtime is deterministically composed from tested static dependencies',()=>{
 assert.equal(source,renderIntegrationRuntime(read));
 assert.doesNotMatch(source,/\brequire\s*\(|\bmodule\.exports\b/);
 assert.throws(()=>renderIntegrationRuntime(p=>p.endsWith('torn-context-manager.cjs')?read(p).replace('./torn-page-context.cjs','./unapproved.cjs'):read(p)),/Unexpected coordinated pilot dependency/);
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

test('generated Training registration accepts only a connected visible native Gym host',async()=>{
 const window=new EventTarget(),document=new EventTarget(),timers=new Map();
 let next=0,allowed=false,anchorCalls=0,reads=0,subscribers=new Set();
 window.location={href:'https://www.torn.com/gym.php'};
 window.setInterval=fn=>{timers.set(++next,fn);return next;};window.clearInterval=id=>timers.delete(id);
 document.hidden=false;document.hasFocus=()=>true;
 class Node{
  constructor(){this.ownerDocument=document;this.children=[];this.isConnected=true;this.attrs={};}
  append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n);}}
  setAttribute(k,v){this.attrs[k]=v;}
  remove(){if(this.parent){this.parent.children=this.parent.children.filter(n=>n!==this);this.parent=null;}}
  closest(){return null;}
  getClientRects(){return [1];}
 }
 document.createElement=()=>new Node();document.body=new Node();document.documentElement=new Node();
 const host=new Node(),native=new Node();host.append(native);let anchor=document.body;
 const {register,create}=vm.runInNewContext(source+'\n({register:fsCreateTrainingContextRegistration,create:fsCreateBrowserActivationBoundary})',{URL,AbortController});
 const platform={window,document};
 const registration=register({platform,resolveAnchor:()=>{anchorCalls++;return anchor;},isAdmitted:()=>allowed,readPreference:()=>true,isGymForeground:()=>true,
  readSummary:()=>{reads++;return {gymName:'Example gym',energyCost:10,availableTrains:12};},
  subscribeSummary:fn=>{subscribers.add(fn);return ()=>subscribers.delete(fn);}});
 assert.equal(anchorCalls,0);assert.equal(reads,0);
 const boundary=create({platform,admitted:()=>allowed,...registration});
 assert.equal((await boundary.start()).status,'UNAVAILABLE');assert.equal(anchorCalls,0);
 allowed=true;await boundary.start();assert.equal(document.body.children.length,0);assert.equal(reads,0);
 anchor=host;host.isConnected=false;await boundary.refresh();assert.equal(reads,0);
 host.isConnected=true;host.closest=()=>host;await boundary.refresh();assert.equal(reads,0);
 host.closest=()=>null;host.getClientRects=()=>[];await boundary.refresh();assert.equal(reads,0);
 host.getClientRects=()=>[1];await boundary.refresh();
 assert.equal(host.children.length,2);assert.equal(host.children[0],native);assert.equal(host.children[1].children[2].textContent,'12 available trains');
 assert.equal(subscribers.size,1);assert.equal(timers.size,1);
 window.location.href='https://www.torn.com/item.php';window.dispatchEvent(new Event('popstate'));
 await new Promise(resolve=>setImmediate(resolve));
 assert.deepEqual(host.children,[native]);assert.equal(subscribers.size,0);
 assert.equal((await boundary.close()).status,'CLOSED');assert.equal(timers.size,0);
});
