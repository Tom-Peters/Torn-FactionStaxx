let circleReviewMode='all',circleReviewSort='attention',circleReviewQuery='',circleReviewLayout='cards',circleReviewReverse=false;
function growthReviewModel(m){
 const r=m.rolling||{},c=m.consistency||{},g=m.growth||{},attention=Array.isArray(m.attention)?m.attention:[],gaps=Array.isArray(m.gaps)?m.gaps:[];
 const nonnegative=n=>Number.isFinite(n)&&n>=0?n:null;
 const comparable=Number.isFinite(r.met)&&Number.isFinite(r.eligible)&&r.eligible>0&&r.met>=0&&r.met<=r.eligible&&r.coverage===100;
 const noEligible=r.eligible===0&&!gaps.length&&r.unknown===0&&r.unverified===0;
 const status=m.absent?'absence':attention.length?'attention':gaps.length?'gaps':comparable?'clear':noEligible?'excluded':'gaps';
 return {status,attention:attention.length,gaps:gaps.length,compliance:comparable?r.met/r.eligible:null,met:nonnegative(r.met),eligible:nonnegative(r.eligible),coverage:nonnegative(r.coverage),streak:c.known>0?nonnegative(c.current):null,growth:nonnegative(g.captured),loggedDays:nonnegative(g.loggedDays),span:nonnegative(g.span),trend:Number.isFinite(m.trend)?m.trend:null,last:nonnegative(m.lastAction)};
}
function growthReviewMatches(m,v,mode){
 return mode==='all'||(mode==='attention'?v.attention>0:mode==='gaps'?v.status==='gaps'||v.gaps>0:mode==='streaks'?v.streak!==null&&v.streak>=3:mode==='improving'?v.trend>0:mode==='declining'?v.trend<0:mode==='absence'?!!m.absent:mode==='clear'?v.status==='clear':mode==='excluded'?v.status==='excluded':false);
}
function compareGrowthReview(a,b,key,reverse,models){
 const name=()=>String(a.name).localeCompare(String(b.name))||a.id-b.id;
 if(key==='name')return (reverse?-1:1)*name();
 const x=models.get(a.id),y=models.get(b.id);
 if(key==='attention'){const rank={attention:0,gaps:1,clear:2,excluded:3,absence:4};const d=rank[x.status]-rank[y.status];return (reverse?-d:d)||y.attention-x.attention||y.gaps-x.gaps||name();}
 const av=x[key],bv=y[key];if((av===null)!==(bv===null))return av===null?1:-1;
 return av!==null&&av!==bv?(key==='last'?(reverse?bv-av:av-bv):(reverse?av-bv:bv-av)):name();
}
