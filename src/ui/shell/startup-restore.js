fsDsInstall();fsDsInstallWorkspaceStyles(document);
console.info('[FactionStaxx '+fsVersion+'] Launcher mounted; restoring connection.');
void fsCacheStorage.init();void resumeOrRecognize();
window.addEventListener('pagehide',()=>{fsApiHistory.flush();void fsCacheStorage.flush();});
