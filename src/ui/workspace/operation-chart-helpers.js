function operationMetric(parent,label,value,color,action){return fsMetricCard(parent,label,value,{classes:'fs-operation-metric',color,action,labelTag:'span',valueClass:'',accentVar:'--fs-metric-color'});}
function chartKey(parent,entries){const key=make('div',null,parent,'fs-chart-key');for(const [label,color] of entries){const item=make('span',label,key);item.style.setProperty('--fs-key-color',color);}return key;}
function chartDates(parent,start,end){const row=make('div',null,parent,'fs-chart-axis');make('span',start,row);make('span',end,row);}
function chartScale(parent,peak,label){const row=make('div',null,parent,'fs-chart-scale');make('span',label,row);make('strong',peak,row);}
function evidenceBar(bar,value,peak,color){const known=Number.isFinite(value)&&value>=0;bar.dataset.evidence=!known?'missing':value===0?'zero':'known';bar.style.height=known?value===0?'2px':Math.max(3,Math.min(100,100*value/Math.max(1,peak)))+'%':'4px';bar.style.background=known?color:'#526176';}
function calendarCell(cell,status,date){cell.dataset.evidence=status;cell.title=date+' / '+({met:'Objectives met',review:'Needs review',excluded:'Excluded day',insufficient:'Insufficient evidence',unknown_phase:'Unknown phase',no_targets:'No targets'}[status]||'Unknown');}

// Native progress presentation only; callers retain all values, labels and visibility.
function fsProgressBar(parent){return make('progress',null,parent,'fs-progress-bar');}
