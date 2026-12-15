function fsRestoreSelect(select,value){if([...select.options].some(o=>o.value===value))select.value=value;}
function fsBindSelects(state,controls){for(const [key,el] of Object.entries(controls)){fsRestoreSelect(el,state[key]);el.addEventListener('change',()=>{state[key]=el.value;});}}
function fsDebouncedSearch(input,draw,fresh,delay=120){
 let timer=null;input.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(()=>{timer=null;if(input.isConnected&&fresh())draw();},delay);});
}
