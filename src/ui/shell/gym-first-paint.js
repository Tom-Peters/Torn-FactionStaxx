// Native gym first paint: local-only calculation before the heavier shell.
// Two animation frames let the browser paint before continuing initialization.
if(location.pathname==='/gym.php'&&!document.hidden&&barEnabled()&&statusBarAnchor()&&document.querySelector('#gymroot')){
 fsGymShellReady=false;
 fsDsInstall();fsDsInstallWorkspaceStyles(document);fsGymInstallLocalStyles(document);
 fsSyncNativeGymToolbar();
 await new Promise(resolve=>{let done=false;const finish=()=>{if(!done){done=true;resolve();}};setTimeout(finish,125);requestAnimationFrame(()=>requestAnimationFrame(finish));});
}
