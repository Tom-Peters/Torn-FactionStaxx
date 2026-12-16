function mobileTableWrap(parent,label){
 const hint=make('p','Swipe or scroll across for all columns.',parent,'sx-caption fs-table-swipe');
 const wrap=make('div',null,parent,'fs-table-scroll');wrap.style.overflowX='auto';wrap.style.maxWidth='100%';wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label',label);return wrap;
}

function fsWorkspaceTable(parent,classes){
 return make('table',null,parent,classes?'fs-workspace-table '+classes:'fs-workspace-table');
}
function fsTableHead(table){
 return make('tr',null,make('thead',null,table));
}
function fsColumnHeader(parent,label,classes){
 const cell=make('th',label,parent,classes);cell.scope='col';return cell;
}

// Shared visual and accessible table-sort state. The caller retains the comparator and click handler.
function fsPaintTableSort(header,control,label,active,ascending){
 control.textContent=label+(active?(ascending?' \u2191':' \u2193'):'');
 header.setAttribute('aria-sort',active?(ascending?'ascending':'descending'):'none');
}
function fsMarkTableControls(group){group.dataset.fsTableControls='true';return group;}
