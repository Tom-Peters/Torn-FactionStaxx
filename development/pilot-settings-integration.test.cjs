'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createPilotResourceLifecycle}=require('./pilot-resource-lifecycle.cjs');
const {createPilotSettingsIntegration}=require('./pilot-settings-integration.cjs');
const flush=()=>new Promise(resolve=>setImmediate(resolve));
function fixture(){
 let wall=1000,elapsed=1000,seq=0,hold=null,fail=false,bound=null,notifications=0;
 const timeouts=new Map(),intervals=new Map(),subscribers=new Set(),calls=[];
 const window=new EventTarget(),document=new EventTarget(),token='a'.repeat(64);
 class Node extends EventTarget{
  constructor(tag){super();this.tag=tag;this.ownerDocument=document;this.children=[];this.attrs={};this.disabled=false;this.checked=false;}
  append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n);}}
  replaceChildren(...nodes){for(const n of this.children)n.parent=null;this.children=[];this.append(...nodes);}
  setAttribute(k,v){this.attrs[k]=v;}
  focus(){document.activeElement=this;}
  remove(){if(this.parent){this.parent.children=this.parent.children.filter(n=>n!==this);this.parent=null;}}
 }
 document.createElement=tag=>new Node(tag);document.activeElement=null;document.hidden=false;document.hasFocus=()=>true;
 window.location={href:'https://www.torn.com/gym.php'};
 window.setInterval=fn=>{intervals.set(++seq,fn);return seq;};window.clearInterval=id=>intervals.delete(id);
 const settingsHost=new Node('div'),gymHost=new Node('main'),native=new Node('button');gymHost.append(native);
 const state={identity:{id:123,member:true},verified:{id:123,permissions:['personal','status_bar']},session:{id:123,token,expires:200000},connectionConsent:true,connectionEpoch:1,preferenceConsent:true,consentEpoch:1};
 const grant={id:123,permissions:['personal','status_bar'],modulePreferencePilot:{version:1,enabled:true,modules:['training.gym-summary']}};
 const lifecycle=createPilotResourceLifecycle({readState:()=>state,now:()=>wall,elapsedNow:()=>elapsed,setTimer:(fn,delay)=>{timeouts.set(++seq,{fn,delay});return seq;},clearTimer:id=>timeouts.delete(id)});
 let record={userId:'123',version:1,revision:0,values:{'training.gym-summary':true}};
 const request=async(route,method,auth,body)=>{
  assert.equal(route,'module-preferences');assert.equal(auth,token);calls.push(method);
  if(method==='PUT'){record={...record,revision:record.revision+1,values:{...record.values,...body.patch}};}
  const snapshot=JSON.parse(JSON.stringify(record));if(hold?.method===method){const wait=hold;hold=null;await wait.promise;}
  return snapshot;
 };
 const integration=createPilotSettingsIntegration({lifecycle,readState:()=>state,request,now:()=>wall,platform:{window,document},
  resolveHost:()=>gymHost,isGymForeground:()=>true,readSummary:()=>({gymName:'Example',energyCost:10,availableTrains:12}),
  subscribeSummary:fn=>{subscribers.add(fn);return ()=>{if(fail)throw Error('private cleanup');subscribers.delete(fn);};},
  bindGymSummary:reader=>{bound=reader;return ()=>{bound=null;};},onPreferenceChange:()=>{notifications++;}
 });
 const find=(node,tag)=>[...(node.tag===tag?[node]:[]),...node.children.flatMap(n=>find(n,tag))];
 return {state,lifecycle,integration,settingsHost,gymHost,native,subscribers,intervals,calls,find,newHost:()=>new Node('div'),bound:()=>bound,notifications:()=>notifications,
  admit:()=>lifecycle.completeDispatch(lifecycle.beginDispatch('me','GET',token),grant),
  expire(){wall+=60000;elapsed+=60000;for(const t of [...timeouts.values()])t.fn();},
  hold(method){let release;hold={method,promise:new Promise(resolve=>{release=resolve;})};return release;},
  fail:v=>{fail=v;}
 };
}
test('admission and explicit consent required; expiry removes actual controls, gym panel and native subscription',async()=>{
 const f=fixture();assert.equal(f.integration.attach(f.settingsHost),null);
 assert.equal(f.admit(),true);f.state.preferenceConsent=false;assert.equal(f.integration.attach(f.settingsHost),null);
 f.state.preferenceConsent=true;const view=f.integration.attach(f.settingsHost);assert.ok(view);assert.deepEqual(f.calls,[]);
 f.find(f.settingsHost,'button')[0].dispatchEvent(new Event('click'));await flush();await view.refresh();
 assert.deepEqual(f.calls,['GET']);assert.equal(f.subscribers.size,1);assert.equal(f.gymHost.children.length,2);
 assert.equal(f.intervals.size,1);const old=f.find(f.settingsHost,'input')[0];
 f.expire();assert.equal(f.settingsHost.children.length,0);old.dispatchEvent(new Event('change'));
 assert.equal(await f.lifecycle.whenSettled(),true);assert.deepEqual(f.gymHost.children,[f.native]);assert.equal(f.subscribers.size,0);assert.equal(f.intervals.size,0);
 assert.deepEqual(f.calls,['GET']);assert.equal(view.preference(),null);
});
test('expiry during pre-save GET prevents PUT and late response cannot remount controls',async()=>{
 const f=fixture();assert.equal(f.admit(),true);const view=f.integration.attach(f.settingsHost);
 f.find(f.settingsHost,'button')[0].dispatchEvent(new Event('click'));await flush();await view.refresh();
 const release=f.hold('GET'),control=f.find(f.settingsHost,'input')[0];control.checked=false;control.dispatchEvent(new Event('change'));
 assert.deepEqual(f.calls,['GET','GET']);f.expire();release();await flush();await f.lifecycle.whenSettled();
 assert.deepEqual(f.calls,['GET','GET']);assert.equal(f.settingsHost.children.length,0);assert.equal(f.gymHost.children.length,1);assert.equal(f.subscribers.size,0);
});
test('explicit retirement ignores in-flight PUT result without claiming to undo server write',async()=>{
 const f=fixture();assert.equal(f.admit(),true);const view=f.integration.attach(f.settingsHost);
 f.find(f.settingsHost,'button')[0].dispatchEvent(new Event('click'));await flush();await view.refresh();
 const release=f.hold('PUT'),control=f.find(f.settingsHost,'input')[0];control.checked=false;control.dispatchEvent(new Event('change'));await flush();
 assert.deepEqual(f.calls,['GET','GET','PUT']);await f.integration.retire();release();await flush();
 assert.equal(view.preference(),null);assert.equal(f.settingsHost.children.length,0);assert.equal(f.gymHost.children.length,1);assert.equal(f.subscribers.size,0);
 assert.equal(f.admit(),true);const fresh=f.integration.attach(f.settingsHost);assert.ok(fresh);assert.notEqual(fresh,view);await f.integration.retire();
});

test('Settings close and reopen retains one verified controller and shared gym binding without another read',async()=>{
 const f=fixture();assert.equal(f.admit(),true);const view=f.integration.attach(f.settingsHost);assert.ok(view);
 assert.equal(f.bound()(),null);assert.deepEqual(f.calls,[]);
 f.find(f.settingsHost,'button')[0].dispatchEvent(new Event('click'));await flush();await view.refresh();
 assert.equal(f.bound()(),true);assert.equal(f.subscribers.size,1);
 const old=f.find(f.settingsHost,'input')[0];assert.equal(view.detach(),true);assert.equal(f.settingsHost.children.length,0);
 old.dispatchEvent(new Event('change'));assert.deepEqual(f.calls,['GET']);
 assert.equal(f.bound()(),true);assert.equal(f.gymHost.children.length,2);
 const next=f.newHost();assert.equal(f.integration.attach(next),view);assert.equal(f.find(next,'input')[0].checked,true);
 assert.deepEqual(f.calls,['GET']);assert.equal(f.subscribers.size,1);
 await f.integration.retire();assert.equal(f.bound(),null);assert.equal(next.children.length,0);assert.equal(f.subscribers.size,0);
});
test('same consent generation controls gym presentation and opt-out invalidates the binding immediately',async()=>{
 const f=fixture();assert.equal(f.admit(),true);const view=f.integration.attach(f.settingsHost);
 f.find(f.settingsHost,'button')[0].dispatchEvent(new Event('click'));await flush();await view.refresh();
 const input=f.find(f.settingsHost,'input')[0];input.checked=false;input.dispatchEvent(new Event('change'));await flush();await view.refresh();
 assert.equal(f.bound()(),false);assert.equal(f.gymHost.children.length,1);assert.ok(f.notifications()>0);
 const staleReader=f.bound();f.state.preferenceConsent=false;f.state.consentEpoch++;
 assert.equal(staleReader(),null);assert.equal(f.bound(),null);assert.equal(f.settingsHost.children.length,0);
 await f.lifecycle.whenSettled();f.state.preferenceConsent=true;f.state.consentEpoch++;
 assert.equal(f.integration.attach(f.settingsHost),null);assert.equal(f.bound(),null);
});

test('reopened Settings receives pending GET and PUT completion without another request',async()=>{
 const f=fixture();assert.equal(f.admit(),true);const view=f.integration.attach(f.settingsHost);
 let release=f.hold('GET');f.find(f.settingsHost,'button')[0].dispatchEvent(new Event('click'));
 assert.equal(view.detach(),true);const second=f.newHost();assert.equal(f.integration.attach(second),view);
 release();await flush();await view.refresh();
 const control=f.find(second,'input')[0];assert.ok(control);assert.equal(control.disabled,false);assert.equal(control.checked,true);
 release=f.hold('PUT');control.checked=false;control.dispatchEvent(new Event('change'));await flush();
 assert.equal(view.detach(),true);const third=f.newHost();assert.equal(f.integration.attach(third),view);
 release();await flush();await view.refresh();
 assert.equal(f.find(third,'input')[0].disabled,false);assert.equal(f.find(third,'input')[0].checked,false);
 assert.deepEqual(f.calls,['GET','GET','PUT']);await f.integration.retire();
});
