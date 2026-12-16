// Keep existing public component shapes while sharing metric markup and accessibility.
function fsMetricCard(parent,label,value,{classes='sx-card fs-feature-tile',color=null,note=null,action=null,labelClass='sx-caption',valueClass='sx-number',labelTag='div',accentVar='--fs-tile-accent'}={}){
 const card=action?button(null,parent,action,classes):make('div',null,parent,classes);
 card.classList.add('fs-metric-card');
 if(color)card.style.setProperty(accentVar,color);
 const labelNode=make(labelTag,label,card,labelClass);labelNode.classList.add('fs-metric-label');
 const number=make('strong',value,card,valueClass);number.classList.add('fs-metric-value');if(color)number.style.color=color;
 const caption=note===null?null:make('div',note,card,'sx-caption');if(caption)caption.classList.add('fs-metric-note');
 return {card,value:number,note:caption};
}
function featureCard(parent,label,value){return fsMetricCard(parent,label,value).card}

// Legacy compact metric variant: keep the exact tags and classes of existing tiles.
function fsPlainMetricValue(parent,label,value,valueClass='sx-number'){
 const card=make('div',null,parent,'sx-card');make('small',label,card,'sx-caption');
 return make('strong',value,card,valueClass);
}

// Neutral surface kept separate from metric, alert and interactive-card contracts.
function fsSurfaceCard(parent,tag='div'){return make(tag,null,parent,'sx-card');}
