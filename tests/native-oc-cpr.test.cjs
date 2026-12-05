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
