function fsUiRecord(r,restore){
 if(!restore){const old=fsUiSnapshot();if(old&&!fsUiSame(old,r)){fsUiStack.push(old);if(fsUiStack.length>40)fsUiStack.shift()}}
 fsUiRoute={key:r.key,id:r.id??null,tab:r.tab??null,...(r.key==='@war'?{warContext:fsUiWarContext()}: {})};
 if(r.key!=='@home')fsUiRecent=[fsUiRoute,...fsUiRecent.filter(x=>!fsUiSame(x,fsUiRoute))].slice(0,12);
}
