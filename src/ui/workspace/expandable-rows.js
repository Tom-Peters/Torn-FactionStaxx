function fsCaptureRows(host,expanded){for(const el of host.querySelectorAll('details[data-player]')){const id=Number(el.dataset.player);if(el.open)expanded.add(id);else expanded.delete(id);}}
function fsRememberRow(card,id,expanded){card.dataset.player=String(id);card.open=expanded.has(id);card.addEventListener('toggle',()=>{if(!card.isConnected)return;if(card.open)expanded.add(id);else expanded.delete(id);});}
function fsMoreRows(host,total,limit,action,step=25){if(total<=limit)return;const row=make('div',null,host,'fs-more-rows');make('span','Showing '+Math.min(limit,total)+' of '+total,row,'sx-caption');button('Show '+Math.min(step,total-limit)+' more',row,action);}
function fsLazyDetails(card,fresh,render){
 let built=false;const build=()=>{if(built||!card.open||!card.isConnected||!fresh())return;built=true;render();};
 card.addEventListener('toggle',build);if(card.open)queueMicrotask(build);
}

function fsDetailPanel(parent,label,classes,summaryClasses){
 const panel=make('details',null,parent,classes);make('summary',label,panel,summaryClasses);return panel;
}
