// Shared navigation primitives. Caller owns navigation, data and permissions.
// Settings is the first opt-in consumer of the generated module.
function fsCreateNavigationComponents(doc) {
 const paths=Object.freeze({
  back:'M19 12H5m7 7-7-7 7-7',
  chevron:'m9 18 6-6-6-6',
  home:'m3 10 9-7 9 7v10h-6v-6H9v6H3z',
  display:'M3 4h18v12H3z M8 20h8 M12 16v4',
  account:'M12 11a4 4 0 100-8 4 4 0 000 8 M4 21v-2a8 8 0 0116 0v2',
  shield:'M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6z M9 12l2 2 4-4',
  bell:'M18 8a6 6 0 00-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9 M10 21h4',
  storage:'M4 5h16v14H4z M4 12h16 M7 8h1 M7 15h1',
  members:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m7-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8m8 4a4 4 0 0 1 5 4v2m-5-10a4 4 0 0 0 0-8',
  settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8m0-5v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4',
  war:'M4 4h5l11 11-5 5L4 9zM15 15l5-5V4h-6l-5 5M3 21l5-5m8 0 5 5',
  info:'M12 11v6m0-10h.01M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20'
 });
 const tones=new Set(['neutral','success','warning','error']);
 function node(tag,cls,text){
  const el=doc.createElement(tag);
  if(cls)el.className=cls;
  if(text!=null)el.textContent=String(text);
  return el;
 }
 function icon(name){
  if(!Object.prototype.hasOwnProperty.call(paths,name))throw Error('Unknown FactionStaxx icon: '+name);
  const ns='http://www.w3.org/2000/svg',svg=doc.createElementNS(ns,'svg'),p=doc.createElementNS(ns,'path');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('class','fs-ds-nav-icon');
  svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
  p.setAttribute('d',paths[name]);p.setAttribute('fill','none');p.setAttribute('stroke','currentColor');
  p.setAttribute('stroke-width','1.8');p.setAttribute('stroke-linecap','round');p.setAttribute('stroke-linejoin','round');
  svg.append(p);return svg;
 }
 function action(label,onClick,cls,disabled=false){
  if(typeof onClick!=='function')throw Error('Navigation action requires a callback');
  const el=node('button',cls);el.type='button';el.disabled=Boolean(disabled);
  el.setAttribute('aria-label',label);el.addEventListener('click',onClick);return el;
 }
 function header(title,{onBack,description='',backLabel='Back',headingLevel=2}={}){
  if(![2,3].includes(headingLevel))throw Error('Unsupported heading level');
  const el=node('header','fs-ds-page-header'),copy=node('div','fs-ds-nav-copy');
  if(onBack){const back=action(backLabel,onBack,'fs-ds-nav-back');back.append(icon('back'));el.append(back);}
  copy.append(node('h'+headingLevel,'fs-ds-page-title',title));
  if(description)copy.append(node('p','fs-ds-nav-description',description));
  el.append(copy);return el;
 }
 function navigationRow(label,{description='',iconName='info',onClick,disabled=false,current=false}={}){
  const el=action(label,onClick,'fs-ds-nav-row',disabled),copy=node('span','fs-ds-nav-copy');
  if(current)el.setAttribute('aria-current','page');
  copy.append(node('strong','',label));if(description)copy.append(node('small','fs-ds-nav-description',description));
  const arrow=icon('chevron');arrow.classList.add('fs-ds-nav-chevron');
  el.append(icon(iconName),copy,arrow);return el;
 }
 function status(text,{tone='neutral',announce=false}={}){
  if(!tones.has(tone))throw Error('Unknown status tone: '+tone);
  const el=node('span','fs-ds-nav-status',text);el.dataset.tone=tone;
  if(announce)el.setAttribute('role',tone==='error'?'alert':'status');
  return el;
 }
 function mount(host){
  if(!host.closest('#factionstaxx-root .sx-panel'))throw Error('Navigation components require a FactionStaxx panel');
  host.classList.add('fs-ds-navigation');return host;
 }
 return Object.freeze({mount,icon,header,navigationRow,status});
}
