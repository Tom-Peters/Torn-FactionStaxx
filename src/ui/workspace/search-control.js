function fsSearchControl(input){
 const parent=input.parentElement;if(!parent)return;
 if(!input.getAttribute('aria-label'))input.setAttribute('aria-label',input.placeholder||'Search');
 const wrap=make('div',null,parent,'fs-search-control');parent.insertBefore(wrap,input);wrap.append(input);fsControlIcon(wrap,'search');
 const clear=button('Clear',wrap,()=>{if(input.disabled)return;input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));input.focus()});clear.setAttribute('aria-label','Clear '+(input.getAttribute('aria-label')||'search').toLowerCase());
 const update=()=>{clear.hidden=!input.value;clear.disabled=input.disabled;};input.addEventListener('input',update);update();
 return {wrap,update};
}
