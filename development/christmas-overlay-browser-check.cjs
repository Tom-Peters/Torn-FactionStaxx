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
const miniSupport=region('// BEGIN CHRISTMAS MANUAL COORDINATE GUIDE','// END CHRISTMAS MANUAL COORDINATE GUIDE')+region('// BEGIN CHRISTMAS COORDINATE CATALOGUE','// END CHRISTMAS COORDINATE CATALOGUE');
const overlay=miniSupport+'\n'+region('// BEGIN SEASONAL SOURCE MANUAL OVERLAY\n','\n// END SEASONAL SOURCE MANUAL OVERLAY');
const wordRuntime=region('// BEGIN CHRISTMAS MANUAL WORD GAMES','// END CHRISTMAS MANUAL WORD GAMES')+region('// BEGIN CHRISTMAS LIVE WORD SUGGESTIONS','// END CHRISTMAS LIVE WORD SUGGESTIONS')+region('// BEGIN CHRISTMAS GAME PREFERENCES','// END CHRISTMAS GAME PREFERENCES')+region('// BEGIN CHRISTMAS GAME CONTEXT','function fsChristmasContextAllowed(');
const radar=region('// BEGIN SEASONAL SOURCE RADAR\n','\n// END SEASONAL SOURCE RADAR');
const liveContext='// Live native UI is evidence for on-page personal tools'+region('// Live native UI is evidence for on-page personal tools','function fsChristmasStatusProgress');
const liveEvidence=region('// BEGIN CHRISTMAS REWARD EVIDENCE LEDGER','function renderChristmasRewardEvidence')+'// Owner-only live activity feed.'+region('// Owner-only live activity feed.','// END SEASONAL SOURCE REWARD EVIDENCE');
const itemCatalog='function fsChristmasMarketCatalog(raw){'+region('function fsChristmasMarketCatalog(raw){','function fsChristmasLootEstimate');
const model=region('// BEGIN CHRISTMAS SESSION ANALYTICS','// END CHRISTMAS SESSION ANALYTICS')+region('// BEGIN CHRISTMAS PERSONAL GOALS','// END CHRISTMAS PERSONAL GOALS');
const style={textContent:''};
new Function('fsUiTypography',fs.readFileSync(path.join(__dirname,'../src/ui/legacy-styles/christmas-command-centre.js'),'utf8'))(style);
const setup=`
const root=document.querySelector('#factionstaxx-root'),panel={hidden:true};let verified={id:123},access=true,mode='event',year=2026,context=null;
const metrics={radar:0,tools:0,clears:0,share:0,opened:[],contexts:[],requests:[]};
let clock=Date.UTC(2026,11,22,12);Date.now=()=>clock;
let identity={id:123},connectionEpoch=1,featureCacheRevision=1,session={token:'fixture',expires:clock+86400000},PDA_KEY='fixture-key';
const validApiKey=()=>true;
const sampleLog={id:'item1',timestamp:clock/1000-5,details:{id:8930,title:'Christmas town item find',category:'Christmas town'},data:{item:206}};
const fsReadTornUrl=async(url,key,fresh,observer,live)=>{if(!live())throw Error('stale');metrics.requests.push(url);
 if(url.endsWith('/user/basic'))return {profile:{id:identity.id}};
 if(url.endsWith('/torn/logcategories'))return {logcategories:[{id:210,title:'Christmas town'}]};
 if(url.includes('/user/log?'))return {log:[sampleLog,{id:'key1',timestamp:clock/1000-8,details:{id:8931,title:'Christmas town key find',category:'Christmas town'}}]};
 if(url.includes('selections=items'))return {items:{206:{name:'Fixture item',market_value:10}}};
 throw Error('unexpected request');
};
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
const fsSeasonalReadJson=(key,fallback)=>JSON.parse(localStorage.getItem(key)||'null')??fallback;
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
   await page.route('https://www.torn.com/christmas_town.php',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><div id="factionstaxx-status-host" style="height:48px"><div class="fs-top-main">Status</div></div><div style="height:1500px"><button id="native">Native</button></div><div id="factionstaxx-root"></div>'}));
   await page.goto('https://www.torn.com/christmas_town.php');
   await page.addStyleTag({content:'*{box-sizing:border-box}body{margin:0}#factionstaxx-root{font:14px sans-serif;color:#fff;--sx-card:#19191f}#factionstaxx-root button{color:white;background:#273b32;border:1px solid #477e70;border-radius:6px;padding:4px;min-height:44px}'+style.textContent});
   await page.addScriptTag({content:setup+model+'\n'+liveContext+'\n'+itemCatalog+'\n'+liveEvidence+'\n'+radar.replace('function renderChristmasVisibleRadar(', 'function unusedRenderChristmasVisibleRadar(')+'\n'+wordRuntime+'\n'+overlay+'\nsyncChristmasManualOverlay();'});
   const dock=page.locator('#fs-christmas-manual-overlay'),body=page.locator('#fs-ct-overlay-body'),nav=page.getByRole('group',{name:'Christmas overlay sections'});
   await page.evaluate(()=>{document.hasFocus=()=>false;syncChristmasManualOverlay()});
   await page.getByRole('button',{name:'Open Christmas Town overlay from header'}).click();
   assert(await nav.isVisible(),'Presentation opens during transient PDA document focus loss');
   assert.equal(await page.evaluate(()=>fsChristmasPersonalToolsActive()),false,'Passive native reads remain focus gated');
   assert((await dock.boundingBox()).y>=48,'Header entry docks below status bar');
   await page.getByRole('button',{name:'Close CT tools'}).click();
   await page.evaluate(()=>{delete document.hasFocus;metrics.radar=0;metrics.tools=0;metrics.contexts=[];});
   await page.getByRole('button',{name:'CT tools | 0/8',exact:true}).click();
   assert(await nav.isVisible());assert.deepEqual(await page.evaluate(()=>[metrics.radar,metrics.tools,metrics.contexts[0]]),[1,0,[true,false]]);
   assert.equal(await page.evaluate(()=>radarFresh()),true);
   const navY=(await nav.boundingBox()).y;
   await page.locator('#fs-ct-overlay-content').evaluate(n=>n.scrollTop=100);
   assert.equal((await nav.boundingBox()).y,navY,'Pinned navigation on scroll');
   assert.equal(await page.evaluate(()=>window.scrollY),0,'Native page did not jump');
   const b=await body.boundingBox();assert(b.x>=0&&b.x+b.width<=width&&b.y>=0&&b.y+b.height<=height);assert(b.height<=Math.min(height*.42,220)+2,'Compact default height limits map obstruction');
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
  const markers=kinds.map((kind,i)=>'<div class="ct-item" style="position:absolute;left:'+((i%4)*80+12)+'px;top:'+(Math.floor(i/4)*70+10)+'px;'+(i===7?'pointer-events:none':'')+'"><img width="32" height="32" src="'+(i===7?'https://profileimages.torn.com/fixture.gif':'/images/'+kind)+'"></div>').join('');
  const html='<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><div id="christmastownroot" style="height:1600px"><div class="items-layer" style="position:relative;width:0;height:0">'+markers+'<div class="ct-item" style="position:absolute;left:12px;top:625px"><img width="32" height="32" src="/images/chests/1.gif"></div><div class="ct-item" style="position:absolute;left:12px;top:180px;pointer-events:none"><img width="32" height="32" src="/images/gift.png"></div><div class="ct-item" style="position:absolute;left:70px;top:180px;pointer-events:none;opacity:0"><img width="32" height="32" src="/images/gift.png"></div><div class="ct-item" style="position:absolute;left:130px;top:180px;pointer-events:none;overflow:hidden;width:0;height:0"><img width="32" height="32" src="/images/gift.png"></div><div class="ct-item" style="position:absolute;left:12px;top:130px;width:30px;height:30px"><img style="max-width:30px;max-height:30px;position:absolute;margin:auto;inset:0" src="/images/items/christmas_town/gifts/animated/6.gif"></div><div class="ct-item" style="position:absolute;left:12px;top:240px"><img id="ct-painted-control-gift" width="32" height="32" src="/images/gift.png"></div><div class="ct-item" style="position:absolute;left:70px;top:240px"><img id="ct-pseudo-control-gift" width="32" height="32" src="/images/gift.png"></div><div class="ct-item" style="position:absolute;left:130px;top:240px"><img id="ct-unknown-cover-gift" width="32" height="32" src="/images/gift.png"></div></div><div style="position:absolute;left:12px;top:180px;width:32px;height:32px;background:black;z-index:1"></div><div style="position:absolute;left:130px;top:240px;width:32px;height:32px;z-index:2"></div><ul class="map-controls" style="position:absolute;left:0;top:0;margin:0;padding:0;width:390px;height:320px;z-index:3;background:transparent"><i style="position:absolute;inset:0;background:transparent"></i><i style="position:absolute;left:12px;top:240px;width:32px;height:32px;background:#000"></i><i class="ct-painted-pseudo" style="position:absolute;left:70px;top:240px;width:32px;height:32px"></i></ul><style>.ct-painted-pseudo::before{content:\'\';position:absolute;inset:0;background:#000}</style><div class="users-layer"><div id="ctUser123" class="ct-user"></div><div id="ctUser456" class="ct-user"></div></div></div><div id="factionstaxx-root"></div>';
  await page.route('https://profileimages.torn.com/fixture.gif',r=>r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><rect width="32" height="32" fill="green"/></svg>'}));
  await page.route('https://www.torn.com/**',r=>r.request().url().endsWith('/christmas_town.php')?r.fulfill({contentType:'text/html',body:html}):r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><rect width="32" height="32" fill="red"/></svg>'}));
  await page.goto('https://www.torn.com/christmas_town.php');
  await page.addStyleTag({content:'*{box-sizing:border-box}body{margin:0}#factionstaxx-root{font:14px sans-serif;color:#fff;--sx-card:#19191f;--sx-action:#284133}#factionstaxx-root button{color:white;background:#273b32;border:1px solid #477e70;border-radius:6px;padding:4px;min-height:44px}.sx-card{padding:4px}'+style.textContent});
  const realSetup=setup.split('\n').filter(line=>!line.startsWith('const renderChristmasVisibleRadar=')).join('\n');
  await page.addScriptTag({content:realSetup+model+'\n'+liveContext+'\n'+itemCatalog+'\n'+liveEvidence+'\n'+radar+'\n'+wordRuntime+'\n'+overlay+'\nsyncChristmasManualOverlay();'});
  await page.evaluate(()=>{mode='preview';syncChristmasManualOverlay()});
  assert(await page.getByRole('button',{name:'CT tools · Live',exact:true}).isVisible(),'Loaded live map works before official calendar confirmation');
  await page.getByRole('button',{name:'Open live loot activity'}).click();
  assert(await page.getByRole('button',{name:'Start loot tracking'}).isVisible());
  await page.evaluate(()=>document.querySelector('[data-ct-live-feed-activate]').click());
  assert.equal(await page.evaluate(()=>metrics.requests.length),0,'Synthetic tracking activation cannot read logs');
  await page.getByRole('button',{name:'Start loot tracking'}).click();
  await page.waitForFunction(()=>document.querySelector('[data-ct-live-feed-list]').textContent.includes('Fixture item'));
  assert.match(await page.locator('[data-ct-live-feed-heading]').textContent(),/1 item finds.*1 key finds/);
  await page.evaluate(async()=>{clock+=61000;await fsCtLiveFeedRefresh(fsCtLiveFeedState())});
  assert.match(await page.locator('[data-ct-live-feed-heading]').textContent(),/1 item finds.*1 key finds/);
  assert.equal(await page.evaluate(()=>metrics.requests.filter(u=>u.includes('/user/log?')).length),2,'Repeated API logs deduplicate');
  await page.getByRole('button',{name:'Pause tracking'}).click();
  await page.evaluate(async()=>{clock+=61000;await fsCtLiveFeedRefresh(fsCtLiveFeedState())});
  assert.equal(await page.evaluate(()=>metrics.requests.filter(u=>u.includes('/user/log?')).length),2,'Pausing stops polling');
  await page.getByRole('button',{name:'Close CT tools'}).click();
  await page.getByRole('button',{name:'CT tools · Live',exact:true}).click();
  await page.evaluate(()=>{document.hasFocus=()=>false;});
  await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent==='Scan visible loot').click());
  assert.equal(await page.locator('[data-fs-ct-radar-mark]').count(),0,'Synthetic scan is rejected');
  const nativeGift=page.locator('img[src="/images/items/christmas_town/gifts/animated/6.gif"]');
  assert.deepEqual(await nativeGift.evaluate(img=>{const r=img.getBoundingClientRect();return document.elementsFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2).slice(0,4).map(el=>el.tagName)}),['I','UL','IMG','DIV'],'Reproduce the owner-observed live movement hit stack');
  await page.getByRole('button',{name:'Quick scan visible loot'}).click();
  assert.equal(await page.locator('[data-fs-ct-radar-mark]').count(),9,'Trusted PDA quick scan handles zero-size item layer and unfocused WebView; only unobscured rendered markers');
  assert.equal(await nativeGift.getAttribute('data-fs-ct-radar-mark'),'gifts','Transparent native map controls do not obscure the live gift sprite');
  for(const id of ['ct-painted-control-gift','ct-pseudo-control-gift','ct-unknown-cover-gift'])assert.equal(await page.locator('#'+id).getAttribute('data-fs-ct-radar-mark'),null,'An actually painted control or unknown cover still blocks radar');
  assert.equal(await page.locator('.map-controls i').first().evaluate(el=>getComputedStyle(el).pointerEvents),'auto','Native movement hit controls remain unchanged');
  assert.equal(await page.locator('img[src="https://profileimages.torn.com/fixture.gif"][data-fs-ct-radar-mark="gifts"]').count(),1,'Loaded native decorative gift is recognised generically, even from a different image host');
  assert.equal(await page.locator('[data-fs-ct-hit-probe]').count(),0,'Hit-test probe fully removed');
  assert.equal(await page.locator('img[src="https://profileimages.torn.com/fixture.gif"]').evaluate(n=>getComputedStyle(n).pointerEvents),'none','Native pointer behaviour unchanged');
  await page.evaluate(()=>{delete document.hasFocus;document.querySelector('#ctUser456').style.transform='translate(3px,4px)';});
  assert.equal(await page.locator('[data-fs-ct-radar-mark]').count(),9,'Known other player movement does not invalidate the loot snapshot');
  const details=page.locator('.fs-ct-radar-breakdown');
  assert.equal(await details.evaluate(d=>d.open),false,'Verbose breakdown collapsed by default');
  assert(await page.locator('.fs-ct-radar-results').evaluate(n=>n.querySelector('section').compareDocumentPosition(n.querySelector('details'))&Node.DOCUMENT_POSITION_FOLLOWING),'Directional matches precede breakdown');
  const scroller=page.locator('#fs-ct-overlay-content');
  await scroller.evaluate(n=>n.scrollTop=100);
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  assert(await scroller.evaluate(n=>n.scrollTop>0),'Results actually scroll');
  assert.equal(await page.locator('[data-fs-ct-radar-mark]').count(),9,'Stable inner-overlay scroll retains snapshot');
  assert.equal(await page.evaluate(()=>window.scrollY),0,'Still no native map movement');
  await details.locator('summary').click();
  assert(await details.evaluate(d=>d.open),'Screen breakdown opens');
  assert.equal(await page.locator('.fs-ct-radar-screen>div').count(),9);
  await page.evaluate(()=>window.scrollTo(0,25));
  await page.waitForFunction(()=>!document.querySelector('[data-fs-ct-radar-mark]'));
  await scroller.evaluate(n=>n.scrollTop=0);
  await page.getByRole('button',{name:'Scan visible loot',exact:true}).click();
  assert(await page.locator('[data-fs-ct-radar-mark]').count()>0);
  await page.evaluate(()=>document.querySelector('#ctUser123').style.transform='translate(5px,6px)');
  await page.waitForFunction(()=>!document.querySelector('[data-fs-ct-radar-mark]'));
  assert.match(await page.locator('.fs-ct-radar-results').textContent(),/Last scan \(expired\):/);
  await page.getByRole('button',{name:'Scan visible loot',exact:true}).click();
  assert(await page.locator('[data-fs-ct-radar-mark]').count()>0);
  await page.evaluate(()=>document.querySelector('.ct-item').classList.add('changed'));
  await page.waitForFunction(()=>!document.querySelector('[data-fs-ct-radar-mark]'));
  const auto=page.getByRole('button',{name:'Automatic visible loot radar'});
  await page.evaluate(()=>document.querySelector('[data-ct-auto-toggle]').click());
  assert.equal(await auto.getAttribute('aria-pressed'),'false','Synthetic activation cannot enable automatic observation');
  const beforeRequests=await page.evaluate(()=>metrics.requests.length);
  await page.evaluate(()=>{
   const own=document.querySelector('#ctUser123');own.style.cssText='position:absolute;left:155px;top:155px;width:20px;height:20px';own.innerHTML='<svg width="20" height="20"><rect width="20" height="20" fill="blue"/></svg>';
   const off=document.createElement('div');off.style.cssText='width:1px;height:1px;position:absolute;overflow:hidden';off.innerHTML='<div class="ct-item" style="position:absolute;left:70px;top:150px"><img id="clipped-auto-gift" width="32" height="32" src="/images/gift.png"></div>';document.querySelector('.items-layer').append(off);
  });
  await auto.click();
  await page.waitForFunction(()=>document.querySelector('[data-fs-ct-auto-mark="gifts"]'));
  assert.equal(await nativeGift.getAttribute('data-fs-ct-auto-mark'),'gifts');
  assert.equal(await page.locator('#clipped-auto-gift').getAttribute('data-fs-ct-auto-mark'),null,'Off-map clipped loot is never highlighted');
  assert.match(await page.locator('[data-ct-auto-quick]').textContent(),/[\u2190-\u2199]/,'Direction is available when the authenticated marker is visible');
  const pointer=page.locator('[data-ct-auto-map-pointer]');
  await page.waitForFunction(()=>document.querySelector('[data-ct-auto-map-pointer]'));
  assert.equal(await pointer.getAttribute('data-ct-pointer-mode'),'near','Visible target uses near-avatar pointer');
  assert.equal(await pointer.evaluate(n=>getComputedStyle(n).pointerEvents),'none','Map pointer cannot intercept native taps');
  assert.equal(await pointer.evaluate(n=>{const r=n.getBoundingClientRect();return document.elementsFromPoint(r.x+r.width/2,r.y+r.height/2).includes(n)}),false,'Pointer excluded from hit stack');

  for(const id of ['ct-painted-control-gift','ct-pseudo-control-gift','ct-unknown-cover-gift'])assert.equal(await page.locator('#'+id).getAttribute('data-fs-ct-auto-mark'),null);
  await page.getByRole('button',{name:'Close CT tools'}).click();
  await page.evaluate(()=>{
   document.hasFocus=()=>true;
   const map=document.querySelector('.items-layer');
   function gift(id,x,y,extra=''){
    const el=document.createElement('div');el.className='ct-item';el.style.cssText='position:absolute;width:30px;height:30px;left:'+x+'px;top:'+y+'px;'+extra;
    const img=document.createElement('img');img.id=id;img.src='/images/items/christmas_town/gifts/animated/6.gif';img.style.cssText='position:absolute;margin:auto;inset:0;max-width:30px;max-height:30px';el.append(img);map.append(el);
   }
   // Native tile 30px; these are just outside the fixture viewport, hidden
   // by painted scenery, explicitly hidden by CSS, and too far away.
   gift('native-nearby',-50,145);
   gift('native-covered',130,240);
   gift('native-hidden',70,150,'opacity:0');
   gift('native-far',-850,145);
  });
  await page.waitForFunction(()=>document.querySelector('#native-nearby')?.hasAttribute('data-fs-ct-auto-mark'));
  await page.waitForFunction(()=>document.querySelector('#native-covered')?.hasAttribute('data-fs-ct-auto-mark'));
  assert.equal(await page.locator('#native-hidden').getAttribute('data-fs-ct-auto-mark'),null,'Intentionally CSS-hidden native item is excluded');
  assert.equal(await page.locator('#native-far').getAttribute('data-fs-ct-auto-mark'),null,'No far-off native data discovery');
  await page.evaluate(()=>{
   const {rows,origin}=fsCtRadarCollectVisible(fsChristmasNativeMapContext(),verified.id,true);
   if(!origin||!rows.find(r=>r.node.id==='native-nearby'&&r.nearby)||!rows.find(r=>r.node.id==='native-covered'&&r.nearby))throw Error('Expected explicit loaded-nearby classification');
   const target=fsCtRadarNearest(rows.filter(r=>r.node.id==='native-nearby'),origin);
   const rect=document.querySelector('ul.map-controls').getBoundingClientRect(),pos=fsCtRadarPointerPosition(rect,origin,target,innerWidth,innerHeight);
   if(!pos?.offscreen||Math.abs(pos.x-(Math.max(0,rect.left)+16))>.01||target.arrow!=='\u2190')throw Error('Nearby loaded target should give an inward-clamped left edge pointer');
   const strict=fsCtRadarCollectVisible(fsChristmasNativeMapContext(),verified.id);
   if(strict.rows.some(r=>r.node.id==='native-nearby'||r.node.id==='native-covered'))throw Error('Manual scan remains visible-only');
   for(const id of ['native-nearby','native-covered','native-hidden','native-far'])document.getElementById(id).parentElement.remove();
  });
  await page.evaluate(()=>{document.hasFocus=()=>true;clock+=11000;syncChristmasManualOverlay();document.querySelector('#ctUser123').style.transform='translate(4px,5px)';});
  await page.waitForTimeout(10200);
  await page.waitForFunction(()=>document.querySelector('img[src="/images/items/christmas_town/gifts/animated/6.gif"][data-fs-ct-auto-mark]'));
  assert.equal(await nativeGift.getAttribute('data-fs-ct-auto-mark'),'gifts','No snapshot expiry when panel is closed or map changes');
  await page.evaluate(()=>{const native=document.querySelector('img[src="/images/items/christmas_town/gifts/animated/6.gif"]').parentElement;native.remove();const item=document.createElement('div');item.className='ct-item';item.style.cssText='position:absolute;left:200px;top:140px';item.innerHTML='<img id="new-auto-gift" width="32" height="32" src="/images/gift.png">';document.querySelector('.items-layer').append(item);});
  await page.waitForFunction(()=>document.querySelector('#new-auto-gift')?.hasAttribute('data-fs-ct-auto-mark'),null,{timeout:5000}).catch(async error=>{console.error(await page.evaluate(()=>{const image=document.querySelector('#new-auto-gift'),r=image.getBoundingClientRect();return {focus:document.hasFocus(),imageComplete:image.complete,rect:r.toJSON(),stack:document.elementsFromPoint(r.x+r.width/2,r.y+r.height/2).slice(0,6).map(n=>[n.tagName,n.id,n.className]),status:document.querySelector('[data-ct-auto-quick]')?.textContent};}));throw error;});
  assert.equal(await nativeGift.count(),0,'Picked-up marker is removed');
  await page.evaluate(()=>{
   const layer=document.querySelector('.items-layer');
   for(const item of layer.querySelectorAll('.ct-item'))item.style.display='none';
   const next=document.createElement('div');next.className='ct-item';next.style.cssText='position:absolute;width:30px;height:30px;left:-50px;top:145px';
   next.innerHTML='<img id="pointer-edge-target" style="position:absolute;margin:auto;inset:0;max-width:30px;max-height:30px" src="/images/items/christmas_town/gifts/animated/6.gif">';layer.append(next);
  });
  await page.waitForFunction(()=>document.querySelector('[data-ct-auto-map-pointer]')?.dataset.ctPointerMode==='edge');
  assert.equal(await pointer.evaluate(n=>{const r=n.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight}),true,'Edge pointer stays inside the screen');
  assert.match(await page.locator('[data-ct-auto-quick]').textContent(),/Auto 1 \u2190/);
  await page.evaluate(()=>document.querySelector('#pointer-edge-target').parentElement.remove());
  await page.waitForFunction(()=>!document.querySelector('[data-ct-auto-map-pointer]'));
  await page.evaluate(()=>{document.querySelector('#new-auto-gift').parentElement.style.display='';});
  await page.waitForFunction(()=>document.querySelector('#new-auto-gift')?.hasAttribute('data-fs-ct-auto-mark'));
  await page.evaluate(()=>{document.hasFocus=()=>false;fsChristmasSuspendOverlay();});
  assert.equal(await page.locator('[data-fs-ct-auto-mark]').count(),0,'Blur clears marks');
  assert.equal(await pointer.count(),0,'Blur clears map pointer');
  await page.evaluate(()=>syncChristmasManualOverlay());
  assert.equal(await page.locator('[data-fs-ct-auto-mark]').count(),0,'Unfocused timer cannot scan');
  await page.mouse.click(200,140);
  await page.waitForFunction(()=>document.querySelector('#new-auto-gift')?.hasAttribute('data-fs-ct-auto-mark'),null,{timeout:5000}).catch(async error=>{console.error(await page.evaluate(()=>{const image=document.querySelector('#new-auto-gift'),r=image.getBoundingClientRect();return {focus:document.hasFocus(),imageComplete:image.complete,rect:r.toJSON(),stack:document.elementsFromPoint(r.x+r.width/2,r.y+r.height/2).slice(0,6).map(n=>[n.tagName,n.id,n.className]),status:document.querySelector('[data-ct-auto-quick]')?.textContent};}));throw error;});
  assert.equal(await page.evaluate(()=>metrics.requests.length),beforeRequests,'Auto radar performs zero API calls');
  await page.evaluate(()=>{access=false;syncChristmasManualOverlay()});
  assert.equal(await page.locator('[data-fs-ct-auto-mark]').count(),0,'Permission loss clears auto marks');
  assert.equal(await pointer.count(),0,'Permission loss clears map pointer');
 }finally{await page.close();}
 // Synthetic Word Fixer fixture: rendered letters only, dynamic round changes.
 const wordPage=await browser.newPage({viewport:{width:390,height:700}});
 try{
  await wordPage.route('https://www.torn.com/christmas_town.php',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><div id="christmastownroot"><div class="game-fixture"><h2>Word Fixer</h2><div id="letters" style="display:flex;gap:10px"><span>N</span><span>O</span><span>W</span><span>S</span></div></div></div><div id="factionstaxx-root"></div>'}));
  await wordPage.goto('https://www.torn.com/christmas_town.php');
  await wordPage.addScriptTag({content:setup+wordRuntime+'\n'+region('function fsChristmasRadarPoint(', 'function fsCtRadarTransparentColor(').replace(/^/, 'function fsChristmasRadarPoint(')+'\nconst host=make("aside",null,root);host.dataset.ctOverlayScope="123:2026";const fsChristmasOverlayCurrent=()=>access&&!document.hidden&&document.hasFocus();const fsChristmasOverlayChromeAllowed=()=>access&&!document.hidden;localStorage.setItem("factionstaxx-christmas-game-prefs-v1:123:2026",JSON.stringify({word:true}));document.hasFocus=()=>true;const words=fsCtMountWordSuggestions(host,"123:2026");words.tick();'});
  const suggestions=wordPage.locator('[data-ct-word-suggestions]');
  assert.match(await suggestions.innerText(),/SNOW.*OWNS.*SOWN/);
  await wordPage.evaluate(()=>{document.querySelector('#letters').innerHTML='<span>G</span><span>I</span><span>F</span><span>T</span>';});
  await wordPage.waitForFunction(()=>document.querySelector('[data-ct-word-suggestions]')?.innerText.includes('GIFT'));
  assert.doesNotMatch(await suggestions.innerText(),/SNOW/);
  await wordPage.evaluate(()=>{document.querySelector('#letters span').style.visibility='hidden';});
  await wordPage.waitForFunction(()=>!document.querySelector('[data-ct-word-suggestions]'));
  await wordPage.evaluate(()=>{document.querySelector('#letters span').style.visibility='visible';});
  await wordPage.waitForFunction(()=>document.querySelector('[data-ct-word-suggestions]'));
  await wordPage.evaluate(()=>{document.hasFocus=()=>false;words.suspend();words.tick();});
  assert.equal(await suggestions.count(),0);
  await wordPage.evaluate(()=>{document.hasFocus=()=>true;words.tick();});
  assert.equal(await suggestions.count(),1);
  await wordPage.evaluate(()=>{
   document.querySelector('#christmastownroot').innerHTML='<section id="native-modal" style="width:300px;height:480px;margin:40px auto;background:#ddd;position:relative;padding:8px;box-sizing:border-box"><div style="display:flex;justify-content:space-between"><span>Word Fixer</span><span>Level: 1/8</span></div><div id="tiles" style="display:flex;margin-top:40px;height:90px"><div style="flex:1;display:grid;place-items:center">R</div><div style="flex:1;display:grid;place-items:center">I</div><div style="flex:1;display:grid;place-items:center">F</div></div><p id="guide" style="position:absolute;bottom:8px;font-size:12px">Drag and drop letters to arrange them into a word.</p></section>';
   words.tick();
  });
  assert.match(await suggestions.innerText(),/FIR/);
  const tileBox=await wordPage.locator('#tiles').boundingBox(),suggestionBox=await suggestions.boundingBox(),guideBox=await wordPage.locator('#guide').boundingBox();
  assert(suggestionBox.y>=tileBox.y+tileBox.height&&suggestionBox.y+suggestionBox.height<guideBox.y,'Suggestion placed between letters and native instruction');
  await wordPage.evaluate(()=>{document.querySelector('#tiles').innerHTML='RAUWNP'.split('').map(c=>'<div style="flex:1;display:grid;place-items:center">'+c+'</div>').join('');});
  await wordPage.waitForFunction(()=>document.querySelector('[data-ct-word-suggestions]')?.innerText.includes('UNWRAP'));
  await wordPage.evaluate(()=>{const modal=document.querySelector('#native-modal');modal.setAttribute('role','dialog');document.body.append(modal);words.tick();});
  assert.match(await suggestions.innerText(),/UNWRAP/);
  await wordPage.evaluate(()=>{document.hasFocus=()=>false;words.suspend();words.tick();});
  assert.equal(await suggestions.count(),0);
  await wordPage.locator('#tiles div').first().click();
  await wordPage.waitForFunction(()=>document.querySelector('[data-ct-word-suggestions]')?.innerText.includes('UNWRAP'));
  // Actual owner Firefox hit-stack: game mounted under #ct-wrap status-area
  // rather than the map root or a standard dialog. No native title in board.
  await wordPage.evaluate(()=>{
   document.hasFocus=()=>true; document.querySelector('#native-modal').remove();
   const native=document.createElement('div');native.id='ct-wrap';native.innerHTML='<div class="status-area-container"><div class="ctMiniGameWrapper___pSIiL"><div class="contentWrapper___VEN_6"><div class="gameBoardWrapper___umGpi"><div class="game-board___shdGH level-1___WJVF8" style="position:relative;width:300px;height:460px;background:#ddd;margin:0 auto"><ul class="lists-background___nRSOK" style="display:flex;position:absolute;top:30px;height:100px;width:100%;padding:0;list-style:none;margin:0"><li></li><li></li><li></li></ul><ul class="lists-draggable___dUlcD" style="display:flex;position:absolute;top:30px;height:100px;width:100%;padding:0;list-style:none;margin:0"><li role="button" style="flex:1;display:grid;place-items:center">V</li><li role="button" style="flex:1;display:grid;place-items:center">I</li><li role="button" style="flex:1;display:grid;place-items:center">Y</li></ul><div class="message___OEUgp" style="position:absolute;bottom:10px">Drag and drop letters to arrange them into a word.</div></div></div></div></div></div>';
   document.body.append(native);words.tick();
  });
  assert.match(await suggestions.innerText(),/IVY/,'Verified native board, no title or map-root ancestry required');
  const nativeTileBox=await wordPage.locator('ul[class^="lists-draggable___"]').boundingBox(),nativeSuggestionBox=await suggestions.boundingBox();
  assert(nativeSuggestionBox.y>=nativeTileBox.y+nativeTileBox.height);
  await wordPage.evaluate(()=>{const tiles=document.querySelectorAll('ul[class^="lists-draggable___"] li');['C','I','E'].forEach((c,i)=>tiles[i].innerText=c);});
  await wordPage.waitForFunction(()=>document.querySelector('[data-ct-word-suggestions]')?.innerText.includes('ICE'));
  await wordPage.evaluate(()=>{document.querySelector('div[class^="message___"]').innerText='Time expired';});
  await wordPage.waitForFunction(()=>!document.querySelector('[data-ct-word-suggestions]'));
  await wordPage.evaluate(()=>{document.querySelector('div[class^="message___"]').innerText='Drag and drop letters to arrange them into a word.';});
  await wordPage.waitForFunction(()=>document.querySelector('[data-ct-word-suggestions]')?.innerText.includes('ICE'));
  await wordPage.evaluate(()=>{document.querySelector('ul[class^="lists-draggable___"] li').style.visibility='hidden';});
  await wordPage.waitForFunction(()=>!document.querySelector('[data-ct-word-suggestions]'));
  await wordPage.evaluate(()=>{document.querySelector('ul[class^="lists-draggable___"] li').style.visibility='visible';});
  await wordPage.waitForFunction(()=>document.querySelector('[data-ct-word-suggestions]')?.innerText.includes('ICE'));
  // Owner's live seven-letter round: the native reader succeeded but the old
  // dictionary lacked PACKAGE. Exercise real list growth and repeated A.
  await wordPage.evaluate(()=>{
   const drag=document.querySelector('ul[class^="lists-draggable___"]'),bg=document.querySelector('ul[class^="lists-background___"]');
   drag.replaceChildren(...Array.from('GEPAACK',c=>{const li=document.createElement('li');li.role='button';li.style.cssText='flex:1;display:grid;place-items:center';li.innerText=c;return li;}));
   bg.replaceChildren(...Array.from({length:7},()=>document.createElement('li')));
  });
  await wordPage.waitForFunction(()=>document.querySelector('[data-ct-word-suggestions]')?.innerText.includes('PACKAGE'));
  assert.doesNotMatch(await suggestions.innerText(),/No match/);
  // Level 8 owner screenshot: nine letters, one actual draggable blank.
  await wordPage.evaluate(()=>{
   const drag=document.querySelector('ul[class^="lists-draggable___"]'),bg=document.querySelector('ul[class^="lists-background___"]');
   const setTiles=(text)=>{drag.replaceChildren(...Array.from(text,c=>{const li=document.createElement('li');li.role='button';li.style.cssText='flex:1;display:grid;place-items:center';li.innerText=c==='_'?'':c;return li;}));bg.replaceChildren(...Array.from(text,()=>document.createElement('li')));};
   window.setWordTiles=setTiles;setTiles('SKOFCRTA_J');
  });
  await wordPage.waitForFunction(()=>document.querySelector('[data-ct-word-suggestions]')?.innerText.includes('JACK FROST'));
  assert.match(await suggestions.innerText(),/1 space/);
  await wordPage.evaluate(()=>{const blank=document.querySelector('ul[class^="lists-draggable___"] li:nth-child(9)');blank.style.visibility='hidden';});
  await wordPage.waitForFunction(()=>!document.querySelector('[data-ct-word-suggestions]'));
  await wordPage.evaluate(()=>{document.querySelector('ul[class^="lists-draggable___"] li:nth-child(9)').style.visibility='visible';});
  await wordPage.waitForFunction(()=>document.querySelector('[data-ct-word-suggestions]')?.innerText.includes('JACK FROST'));
  await wordPage.evaluate(()=>window.setWordTiles('ETL__I_TNSOW'));
  await wordPage.waitForFunction(()=>document.querySelector('[data-ct-word-suggestions]'));
  assert.match(await suggestions.innerText(),/3 spaces/);
  await wordPage.evaluate(()=>window.setWordTiles('ETL__ITSNOW'));
  await wordPage.waitForFunction(()=>document.querySelector('[data-ct-word-suggestions]')?.innerText.includes('LET IT SNOW'));
  assert.match(await suggestions.innerText(),/2 spaces/);
  await wordPage.evaluate(()=>window.setWordTiles('ICNE'));
  await wordPage.waitForFunction(()=>document.querySelector('[data-ct-word-suggestions]')?.innerText.includes('NICE'));
  await wordPage.evaluate(()=>window.setWordTiles('IISPTR'));
  await wordPage.waitForFunction(()=>document.querySelector('[data-ct-word-suggestions]')?.innerText.includes('SPIRIT'));
  // Synthetic labelled Hangman, not a claim about the physical PDA DOM.
  await wordPage.evaluate(()=>{
   const native=document.querySelector('#ct-wrap');
   native.innerHTML='<h2>Hangman</h2><div class="status-area-container"><div class="ctMiniGameWrapper___fixture" style="position:relative;width:300px;height:460px;background:#ddd;margin:0 auto"><p id="hang-mask" style="margin:30px 0 0">Pattern: S?IRI?</p><p id="hang-misses" style="position:absolute;bottom:70px">Incorrect letters: A, E, O</p><div style="position:absolute;bottom:10px"><button>P</button><button>T</button></div></div></div>';
   localStorage.setItem('factionstaxx-christmas-game-prefs-v1:123:2026',JSON.stringify({word:true,hang:true}));words.tick();
  });
  const hang=wordPage.locator('[data-ct-hang-suggestions]');
  await wordPage.waitForFunction(()=>document.querySelector('[data-ct-hang-suggestions]')?.innerText.includes('SPIRIT'));
  assert.equal(await suggestions.count(),0);
  assert.match(await hang.innerText(),/Guess:/);
  await wordPage.evaluate(()=>{document.querySelector('#hang-mask').innerText='Pattern: S?IRIT';});
  await wordPage.waitForFunction(()=>document.querySelector('[data-ct-hang-suggestions]')?.innerText.includes('P 100%'));
  await wordPage.evaluate(()=>{document.querySelector('#hang-misses').innerText='Incorrect letters: P';});
  await wordPage.waitForFunction(()=>!document.querySelector('[data-ct-hang-suggestions]')?.innerText.includes('SPIRIT'));
  await wordPage.evaluate(()=>{document.querySelector('#hang-misses').innerText='Incorrect letters: A';});
  await wordPage.waitForFunction(()=>document.querySelector('[data-ct-hang-suggestions]')?.innerText.includes('SPIRIT'));
  await wordPage.evaluate(()=>{document.querySelector('#hang-misses').remove();});
  await wordPage.waitForFunction(()=>document.querySelector('[data-ct-hang-suggestions]')?.innerText.includes('Wrong guesses not recognised'));
  await wordPage.evaluate(()=>{document.querySelector('#hang-mask').style.visibility='hidden';});
  await wordPage.waitForFunction(()=>!document.querySelector('[data-ct-hang-suggestions]'));
  await wordPage.evaluate(()=>{document.querySelector('#hang-mask').style.visibility='visible';words.tick();});
  await wordPage.waitForFunction(()=>document.querySelector('[data-ct-hang-suggestions]'));
  // Owner's pre-update Firefox inspector: eight leaf cells, 26 keys with
  // cross children even when unguessed, and explicit correct/wrong classes.
  await wordPage.evaluate(()=>{
   host.style.cssText="position:fixed;bottom:8px;width:360px;pointer-events:none";
   const native=document.querySelector('#ct-wrap');
   native.innerHTML='<div class="status-area-container"><div class="ctMiniGameWrapper___fixture"><div class="wrap___cXHjQ"><div class="board___NfPD4" tabindex="0" style="position:relative;width:300px;height:460px;background:#162342;margin:0 auto"><div class="hangman-wrap___k9G23"></div><ul class="word___fixture" style="position:absolute;bottom:150px;left:20px;right:20px;height:30px;display:flex;list-style:none;padding:0;margin:0"></ul><ul class="alphabet___ebDfZ" style="position:absolute;bottom:10px;left:10px;right:10px;height:120px;display:grid;grid-template-columns:repeat(12,1fr);list-style:none;padding:0;margin:0"></ul></div></div></div></div>';
   const row=native.querySelector('[class^="word___"]'),alphabet=native.querySelector('[class^="alphabet___"]');
   for(let i=0;i<8;i++){const li=document.createElement('li');li.className='cell___nfYyY';li.style.cssText='flex:1;border:1px solid white';row.append(li);}
   for(const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'){const li=document.createElement('li');li.innerText=c;const cross=document.createElement('div');cross.className='cross-letter___wUhjI';li.append(cross);alphabet.append(li);}
   words.tick();
  });
  await wordPage.waitForFunction(()=>document.querySelector('[data-ct-hang-suggestions]')?.innerText.includes('????????'));
  assert.equal(await wordPage.evaluate(()=>fsCtReadHangBoard(null).misses),'');
  const nativeHangBox=await hang.boundingBox(),nativeMaskBox=await wordPage.locator('ul[class^="word___"]').boundingBox();
  assert(nativeHangBox.y+nativeHangBox.height<=nativeMaskBox.y,'Native card is above word cells, not covering the keyboard: '+JSON.stringify({nativeHangBox,nativeMaskBox}));
  await wordPage.evaluate(()=>{const keys=document.querySelector('ul[class^="alphabet___"]').children;keys[0].className='wrong-letter___NsiN0';});
  await wordPage.waitForFunction(()=>document.querySelector('[data-ct-hang-suggestions]')?.innerText.includes('Excluded: A'));
  await wordPage.evaluate(()=>{const keys=document.querySelector('ul[class^="alphabet___"]').children;keys[4].className='wrong-letter___NsiN0';keys[20].className='wrong-letter___NsiN0';keys[8].className='correct-letter___Gi4y7';keys[8].style.visibility='hidden';document.querySelector('ul[class^="word___"]').children[5].innerText='I';});
  await wordPage.waitForFunction(()=>document.querySelector('[data-ct-hang-suggestions]')?.innerText.includes('?????I??')&&document.querySelector('[data-ct-hang-suggestions]')?.innerText.includes('Excluded: A E U'));
  assert.deepEqual(await wordPage.evaluate(()=>{const r=fsCtReadHangBoard(null);return [r.pattern,r.misses,r.missesKnown];}),['?????I??','AEU',true]);
  await wordPage.evaluate(()=>{document.querySelector('ul[class^="word___"]').children[0].style.visibility='hidden';});
  await wordPage.waitForFunction(()=>!document.querySelector('[data-ct-hang-suggestions]'));
  await wordPage.evaluate(()=>{document.querySelector('ul[class^="word___"]').children[0].style.visibility='visible';words.tick();});
  await wordPage.waitForFunction(()=>document.querySelector('[data-ct-hang-suggestions]'));
  await wordPage.evaluate(()=>{document.querySelector('ul[class^="alphabet___"]').children[8].className='wrong-letter___NsiN0';});
  await wordPage.waitForFunction(()=>!document.querySelector('[data-ct-hang-suggestions]'));
  await wordPage.evaluate(()=>{document.querySelector('ul[class^="alphabet___"]').children[8].className='correct-letter___Gi4y7';words.tick();});
  await wordPage.waitForFunction(()=>document.querySelector('[data-ct-hang-suggestions]'));
  // Owner's live PDA follow-up: four letters, I/E revealed, A/N/O/R
  // crossed. Focused Christmas terms must dominate unrelated dictionary words.
  await wordPage.evaluate(()=>{
   const row=document.querySelector('ul[class^="word___"]'),keys=document.querySelector('ul[class^="alphabet___"]').children;
   while(row.children.length>4)row.lastElementChild.remove();
   ['', 'I', '', 'E'].forEach((ch,i)=>row.children[i].innerText=ch);
   for(let i=0;i<keys.length;i++){
    const ch=String.fromCharCode(65+i);
    keys[i].className='ANOR'.includes(ch)?'wrong-letter___NsiN0':'IE'.includes(ch)?'correct-letter___Gi4y7':'';
    keys[i].style.visibility='IE'.includes(ch)?'hidden':'visible';
   }
   words.tick();
  });
  await wordPage.waitForFunction(()=>document.querySelector('[data-ct-hang-suggestions]')?.innerText.includes('?I?E'));
  assert.match(await hang.innerText(),/Christmas candidates/);
  assert.match(await hang.innerText(),/GIVE/);
  assert.match(await hang.innerText(),/WISE/);
  assert.doesNotMatch(await hang.innerText(),/BIKE|BICE/);
  assert.match(await hang.innerText(),/Excluded: A N O R/);
  await wordPage.evaluate(()=>{localStorage.setItem('factionstaxx-christmas-game-prefs-v1:123:2026',JSON.stringify({word:true}));words.tick();});
  assert.equal(await hang.count(),0);
  await wordPage.evaluate(()=>{localStorage.setItem('factionstaxx-christmas-game-prefs-v1:123:2026',JSON.stringify({word:true,hang:true}));words.tick();access=false;words.tick();});
  assert.equal(await hang.count(),0);
  assert.equal(await suggestions.count(),0);
  assert.equal(await wordPage.evaluate(()=>metrics.requests.length),0);
 }finally{await wordPage.close();}
 console.log('PASS live Word Fixer and labelled/native Hangman visible round changes, hidden clues, blur and permission lifecycle');
 // Minimap is an independent display-only companion. The data attributes
 // below are a candidate native identity contract, not proof of live markup.
 const miniPage=await browser.newPage({viewport:{width:390,height:700}});
 try{
  await miniPage.route('https://www.torn.com/**',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><div id="christmastownroot"><div data-map-id="5be8379b241ebe455993a48e" data-map-name="Christmas Town" style="height:30px">124,-134</div><div class="items-layer"></div><ul class="map-controls" style="width:300px;height:300px"></ul></div><div id="factionstaxx-root"></div>'}));
  let referenceRequests=0;
  await miniPage.route('https://i.imgur.com/**',r=>{referenceRequests++;return r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240"><rect width="320" height="240" fill="#567"/></svg>'});});
  await miniPage.goto('https://www.torn.com/christmas_town.php');
  await miniPage.addScriptTag({content:setup+model+'\n'+liveContext+'\n'+itemCatalog+'\n'+liveEvidence+'\n'+radar.replace('function renderChristmasVisibleRadar(', 'function unusedRenderChristmasVisibleRadar(')+'\n'+wordRuntime+'\n'+overlay+'\nsyncChristmasManualOverlay();'});
  await miniPage.evaluate(()=>{document.hasFocus=()=>true;syncChristmasManualOverlay();});
  const mini=miniPage.locator('#fs-ct-minimap');
  const openSettings=async()=>{await miniPage.locator('#fs-christmas-manual-overlay [aria-controls="fs-ct-overlay-body"]').click();await miniPage.getByRole('button',{name:'Map settings',exact:true}).click();};
  await mini.waitFor({state:'visible',timeout:5000});
  assert.match(await mini.textContent(),/X 124.*Y -134/);
  assert.equal(referenceRequests,0,'No third-party image request before explicit tap');
  await mini.getByRole('button',{name:'Expand or shrink Christmas map'}).click();
  assert.equal(referenceRequests,0,'Opening minimap never requests an external image');
  assert.equal(await mini.locator('img').isVisible(),false);
  assert(await mini.getByLabel('Import map image').isVisible());
  await mini.getByRole('button',{name:'Try original map host'}).click();
  await mini.locator('img').waitFor({state:'visible'});
  assert.equal(referenceRequests,1,'Only the selected external reference requested');
  assert(await mini.getByRole('button',{name:'Match live position (3 points)'}).isDisabled(),'Image response is only a preview');
  await mini.getByRole('button',{name:'Not a map / image blocked'}).click();
  assert.equal(await mini.locator('img').isVisible(),false);
  assert(await mini.getByRole('button',{name:'Match live position (3 points)'}).isDisabled());
  assert.match(await mini.textContent(),/Image rejected/);
  await mini.getByRole('button',{name:'Try original map host'}).click();
  await mini.locator('img').waitFor({state:'visible'});
  await mini.getByRole('button',{name:'This is the map'}).click();
  // Confirmed compact view is map-only, with a floating top-right minimise
  // control. The full-width CT wrapper must not push it unnecessarily high.
  assert.equal(await mini.locator('button:visible').count(),1);
  assert.equal(await mini.getByLabel('Import map image').isVisible(),false);
  const compact=await mini.boundingBox(),minimise=await mini.getByRole('button',{name:'Collapse or restore minimap'}).boundingBox();
  assert(compact.width>=144&&compact.width<=208);
  assert(minimise.x+minimise.width<=compact.x+compact.width&&minimise.y>=compact.y&&minimise.y<compact.y+10);
  assert(700-compact.y-compact.height<=12,'Compact map docks at the bottom beside the real buttons');
  await mini.getByRole('button',{name:'Expand or shrink map image'}).click();
  assert((await mini.boundingBox()).width>compact.width);
  assert.equal(await mini.locator('button:visible').count(),1);
  await mini.getByRole('button',{name:'Collapse or restore minimap'}).click();
  assert.equal(Math.round((await mini.boundingBox()).width),Math.round(compact.width));
  await mini.getByRole('button',{name:'Collapse or restore minimap'}).click();
  assert.equal(await mini.locator('img').isVisible(),false);
  await mini.getByRole('button',{name:'Collapse or restore minimap'}).click();
  assert(await mini.locator('img').isVisible());
  await openSettings();
  assert(!(await mini.getByRole('button',{name:'Match live position (3 points)'}).isDisabled()));
  assert(await mini.getByText('2026 Candy Cane community walkthrough').isVisible());
  assert(await mini.getByRole('button',{name:'Set waypoint'}).isDisabled(),'No navigation before calibration');
  await mini.getByRole('button',{name:'Match live position (3 points)'}).click();
  const clickImage=async(u,v)=>{const rect=await mini.locator('img').boundingBox();await mini.locator('img').click({position:{x:Math.round(rect.width*u),y:Math.round(rect.height*v)}})};
  await clickImage(.2,.7);
  await miniPage.evaluate(()=>document.querySelector('[data-map-name]').firstChild.nodeValue='134,-124');
  await miniPage.waitForFunction(()=>document.querySelector('#fs-ct-minimap').textContent.includes('X 134'));
  await clickImage(.4,.5);
  await miniPage.evaluate(()=>document.querySelector('[data-map-name]').firstChild.nodeValue='124,-114');
  await miniPage.waitForFunction(()=>document.querySelector('#fs-ct-minimap').textContent.includes('Y -114'));
  await clickImage(.2,.3);
  assert.match(await mini.textContent(),/Reference aligned to your three checks/);
  assert(await mini.getByLabel('Estimated player position').isVisible());
  await openSettings();
  await mini.getByRole('textbox',{name:'Waypoint coordinates'}).fill('125,-110');
  await mini.getByRole('button',{name:'Set waypoint'}).click();
  assert.match(await mini.textContent(),/5 tiles/);
  await miniPage.evaluate(()=>document.querySelector('[data-map-name]').firstChild.nodeValue='125,-111');
  await miniPage.waitForFunction(()=>document.querySelector('#fs-ct-minimap').textContent.includes('X 125'));
  assert.match(await mini.textContent(),/1 tiles/);
  await miniPage.evaluate(()=>document.querySelector('[data-map-name]').setAttribute('data-map-id','5fe74d1d40487048df1f6189'));
  await miniPage.waitForFunction(()=>!document.querySelector('#fs-ct-minimap').textContent.includes('tiles (direct)'));
  assert.equal(await mini.getByLabel('Estimated player position').isVisible(),false);
  // Import two different synthetic images, retain independently by region,
  // restore without third-party traffic, and verify local deletion/remount.
  const importImage=async(width,height,mislabel=false)=>{
   const bytes=await miniPage.evaluate(([width,height,mislabel])=>{const c=document.createElement('canvas');c.width=width;c.height=height;return c.toDataURL(mislabel?'image/webp':'image/png').split(',')[1];},[width,height,mislabel]);
   const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'fs-ct-image-'));const filename=path.join(dir,'reference.png');
   try{
    fs.writeFileSync(filename,Buffer.from(bytes,'base64'));
    if(mislabel){
     await mini.getByLabel('Import map image').setInputFiles({name:'reference.jpg',mimeType:'application/octet-stream',buffer:Buffer.from(bytes,'base64')});
     await mini.getByRole('button',{name:'Preview selected image'}).click();
    }else{
     const pending=miniPage.waitForEvent('filechooser');
     await mini.getByLabel('Import map image').click();
     const chooser=await pending;
     await miniPage.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});fsChristmasHideOverlay();syncChristmasManualOverlay();});
     assert.equal(await mini.count(),1,'Native file chooser must not dispose its input');
     assert.equal(await mini.isVisible(),false,'All game tools suspended while hidden');
     await chooser.setFiles(filename);
     await miniPage.evaluate(()=>{delete document.hidden;syncChristmasManualOverlay();});
    }
    await mini.getByRole('button',{name:'This is the map'}).click({timeout:10000});
    await miniPage.waitForFunction(()=>document.querySelector('#fs-ct-minimap').textContent.includes('Image saved on this device.'));
    assert.equal(await mini.locator('button:visible').count(),1);
    await openSettings();
   }catch(e){throw new Error('Import fixture: '+await mini.textContent(),{cause:e});}finally{fs.rmSync(dir,{recursive:true,force:true});}
  };
  await importImage(320,240);
  const region=mini.getByLabel('Reference map region');const selectRegion=async id=>{await region.focus();await region.press(id==='town'?'Home':'End');assert.equal(await region.inputValue(),id);};
  await selectRegion('caves');
  await mini.getByText('Import a valid map image for this region.',{exact:true}).waitFor({state:'visible'});
  await miniPage.evaluate(()=>{window.savedObjectURL=URL.createObjectURL;URL.createObjectURL=()=>{throw Error('fixture blob unsupported')};});
  await importImage(180,120,true);
  assert.match(await mini.locator('img').getAttribute('src'),/^data:image\/webp/);
  await miniPage.evaluate(()=>{URL.createObjectURL=window.savedObjectURL;});
  const requestsBeforeRestore=referenceRequests;
  await selectRegion('town');
  try{await mini.getByText('Saved image restored.',{exact:false}).waitFor({state:'visible',timeout:7000});}catch(e){throw new Error('Restore fixture: '+await mini.textContent(),{cause:e});}
  assert.equal(await mini.locator('img').evaluate(img=>img.naturalWidth),320);
  assert.equal(await mini.getByLabel('Estimated player position').isVisible(),false);
  await selectRegion('caves');
  try{await mini.getByText('Saved image restored.',{exact:false}).waitFor({state:'visible',timeout:7000});}catch(e){throw new Error('Restore fixture: '+await mini.textContent(),{cause:e});}
  assert.equal(await mini.locator('img').evaluate(img=>img.naturalWidth),180);
  assert.equal(referenceRequests,requestsBeforeRestore);
  await mini.getByRole('button',{name:'Forget saved region image'}).click();
  await mini.getByText('Saved image removed for this region.').waitFor({state:'visible'});
  await selectRegion('town');
  try{await mini.getByText('Saved image restored.',{exact:false}).waitFor({state:'visible',timeout:7000});}catch(e){throw new Error('Restore fixture: '+await mini.textContent(),{cause:e});}
  await miniPage.evaluate(()=>{access=false;syncChristmasManualOverlay();access=true;syncChristmasManualOverlay();});
  await openSettings();
  try{await mini.getByText('Saved image restored.',{exact:false}).waitFor({state:'visible',timeout:7000});}catch(e){throw new Error('Restore fixture: '+await mini.textContent(),{cause:e});}
  assert.equal(await mini.locator('img').evaluate(img=>img.naturalWidth),320);
  await selectRegion('caves');
  assert.equal(await mini.locator('img').isVisible(),false);
  assert.equal(referenceRequests,requestsBeforeRestore);
  await mini.getByRole('button',{name:'Collapse or restore minimap'}).click();
  assert.equal(await mini.locator('img').isVisible(),false);
  await miniPage.evaluate(()=>{access=false;syncChristmasManualOverlay()});
  assert.equal(await mini.count(),0);
  assert.equal(await miniPage.evaluate(()=>metrics.requests.length),0);
 }finally{await miniPage.close();}
 console.log('PASS Christmas reference minimap: explicit image load, three-point alignment, signed coordinates, map change, collapse, permission cleanup and zero game requests');
 console.log('PASS actual radar fixture: trusted scans, unobscured markers, compact breakdown, stable overlay scrolling and native-scroll/map-change invalidation');

};
if(require.main===module)(async()=>{
 const browser=await require('playwright').chromium.launch({headless:true});
 try{await module.exports(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
