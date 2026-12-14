const fsMotionKey='factionstaxx-animations-on';
let fsMotionEnabled=true;
try{fsMotionEnabled=localStorage.getItem(fsMotionKey)!=='0';}catch{}
function fsApplyMotionPreference(){
 document.documentElement.toggleAttribute('data-factionstaxx-motion-off',!fsMotionEnabled);
}
function fsSetMotionPreference(enabled){
 fsMotionEnabled=enabled===true;fsApplyMotionPreference();
 try{localStorage.setItem(fsMotionKey,fsMotionEnabled?'1':'0');return true;}catch{return false;}
}
fsApplyMotionPreference();
