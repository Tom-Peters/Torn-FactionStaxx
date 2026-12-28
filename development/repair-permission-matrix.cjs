'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.resolve(__dirname,'..'),now=1700000000000;
const {buildAttackPlan}=require(path.join(dir,'development/attack-assistant/plan.cjs'));
for(const mode of ['war','chain','mug','overseas','retaliation','manual']){
 const location=mode==='overseas'?'Canada':'Torn';
 const target={id:23,relationship:'opponent',relationshipAt:now,location,statusAt:now,status:'ready',warEligible:true,warId:5,retaliationUntil:now+1000,
 reservation:{blocked:false,at:now},ff:{actorId:1,at:now,value:1},excluded:false,difficulty:'standard',activityKnown:true,activityAt:now,
 lastActionAt:now-(mode==='mug'?7:21)*86400000,factionKnown:true,factionId:null,factionAt:now};
 const prefs={minFF:1,maxFF:2,queueSize:3};
 const data={now,actor:{id:1,authorized:true,authorizationAt:now,locationAt:now,location,travelling:false},mode,
 preferences:{enabled:true,modes:{[mode]:prefs}},war:{active:true,order:'attack',id:5,at:now},
 limits:Object.fromEntries(['authorization','relationship','location','order','status','reservation','ff','history'].map(k=>[k+'Ms',1000]))};
 const check=(patch,expected)=>{const result=buildAttackPlan({...data,targets:[{...target,...patch},{...target,id:24,excluded:true}]});
  assert.equal(result.mode,mode);assert.deepEqual(result.queue.map(x=>x.id),expected?[23]:[],mode+' '+JSON.stringify(patch));
 };
 for(const value of [.999,1,2,2.001])check({ff:{...target.ff,value}},value>=1&&value<=2);
 for(const patch of [{ff:null},{ff:{...target.ff,at:now-1001}},{ff:{...target.ff,actorId:2}},{status:'hospital'},{reservation:{blocked:true,at:now}},{excluded:true},{location:'Wrong'}])check(patch,false);
 const loss={history:{actorId:1,targetId:23,verified:true,lastResult:'loss',at:now}};
 check(loss,false);prefs.allowRecentLoss=true;check(loss,true);
 check({difficulty:'hard'},false);prefs.allowHard=true;check({difficulty:'hard'},true);
 assert.equal(buildAttackPlan({...data,targets:[]}).state,'empty');
 if(mode==='war'){data.war.order='hold';check({},false);}
 if(mode==='retaliation')check({retaliationUntil:now},false);
 console.log('PASS selection and exclusions for '+mode);
}
const read=p=>fs.readFileSync(path.join(dir,'src',p),'utf8');
function extract(file,fn){
 const s=read(file),a=s.indexOf('function '+fn+'('),b=s.indexOf('\n}',a);
 assert.ok(a>=0&&b>a);return s.slice(a,b+2);
}
const code=[read('core/navigation/route-policy.js'),extract('core/navigation/legacy-feature-access.js','allowedFeature'),
 extract('core/navigation/legacy-nav-groups.js','innerCircleMember'),extract('features/war/preparation-workspace.js','canViewWarReadiness'),
 read('features/war/status-mode.js').split('function warTime(')[0]].join('\n');
for(const phase of ['training','preparation','war','recovery']){
 const active=['preparation','war'].includes(phase);
 for(const role of ['member','officer','leader','restricted','revoked']){
  const leader=role==='leader',officer=role==='officer',member=role==='member',valid=role!=='revoked';
  const groups=[leader?'inner_circle':officer?'leadership':'member'];
  const permissions=leader||officer?['war','stats_all','activity_all','reports','review','personal','leaderboard']:member?['personal','leaderboard','war']:['personal'];
  const c={identity:{id:1,member:true},verified:{id:1,groups,permissions,competitionsEnabled:true,war:{phase,warId:active?5:null}},
   session:{token:'fixture',expires:valid?Date.now()+60000:0},panel:{hidden:false},document:{hidden:false}};
  vm.runInNewContext(code,c);
  for(const [k,allowed] of Object.entries({'@home':valid,'@settings':valid,'@war':active&&(member||leader||officer),
   circle_member:leader,circle_home:leader,circle_oc:leader||officer,competitions:member||leader||officer,my_oc:valid,inbox:false})){
    assert.equal(Boolean(c.fsUiRouteAllowed({key:k})),allowed,[phase,role,k].join('/'));
  }
  c.verified.id=2;
  assert.equal(Boolean(c.fsUiRouteAllowed({key:'@home'})),false);
 }
 console.log('PASS five synthetic access profiles in '+phase);
}
