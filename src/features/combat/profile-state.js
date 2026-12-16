let profileHost=null,profilePlayer=null,profileEpoch=0,profileDays=7,profileLast=0,profileOpen=false,profileLoading=false;
function profileId(href=location.href){
 try{
  const u=new URL(href);
  if(u.protocol!=='https:'||!['www.torn.com','torn.com'].includes(u.hostname)||u.pathname!=='/profiles.php')return null;
  const raw=u.searchParams.get('XID')??u.searchParams.get('xid');
  return raw&&/^[1-9]\d{0,9}$/.test(raw)&&validId(Number(raw))?Number(raw):null;
 }catch{return null}
}
function mayProfile(player){
 if(!validId(player)||!session?.token||session.expires<=Date.now()||!Array.isArray(verified?.permissions))return false;
 const own=player===verified.id,p=verified.permissions;
 return (own&&(p.includes('personal')||p.includes('objectives')))||(!own&&(p.includes('stats_all')||p.includes('review')))||p.includes('activity_all')||p.includes('case_management');
}
function clearProfile(){
 profileEpoch++;profileOpen=false;profileLoading=false;profileLast=0;profilePlayer=null;
 if(profileHost){profileHost.remove();profileHost=null}
}
