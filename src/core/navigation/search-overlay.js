function fsUiSearch(){
 if(!fsUiValid())return;
 const o=fsUiOpenOverlay('All tools'),current=fsUiSnapshot();
 if(fsUiRouteAllowed(current)){const context=make('p',null,o,'fs-ui-directory-context');make('span','Current workspace',context);make('strong',fsUiName(current),context);}
 const input=make('input',null,o,'fs-ui-directory-search');input.type='search';input.placeholder='Search tools, members or reports';input.setAttribute('aria-label','Search FactionStaxx');
 fsSearchControl(input);const note=make('p','',o,'sx-caption'),results=make('div',null,o,'fs-ui-directory-results');note.hidden=true;results.setAttribute('aria-live','polite');
 const live=()=>fsUiOverlay===o&&o.isConnected&&fsUiValid()&&fsUiOwner===accessSignature(verified)+'|'+connectionEpoch;
 function draw(){
  if(!live())return;const focused=results.contains(document.activeElement)?document.activeElement.closest('button[data-fs-ui-result]')?.dataset.fsUiResult:null;results.replaceChildren();const q=input.value.trim();note.hidden=!q;if(!q){fsUiDrawDirectory(results,o);if(focused){const target=[...results.querySelectorAll('button[data-fs-ui-result]')].find(b=>b.dataset.fsUiResult===focused);(target||input).focus({preventScroll:true});}return;}const rows=fsUiSearchMatches(q);
  make('p',rows.length+' '+(rows.length===1?'match':'matches')+(pending?' - checking records':''),results,'sx-caption fs-ui-result-count');
  for(const r of rows.slice(0,30)){
   const b=button(null,results,()=>{if(!live()||!fsUiRouteAllowed(r))return;if(fsUiSame(fsUiSnapshot(),r)){fsUiCloseOverlay();return;}void fsUiGo(r)},'fs-ui-result');
   b.dataset.fsUiResult=JSON.stringify([r.key,r.id??null,r.tab??null]);const active=fsUiSame(current,r);if(active)b.setAttribute('aria-current','page');make('strong',r.label||fsUiName(r),b);make('small',fsUiGroup(r.key)+(r.id!=null?' / Record':' / Tool')+(active?' / Current workspace':''),b,'sx-caption');
  }
  if(!rows.length){if(q&&pending)fsUiStatus(results,'loading','Checking available records','More results may appear when the authorised lookup completes.');else fsUiStatus(results,'empty',q?'No matches':'No recent pages',q?'Try a player ID, shorter name or another search term.':'Search to find a tool or record.');}
  if(rows.length>30)make('p','Showing 30 of '+rows.length+'. Refine your search to narrow results.',results,'sx-caption');
  if(focused){const target=[...results.querySelectorAll('button[data-fs-ui-result]')].find(b=>b.dataset.fsUiResult===focused);(target||input).focus({preventScroll:true});}
 }
 let requested=false,pending=false;input.oninput=()=>{if(!requested&&input.value.trim().length>=2){requested=true;pending=true;fsUiLoadSearchRecords(live,()=>{pending=false;draw();},note);}draw();};draw();input.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key==='ArrowDown')&&live()){const first=results.querySelector('button');if(first){e.preventDefault();if(e.key==='Enter')first.click();else first.focus();}}});results.addEventListener('keydown',e=>{if(!live()||!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;const buttons=[...results.querySelectorAll('button[data-fs-ui-result]')],index=buttons.indexOf(document.activeElement);if(index<0)return;e.preventDefault();if(e.key==='ArrowUp'&&index===0){input.focus();return;}const next=e.key==='Home'?0:e.key==='End'?buttons.length-1:Math.max(0,Math.min(buttons.length-1,index+(e.key==='ArrowDown'?1:-1)));buttons[next]?.focus();});
}

