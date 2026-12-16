const caseStates=[['open','Open'],['monitoring','Monitoring'],['follow_up','Follow-up'],['resolved','Resolved']];
const caseKinds=[['general','General'],['recruit','Recruit / probation'],['training','Training'],['activity','Activity'],['war','War'],['development','Development']];
const caseLabel=(options,v)=>options.find(x=>x[0]===v)?.[1]||'Unknown';
const tctDate=n=>Number.isFinite(n)?new Date(n).toISOString().slice(0,10):'\u2014';
function caseSelect(parent,label,options,value){
 const l=make('label',label,parent);l.style.display='block';l.style.margin='8px 0';
 const el=make('select',null,l);el.style.width='100%';
 for(const [v,t] of options){const o=make('option',t,el);o.value=v}
 el.value=value;return el;
}
