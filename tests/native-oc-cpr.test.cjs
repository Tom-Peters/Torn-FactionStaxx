const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'../FactionStaxx.user.js'),'utf8');
test('CPR capture parses one explicit percentage only',()=>{
 const body=source.slice(source.indexOf('function fsCPRSelectedValue('),source.indexOf('function fsReadVisibleCPR('));
 const parse=new Function(body+';return fsCPRSelectedValue')();
 for(const [v,n] of [['60%',60],['CPR: 72%',72],['Checkpoint Pass Rate: 100%',100],['0%',0],['101%',null],['40% 90%',null],['72',null],['',null]])assert.equal(parse(v),n);
});
test('visible CPR capture has explicit action and does not submit automatically',()=>{
 const body=source.slice(source.indexOf('function fsReadVisibleCPR('),source.indexOf("const fsDiscordSettings="));
 assert.match(body,/document\.hidden\|\|!document\.hasFocus\(\)/);
 assert.match(body,/root\.contains\(range\.startContainer\)/);
 assert.match(body,/getClientRects/);
 assert.match(body,/Read selected CPR from Torn/);
 assert.match(body,/acknowledged:true/);
 assert.doesNotMatch(body,/MutationObserver|setInterval|XMLHttpRequest|fetch\(/);
});

test('automatic CPR matches exact open role, level, handles conflicts and refreshes only when needed',()=>{
 const body=source.slice(source.indexOf('function fsCPRAutoMatch('),source.indexOf('// Only a visibly joinable native slot'));
 const match=new Function(body+';return fsCPRAutoMatch')();
 const key=JSON.stringify(['snow blind',4,'driver']),choice={key},c={crime:'Snow Blind',level:4,role:'Driver',cpr:60};
 assert.deepEqual(match([c],[choice],[],100000),[{key,cpr:60}]);
 assert.deepEqual(match([{...c,level:5}],[choice],[],100000),[]);
 assert.deepEqual(match([c,{...c,cpr:59}],[choice],[],100000),[]);
 assert.deepEqual(match([c],[choice],[{key,cpr:60,at:99999}],100000),[]);
 assert.deepEqual(match([{...c,cpr:59}],[choice],[{key,cpr:60,at:99999}],100000),[{key,cpr:59}]);
 assert.deepEqual(match([c],[choice],[{key,cpr:60,at:50000}],100000),[{key,cpr:60}]);
});
test('auto collection is opt-in, current account, foreground and genuine interaction only',()=>{
 const body=source.slice(source.indexOf('function fsCPRAutoEnabled('),source.indexOf('function fsCPRSelectedValue('));
 assert.match(body,/verified\?\.id!==identity\.id/);
 assert.match(body,/localStorage\.getItem\(fsCPRAutoKey\(\)\)==='1'/);
 assert.match(body,/!document\.hidden&&document\.hasFocus\(\)/);
 assert.match(body,/!event\.isTrusted/);
 assert.match(body,/root\.contains\(event\.target\)/);
 assert.match(body,/slotMenuItem/);
 assert.match(body,/if\(!join\)continue/);
 assert.match(body,/fsCPRAutoNext=started\+60000/);
 assert.doesNotMatch(body,/MutationObserver|setInterval|setTimeout|XMLHttpRequest|fetch\(/);
});
test('capture rejects filled, hidden, nonjoinable and malformed slots',()=>{
 const code=source.slice(source.indexOf('function fsCPRAutoNumber('),source.indexOf('async function fsCPRAutoInteraction('));
 const capture=new Function(code+';return fsCPRAutoCandidates')();
 const leaf=textContent=>({textContent,getAttribute:()=>null});
 const slot=(opts={})=>({querySelector:s=>s.includes('slotMenuItem')?(opts.filled?{}:null):s.includes('successChance')?leaf(opts.rate??'72%'):s.includes('title')?leaf('Driver #2'):null,querySelectorAll:()=>opts.noJoin?[]:[{...leaf('Join'),disabled:opts.disabled??false,hidden:opts.hidden??false}]});
 const card={querySelector:s=>s.includes('panelTitle')?leaf('Snow Blind'):leaf('4'),querySelectorAll:()=>[slot(),slot({filled:true}),slot({noJoin:true}),slot({hidden:true}),slot({disabled:true}),slot({rate:'101%'})]};
 const root={querySelectorAll:()=>[card]};
 assert.deepEqual(capture(root,n=>!n.hidden),[{crime:'Snow Blind',level:4,role:'Driver',cpr:72}]);
});
