'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../src/features/settings/leadership-discord.js'),'utf8');
function fixture(partial=false,configure=()=>{}){
 let live=true,confirmed=true,confirmations=0,calls=[];
 const data={configured:true,revision:7,testingMode:true,policy:{start:true,warning:true,urgent:true,warningSeconds:120,urgentSeconds:60,channel:'',role:''},timings:{briefingEnabled:true,briefingHour:8,briefingMinute:0,ocInterval:5,ocRecruitment:true,ocAttention:true,ocCompleted:true,activityEnabled:true,activityInterval:120,overdoseEnabled:false,retaliationEnabled:false,weeklyEnabled:true,weeklyHour:9,weeklyMinute:0,inactivityEnabled:true},priorityDeployment:{overdose:true,retaliation:true,routeApproved:true,collectionMinutes:1},extendedDeployment:{inactivity:true}};
 if(partial){delete data.timings.briefingMinute;delete data.timings.weeklyMinute;delete data.priorityDeployment;}
 configure(data);
 class Node {
  constructor(tag,text,p){this.tag=tag;this.textContent=text||'';this.children=[];this.attrs={};this.style={};this.classList={toggle(){}};this.parent=p;this.isConnected=true;if(p)p.children.push(this);}
  setAttribute(k,v){this.attrs[k]=v;}
  replaceChildren(){this.children=[];}
  addEventListener(){}
 }
 const body=new Node('root'),make=(t,x,p)=>new Node(t,x,p),button=(x,p,fn)=>Object.assign(make('button',x,p),{onclick:fn}),field=(p,label,t,v)=>Object.assign(make('input',label,p),{value:String(v??'')}),select=(p,label,options,v)=>Object.assign(make('select',label,p),{value:String(v??'')});
 const ctx={body,make,button,field,select,featureCard:(p,k,v)=>make('p',k+' '+v,p),fsStatusNotice:(p,x)=>make('p',x,p),fsPaintStatusNotice:(p,x)=>{p.textContent=x},fresh:()=>live,auth:'fixture',confirm:()=>{confirmations++;return confirmed},v3:async(route,method,auth,payload)=>{calls.push({route,method,payload});if(route.includes('view=discord-preview')){
 const params=new URLSearchParams(route.split('?')[1]);return {kind:params.get('kind'),source:params.get('mode')==='cached'?'cached':'example',delivery:'not-sent',payload:{content:'',embeds:[{title:'Preview test report',description:'**Action** <t:1760000000:t> <script>unsafe</script>',color:0x3498db,fields:[{name:'Evidence',value:'Example'}],footer:{text:'No delivery'}}]}};
 }return method==='GET'?structuredClone(data):payload.type==='test'?{content:'Accepted'}:{saved:true}},Date,URLSearchParams};
 const run=vm.runInNewContext(source+'\n fsRenderLeadershipDiscord({body,fresh,auth,field,select})',ctx);
 const all=(n=body)=>[n,...n.children.flatMap(x=>all(x))],get=(tag,text)=>all().find(n=>n.tag===tag&&n.textContent===text),section=label=>all().find(n=>n.tag==='section'&&n.attrs['aria-label']===label),toggle=label=>all().find(n=>n.tag==='label'&&n.children.some(x=>x.textContent.trim()===label)).children[0];
 return {run,body,calls,get,section,toggle,ctx,deny:()=>{live=false},cancel:()=>{confirmed=false},confirmations:()=>confirmations};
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

test('embed previews are explicit read-only requests using unsaved interval and labelled source',async()=>{
 const f=fixture();await f.run;assert.equal(f.calls.length,1);
 f.get('button','Dashboards & reports').onclick();
 f.get('select','Activity dashboard interval').value='60';
 await f.get('button','Preview embed').onclick();
 assert.equal(f.calls.length,2);
 assert.equal(f.calls[1].method,'GET');assert.equal(f.calls[1].payload,undefined);
 assert.match(f.calls[1].route,/kind=dashboard&mode=sample&interval=60/);
 assert.ok(f.get('h4','Preview test report'));
 assert.ok(f.get('p','Example data — not faction statistics'));
 assert.ok(f.get('span',' 08:53 <script>unsafe</script>'));assert.equal(f.get('script','unsafe'),undefined);
 assert.ok(f.get('p','Preview only — nothing sent.'));
 f.get('select','Preview data').value='cached';
 await f.get('button','Preview embed').onclick();
 assert.match(f.calls[2].route,/mode=cached/);
 assert.ok(f.get('p','Cached evidence — not a delivery confirmation'));
 assert.equal(f.calls.some(c=>c.method==='PUT'),false);
 f.deny();await f.get('button','Preview embed').onclick();assert.equal(f.calls.length,3);
});

test('channel approval affects faction alerts only and personal reminders explain individual opt-in',async()=>{
 const f=fixture(false,data=>{
  data.priorityDeployment.routeApproved=false;
  Object.assign(data.timings,{membershipEnabled:true,defenceEnabled:true,capFollowupEnabled:true,finalStackingEnabled:true});
  Object.assign(data.extendedDeployment,{membership:true,defence:true,capFollowup:true,finalStacking:true});
 });
 await f.run;
 const messages=f.section('Alerts & notifications').children.filter(n=>n.tag==='p').map(n=>n.textContent);
 assert.equal(messages.filter(m=>m==='Saved - channel approval required').length,3);
 assert.equal(messages.filter(m=>m==='Saved - delivery not verified').length,2);
 assert.ok(messages.some(m=>m.includes('each member to opt in')&&m.includes('resource data')));
 f.toggle('Personal energy-cap follow-up (eligibility required)').checked=false;
 await f.get('button','Save notification settings').onclick();
 const {timings}=f.calls.find(x=>x.method==='PUT').payload.policy;
 assert.equal(timings.capFollowupEnabled,false);
 for(const key of ['membershipEnabled','defenceEnabled','inactivityEnabled','finalStackingEnabled'])assert.equal(timings[key],true);
});
test('unconfirmed approval stays unknown, disabled deployment stays off and unsupported fields are omitted',async()=>{
 const f=fixture(false,data=>{
  delete data.priorityDeployment.routeApproved;
  Object.assign(data.timings,{membershipEnabled:true,defenceEnabled:true,capFollowupEnabled:false});
  Object.assign(data.extendedDeployment,{membership:false,defence:'true',capFollowup:true});
 });
 await f.run;
 const messages=f.section('Alerts & notifications').children.map(n=>n.textContent);
 for(const m of ['Saved - channel approval unknown','Saved - deployment switch off','Off'])assert.ok(messages.includes(m),m);
 assert.ok(f.toggle('Defensive activity').disabled&&f.toggle('Defensive activity').indeterminate);
 await f.get('button','Save notification settings').onclick();
 const {timings}=f.calls.find(x=>x.method==='PUT').payload.policy;
 assert.equal(timings.capFollowupEnabled,false);
 assert.equal(timings.membershipEnabled,true);
 assert.ok(!('defenceEnabled' in timings)&&!('finalStackingEnabled' in timings));
});

test('revoked leadership cannot discover channels or keep a cached preview on screen',async()=>{
 const f=fixture();await f.run;
 f.get('select','Preview data').value='cached';
 await f.get('button','Preview embed').onclick();
 assert.ok(f.get('h4','Preview test report'));
 const discover=f.get('button','Discover channels and roles');
 f.deny();discover.onclick();await new Promise(setImmediate);
 assert.equal(f.calls.length,2);
 assert.equal(f.get('h4','Preview test report'),undefined);
 assert.equal(f.get('button','Save notification settings'),undefined);
});
test('losing access during a cached preview retires the control centre without a send',async()=>{
 const f=fixture();await f.run;
 f.get('select','Preview data').value='cached';
 const pending=f.get('button','Preview embed').onclick();
 f.deny();await pending;
 assert.deepEqual(f.calls.map(c=>c.method),['GET','GET']);
 assert.equal(f.get('h4','Preview test report'),undefined);
 assert.equal(f.get('button','Send test notification'),undefined);
});

test('denied cached preview clears leadership controls even before the local role changes',async()=>{
 const f=fixture();await f.run;
 f.get('select','Preview data').value='cached';
 f.ctx.v3=async(route,method)=>{
  assert.equal(method,'GET');throw Object.assign(Error('private error'),{status:403});
 };
 await f.get('button','Preview embed').onclick();
 assert.equal(f.get('button','Save notification settings'),undefined);
 assert.equal(f.get('p','private error'),undefined);
});
