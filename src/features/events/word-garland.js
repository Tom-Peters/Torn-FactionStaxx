// BEGIN CHRISTMAS MANUAL WORD GAMES
// Independent, deliberately non-exhaustive seasonal vocabulary. No game payload or auto-input.
const fsChristmasWordBank=Object.freeze(('advent angel bells candle candy carol chestnut chimney christingle christmas cracker cranberry decoration december elf elves evergreen festive fireplace frost fruitcake gift gingerbread gold goodwill greeting holly ice icicle ivy joy lantern lights manger mistletoe mittens nativity noel nutcracker ornament partridge pinecone present reindeer ribbon roast robin rudolph sack santa scarf scrooge season sleigh snow snowball snowflake snowman stocking sugarplum tinsel toy tradition tree turkey unwrap wassail winter wonder workshop wreath wrapping yule').split(' '));
// Multi-word entries remain distinct from single words in Hangman.
const fsChristmasPhrases=Object.freeze(['candy cane','holly and ivy','gingerbread man','jack frost','mince pie','north pole','pine cone','plum pudding','saint nick','santa claus','twelfth night','yule log','ice skates','wise men','silent night','christmas eve','christmas day','christmas tree','sleigh bells','snow angel']);
function fsChristmasWordCandidates(extra=''){
 const additions=typeof extra==='string'?extra.slice(0,2000).split(/[,\n;]/):[];
 return [...new Set([...fsChristmasWordBank,...fsChristmasPhrases,...additions].map(w=>w.trim().toLowerCase().replace(/ +/g,' ')).filter(w=>/^[a-z]+(?: [a-z]+)*$/.test(w)&&w.length<=40))].sort();
}
// Additional common anagrams, separate from Hangman's seasonal vocabulary.
const fsChristmasWordFixAlternatives=Object.freeze(('sown owns now won own on no ow was saw war raw ward draw reward drawer redraw wear ware near earn rain ran air star rats arts tars tsar stop pots tops post spot opts step pets pest sept east eats seat teas sate teasel steal stale slate least tales teals tale late teal alert alter later art rat tar car arc act cat cold clod coal cola coat taco note tone stone tones onset notes scone cones once cone acre care race scared sacred cider cried fried fired read dear dare deal dale lead lade live evil veil vile love vole save vase seal sale ales leas pale leap peal plea plate petal pleat leapt apple paper pear reap pare bear bare bread beard bared board broad night thing inch chin listen silent enlist inlets tinsel noel lone rose sore ores roes tree tier rite tire fire rife frost forts soft loft gift lift sift list slit silt silk milk mist time mite emit item team tame mate meat steam teams meats mates stars stares tears rates stare aster taser rest erst nest nets sent tens ten net ate eat tea elf fell bell well tell sell spell snowman winter twiner wreath thawer angle angel glean gleaned tangled glade ledge lodge pine spin pins snip nip pin lip pile slip lips').split(' '));
function fsChristmasWordFix(raw,extra=''){
 if(typeof raw!=='string'||raw.length>60||!/^[a-z ]+$/i.test(raw)||!raw.trim())return {valid:false,words:[]};
 const signature=x=>x.toLowerCase().replace(/ /g,'').split('').sort().join('');
 const key=signature(raw);
 const seasonal=fsChristmasWordCandidates(extra).filter(w=>signature(w)===key);
 const alternatives=[...new Set(fsChristmasWordFixAlternatives)].filter(w=>signature(w)===key&&!seasonal.includes(w)).sort();
 return {valid:true,words:[...seasonal,...alternatives]};
}
function fsChristmasHangman(pattern,misses='',extra=''){
 if(typeof pattern!=='string'||typeof misses!=='string'||pattern.length>60||misses.length>80)return {valid:false,words:[],suggestions:[]};
 const mask=pattern.trim().toLowerCase().replace(/_/g,'?').replace(/ +/g,' '),wrong=misses.toLowerCase().replace(/[ ,]/g,'');
 if(!/^[a-z?]+(?: [a-z?]+)*$/.test(mask)||!/^[a-z]*$/.test(wrong))return {valid:false,words:[],suggestions:[]};
 const known=new Set([...mask].filter(x=>/[a-z]/.test(x))),excluded=new Set(wrong);
 if([...known].some(x=>excluded.has(x)))return {valid:false,words:[],suggestions:[]};
 const words=fsChristmasWordCandidates(extra).filter(w=>w.length===mask.length&&![...excluded].some(x=>w.includes(x))&&[...mask].every((x,i)=>x==='?'?/[a-z]/.test(w[i])&&!known.has(w[i]):w[i]===x));
 const counts=new Map();
 for(const w of words)for(const ch of new Set(w.replace(/ /g,'')))if(!known.has(ch)&&!excluded.has(ch))counts.set(ch,(counts.get(ch)||0)+1);
 const suggestions=[...counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,5).map(([letter,count])=>({letter,count,percent:Math.round(count/words.length*100)}));
 return {valid:true,words,suggestions};
}
// END CHRISTMAS MANUAL WORD GAMES
function renderChristmasWordGames(parent,active,enabled=()=>true){
 const clearOnEdit=(fields,output)=>{for(const input of fields)input.addEventListener('input',()=>{output.replaceChildren();});};
 const makeTool=(title,description)=>{const detail=make('details',null,parent);make('summary',title,detail);make('p',description,detail,'sx-caption');return detail;};
 const field=(host,label,placeholder,max)=>{const wrap=make('label',label,host);wrap.style.cssText='display:grid;gap:3px;margin:6px 0';const input=fsInputControl(wrap,'text');input.placeholder=placeholder;input.maxLength=max;input.autocomplete='off';input.autocapitalize='off';input.spellcheck=false;input.style.cssText='min-width:0;width:100%;box-sizing:border-box;min-height:40px';return input;};
 const extraField=host=>{const extra=fsDetailPanel(host,'Additional dictionary words (optional)');return field(extra,'Comma-separated words','Add known seasonal words',500);};
 const resultBox=host=>{const node=fsStatusNotice(host,null,'sx-card','div');node.style.cssText='margin:6px 0;overflow-wrap:anywhere';return node;};
 const showWords=(output,words)=>{make('strong',words.length+' dictionary match'+(words.length===1?'':'es'),output);if(words.length){
  const list=make('div',null,output);list.style.cssText='display:flex;flex-wrap:wrap;gap:4px;margin:6px 0';
  for(const word of words.slice(0,20)){const chip=make('span',word.toUpperCase(),list);chip.style.cssText='border:1px solid #64748b;border-radius:5px;padding:4px 7px;overflow-wrap:anywhere;max-width:100%;font-weight:600';}
  if(words.length>20)make('small','First 20 matches shown.',output,'sx-caption');
 }else make('p','No match in this limited dictionary. Check the clues or add a known word.',output,'sx-caption');};
 const word=makeTool('Word Fixer','Enter the displayed letters yourself. Suggestions use a limited local vocabulary; enter any answer in Torn manually.');
 const letters=field(word,'Jumbled letters','e.g. N S O W',60),wordExtra=extraField(word),wordOut=resultBox(word);
 const updateWord=()=>{wordOut.replaceChildren();if(!active()||!enabled('word')||!letters.value.trim())return;const r=fsChristmasWordFix(letters.value,wordExtra.value);if(!r.valid){make('p','Enter letters A-Z and optional spaces.',wordOut);return;}showWords(wordOut,r.words);};
 for(const input of [letters,wordExtra])input.addEventListener('input',updateWord);
 fsTouchButton('Find words',word,updateWord);
 fsTouchButton('Clear',word,()=>{if(!active()||!enabled('word'))return;letters.value='';wordExtra.value='';wordOut.replaceChildren();});
 const hang=makeTool('Hangman','Enter the current pattern, using ? or _ for each hidden letter and spaces between words. Include all revealed occurrences of each letter.');
 const pattern=field(hang,'Revealed pattern','e.g. ?N?W',60),misses=field(hang,'Incorrect letters','e.g. A,E,I',80),hangExtra=extraField(hang),hangOut=resultBox(hang);
 clearOnEdit([pattern,misses,hangExtra],hangOut);
 fsTouchButton('Find possibilities',hang,()=>{if(!active()||!enabled('hang'))return;hangOut.replaceChildren();const r=fsChristmasHangman(pattern.value,misses.value,hangExtra.value);if(!r.valid){make('p','Check the pattern and incorrect letters; revealed letters cannot also be incorrect.',hangOut);return;}showWords(hangOut,r.words);if(r.suggestions.length){make('strong','Suggested letters',hangOut);for(const x of r.suggestions){const row=fsHeadingRow(hangOut,x.letter.toUpperCase());make('span',x.percent+'% of matching words',row);const bar=fsProgressBar(hangOut);bar.max=100;bar.value=x.percent;bar.setAttribute('aria-label',x.letter.toUpperCase()+' dictionary match frequency');bar.style.cssText='width:100%;height:7px;accent-color:#4ade80';}make('p','Dictionary frequency only, not a guaranteed game probability.',hangOut,'sx-caption');}});
 fsTouchButton('Clear',hang,()=>{if(!active()||!enabled('hang'))return;pattern.value='';misses.value='';hangExtra.value='';hangOut.replaceChildren();});
 return {word,hang,clearWord:()=>wordOut.replaceChildren(),clearHang:()=>hangOut.replaceChildren()};
}
// BEGIN CHRISTMAS LIVE WORD SUGGESTIONS
// Only inspect rendered letter rows under the existing, uniquely visible native
// Word Fixer heading. No hidden state, answer keys, network or native input.
function fsCtWordVisible(el,town){
 if(!el?.isConnected||!town.contains(el)||!el.getClientRects().length)return false;
 for(let node=el;node;node=node.parentElement){
  const css=getComputedStyle(node);
  if(css.display==='none'||css.visibility!=='visible'||Number(css.opacity)===0||node.hidden)return false;
 }
 const point=fsChristmasRadarPoint(el.getBoundingClientRect(),innerWidth,innerHeight);
 if(!point)return false;
 const hit=document.elementFromPoint(point.x,point.y);
 return !!hit&&(hit===el||el.contains(hit));
}
function fsCtReadWordBoard(town){
 if(!town)return null;
 const games=[...town.querySelectorAll('div[class^="game"]')];if(games.length>40)return null;
 const recognised=[];
 for(const game of games){
  const heads=[...game.querySelectorAll('h1,h2,h3,h4,[role="heading"],[class^="title"]')];
  if(heads.length>80)return null;
  const titles=heads.filter(h=>fsCtWordVisible(h,town)).map(h=>h.innerText);
  const key=fsChristmasGameContext(titles);
  if(key)recognised.push({game,key});
  else if(titles.some(t=>fsChristmasGameContext([t])))return null;
 }
 if(recognised.length!==1||recognised[0].key!=='word')return null;
 const game=recognised[0].game,nodes=[...game.querySelectorAll('div,ul,ol,span,p')];
 if(nodes.length>240)return {game,letters:null};
 const rows=[];
 for(const node of nodes){
  // A row of individual, visible letter tiles, each with exactly one letter.
  const children=[...node.children];
  if(children.length>=3&&children.length<=24&&children.every(el=>fsCtWordVisible(el,town)&&/^[A-Za-z]$/.test(el.innerText?.trim()||''))){
   rows.push({node,letters:children.map(el=>el.innerText.trim()).join('')});continue;
  }
  // Also accept a clearly labelled, visually rendered letters string.
  if(children.length===0&&fsCtWordVisible(node,town)){
   const match=node.innerText?.trim().match(/^(?:scrambled|jumbled) (?:word|letters)\s*:\s*([A-Za-z ]{3,48})$/i);
   if(match)rows.push({node,letters:match[1].replace(/ /g,'')});
   else if(/^[A-Z](?:\s+[A-Z]){2,23}$/.test(node.innerText?.trim()||''))rows.push({node,letters:node.innerText.replace(/\s/g,'')});
  }
 }
 // Never guess between separate visible rows.
 if(rows.length!==1)return {game,letters:null};
 return {game,letters:rows[0].letters.toUpperCase()};
}
function fsCtMountWordSuggestions(host,scope){
 let card=null,observed=null,observer=null,shown=null;
 const current=()=>host.isConnected&&host.dataset.ctOverlayScope===scope&&fsChristmasOverlayCurrent()&&String(verified?.id)+':'+fsSeasonalContext().event.year===scope;
 function enabled(){try{return fsChristmasGamePrefs(JSON.parse(localStorage.getItem('factionstaxx-christmas-game-prefs-v1:'+scope)||'null')).word===true;}catch{return false;}}
 function clear(){card?.remove();card=null;shown=null;}
 function suspend(){observer?.disconnect();observer=null;observed=null;clear();}
 function position(game){
  if(!card)return;
  const rect=game.getBoundingClientRect(),width=Math.min(360,innerWidth-16),height=card.getBoundingClientRect().height;
  if(rect.bottom>=0&&rect.bottom+height+12<=innerHeight){
   card.style.position='fixed';card.style.width=width+'px';card.style.top=Math.ceil(rect.bottom+4)+'px';card.style.left=Math.max(8,Math.min(innerWidth-width-8,rect.left))+'px';
  }else{card.style.position='';card.style.width='100%';card.style.top='';card.style.left='';}
 }
 function refresh(){
  if(!current()||!enabled()){suspend();return;}
  let result;try{result=fsCtReadWordBoard(document.querySelector('#christmastownroot'));}catch{suspend();return;}
  if(!result){suspend();return;}
  if(observed!==result.game){
   observer?.disconnect();observed=result.game;
   observer=new MutationObserver(refresh);
   observer.observe(observed,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class','style','hidden','aria-hidden']});
  }
  if(!result.letters){clear();return;}
  if(shown===result.letters&&card?.isConnected){position(result.game);return;}
  clear();shown=result.letters;
  const words=fsChristmasWordFix(result.letters).words;
  card=make('div',null,host,'sx-card');card.dataset.ctWordSuggestions='1';
  card.setAttribute('role','status');card.style.cssText='width:100%;max-width:360px;box-sizing:border-box;background:var(--sx-card,#19191f);color:var(--sx-text,#eee);padding:6px 8px;border:1px solid #477e70;border-radius:8px;font-size:13px;pointer-events:none;overflow-wrap:anywhere';
  make('strong','Word Fixer: '+result.letters,card);
  const list=make('div',words.length?words.map(w=>w.toUpperCase()).join('  /  '):'No match in local dictionary.',card);list.style.cssText='font-weight:600;line-height:1.6';
  make('small','Possible answers - enter manually',card,'sx-caption');
  host.prepend(card);position(result.game);
 }
 // Recheck on the existing overlay tick, plus changes within the recognised
 // game itself; lifecycle owner handles blur, navigation and permission loss.
 return {tick:refresh,suspend,dispose:suspend};
}
// END CHRISTMAS LIVE WORD SUGGESTIONS
// BEGIN CHRISTMAS MANUAL GARLAND
// Edge matching model for historical 5x5 puzzles. N,E,S,W = 1,2,4,8.
const fsGarlandTiles=Object.freeze({empty:[0],straight:[5,10],angle:[3,6,12,9],cross:[15]});
const fsGarlandSteps=[[-1,0,1,4],[0,1,2,8],[1,0,4,1],[0,-1,8,2]];
function fsGarlandNeighbour(i,d){
 const [dr,dc]=fsGarlandSteps[d],r=Math.floor(i/5)+dr,c=i%5+dc;
 return r>=0&&r<5&&c>=0&&c<5?r*5+c:-1;
}
// Independently verify the returned orientation against every recorded endpoint and shared edge.
function fsGarlandVerify(tiles,ends,rotations){
 if(!Array.isArray(tiles)||tiles.length!==25||!Array.isArray(ends)||ends.length!==2||!Array.isArray(rotations)||rotations.length!==25)return false;
 const masks=tiles.map((tile,i)=>Object.hasOwn(fsGarlandTiles,tile?.kind)&&Number.isInteger(rotations[i])?fsGarlandTiles[tile.kind][rotations[i]]:undefined);
 if(masks.some(mask=>mask===undefined))return false;
 const endpoint=new Set();
 for(const e of ends){
  if(!e||!Number.isInteger(e.cell)||e.cell<0||e.cell>=25||!Number.isInteger(e.side)||e.side<0||e.side>3||!masks[e.cell])return false;
  const j=fsGarlandNeighbour(e.cell,e.side),key=e.cell+':'+e.side;
  if(endpoint.has(key)||(j>=0&&masks[j]))return false;
  endpoint.add(key);
 }
 return masks.every((mask,i)=>fsGarlandSteps.every((step,d)=>{
  const j=fsGarlandNeighbour(i,d),edge=Boolean(mask&step[2]);
  return j>=0&&masks[j]&&mask?edge===Boolean(masks[j]&step[3]):edge===endpoint.has(i+':'+d);
 }));
}
function fsGarlandSolve(tiles,ends,budget=25000){
 const invalid=()=>({state:'invalid',rotations:[]});
 if(!Array.isArray(tiles)||tiles.length!==25||!Array.isArray(ends)||ends.length!==2||!Number.isSafeInteger(budget)||budget<1||budget>100000)return invalid();
 if(tiles.some(t=>!t||!Object.hasOwn(fsGarlandTiles,t.kind)||!Number.isInteger(t.rotation)||t.rotation<0||t.rotation>=fsGarlandTiles[t.kind].length))return invalid();
 const endpoint=new Set();
 for(const e of ends){
  if(!e||!Number.isInteger(e.cell)||e.cell<0||e.cell>=25||!Number.isInteger(e.side)||e.side<0||e.side>3||tiles[e.cell].kind==='empty')return invalid();
  const next=fsGarlandNeighbour(e.cell,e.side),key=e.cell+':'+e.side;
  if(endpoint.has(key)||(next>=0&&tiles[next].kind!=='empty'))return invalid();
  endpoint.add(key);
 }
 const domains=tiles.map((t,i)=>fsGarlandTiles[t.kind].map((mask,rotation)=>({mask,rotation})).filter(o=>fsGarlandSteps.every((step,d)=>{
  const j=fsGarlandNeighbour(i,d);
  if(j>=0&&tiles[j].kind!=='empty'&&t.kind!=='empty')return true;
  return Boolean(o.mask&step[2])===endpoint.has(i+':'+d);
 })));
 let visited=0,limited=false;
 function propagate(ds){
  let changed=true;
  while(changed){
   changed=false;
   for(let i=0;i<25;i++){
    if(!ds[i].length)return false;
    for(let d=0;d<4;d++){
     const j=fsGarlandNeighbour(i,d);if(j<0||tiles[i].kind==='empty'||tiles[j].kind==='empty')continue;
     const [,,bit,opposite]=fsGarlandSteps[d];
     const next=ds[i].filter(a=>ds[j].some(b=>Boolean(a.mask&bit)===Boolean(b.mask&opposite)));
     if(!next.length)return false;
     if(next.length!==ds[i].length){ds[i]=next;changed=true;}
    }
   }
  }
  return true;
 }
 function search(ds){
  if(++visited>budget){limited=true;return null;}
  if(!propagate(ds))return null;
  let i=-1;
  for(let n=0;n<25;n++)if(ds[n].length>1&&(i<0||ds[n].length<ds[i].length))i=n;
  if(i<0)return ds.map(d=>d[0].rotation);
  const len=fsGarlandTiles[tiles[i].kind].length,initial=tiles[i].rotation;
  const options=[...ds[i]].sort((a,b)=>(a.rotation-initial+len)%len-(b.rotation-initial+len)%len);
  for(const option of options){const copy=ds.slice();copy[i]=[option];const result=search(copy);if(result)return result;if(limited)return null;}
  return null;
 }
 const rotations=search(domains);
 if(!rotations)return {state:limited?'limit':'no-match',rotations:[]};
 if(!fsGarlandVerify(tiles,ends,rotations))return {state:'no-match',rotations:[]};
 return {state:'matched',rotations,clicks:rotations.map((rot,i)=>(rot-tiles[i].rotation+fsGarlandTiles[tiles[i].kind].length)%fsGarlandTiles[tiles[i].kind].length)};
}
// END CHRISTMAS MANUAL GARLAND
function fsGarlandRotationList(clicks){
 if(!Array.isArray(clicks)||clicks.length!==25||clicks.some(n=>!Number.isInteger(n)||n<0||n>3))return [];
 return clicks.flatMap((turns,i)=>turns?[{row:Math.floor(i/5)+1,column:i%5+1,turns}]:[]);
}
function renderChristmasGarland(parent,active){
 const detail=fsDetailPanel(parent,'Garland Assemble');
 make('p','Copy the 5 x 5 grid and both open ends from Torn. This checks matching tile edges only, using historical tile shapes. Apply rotations manually; verify the game accepts the result.',detail,'sx-caption');
 const options=[['empty',0,'Empty'],['straight',0,'NS'],['straight',1,'EW'],['angle',0,'NE'],['angle',1,'ES'],['angle',2,'SW'],['angle',3,'WN'],['cross',0,'NESW']];
 const glyphs=['','\u2502','\u2500','\u2514','\u250c','\u2510','\u2518','\u253c'];
 const grid=make('div',null,detail);grid.classList.add('fs-ct-garland-grid');grid.style.cssText='display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px';
 const cells=[];
 const entryStatus=fsStatusNotice(detail,'Copy the grid and both endpoints.');
 const output=fsStatusNotice(detail,null,'sx-card','div');
 const invalidate=()=>{output.replaceChildren();for(const select of cells)select.style.outline='';};
 detail.addEventListener('toggle',()=>{if(!detail.open)invalidate();});
 for(let i=0;i<25;i++){
  const select=make('select',null,grid);select.style.cssText='min-width:0;width:100%;min-height:44px;padding:0;text-align:center;font-size:14px';
  select.setAttribute('aria-label','Row '+(Math.floor(i/5)+1)+', column '+(i%5+1)+' tile');
  for(let j=0;j<options.length;j++){const opt=make('option',glyphs[j]?glyphs[j]+' '+options[j][2]:'-',select);opt.value=String(j);}
  select.value='0';select.onchange=()=>{invalidate();paintEntry();};cells.push(select);
 }
 const inputs=[];
 for(let n=0;n<2;n++){
  const row=fsHeadingRow(detail,'End '+(n+1));
  const cell=make('select',null,row);cell.setAttribute('aria-label','End '+(n+1)+' tile');
  const none=make('option','Choose tile',cell);none.value='';
  for(let i=0;i<25;i++){const opt=make('option','R'+(Math.floor(i/5)+1)+' C'+(i%5+1),cell);opt.value=String(i);}
  const side=make('select',null,row);side.setAttribute('aria-label','End '+(n+1)+' side');
  const blank=make('option','Choose side',side);blank.value='';
  for(const [d,name] of ['Top','Right','Bottom','Left'].entries()){const opt=make('option',name,side);opt.value=String(d);}
  row.style.cssText='display:grid;grid-template-columns:auto minmax(0,1fr) minmax(0,1fr);gap:4px;align-items:center';
  for(const select of [cell,side])select.style.cssText='min-width:0;width:100%;min-height:44px';
  cell.onchange=side.onchange=()=>{invalidate();paintEntry();};inputs.push({cell,side});
 }
 function paintEntry(){
  const tiles=cells.filter(c=>c.value!=='0').length,ends=inputs.filter(e=>e.cell.value!==''&&e.side.value!=='').length;
  entryStatus.textContent=tiles+' non-empty tiles | '+ends+'/2 endpoints entered. Check the entire grid against Torn.';
 }
 paintEntry();
 const actions=make('div',null,detail);actions.style.cssText='display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:4px';
 detail.insertBefore(actions,output);
 fsTouchButton('Calculate rotations',actions,()=>{
  if(!active())return;invalidate();
  const tiles=cells.map(c=>{const [kind,rotation]=options[Number(c.value)];return {kind,rotation};});
  const ends=inputs.map(e=>({cell:e.cell.value===''?NaN:Number(e.cell.value),side:e.side.value===''?NaN:Number(e.side.value)}));
  const result=fsGarlandSolve(tiles,ends);
  if(result.state!=='matched'){make('p',result.state==='invalid'?'Check the two open ends and grid.':result.state==='limit'?'Search limit reached; no result confirmed.':'No edge-matching arrangement found. Check copied tiles and ends.',output);return;}
  const moves=result.clicks.reduce((a,b)=>a+b,0);
  make('strong',moves?moves+' clockwise rotations suggested':'No rotations needed for edge matching',output);
  const map=make('div',null,output);map.style.cssText='display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;margin-top:6px';
  result.clicks.forEach((n,i)=>{
   const tile=tiles[i],target=options.findIndex(o=>o[0]===tile.kind&&o[1]===result.rotations[i]);
   const node=make('div',null,map);node.style.cssText='display:grid;gap:2px;justify-items:center;min-width:0;padding:6px 1px;border-radius:4px;'+(n?'background:#f5d76e;color:#211a08;font-weight:bold':'border:1px solid #64748b');
   const symbol=make('span',glyphs[target]||'-',node);symbol.style.cssText='font-size:22px;line-height:1';
   make('small',tile.kind==='empty'?'-':n?'Turn '+n:'Keep',node).style.fontSize='10px';
   node.setAttribute('aria-label','Row '+(Math.floor(i/5)+1)+', column '+(i%5+1)+': '+(options[target]?.[2]||'Empty')+', '+n+' clockwise rotations');
   if(n)cells[i].style.outline='2px solid #f5d76e';
  });
  const list=fsGarlandRotationList(result.clicks);
  if(list.length){
   const steps=make('details',null,output);make('summary',list.length+' tiles to turn | row-by-row instructions',steps);
   for(const step of list){const row=make('div',null,steps,'sx-row');make('span','Row '+step.row+', column '+step.column,row);make('strong',step.turns+' clockwise',row);}
  }
  make('p','Yellow tiles need the shown number of clockwise turns. Each symbol shows the target orientation. Keep means unchanged. This is an edge-matching candidate, not a verified game win.',output,'sx-caption');
 });
 fsTouchButton('Reset grid',actions,()=>{if(!active())return;if((cells.some(c=>c.value!=='0')||inputs.some(e=>e.cell.value!==''||e.side.value!==''))&&!window.confirm('Clear the entered Garland grid and endpoints?'))return;if(!active())return;for(const c of cells)c.value='0';for(const e of inputs){e.cell.value='';e.side.value='';}invalidate();paintEntry();});
 return detail;
}
