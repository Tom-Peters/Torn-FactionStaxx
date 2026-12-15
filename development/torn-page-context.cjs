'use strict';
// Pure page classification fixture. No DOM access, network, or activation.
function classifyTornPage(href){
 const result=(...contexts)=>Object.freeze(contexts);
 if(typeof href!=='string')return result();
 let url;
 try{url=new URL(href);}catch{return result();}
 if(url.protocol!=='https:'||!['torn.com','www.torn.com'].includes(url.host)||url.username||url.password)return result();
 const path=url.pathname.toLowerCase(),hash=url.hash.toLowerCase();
 switch(path){
  case '/gym.php':return result('gym');
  case '/travelagency.php':return result('travel');
  case '/item.php':return result('inventory');
  case '/profiles.php':return result('profile');
  case '/christmas_town.php':return result('christmas');
  case '/attack':case '/attack.php':return result('attack');
  case '/loader.php':return url.searchParams.get('sid')?.toLowerCase()==='attack'?result('attack'):result();
  case '/factions.php':{
   if(/^#\/war(?:\/|$)/.test(hash))return result('faction','war');
   if(/^#\/(?:crimes(?:\/|$)|tab=crimes(?:[&/]|$))/.test(hash))return result('faction','organised-crimes');
   return result('faction');
  }
  default:return result();
 }
}
module.exports={classifyTornPage};
