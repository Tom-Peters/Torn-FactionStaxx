'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const panel=src.slice(src.indexOf('async function drawDiscord(){'),src.indexOf("const tabs=[['Home',drawHome]"));
test('leadership Discord controls expose the two-hour default and separate urgent opt-ins',()=>{
 assert.match(panel,/Automatic activity and priority alerts/);
 assert.match(panel,/\['120','Every 2 hours \(default\)'\]/);
 for(const k of ['activityEnabled','overdoseEnabled','retaliationEnabled']){
  assert.ok(panel.includes("['"+k+"',"));
  assert.ok(panel.includes(k+':runtimeControls.'+k+'.checked'));
 }
 assert.match(panel,/activityInterval:Number\(activityInterval.value\)/);
 assert.match(panel,/i.checked=timings\[k\]===true/);
});
test('older Worker does not receive unsupported settings and saved is not delivered',()=>{
 assert.match(panel,/runtimeSupported=runtimeMissing.length===0/);
 assert.match(panel,/\.\.\.\(runtimeSupported\?/);
 assert.match(panel,/Saved - deployment switch off/);
 assert.match(panel,/Saved - channel approval required/);
 assert.match(panel,/Saved - live delivery not verified/);
 assert.match(panel,/Some retaliation windows may be missed/);
 assert.doesNotThrow(()=>new Function(src));
});

test('automatic controls are visible above chain settings and safely disabled with diagnostics on old backends',()=>{
 const start=panel.indexOf('   const timings=data.timings||{},deployment=data.priorityDeployment;');
 const end=panel.indexOf("   make('h3','Chain notifications',panel);",start);
 assert.ok(start>=0&&end>start);
 const run=new Function('data','panel','make','select','featureCard','button','load',panel.slice(start,end)+'\nreturn {runtimeSupported,runtimeMissing,runtimeControls,activityInterval};');
 const render=data=>{
  const nodes=[];
  const make=(tag,text,parent,cls)=>{const n={tag,text,parent,cls};nodes.push(n);return n};
  const select=(parent,label,options,value)=>{const n={label,options,value,parent};nodes.push(n);return n};
  const featureCard=(parent,title,value)=>nodes.push({title,value,parent});
  const button=(label,parent)=>nodes.push({label,parent});
  return {...run(data,{},make,select,featureCard,button,()=>{}),nodes};
 };
 const old=render({timings:{briefingHour:8}});
 assert.equal(old.runtimeSupported,false);
 for(const control of Object.values(old.runtimeControls)){assert.equal(control.disabled,true);assert.equal(control.indeterminate,true);}
 assert.equal(old.activityInterval.disabled,true);
 assert.equal(old.activityInterval.value,'');
 assert.ok(old.nodes.some(n=>n.text?.includes('priorityDeployment.routeApproved')));
 assert.ok(old.nodes.some(n=>n.label==='Retry automatic settings'));
 assert.ok(old.nodes.some(n=>n.value==='Not confirmed - settings unavailable'));
 const current=render({timings:{activityEnabled:true,activityInterval:120,overdoseEnabled:true,retaliationEnabled:false},priorityDeployment:{overdose:false,retaliation:false,routeApproved:false,collectionMinutes:5}});
 assert.equal(current.runtimeSupported,true);
 assert.equal(current.runtimeControls.activityEnabled.disabled,false);
 assert.equal(current.runtimeControls.overdoseEnabled.checked,true);
 assert.equal(current.runtimeControls.retaliationEnabled.checked,false);
 assert.equal(current.activityInterval.value,'120');
 assert.ok(current.nodes.some(n=>n.value==='Saved - deployment switch off'));
 const partial=render({timings:{activityEnabled:true,activityInterval:120,overdoseEnabled:false,retaliationEnabled:false},priorityDeployment:{overdose:false,retaliation:false}});
 assert.equal(partial.runtimeSupported,false);
 assert.deepEqual(partial.runtimeMissing,['priorityDeployment.routeApproved']);
 assert.equal(partial.runtimeControls.activityEnabled.checked,true);
 assert.equal(partial.runtimeControls.activityEnabled.disabled,true);
});

test('extended Discord controls only save supported fields and preserve member opt-in explanations',()=>{
 const start=panel.indexOf("   const extendedPanel=make('section',null,panel,'fs-admin-block');");
 const end=panel.indexOf("   make('h3','Notification schedules (TCT)',panel);",start);
 assert.ok(start>=0&&end>start);
 const run=new Function('data','timings','deployment','panel','make',panel.slice(start,end)+'\nreturn {extendedControls,extendedValues};');
 const keys=['inactivityEnabled','membershipEnabled','defenceEnabled','capFollowupEnabled','finalStackingEnabled'];
 const flags=['inactivity','membership','defence','capFollowup','finalStacking'];
 const render=data=>{
  const nodes=[];
  const make=(tag,text,parent,cls)=>{const n={tag,text,parent,cls,addEventListener(){}};nodes.push(n);return n};
  return {...run(data,data.timings||{},data.priorityDeployment,{},make),nodes};
 };
 const old=render({});
 assert.deepEqual(old.extendedValues(),{});
 for(const k of keys){assert.equal(old.extendedControls[k].disabled,true);assert.equal(old.extendedControls[k].indeterminate,true);}
 const partial=render({timings:{inactivityEnabled:false},extendedDeployment:{inactivity:true},priorityDeployment:{routeApproved:true}});
 assert.deepEqual(partial.extendedValues(),{inactivityEnabled:false});
 const current=render({timings:Object.fromEntries(keys.map(k=>[k,true])),extendedDeployment:Object.fromEntries(flags.map(k=>[k,true])),priorityDeployment:{routeApproved:false}});
 assert.ok(current.nodes.some(n=>n.text==='Enabled - channel approval required'));
 assert.ok(current.nodes.some(n=>n.text==='Enabled - delivery not verified'));
 assert.ok(current.nodes.some(n=>n.text?.includes('each member to opt in')));
 current.extendedControls.capFollowupEnabled.checked=false;
 assert.deepEqual(current.extendedValues(),Object.fromEntries(keys.map(k=>[k,k!=='capFollowupEnabled'])));
 assert.ok(panel.includes('...extendedValues()'));
});
