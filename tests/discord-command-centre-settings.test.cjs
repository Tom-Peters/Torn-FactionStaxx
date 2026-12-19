'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../src/features/settings/leadership-discord.js'),'utf8');
function fixture(partial=false){
 let live=true,confirmed=true,confirmations=0,calls=[];
 const data={configured:true,revision:7,testingMode:true,policy:{start:true,warning:true,urgent:true,warningSeconds:120,urgentSeconds:60,channel:'',role:''},timings:{briefingEnabled:true,briefingHour:8,briefingMinute:0,ocInterval:5,ocRecruitment:true,ocAttention:true,ocCompleted:true,activityEnabled:true,activityInterval:120,overdoseEnabled:false,retaliationEnabled:false,weeklyEnabled:true,weeklyHour:9,weeklyMinute:0,inactivityEnabled:true},priorityDeployment:{overdose:true,retaliation:true,routeApproved:true,collectionMinutes:1},extendedDeployment:{inactivity:true}};
 if(partial){delete data.timings.briefingMinute;delete data.timings.weeklyMinute;delete data.priorityDeployment;}
 class Node {
  constructor(tag,text,p){this.tag=tag;this.textContent=text||'';this.children=[];this.attrs={};this.style={};this.classList={toggle(){}};this.parent=p;this.isConnected=true;if(p)p.children.push(this);}
  setAttribute(k,v){this.attrs[k]=v;}
  replaceChildren(){this.children=[];}
  addEventListener(){}
 }
 const body=new Node('root'),make=(t,x,p)=>new Node(t,x,p),button=(x,p,fn)=>Object.assign(make('button',x,p),{onclick:fn}),field=(p,label,t,v)=>Object.assign(make('input',label,p),{value:String(v??'')}),select=(p,label,options,v)=>Object.assign(make('select',label,p),{value:String(v??'')});
 const ctx={body,make,button,field,select,featureCard:(p,k,v)=>make('p',k+' '+v,p),fsStatusNotice:(p,x)=>make('p',x,p),fsPaintStatusNotice:(p,x)=>{p.textContent=x},fresh:()=>live,auth:'fixture',confirm:()=>{confirmations++;return confirmed},v3:async(route,method,auth,payload)=>{calls.push({route,method,payload});return method==='GET'?structuredClone(data):payload.type==='test'?{content:'Accepted'}:{saved:true}},Date};
 const run=vm.runInNewContext(source+'\n fsRenderLeadershipDiscord({body,fresh,auth,field,select})',ctx);
 const all=(n=body)=>[n,...n.children.flatMap(x=>all(x))],get=(tag,text)=>all().find(n=>n.tag===tag&&n.textContent===text),section=label=>all().find(n=>n.tag==='section'&&n.attrs['aria-label']===label),toggle=label=>all().find(n=>n.tag==='label'&&n.children.some(x=>x.textContent.trim()===label)).children[0];
 return {run,body,calls,get,section,toggle,deny:()=>{live=false},cancel:()=>{confirmed=false},confirmations:()=>confirmations};
}
test('categories are accessible; switching preserves unsaved report changes and does not fetch',async()=>{
 const f=fixture();await f.run;
 assert.equal(f.calls.length,1);
 assert.equal(f.section('Overview').hidden,false);
 assert.equal(f.section('Dashboards & reports').hidden,true);
 f.get('button','Dashboards & reports').onclick();
 assert.equal(f.get('button','Dashboards & reports').attrs['aria-pressed'],'true');
 assert.equal(f.section('Overview').hidden,true);
 f.get('select','Activity dashboard interval').value='60';
 f.get('button','Alerts & notifications').onclick();f.toggle('Inactivity escalation').checked=false;
 f.get('button','Dashboards & reports').onclick();
 assert.equal(f.get('select','Activity dashboard interval').value,'60');
 assert.equal(f.calls.length,1);
 await f.get('button','Save notification settings').onclick();
 const saved=f.calls.find(x=>x.method==='PUT').payload;
 assert.equal(saved.revision,7);assert.equal(saved.policy.timings.activityInterval,60);assert.equal(saved.policy.timings.inactivityEnabled,false);assert.equal(saved.policy.timings.weeklyEnabled,true);
});
test('partial backend fields stay read-only and are omitted, not defaulted',async()=>{
 const f=fixture(true);await f.run;
 assert.equal(f.get('select','Activity dashboard interval').disabled,true);
 assert.equal(f.toggle('Daily faction briefing').disabled,true);
 assert.equal(f.toggle('Weekly faction report').disabled,true);
 await f.get('button','Save notification settings').onclick();
 assert.deepEqual(Object.keys(f.calls.find(x=>x.method==='PUT').payload.policy.timings),['inactivityEnabled']);
});
test('test delivery needs confirmation and revoked authority prevents writes',async()=>{
 const f=fixture();await f.run;f.cancel();
 await f.get('button','Send test notification').onclick();
 assert.equal(f.confirmations(),1);assert.equal(f.calls.length,1);
 f.deny();await f.get('button','Save notification settings').onclick();assert.equal(f.calls.length,1);
});
