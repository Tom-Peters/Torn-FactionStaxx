fsDsInstall();fsDsInstallWorkspaceStyles(document);fsGymInstallLocalStyles(document);
console.info('[FactionStaxx '+fsVersion+'] Launcher mounted; restoring connection.');
fsLocalTopBarShellReady=true;fsGymShellReady=true;fsLocalTopBarPaint();fsSyncNativeGymToolbar();fsNotifySharedGymSummary();
if(fsLocalTopBarOpenRequested)open(true);
void fsCacheStorage.init();void resumeOrRecognize();
window.addEventListener('pagehide',()=>{fsApiHistory.flush();void fsCacheStorage.flush();});
