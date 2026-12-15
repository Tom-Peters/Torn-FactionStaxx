'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createCasinoNavigationLifecycle,canonicalRoute}=require('./casino-navigation-lifecycle.cjs');
class Node{
 constructor(doc){this.ownerDocument=doc;this.children=[];this.parentNode=null;this.attrs={};}
 appendChild(child){child.parentNode=this;this.children.push(child);return child;}
 setAttribute(k,v){this.attrs[k]=v;}
 remove(){if(this.parentNode){this.parentNode.children=this.parentNode.children.filter(n=>n!==this);this.parentNode=null;}}
}
function fixture(){
 const doc={createElement:()=>new Node(doc)},host=new Node(doc),calls=[];
 let time=1000,registered=true,fail=false,disposeFails=false;
 const state={casinoEnabled:true,foreground:true,connectionConsent:true,identity:{id:123,member:true},
  verified:{id:123,permissions:['personal']},session:{id:123,token:'a'.repeat(64),expires:2000},
  casinoGrant:{owner:123,allowed:true,expiresAt:1900},connectionEpoch:1,admissionEpoch:1,consentEpoch:1,
  href:'https://www.torn.com/page.php?sid=russianRoulette'};
 const mount=tab=>root=>{calls.push('mount:'+tab);root.appendChild(new Node(doc));if(fail)throw Error('Synthetic mount failure');return {dispose(){calls.push('dispose:'+tab);if(disposeFails)throw Error('Synthetic cleanup failure');}};};
 const lifecycle=createCasinoNavigationLifecycle({readState:()=>state,readRegistry:()=>({get:id=>registered&&id==='feature.casino'?{id,version:'0.1.0'}:null}),
  now:()=>time,mountDashboard:mount('history'),mountSettings:mount('settings')});
 return {host,state,calls,lifecycle,setTime:v=>time=v,unregister:()=>registered=false,fail:()=>fail=true,failDispose:()=>disposeFails=true,recoverDispose:()=>disposeFails=false,newHost:()=>new Node(doc)};
}
const history={key:'@casino'},settings={key:'@casino',tab:'settings'};
test('only exact owner-independent history and settings routes are accepted',()=>{
 assert.deepEqual(canonicalRoute(history),{key:'@casino',tab:'history'});
 for(const r of [{key:'@casino',id:456},{...settings,owner:456},{...settings,tab:'play'},{key:'@casino',prepare(){}},{key:'@home'}])assert.equal(canonicalRoute(r),null);
});
test('explicit admission selects passive navigation only, never a game-page control',()=>{
 const f=fixture(),model=f.lifecycle.model();
 assert.equal(model.available,true);assert.equal(model.entries.length,2);assert.equal(model.context,'russian-roulette');assert.equal(model.contextControlVisible,false);
 assert.deepEqual(f.calls,[]);
 for(const flag of ['casinoEnabled','foreground','connectionConsent']){
  const g=fixture();g.state[flag]=false;assert.equal(g.lifecycle.model().available,false);
  assert.equal(g.lifecycle.transition(history,g.host).status,'UNAVAILABLE');assert.deepEqual(g.calls,[]);
 }
 f.unregister();assert.equal(f.lifecycle.model().available,false);
});
test('switching tab or host disposes only the owned workspace; repeated transition is idempotent',()=>{
 const f=fixture(),outside=f.newHost();f.host.appendChild(outside);
 assert.equal(f.lifecycle.transition(history,f.host).status,'MOUNTED');
 assert.equal(f.lifecycle.transition(history,f.host).status,'UNCHANGED');
 assert.equal(f.lifecycle.transition(settings,f.host).status,'MOUNTED');
 const next=f.newHost();assert.equal(f.lifecycle.transition(settings,next).status,'MOUNTED');
 assert.deepEqual(f.host.children,[outside]);assert.equal(next.children.length,1);
 assert.equal(f.lifecycle.transition({key:'@home'},next).status,'UNAVAILABLE');assert.equal(next.children.length,0);
 assert.deepEqual(f.calls,['mount:history','dispose:history','mount:settings','dispose:settings','mount:settings','dispose:settings']);
});
test('expiry, permission loss, account change and disposal clear workspace',()=>{
 for(const invalidate of [f=>f.setTime(1900),f=>f.state.verified.permissions=[],f=>f.state.identity.id=456,f=>f.state.foreground=false,f=>f.state.casinoGrant.allowed=false]){
  const f=fixture();f.lifecycle.transition(history,f.host);invalidate(f);
  assert.equal(f.lifecycle.transition(history,f.host).status,'UNAVAILABLE');assert.equal(f.host.children.length,0);
 }
 const f=fixture();f.lifecycle.transition(history,f.host);f.state.connectionEpoch++;
 assert.equal(f.lifecycle.transition(history,f.host).status,'MOUNTED');assert.deepEqual(f.calls,['mount:history','dispose:history','mount:history']);
 f.lifecycle.dispose();assert.equal(f.host.children.length,0);assert.equal(f.lifecycle.transition(history,f.host).status,'CLOSED');
});
test('partial mount failure removes only the owned container',()=>{
 const f=fixture(),outside=f.newHost();f.host.appendChild(outside);f.fail();
 assert.equal(f.lifecycle.transition(history,f.host).status,'FAILED');assert.deepEqual(f.host.children,[outside]);
});

test('failed disposer removes private root and stays unacknowledged until cleanup succeeds',()=>{
 const f=fixture();f.lifecycle.transition(history,f.host);f.failDispose();
 assert.equal(f.lifecycle.dispose().status,'FAILED');assert.equal(f.host.children.length,0);
 assert.equal(f.lifecycle.dispose().status,'FAILED');assert.equal(f.lifecycle.model().available,false);
 f.recoverDispose();assert.equal(f.lifecycle.dispose().status,'CLOSED');
 assert.deepEqual(f.calls,['mount:history','dispose:history','dispose:history','dispose:history']);
});
test('failed replacement cleanup prevents new mount until successful retry',()=>{
 const f=fixture();f.lifecycle.transition(history,f.host);f.failDispose();
 assert.equal(f.lifecycle.transition(settings,f.host).status,'FAILED');assert.equal(f.host.children.length,0);
 assert.equal(f.lifecycle.model().available,false);f.recoverDispose();
 assert.equal(f.lifecycle.transition(settings,f.host).status,'MOUNTED');assert.equal(f.host.children.length,1);
});
