function mobileTableWrap(parent,label){
 const hint=make('p','Swipe or scroll across for all columns.',parent,'sx-caption fs-table-swipe');
 const wrap=make('div',null,parent,'fs-table-scroll');wrap.style.overflowX='auto';wrap.style.maxWidth='100%';wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label',label);return wrap;
}
