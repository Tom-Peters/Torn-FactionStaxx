// BEGIN CHRISTMAS READINESS
function fsCtReadiness(input){
 const game=fsChristmasGamePrefs(input?.game),radar=fsCtRadarPrefs(input?.radar);
 const active=input?.phase==='active'||input?.phase==='ending',confirmed=input?.confirmed===true;
 const local=input?.local==='available'?'Available':input?.local==='unavailable'?'Unavailable':'Not checked';
 const mode=input?.war===true?'Paused for ranked war':!confirmed?'Awaiting confirmed event dates':!active?'Outside active event':input?.access!==true?'Seasonal access unavailable':'Event window active';
 return {mode,gameCount:Object.values(game).filter(Boolean).length,radarCount:Object.values(radar.groups).filter(Boolean).length,notice:radar.notice,priority:radar.priority,rows:[
  ['Calendar',confirmed?'Confirmed dates':'Unconfirmed'],
  ['Seasonal access',input?.access===true?'Allowed':'Unavailable'],
  ['Local preferences',local],
  ['Foreground Christmas page',input?.page===true&&input?.foreground===true?'Open and focused':'Not in focused Christmas page'],
  ['API key',input?.key===true?'Present; permissions not checked':'Not available'],
  ['Map and marker compatibility','Live validation required'],
  ['Automatic reward extraction','Disabled - evidence schema unverified'],
  ['Shared price service','Not checked by diagnostics'],
  ['Faction earnings scoring','Preview only - not connected'],
  ['Automatic gameplay','Not provided']
 ]};
}
function renderChristmasReadiness(parent,fresh){
 const member=verified?.id,year=fsSeasonalContext().event.year;
 const current=()=>fsSeasonalOwnerCurrent(fresh,member,year);
 const card=make('details',null,parent,'sx-card fs-christmas-readiness');
 make('summary','Christmas settings & readiness',card);
 make('p','Read-only checks of local configuration and event state. No API requests, game data scans or compatibility claims. Refresh after changing settings.',card,'sx-caption');
 const summary=make('strong',null,card),rows=make('div',null,card);
 function draw(){
  const context=fsSeasonalContext();let game=null,radar=null,local='available';
  try{game=JSON.parse(localStorage.getItem('factionstaxx-christmas-game-prefs-v1:'+member+':'+year)||'null');radar=JSON.parse(localStorage.getItem('factionstaxx-christmas-radar-prefs-v1:'+member+':'+year)||'null');}catch{local='unavailable';}
  const report=fsCtReadiness({game,radar,phase:context.phase,confirmed:context.event.confirmed,war:warWorkspaceActive(),access:allowedFeature('seasonal'),page:location.pathname==='/christmas_town.php',foreground:!document.hidden&&document.hasFocus(),key:validApiKey(PDA_KEY),local});
  summary.textContent=report.mode;rows.replaceChildren();
  const grid=make('div',null,rows,'sx-grid');
  for(const [label,value] of [['Game previews enabled',report.gameCount+'/7'],['Radar categories enabled',report.radarCount+'/5'],['Priority notice',report.notice?'On':'Off']]){
   fsPlainMetricValue(grid,label,value,'');
  }
  for(const [label,value] of report.rows){
   const line=make('div',null,rows,'sx-row');line.style.cssText='display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px;padding:5px 0;border-top:1px solid var(--sx-border)';
   make('span',label,line);make('small',value,line,'sx-caption');
  }
 }
 fsTouchButton('Refresh readiness',card,e=>{if(e.isTrusted&&current())draw();});
 card.addEventListener('toggle',()=>{if(card.open&&current())draw();});
 draw();
}
// END CHRISTMAS READINESS
function renderChristmasManualAssistant(parent,fresh,contextOptions=null){
 const card=make('section',null,parent,'sx-card fs-christmas-manual');
 card.style.cssText='display:grid;gap:8px;padding:10px;border:1px solid #477e70;border-radius:10px';
 make('p',contextOptions?.overlay?'Manual helpers. Verify current rules; nothing is submitted to Torn.':'Manual tools only. Historical mechanics; verify current game rules and clues. Nothing is submitted to Torn.',card,'sx-caption');
 function reveal(detail){
  detail.querySelector('summary')?.focus({preventScroll:true});
  const scroll=contextOptions?.overlay===true?card.closest('#fs-ct-overlay-content'):null;
  if(scroll){const top=detail.getBoundingClientRect().top-scroll.getBoundingClientRect().top;scroll.scrollTop+=top-4;}
  else detail.scrollIntoView({block:'nearest'});
 }
 const nav=make('div',null,card);nav.setAttribute('aria-label','Manual tool shortcuts');nav.setAttribute('role','group');nav.style.cssText='display:grid;gap:4px;min-width:0';
 make('small','Chest, keys & routes',nav,'sx-caption');
 const basicNav=make('div',null,nav);basicNav.style.cssText='display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px';
 const gameHeader=make('div',null,nav,'sx-row');gameHeader.style.cssText='display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px';
 const gameCount=make('strong','Mini-game helpers',gameHeader);
 const gameNav=make('div',null,nav);gameNav.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,100px),1fr));gap:4px';
 const gameEmpty=make('p','No optional helpers enabled. Configure only after checking current rules.',nav,'sx-caption');
 const chest=make('details',null,card);chest.classList.add('fs-ct-chest-panel');chest.open=true;make('summary','Combination chest calculator',chest);
 const member=verified.id,year=fsSeasonalContext().event.year,state=fsChristmasScratchpad(member,year);
 const active=()=>fsSeasonalOwnerCurrent(fresh,member,year);
 const history=state.history;const guess=make('input',null,chest);guess.type='text';guess.inputMode='numeric';guess.maxLength=3;guess.placeholder='Your actual guess';guess.setAttribute('aria-label','Three distinct digits guessed');guess.style.width='100%';
 const colours=make('div',null,chest);colours.classList.add('fs-ct-chest-clues');colours.style.cssText='display:grid;gap:5px;margin:6px 0';
 const selects=[],clueButtons=[],digitLabels=[];
 const clueOptions=[['G','Correct','#166534'],['O','Misplaced','#92400e'],['R','Absent','#991b1b']];
 for(let i=0;i<3;i++){
  const line=make('div',null,colours);line.style.cssText='display:grid;grid-template-columns:36px repeat(3,minmax(0,1fr));gap:4px;align-items:center';
  const label=make('span','Digit '+(i+1),line,'sx-caption');digitLabels.push(label);
  const select=make('select',null,line);select.hidden=true;select.style.display='none';select.setAttribute('aria-label','Clue for digit '+(i+1));
  for(const [v,t] of [['','Choose'],...clueOptions]){const opt=make('option',t,select);opt.value=v;}
  selects.push(select);const buttons=[];
  for(const [v,t,colour] of clueOptions){
   const b=button(t,line,()=>{if(!active())return;select.value=select.value===v?'':v;rememberDraft();paintClues()});
   b.style.cssText='min-height:44px;padding:4px 2px;white-space:normal;font-size:11px;color:#fff;background:'+colour;
   b.setAttribute('aria-label','Digit '+(i+1)+': '+t);buttons.push([v,b]);
  }
  clueButtons.push(buttons);
 }
 function paintClues(){
  for(let i=0;i<3;i++){
   digitLabels[i].textContent=guess.value[i]?'#'+(i+1)+': '+guess.value[i]:'#'+(i+1);
   for(const [v,b] of clueButtons[i]){const on=selects[i].value===v;b.setAttribute('aria-pressed',String(on));b.style.outline=on?'2px solid #fff':'none';b.style.opacity=on?'1':'.7';}
  }
 }
 function restoreDraft(){guess.value=state.guess;for(let i=0;i<3;i++)selects[i].value=state.clues[i];paintClues()}
 function rememberDraft(){if(active()){state.guess=guess.value;state.clues=selects.map(s=>s.value);paintClues()}}
 guess.oninput=rememberDraft;for(const select of selects)select.onchange=rememberDraft;
 restoreDraft();
 make('p','Clues and unfinished entries survive switching between this panel and the CT overlay on the same page. A page reload clears them. Choose New chest when moving to a different chest.',chest,'sx-caption');
 const controls=make('div',null,chest);controls.classList.add('fs-ct-chest-actions');controls.style.cssText='display:flex;flex-wrap:wrap;gap:4px';
 const status=fsStatusNotice(chest,null,'sx-status');
 chest.insertBefore(status,guess);
 const suggestion=button('Use suggested digits in calculator',chest,e=>{
  if(e?.isTrusted!==true||!active())return;
  const next=fsChestDraftSuggestion(state,fsChestSolve(history));if(!next)return;
  if(next.replaces&&!window.confirm('Replace unfinished calculator entry?'))return;
  if(!active())return;
  state.guess=next.guess;state.clues=next.clues;restoreDraft();note.textContent='Calculator only. Enter the actual guess in Torn yourself, then record its colours.';
 },'sx-primary');
 suggestion.style.cssText='width:100%;min-height:44px;margin:4px 0';chest.insertBefore(suggestion,guess);
 const candidates=make('p',null,chest,'sx-caption'),attempts=make('progress',null,chest),log=make('div',null,chest);
 attempts.max=4;attempts.setAttribute('aria-label','Recorded chest attempts');attempts.style.cssText='width:100%;height:8px;accent-color:#4ade80';
 const note=make('p',null,chest,'sx-caption');
 const add=button('Add actual clues',controls,()=>{
  if(!active())return;
  if(history.length>=4||history.some(h=>h.feedback==='GGG')||!fsChestValidGuess(guess.value)||selects.some(s=>!s.value)){note.textContent='Enter three different digits (1-9) and all three colours; maximum four attempts.';return}
  const entry={guess:guess.value,feedback:selects.map(s=>s.value).join('')};
  if(!fsChestSolve([...history,entry]).count){note.textContent='These clues conflict with earlier entries. Check or undo before recording.';return;}
  history.push(entry);
  fsChestClearDraft(state);restoreDraft();note.textContent='';draw();
 });
 const undo=button('Undo last',controls,()=>{if(!active())return;if((state.guess||state.clues.some(Boolean))&&!window.confirm('Replace unfinished calculator entry with the last recorded clues?'))return;if(!active())return;const last=history.pop();if(last){state.guess=last.guess;state.clues=[...last.feedback];restoreDraft()}note.textContent='';draw()});
 button('New chest',controls,()=>{if(!active())return;if((history.length||state.guess||state.clues.some(Boolean))&&!window.confirm('Clear these clues and start a different chest?'))return;fsChestReset(state);restoreDraft();note.textContent='';draw()});
 function draw(){
  const result=fsChestSolve(history),solved=history.some(h=>h.feedback==='GGG'),summary=fsChestAttemptSummary(history,result);
  attempts.value=history.length;
  const draft=fsChestDraftSuggestion(state,result);suggestion.hidden=!draft;suggestion.style.display=draft?'':'none';suggestion.textContent=draft?'Use '+draft.guess+' in calculator':'Use suggested digits in calculator';
  status.textContent=!result.count?'No matching codes. Check your entered clues.':solved?'Code confirmed by your clues.':history.length===4?'Four recorded attempts.':result.next?'Suggested manual guess: '+result.next:'No suggestion';
  candidates.textContent=summary.label+' | '+summary.left+' attempts left. '+summary.detail+(result.count&&result.count<=12?' Codes: '+result.candidates.join(', '):'');
  log.replaceChildren();for(const h of history){const row=make('div',null,log,'sx-row');row.style.cssText='display:flex;gap:5px;align-items:center;margin:4px 0';make('strong',h.guess,row);for(const c of h.feedback){const option=clueOptions.find(x=>x[0]===c);const tag=make('small',option?.[1]||'Unknown',row);tag.style.cssText='background:'+(option?.[2]||'#334155')+';color:#fff;padding:3px 5px;border-radius:4px';}}
  status.style.color=!result.count?'var(--sx-warn)':solved?'var(--sx-good)':'var(--sx-text)';
  add.disabled=history.length>=4||solved;undo.disabled=!history.length;
 }
 draw();
 const keys=make('details',null,card);keys.classList.add('fs-ct-key-panel');make('summary','Key matching (manual)',keys);
 for(const name of ['Bronze','Silver','Gold']){
  const line=make('div',null,keys,'sx-row'),label=make('label',name+' keys',line),input=make('input',null,label);input.type='number';input.min='0';input.max='999999';input.step='1';input.inputMode='numeric';input.style.cssText='width:85px;margin-left:4px';
  input.value=state.keys[name];const value=make('small',fsChristmasKeyStatus(input.value),line,'sx-caption');input.oninput=()=>{if(active()){state.keys[name]=input.value;value.textContent=fsChristmasKeyStatus(input.value)}};
 }
 const locations=make('details',null,card);locations.classList.add('fs-ct-location-panel');locations.dataset.ctToolDestination='locations';make('summary','Historical game locations',locations);
 make('p','Official Christmas Town map only; coordinates may change in 2026. Walk manually.',locations,'sx-caption');
 renderChristmasSavedRoutes(locations,active,member,year);
 renderChristmasLocationDirectory(locations,active);
 renderChristmasCoordinateCatalogue(locations,active,member,year);
 const guide=make('a','Torn Wiki reference',locations);guide.href='https://wiki.torn.com/wiki/Christmas_Town';guide.target='_blank';guide.rel='noopener noreferrer';
 renderChristmasCoordinateGuide(locations,active);
 const prefKey='factionstaxx-christmas-game-prefs-v1:'+member+':'+year;
 const readPrefs=()=>{try{return fsChristmasGamePrefs(JSON.parse(localStorage.getItem(prefKey)||'null'))}catch{return fsChristmasGamePrefs(null)}};
 const enabled=key=>active()&&readPrefs()[key]===true;
 const settings=make('details',null,card);settings.dataset.ctToolDestination='games';make('summary','Configure game helpers',settings);
 fsTouchButton('Configure',gameHeader,()=>{if(!active())return;settings.open=true;reveal(settings);});
 make('p','Optional previews. Each helper starts off for this account and event year. Enable only after checking current Torn rules; 2026 compatibility is unverified. Settings stay on this device.',settings,'sx-caption');
 const settingNote=fsStatusNotice(settings,null);
 const games=renderChristmasWordGames(card,active,enabled);
 const garland=renderChristmasGarland(card,()=>enabled('garland'));
 const typo=renderChristmasTypocalypse(card,()=>enabled('typo')),visual=renderChristmasVisualGames(card,active,enabled);
 const tools=[['Chest',chest,null],['Keys',keys,null],['Locations',locations,null],['Word Fixer',games.word,'word',games.clearWord],['Hangman',games.hang,'hang',games.clearHang],['Garland',garland,'garland'],['Typocalypse',typo.detail,'typo',typo.clear],...visual.map(v=>[fsChristmasVisualModes[v.mode].title,v.detail,v.mode,v.clear])],buttons=[],checks=new Map();
 for(const [,detail,key] of tools)if(key){detail.classList.add('fs-ct-game-helper');if(key==='word'||key==='hang')detail.classList.add('fs-ct-word-helper');}
 settings.classList.add('fs-ct-game-settings');
 gameNav.classList.add('fs-ct-game-menu');
 function paintTabs(){for(const [b,d] of buttons){const on=d.open&&!d.hidden;b.setAttribute('aria-pressed',String(on));b.classList.toggle('sx-primary',on);}}
 function paintPrefs(){
  const prefs=readPrefs();
  for(const [b,d,key,clear] of buttons){
   const show=!key||prefs[key]===true;
   if(!show){d.open=false;clear?.();}
   d.hidden=b.hidden=!show;d.style.display=show?'':'none';b.style.display=show?'':'none';
  }
  for(const [key,input] of checks)input.checked=prefs[key]===true;
  const menu=fsChristmasGameMenu(prefs);gameCount.textContent='Mini-game helpers '+menu.enabled+'/'+menu.total;gameEmpty.hidden=menu.enabled>0;gameNav.hidden=menu.enabled===0;gameNav.style.display=menu.enabled?'grid':'none';
  paintTabs();
 }
 for(const [key,label] of fsChristmasGameDefs){
  const row=make('label',null,settings);row.style.cssText='display:flex;align-items:center;gap:8px;min-height:44px';
  const input=make('input',null,row);input.type='checkbox';make('span',label,row);checks.set(key,input);
  input.addEventListener('change',e=>{
   if(!e.isTrusted||!active()){paintPrefs();return;}
   const next=fsChristmasGamePrefChange(readPrefs(),key,input.checked);
   try{if(!next)throw Error('Invalid preference');localStorage.setItem(prefKey,JSON.stringify(next));settingNote.textContent='Saved on this device.';}
   catch{settingNote.textContent='Could not save helper settings.';}
   paintPrefs();
  });
 }
 for(const [label,detail,key,clear] of tools){
  const b=button(label,key?gameNav:basicNav,()=>{if(!active()||(key&&!enabled(key)))return;for(const [,d] of tools)d.open=d===detail;paintTabs();reveal(detail);});
  b.style.cssText='min-width:0;min-height:44px;white-space:normal;overflow-wrap:anywhere;padding:4px';buttons.push([b,detail,key,clear]);
  detail.addEventListener('toggle',()=>{if(!detail.open)clear?.();paintTabs();});
 }
 paintPrefs();
 if(contextOptions?.overlay===true){
  const contextCard=make('section',null,card,'sx-card');
  card.insertBefore(contextCard,nav);
  const hint=fsStatusNotice(contextCard,null);
  function showContext(key){
   const label=fsChristmasGameDefs.find(([id])=>id===key)?.[1];
   if(!active()||!label){hint.textContent='No unique visible game recognised. Choose a helper manually.';return;}
   if(!enabled(key)){hint.textContent='Recognised '+label+' on opening. Its helper is disabled; configure it below if appropriate.';return;}
   const target=tools.find(t=>t[2]===key)?.[1];
   if(!target||target.hidden)return;
   for(const [,d] of tools)d.open=d===target;
   paintTabs();
   hint.textContent='Recognised '+label+' from visible headings. Helper selected; no game action taken.';
   reveal(target);
  }
  const refresh=make('button','Recognise current game',contextCard);refresh.type='button';refresh.style.minHeight='44px';
  refresh.addEventListener('click',e=>{if(e.isTrusted&&active())showContext(fsChristmasReadGameContext(true));});
  showContext(contextOptions.initial);
 }
 make('p','Automatic highlighting and sound alerts remain disabled pending 2026 validation. The visible-loot preview is available in the CT overlay.',card,'sx-caption');
 return ()=>{games.clearWord();games.clearHang();typo.clear();for(const aid of visual)aid.clear();};
}
