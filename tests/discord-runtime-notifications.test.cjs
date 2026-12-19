'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const src=require('./support/readable-bundle.cjs').readReadableBundle();
// Validate either supported implementation with its own explicit layout contract.
const grouped=src.includes('// BEGIN LEADERSHIP DISCORD SETTINGS');
const panel=grouped?src.slice(src.indexOf('async function fsRenderLeadershipDiscord('),src.indexOf('// END LEADERSHIP DISCORD SETTINGS')):src.slice(src.indexOf('async function drawDiscord(){'),src.indexOf("const tabs=[['Home',drawHome]"));
assert.ok(panel.length>0,'A recognised leadership Discord renderer must exist');
test('leadership Discord controls expose the two-hour default and separate urgent opt-ins',()=>{
 if(grouped){assert.match(panel,/Dashboards & reports/);assert.match(panel,/Priority alerts/);}else assert.match(panel,/Automatic activity and priority alerts/);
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

test('automatic controls are correctly placed and safely disabled with diagnostics on old backends',()=>{
 const start=panel.indexOf('   const timings=data.timings||{},deployment=data.priorityDeployment;');
 const end=panel.indexOf(grouped?"   make('h4','Chain notifications',alerts);":"   make('h3','Chain notifications',panel);",start);
 assert.ok(start>=0&&end>start);
 const args=grouped?['data','reports','alerts','make','select','featureCard','button','load']:['data','panel','make','select','featureCard','button','load'];
 const run=new Function(...args,panel.slice(start,end)+'\nreturn {runtimeSupported,runtimeMissing,runtimeControls,activityInterval};');
 const render=data=>{
  const nodes=[],reports={},alerts={};
  const make=(tag,text,parent,cls)=>{const n={tag,text,parent,cls};nodes.push(n);return n};
  const select=(parent,label,options,value)=>{const n={label,options,value,parent};nodes.push(n);return n};
  const featureCard=(parent,title,value)=>nodes.push({title,value,parent});
  const button=(label,parent)=>nodes.push({label,parent});
  return {...run(...(grouped?[data,reports,alerts]:[data,reports]),make,select,featureCard,button,()=>{}),nodes,reports,alerts};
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
 assert.equal(current.runtimeControls.activityEnabled===undefined,false);
 if(grouped){
  assert.equal(current.activityInterval.parent,current.reports);
  assert.ok(current.nodes.some(n=>n.text==='Priority alerts'&&n.parent===current.alerts));
 }else{
  const group=current.nodes.find(n=>n.tag==='section'&&n.parent===current.reports);
  assert.ok(group);
  assert.equal(current.activityInterval.parent,group);
  assert.ok(current.nodes.some(n=>n.text==='Automatic activity and priority alerts'&&n.parent===group));
 }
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
