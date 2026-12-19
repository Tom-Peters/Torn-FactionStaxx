// BEGIN CHRISTMAS VISUAL GAME AIDS
// Historical visible image labels only. Never infer game targets from encoded sprite prefixes.
const fsChristmasVisualModes=Object.freeze({
 wreath:{title:'Christmas Wreath',selector:'img[alt]',colour:'#f5d76e'},
 snowball:{title:'Snowball Shooter',selector:'[class^="moving-block"] img[alt]',colour:'#63d8dc'},
 clawz:{title:'Santa Clawz',selector:'[class^="cell"] img',colour:'#f5d76e'}
});
function fsChristmasVisualTitle(mode,title){
 if(!Object.hasOwn(fsChristmasVisualModes,mode)||typeof title!=='string')return false;
 const t=title.trim().toLowerCase().replace(/\s+/g,' ');
 return t===fsChristmasVisualModes[mode].title.toLowerCase()||(mode==='clawz'&&t==='santa claws');
}
function fsChristmasVisualKind(mode,alt){
 if(typeof alt!=='string')alt='';
 const label=alt.trim().toLowerCase();
 if(mode==='wreath')return label==='christmas wreath'?'Wreath image':null;
 if(mode==='snowball')return /^santa(?:\b|[_-])/.test(label)?'Santa image':null;
 if(mode==='clawz')return 'Visible cell image';
 return null;
}
function fsChristmasVisualAllowed(active,event,path,visible,focused,trusted){
 return active===true&&event===true&&path==='/christmas_town.php'&&visible===true&&focused===true&&trusted===true;
}
// END CHRISTMAS VISUAL GAME AIDS
function renderChristmasVisualGames(parent,active,enabled=()=>true){
 const aids=[];
 for(const mode of Object.keys(fsChristmasVisualModes)){
  const config=fsChristmasVisualModes[mode],detail=make('details',null,parent);make('summary',config.title,detail);
  make('p',mode==='clawz'?'Outline visible cell images for contrast. No prize or hazard identification: the historical encoded sprite list has not been independently verified.':'Outline '+(mode==='wreath'?'visible wreath images':'visible Santa images')+' using their rendered image labels. No images are hidden and no targets are selected for you.',detail,'sx-caption');
  make('p','Open the game manually. A recognised game heading and unobscured images are required. Historical layout; 2026 not yet verified.',detail,'sx-caption');
  const actions=make('div',null,detail);actions.style.cssText='display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:4px';
  const legend=make('div',null,detail,'sx-row');legend.style.cssText='display:flex;gap:6px;align-items:center;flex-wrap:wrap';
  const swatch=make('span',null,legend);swatch.style.cssText='width:16px;height:16px;box-sizing:border-box;border:3px solid '+config.colour+';border-radius:3px';
  make('small',mode==='clawz'?'Contrast only - not prize identification':mode==='wreath'?'Visible labelled wreath images':'Visible labelled Santa images',legend,'sx-caption');
  const out=fsStatusNotice(detail,'No active highlight.','sx-caption','div');
  const outlines=[];let layer=null,timer=null,observer=null,frame=null;
  function clear(message='No active highlight.'){
   clearTimeout(timer);timer=null;observer?.disconnect();observer=null;frame=null;
   layer?.remove();layer=null;outlines.length=0;out.textContent=message;
   window.removeEventListener('blur',lose);window.removeEventListener('resize',lose);
   document.removeEventListener('visibilitychange',lose);document.removeEventListener('scroll',onScroll,true);
   document.removeEventListener('keydown',outside,true);document.removeEventListener('pointerdown',outside,true);
  }
  function lose(){clear();}
  function onScroll(e){if(!fsCtSnapshotOwnScroll(e,frame))clear();}
  function outside(e){if(!e.composedPath().includes(detail))clear();}
  function visiblePoint(node){
   if(!node?.getClientRects().length)return null;
   for(let el=node;el;el=el.parentElement){const css=getComputedStyle(el);if(css.visibility!=='visible'||css.display==='none'||Number(css.opacity)===0)return null;}
   const point=fsChristmasRadarPoint(node.getBoundingClientRect(),window.innerWidth,window.innerHeight);
   if(!point)return null;
   const hit=document.elementFromPoint(point.x,point.y);
   return hit&&(hit===node||node.contains(hit))?point:null;
  }
  detail.addEventListener('toggle',()=>{if(!detail.open)clear();});
  const scan=make('button','Highlight visible images',actions);scan.type='button';scan.style.cssText='min-height:44px;min-width:0;white-space:normal';
  scan.addEventListener('click',e=>{
   if(!e.isTrusted)return;
   clear();
   if(!fsChristmasVisualAllowed(active()&&enabled(mode)&&detail.open&&panel.hidden===true,fsChristmasDisplayMode()==='event',location.pathname,!document.hidden,document.hasFocus(),e.isTrusted)){clear('Open CT tools on the active, confirmed event page.');return;}
   const town=document.querySelector('#christmastownroot');
   const games=town?[...town.querySelectorAll('div[class^="game"]')].filter(g=>[...g.querySelectorAll('h1,h2,h3,h4,[role="heading"],[class^="title"]')].some(h=>fsChristmasVisualTitle(mode,h.innerText)&&visiblePoint(h))):[];
   if(games.length!==1){clear('No unique visible '+config.title+' heading recognised. No highlighting applied.');return;}
   const game=games[0];
   for(const img of [...game.querySelectorAll(config.selector)].slice(0,100)){
    if(!fsChristmasVisualKind(mode,img.getAttribute('alt'))||!visiblePoint(img))continue;
    const rect=img.getBoundingClientRect();
    outlines.push({left:Math.max(0,rect.left),top:Math.max(0,rect.top),right:Math.min(window.innerWidth,rect.right),bottom:Math.min(window.innerHeight,rect.bottom)});
   }
   if(!active()||!outlines.length){clear('No recognised unobscured images.');return;}
   // Detached pointer-transparent annotation layer: no modifications to game elements or inputs.
   layer=document.createElement('div');layer.setAttribute('aria-hidden','true');layer.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:2147483646';
   for(const box of outlines){
    const mark=document.createElement('div');mark.style.cssText='position:fixed;pointer-events:none;box-sizing:border-box;border:3px solid '+config.colour+';border-radius:3px;left:'+box.left+'px;top:'+box.top+'px;width:'+(box.right-box.left)+'px;height:'+(box.bottom-box.top)+'px';
    layer.append(mark);
   }
   document.body.append(layer);
   out.textContent=outlines.length+' visible image'+(outlines.length===1?'':'s')+' outlined. Snapshot clears when the board changes.';
   frame=fsCtSnapshotOverlayFrame(detail);
   observer=new MutationObserver(()=>clear('Board changed. Highlight again if needed.'));
   observer.observe(game,{subtree:true,childList:true,attributes:true,characterData:true});
   window.addEventListener('blur',lose);window.addEventListener('resize',lose);
   document.addEventListener('visibilitychange',lose);document.addEventListener('scroll',onScroll,true);
   document.addEventListener('keydown',outside,true);document.addEventListener('pointerdown',outside,true);
   timer=setTimeout(()=>clear('Highlight expired.'),3000);
  });
  button('Clear highlights',actions,()=>clear()).style.cssText='min-height:44px;min-width:0;white-space:normal';
  aids.push({mode,detail,clear});
 }
 return aids;
}
// BEGIN CHRISTMAS TYPOCALYPSE READING AID
// Snapshot of user-visible text only; no copying, simulated inputs, or polling.
function fsChristmasTypocalypseWords(rows){
 if(!Array.isArray(rows))return [];
 return rows.slice(0,80).filter(row=>row&&typeof row.text==='string'&&row.text.length<=80&&Number.isFinite(row.x)&&Number.isFinite(row.y)).map(row=>({text:row.text.trim().replace(/\s+/g,' '),x:row.x,y:row.y})).filter(row=>/^[a-z]+(?:[ '\-][a-z]+)*$/i.test(row.text)).sort((a,b)=>b.y-a.y||a.x-b.x).slice(0,20).map(row=>row.text);
}
function fsChristmasTypocalypseAllowed(active,event,path,visible,focused,trusted){
 return active===true&&event===true&&path==='/christmas_town.php'&&visible===true&&focused===true&&trusted===true;
}
// END CHRISTMAS TYPOCALYPSE READING AID
function renderChristmasTypocalypse(parent,active){
 const detail=fsDetailPanel(parent,'Typocalypse');
 make('p','Reading aid: open Typocalypse yourself, then take a short snapshot of its visible words. Bottom of screen first, not guaranteed game priority. Type into Torn yourself. Historical layout; 2026 not yet verified.',detail,'sx-caption');
 const actions=make('div',null,detail);actions.style.cssText='display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:4px';
 const out=fsStatusNotice(detail,null,'sx-card','div');
 let timer=null,observer=null,frame=null;
 const clear=(message='No current snapshot.')=>{
  clearTimeout(timer);timer=null;observer?.disconnect();observer=null;frame=null;
  out.replaceChildren();make('p',message,out,'sx-caption');
  window.removeEventListener('blur',lose);window.removeEventListener('resize',lose);
  document.removeEventListener('visibilitychange',lose);document.removeEventListener('scroll',onScroll,true);
  document.removeEventListener('keydown',outside,true);document.removeEventListener('pointerdown',outside,true);
 };
 function lose(){clear();}
  function onScroll(e){if(!fsCtSnapshotOwnScroll(e,frame))clear();}
 function outside(e){if(!e.composedPath().includes(detail))clear();}
 detail.addEventListener('toggle',()=>{if(!detail.open)clear();});
 const scan=make('button','Read visible words',actions);scan.type='button';scan.style.cssText='min-height:44px;min-width:0;white-space:normal';
 scan.addEventListener('click',e=>{
  if(!e.isTrusted)return;
  clear();
  if(!fsChristmasTypocalypseAllowed(active()&&detail.open&&panel.hidden===true,fsChristmasDisplayMode()==='event',location.pathname,!document.hidden,document.hasFocus(),e.isTrusted)){clear('Open the CT overlay on the active, confirmed event page.');return;}
  const town=document.querySelector('#christmastownroot');
  const boards=town?[...town.querySelectorAll('div[class^="game"] div[class^="board"]')].filter(b=>b.querySelector('input')&&b.querySelector('div[class^="gift"]')):[];
  if(boards.length!==1){clear('No unique recognised Typocalypse-style board.');return;}
  const board=boards[0],rows=[];
  for(const node of [...board.querySelectorAll('div[class^="gift"]')].slice(0,80)){
   if(!node.getClientRects().length)continue;
   let visible=true;
   for(let el=node;el;el=el.parentElement){const css=getComputedStyle(el);if(css.visibility!=='visible'||css.display==='none'||Number(css.opacity)===0){visible=false;break;}if(el===town)break;}
   if(!visible)continue;
   const point=fsChristmasRadarPoint(node.getBoundingClientRect(),window.innerWidth,window.innerHeight);
   if(!point)continue;
   const hit=document.elementFromPoint(point.x,point.y);
   if(!hit||!(hit===node||node.contains(hit)))continue;
   rows.push({text:node.innerText,x:point.x,y:point.y});
  }
  if(!active()){clear();return;}
  const words=fsChristmasTypocalypseWords(rows);
  if(!words.length){clear('No readable unobscured words found.');return;}
  out.replaceChildren();make('strong','Visible snapshot - expires in 3 seconds',out);
  make('p',words.length+' visible words | bottom of screen first',out,'sx-caption');
  const list=make('div',null,out);list.style.cssText='display:flex;flex-wrap:wrap;gap:4px';
  for(const word of words){const line=make('div',word,list);line.style.cssText='font-weight:700;font-size:18px;line-height:1.4;overflow-wrap:anywhere;min-width:0;max-width:100%;padding:3px 6px;border:1px solid #64748b;border-radius:5px';}
  frame=fsCtSnapshotOverlayFrame(detail);
  observer=new MutationObserver(()=>clear('Board changed. Read again if needed.'));
  observer.observe(board,{subtree:true,childList:true,attributes:true,characterData:true});
  window.addEventListener('blur',lose);window.addEventListener('resize',lose);
  document.addEventListener('visibilitychange',lose);document.addEventListener('scroll',onScroll,true);
  document.addEventListener('keydown',outside,true);document.addEventListener('pointerdown',outside,true);
  timer=setTimeout(()=>clear('Snapshot expired. Read again if needed.'),3000);
 });
 button('Clear snapshot',actions,()=>clear()).style.cssText='min-height:44px;min-width:0;white-space:normal';
 clear();return {detail,clear};
}
