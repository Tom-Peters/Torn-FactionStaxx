'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {measureProtectedBar,menuBounds}=require('../development/attack-assistant/protected-layout.cjs');
const {compactLayout}=require('../development/attack-assistant/chain-save.cjs');
function fixtures(measure,layout,bounds,check){
 const style={display:'flex',flexWrap:'nowrap',flexDirection:'row',paddingLeft:'4px',paddingRight:'4px',columnGap:'4px',marginLeft:'0px',marginRight:'0px',position:'static'};
 const node=(width,scrollWidth=width)=>({hidden:false,scrollWidth,getBoundingClientRect:()=>({width})});
 const bar={isConnected:true,clientWidth:360,getBoundingClientRect:()=>({left:0,right:360})},fs=node(36),main=node(120,60),slot=node(0),bell=node(36);
 for(const n of [fs,main,slot,bell])n.parentElement=bar;bar.children=[fs,main,slot,bell];
 const base={bar,slot,main,readStyle:()=>style,viewportWidth:360,minimumMainPx:100,mainMinPx:80,saveMinPx:44,dropdownMinPx:44,namePx:30};
 const m=x=>measure({...base,...x}),l=x=>layout({...m({}),chainSave:{visible:true},...x});
 const b={anchor:{left:260,right:304,top:80,bottom:124},viewport:{left:0,right:320,top:0,bottom:600},menuWidth:220,menuHeight:300};
 const cases=[
 ['reserves mandatory controls and gaps',()=>m({}).availablePx===166],
 ['hidden optional bell uses no width',()=>{bell.hidden=true;const v=m({}).availablePx;bell.hidden=false;return v===206}],
 ['slot own width never feeds back',()=>{slot.scrollWidth=170;const v=m({}).availablePx;slot.scrollWidth=0;return v===166}],
 ['long phase content reserved',()=>{main.scrollWidth=160;const v=m({}).availablePx;main.scrollWidth=60;return v===106}],
 ['nonflex host denied',()=>!m({readStyle:()=>({...style,display:'grid'})}).valid],
 ['wrap host denied',()=>!m({readStyle:()=>({...style,flexWrap:'wrap'})}).valid],
 ['clipped bar denied',()=>!m({viewportWidth:320}).valid],
 ['unknown CSS gap denied',()=>!m({readStyle:()=>({...style,columnGap:'10%'})}).valid],
 ['minimum touch size enforced',()=>!m({dropdownMinPx:32}).valid],
 ['both inline at exact boundary',()=>l({availablePx:172}).inlineSave],
 ['name only when enough room',()=>l({availablePx:220}).showName&&!l({availablePx:172}).showName],
 ['save fallback below exact boundary',()=>l({availablePx:171}).placement==='split'&&!l({availablePx:171}).inlineSave],
 ['dropdown only at 44px',()=>l({availablePx:44}).placement==='dropdown'],
 ['no space hides extension',()=>l({availablePx:43}).placement==='hidden'],
 ['unknown measurement hides extension',()=>l({valid:false}).placement==='hidden'],
 ['old layout fixtures compatible',()=>layout({availablePx:40,mainMinPx:80,saveMinPx:44,dropdownMinPx:32}).placement==='dropdown'],
 ['menu right edge clamped',()=>{const r=bounds(b);return r.left+r.width<=312&&r.left>=8}],
 ['menu flips upward near bottom',()=>bounds({...b,anchor:{left:260,right:304,top:520,bottom:564}}).up],
 ['menu respects viewport offset',()=>{const r=bounds({...b,viewport:{left:100,right:320,top:0,bottom:600}});return r.left>=108&&r.width<=204}],
 ['menu no room unavailable',()=>bounds({...b,viewport:{left:250,right:310,top:75,bottom:130}})===null]
 ];for(const [n,f] of cases)check(n,f);
}
fixtures(measureProtectedBar,compactLayout,menuBounds,(n,f)=>test(n,()=>assert.equal(f(),true)));

test('dedicated row measures the guaranteed flex basis even before first render',()=>{
 const host={id:'factionstaxx-status-host',isConnected:true,clientWidth:304,getBoundingClientRect:()=>({left:8,right:312})},bar={isConnected:true,parentElement:host},main={parentElement:bar},row={isConnected:true,parentElement:host,classList:{contains:x=>x==='fs-command-strip'}},commandHost={isConnected:true,parentElement:row,classList:{contains:x=>x==='fs-command-actions'}},slot={parentElement:commandHost};
 const zero={display:'none',paddingLeft:'0px',paddingRight:'0px',marginLeft:'0px',marginRight:'0px',borderLeftWidth:'0px',borderRightWidth:'0px'},style=n=>({...zero,...(n===row?{flexWrap:'wrap',flexDirection:'row',marginLeft:'6px',marginRight:'6px'}:n===commandHost?{flexBasis:'280px'}:{})});
 const base={barHost:host,bar,main,slot,commandHost,commandStrip:true,readStyle:style,viewportWidth:320};
 const m=measureProtectedBar(base);assert.equal(m.valid,true);assert.equal(m.availablePx,280);assert.equal(compactLayout({...m,chainSave:{visible:true}}).placement,'split');
 slot.scrollWidth=900;assert.equal(measureProtectedBar(base).availablePx,280);
 host.clientWidth=260;assert.equal(measureProtectedBar(base).valid,false);host.clientWidth=304;
 row.parentElement=bar;assert.equal(measureProtectedBar(base).valid,false);
});
