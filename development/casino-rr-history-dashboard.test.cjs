'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createRrHistoricalDashboard}=require('./casino-rr-history-dashboard.cjs');
class Node{
 constructor(tag,text=null,classes=''){this.tag=tag;this.textContent=text;this.classes=classes;this.children=[];this.attrs={};this.dataset={};this.classList={add:(...c)=>{this.classes+=' '+c.join(' ');}};this.style={setProperty(){}};}
 setAttribute(k,v){this.attrs[k]=v;}
 appendChild(child){if(child.parent)child.remove();child.parent=this;this.children.push(child);return child;}
 remove(){if(this.parent){this.parent.children=this.parent.children.filter(x=>x!==this);this.parent=null;}}
}
const flatten=n=>[n,...n.children.flatMap(flatten)];
const q={from:1,to:86401,groupBy:'day',inactivitySeconds:1800};
function fixture(){
 const state={casinoEnabled:true,foreground:true,connectionConsent:true,historyConsent:true,historyGeneration:2,identity:{id:11,member:true},verified:{id:11,permissions:['personal']},
 session:{id:11,token:'a'.repeat(64),expires:200000000},casinoGrant:{owner:11,allowed:true,expiresAt:190000000},connectionEpoch:1,admissionEpoch:1,consentEpoch:1};
 const listeners=new Set(),host=new Node('div'),make=(tag,text,parent,classes='')=>{const n=new Node(tag,text,classes);if(parent)parent.appendChild(n);return n;};
 const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
 const shared=vm.runInNewContext(['src/ui/workspace/metric-cards.js','src/ui/workspace/workspace-controls.js'].map(read).join('\n')+'\n({toolbar:fsToolbar,metricCard:fsMetricCard,setWorkspaceState:fsSetWorkspaceState})',{make});
 const authority={readState:()=>state,subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn);}};
 const record={version:1,owner:11,generation:2,query:{...q},report:{scope:'rr-settled-outcomes-v1',financialCoverageVerified:false,
 coverage:{from:1,to:86401,coveredSeconds:86400-1,totalSeconds:86401,state:'partial',gaps:[{from:86400,to:86401}]},
 calendar:[{period:'1970-01-01',from:1,to:86399,coverage:'verified',coveredSeconds:86399,totalSeconds:86399,observed:0,wins:0,losses:0,count:0},
 {period:'1970-01-02',from:86400,to:86401,coverage:'missing',coveredSeconds:0,totalSeconds:2,observed:1,wins:0,losses:1,count:null}],
 sessions:[{first:86400,last:86400,observed:1,wins:0,losses:1,observedSpanSeconds:0,complete:false,kind:'derived-observation-cluster'}]}};
 return {state,record,host,listeners,notify:()=>{for(const fn of [...listeners])fn();},dashboard:createRrHistoricalDashboard({make,...shared,authority,now:()=>100000000})};
}
test('historical dashboard uses shared workspace components and clearly distinguishes zero from missing data',()=>{
 const f=fixture(),h=f.dashboard.mount(f.host,f.record,q);assert.equal(h.status,'MOUNTED');
 const nodes=flatten(f.host);assert.equal(nodes.filter(n=>n.classes.includes('fs-metric-card')).length,4);
 assert.ok(nodes.some(n=>n.textContent==='0 recorded outcomes'));assert.ok(nodes.some(n=>n.textContent==='1 observed; total unknown'));
 assert.ok(nodes.some(n=>n.textContent==='Incomplete cluster boundaries'));
 assert.equal(nodes.some(n=>['button','input','select','a'].includes(n.tag)),false);
 h.dispose();assert.equal(f.host.children.length,0);assert.equal(f.listeners.size,0);
});
test('history authority must be independent of settings and wrong owner reports never mount',()=>{
 const f=fixture();f.state.historyConsent=false;f.state.settingsConsent=true;
 assert.equal(f.dashboard.mount(f.host,f.record,q).status,'UNAVAILABLE');
 f.state.historyConsent=true;f.record.owner=22;
 assert.equal(f.dashboard.mount(f.host,f.record,q).status,'INVALID_REPORT');assert.equal(f.host.children.length,0);assert.equal(f.listeners.size,0);
});
test('every authority notification synchronously removes all private nodes and never reopens',()=>{
 const f=fixture();assert.equal(f.dashboard.mount(f.host,f.record,q).status,'MOUNTED');
 f.state.foreground=false;f.notify();assert.equal(f.host.children.length,0);assert.equal(f.listeners.size,0);
 f.state.foreground=true;f.notify();assert.equal(f.host.children.length,0);
});
test('remount replaces private root; disposing old handle cannot remove replacement',()=>{
 const f=fixture(),a=f.dashboard.mount(f.host,f.record,q),b=f.dashboard.mount(f.host,f.record,q);
 assert.equal(a.status,'MOUNTED');assert.equal(b.status,'MOUNTED');assert.equal(f.host.children.length,1);assert.equal(f.listeners.size,1);
 a.dispose();assert.equal(f.host.children.length,1);b.dispose();assert.equal(f.host.children.length,0);
});
