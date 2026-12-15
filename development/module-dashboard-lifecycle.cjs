'use strict';
// Development-only serialization of dashboard redraw, refresh and departure.
// The native adapter must exclusively own this boundary and route all destructive redraws through it.
function createDashboardLifecycle({boundary,readView,drawHome}={}){
 if(!boundary||!['invalidate','clear','render'].every(k=>typeof boundary[k]==='function')||
 typeof readView!=='function'||typeof drawHome!=='function')throw Error('Invalid dashboard lifecycle dependencies');
 let revision=0,pending=null,running=null,redrawRequired=null;
 let report=Object.freeze({status:'IDLE',revision:0});
 function capture(){
  try{
   const view=readView();
   if(!view||view.current!==true||!Number.isSafeInteger(view.serial)||view.serial<0||
      !view.parent||typeof view.parent!=='object'||!Array.isArray(view.rules))return null;
   return {serial:view.serial,parent:view.parent,rules:view.rules};
  }catch{return null;}
 }
 function same(a,b){return !!a&&!!b&&a.serial===b.serial&&a.parent===b.parent;}
 async function cleanup(){
  try{return (await boundary.clear()).status==='CLEARED';}catch{return false;}
 }
 async function drain(){
  try{
   while(pending){
    const job=pending;pending=null;let status='CLEARED';
    const cleared=await cleanup();
    if(job.revision!==revision)continue;
    if(!cleared)status='CLEANUP_FAILED';
    else if(job.mode!=='leave'){
     const before=capture();
     if(!before)status='UNAVAILABLE';
     else if(!same(job.view,before))status='STALE';
     else{
      try{
       if(same(redrawRequired,before)){
        // Consume the obligation only when its exact view is actually drawn.
        redrawRequired=null;
        drawHome(before.parent);
       }
       if(job.revision!==revision)continue;
       const fresh=capture();
       if(!same(before,fresh))status='STALE';
       else{
        const result=await boundary.render(fresh.parent,fresh.rules);
        if(job.revision!==revision)continue;
        if(!same(fresh,capture())){
         boundary.invalidate();
         status=await cleanup()?'STALE':'CLEANUP_FAILED';
        }else status=result.status;
       }
      }catch{
       boundary.invalidate();
       status=await cleanup()?'FAILED':'CLEANUP_FAILED';
      }
     }
    }
    if(job.revision===revision)report=Object.freeze({status,revision:job.revision});
   }
   return report;
  }finally{running=null;}
 }
 function queue(mode){
  const view=mode==='leave'?null:capture();
  if(mode==='redraw')redrawRequired=view;
  else if(mode==='leave'||!same(redrawRequired,view))redrawRequired=null;
  pending={mode,view,revision:++revision};
  if(!running)running=Promise.resolve().then(drain);
  boundary.invalidate();
  return running;
 }
 return Object.freeze({redraw:()=>queue('redraw'),refresh:()=>queue('refresh'),leave:()=>queue('leave'),snapshot:()=>report});
}
module.exports={createDashboardLifecycle};
