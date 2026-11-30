'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
test('Hub projection contains only fixed action categories and expires',()=>{
 const code=src.slice(src.indexOf('function publishFactionActions(){'),src.indexOf('function updateBriefingNotice(){'));
 const attrs={},root={getAttribute:k=>attrs[k],setAttribute:(k,v)=>attrs[k]=v};
 const doc={dispatchEvent(){}},CustomEvent=class{};
 const verified={permissions:['war'],war:{phase:'war',observed:Date.now()},messageNotice:{priority:1}};
 const run=new Function('root','document','CustomEvent','identity','session','verified','inboxNotice','briefingButton','developmentNotice',code+';publishFactionActions();');
 run(root,doc,CustomEvent,{member:true},{expires:Date.now()+60000},verified,{hidden:false},{hidden:false},{hidden:true});
 assert.equal(attrs['data-staxx-actions'],'priority-inbox,briefing,orders');
 run(root,doc,CustomEvent,{member:true},{expires:0},verified,{hidden:false},{hidden:false},{hidden:false});
 assert.equal(attrs['data-staxx-actions'],'');assert.equal(attrs['data-staxx-action-expires'],'0');
});
test('Concurrent identical reads are coalesced and never cached after completion',async()=>{
 const code=src.slice(src.indexOf('const inFlightReads=new Map();'),src.indexOf('async function v3Request'));
 let calls=0;const request=async()=>{calls++;return {ok:true}};
 const v3=new Function('v3Request','session',code+';return v3;')(request,{token:'test'});
 await Promise.all([v3('me'),v3('me')]);assert.equal(calls,1);await v3('me');assert.equal(calls,2);
});

test('Published script survives Torn PDA quote normalization and key substitution',()=>{
 assert.doesNotMatch(src,/[^\x00-\x7f]/,'Use Unicode escapes in source to prevent PDA text normalization');
 const normalized=src.replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replaceAll('###PDA-APIKEY###','0123456789abcdef');
 assert.doesNotThrow(()=>new Function(normalized));
 assert.doesNotThrow(()=>new Function('(function(){\n'+normalized+'\n})();'));
});
