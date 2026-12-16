 // A timer tick does not read the roster, reorder players or request data.
 function fsNativeClockStep(clock,now){
  const h=fsHospitalRadar({status:'hospital',until:clock.until},now);
  return {tier:h.tier,changed:h.tier!==clock.tier,text:clock.expanded&&h.seconds>0?'H '+fsLiveClock(h.seconds):h.text,title:h.seconds>0?'Hospital release in '+fsLiveClock(h.seconds)+(clock.source==='native'?' (native Torn timer)':clock.source==='last-api'?' (last confirmed API deadline; awaiting refresh)':' (API estimate)')+'; verify availability before acting':'Native Torn status; verify availability before acting'};
 }
 function fsTickNativeClocks(now){
  for(const [row,clock] of fsNativeClockRows){
   if(!row.isConnected||!clock.chip?.isConnected||fsCombatRows.get(row)!==clock.id)return true;
   const tick=fsNativeClockStep(clock,now);
   if(tick.changed)return true;
   if(!clock.blocked){if(clock.chip.textContent!==tick.text)clock.chip.textContent=tick.text;if(clock.chip.title!==tick.title)clock.chip.title=tick.title;}
  }
  if(fsNativeReleaseClock){const c=fsNativeReleaseClock,seconds=Math.ceil((c.until-now)/1000);if(!c.node.isConnected||seconds<=0)return true;const text='Next release: '+c.name+' | '+fsLiveClock(seconds);if(c.node.textContent!==text)c.node.textContent=text;}
  return false;
 }
 function fsTickNativeCombat(force=false){
  if(document.hidden||!fsCombatAllowed()||!fsCombatPref('native')||!/^\/factions\.php$/i.test(location.pathname)||!/^#\/war(?:\/|$)/i.test(location.hash||'')||document.getElementById('wsnw-toolbar')){fsNativeSignature='';if(fsNativeBar)fsClearNativeCombat();return;}
  const box=document.querySelector('.faction-war');if(!box){fsNativeSignature='';if(fsNativeBar)fsClearNativeCombat();return;}
  const signature=[...box.querySelectorAll('ul.members-list > li.enemy,ul.members-list > li.your')].map(row=>[row.getAttribute('data-player_id')||row.querySelector('a[href*="profiles.php" i]')?.getAttribute('href')||'',fsNativeConditionText(row),fsNativePresence(row),row.querySelector(':scope > .points')?.textContent||'',row.classList.contains('fsnw-enhanced')?'1':'0'].join(':')).sort().join('|');
  const now=Date.now();
  if(force||signature!==fsNativeSignature||now-fsNativePaintAt>=3000||fsTickNativeClocks(now)){fsNativeSignature=signature;fsSyncNativeCombat();return true;}
  return false;
 }
