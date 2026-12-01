'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
test('Faction panel publishes only real transitions and closes other tools before opening',()=>{
 const code=src.slice(src.indexOf('function open(v){'),src.indexOf("document.addEventListener('keydown'"));
 const events=[],panel={hidden:true},root={setAttribute(){}},toggle={setAttribute(){}},document={body:{style:{overflow:'auto'}},dispatchEvent(e){events.push([e.type,e.detail]);}};
 const CustomEvent=class{constructor(type,opts={}){this.type=type;this.detail=opts.detail;}};
 const open=new Function('panel','root','toggle','document','CustomEvent',"let priorBodyOverflow=null,verified=true,identityCheckedAt=Date.now();const featureHost={hidden:false};function showAccountSettings(){}function syncLauncher(){}function renderFeatureAccess(){featureHost.hidden=false}function clearFeatureAccess(){featureHost.hidden=true}function setCircleExpanded(){}"+code+';return open;')(panel,root,toggle,document,CustomEvent);
 open(true);open(true);open(false);open(false);
 assert.deepEqual(events,[['staxx:closeall',undefined],['staxx:panel',{id:'faction',open:true}],['staxx:panel',{id:'faction',open:false}]]);
 assert.equal(document.body.style.overflow,'auto');
});

 test('Both role views reset scroll on navigation and expose retry controls',()=>{
 assert.match(src,/if\(previousFeature!==k\)panel\.scrollTop=0/);
 assert.match(src,/else button\('Retry this section',output/);
 assert.match(src,/activeFeature==='circle_member'\?circleMemberFrom:activeFeature/);
 });
 test('Objective overlays are isolated from the server cache and cache respects TCT rollover',()=>{
 const line=src.split('\n').find(l=>l.includes("const data=k==='objectives'&&rawData?"));
 assert.ok(line);
 const clone=new Function('k','rawData',line+';return data;');
 const raw={fields:[{actual:1,target:2}]};const view=clone('objectives',raw);view.fields[0].actual=2;
 assert.equal(raw.fields[0].actual,1);
 assert.match(src,/Math\.floor\(entry\.at\/86400000\)!==Math\.floor\(Date\.now\(\)\/86400000\)/);
 assert.match(src,/requestDay===Math\.floor\(Date\.now\(\)\/86400000\)/);
 });

test('war navigation exposes only phase and role permitted destinations',()=>{
 const code=src.slice(src.indexOf('function warWorkspaceSections('),src.indexOf('let warWorkspaceSelection='));
 const sections=new Function(code+';return warWorkspaceSections')();
 const keys=(...args)=>sections(...args).flatMap(s=>s.views.map(v=>v[0]));
 assert.deepEqual(keys('preparing',true,false,false),['mine']);
 assert.deepEqual(keys('war',true,false,false),['mine','myContribution']);
 assert.deepEqual(keys('stacking',true,true,false),['mine','opening','stacking','attendance','tactical','comparison','enemies','matchups','activity','skulls']);
 assert.deepEqual(keys('war',true,true,true),['mine','live','attendance','tactical','comparison','enemies','matchups','activity','skulls','myContribution','factionContribution']);
 assert.deepEqual(keys('war',false,false,false),['mine']);
});
test('war workspace mounts only the selected view, clears stale state and keeps personal actions first',()=>{
 const w=src.slice(src.indexOf('function renderWarWorkspace(mode)'),src.indexOf('function tickWarWorkspace()'));
 assert.ok(w.indexOf('renderPersonalWarAdvice(content)')<w.indexOf('renderWarRollCall(content)'));
 assert.match(w,/const readinessAllowed=canViewWarReadiness\(verified\),commandAllowed=mode==='war'&&canViewWarCommand\(verified\)/);
 assert.match(w,/featureEpoch\+\+;warReadinessView=null;warViewNodes=\{\};content.replaceChildren\(\)/);
 assert.match(w,/const controller=fn\(wrapper\);wrapper.open=true/);
 for(const name of ['renderEnemyRoster','renderWarMatchups','renderWarActivity','renderSkullPlanning'])assert.ok(w.includes('mountLazy(content,'+name+')'));
 assert.match(w,/if\(scroll\)panel.scrollTop=0/);
 assert.match(src,/if\(!n.countdown\)return/);
 assert.doesNotThrow(()=>new Function(src));
});
