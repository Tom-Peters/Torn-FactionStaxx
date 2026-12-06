'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const code=src.slice(src.indexOf('function discordIdentityRoleDraft('),src.indexOf('function renderLeadership('));
const {discordIdentityRoleDraft,discordIdentityPage}=new Function(code+';return {discordIdentityRoleDraft,discordIdentityPage}')();
const sn=i=>String(100000000000000000n+BigInt(i));
const map={member:sn(1),verified:sn(2),leadership:sn(3),inner_circle:sn(4),officer:sn(5),skull:sn(6)};
const roles=Object.values({...map,developer:sn(7)}).map(id=>({id,name:id}));
const row=(player=1,status='change-review')=>({player,status,add:status==='change-review'?[map.member]:[],remove:[],nickname:null});
const page=()=>({ready:true,mode:'preview-only',partial:true,rows:[row()],unlinked:[2],totalLinked:1,rosterAt:1700000000000,nextAfter:null});
test('role mapping draft accepts unique existing roles, optional developer and no invented IDs',()=>{
 assert.deepEqual(discordIdentityRoleDraft(map,roles),map);
 assert.deepEqual(discordIdentityRoleDraft({...map,developer:sn(7)},roles),{...map,developer:sn(7)});
 for(const input of [{...map,member:''},{...map,skull:map.member},{...map,member:sn(90)},{...map,developer:map.member}])assert.equal(discordIdentityRoleDraft(input,roles),null);
});
test('preview accepts partial evidence and validates continuation',()=>{
 assert.deepEqual(discordIdentityPage(page(),0)?.rows,[row()]);
 const p={...page(),rows:[1,2,3,4,5].map(i=>row(i)),unlinked:[7],totalLinked:6,nextAfter:5};
 assert.equal(discordIdentityPage(p,0)?.nextAfter,5);
 assert.equal(discordIdentityPage({...p,nextAfter:4},0),null);
 assert.equal(discordIdentityPage(p,1),null);
});
test('malformed or non-preview results do not display changes',()=>{
 const p=page();
 for(const input of [{...p,ready:false},{...p,mode:'apply'},{...p,partial:false},{...p,rows:[{...row(),status:'identity-conflict'}]},{...p,rows:[{...row(),nickname:'@everyone'}]},{...p,rows:[{...row(),add:['invalid']}]},{...p,unlinked:[2,2]},{...p,nextAfter:1},{...p,rows:[row(1),row(1)]}])assert.equal(discordIdentityPage(input,0),null);
});
test('identity UI is owner-only, on demand and read-only; stable userscript version stays unchanged',()=>{
 const ui=src.slice(src.indexOf(' async function drawDiscord(){'),src.indexOf(' const tabs=',src.indexOf(' async function drawDiscord(){')));
 assert.match(ui,/const identityOwner=data\.access==='owner'/);
 assert.match(ui,/if\(identityOwner\)\{/);
 assert.match(ui,/v3\('admin\?view=discord-identity-preview&after='\+after,'GET',auth\)/);
 assert.doesNotMatch(ui,/discord-identity-preview[^\n]*'PUT'/);
 assert.match(ui,/if\(!active\(\)\)return/);
 assert.match(ui,/button\('Run identity preview'/);
 assert.match(ui,/local draft, not a saved or approved role configuration/);
 assert.match(src,/^\/\/ @version\s+0\.6\.65$/m);
 assert.doesNotThrow(()=>new Function(src));
});

test('identity role map save uses a confirmed revisioned configuration route, never the member apply route',()=>{
 const ui=src.slice(src.indexOf(' async function drawDiscord(){'),src.indexOf(' const tabs=',src.indexOf(' async function drawDiscord(){')));
 assert.match(ui,/v3\('admin\?view=discord-identity-map','GET',auth\)/);
 assert.match(ui,/v3\('admin\?view=discord-identity-map','PUT',auth,\{revision:mappingRevision,roleMap,confirm:true\}\)/);
 assert.match(ui,/if\(!confirm\('Save this preview-only role map\?/);
 assert.match(ui,/mappingRevision=result.revision/);
 assert.match(ui,/report.replaceChildren\(\);cursor=0/);
 assert.doesNotMatch(ui,/discord-identity-apply/);
});

test('individual approval requires server opt-in, saved mapping and valid preview fingerprint',()=>{
 const p={...page(),approvalEnabled:true,mappingRevision:1};
 assert.equal(discordIdentityPage(p,0),null);
 p.rows[0].approvalFingerprint='a'.repeat(64);
 assert.equal(discordIdentityPage(p,0).approvalEnabled,true);
 assert.equal(discordIdentityPage({...p,mappingRevision:0},0).approvalEnabled,false);
 assert.equal(discordIdentityPage({...p,approvalEnabled:false},0).approvalEnabled,false);
 const ui=src.slice(src.indexOf(' async function drawDiscord(){'),src.indexOf(' const tabs=',src.indexOf(' async function drawDiscord(){')));
 assert.match(ui,/data\.approvalEnabled&&r\.status==='change-review'/);
 assert.match(ui,/v3\('admin\?view=discord-identity-approval','PUT',auth,\{player:r.player,mappingRevision:data.mappingRevision,fingerprint:r.approvalFingerprint,confirm:true\}\)/);
 assert.match(ui,/result\.mode!=='record-only'/);
 assert.doesNotMatch(ui,/discord-identity-apply/);
});

test('execution diagnostics and policy check remain owner-only read operations',()=>{
 const ui=src.slice(src.indexOf(' async function drawDiscord(){'),src.indexOf(' const tabs=',src.indexOf(' async function drawDiscord(){')));
 assert.match(ui,/if\(identityOwner\)\{/);
 assert.match(ui,/v3\('admin\?view=discord-identity-executions','GET',auth\)/);
 assert.match(ui,/v3\('admin\?view=discord-identity-policy','GET',auth\)/);
 assert.match(ui,/result.executionEnabled!==false/);
 assert.doesNotMatch(ui,/discord-identity-executions[^\n]*'PUT'/);
 assert.doesNotMatch(ui,/discord-identity-apply/);
});
