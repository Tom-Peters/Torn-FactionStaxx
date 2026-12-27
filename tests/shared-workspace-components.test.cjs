'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const src=require('./support/readable-bundle.cjs').readReadableBundle();
function segment(name){const i=src.indexOf('function '+name+'('),j=src.indexOf('\nfunction ',i+1);return src.slice(i,j<0?src.length:j);}
function make(tag,text,parent,cls){const n={tag,textContent:text,className:cls||'',children:[],dataset:{},attrs:{},style:{setProperty(k,v){this[k]=v;}},classList:{add(k){n.className+=' '+k;}},setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this.attrs[k];},querySelectorAll(){return this.children.filter(c=>c.tag==='button'&&c.dataset.tab);}};if(parent)parent.children.push(n);return n;}
function button(text,parent,fn,cls){const b=make('button',text,parent,cls);b.onclick=fn;return b;}
test('shared metric cards preserve zero, notes, actions and unknown labels',()=>{
 const metric=new Function('make','button',segment('fsMetricCard')+'\n;return fsMetricCard')(make,button);
 const parent=make('div'),m=metric(parent,'Energy',0,{note:'Captured',color:'#38bdf8'});
 assert.equal(m.value.textContent,0);assert.equal(m.note.textContent,'Captured');assert.equal(m.card.style['--fs-tile-accent'],'#38bdf8');
 const a=metric(parent,'Review','Unknown',{action:()=>42});assert.equal(a.card.tag,'button');assert.equal(a.card.onclick(),42);assert.equal(a.value.textContent,'Unknown');assert.equal(a.note,null);
});
test('shared toolbar and selected subnavigation preserve actions and accessibility',()=>{
 const toolbar=new Function('make','button','fsControlIcon',segment('fsToolbar')+'\n;return fsToolbar')(make,button,(n,k)=>{n.icon=k;});
 const parent=make('div'),t=toolbar(parent,'War readiness',()=>42,{topLevel:true});
 assert.equal(t.heading.textContent,'War readiness');assert.equal(t.refresh.onclick(),42);assert.equal(t.refresh.icon,'refresh');
 const nav=make('nav'),a=button('A',nav),b=button('B',nav);a.dataset.tab='a';b.dataset.tab='b';
 const select=new Function(segment('fsSelectTab')+'\n;return fsSelectTab')();select(nav,'a');select(nav,'b');assert.equal(a.attrs['aria-pressed'],'false');assert.equal(a.attrs['aria-current'],undefined);assert.equal(b.attrs['aria-current'],'page');
});
test('workspace loading remains access checked and cached pages avoid skeletons',()=>{
 const state=new Function(segment('fsSetWorkspaceState')+'\n;return fsSetWorkspaceState')();const host=make('div');state(host,'loading');assert.equal(host.attrs['aria-busy'],'true');state(host,'ready');assert.equal(host.attrs['aria-busy'],'false');
 const code=segment(src.includes('function selectFeatureLegacy(')?'selectFeatureLegacy':'selectFeature');assert.ok(code.includes("if(!allowedFeature(k)){clearFeatureAccess();return}"));assert.ok(code.includes("if(!cached)loadingState(output"));assert.ok(code.includes("if(!fresh())return"));assert.ok(code.includes("fsSetWorkspaceState(output,'error')"));assert.ok(code.includes("if(e.status===401||e.status===403)"));
 assert.doesNotThrow(()=>new Function(src));assert.doesNotMatch(src,/[^\x00-\x7f]/);
});
test('plain metric tiles preserve legacy tag/class shape, explicit unknowns, zero and live value handles',()=>{
 const render=new Function('make',segment('fsPlainMetricValue')+'\n;return fsPlainMetricValue')(make);
 const actual=make('div'),expected=make('div');
 function legacy(parent,label,value,cls){
  const tile=make('div',null,parent,'sx-card');make('small',label,tile,'sx-caption');return make('strong',value,tile,cls);
 }
 for(const [label,value,cls] of [['Energy',0,'sx-number'],['Coverage','Unknown','sx-number'],['Status','Unavailable',''],['Live value',null,'sx-number']]){
  const a=cls?render(actual,label,value):render(actual,label,value,'');
  const b=legacy(expected,label,value,cls);
  assert.equal(a,actual.children.at(-1).children[1]);
  if(value===null){a.textContent='Updated';b.textContent='Updated';}
 }
 const shape=n=>[n.tag,n.textContent,n.className,n.children.map(shape)];
 assert.deepEqual(shape(actual),shape(expected));
});
test('shared definition lists preserve each workspace class, ordering, unformatted evidence and tone',()=>{
 const render=new Function('make',segment('fsReadableMetrics')+'\n;return fsReadableMetrics')(make);
 const items=[['Observed',0,'sx-good'],['Missing','Unknown'],['Coverage','0 / 10','sx-warn']];
 for(const cls of ['fs-readable-metrics','fs-profile-facts','fs-comp-challenge-grid','fs-ui-comparison-values']){
  const parent=make('div'),grid=render(parent,items,cls);
  assert.equal(parent.children[0],grid);assert.equal(grid.tag,'dl');assert.equal(grid.className,cls);
  assert.deepEqual(grid.children.map(c=>c.children.map(n=>[n.tag,n.textContent,n.className])),items.map(([label,value,tone])=>[['dt',label,''],['dd',value,tone||'']]));
 }
 assert.equal(render(make('div'),[]).className,'fs-readable-metrics');
});
test('legacy metric and fact grid callers use the shared workspace sources',()=>{
 assert.equal((src.match(/\bfsPlainMetricValue\(/g)||[]).length,22);
 for(const cls of ['fs-profile-facts','fs-comp-challenge-grid','fs-ui-comparison-values']){
  assert.match(src,new RegExp("fsReadableMetrics\\([^\\n]+,'"+cls+"'\\)"));
 }
});
test('legacy heading rows retain heading levels, exact classes and caller-owned actions',()=>{
 const heading=new Function('make',segment('fsHeadingRow')+'\n;return fsHeadingRow')(make);
 for(const [title,tag,classes] of [['Energy','strong','sx-row'],['Leaderboard','h3','fs-comp-board-heading'],['Member history','h4','fs-history-detail-head']]){
  const root=make('div');const row=heading(root,title,tag,classes);
  assert.equal(root.children[0],row);assert.equal(row.tag,'div');assert.equal(row.className,classes);
  assert.deepEqual(row.children.map(n=>[n.tag,n.textContent,n.className]),[[tag,title,'']]);
  const action=button('Refresh',row,()=>title);assert.equal(row.children[1],action);assert.equal(action.onclick(),title);
 }
 const defaultRow=heading(make('div'),'Unknown');assert.equal(defaultRow.children[0].tag,'strong');assert.equal(defaultRow.className,'sx-row');
});
test('legacy action groups preserve class, button order and existing caller-owned accessibility',()=>{
 const group=new Function('make',segment('fsActionGroup')+'\n;return fsActionGroup')(make);
 const root=make('div'),row=group(root);row.setAttribute('aria-label','Actions');
 const first=button('Refresh',row,()=>1),second=button('Close',row,()=>2);
 assert.equal(root.children[0],row);assert.equal(row.tag,'div');assert.equal(row.className,'sx-tabs');
 assert.deepEqual(row.children,[first,second]);assert.deepEqual([first.onclick(),second.onclick()],[1,2]);
 assert.deepEqual(row.attrs,{'aria-label':'Actions'});
});
test('production legacy header and action groups are wired to shared controls',()=>{
 assert.equal((src.match(/\bfsHeadingRow\(/g)||[]).length,38);
 assert.equal((src.match(/\bfsActionGroup\(/g)||[]).length,16);
 for(const example of ["fsHeadingRow(activityCard,'Peak activity (7 days)')","fsHeadingRow(section,'Leaderboard','h3','fs-comp-board-heading')","fsActionGroup(contribution)"]){assert.ok(src.includes(example),example);}
});
test('shared live status notices retain tag, exact class, initial null or text and optional explicit live attributes',()=>{
 const notice=new Function('make',segment('fsStatusNotice')+'\n;return fsStatusNotice')(make);
 const root=make('div');
 for(const [value,cls,tag,polite] of [[null,'sx-caption','p',false],['','sx-caption','p',true],['Awaiting verified response','fs-availability-current','div',false],['No active highlight.','sx-caption','div',false]]){
  const n=notice(root,value,cls,tag,polite);
  assert.equal(root.children.at(-1),n);assert.equal(n.tag,tag);assert.equal(n.textContent,value);assert.equal(n.className,cls);
  assert.deepEqual(n.attrs,polite?{role:'status','aria-live':'polite'}:{role:'status'});
 }
 const standard=notice(root,'Unknown');assert.equal(standard.tag,'p');assert.equal(standard.className,'sx-caption');
});
test('status repaint replaces only text and class while preserving node identity and existing accessibility',()=>{
 const repaint=new Function(segment('fsPaintStatusNotice')+'\n;return fsPaintStatusNotice')();
 const n=make('p','Checking',null,'sx-caption');n.setAttribute('role','status');n.setAttribute('aria-live','polite');n.dataset.state='pending';
 repaint(n,'Missing evidence','sx-warn');assert.equal(n.textContent,'Missing evidence');assert.equal(n.className,'sx-warn');
 repaint(n,'Verified','sx-good');assert.equal(n.textContent,'Verified');assert.equal(n.className,'sx-good');
 assert.deepEqual(n.attrs,{role:'status','aria-live':'polite'});assert.equal(n.dataset.state,'pending');
});
test('inline status indicators preserve the caller-selected tone and explicit evidence label',()=>{
 const indicator=new Function('make',segment('fsStatusIndicator')+'\n;return fsStatusIndicator')(make);
 const root=make('div');
 for(const [label,tone,tag] of [['Verified','good','strong'],['Stale','warn','span'],['Unknown','caption','strong'],[0,'danger','span']]){
  const n=indicator(root,label,tone,tag);assert.equal(n.textContent,label);assert.equal(n.className,'sx-'+tone);assert.equal(n.tag,tag);
 }
 assert.equal(indicator(root,'Unavailable','caption').tag,'span');
});
test('production status notices, repaint paths and inline indicators reuse shared status source',()=>{
 assert.equal((src.match(/\bfsStatusNotice\(/g)||[]).length,53);
 const grouped=src.includes('// BEGIN LEADERSHIP DISCORD SETTINGS');
 if(grouped){
  const region=src.slice(src.indexOf('// BEGIN LEADERSHIP DISCORD SETTINGS'),src.indexOf('// END LEADERSHIP DISCORD SETTINGS'));
  assert.equal((region.match(/\bfsPaintStatusNotice\(/g)||[]).length,3);
  assert.match(region,/fsPaintStatusNotice\(status,'Discord access changed\.[^']+','sx-warn'\)/);
  assert.match(region,/fsPaintStatusNotice\(status,'Loading verified Discord settings/);
  assert.match(region,/fsPaintStatusNotice\(status,e\.message/);
 }
 assert.equal((src.match(/\bfsPaintStatusNotice\(/g)||[]).length,grouped?19:17);
 assert.match(src,/fsPaintStatusNotice\(actionNotice,\(outcome\|\|'Leaderboard loaded\.'/);
 assert.equal((src.match(/\bfsStatusIndicator\(/g)||[]).length,10);
});
test('shared labelled and icon actions retain the same manual handler, text, classes and accessible name',()=>{
 const render=new Function('button','fsControlIcon',segment('fsActionButton')+'\n;return fsActionButton')(button,(b,key)=>{b.icon=key;});
 const root=make('div'),handler=e=>e.isTrusted;
 const glyph=render(root,'\u21bb',handler,{ariaLabel:'Refresh resources'});
 assert.equal(glyph.textContent,'\u21bb');assert.equal(glyph.attrs['aria-label'],'Refresh resources');assert.equal(glyph.onclick,handler);
 assert.equal(glyph.onclick({isTrusted:false}),false);assert.equal(glyph.icon,undefined);
 const retry=render(root,'Retry',handler,{classes:'sx-primary',ariaLabel:'Retry evidence',icon:'refresh'});
 assert.equal(retry.className,'sx-primary');assert.equal(retry.icon,'refresh');assert.equal(retry.attrs['aria-label'],'Retry evidence');
 assert.deepEqual(root.children,[glyph,retry]);
});
test('touch buttons keep the original minimum height and callback without invoking it during creation',()=>{
 const render=new Function('button',segment('fsTouchButton')+'\n;return fsTouchButton')(button);
 let called=0;const root=make('div'),fn=e=>{called++;return e;};
 const b=render('Open',root,fn,'sx-primary');assert.equal(root.children[0],b);assert.equal(b.style.minHeight,'44px');assert.equal(b.className,'sx-primary');
 assert.equal(called,0);assert.equal(b.onclick('manual'),'manual');assert.equal(called,1);
});
test('shared pressed state only updates aria-pressed, without changing click, disabled or navigation state',()=>{
 const press=new Function(segment('fsSetPressed')+'\n;return fsSetPressed')();
 const root=make('div'),action=()=>42,b=button('Filter',root,action);b.disabled=true;b.setAttribute('aria-current','page');
 press(b,true);assert.equal(b.attrs['aria-pressed'],'true');press(b,false);assert.equal(b.attrs['aria-pressed'],'false');
 assert.equal(b.attrs['aria-current'],'page');assert.equal(b.disabled,true);assert.equal(b.onclick,action);assert.equal(b.textContent,'Filter');
});
test('production action helpers are wired without new implicit handlers',()=>{
 assert.equal((src.match(/\bfsActionButton\(/g)||[]).length,6);
 assert.equal((src.match(/\bfsTouchButton\(/g)||[]).length,45);
 assert.equal((src.match(/\bfsSetPressed\(/g)||[]).length,51);
});
test('shared typed inputs preserve DOM identity, class and caller-owned constraints',()=>{
 const input=new Function('make',segment('fsInputControl')+'\n;return fsInputControl')(make);
 const root=make('div');
 for(const type of ['text','number','search','checkbox','date']){
  const n=input(root,type,'sx-input');assert.equal(n,root.children.at(-1));assert.equal(n.tag,'input');assert.equal(n.type,type);assert.equal(n.textContent,null);assert.equal(n.className,'sx-input');assert.deepEqual(n.attrs,{});
  n.min='1';n.max='10';n.value='4';n.checked=false;assert.equal(n.value,'4');assert.equal(n.checked,false);assert.equal(n.min,'1');assert.equal(n.max,'10');
 }
});
test('shared labeled selects preserve parent, accessible name and caller-owned option population',()=>{
 const select=new Function('make',segment('fsLabeledSelect')+'\n;return fsLabeledSelect')(make);
 const root=make('div'),n=select(root,'Filter by member','sx-select');
 assert.equal(root.children[0],n);assert.equal(n.tag,'select');assert.equal(n.className,'sx-select');assert.deepEqual(n.attrs,{'aria-label':'Filter by member'});assert.deepEqual(n.children,[]);
 const option=make('option','All',n);assert.equal(n.children[0],option);n.value='all';assert.equal(n.value,'all');
});
test('production form controls reuse typed input and labeled select factories',()=>{
 assert.equal((src.match(/\bfsInputControl\(/g)||[]).length,57);
 assert.equal((src.match(/\bfsLabeledSelect\(/g)||[]).length,41);
});
test('shared details panels preserve the native details and summary hierarchy, classes and initial state',()=>{
 const render=new Function('make',segment('fsDetailPanel')+'\n;return fsDetailPanel')(make);
 const root=make('div'),panel=render(root,'Evidence','sx-card fs-member-detail','sx-caption');
 assert.equal(root.children[0],panel);assert.equal(panel.tag,'details');assert.equal(panel.className,'sx-card fs-member-detail');
 assert.equal(panel.children.length,1);assert.equal(panel.children[0].tag,'summary');assert.equal(panel.children[0].textContent,'Evidence');assert.equal(panel.children[0].className,'sx-caption');
 assert.equal(panel.open,undefined);assert.deepEqual(panel.attrs,{});assert.equal(panel.ontoggle,undefined);
 const child=make('div','Caller-owned content',panel);panel.open=true;panel.hidden=false;panel.ontoggle=()=>42;
 assert.equal(panel.children[1],child);assert.equal(panel.ontoggle(),42);assert.equal(panel.open,true);
 const plain=render(root,'History');assert.equal(plain.className,'');assert.equal(plain.children[0].className,'');
});
test('production collapsible panels use shared native detail construction without implicit expansion',()=>{
 assert.equal((src.match(/\bfsDetailPanel\(/g)||[]).length,67);
});
test('shared table construction keeps native table hierarchy, legacy classes and scoped column labels',()=>{
 const table=new Function('make',segment('fsWorkspaceTable')+'\n;return fsWorkspaceTable')(make);
 const header=new Function('make',segment('fsTableHead')+'\n;return fsTableHead')(make);
 const cell=new Function('make',segment('fsColumnHeader')+'\n;return fsColumnHeader')(make);
 const host=make('div'),grid=table(host,'fs-roster-table fs-wide-table'),head=header(grid),name=cell(head,'Member','sx-caption'),score=cell(head,'Score');
 assert.equal(host.children[0],grid);assert.equal(grid.tag,'table');assert.equal(grid.className,'fs-workspace-table fs-roster-table fs-wide-table');
 assert.equal(grid.children[0].tag,'thead');assert.equal(grid.children[0].children[0],head);assert.equal(head.tag,'tr');
 assert.deepEqual(head.children,[name,score]);assert.equal(name.tag,'th');assert.equal(name.scope,'col');assert.equal(score.scope,'col');assert.equal(name.className,'sx-caption');assert.equal(score.textContent,'Score');
 assert.equal(table(host).className,'fs-workspace-table');
});
test('ordinary production tables reuse shared factory and semantic header constructors; specialised heatmap remains separate',()=>{
 assert.equal((src.match(/\bfsWorkspaceTable\(/g)||[]).length,21);
 assert.equal((src.match(/\bfsTableHead\(/g)||[]).length,21);
 assert.equal((src.match(/\bfsColumnHeader\(/g)||[]).length,11);
 assert.ok(src.includes("make('table',null,wrap,'fs-scout-heatmap')"));
});
test('table sort state uses a consistent arrow and semantic direction without replacing the action',()=>{
 const paint=new Function(segment('fsPaintTableSort')+'\n;return fsPaintTableSort')();
 const th=make('th'),action=()=>42,b=button('Score',th,action);
 paint(th,b,'Score',true,true);assert.equal(b.textContent,'Score \u2191');assert.equal(th.attrs['aria-sort'],'ascending');
 paint(th,b,'Score',true,false);assert.equal(b.textContent,'Score \u2193');assert.equal(th.attrs['aria-sort'],'descending');
 paint(th,b,'Score',false,false);assert.equal(b.textContent,'Score');assert.equal(th.attrs['aria-sort'],'none');
 assert.equal(b.onclick,action);assert.equal(th.children[0],b);
});
test('common heading and table control markers preserve semantic content and actions',()=>{
 const heading=new Function('make',segment('fsHeadingRow')+'\n;return fsHeadingRow')(make);
 const mark=new Function(segment('fsMarkTableControls')+'\n;return fsMarkTableControls')();
 const root=make('div'),row=heading(root,'Evidence','h3','sx-row');assert.equal(row.dataset.fsUiHeading,'true');assert.equal(row.children[0].tag,'h3');
 const group=make('div',null,root,'sx-tabs'),b=button('Filter',group,()=>42);
 assert.equal(mark(group),group);assert.equal(group.dataset.fsTableControls,'true');assert.equal(group.className,'sx-tabs');assert.equal(b.onclick(),42);
});
test('shared load-more uses actual page size and does not render or trigger actions at the end',()=>{
 const more=new Function('make','button',segment('fsMoreRows')+'\n;return fsMoreRows')(make,button);
 const host=make('div');let clicked=0;const fn=()=>clicked++;
 more(host,42,20,fn,20);assert.equal(host.children[0].children[0].textContent,'Showing 20 of 42');assert.equal(host.children[0].children[1].textContent,'Show 20 more');
 more(host,42,40,fn,20);assert.equal(host.children[1].children[1].textContent,'Show 2 more');more(host,42,42,fn,20);assert.equal(host.children.length,2);assert.equal(clicked,0);host.children[0].children[1].onclick();assert.equal(clicked,1);
});
test('neutral surface factory preserves the original tag and class without assigning interaction or tone',()=>{
 const surface=new Function('make',segment('fsSurfaceCard')+'\n;return fsSurfaceCard')(make),root=make('div');
 for(const tag of ['div','section','article']){const c=surface(root,tag);assert.equal(c,root.children.at(-1));assert.equal(c.tag,tag);assert.equal(c.className,'sx-card');assert.equal(c.textContent,null);assert.equal(c.onclick,undefined);assert.deepEqual(c.dataset,{});}
 assert.equal(surface(root).tag,'div');
});
test('shared stroke icon factory preserves exact accessible decorative SVG properties and stroke weights',()=>{
 const doc={createElementNS(ns,tag){return {...make(tag),ns,append(n){this.children.push(n);}};}};
 const render=new Function('document',segment('fsStrokeIcon')+'\n;return fsStrokeIcon')(doc);
 for(const [cls,weight] of [['fs-nav-icon','1.7'],['fs-control-icon','1.8']]){
  const icon=render('M4 4v16',cls,weight),line=icon.children[0];
  assert.equal(icon.ns,'http://www.w3.org/2000/svg');assert.equal(icon.tag,'svg');assert.deepEqual(icon.attrs,{viewBox:'0 0 24 24','aria-hidden':'true',class:cls});
  assert.equal(line.tag,'path');assert.deepEqual(line.attrs,{d:'M4 4v16',fill:'none',stroke:'currentColor','stroke-width':weight,'stroke-linecap':'round','stroke-linejoin':'round'});
 }
});
test('shared action markers retain the original callback and class',()=>{
 const group=new Function('make',segment('fsActionGroup')+'\n;return fsActionGroup')(make),action=new Function('button','fsControlIcon',segment('fsActionButton')+'\n;return fsActionButton')(button,()=>{});
 const root=make('div'),row=group(root);assert.equal(row.dataset.fsUiActionGroup,'true');assert.equal(row.className,'sx-tabs');
 const fn=()=>42,b=action(row,'Retry',fn,{classes:'sx-primary'});assert.equal(b.dataset.fsUiAction,'true');assert.equal(b.className,'sx-primary');assert.equal(b.onclick,fn);
});
test('production ordinary surfaces use shared construction and both decorative icon paths reuse the stroke factory',()=>{
 assert.equal((src.match(/\bfsSurfaceCard\(/g)||[]).length,94);
 assert.equal((src.match(/\bfsStrokeIcon\(/g)||[]).length,3);
});
test('shared native progress preserves caller-owned readings and unknown state',()=>{
 const create=new Function('make',src.match(/^function fsProgressBar\(parent\)\{[^\n]+\}$/m)[0]+'\n;return fsProgressBar')(make);
 const root=make('div'),p=create(root);
 assert.equal(root.children[0],p);assert.equal(p.tag,'progress');assert.equal(p.className,'fs-progress-bar');
 assert.equal(p.value,undefined);assert.equal(p.max,undefined);assert.equal(p.hidden,undefined);
 p.max=8;p.value=0;p.hidden=true;p.setAttribute('aria-label','Recorded rewards');
 assert.equal(p.value,0);assert.equal(p.hidden,true);assert.equal(p.attrs['aria-label'],'Recorded rewards');
});
test('shared scan containers retain original tags, classes, child order and evidence',()=>{
 const scan=new Function('make',segment('fsScanSurface')+'\n;return fsScanSurface')(make);
 const root=make('div'),list=scan(root,'fs-scan-list'),row=scan(list,'sx-card fs-scan-player','details');
 assert.equal(list.tag,'div');assert.equal(row.tag,'details');assert.equal(row.className,'sx-card fs-scan-player');
 row.open=true;row.style.setProperty('--fs-scan-colour','#fbbf24');row.dataset.scanState='unknown';
 const title=scan(row,'fs-scan-title'),name=make('a','Member',title),value=make('strong','Unknown',title);
 assert.deepEqual(title.children,[name,value]);assert.equal(row.open,true);assert.equal(row.dataset.scanState,'unknown');assert.equal(row.style['--fs-scan-colour'],'#fbbf24');
 assert.deepEqual(root.children,[list]);assert.deepEqual(list.children,[row]);
});
test('overlay heading and result preserve dismissal, accessible heading and caller-owned action',()=>{
 const heading=new Function('make','button',segment('fsOverlayHeading')+'\n;return fsOverlayHeading')(make,button);
 const result=new Function('make','button',segment('fsOverlayResult')+'\n;return fsOverlayResult')(make,button);
 const root=make('div'),h=heading(root,'All tools',()=>42);
 assert.equal(h.heading.attrs.role,'heading');assert.equal(h.heading.attrs['aria-level'],'2');assert.equal(h.close.textContent,'Close');assert.equal(h.close.onclick(),42);
 const row=result(root,'Member name','Record / Current workspace',()=>17);row.dataset.fsUiResult='key';row.setAttribute('aria-current','page');
 assert.equal(row.className,'fs-ui-result');assert.equal(row.onclick(),17);assert.deepEqual(row.children.map(n=>[n.tag,n.textContent]),[['strong','Member name'],['small','Record / Current workspace']]);assert.equal(row.attrs['aria-current'],'page');
});
test('overlay notices and notification cards preserve exact copy, status and priority',()=>{
 const feedback=new Function('make',segment('fsOverlayFeedback')+'\n;return fsOverlayFeedback')(make);
 const card=new Function('make',src.match(/function fsNotificationCard\([\s\S]*?\n\}/)[0]+'\n;return fsNotificationCard')(make);
 const root=make('div'),loading=feedback(root,'Saving'),failure=feedback(root,'Unavailable','sx-warn',true);
 assert.deepEqual(loading.attrs,{role:'status','aria-live':'polite'});assert.deepEqual(failure.attrs,{role:'alert','aria-live':'assertive'});
 const note=card(root,'Title','Unread / Priority','Line one\nLine two',false,true);
 assert.equal(note.tag,'section');assert.equal(note.className,'sx-card fs-notification-card');assert.deepEqual(note.dataset,{read:'false',priority:'true'});assert.equal(note.children[2].textContent,'Line one\nLine two');assert.match(note.children[2].style.cssText,/white-space:pre-wrap/);
});
test('workspace palette has one effective scoped token declaration, with no historical redeclarations',()=>{
 const styles=[...src.matchAll(/fsUiTypography\.textContent\s*\+?=\s*("(?:\\.|[^"\\])*")/g)].map(m=>JSON.parse(m[1])).join('\n');
 const expected={'--fs-polish-bg':'#101014','--fs-polish-surface':'#19191f','--fs-polish-raised':'#24232b','--fs-polish-border':'#3c3945','--fs-polish-accent':'#cbbaff','--fs-polish-active':'#322744','--fs-type-title':'#f5f3fa','--fs-type-body':'#e5e2eb','--fs-type-muted':'#c1bdcc','--fs-type-divider':'#35343e','--fs-type-accent':'var(--fs-polish-accent)'};
 for(const [name,value] of Object.entries(expected)){
  const declarations=[...styles.matchAll(new RegExp(name+':([^;]+);','g'))];
  assert.equal(declarations.length,1,name);assert.equal(declarations[0][1],value);
 }
 assert.match(styles,/#factionstaxx-root\[data-open=true\] \.sx-panel \{\s*\/\* Canonical workspace tokens/);
 assert.match(styles,/#factionstaxx-profile-intel[^{}]*\{[^{}]*var\(--fs-type-muted,#c1bdcc\)/);
});
test('workspace spacing, radius, typography and touch tokens have one scoped owner',()=>{
 const styles=[...src.matchAll(/fsUiTypography\.textContent\s*\+?=\s*("(?:\\.|[^"\\])*")/g)].map(m=>JSON.parse(m[1])).join('\n');
 const expected=Object.fromEntries([...([4,6,8,10,12,16].map(n=>['--fs-space-'+n,n+'px'])),...([6,8,10,12].map(n=>['--fs-radius-'+n,n+'px'])),...([11,12,13,14,15,16,18,20].map(n=>['--fs-font-'+n,n+'px'])),['--fs-line-135','1.35'],['--fs-line-140','1.4'],['--fs-line-145','1.45'],['--fs-line-150','1.5'],['--fs-touch-min','44px']]);
 for(const [name,value] of Object.entries(expected)){
  const declarations=[...styles.matchAll(new RegExp(name+':([^;]+);','g'))];
  assert.equal(declarations.length,1,name);assert.equal(declarations[0][1],value);
  assert.ok(styles.includes('var('+name+')'),name+' is used');
 }
 // CSS custom properties cannot set media-query conditions. Existing responsive cutoffs remain literal.
 for(const n of [320,360,380,559,560,719,720,760])assert.match(styles,new RegExp('@media\\((?:min|max)-width:'+n+'px\\)'));
 assert.doesNotMatch(styles,/@media\([^{}]*var\(--fs-/);
 for(const n of [560,720])assert.ok(styles.includes('@media(max-width:'+(n-1)+'px), not all and (min-width:'+n+'px)'));
 const skin=[...src.matchAll(/fsUiSkin\.textContent\s*\+?=\s*("(?:\\.|[^"\\])*")/g)].map(m=>JSON.parse(m[1])).join('\n');
 assert.ok(skin.includes('@media(max-width:759px), not all and (min-width:760px)'));
});
test('workspace overlay replacement and dismissal restore focus without opening another modal',()=>{
 const doc={activeElement:null},root={children:[]},panel={hidden:false};
 function node(tag,text,parent,cls){
  const n=make(tag,text,parent,cls);n.isConnected=true;n.focus=()=>{doc.activeElement=n;};n.remove=()=>{n.isConnected=false;};return n;
 }
 const control=(label,parent,fn,cls)=>{const b=node('button',label,parent,cls);b.onclick=fn;return b;};
 const openClose=new Function('make','button','document','featureTabs','panel',
  'let fsUiOverlay=null,fsUiOverlayReturn=null;\n'+segment('fsUiOpenOverlay')+'\n'+segment('fsOverlayHeading')+'\n'+segment('fsUiCloseOverlay')+'\n;return {open:fsUiOpenOverlay,close:fsUiCloseOverlay};')(node,control,doc,root,panel);
 const origin=node('button','All tools',root);origin.focus();
 const first=openClose.open('All tools');assert.equal(first.attrs.role,'region');assert.equal(first.attrs['aria-label'],'All tools');assert.equal(doc.activeElement.textContent,'Close');
 const next=openClose.open('Member preview');assert.equal(first.isConnected,false);assert.equal(next.attrs['aria-label'],'Member preview');assert.equal(doc.activeElement.textContent,'Close');
 assert.equal(openClose.close(),true);assert.equal(next.isConnected,false);assert.equal(doc.activeElement,origin);assert.equal(openClose.close(),false);
 origin.focus();openClose.open('Notification Centre');const close=doc.activeElement;openClose.close(false);assert.equal(doc.activeElement,close);
});
