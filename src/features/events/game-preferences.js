// BEGIN CHRISTMAS GAME PREFERENCES
const fsChristmasGameDefs=Object.freeze([['word','Word Fixer'],['hang','Hangman'],['garland','Garland Assemble'],['typo','Typocalypse'],['clawz','Santa Clawz'],['snowball','Snowball Shooter'],['wreath','Christmas Wreath']]);
function fsChristmasGamePrefs(raw){
 const out={};
 for(const [key] of fsChristmasGameDefs)out[key]=raw?.[key]===true;
 return out;
}
function fsChristmasGameMenu(raw){
 const prefs=fsChristmasGamePrefs(raw),enabled=fsChristmasGameDefs.filter(([key])=>prefs[key]);
 return {enabled:enabled.length,total:fsChristmasGameDefs.length,labels:enabled.map(([,label])=>label)};
}
function fsChristmasGamePrefChange(raw,key,on){
 if(typeof on!=='boolean'||!fsChristmasGameDefs.some(([id])=>id===key))return null;
 return {...fsChristmasGamePrefs(raw),[key]:on};
}
// END CHRISTMAS GAME PREFERENCES
// BEGIN CHRISTMAS GAME CONTEXT
function fsChristmasGameContext(titles){
 if(!Array.isArray(titles)||titles.length>80)return null;
 const matches=new Set();
 for(const title of titles){
  if(typeof title!=='string'||title.length>80)continue;
  const normal=title.trim().toLowerCase().replace(/\s+/g,' ');
  for(const [key,label] of fsChristmasGameDefs){
   if(normal===label.toLowerCase()||(key==='clawz'&&normal==='santa claws'))matches.add(key);
  }
 }
 return matches.size===1?[...matches][0]:null;
}
function fsChristmasContextAllowed(trusted,path,visible,focused,event,access){
 return trusted===true&&path==='/christmas_town.php'&&visible===true&&focused===true&&event===true&&access===true;
}
function fsChristmasReadGameContext(trusted){
 if(!fsChristmasContextAllowed(trusted,location.pathname,!document.hidden,document.hasFocus(),fsChristmasPersonalToolsActive(),fsChristmasOverlayCurrent()))return null;
 try{
 if(fsCtReadNativeWordBoard())return 'word';
 if(fsCtReadHangBoard(document.querySelector('#christmastownroot')))return 'hang';
 const town=document.querySelector('#christmastownroot');
 if(!town)return null;
 const games=[...town.querySelectorAll('div[class^="game"]')];
 if(games.length>40)return null;
 const recognised=[];
 for(const game of games){
  const headings=[...game.querySelectorAll('h1,h2,h3,h4,[role="heading"],[class^="title"]')];
  if(headings.length>80)return null;
  const visible=[];
  for(const h of headings){
   if(!h.getClientRects().length)continue;
   let shown=true;
   for(let el=h;el;el=el.parentElement){
    const css=getComputedStyle(el);
    if(css.visibility!=='visible'||css.display==='none'||Number(css.opacity)===0){shown=false;break;}
   }
   if(!shown)continue;
   const point=fsChristmasRadarPoint(h.getBoundingClientRect(),window.innerWidth,window.innerHeight);
   if(!point)continue;
   const hit=document.elementFromPoint(point.x,point.y);
   if(hit&&(hit===h||h.contains(hit)))visible.push(h.innerText);
  }
  const key=fsChristmasGameContext(visible);
  if(key)recognised.push(key);
  else if(visible.some(t=>fsChristmasGameContext([t])))return null;
 }
 return recognised.length===1?recognised[0]:null;
 }catch{return null;} // A changed native game layout must never prevent the companion opening.
}
// END CHRISTMAS GAME CONTEXT
