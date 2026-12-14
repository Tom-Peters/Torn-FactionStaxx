'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const ui=path.join(__dirname,'../src/ui');
module.exports=async function checkLayoutComponents(browser){
 const script=['components/navigation.js','layouts/adaptive.js'].map(p=>fs.readFileSync(path.join(ui,p),'utf8')).join('\n');
 const styles=['theme/tokens.css','theme/status.css','navigation.css','layouts/adaptive.css'].map(p=>fs.readFileSync(path.join(ui,p),'utf8')).join('\n');
 for(const width of [320,360,390,768,1024,1280]){
  const context=await browser.newContext({viewport:{width,height:850},reducedMotion:'reduce'});
  try{
   const page=await context.newPage(),errors=[],outbound=[];
   page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>{outbound.push(r.request().url());return r.abort();});
   await page.setContent('<!doctype html><meta name="viewport" content="width=device-width"><div id="native" class="fs-ds-shell">Native</div><div id="factionstaxx-root"><main class="sx-panel"><div id="host"></div></main></div>');
   const nativeBefore=await page.locator('#native').evaluate(n=>getComputedStyle(n).display);
   await page.addStyleTag({content:styles});await page.addScriptTag({content:script});
   await page.evaluate(()=>{
    const layout=fsCreateLayoutComponents(document),nav=fsCreateNavigationComponents(document);
    const host=layout.mount(document.querySelector('#host')),shell=layout.shell();
    window.actions=[];host.append(shell.element);
    nav.mount(shell.header);nav.mount(shell.navigation);
    shell.header.append(nav.header('FactionStaxx overview',{onBack:()=>actions.push('back')}));
    const row=nav.navigationRow('War intelligence',{description:'Live information',iconName:'war',onClick:()=>actions.push('war'),current:true});
    shell.navigation.append(row,nav.navigationRow('Faction members',{iconName:'members',onClick:()=>actions.push('members')}),nav.navigationRow('Settings',{iconName:'settings',onClick:()=>actions.push('settings')}));
    const restricted=nav.navigationRow('Restricted',{onClick:()=>actions.push('restricted')});restricted.hidden=true;shell.navigation.append(restricted);
    const dashboard=layout.dashboard(),a=layout.section(),b=layout.section(),c=layout.section(),wide=layout.section({wide:true});
    a.textContent='First';b.textContent='Second';c.textContent='Third';
    const input=document.createElement('input');input.setAttribute('aria-label','Workspace filter');input.style.maxWidth='100%';input.style.boxSizing='border-box';wide.append(input);
    dashboard.append(a,b,c,wide);shell.content.append(dashboard);
    window.original={row,input};let rejected=0;
    for(const fn of [()=>layout.mount(document.body),()=>layout.dashboard({columns:4}),()=>layout.shell({contentLabel:''})]){try{fn()}catch{rejected++}}
    window.rejected=rejected;
   });
   const host=page.locator('#host'),shell=host.locator('.fs-ds-shell'),nav=host.getByRole('navigation'),content=host.getByRole('region',{name:'Workspace'}),dash=host.locator('.fs-ds-dashboard-grid'),input=host.getByRole('textbox');
   const hostWidth=await host.evaluate(n=>n.clientWidth);
   const tracks=loc=>loc.evaluate(n=>getComputedStyle(n).gridTemplateColumns.split(' ').length);
   assert.equal(await tracks(shell),hostWidth>=900?2:1);
   assert.equal(await tracks(nav),hostWidth>=900?1:hostWidth>=640?3:2);
   assert.equal(await tracks(dash),hostWidth>=1120?3:hostWidth>=640?2:1);
   const bounds=await shell.evaluate(n=>{const a=n.querySelector('nav').getBoundingClientRect(),b=n.querySelector('.fs-ds-shell-content').getBoundingClientRect();return {a:{right:a.right,bottom:a.bottom,top:a.top},b:{left:b.left,top:b.top}};});
   if(hostWidth>=900){assert(bounds.a.right<=bounds.b.left);assert(Math.abs(bounds.a.top-bounds.b.top)<1);}
   else assert(bounds.a.bottom<=bounds.b.top);
   assert.equal(await nav.locator('[hidden]').isVisible(),false);
   const war=nav.getByRole('button',{name:'War intelligence',exact:true});
   assert(await war.evaluate(n=>n.getBoundingClientRect().height>=44));
   await war.focus();await page.keyboard.press('Enter');
   assert.deepEqual(await page.evaluate(()=>actions),['war']);
   await input.fill('keep this filter');
   // Desktop browser with a narrow actual overlay: same DOM, compact layout.
   await host.evaluate(n=>n.style.width='280px');
   assert.equal(await tracks(shell),1);assert.equal(await tracks(dash),1);
   assert.equal(await input.inputValue(),'keep this filter');
   assert.equal(await page.evaluate(()=>original.row===document.querySelector('.fs-ds-nav-row')&&original.input===document.querySelector('#host input')),true);
   assert(await host.evaluate(n=>n.scrollWidth<=n.clientWidth+1),'Narrow overlay overflow');
   await host.evaluate(n=>n.style.removeProperty('width'));
   assert.equal(await tracks(shell),hostWidth>=900?2:1);
   assert.equal(await input.inputValue(),'keep this filter');
   assert.equal(await page.evaluate(()=>rejected),3);
   assert.equal(await page.locator('#native').evaluate(n=>getComputedStyle(n).display),nativeBefore);
   assert(await host.evaluate(n=>n.scrollWidth<=n.clientWidth+1),'Layout overflow at '+width);
   assert.deepEqual(errors,[]);assert.deepEqual(outbound,[]);
  }finally{await context.close();}
 }
 console.log('PASS adaptive layout fixtures: 320/360/390/768/1024/1280px plus narrow overlay');
};
