'use strict';
// Isolated desktop/mobile fixture using the canonical overlay code. Native
// game/loot renderer spies verify lifecycle, not live Torn compatibility.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {readReadableBundle}=require('./readable-bundle.cjs');
const source=readReadableBundle();
function region(begin,end){
 const a=source.indexOf(begin),b=source.indexOf(end,a+begin.length);
 assert(a>=0&&b>a);return source.slice(a+begin.length,b);
}
const overlay=region('// BEGIN SEASONAL SOURCE MANUAL OVERLAY\n','\n// END SEASONAL SOURCE MANUAL OVERLAY');
const radar=region('// BEGIN SEASONAL SOURCE RADAR\n','\n// END SEASONAL SOURCE RADAR');
const model=region('// BEGIN CHRISTMAS SESSION ANALYTICS','// END CHRISTMAS SESSION ANALYTICS')+region('// BEGIN CHRISTMAS PERSONAL GOALS','// END CHRISTMAS PERSONAL GOALS');
const style={textContent:''};
new Function('fsUiTypography',fs.readFileSync(path.join(__dirname,'../src/ui/legacy-styles/christmas-command-centre.js'),'utf8'))(style);
const setup=`
const root=document.querySelector('#factionstaxx-root'),panel={hidden:true};let verified={id:123},access=true,mode='event',year=2026,context=null;
const metrics={radar:0,tools:0,clears:0,share:0,opened:[],contexts:[]};
Date.now=()=>Date.UTC(2026,11,22,12);
const make=(tag,text,parent,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;if(parent)parent.append(n);return n};
const button=(text,parent,fn,cls)=>{const b=make('button',text,parent,cls);b.type='button';b.onclick=fn;return b};
const fsTouchButton=(label,parent,action,classes)=>{const b=button(label,parent,action,classes);b.style.minHeight='44px';return b};
const fsStatusNotice=(parent,text)=>make('div',text,parent);
const fsInputControl=(parent,type)=>{const i=make('input',null,parent);i.type=type;return i};
const fsSeasonalOwnerCurrent=(fresh,member,eventYear)=>fresh()&&verified.id===member&&year===eventYear;
const fsChristmasOverlayAllowed=(path,visible,focused,permitted,open)=>path==='/christmas_town.php'&&visible&&focused&&permitted&&!open;
const allowedFeature=()=>access,warWorkspaceActive=()=>false,fsSeasonalContext=()=>({event:{year}}),fsChristmasDisplayMode=()=>mode;
const viewState=new Map(),fsViewState=(key,initial)=>{if(!viewState.has(key))viewState.set(key,initial());return viewState.get(key)};
const fsChristmasReadGameContext=trusted=>{metrics.contexts.push([trusted,!!document.querySelector('#fs-ct-overlay-body:not([hidden])')]);return trusted?context:null};
const fsSeasonalReadPrefixedJson=(prefix,suffix,fallback)=>JSON.parse(localStorage.getItem(prefix+suffix)||'null')??fallback;
const fsCtLootFormat=v=>v===null?'Unknown':String(v);
const fsEventScheduleSync=()=>metrics.share++;
const fsOpenChristmasStatus=view=>metrics.opened.push(view||'overview');
const fsChristmasStatusProgress=()=>{const p=fsCtDaily(fsSeasonalReadPrefixedJson('factionstaxx-christmas-sessions-v1:'+verified.id+':'+year,':daily',{}),fsCtDay());return {done:p.coupons+[p.santa,p.wheel,p.present].filter(Boolean).length,next:'Next reward'}};
const renderChristmasVisibleRadar=(parent,fresh)=>{metrics.radar++;make('div','Visible loot fixture',parent).style.height='650px';window.radarFresh=fresh;return()=>metrics.clears++};
const renderChristmasManualAssistant=(parent,fresh,opts)=>{metrics.tools++;make('div','Game tools fixture',parent).style.height='650px';window.toolsFresh=fresh;metrics.initial=opts.initial;if(opts.initial)parent.closest('#fs-ct-overlay-content').scrollTop=100;return()=>metrics.clears++};
`;
module.exports=async function check(browser){
 for(const [width,height] of [[320,700],[390,844],[844,390],[1280,900]]){
  const page=await browser.newPage({viewport:{width,height}});try{
   await page.route('https://www.torn.com/christmas_town.php',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><div style="height:1500px"><button id="native">Native</button></div><div id="factionstaxx-root"></div>'}));
   await page.goto('https://www.torn.com/christmas_town.php');
   await page.addStyleTag({content:'*{box-sizing:border-box}body{margin:0}#factionstaxx-root{font:14px sans-serif;color:#fff;--sx-card:#19191f}#factionstaxx-root button{color:white;background:#273b32;border:1px solid #477e70;border-radius:6px;padding:4px;min-height:44px}'+style.textContent});
   await page.addScriptTag({content:setup+model+'\n'+overlay+'\nsyncChristmasManualOverlay();'});
   const dock=page.locator('#fs-christmas-manual-overlay'),body=page.locator('#fs-ct-overlay-body'),nav=page.getByRole('group',{name:'Christmas overlay sections'});
   await page.getByRole('button',{name:'CT tools | 0/8',exact:true}).click();
   assert(await nav.isVisible());assert.deepEqual(await page.evaluate(()=>[metrics.radar,metrics.tools,metrics.contexts[0]]),[1,0,[true,false]]);
   assert.equal(await page.evaluate(()=>radarFresh()),true);
   const navY=(await nav.boundingBox()).y;
   await page.locator('#fs-ct-overlay-content').evaluate(n=>n.scrollTop=100);
   assert.equal((await nav.boundingBox()).y,navY,'Pinned navigation on scroll');
   assert.equal(await page.evaluate(()=>window.scrollY),0,'Native page did not jump');
   const b=await body.boundingBox();assert(b.x>=0&&b.x+b.width<=width&&b.y>=0&&b.y+b.height<=height);
   await nav.getByRole('button',{name:'Game tools'}).click();
   assert.deepEqual(await page.evaluate(()=>[metrics.radar,metrics.tools,radarFresh(),toolsFresh()]),[1,1,false,true]);
   await nav.getByRole('button',{name:'Daily 0/8'}).click();
   const coupon=page.getByRole('button',{name:'Add recorded coupon'});
   assert(await coupon.isVisible());
   await page.evaluate(()=>document.querySelector('[aria-label="Add recorded coupon"]').click());
   assert.equal(await page.evaluate(()=>metrics.share),0,'Synthetic input cannot record rewards');
   await coupon.click();
   assert.equal(await page.evaluate(()=>metrics.share),1);
   assert(await nav.getByRole('button',{name:'Daily 1/8'}).isVisible());
   await nav.getByRole('button',{name:'Loot radar'}).click();
   assert.equal(await coupon.isVisible(),false);
   await page.getByRole('button',{name:'Move right'}).click();
   const right=await dock.boundingBox();assert(Math.abs(right.x+right.width-(width-8))<2);
   await page.getByRole('button',{name:'Expand'}).click();
   assert((await body.boundingBox()).height>=b.height);
   await page.getByRole('button',{name:'Close CT tools'}).click();
   assert.equal(await body.isVisible(),false);
   assert.equal(await page.locator('#fs-ct-overlay-content').count(),0);
   await page.evaluate(()=>{context='hang';});
   await page.getByRole('button',{name:'CT tools | 1/8',exact:true}).click();
   assert.equal(await page.evaluate(()=>metrics.initial),'hang');
   assert(await page.locator('#fs-ct-overlay-content').evaluate(n=>n.scrollTop>0),'Recognised helper mount retains its intended scroll');
   await page.evaluate(()=>{access=false;syncChristmasManualOverlay()});
   assert.equal(await dock.count(),0,'Permission loss removes overlay');
  }finally{await page.close();}
 }
 console.log('PASS Christmas overlay navigation, dock, lifecycle and trusted daily controls at four viewports');
 // Actual radar implementation against a local synthetic native map. This
 // verifies visible/occluded markers, explicit scans, and snapshot invalidation.
 const page=await browser.newPage({viewport:{width:390,height:700}});
 try{
  const kinds=['chests/1.gif','chests/2.gif','chests/3.gif','combinationchest/1.gif','keys/gold.png','keys/silver.png','keys/bronze.png','gift.png'];
  const markers=kinds.map((kind,i)=>'<div class="ct-item" style="position:absolute;left:'+((i%4)*80+12)+'px;top:'+(Math.floor(i/4)*70+10)+'px"><img width="32" height="32" src="/images/'+kind+'"></div>').join('');
  const html='<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><div id="christmastownroot" style="height:1600px"><div class="items-layer" style="position:relative;height:1600px">'+markers+'<div class="ct-item" style="position:absolute;left:12px;top:625px"><img width="32" height="32" src="/images/chests/1.gif"></div></div></div><div id="factionstaxx-root"></div>';
  await page.route('https://www.torn.com/**',r=>r.request().url().endsWith('/christmas_town.php')?r.fulfill({contentType:'text/html',body:html}):r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><rect width="32" height="32" fill="red"/></svg>'}));
  await page.goto('https://www.torn.com/christmas_town.php');
  await page.addStyleTag({content:'*{box-sizing:border-box}body{margin:0}#factionstaxx-root{font:14px sans-serif;color:#fff;--sx-card:#19191f;--sx-action:#284133}#factionstaxx-root button{color:white;background:#273b32;border:1px solid #477e70;border-radius:6px;padding:4px;min-height:44px}.sx-card{padding:4px}'+style.textContent});
  const realSetup=setup.split('\n').filter(line=>!line.startsWith('const renderChristmasVisibleRadar=')).join('\n');
  await page.addScriptTag({content:realSetup+model+'\n'+radar+'\n'+overlay+'\nsyncChristmasManualOverlay();'});
  await page.getByRole('button',{name:'CT tools | 0/8',exact:true}).click();
  await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent==='Scan visible loot').click());
  assert.equal(await page.locator('[data-fs-ct-radar-mark]').count(),0,'Synthetic scan is rejected');
  await page.getByRole('button',{name:'Scan visible loot'}).click();
  assert.equal(await page.locator('[data-fs-ct-radar-mark]').count(),8,'Only unobscured rendered markers');
  const details=page.locator('.fs-ct-radar-breakdown');
  assert.equal(await details.evaluate(d=>d.open),false,'Verbose breakdown collapsed by default');
  assert(await page.locator('.fs-ct-radar-results').evaluate(n=>n.querySelector('section').compareDocumentPosition(n.querySelector('details'))&Node.DOCUMENT_POSITION_FOLLOWING),'Directional matches precede breakdown');
  const scroller=page.locator('#fs-ct-overlay-content');
  await scroller.evaluate(n=>n.scrollTop=100);
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  assert(await scroller.evaluate(n=>n.scrollTop>0),'Results actually scroll');
  assert.equal(await page.locator('[data-fs-ct-radar-mark]').count(),8,'Stable inner-overlay scroll retains snapshot');
  assert.equal(await page.evaluate(()=>window.scrollY),0,'Still no native map movement');
  await details.locator('summary').click();
  assert(await details.evaluate(d=>d.open),'Screen breakdown opens');
  assert.equal(await page.locator('.fs-ct-radar-screen>div').count(),9);
  await page.evaluate(()=>window.scrollTo(0,25));
  await page.waitForFunction(()=>!document.querySelector('[data-fs-ct-radar-mark]'));
  await scroller.evaluate(n=>n.scrollTop=0);
  await page.getByRole('button',{name:'Scan visible loot'}).click();
  assert(await page.locator('[data-fs-ct-radar-mark]').count()>0);
  await page.evaluate(()=>document.querySelector('.ct-item').classList.add('changed'));
  await page.waitForFunction(()=>!document.querySelector('[data-fs-ct-radar-mark]'));
 }finally{await page.close();}
 console.log('PASS actual radar fixture: trusted scans, unobscured markers, compact breakdown, stable overlay scrolling and native-scroll/map-change invalidation');

};
if(require.main===module)(async()=>{
 const browser=await require('playwright').chromium.launch({headless:true});
 try{await module.exports(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
