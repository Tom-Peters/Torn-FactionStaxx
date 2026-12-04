'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
test('contribution view keeps official scores and traced respect distinct and gates leadership access',()=>{
 const code=src.slice(src.indexOf('function renderWarContribution('),src.indexOf('function periodButtons('));
 for(const t of ["v3('war-contribution'+(all?'?scope=all':'')","canViewWarReadiness(verified)","r?.phase?.warId!==warId","Points & attacks","Energy & flights","Same-faction attack E","Official minus traced","warViewNodes.contributionAll?.tick()","unknown values sorted last"])assert.ok(code.includes(t),t);
 assert.doesNotThrow(()=>new Function(src));assert.doesNotMatch(src,/[^\x00-\x7f]/);
});

test('energy mix preserves unknown categories and known zero values',()=>{
 const i=src.indexOf('function fsContributionEnergyMix('),j=src.indexOf('\nfunction renderWarContribution(',i);const mix=new Function(src.slice(i,j)+';return fsContributionEnergyMix')();const p={war:{energy:100},outside:{energy:0},friendly:{energy:25},unknown:{energy:null}};const r=mix(p);assert.equal(r.total,125);assert.equal(r.complete,false);assert.equal(r.known.length,3);assert.equal(mix({}).known.length,0);assert.equal(mix({...p,unknown:{energy:0}}).complete,true);
});

test('ordinary war members have just My War and Contribution with no More dropdown',()=>{
 const index=src.indexOf('function warWorkspaceSections('),end=src.indexOf('let warWorkspaceSelection',index);
 const sections=new Function(src.slice(index,end)+'return warWorkspaceSections')()('war',true,false,false);
 assert.deepEqual(sections.map(s=>s.id),['mine','contribution']);
 const block=src.slice(src.indexOf('function renderWarWorkspace('),src.indexOf('function refreshWarResources('));
 assert.ok(block.includes("const memberWar=!readinessAllowed&&!commandAllowed"));
 assert.ok(block.includes("['contribution','myContribution','Contribution']"));
 assert.ok(block.includes("if(secondary.length||!memberWar&&allowedFeature('reports'))"));
 assert.ok(block.includes("main.dataset.memberWar='true'"));
 assert.ok(src.includes('grid-template-columns:repeat(2,minmax(0,1fr))!important'));
});
test('ordinary members receive rankable native squad figures without leadership access',()=>{
 const start=src.indexOf('function fsNativeImpactKey('),end=src.indexOf('function fsNativeImpactRows(',start);
 const factory=new Function('fsLiveContext','verified','session','canViewWarReadiness',src.slice(start,end)+'return fsNativeImpactKey');
 const context=()=> '57819:99',verified={permissions:['war']},session={token:'test'};
 assert.match(factory(context,verified,session,()=>false)(),/:members$/);
 assert.match(factory(context,verified,session,()=>true)(),/:all$/);
 assert.equal(factory(context,{permissions:[]},session,()=>false)(),'');
 const block=src.slice(src.indexOf('async function fsPollNativeImpact('),src.indexOf('function fsNativeEarned('));
 assert.ok(block.includes("all?'?scope=all':'?scope=members'"));
 assert.ok(block.includes('response.contribution.rows.filter(p=>validId(Number(p.id)))'));
 assert.ok(!block.includes('Number(p.id)===Number(owner)'));
 assert.ok(src.includes('allScope=Boolean(fsNativeMemberData(now))||canViewWarReadiness(verified)||Boolean(impacts?.size)'));
});

test('fresh permission-filtered member tallies take precedence over the native roster cache',()=>{
 const a=src.indexOf('function fsNativeImpactRows('),b=src.indexOf('async function fsPollNativeImpact(',a);
 const native=new Map([[1,{name:'fallback'}]]),shared=()=>({friendly:native}),key=()=> 'war:members';
 const map=new Map([[1,{conceded:{respect:19},netRespect:8,war:{hits:4}}]]);
 const make=new Function('fsNativeMemberData','fsNativeImpactKey','fsNativeImpact',src.slice(a,b)+'return fsNativeImpactRows');
 const live=make(shared,key,{key:'war:members',at:100000,rows:map});
 assert.equal(live(100100),map);
 const old=make(shared,key,{key:'war:members',at:100000,rows:map});
 assert.equal(old(230001),native);
 const none=make(()=>null,key,{key:'war:members',at:100000,rows:new Map()});
 assert.equal(none(100100),null);
});
