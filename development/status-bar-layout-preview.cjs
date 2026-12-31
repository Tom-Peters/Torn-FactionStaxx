const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),{chromium}=require('playwright');
const source=fs.readFileSync(require('node:path').join(__dirname,'FactionStaxx.readable.user.js'),'utf8');
assert(source.includes('v0.8 status bar layout candidate')); const out=process.env.STATUS_PREVIEW_DIR||require('node:path').join(process.cwd(),'status-preview');fs.mkdirSync(out,{recursive:true});
const names=['style','barSkin','fsCombatCSS','fsUiSkin','fsUiTypography'];
const styles={};
for(const m of source.matchAll(/\b(style|barSkin|fsCombatCSS|fsUiSkin|fsUiTypography)\.textContent\s*(\+?=)\s*("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)/g)){
 if(m[1]==='style'&&m[2]==='='&&styles.style)continue; // Exclude a separate module-local style variable.
 try{const v=vm.runInNewContext(m[3]);if(typeof v==='string')styles[m[1]]=(m[2]==='+='?(styles[m[1]]||''):'')+v;}catch{}
}
assert(styles.style.includes('.staxx-v2 .sx-bar{display:flex'));
// The fireworks template is generated with a local burst helper.
const festiveStyle={textContent:''};
vm.runInNewContext(source.split('// BEGIN FESTIVE WORKSPACE SNOWFALL')[1].split('// END FESTIVE WORKSPACE SNOWFALL')[0],{style:festiveStyle});
styles.style+=festiveStyle.textContent;
assert(styles.style.includes('@keyframes fs-ct-fireworks'));
assert.equal((festiveStyle.textContent.match(/radial-gradient/g)||[]).length,56);
assert(styles.fsUiTypography.includes('v0.8 status bar layout candidate'));
console.log(Object.fromEntries(names.map(x=>[x,styles[x]?.length])));
const markup='<div id="factionstaxx-status-host" class="staxx-v2 fs-active-war"><div class="sx-bar"><button class="sx-primary">FS</button><button>🔔</button><div class="fs-top-main"><span class="fs-top-phase">Attack now</span><button class="fs-war-comp-rank" data-rank="first">Comp 1st</button><span class="fs-top-plan">Next: LongOpponentNameWithoutSpaces</span></div></div><div class="fs-top-data fs-war-bar"><button class="fs-top-cell"><span class="fs-top-label">Drug cooldown</span><strong class="fs-top-value">Ready</strong></button><button class="fs-top-cell fs-war-only-cell"><span class="fs-top-label">End</span><strong class="fs-top-value">22:01</strong></button><button class="fs-top-cell fs-normal-only" hidden><span class="fs-top-label">Objectives</span><strong class="fs-top-value">2 / 3</strong></button><button class="fs-top-cell fs-normal-only" hidden><span class="fs-top-label">Daily reset</span><strong class="fs-top-value">02:34</strong></button><button class="fs-top-cell" hidden>Restricted metric</button></div><div class="fs-combat-controls"><button aria-pressed="true">War List</button><button aria-pressed="false">FFS</button><button class="fs-travel-jump">Travel</button><button class="fs-medical-jump">Meds</button><button class="fs-war-jump">War</button><button class="fs-training-jump" hidden>Faction drugs</button><button class="fs-training-jump" hidden>Fly</button><button class="fs-training-jump" hidden>Gym</button><button class="fs-training-jump" hidden>Crimes</button><button hidden>Restricted action</button></div><div class="fs-command-strip"><button class="fs-top-cell fs-war-only-cell"><span class="fs-top-label">Chain</span><strong class="fs-top-value">24 / 25 | 00:43</strong></button><div class="fs-command-actions"></div></div></div>';
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox']});try{for(const width of [320,390,1280]){const p=await b.newPage({viewport:{width,height:700}});await p.setContent('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:4px;background:#141419;color:white">'+markup+'</body>');for(const name of names){if(styles[name])await p.addStyleTag({content:styles[name]})}const status=p.locator('#factionstaxx-status-host');const measure=()=>status.evaluate(n=>({width:n.clientWidth,scroll:n.scrollWidth,height:n.clientHeight,barDisplay:getComputedStyle(n.querySelector('.sx-bar')).display,phaseDisplay:getComputedStyle(n.querySelector('.fs-top-main')).display,planRow:getComputedStyle(n.querySelector('.fs-top-plan')).gridRowStart,metricHeight:n.querySelector('.fs-top-cell').getBoundingClientRect().height,buttonHeight:n.querySelector('.fs-combat-controls button').getBoundingClientRect().height,hidden:[...n.querySelectorAll('[hidden]')].every(el=>getComputedStyle(el).display==='none'),phaseWidth:n.querySelector('.fs-top-phase').clientWidth,planWidth:n.querySelector('.fs-top-plan').clientWidth}));let a=await measure();console.log(width,'war',a);assert(a.scroll<=a.width+1);assert(a.hidden);assert.equal(a.barDisplay,'flex');assert(a.phaseWidth>0);assert(a.planWidth>0);assert(a.metricHeight>=34);assert(a.buttonHeight>=(width<=480?40:36));assert.equal(a.planRow,width<=480?'2':'auto');await status.screenshot({path:out+'/war-'+width+'.png'});
    // Development-only layout review: use the actual dormant Attack Assistant renderer,
    // synthetic model evidence and a recording dispatcher. Never install/activate a live module.
    if(process.env.FS_COMMAND_ROW_PREVIEW==='1'){
      const from=source.indexOf('function mountAttackBar('),to=source.indexOf('\nreturn {mountAttackBar};',from);assert(from>=0&&to>from);
      const mf=source.indexOf('function measureProtectedBar('),mt=source.indexOf('\nfunction menuBounds(',mf);assert(mf>=0&&mt>mf);
      const geo=await status.evaluate((n,js)=>{
        const commandHost=n.querySelector('.fs-command-actions');const slot=document.createElement('div');slot.className='fs-aa-command-slot';commandHost.append(slot);const chain=n.querySelector('.fs-command-strip>.fs-top-cell');
        const mount=Function('return ('+js.mount+')')();const measure=Function('return ('+js.measure+')')();const read=()=>measure({barHost:n,bar:n.querySelector('.sx-bar'),main:n.querySelector('.fs-top-main'),commandHost,slot,commandStrip:true,readStyle:e=>getComputedStyle(e),viewportWidth:document.documentElement.clientWidth});const before=read();const intents=[];
        const renderer=mount({document,host:slot,onAction:a=>intents.push(a),commandStrip:true});
        const model={actorId:123,view:{state:'ready',canOpen:true,canSkip:true,targetId:456,queueMode:'war'},chainSave:{visible:true,canOpen:true,targetId:789,tone:'red',urgent:true,ff:1.02},retaliation:{canOpen:true,targetId:321,queueMode:'retaliation',ff:1.12},layout:{placement:'split',inlineSave:true,showName:true},presentation:{visible:true,canOpen:true,count:3,tone:'war',name:'Example opponent',showName:true,ff:1.1,dropdown:{modes:[{id:'war',preferred:true,active:true},{id:'chain'},{id:'mug'},{id:'overseas'},{id:'retaliation'},{id:'manual'}]}}};
        renderer.render(model);
        window.__commandPreview={renderer,model,intents,slot,chain,read};return {before,after:read()};
      },{mount:source.slice(from,to),measure:source.slice(mf,mt)});assert(geo.before.valid&&geo.after.valid,JSON.stringify(geo));assert.equal(geo.before.availablePx,geo.after.availablePx);
      const next=status.locator('.fs-aa-next'),save=status.locator('.fs-aa-save');
      assert(await next.isVisible()&&await save.isVisible());assert.equal(await status.locator('.fs-command-strip>.fs-top-cell:visible').count(),1);assert.equal(await status.locator('.fs-command-strip>.fs-top-cell strong').textContent(),'24 / 25 | 00:43');assert.equal(await next.locator('.fs-aa-label').textContent(),'Attack Next');assert.equal(await save.locator('.fs-aa-save-label').textContent(),'Save Chain');assert.equal(await status.locator('.fs-aa-current-mode').textContent(),'War');assert.equal(await next.evaluate(n=>n.getBoundingClientRect().height),42);
      assert(await status.evaluate(n=>n.scrollWidth<=n.clientWidth+1));
      await status.screenshot({path:out+'/command-row-war-'+width+'.png'});
      await next.click();await save.click();const retal=status.locator('.fs-aa-retal');assert(await retal.isVisible());await retal.click();
      assert.deepEqual(await p.evaluate(()=>window.__commandPreview.intents.map(a=>[a.kind,a.source,a.targetId])),[['open','next',456],['open','chain-save',789],['open','next',321]]);
      await p.evaluate(()=>{const x=window.__commandPreview;x.renderer.render({...x.model,chainSave:{...x.model.chainSave,canOpen:false}});});
      assert(await save.isDisabled());
    }
await status.evaluate(n=>{n.classList.remove('fs-active-war');n.querySelector('.fs-war-comp-rank').hidden=true;n.querySelector('.fs-top-data').classList.remove('fs-war-bar');n.querySelectorAll('.fs-war-only-cell').forEach(x=>x.hidden=true);n.querySelectorAll('.fs-normal-only,.fs-training-jump').forEach(x=>x.hidden=false);n.querySelectorAll('.fs-travel-jump,.fs-medical-jump,.fs-war-jump,.fs-combat-controls button[aria-pressed=true]').forEach(x=>x.hidden=true);n.querySelector('.fs-top-phase').textContent='Training';n.querySelector('.fs-top-plan').textContent='Next: Gym';});a=await measure();console.log(width,'normal',a);assert(a.scroll<=a.width+1);assert(a.hidden);assert.equal(a.barDisplay,'flex');assert.equal(await status.locator('.fs-combat-controls button:visible').count(),5);assert.deepEqual(await status.locator('.fs-combat-controls button:visible').allTextContents(),['FFS','Faction drugs','Fly','Gym','Crimes']);if(process.env.FS_COMMAND_ROW_PREVIEW==='1'){
 await p.evaluate(()=>{const x=window.__commandPreview;x.mug={...x.model,retaliation:null,view:{...x.model.view,mode:'mug',queueMode:'mug',targetId:999},chainSave:{visible:false,canOpen:false},presentation:{...x.model.presentation,tone:'normal',dropdown:{modes:x.model.presentation.dropdown.modes.map(m=>({...m,active:m.id==='mug',preferred:m.id==='mug'}))}}};x.renderer.render(x.mug);});
 const next=status.locator('.fs-aa-next'),save=status.locator('.fs-aa-save'),drop=status.locator('.fs-aa-drop');
 assert(await next.isVisible());assert(await save.isHidden());assert(await save.isDisabled());assert.equal(await status.locator('.fs-aa-current-mode').textContent(),'Mug');
 assert(await status.evaluate(n=>n.scrollWidth<=n.clientWidth+1));
 await status.screenshot({path:out+'/command-row-mug-'+width+'.png'});
 await save.evaluate(n=>n.click());assert.equal(await p.evaluate(()=>window.__commandPreview.intents.length),3);assert.equal(await status.locator('.fs-aa-retal').isVisible(),false);
 await drop.click();assert(await status.locator('.fs-aa-menu').isVisible());await status.screenshot({path:out+'/command-row-modes-'+width+'.png'});
 await status.locator('.fs-aa-mode').filter({hasText:'Mug'}).click();
 assert.deepEqual(await p.evaluate(()=>window.__commandPreview.intents.at(-1)),{kind:'mode',actorId:123,mode:'mug'});
 await next.click();assert.deepEqual(await p.evaluate(()=>window.__commandPreview.intents.at(-1)),{kind:'open',source:'next',actorId:123,targetId:999,mode:'mug'});
 await p.evaluate(()=>{const x=window.__commandPreview;x.renderer.render({...x.mug,view:{state:'checking',canOpen:false,targetId:null},presentation:{...x.mug.presentation,canOpen:false,ff:null,count:0}});});assert(await next.isVisible());assert(await next.isDisabled());
 await p.evaluate(()=>{const x=window.__commandPreview;x.renderer.render(null);});assert.equal(await status.locator('.fs-aa-bar').isVisible(),false);assert.equal(await status.locator('.fs-command-strip').isVisible(),false);
 // Cold start on Training: no war chain or visible attack model to keep the row open.
 await p.evaluate(()=>{const x=window.__commandPreview,f=document.createElement('div');f.className='fs-aa-group fs-command-fallback';for(const label of ['Attack Next','Settings']){const b=document.createElement('button');b.textContent=label;b.disabled=label!=='Settings';f.append(b);}x.slot.parentElement.prepend(f);x.fallback=f;});
 assert(await status.locator('.fs-command-fallback').isVisible());assert(await status.locator('.fs-command-fallback button').first().isDisabled());
 assert((await p.evaluate(()=>window.__commandPreview.read())).valid);
 await p.evaluate(()=>{const x=window.__commandPreview;x.renderer.render(x.mug);});
 assert(await next.isVisible());assert.equal(await status.locator('.fs-command-fallback').isVisible(),false);
 await p.evaluate(()=>{const x=window.__commandPreview;x.renderer.render(null);});
 assert(await status.locator('.fs-command-fallback').isVisible());
 await p.evaluate(()=>window.__commandPreview.fallback.remove());

 await p.evaluate(()=>{const x=window.__commandPreview;x.renderer.destroy();x.slot.remove();delete window.__commandPreview;});
}
await status.screenshot({path:out+'/normal-'+width+'.png'});await status.evaluate(n=>{n.setAttribute('data-ct-festive','');n.setAttribute('data-ct-snow','');});assert.notEqual(await status.locator('.sx-bar').evaluate(n=>getComputedStyle(n).backgroundImage),'none');await status.screenshot({path:out+'/festive-'+width+'.png'});// Compact telemetry / sticky shell fixture: existing command geometry stays intact.
await status.evaluate(n=>{
 n.removeAttribute('data-ct-festive');n.removeAttribute('data-ct-snow');n.dataset.headerDisplay='minimal';n.dataset.layoutPhase='normal:peace';n.dataset.chainWarning='false';
 const row=n.querySelector('.fs-command-strip'),chain=row.querySelector('.fs-top-cell');chain.hidden=false;
 const drug=n.querySelector('.fs-top-data .fs-top-cell');drug.hidden=false;drug.classList.add('fs-command-drug');row.append(drug);
 const energy=document.createElement('span');energy.className='fs-top-cell fs-command-energy';energy.innerHTML='<span class="fs-top-label">E</span><strong class="fs-top-value" data-tone="danger">24/150</strong>';row.append(energy);
 const actions=row.querySelector('.fs-command-actions'),fallback=document.createElement('div');fallback.className='fs-aa-group fs-command-fallback';for(const label of ['Attack Next','Settings']){const control=document.createElement('button');control.textContent=label;fallback.append(control);}actions.append(fallback);
 const header=document.createElement('header');header.id='headerroot';header.style.cssText='position:fixed;top:0;left:0;right:0;height:42px;background:#222;z-index:10';document.body.prepend(header);document.body.style.paddingTop='42px';
 const filler=document.createElement('div');filler.style.height='1800px';document.body.append(filler);
 n.style.setProperty('--fs-native-header-offset','42px');n.dataset.compactSticky='true';
});
assert(await status.locator('.fs-command-energy').isVisible());assert(await status.locator('.fs-command-drug').isVisible());assert(await status.locator('.fs-command-fallback').isVisible());
assert.equal(await status.locator('.fs-combat-controls').isVisible(),false);
assert.equal(await status.locator('.fs-command-energy strong').evaluate(n=>getComputedStyle(n).color),'rgb(252, 165, 165)');
assert(await status.evaluate(n=>n.scrollWidth<=n.clientWidth+1));
await status.evaluate(n=>n.dataset.chainWarning='true');assert(await status.locator('.fs-combat-controls').isVisible());
await status.evaluate(n=>n.dataset.chainWarning='false');
await p.evaluate(()=>window.scrollTo(0,500));await p.waitForFunction(()=>window.scrollY>=400);
assert.equal(await status.evaluate(n=>getComputedStyle(n).position),'sticky');
assert(await status.evaluate(n=>n.getBoundingClientRect().top>=41&&n.getBoundingClientRect().top<=43));
await status.screenshot({path:out+'/combat-sticky-'+width+'.png'});
// Reproduce the PDA screenshot with the content column narrower than the viewport,
// two routine metrics, festive preview, dead chain, and disabled setup actions.
await status.evaluate(n=>{
 n.dataset.headerDisplay='compact';n.dataset.resuming='false';n.dataset.currentGym='true';n.dataset.chainState='unknown';
 n.style.minHeight='240px'; // Reproduce the stale PDA resume reserve in user's screenshots.
 const select=document.createElement('select');select.className='fs-header-style-select';select.setAttribute('aria-label','Header style');
 for(const mode of ['full','compact','minimal']){const option=document.createElement('option');option.value=mode;option.textContent=mode[0].toUpperCase()+mode.slice(1);select.append(option);}
 select.value='compact';select.onchange=()=>{n.dataset.headerDisplay=select.value;};n.querySelector('.sx-bar').append(select);
 n.style.maxWidth='77vw';n.style.marginInline='auto';
 n.querySelector('.fs-top-phase').textContent='Peacetime';
 n.querySelector('.fs-top-data').innerHTML='<button class="fs-top-cell" data-metric="objectives" aria-label="Daily objectives"><span class="fs-top-label">Objectives</span><strong class="fs-top-value">1/3</strong></button><button class="fs-top-cell"><span class="fs-top-label">Trains</span><strong class="fs-top-value">0</strong></button>';
 n.querySelector('.fs-top-data').className='fs-top-data';
 const hints=document.createElement('div');hints.className='fs-top-hint';hints.dataset.kind='event';hints.textContent='Xmas: 4h 30m ~ opening';n.querySelector('.fs-top-data').after(hints);
 const shortcuts=n.querySelector('.fs-combat-controls');shortcuts.innerHTML='<button class="fs-drugs-jump">Faction drugs</button><button>Fly</button><button class="fs-gym-jump">Gym</button><button>Crimes</button><button>Christmas</button>';
 n.setAttribute('data-ct-festive','');n.setAttribute('data-ct-snow','');
 n.querySelector('.fs-command-strip .fs-war-only-cell').querySelector('strong').textContent='unknown';
});
assert.equal(await status.locator('.fs-drugs-jump').isVisible(),false);assert.equal(await status.locator('.fs-gym-jump').isVisible(),false);
assert.equal(await status.locator('.fs-command-strip .fs-war-only-cell').isVisible(),false);
assert(await status.locator('.fs-command-drug').isVisible());assert(await status.locator('.fs-command-fallback button').last().isVisible());
const compactMeasure=await status.evaluate(n=>({width:n.clientWidth,scroll:n.scrollWidth,height:n.clientHeight,phase:n.querySelector('.fs-top-phase').clientWidth,phaseScroll:n.querySelector('.fs-top-phase').scrollWidth}));
console.log(width,'PDA compact',compactMeasure);assert(compactMeasure.scroll<=compactMeasure.width+1);assert(compactMeasure.height<=160);assert(compactMeasure.phase>=compactMeasure.phaseScroll-1);
await status.screenshot({path:out+'/pda-compact-'+width+'.png'});
const selector=status.getByRole('combobox',{name:'Header style'});assert(await selector.isVisible());
await selector.selectOption('minimal');const minimal=await status.evaluate(n=>({height:n.clientHeight,scroll:n.scrollWidth,width:n.clientWidth}));
console.log(width,'PDA minimal',minimal);assert(minimal.height<compactMeasure.height);assert(minimal.scroll<=minimal.width+1);
assert(await status.locator('.fs-command-fallback button').last().isVisible());assert.equal(await status.locator('.fs-command-strip .fs-war-only-cell').isVisible(),false);
await status.screenshot({path:out+'/pda-minimal-'+width+'.png'});
await status.evaluate(n=>{n.dataset.resuming='true';n.style.minHeight='240px';n.querySelector('.fs-top-phase').textContent='Peacetime (checking)';n.querySelector('.fs-header-style-select').disabled=true;});
const waiting=await status.evaluate(n=>({height:n.clientHeight,width:n.clientWidth,scroll:n.scrollWidth,style:n.dataset.headerDisplay}));
assert.equal(waiting.style,'minimal');assert(waiting.height<160&&waiting.scroll<=waiting.width+1,JSON.stringify(waiting));
await status.evaluate(n=>{n.dataset.resuming='false';n.querySelector('.fs-top-phase').textContent='Peacetime';n.querySelector('.fs-header-style-select').disabled=false;});

await selector.selectOption('full');const full=await status.evaluate(n=>({height:n.clientHeight,scroll:n.scrollWidth,width:n.clientWidth}));
console.log(width,'PDA full',full);assert(full.height<240);assert(full.scroll<=full.width+1);assert(await selector.isVisible());
await status.screenshot({path:out+'/pda-full-'+width+'.png'});await selector.selectOption('compact');
// Actual sticky helper restores selected density, with a narrow native parent.
await p.evaluate(({fn})=>{
 const n=document.querySelector('#factionstaxx-status-host'),parent=document.createElement('main'),lead=document.createElement('div'),anchor=document.createElement('span'),tail=document.createElement('div');
 lead.style.height='180px';tail.style.height='1800px';tail.id='scroll-reference';tail.style.marginTop='8px';parent.style.cssText='width:77%;margin:0 auto';anchor.style.cssText='display:block;height:0';
 n.style.removeProperty('max-width');n.style.removeProperty('margin-inline');n.before(parent);parent.append(lead,anchor,n,tail);
 n.dataset.layoutPhase='normal:peace';n.dataset.headerDisplay='compact';
 window.__stickyPrefs={mode:'compact',sticky:true};window.__syncSticky=new Function('barHost','fsHeaderScrollAnchor','panel','barResuming','fsHeaderDisplayPrefs','identity',fn+';return fsSyncCompactHeaderStickiness')(n,anchor,{hidden:true},false,()=>window.__stickyPrefs,{id:123});
 window.scrollTo(0,0);window.__syncSticky();window.__stickyThreshold=anchor.getBoundingClientRect().top-42;
},{fn:source.slice(source.indexOf('let fsAttackHeaderOverride='),source.indexOf('fsHeaderStyleSelect.onchange='))+source.slice(source.indexOf('function fsCompactHeaderOffset('),source.indexOf('function fsNormalizeHeaderPrefs('))+source.slice(source.indexOf('function fsStickyHeaderDisplay('),source.indexOf('function syncLauncher('))});
await p.waitForFunction(()=>window.scrollY===0);
await p.evaluate(()=>window.__syncSticky());
assert.equal(await status.getAttribute('data-header-display'),'compact');
if(width<=767){
 const rect=await status.boundingBox();assert(rect.x>=3&&rect.x<=5&&rect.width>=width-10,JSON.stringify(rect));
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
}
// Scroll one pixel at a time in both directions across the threshold. The
// document coordinate of the next native section must not move during collapse.
const slow=await p.evaluate(async()=>{
 const n=document.querySelector('#factionstaxx-status-host'),tail=document.querySelector('#scroll-reference');
 const baseline=tail.getBoundingClientRect().top+scrollY, total=document.documentElement.scrollHeight;
 const threshold=Math.round(window.__stickyThreshold),samples=[];
 const step=async y=>{scrollTo(0,y);for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);samples.push({y,actual:scrollY,top:tail.getBoundingClientRect().top+scrollY,total:document.documentElement.scrollHeight,mode:n.dataset.stuck==='true'?'minimal':'compact',density:n.dataset.headerDisplay,height:n.getBoundingClientRect().height});};
 for(let y=threshold-4;y<=threshold+12;y++)await step(y);
 for(let y=threshold+12;y>=threshold-4;y--)await step(y);
 return {baseline,total,samples};
});
assert(slow.samples.some(s=>s.mode==='minimal')&&slow.samples.some(s=>s.mode==='compact'));
assert(slow.samples.every(s=>s.density==='compact'&&s.height===slow.samples[0].height));
for(const s of slow.samples){assert(Math.abs(s.top-slow.baseline)<=1,JSON.stringify({base:slow.baseline,s}));assert(Math.abs(s.actual-s.y)<=1,JSON.stringify(s));assert(Math.abs(s.total-slow.total)<=1,JSON.stringify(s));}
assert.equal(slow.samples.filter((s,i)=>i&&s.mode!==slow.samples[i-1].mode).length,2);
console.log(width,'slow sticky transition: no content or scroll displacement');
await p.evaluate(()=>window.scrollTo(0,500));await p.waitForFunction(()=>window.scrollY>=400);await p.evaluate(()=>window.__syncSticky());
assert.equal(await status.getAttribute('data-header-display'),'compact');assert.equal(await status.getAttribute('data-stuck'),'true');assert(await status.locator('.fs-command-fallback button').last().isVisible());
assert.equal(await status.locator('.fs-combat-controls').isVisible(),false);
const pinned=await status.evaluate(n=>({heading:n.querySelector('.sx-bar').getBoundingClientRect().bottom,commands:n.querySelector('.fs-command-strip').getBoundingClientRect().top}));assert(Math.abs(pinned.heading-pinned.commands)<=2,JSON.stringify(pinned));
await p.evaluate(()=>window.scrollTo(0,0));await p.waitForFunction(()=>window.scrollY===0);await p.evaluate(()=>window.__syncSticky());
assert.equal(await status.getAttribute('data-header-display'),'compact');
assert.equal(await status.getAttribute('data-stuck'),'false');
await p.evaluate(()=>{window.__stickyPrefs.sticky=false;window.__syncSticky();});assert.equal(await status.evaluate(n=>getComputedStyle(n).position),'relative');
await p.evaluate(()=>{window.__stickyPrefs.sticky=true;window.__syncSticky();});
// War must keep urgent chain telemetry when density preferences change.
await status.evaluate(n=>{n.dataset.chainWarning='true';n.dataset.chainState='active';});
assert(await status.locator('.fs-command-strip .fs-war-only-cell').isVisible());

await status.evaluate(n=>n.hidden=true);assert.equal(await status.isVisible(),false);await p.close();}}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
