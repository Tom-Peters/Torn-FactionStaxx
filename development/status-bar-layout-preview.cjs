const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),{chromium}=require('playwright');
const source=fs.readFileSync(require('node:path').join(__dirname,'FactionStaxx.readable.user.js'),'utf8');
assert(source.includes('v0.8 status bar layout candidate')); const out=process.env.STATUS_PREVIEW_DIR||require('node:path').join(process.cwd(),'status-preview');fs.mkdirSync(out,{recursive:true});
const names=['style','barSkin','fsCombatCSS','fsUiSkin','fsUiTypography'];
const styles={};
for(const m of source.matchAll(/\b(style|barSkin|fsCombatCSS|fsUiSkin|fsUiTypography)\.textContent\s*(\+?=)\s*("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)/g)){
 if(m[1]==='style'&&m[2]==='='&&styles.style)continue; // Exclude a separate module-local style variable.
 try{const v=vm.runInNewContext(m[3]);if(typeof v==='string')styles[m[1]]=(m[2]==='+='?(styles[m[1]]||''):'')+v;}catch{}
}
assert(styles.style.includes('.staxx-v2 .sx-bar{display:flex'));assert(styles.style.includes('fs-ct-snowbar'));assert(styles.fsUiTypography.includes('v0.8 status bar layout candidate'));
console.log(Object.fromEntries(names.map(x=>[x,styles[x]?.length])));
const markup='<div id="factionstaxx-status-host" class="staxx-v2 fs-active-war"><div class="sx-bar"><button class="sx-primary">FS</button><button>🔔</button><div class="fs-top-main"><span class="fs-top-phase">Attack now</span><button class="fs-war-comp-rank" data-rank="first">Comp 1st</button><span class="fs-top-plan">Next: LongOpponentNameWithoutSpaces</span></div></div><div class="fs-top-data fs-war-bar"><button class="fs-top-cell"><span class="fs-top-label">Drug cooldown</span><strong class="fs-top-value">Ready</strong></button><button class="fs-top-cell fs-war-only-cell"><span class="fs-top-label">Chain</span><strong class="fs-top-value">04:31</strong></button><button class="fs-top-cell fs-war-only-cell"><span class="fs-top-label">End</span><strong class="fs-top-value">22:01</strong></button><button class="fs-top-cell fs-normal-only" hidden><span class="fs-top-label">Objectives</span><strong class="fs-top-value">2 / 3</strong></button><button class="fs-top-cell fs-normal-only" hidden><span class="fs-top-label">Daily reset</span><strong class="fs-top-value">02:34</strong></button><button class="fs-top-cell" hidden>Restricted metric</button></div><div class="fs-combat-controls"><button aria-pressed="true">War List</button><button aria-pressed="false">FFS</button><button class="fs-travel-jump">Travel</button><button class="fs-medical-jump">Meds</button><button class="fs-war-jump">War</button><button class="fs-training-jump" hidden>Faction drugs</button><button class="fs-training-jump" hidden>Fly</button><button class="fs-training-jump" hidden>Gym</button><button class="fs-training-jump" hidden>Crimes</button><button hidden>Restricted action</button></div></div>';
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox']});try{for(const width of [320,390,1280]){const p=await b.newPage({viewport:{width,height:700}});await p.setContent('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:4px;background:#141419;color:white">'+markup+'</body>');for(const name of names){if(styles[name])await p.addStyleTag({content:styles[name]})}const status=p.locator('#factionstaxx-status-host');const measure=()=>status.evaluate(n=>({width:n.clientWidth,scroll:n.scrollWidth,height:n.clientHeight,barDisplay:getComputedStyle(n.querySelector('.sx-bar')).display,phaseDisplay:getComputedStyle(n.querySelector('.fs-top-main')).display,planRow:getComputedStyle(n.querySelector('.fs-top-plan')).gridRowStart,metricHeight:n.querySelector('.fs-top-cell').getBoundingClientRect().height,buttonHeight:n.querySelector('.fs-combat-controls button').getBoundingClientRect().height,hidden:[...n.querySelectorAll('[hidden]')].every(el=>getComputedStyle(el).display==='none'),phaseWidth:n.querySelector('.fs-top-phase').clientWidth,planWidth:n.querySelector('.fs-top-plan').clientWidth}));let a=await measure();console.log(width,'war',a);assert(a.scroll<=a.width+1);assert(a.hidden);assert.equal(a.barDisplay,'flex');assert(a.phaseWidth>0);assert(a.planWidth>0);assert(a.metricHeight>=34);assert(a.buttonHeight>=(width<=480?40:36));assert.equal(a.planRow,width<=480?'2':'auto');await status.screenshot({path:out+'/war-'+width+'.png'});
    // Development-only layout review: use the actual dormant Attack Assistant renderer,
    // synthetic model evidence and a recording dispatcher. Never install/activate a live module.
    if(process.env.FS_COMMAND_ROW_PREVIEW==='1'){
      const from=source.indexOf('function mountAttackBar('),to=source.indexOf('\nreturn {mountAttackBar};',from);assert(from>=0&&to>from);
      await p.addStyleTag({content:`
#factionstaxx-status-host .fs-aa-preview{margin:0 6px 6px;padding:0;border-top:1px solid #45404f;padding-top:5px;min-width:0}
#factionstaxx-status-host .fs-aa-preview [hidden]{display:none!important}
#factionstaxx-status-host .fs-aa-preview .fs-aa-group{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr) minmax(60px,.65fr);gap:4px}
#factionstaxx-status-host .fs-aa-preview .fs-aa-group:has(.fs-aa-retal:not([hidden])){grid-template-columns:minmax(84px,1.3fr) minmax(65px,1fr) minmax(48px,.75fr) minmax(48px,.65fr)}
#factionstaxx-status-host .fs-aa-preview .fs-aa-retal{background:#4a2732;border-color:#d38291;color:#ffc7d1}
#factionstaxx-status-host .fs-aa-preview .fs-aa-chain-info{display:flex;align-items:center;gap:5px;justify-content:center;font-size:11px;padding:1px 4px 4px;color:#ffdfa0;font-variant-numeric:tabular-nums;font-weight:700}
@media(max-width:360px){#factionstaxx-status-host .fs-aa-preview .fs-aa-group:has(.fs-aa-retal:not([hidden])) .fs-aa-icon-wrap{display:none}}
#factionstaxx-status-host .fs-aa-preview button{min-width:0;min-height:30px;display:flex;align-items:center;justify-content:center;gap:4px;border:1px solid #51485e;border-radius:7px;background:#24232b;color:#eee9fa;font-weight:700;font-size:11px;padding:2px 4px;box-sizing:border-box}
#factionstaxx-status-host .fs-aa-preview .fs-aa-next{background:#302445;border-color:#9673d3;color:#eee3ff;justify-content:flex-start}
#factionstaxx-status-host .fs-aa-preview .fs-aa-save{background:#352925;border-color:#c59657;color:#ffe1a6}
#factionstaxx-status-host .fs-aa-preview .fs-aa-save[data-tone=red]{background:#42252e;border-color:#d38291;color:#ffc7d1}
#factionstaxx-status-host .fs-aa-preview button:disabled{opacity:.46;cursor:not-allowed}
#factionstaxx-status-host .fs-aa-preview .fs-aa-icon{width:12px;height:12px;flex:none}
#factionstaxx-status-host .fs-aa-preview .fs-aa-text{display:flex;flex-direction:column;align-items:flex-start;min-width:0;gap:0}
#factionstaxx-status-host .fs-aa-preview .fs-aa-name{font-size:10px;color:#c5b9df;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
#factionstaxx-status-host .fs-aa-preview .fs-aa-label{font-size:11px;white-space:nowrap}
#factionstaxx-status-host .fs-aa-preview .fs-aa-meta{font-size:9px;line-height:1;color:#c5b9df}
#factionstaxx-status-host .fs-aa-preview .fs-aa-current-mode{font-size:10px;white-space:nowrap}
#factionstaxx-status-host .fs-aa-preview .fs-aa-menu{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;margin-top:4px}
#factionstaxx-status-host .fs-aa-preview .fs-aa-menu-heading,#factionstaxx-status-host .fs-aa-preview .fs-aa-menu-note{grid-column:1/-1;padding:3px;font-size:10px;color:#c3bdce}
@media(max-width:480px){#factionstaxx-status-host .fs-aa-preview button{min-height:34px}#factionstaxx-status-host .fs-aa-preview .fs-aa-name{display:none!important}}
`});
      await status.evaluate((n,js)=>{
        const slot=document.createElement('div');slot.className='fs-aa-preview';n.append(slot);const chain=n.querySelector('.fs-war-only-cell');const originalParent=chain.parentElement,originalAfter=chain.nextSibling;const chainInfo=document.createElement('div');chainInfo.className='fs-aa-chain-info';chainInfo.textContent='Chain 24 / 25 | 00:43';chainInfo.title='Synthetic preview of existing chain count, next milestone and countdown';slot.append(chainInfo);chain.hidden=true;
        const mount=Function('return ('+js+')')();const intents=[];
        const renderer=mount({document,host:slot,onAction:a=>intents.push(a),commandStrip:true});
        const model={actorId:123,view:{state:'ready',canOpen:true,canSkip:true,targetId:456,queueMode:'war'},chainSave:{visible:true,canOpen:true,targetId:789,tone:'red',urgent:true,ff:1.02},retaliation:{canOpen:true,targetId:321,queueMode:'retaliation',ff:1.12},layout:{placement:'split',inlineSave:true,showName:true},presentation:{visible:true,canOpen:true,count:3,tone:'war',name:'Example opponent',showName:true,ff:1.1,dropdown:{modes:[{id:'war',preferred:true,active:true},{id:'chain'},{id:'mug'},{id:'overseas'},{id:'retaliation'},{id:'manual'}]}}};
        renderer.render(model);
        window.__commandPreview={renderer,model,intents,slot,chain,chainInfo};
      },source.slice(from,to));
      const next=status.locator('.fs-aa-next'),save=status.locator('.fs-aa-save');
      assert(await next.isVisible()&&await save.isVisible());assert.equal(await next.locator('.fs-aa-label').textContent(),'Attack Next');assert.equal(await save.locator('.fs-aa-save-label').textContent(),'Save Chain');assert.equal(await status.locator('.fs-aa-current-mode').textContent(),'War');assert(await next.evaluate(n=>n.getBoundingClientRect().height<=36));
      assert(await status.evaluate(n=>n.scrollWidth<=n.clientWidth+1));
      await status.screenshot({path:out+'/command-row-war-'+width+'.png'});
      await next.click();await save.click();const retal=status.locator('.fs-aa-retal');assert(await retal.isVisible());await retal.click();
      assert.deepEqual(await p.evaluate(()=>window.__commandPreview.intents.map(a=>[a.kind,a.source,a.targetId])),[['open','next',456],['open','chain-save',789],['open','next',321]]);
      await p.evaluate(()=>{const x=window.__commandPreview;x.renderer.render({...x.model,chainSave:{...x.model.chainSave,canOpen:false}});});
      assert(await save.isDisabled());
    }
await status.evaluate(n=>{n.classList.remove('fs-active-war');n.querySelector('.fs-war-comp-rank').hidden=true;n.querySelector('.fs-top-data').classList.remove('fs-war-bar');n.querySelectorAll('.fs-war-only-cell').forEach(x=>x.hidden=true);n.querySelectorAll('.fs-normal-only,.fs-training-jump').forEach(x=>x.hidden=false);n.querySelectorAll('.fs-travel-jump,.fs-medical-jump,.fs-war-jump,.fs-combat-controls button[aria-pressed=true]').forEach(x=>x.hidden=true);n.querySelector('.fs-top-phase').textContent='Training';n.querySelector('.fs-top-plan').textContent='Next: Gym';});a=await measure();console.log(width,'normal',a);assert(a.scroll<=a.width+1);assert(a.hidden);assert.equal(a.barDisplay,'flex');assert.equal(await status.locator('.fs-combat-controls button:visible').count(),5);assert.deepEqual(await status.locator('.fs-combat-controls button:visible').allTextContents(),['FFS','Faction drugs','Fly','Gym','Crimes']);if(process.env.FS_COMMAND_ROW_PREVIEW==='1'){
 await p.evaluate(()=>{const x=window.__commandPreview;x.chainInfo.hidden=true;x.mug={...x.model,retaliation:null,view:{...x.model.view,mode:'mug',queueMode:'mug',targetId:999},chainSave:{visible:false,canOpen:false},presentation:{...x.model.presentation,tone:'normal',dropdown:{modes:x.model.presentation.dropdown.modes.map(m=>({...m,active:m.id==='mug',preferred:m.id==='mug'}))}}};x.renderer.render(x.mug);});
 const next=status.locator('.fs-aa-next'),save=status.locator('.fs-aa-save'),drop=status.locator('.fs-aa-drop');
 assert(await next.isVisible());assert(await save.isVisible());assert(await save.isDisabled());assert.equal(await status.locator('.fs-aa-current-mode').textContent(),'Mug');
 assert(await status.evaluate(n=>n.scrollWidth<=n.clientWidth+1));
 await status.screenshot({path:out+'/command-row-mug-'+width+'.png'});
 await save.evaluate(n=>n.click());assert.equal(await p.evaluate(()=>window.__commandPreview.intents.length),3);assert.equal(await status.locator('.fs-aa-retal').isVisible(),false);
 await drop.click();assert(await status.locator('.fs-aa-menu').isVisible());await status.screenshot({path:out+'/command-row-modes-'+width+'.png'});
 await status.locator('.fs-aa-mode').filter({hasText:'Mug'}).click();
 assert.deepEqual(await p.evaluate(()=>window.__commandPreview.intents.at(-1)),{kind:'mode',actorId:123,mode:'mug'});
 await next.click();assert.deepEqual(await p.evaluate(()=>window.__commandPreview.intents.at(-1)),{kind:'open',source:'next',actorId:123,targetId:999,mode:'mug'});
 await p.evaluate(()=>{const x=window.__commandPreview;x.renderer.render({...x.mug,view:{state:'checking',canOpen:false,targetId:null},presentation:{...x.mug.presentation,canOpen:false,ff:null,count:0}});});assert(await next.isVisible());assert(await next.isDisabled());
 await p.evaluate(()=>{const x=window.__commandPreview;x.renderer.render(null);});assert.equal(await status.locator('.fs-aa-bar').isVisible(),false);
 await p.evaluate(()=>{const x=window.__commandPreview;x.renderer.destroy();x.slot.remove();delete window.__commandPreview;});
}
await status.screenshot({path:out+'/normal-'+width+'.png'});await status.evaluate(n=>{n.setAttribute('data-ct-festive','');n.setAttribute('data-ct-snow','');});assert.notEqual(await status.locator('.sx-bar').evaluate(n=>getComputedStyle(n).backgroundImage),'none');await status.screenshot({path:out+'/festive-'+width+'.png'});await status.evaluate(n=>n.hidden=true);assert.equal(await status.isVisible(),false);await p.close();}}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
