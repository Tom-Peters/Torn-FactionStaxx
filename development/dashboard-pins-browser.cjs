'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const raw=read('src/core/navigation/workspace-picker.js'),directory=read('src/core/navigation/workspace-directory.js'),home=read('src/features/dashboard/home-renderer.js');
const cssSource=read('development/FactionStaxx.readable.user.js'),styles={};
for(const m of cssSource.matchAll(/(fsUiSkin|fsUiBeta\d+Style|fsUiTypography)\.textContent\s*(\+?=)\s*("(?:\\.|[^"\\])*")/g))styles[m[1]]=(m[2]==='+='?(styles[m[1]]||''):'')+JSON.parse(m[3]);
async function checkDashboardPins(browser){
for(const width of [320,390,1280]){
 const page=await browser.newPage({viewport:{width,height:850}}),errors=[],outbound=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>{if(r.request().url()==='https://fixture.invalid/')return r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width"><div id="factionstaxx-root" data-open="true"><main class="sx-panel"><div id="workspace"></div><div id="editor"></div></main></div>'});outbound.push(r.request().url());return r.abort();});
 await page.goto('https://fixture.invalid/');
 await page.addStyleTag({content:'*{box-sizing:border-box}body{margin:0}.sx-panel{width:100%;padding:8px}.sx-tabs{display:flex;flex-wrap:wrap;gap:4px}button,select{min-height:44px}'+Object.values(styles).join('\n')});
 await page.addScriptTag({content:`
 let verified={id:123,war:{},groups:['leadership'],permissions:['stats_all']},connectionEpoch=1,allowed=['personal','objectives','my_oc','stats_all','leaderboard','development','circle_home','@settings'],fsUiRoute={key:'@home'},fsUiOverlay={};
 const faction=57819,featureBody=document.querySelector('#workspace'),validId=n=>Number.isSafeInteger(n)&&n>0,fsUiValid=()=>true,fsUiAllowed=k=>allowed.includes(k),fsUiOptions=()=>[['Tools',allowed]],accessSignature=v=>JSON.stringify([v.id,allowed]),innerCircleMember=()=>true,fsChristmasDisplayMode=()=>null,fsUiLabels=Object.fromEntries([['personal','My activity'],['objectives','Today'],['my_oc','My OC'],['stats_all','Faction members'],['leaderboard','Rankings'],['development','Training'],['circle_home','Faction overview'],['@settings','Settings']]);
 function make(tag,text,parent,cls){const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;parent?.append(n);return n}
 function button(text,parent,fn,cls){const b=make('button',text,parent,cls);b.type='button';b.onclick=fn;return b}
 function addNavigationIcon(){} function fsControlIcon(){} function fsUiGo(){} function fsUiOpenAllTools(){}
 ${raw}\n${home}\n${directory}
 const host=make('div',null,featureBody);host.dataset.fsHubHomeTools='1';
 const editor=document.querySelector('#editor');
 function render(){fsHubPaintHomeTools(host);fsHubDrawPinEditor(editor,fsHubPinContext(),()=>true)}
 window.fixture={render,revoke(){allowed=allowed.filter(k=>k!=='circle_home');connectionEpoch++;render()},switchAccount(){verified={...verified,id:124};connectionEpoch++;render()}};render();
 `});
 await page.getByRole('combobox',{name:'Choose shortcut'}).selectOption('leaderboard');
 await page.getByRole('button',{name:'Pin tool',exact:true}).click();
 await page.getByRole('combobox',{name:'Choose shortcut'}).selectOption('circle_home');
 await page.getByRole('button',{name:'Pin tool',exact:true}).click();
 const pinned=page.getByRole('group',{name:'Pinned tools'});assert.deepEqual(await pinned.getByRole('button').allTextContents(),['Rankings','Faction overview']);
 await page.getByRole('button',{name:'Move up Faction overview'}).click();assert.deepEqual(await pinned.getByRole('button').allTextContents(),['Faction overview','Rankings']);
 await page.evaluate(()=>fixture.render());assert.deepEqual(await pinned.getByRole('button').allTextContents(),['Faction overview','Rankings']);
 await page.evaluate(()=>fixture.revoke());assert.deepEqual(await pinned.getByRole('button').allTextContents(),['Rankings']);
 await page.evaluate(()=>fixture.switchAccount());assert.equal(await pinned.count(),0);
 assert(await page.locator('#factionstaxx-root').evaluate(n=>n.scrollWidth<=n.clientWidth+1),'No horizontal overflow at '+width);
 assert.deepEqual(errors,[]);assert.deepEqual(outbound,[]);await page.close();console.log('PASS dashboard pin controls, reorder, persistence, account / role changes, no network at '+width+'px');
}}
module.exports=checkDashboardPins;
if(require.main===module)(async()=>{const browser=await chromium.launch(process.env.FS_CHROMIUM_PATH?{executablePath:process.env.FS_CHROMIUM_PATH,args:['--no-sandbox']}:{});try{await checkDashboardPins(browser)}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
