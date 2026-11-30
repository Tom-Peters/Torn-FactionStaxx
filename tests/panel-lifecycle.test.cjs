'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
test('Faction panel publishes only real transitions and closes other tools before opening',()=>{
 const code=src.slice(src.indexOf('function open(v){'),src.indexOf("document.addEventListener('keydown'"));
 const events=[],panel={hidden:true},root={setAttribute(){}},toggle={setAttribute(){}},document={body:{style:{overflow:'auto'}},dispatchEvent(e){events.push([e.type,e.detail]);}};
 const CustomEvent=class{constructor(type,opts={}){this.type=type;this.detail=opts.detail;}};
 const open=new Function('panel','root','toggle','document','CustomEvent',"let priorBodyOverflow=null,verified=true,identityCheckedAt=Date.now();function showAccountSettings(){}function syncLauncher(){}function renderFeatureAccess(){}function clearFeatureAccess(){}function setCircleExpanded(){}"+code+';return open;')(panel,root,toggle,document,CustomEvent);
 open(true);open(true);open(false);open(false);
 assert.deepEqual(events,[['staxx:closeall',undefined],['staxx:panel',{id:'faction',open:true}],['staxx:panel',{id:'faction',open:false}]]);
 assert.equal(document.body.style.overflow,'auto');
});
