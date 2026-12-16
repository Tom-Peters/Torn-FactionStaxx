let personalWarAdvice=null,warAdviceAt=0,warAdvicePending=null,warAdviceKey='',fsLocalWarDecision=null;
let fsReleaseRefresh={key:'',advice:null,seen:new Set(),due:0,blockedAllocation:''};
function adviceContext(){
 return verified?.permissions?.includes('war')&&verified?.id===identity?.id&&session?.token&&session.expires>Date.now()&&warMode(verified.war)==='war'?verified.id+':'+verified.war.warId+':'+session.token:null;
}
function currentWarAdvice(now=Date.now()){
 const key=adviceContext();
 return key&&warAdviceKey===key&&personalWarAdvice&&now-personalWarAdvice.receivedAt<=90000?personalWarAdvice:null;
}
function effectiveWarOrder(data,energy){
 if(!data)return {order:'unknown',reason:'Awaiting verified war advice'};
 if(data.order==='attack'&&(!Number.isFinite(energy)||energy<25))return {order:'hold',reason:Number.isFinite(energy)?'Less than 25 E available':'Check your current energy before attacking'};
 return {order:data.order,reason:data.reason};
}
