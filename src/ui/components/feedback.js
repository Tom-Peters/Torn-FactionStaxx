// Isolated feedback and metric components. No requests, timers or permission decisions.
function fsCreateFeedbackComponents(doc){
 const states=new Set(['loading','empty','error','unavailable']);
 const evidence=new Set(['verified','stale','missing']);
 function node(tag,cls,text){
  const el=doc.createElement(tag);if(cls)el.className=cls;
  if(text!=null)el.textContent=String(text);return el;
 }
 function mount(host){
  if(!host.closest('#factionstaxx-root .sx-panel'))throw Error('Feedback components require a FactionStaxx panel');
  host.classList.add('fs-ds-feedback');return host;
 }
 function state(kind,{title,description='',actionLabel,onAction,skeletonCount=3}={}){
  if(!states.has(kind)||!title)throw Error('Invalid feedback state');
  if((actionLabel||onAction)&&(!actionLabel||typeof onAction!=='function'||kind==='loading'))throw Error('Invalid feedback action');
  if(!Number.isInteger(skeletonCount)||skeletonCount<0||skeletonCount>6)throw Error('Invalid skeleton count');
  const el=node('div','fs-ds-state');el.dataset.state=kind;
  const message=node('div','fs-ds-state-message');
  message.setAttribute('role',kind==='error'?'alert':'status');
  message.append(node('strong','fs-ds-state-title',title));
  if(description)message.append(node('p','fs-ds-state-copy',description));
  el.append(message);
  if(kind==='loading'&&skeletonCount){
   const skeleton=node('div','fs-ds-skeleton');skeleton.setAttribute('aria-hidden','true');
   for(let i=0;i<skeletonCount;i++)skeleton.append(node('span','fs-ds-skeleton-line'));
   el.append(skeleton);
  }
  if(actionLabel){
   const button=node('button','fs-ds-state-action',actionLabel);button.type='button';
   button.addEventListener('click',onAction);el.append(button);
  }
  return el;
 }
 function metric(label,{value=null,unit='',state='missing',detail=''}={}){
  if(!label||!evidence.has(state))throw Error('Invalid metric definition');
  const valid=typeof value==='number'&&Number.isFinite(value);
  if(state!=='missing'&&!valid)throw Error('Verified and stale metrics require finite numeric evidence');
  if(state==='missing'&&value!==null)throw Error('Missing metrics must not contain a value');
  const el=node('div','fs-ds-metric');el.dataset.evidence=state;
  const term=node('div','fs-ds-metric-label',label);
  const reading=node('div','fs-ds-metric-reading');
  reading.append(node('strong','fs-ds-metric-value',state==='missing'?'\u2014':String(value)));
  if(state!=='missing'&&unit)reading.append(node('span','fs-ds-metric-unit',unit));
  el.append(term,reading,node('span','fs-ds-metric-evidence',state==='missing'?'No data':state==='stale'?'Stale data':'Verified'));
  if(detail)el.append(node('small','fs-ds-state-copy',detail));
  return el;
 }
 function metricGrid(items){
  const el=node('div','fs-ds-metric-grid');
  for(const item of items)el.append(metric(item.label,item));
  return el;
 }
 return Object.freeze({mount,state,metric,metricGrid});
}
