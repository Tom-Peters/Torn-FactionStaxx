'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const src=require('./support/readable-bundle.cjs').readReadableBundle();
const start=src.indexOf('// BEGIN CHRISTMAS VISIBLE LOOT RADAR'),end=src.indexOf('// END CHRISTMAS VISIBLE LOOT RADAR');
assert.ok(start>=0&&end>start);
const radar=new Function(src.slice(start,end)+'\nreturn {kind:fsChristmasVisibleLootKind,allowed:fsChristmasRadarAllowed,point:fsChristmasRadarPoint,npc:fsChristmasRadarNpcKind,region:fsChristmasRadarRegion,stackHit:fsCtRadarStackHit};')();
test('loot classifier recognises known chest and key types without inventing unknown tiers',()=>{
 assert.equal(radar.kind('/images/chests/1.gif'),'Gold chest');
 assert.equal(radar.kind('/images/chests/2.gif'),'Silver chest');
 assert.equal(radar.kind('/images/chests/3.gif'),'Bronze chest');
 assert.equal(radar.kind('/images/chests/4.gif'),'Unknown chest');
 assert.equal(radar.kind('/images/combinationChest/1.gif'),'Combination chest');
 for(const tier of ['Gold','Silver','Bronze'])assert.equal(radar.kind('/images/keys/'+tier.toLowerCase()+'.png'),tier+' key');
 assert.equal(radar.kind('/images/keys/other.png'),'Unknown key');
 assert.equal(radar.kind('/images/gift.png'),'Gift / other item');
 assert.equal(radar.kind(null),null);
});
test('all three foreground, verified season and user gesture gates are mandatory',()=>{
 for(const a of [false,true])for(const b of [false,true])for(const c of [false,true])assert.equal(radar.allowed(a,b,c),a&&b&&c);
 assert.equal(radar.allowed(1,true,true),false);
});
test('viewport geometry clips partial images and rejects invalid or offscreen items',()=>{
 assert.deepEqual(radar.point({left:-20,top:10,right:20,bottom:30},100,100),{x:10,y:20});
 assert.equal(radar.point({left:100,top:0,right:120,bottom:20},100,100),null);
 assert.equal(radar.point({left:NaN,top:0,right:20,bottom:20},100,100),null);
 assert.equal(radar.point(null,100,100),null);
});
test('hit stack skips only proved transparent native movement controls',()=>{
 const ul={tagName:'UL',childNodes:[]},i={tagName:'I',childNodes:[]},image={},owner={contains:el=>el===image},town={contains:el=>el===ul};
 ul.closest=()=>ul;i.closest=()=>ul;
 const transparent={backgroundColor:'rgba(0, 0, 0, 0)',backgroundImage:'none',opacity:'1',boxShadow:'none',filter:'none',backdropFilter:'none',borderImageSource:'none',outlineStyle:'none',content:'normal'};
 for(const side of ['Top','Right','Bottom','Left'])transparent['border'+side+'Style']='none';
 let styles=new Map(),pseudo=new Map();
 const style=(el,p)=>p?(pseudo.get(el)??{content:'none'}):(styles.get(el)??transparent);
 assert.equal(radar.stackHit([i,ul,image,owner],owner,town,style),true);
 assert.equal(radar.stackHit([i,ul,{},image],owner,town,style),false);
 assert.equal(radar.stackHit([i,ul],owner,town,style),false);
 for(const painted of [{backgroundColor:'rgb(0, 0, 0)'},{backgroundImage:'url(sprite.png)'},{boxShadow:'0px 0px 4px black'},{backdropFilter:'blur(3px)'},{borderTopStyle:'solid',borderTopWidth:'2px',borderTopColor:'rgb(0, 0, 0)'}]){
  styles.set(i,{...transparent,...painted});assert.equal(radar.stackHit([i,ul,image],owner,town,style),false);
 }
 styles.clear();pseudo.set(i,{...transparent,content:'""',backgroundColor:'rgb(0, 0, 0)'});
 assert.equal(radar.stackHit([i,ul,image],owner,town,style),false);
 pseudo.set(i,{...transparent,content:'"arrow"'});assert.equal(radar.stackHit([i,ul,image],owner,town,style),false);
 pseudo.clear();i.childNodes=[{nodeType:3,textContent:'Arrow'}];assert.equal(radar.stackHit([i,ul,image],owner,town,style),false);
 i.childNodes=[];assert.equal(radar.stackHit([i,ul,image],owner,{contains:()=>false},style),false);
});
test('radar is a native overlay tool, not a new game transport',()=>{
 const section=src.slice(src.indexOf('function renderChristmasVisibleRadar('),src.indexOf('function renderChristmasManualAssistant('));
 assert.match(section,/if\(!e\.isTrusted\)return/);
 assert.match(section,/document\.elementFromPoint/);
 assert.match(section,/fsCtRadarStackHit\(document\.elementsFromPoint/);
 assert.match(section,/finally\{probe\.remove\(\);marker\.removeAttribute\('data-fs-ct-hit-probe'\);\}/);
 assert.match(section,/!img\.complete\|\|!img\.naturalWidth\|\|!img\.naturalHeight/);
 assert.match(section,/if\(url\.origin===location\.origin\)kind=fsChristmasVisibleLootKind/);
 assert.doesNotMatch(section,/\b(?:fetch|XMLHttpRequest|GM_xmlhttpRequest|setInterval)\s*\(/);
 assert.match(src,/fsChristmasRadarClear=renderChristmasVisibleRadar\(section,/);
 assert.match(src,/function closeChristmasManualOverlay\(\)\{fsChristmasRadarClear\?\.\(\)/);
});

test('historical Santa colour is provisional; other NPC markers remain generic',()=>{
 assert.equal(radar.npc('#fa5b27'),'Possible Santa');
 assert.equal(radar.npc('#FFFFFF'),'NPC');
 assert.equal(radar.npc(null),'NPC');
});
test('screen guidance covers all nine regions and rejects invalid positions',()=>{
 const labels=[['Upper left','Upper centre','Upper right'],['Left','Centre','Right'],['Lower left','Lower centre','Lower right']];
 const arrows=[[0x2196,0x2191,0x2197],[0x2190,0x2022,0x2192],[0x2199,0x2193,0x2198]];
 for(let y=0;y<3;y++)for(let x=0;x<3;x++)assert.deepEqual(radar.region({x:15+x*30,y:15+y*30},90,90),{label:labels[y][x],arrow:String.fromCharCode(arrows[y][x])});
 assert.equal(radar.region({x:-1,y:10},90,90),null);
 assert.equal(radar.region({x:1,y:10},0,90),null);
 assert.equal(radar.region({x:NaN,y:10},90,90),null);
});
test('NPC scanning uses the same visible marker gate and clears on geometry changes',()=>{
 const code=src.slice(src.indexOf('function renderChristmasVisibleRadar('),src.indexOf('function renderChristmasManualAssistant('));
 assert.match(code,/town\.querySelectorAll\('\.ct-user\.npc'\)/);
 assert.match(code,/visiblePoint\(marker,npc\)/);
 assert.match(code,/window\.addEventListener\('resize',lose\)/);
 assert.match(code,/window\.removeEventListener\('resize',lose\)/);
 assert.match(code,/document\.removeEventListener\('scroll',onScroll,true\)/);
 assert.match(code,/Player-relative direction, map coordinates and tile distance are not verified/);
 assert.doesNotMatch(src,/[^\x00-\x7f]/);
});

test('snapshot survives only scroll inside the same connected overlay with unchanged panel bounds',()=>{
 const {frame,ownScroll}=new Function(src.slice(start,end)+';return {frame:fsCtSnapshotOverlayFrame,ownScroll:fsCtSnapshotOwnScroll}')();
 let rect={left:8,top:350,right:312,bottom:620};
 const panel={isConnected:true,getBoundingClientRect:()=>rect};
 const content={isConnected:true,parentElement:panel},owner={closest:selector=>selector==='#fs-ct-overlay-content'?content:null};
 const captured=frame(owner);
 assert.equal(ownScroll({target:content},captured),true);
 assert.equal(ownScroll({target:{}},captured),false);
 assert.equal(ownScroll({target:content},null),false);
 rect={...rect,top:349};assert.equal(ownScroll({target:content},captured),false);
 rect={...rect,top:350};content.isConnected=false;
 assert.equal(ownScroll({target:content},captured),false);
 content.isConnected=true;panel.isConnected=false;
 assert.equal(ownScroll({target:content},captured),false);
 assert.equal(frame(owner),null);
});
test('radar keeps directional matches above the optional screen breakdown and retains expiry',()=>{
 const ui=src.slice(src.indexOf('function renderChristmasVisibleRadar('),src.indexOf('// BEGIN CHRISTMAS MANUAL WORD GAMES'));
 assert.match(ui,/const breakdown=make\('details',null,output,'fs-ct-radar-breakdown'\)/);
 assert.match(ui,/output\.append\(breakdown\)/);
 assert.doesNotMatch(ui,/breakdown\.open=true/);
 assert.match(ui,/frame=fsCtSnapshotOverlayFrame\(card\)/);
 assert.match(ui,/function onScroll\(e\)\{if\(!fsCtSnapshotOwnScroll\(e,frame\)\)clear\('View changed\. Scan again\.',true\);\}/);
 assert.match(ui,/timer=setTimeout\(\(\)=>clear\('Snapshot expired\. Scan again\.',true\),10000\)/);
});
