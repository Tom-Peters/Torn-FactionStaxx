// Scan containers retain the caller's element, classes, ordering and action ownership.
function fsScanSurface(parent,classes,tag='div'){return make(tag,null,parent,classes);}
// Explicit presentation components: no truncation, inferred metrics or automatic rewriting of player text.
function fsUiExplain(parent,title,summary,items){
 const note=make('p',summary,parent,'sx-caption');
 const detail=make('details',null,parent,'fs-ui-explain');make('summary',title,detail);
 const list=make('ul',null,detail,'fs-readable-list');for(const item of items)make('li',item,list);
 return {note,detail};
}
function fsReadableNotes(parent,title,items){
 const section=make('section',null,parent,'fs-readable-notes');
 if(title)make('h4',title,section);
 const list=make('ul',null,section,'fs-readable-list');
 for(const item of items)make('li',String(item),list);
 return section;
}
function fsReadableMetrics(parent,items,classes='fs-readable-metrics'){
 const grid=make('dl',null,parent,classes);
 for(const [label,value,tone] of items){const cell=make('div',null,grid);make('dt',label,cell);make('dd',value,cell,tone||'');}
 return grid;
}
function fsFocusRow(parent,label,count,advice,priority=false){
 const item=make('section',null,parent,'fs-readable-focus');if(priority)item.dataset.priority='true';
 const row=make('div',null,item,'fs-readable-focus-head');make('strong',label,row);make('span',count,row,'sx-warn');make('p',advice,item);return item;
}
