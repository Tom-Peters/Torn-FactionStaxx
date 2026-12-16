function periodButtons(parent,values,current,change){
 const row=make('div',null,parent,'sx-tabs fs-period fs-workspace-period');row.setAttribute?.('role','group');row.setAttribute?.('aria-label','Reporting period or view');row.dataset.periodCount=String(values.length);
 for(const [v,label] of values){const b=button(label,row,()=>{if(v!==current&&row.isConnected)change(v)});b.setAttribute('aria-pressed',String(v===current))}
}
