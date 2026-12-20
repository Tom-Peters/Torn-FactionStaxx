fsDsInstall();fsDsInstallWorkspaceStyles(document);fsGymInstallLocalStyles(document);
console.info('[FactionStaxx '+fsVersion+'] Launcher mounted; restoring connection.');
fsGymShellReady=true;fsSyncNativeGymToolbar();fsNotifySharedGymSummary();
void fsCacheStorage.init();void resumeOrRecognize();
window.addEventListener('pagehide',()=>{fsApiHistory.flush();void fsCacheStorage.flush();});
