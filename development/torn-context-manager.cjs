'use strict';
// Isolated context publisher. No live navigation hooks, activation or permissions.
const {classifyTornPage}=require('./torn-page-context.cjs');
function routeKey(href){
 if(typeof href!=='string')return '';
 let url;try{url=new URL(href);}catch{return '';}
 if(url.protocol!=='https:'||!['torn.com','www.torn.com'].includes(url.host)||url.username||url.password)return '';
 // Internal workspace history must not look like native Torn navigation.
 // Preserve other query values and hash; do not expose the route key.
 url.searchParams.delete('__factionstaxx_ui');
 return url.pathname+url.search+url.hash;
}
function createTornContextManager(){
 let key='',dispatching=false;
 let current=Object.freeze({revision:0,contexts:Object.freeze([]),foreground:false});
 const listeners=new Set();
 function subscribe(fn){
  if(typeof fn!=='function')throw Error('Invalid context subscriber');
  const entry={fn};listeners.add(entry);
  return ()=>{listeners.delete(entry);};
 }
 function update(href,foreground){
  if(dispatching)throw Error('Context dispatch already running');
  if(typeof foreground!=='boolean')throw Error('Invalid foreground state');
  const nextKey=routeKey(href),contexts=classifyTornPage(href);
  const same=key===nextKey&&current.foreground===foreground&&current.contexts.length===contexts.length&&current.contexts.every((v,i)=>v===contexts[i]);
  if(same)return Object.freeze({changed:false,snapshot:current,subscriberFailures:0});
  const previous=current;key=nextKey;
  current=Object.freeze({revision:previous.revision+1,contexts,foreground});
  dispatching=true;let failures=0;
  try{
   for(const entry of [...listeners]){
    if(!listeners.has(entry))continue;
    try{entry.fn(current,previous);}catch{failures++;}
   }
  }finally{dispatching=false;}
  return Object.freeze({changed:true,snapshot:current,subscriberFailures:failures});
 }
 return Object.freeze({snapshot:()=>current,subscribe,update});
}
module.exports={createTornContextManager};
