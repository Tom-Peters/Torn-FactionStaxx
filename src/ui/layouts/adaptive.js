// Responsive layout slots. No independent routing, permission, or data state.
// Candidate only; callers supply the existing navigation and workspace components.
function fsCreateLayoutComponents(doc){
 function node(tag,cls){
  const el=doc.createElement(tag);el.className=cls;return el;
 }
 function mount(host){
  if(!host.closest('#factionstaxx-root .sx-panel'))throw Error('Layouts require a FactionStaxx panel');
  host.classList.add('fs-ds-layout-host');return host;
 }
 function shell({navigationLabel='FactionStaxx navigation',contentLabel='Workspace'}={}){
  if(typeof navigationLabel!=='string'||!navigationLabel.trim()||typeof contentLabel!=='string'||!contentLabel.trim())throw Error('Layout labels required');
  const element=node('section','fs-ds-shell'),header=node('div','fs-ds-shell-header');
  const navigation=node('nav','fs-ds-shell-navigation'),content=node('section','fs-ds-shell-content');
  navigation.setAttribute('aria-label',navigationLabel);
  content.setAttribute('aria-label',contentLabel);
  element.append(header,navigation,content);
  // The same nodes stay mounted when a layout breakpoint changes.
  // Only callers may replace their content, using their existing route/access rules.
  return Object.freeze({element,header,navigation,content});
 }
 function dashboard({columns=3}={}){
  if(![1,2,3].includes(columns))throw Error('Dashboard supports one to three columns');
  const element=node('div','fs-ds-dashboard-grid');element.dataset.columns=String(columns);
  return element;
 }
 function section({wide=false}={}){
  const element=node('div','fs-ds-dashboard-section');
  if(wide)element.dataset.wide='true';
  return element;
 }
 return Object.freeze({mount,shell,dashboard,section});
}
