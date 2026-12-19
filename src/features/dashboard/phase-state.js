function fsUiPhaseTiming(w=verified?.war,now=Date.now()){
 const mode=warMode(w,now);
 if((mode==='preparing'||mode==='stacking')&&Number.isFinite(w.startAt))return w.startAt>now?'War starts in '+warTime(w.startAt,now):'Scheduled start passed; awaiting verified phase';
 if(mode==='war')return 'Active ranked war'+(w.opponentName?' / '+w.opponentName:'');
 const eventMode=fsChristmasDisplayMode(now,w),other=fsOtherActiveEvent(now,w);if(eventMode==='event')return 'Christmas Town | '+fsChristmasIndividualTiming(fsSeasonalContext(now));if(other)return other.name+' | '+fsPersonalEventTiming(other,now);if(eventMode==='preview')return 'Christmas Town | '+fsChristmasPersonalCountdown(fsSeasonalContext(now))+' | Normal faction plan remains in effect';
 return phaseCountdown(w?.next,now)||'No scheduled phase change verified';
}
function fsUiTickPhase(){
 if(!fsUiValid()||!fsUiRoute)return false;
 const key=fsUiPhaseKey();
 if(fsUiPhaseSeen===key){if(fsUiRoute.key==='@home'&&typeof fsPaintHomeTraining==='function')fsPaintHomeTraining();const timing=featureBody.querySelector('[data-fs-ui-phase-timing]');if(timing){const value=fsUiPhaseTiming();if(timing.textContent!==value)timing.textContent=value;}return false;}
 fsUiPruneRoutes();
 if(!fsUiRouteAllowed(fsUiRoute)){
  void fsUiGo(fsUiLanding(null),true);return true;
 }
 if(fsUiRoute.key==='@war'||fsUiRoute.key==='@home'){void fsUiGo(fsUiSnapshot(),true);return true;}
 // Keep the current workspace and its filters; only refresh the navigation.
 fsUiPaintNav();return false;
}
