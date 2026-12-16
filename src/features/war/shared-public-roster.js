 // CoreStaxx exposes the same public enemy state with its original observation time.
 // Never promote a stale observation to a new one just because the Worker response is new.
 function fsSharedPublicRoster(rows,now,maxAge=600000){
  const out=new Map();
  for(const [id,p] of rows||[]){
   const at=p.observedAt;
   if(!Number.isFinite(at)||at>now||now-at>maxAge)continue;
   const ms=v=>Number.isFinite(v)&&v>0?(v<1e12?v*1000:v):null;
   const state=String(p.state||''),status=fsNativeStatus(state),until=ms(p.stateUntil??p.hospitalUntil??p.until),lastAt=ms(p.last??p.lastAction);
   out.set(id,{status,until,lastAt:lastAt&&lastAt<=now?lastAt:null,lastStatus:String(p.actionStatus??p.activity??''),description:String(p.stateDescription||''),details:'',rawState:state,location:String(p.country||''),destination:String(p.destination||''),observedAt:at,source:'CoreStaxx'});
  }
  return out.size?out:null;
 }
