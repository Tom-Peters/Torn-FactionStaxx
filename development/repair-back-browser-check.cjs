'use strict';
// Offline browser tests, with simulated userscript storage and no Torn session.
// Chromium exercises Android touch and page scale. Firefox uses a desktop keyboard.
const {chromium,firefox}=require('playwright'),path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const source=fs.readFileSync(path.resolve(__dirname,'..','FactionStaxx.user.js'),'utf8');
const url='https://www.torn.com/factions.php?step=your#/war';
(async()=>{
 const desktop=process.argv[2]==='--firefox';
 const browser=desktop?await firefox.launch():await chromium.launch({headless:true,executablePath:process.env.FS_CHROMIUM_EXECUTABLE||undefined});
 try{
  const errors=[];
  const mobile={isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (Linux; Android 16) AppleWebKit/537.36 Chrome/140 Mobile Safari/537.36'};
  const page=await browser.newPage({viewport:{width:390,height:850},...(desktop?{}:mobile),serviceWorkers:'block'});
  page.on('pageerror',error=>errors.push(error.message));
  await page.route('**/*',r=>r.request().isNavigationRequest()&&r.request().url().split('#')[0]===url.split('#')[0]?
   r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><main id="mainContent" style="height:4500px"><p>Offline</p></main>'}):(errors.push('Unexpected network request'),r.abort()));
  await page.addInitScript(()=>{window.GM_getValue=(_,d)=>d;window.GM_setValue=window.GM_deleteValue=()=>{};});
  await page.goto(url);
  await page.evaluate(()=>history.replaceState({native:'kept'},'',location.href));
  await page.addScriptTag({content:source});
  const root=page.locator('#factionstaxx-root'),settings=page.locator('#fs-account-settings'),nav=settings.locator('.fs-settings-jump');
  await root.waitFor({state:'attached'});
  const client=desktop?null:await page.context().newCDPSession(page);
  const activate=async button=>{
   if(!desktop)return button.tap();
   await button.focus();
   assert.equal(await button.evaluate(node=>node===document.activeElement),true);
   await page.keyboard.press('Enter');
  };
  const start=await page.evaluate(()=>history.length);
  for(const width of desktop?[768,1280]:[320,360,390,768])for(const colorScheme of ['light','dark']){
   await page.emulateMedia({colorScheme,reducedMotion:colorScheme==='dark'?'reduce':'no-preference'});
   await page.setViewportSize({width,height:850});
   await activate(page.locator('[data-fs-local-bar] button'));
   await page.locator('#factionstaxx-root[data-open=true]').waitFor({state:'attached'});
   if(!await settings.isVisible())await activate(page.locator('.fs-settings-button'));
   if(await nav.isVisible())await activate(nav.locator('button').filter({hasText:'Account & connection'}));
   await page.locator('.fs-settings-back').waitFor();
   assert.match(page.url(),/\?step=your&__factionstaxx_ui=[^#]+#\/war$/);
   if(client)await client.send('Emulation.setPageScaleFactor',{pageScaleFactor:1.25});
   await page.goBack();
   await nav.waitFor();
   assert.equal(await root.getAttribute('data-open'),'true');
   assert.equal(await page.evaluate(()=>history.state.native),'kept');
   await page.keyboard.press('Escape');
   await settings.waitFor({state:'hidden'});
   if(client)await client.send('Emulation.setPageScaleFactor',{pageScaleFactor:1});
   await page.goBack();
   await page.waitForURL(url);
   await page.locator('#factionstaxx-root[data-open=false]').waitFor({state:'attached'});
   assert.equal(await root.getAttribute('data-open'),'false');
   assert.deepEqual(await page.evaluate(()=>history.state),{native:'kept'});
   assert.ok(await page.evaluate(()=>history.length)<=start+1);
   assert.deepEqual(errors,[]);
   console.log('PASS',browser.browserType().name(),width,colorScheme,desktop?'keyboard':'touch and 125% scale','Back, Escape, close and original URL');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
