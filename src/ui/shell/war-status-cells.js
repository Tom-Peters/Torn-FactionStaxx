function setWarBarCell(key,label,value,hidden=false){
 const cell=barValues[key].parentElement;cell.hidden=hidden;cell.querySelector('.fs-top-label').textContent=label;cell.setAttribute('aria-label',label);barValues[key].textContent=value;
}
function restoreNormalBar(){
 fsNavMark.hidden=true;fsWarCompetitionPosition.hidden=true;
 if(!barData.classList.contains('fs-war-bar'))return;
 barData.classList.remove('fs-war-bar');fsLiveWarStrip.hidden=true;fsChainCell.hidden=true;fsFinishCell.hidden=true;barHost.classList.remove('fs-active-war');fsWarDetails.hidden=true;
 setWarBarCell('drug','Drug cooldown','\u2014');setWarBarCell('objectives','Objectives','\u2014');setWarBarCell('reset','Daily reset','\u2014');
}
