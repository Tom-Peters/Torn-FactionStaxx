// BEGIN CHRISTMAS MANUAL WORD GAMES
// Independent, deliberately non-exhaustive seasonal vocabulary. No game payload or auto-input.
const fsChristmasWordBank=Object.freeze(('advent angel angels bauble baubles bell bells candle candles candy carol carols chestnut chimney christingle christmas cracker cranberry decoration december elf elves evergreen festive fir firs fireplace frost fruitcake gift gifts gingerbread gold goodwill greeting holly ice icicle icicles ivy joy lantern lights manger mistletoe mittens nativity noel nutcracker ornament ornaments partridge pinecone present presents reindeer ribbon roast robin rudolph sack santa scarf scrooge season sleigh snow snowball snowflake snowman star stars stocking stockings sugarplum tinsel toy toys tradition tree trees turkey unwrap wassail winter wonder workshop wreath wrapping yule').split(' '));
// Multi-word entries remain distinct from single words in Hangman.
const fsChristmasPhrases=Object.freeze(['candy cane','fir tree','holly and ivy','gingerbread man','jack frost','mince pie','north pole','pine cone','plum pudding','saint nick','santa claus','twelfth night','yule log','ice skates','wise men','silent night','christmas eve','christmas day','christmas tree','sleigh bells','snow angel']);
function fsChristmasWordCandidates(extra=''){
 const additions=typeof extra==='string'?extra.slice(0,2000).split(/[,\n;]/):[];
 return [...new Set([...fsChristmasWordBank,...fsChristmasPhrases,...additions].map(w=>w.trim().toLowerCase().replace(/ +/g,' ')).filter(w=>/^[a-z]+(?: [a-z]+)*$/.test(w)&&w.length<=40))].sort();
}
// Additional common anagrams, separate from Hangman's seasonal vocabulary.
const fsChristmasWordFixAlternatives=Object.freeze(('sown owns now won own on no ow was saw war raw ward draw reward drawer redraw wear ware near earn rain ran air star rats arts tars tsar stop pots tops post spot opts step pets pest sept east eats seat teas sate teasel steal stale slate least tales teals tale late teal alert alter later art rat tar car arc act cat cold clod coal cola coat taco note tone stone tones onset notes scone cones once cone acre care race scared sacred cider cried fried fired read dear dare deal dale lead lade live evil veil vile love vole save vase seal sale ales leas pale leap peal plea plate petal pleat leapt apple paper pear reap pare bear bare bread beard bared board broad night thing inch chin listen silent enlist inlets tinsel noel lone rose sore ores roes tree tier rite tire fire rife frost forts soft loft gift lift sift list slit silt silk milk mist time mite emit item team tame mate meat steam teams meats mates stars stares tears rates stare aster taser rest erst nest nets sent tens ten net ate eat tea elf fell bell well tell sell spell snowman winter twiner wreath thawer angle angel glean gleaned tangled glade ledge lodge pine spin pins snip nip pin lip pile slip lips').split(' '));
// Curated seasonal and everyday gift/holiday vocabulary for Word Fixer only.
// Independently authored, not an extracted game answer list.
const fsChristmasWordFixSeasonal=Object.freeze((
 'adorn adornment adornments advents afternoon allspice almond almonds angelic antarctic antler antlers apple apples ' +
 'arctic ash ashes avalanche avalanches bag bags bake baked baker bakers bakery baking ballerina ' +
 'ballerinas ballet balloon balloons banquet banquets basket baskets batter beanie beanies bear bears bedtime ' +
 'beef berries berry bethlehem beverage beverages bicycle bicycles bike bikes bird birds biscuit biscuits ' +
 'blanket blankets blessing blessings blitzen blizzard blizzards blocks blue bonnet boot booties boots bough ' +
 'boughs bow bowl bowls bows bowtie bowties box boxes branch branches brandy breakfast bricks ' +
 'bronze bubbles bubbly buck bucks buffet building bundle bundles bundling bunting butter cabbage cabin ' +
 'cabins cacao cake cakes calendar calendars calling camel camels candelabra candies candlelight candlelit candlestick ' +
 'candlesticks cane canes caramel card cardboard cardinal cardinals cards caring caroling caroller carollers carolling ' +
 'carrot carrots cedar cedars celebrate celebrated celebrates celebrating celebration celebrations cellophane champagne charitable charities ' +
 'charity cheer cheerful cheerfulness cheerily cheers cherries cherry chestnuts chicken chickens chill chilly chime ' +
 'chimes chimneys chocolate chocolates choir choirs chorus choruses christ christmassy christmastime cider cinnamon claus ' +
 'clementine clementines clove cloves coal coals coat coats cocoa coffee cold comet comfort comforts ' +
 'concert concerts cone cones confetti conifer conifers cook cooked cookie cookies cooking cool cosy ' +
 'cottage cottages countdown countdowns counting courier couriered cozy crackers cranberries cream creamy crisp crispness ' +
 'crown crowns cuisine cup cupcake cupcakes cupid cups currant currants custard custards custom customs ' +
 'cutlery dance dancer dancers dances dancing dasher date dates dawn decor decorate decorated decorating ' +
 'decorations decorator deer deliver delivered deliveries delivering delivery dickens dinner dinners dish dishes doll ' +
 'dolls donate donation donations donkey donkeys donner dough dove doves drink drinks drum drummer ' +
 'drummers drumming drums duck ducks dusk earmuffs earphones egg eggnog eggs ember embers envelope ' +
 'envelopes eve evening evergreens exchange exchanges fair fairies fairs fairy fairyland fairylight families family ' +
 'father fawn feast feasts festival festivals festivities festivity fig figs fire fireplaces fires firewood ' +
 'firework fireworks fizz flame flames flannel fleece flicker flickering flour flurries flurry flute flutes ' +
 'foliage forest forests fork forks frankincense freezing friend friends frostbite frosted frosting frostings frostwork ' +
 'frosty frozen fruitcakes fudge game games gammon garland garlands gather gathering gatherings geese generosity ' +
 'generous giftbox giftcard giftcards giftwrap ginger giveaway giveaways giver giving glacier glaciers glad gladden ' +
 'glass glasses gleam gleaming glitter glittery globe globes glove gloves glow glowing glows goblet ' +
 'goblets golden goose grate grates gratitude gravy green greenery greetings grinch grocer guest guests ' +
 'hail halo halos ham hamper hampers hams happiness happy harmonies harmony hat hats hazelnut ' +
 'hazelnuts hearth hearths heaven heavenly hen hens holiday holidaying holidays honey hoof hooves hope ' +
 'hopeful hospitable hospitality hot humbug hymn hymns icebox icebreaker icecap iced iceland iceman icing ' +
 'icy incense inn innkeeper inns january jesus jingle jingled jingles jingling joke jokes jollity ' +
 'jolly joseph joyful joyfully joyous jug jugs jumper jumpers kettle kindling kindness kindnesses kitchen ' +
 'kitchens knife knives knot knots krampus label labels ladies lady lamb lambs lamp lamps ' +
 'lanterns laugh laughs laughter laying leaf leaping leaves letter letters light lighting list lists ' +
 'lodge lodges log logs lollipop lollipops lord lords love loving lovingly lunch magic magical ' +
 'maid maids mail mailbox mall mandarin mandarins mangers mantel mantelpiece mantelpieces mantle marbles marionette ' +
 'market markets marshmallow marshmallows mary marzipan melodies melody merrily merriment merry merrymaking message messages ' +
 'midnight milk milking mince mincemeat mint mints miracle miracles mitten molasses morning mother mug ' +
 'mugs mulled music musical myrrh napkin napkins needle needles night nights nog north nougat ' +
 'nut nutmeg nuts open opened opening orange oranges ornamentation ox oxen pack package packages ' +
 'packed packer packet packets packing packs pageant pageants pajamas pantomime paper papers parade parades ' +
 'parcel parcels parsnip parsnips parties partridges party pastries pastry peace peaceful peacefully pear pears ' +
 'peas pecan pecans penguin penguins peppermint peppermints pie pies pillow pillows pine pinecones pines ' +
 'pinewood piper pipers piping pitcher plate plates platter platters plum plums poinsettia poinsettias polar ' +
 'pole poles pork port post postage postbox postcard postcards potato potatoes powder powdery praline ' +
 'pralines prancer promise promises pudding puddings punch puppet puppets purple puzzle puzzles pyjama pyjamas ' +
 'quilt quilts raisin raisins recipe recipes recipient recipients recital recitals red rejoice rejoicing resolution ' +
 'resolutions reunion reunions ribbons riddle riddles ring ringer ringers ringing rings rink rinks ritual ' +
 'rituals roasted roasting roasts robins robot robots rockinghorse sackful sacks satsuma satsumas sauce sauces ' +
 'savior saviour scarves scissors scooter scooters seasonal seasons secret secrets sharing sheep shepherd shepherds ' +
 'sherry shimmer shimmering shine shining shiny shoes shop shopper shoppers shopping shops shortbread shovel ' +
 'shovels silver silvery singer singers singing skate skater skaters skates skating ski skier skiers ' +
 'skiing skirt skirts skis sled sledding sledge sledges sledging sleds sleet sleighbell sleighbells sleighing ' +
 'sleighs slipper slippers smile smiles smoke smoky snap snaps snowballs snowbird snowbirds snowbound snowdrift ' +
 'snowdrifts snowdrop snowdrops snowfall snowfalls snowflakes snowglobe snowglobes snowing snowmen snowmobile snowmobiles snowplough snowplow ' +
 'snows snowshoe snowshoeing snowshoes snowstorm snowstorms snowwoman snowy sock socks solace song songs soot ' +
 'sooty sound sounds south sparkle sparkles sparkling spice spiced spices spoon spoons spray sprays ' +
 'sprout sprouts spruce spruces stable stables stall stalls stamp stamps stand stands starlight starry ' +
 'stories story streamer streamers string stuffing sugar sugars sultana sultanas supper surprise surprises swan ' +
 'swans sweater sweaters sweet sweets swimming syrup table tablecloth tables tag tags tale tales ' +
 'tangerine tangerines tape tapes tea teddies teddy thankful thanks thermal thermals tidings tissue toast ' +
 'toasting toasts toasty toboggan toboggans toffee toffees together topper toppers town towns toybox toyboxes ' +
 'toyshop traditions train trains tray trays treacle treetop treetops trim trimming trimmings trims truffle ' +
 'truffles trumpet trumpets turkeys turtle twig twigs twine unbox unboxed unboxing unpack unpacked unpacking ' +
 'unwrapped unwrapping vacation vacationing vacations vegetable vegetables village villages visit visitor visitors visits vixen ' +
 'volunteer volunteering volunteers walnut walnuts warm warmer warmth welcome white wine wintergreen wintertime wintry ' +
 'wise wisemen wish wishes wishlist wishlists wonderful wood woodland woodman woods woodsman wool woolly ' +
 'workshops wrap wrapped wrapper wrappers wraps wreaths yuletide'
).split(' '));
// Common phrases first; independent vocabulary, not a native game answer list.
const fsChristmasWordFixPhrases=Object.freeze(('father christmas|christmas card|christmas cards|christmas cracker|christmas pudding|christmas dinner|christmas lights|christmas stocking|christmas carol|christmas present|christmas market|christmas spirit|christmas cheer|christmas wreath|christmas miracle|merry christmas|happy christmas|happy new year|new year|new years eve|new years day|boxing day|god rest ye|deck the halls|jingle bells|jingle bell|let it snow|holy night|o holy night|white christmas|winter wonderland|snow globe|snow angel|snow day|snow storm|snow ball|snow man|ice skating|ice skate|ice rink|ice cold|polar bear|hot chocolate|hot cocoa|mulled wine|figgy pudding|brandy butter|roast turkey|roast dinner|candy canes|sugar plum|sugar plums|gingerbread house|ginger bread|turtle dove|turtle doves|calling birds|gold rings|french hens|partridge in a pear tree|three wise men|wise man|little drummer boy|santa hat|santa sack|santa sleigh|santas sleigh|santas elves|santas grotto|secret santa|gift wrap|gift tag|gift box|gift bag|wrapping paper|paper chain|fairy lights|frosty the snowman|holy spirit|north star|peace on earth|good tidings|good will|love and joy|a white christmas|a christmas carol|night before christmas|the north pole|the first noel|joy to the world|away in a manger|on a sleigh|in the snow').split('|'));
function fsChristmasWordFix(raw,extra='',blankCount=null){
 if(typeof raw!=='string'||raw.length>60||!/^[a-z _]+$/i.test(raw)||!/[a-z]/i.test(raw))return {valid:false,words:[]};
 const explicit=(raw.match(/_/g)||[]).length;
 const spaces=blankCount===null?(explicit||null):blankCount;
 const signature=x=>x.toLowerCase().replace(/[ _]/g,'').split('').sort().join('');
 const key=signature(raw);
 if(spaces!==null&&(!Number.isInteger(spaces)||spaces<0||spaces>=key.length||(explicit&&explicit!==spaces)))return {valid:false,words:[]};
 const matches=w=>signature(w)===key&&(spaces===null||w.split(' ').length===spaces+1);
 const seasonal=[...new Set([...fsChristmasWordCandidates(extra),...fsChristmasWordFixSeasonal,...fsChristmasWordFixPhrases])].filter(matches).sort();
 const alternatives=[...new Set(fsChristmasWordFixAlternatives)].filter(w=>matches(w)&&!seasonal.includes(w)).sort();
 const found=new Set([...seasonal,...alternatives]);
 // Legacy manual input permits whitespace as formatting; native tile count
 // and explicit manual underscores enable an exact multi-word search.
 if(spaces===null||spaces===0)return {valid:true,words:[...found]};
 // A sorted multiset subtraction preserves every repeated letter. Search
 // dictionary words by length, allowing every positive length composition
 // of the remaining letters across exactly spaces+1 ordered words.
 function subtract(remainder,word){
  let out='',i=0;
  for(const ch of remainder){if(ch===word[i])i++;else out+=ch;}
  return i===word.length?out:null;
 }
 const vocabulary=[...new Set([...fsChristmasWordCandidates(extra),...fsChristmasWordFixSeasonal,...fsChristmasWordFixAlternatives,'a','i','an','and','the','of','to','in','for','on','at','with','is','it','as','be','by','my','your','his','her','our','jack',...fsChristmasWordFixPhrases.flatMap(p=>p.split(' '))])].filter(w=>/^[a-z]+$/.test(w));
 const byLength=new Map();
 for(const word of vocabulary){
  if(word.length>key.length-spaces)continue;
  const sig=signature(word);
  if(subtract(key,sig)===null)continue;
  if(!byLength.has(word.length))byLength.set(word.length,[]);
  byLength.get(word.length).push({word,sig});
 }
 // Bound CPU/output on long or extremely ambiguous boards; never pass
 // partial/nonmatching phrases off as answers. Known phrases stay first.
 let work=0,truncated=false;
 const dead=new Set(),maxWork=100000,maxResults=200;
 function visit(remainder,wordsLeft,prefix){
  if(work>=maxWork||found.size>=maxResults){truncated=true;return false;}
  if(wordsLeft===0){if(remainder)return false;found.add(prefix.join(' '));return true;}
  if(remainder.length<wordsLeft)return false;
  const state=remainder+':'+wordsLeft;
  if(dead.has(state))return false;
  let matched=false;
  const min=wordsLeft===1?remainder.length:1,max=remainder.length-wordsLeft+1;
  for(let length=min;length<=max&&!truncated;length++){
   for(const candidate of byLength.get(length)||[]){
    if(++work>maxWork||found.size>=maxResults){truncated=true;break;}
    const rest=subtract(remainder,candidate.sig);
    if(rest!==null&&visit(rest,wordsLeft-1,[...prefix,candidate.word]))matched=true;
    if(truncated)break;
   }
  }
  if(!matched&&!truncated)dead.add(state);
  return matched;
 }
 visit(key,spaces+1,[]);
 return {valid:true,words:[...found],truncated};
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
 const letters=field(word,'Jumbled letters (use _ for each blank tile)','e.g. SKOFCRTA_J',60),wordExtra=extraField(word),wordOut=resultBox(word);
 const updateWord=()=>{wordOut.replaceChildren();if(!active()||!enabled('word')||!letters.value.trim())return;const r=fsChristmasWordFix(letters.value,wordExtra.value);if(!r.valid){make('p','Enter letters A-Z; use _ for each blank tile.',wordOut);return;}showWords(wordOut,r.words);if(r.truncated)make('small','Search limit reached; other combinations may exist.',wordOut,'sx-caption');};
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
function fsCtWordTileLetter(el,town){
 if(!fsCtWordVisible(el,town))return null;
 const text=el.innerText?.trim()||'';
 if(/^[A-Za-z]$/.test(text))return text;
 if(text)return null;
 // Support only actual, rendered single-letter image labels or SVG text;
 // never infer letters from asset names, sprite offsets or hidden data.
 const images=el.matches('img')?[el]:[...el.querySelectorAll('img')];
 if(images.length===1&&images[0].complete&&images[0].naturalWidth>0&&fsCtWordVisible(images[0],town)&&/^[A-Za-z]$/.test(images[0].alt))return images[0].alt;
 const svg=el.matches('text')?[el]:[...el.querySelectorAll('svg text')];
 if(svg.length===1&&fsCtWordVisible(svg[0],town)&&/^[A-Za-z]$/.test(svg[0].textContent.trim()))return svg[0].textContent.trim();
 if(el.children.length===0){
  const rendered=['::before','::after'].map(p=>getComputedStyle(el,p)).filter(css=>css.display!=='none'&&css.visibility==='visible'&&Number(css.opacity)>0&&parseFloat(css.fontSize)>0).map(css=>css.content?.match(/^["']([A-Za-z])["']$/)?.[1]).filter(Boolean);
  if(rendered.length===1)return rendered[0];
 }
 return null;
}
// Live Firefox evidence: #ct-wrap > .status-area-container > ctMiniGameWrapper
// contains contentWrapper > gameBoardWrapper > game-board, with matching
// background/draggable lists. A second owner diagnostic confirmed a native LI
// has visible innerText "C" and no background/pseudo images. Match stable
// CSS-module prefixes, not build hashes.
function fsCtReadNativeWordBoard(){
 const native=document.querySelector('#ct-wrap');
 if(!native)return null;
 const boards=[...native.querySelectorAll('.status-area-container > div[class^="ctMiniGameWrapper___"] > div[class^="contentWrapper___"] > div[class^="gameBoardWrapper___"] > div[class^="game-board___"]')];
 if(boards.length!==1)return null;
 const game=boards[0],draggable=[...game.children].filter(el=>el.matches('ul[class^="lists-draggable___"]')),background=[...game.children].filter(el=>el.matches('ul[class^="lists-background___"]'));
 if(draggable.length!==1||background.length!==1)return null;
 const tiles=[...draggable[0].children],slots=[...background[0].children];
 if(tiles.length<3||tiles.length>24||tiles.length!==slots.length||!tiles.every(el=>el.matches('li[role="button"]'))||!slots.every(el=>el.matches('li')))return null;
 // Require native game/letter visibility; no hidden or covered tile reads.
 if(!tiles.some(el=>fsCtWordVisible(el,native))&&!fsCtWordVisible(game,native))return null;
 const message=[...game.children].find(el=>el.matches('div[class^="message___"]')&&fsCtWordVisible(el,native));
 const guide=message?.innerText?.trim()==='Drag and drop letters to arrange them into a word.'?message:null;
 // Only read the visible native tile text established by Firefox evidence.
 // A changed visible message can indicate completion/timeout: clear results.
 const letters=message&&!guide?[]:tiles.map(el=>{
  if(!fsCtWordVisible(el,native))return null;
  const text=el.innerText?.trim()||'';
  if(/^[A-Za-z]$/.test(text))return text;
  // The owner screenshot confirms a real empty tile among the native
  // draggable buttons. Require the active guide, a visible, genuinely
  // empty leaf, and no rendered image/pseudo glyph; do not confuse a
  // hidden/unreadable letter or a background slot with a space.
  if(!guide||text||el.textContent?.trim()||el.children.length||getComputedStyle(el).backgroundImage!=='none')return null;
  if(['::before','::after'].some(p=>{const css=getComputedStyle(el,p);return css.display!=='none'&&css.visibility==='visible'&&Number(css.opacity)>0&&!['none','normal','""',"''",'" "'].includes(css.content);}))return null;
  return '_';
 });
 const spaceCount=letters.filter(ch=>ch==='_').length;
 return {game,guide,tiles,spaceCount,letters:letters.length===tiles.length&&letters.every(Boolean)&&spaceCount<tiles.length-spaceCount?letters.join('').toUpperCase():null};
}
function fsCtReadWordBoard(town){
 const verifiedBoard=fsCtReadNativeWordBoard();if(verifiedBoard)return verifiedBoard;
 if(!town)return null;
 const games=[...town.querySelectorAll('div[class^="game"],[role="dialog"],[aria-modal="true"]')];if(games.length>40)return null;
 // Some native modals are mounted outside the map root. Require both
 // screenshot anchors before accepting a separately mounted dialog.
 const portals=[...document.querySelectorAll('[role="dialog"],[aria-modal="true"],div[class^="game"],div[class^="modal"]')].filter(el=>!town.contains(el)&&!el.contains(town)&&!el.closest('#factionstaxx-root')).slice(0,40);
 // Native game can render a plain span title, not an h2. Match the exact
 // visible title and the actual drag/drop instruction from owner screenshot.
 const guideText='Drag and drop letters to arrange them into a word.';
 const recognised=new Map();
 const scopes=[...games,town,...portals];
 for(const scope of scopes){
  const native=town.contains(scope)?town:scope;
  const labels=[...scope.querySelectorAll('h1,h2,h3,h4,[role="heading"],[class^="title"],span,p,div,strong,header')];
  if(labels.length>800)continue;
  const visible=labels.filter(el=>el.children.length===0&&el.getClientRects().length&&fsCtWordVisible(el,native));
  const titles=visible.filter(el=>el.innerText?.trim()==='Word Fixer');
  const guides=visible.filter(el=>el.innerText?.trim()===guideText);
  if(titles.length!==1||guides.length>1)continue;
  const title=titles[0],guide=guides[0]||null;
  if(!guide&&(scope===town||native!==town))continue;
  if(recognised.has(title)&&(recognised.get(title).guide||!guide))continue;
  let game=scope;
  if(guide){
   let shared=title.parentElement;
   while(shared&&shared!==scope&&!shared.contains(guide))shared=shared.parentElement;
   if(!shared||!shared.contains(guide)||shared===town)continue;
   game=shared;
  }
  const headings=[...game.querySelectorAll('h1,h2,h3,h4,[role="heading"],[class^="title"]')].filter(el=>fsCtWordVisible(el,native));
  if(headings.some(el=>{const key=fsChristmasGameContext([el.innerText]);return key&&key!=='word';}))continue;
  recognised.set(title,{game,guide,title,native});
 }
 if(recognised.size!==1)return null;
 const {game,guide,native}=[...recognised.values()][0],nodes=[...game.querySelectorAll('div,ul,ol,span,p,li,table,tr,td,section')];
 if(nodes.length>240)return {game,guide,letters:null};
 const rows=[];
 for(const node of nodes){
  const children=[...node.children];
  if(children.length>=3&&children.length<=24){
   const letters=children.map(el=>fsCtWordTileLetter(el,native));
   if(letters.every(Boolean)){
    const rects=children.map(el=>el.getBoundingClientRect());
    // A single row of tiles, not unrelated vertical labels.
    if(rects.every(r=>r.width>0&&r.height>0&&r.bottom>rects[0].top&&r.top<rects[0].bottom))
     rows.push({node,tiles:children,letters:letters.join('')});
    continue;
   }
  }
  if(children.length===0&&fsCtWordVisible(node,native)){
   const text=node.innerText?.trim()||'';
   const match=text.match(/^(?:scrambled|jumbled) (?:word|letters)\s*:\s*([A-Za-z ]{3,48})$/i);
   if(match)rows.push({node,tiles:[node],letters:match[1].replace(/ /g,'')});
   else if(/^[A-Z](?:\s+[A-Z]){2,23}$/.test(text))rows.push({node,tiles:[node],letters:text.replace(/\s/g,'')});
  }
 }
 if(rows.length!==1)return {game,guide,letters:null};
 return {game,guide,tiles:rows[0].tiles,letters:rows[0].letters.toUpperCase()};
}
function fsCtMountWordSuggestions(host,scope){
 let card=null,observed=null,observer=null,shown=null,lease=0,leaseTimer=0,disposed=false;
 const scopeCurrent=()=>!disposed&&host.isConnected&&host.dataset.ctOverlayScope===scope&&String(verified?.id)+':'+fsSeasonalContext().event.year===scope;
 const current=()=>scopeCurrent()&&(fsChristmasOverlayCurrent()||(fsChristmasOverlayChromeAllowed()&&performance.now()<lease));
 function enabled(){try{return fsChristmasGamePrefs(JSON.parse(localStorage.getItem('factionstaxx-christmas-game-prefs-v1:'+scope)||'null')).word===true;}catch{return false;}}
 function clear(){card?.remove();card=null;shown=null;}
 function suspend(){lease=0;clearTimeout(leaseTimer);leaseTimer=0;observer?.disconnect();observer=null;observed=null;clear();}
 function touch(e){
  if(!e.isTrusted||!scopeCurrent()||!enabled()||!fsChristmasOverlayChromeAllowed()||!e.target?.closest)return;
  if(!e.target.closest('#christmastownroot')&&!e.target.closest('#ct-wrap .status-area-container div[class^="ctMiniGameWrapper___"]')){
   const portal=e.target.closest('[role="dialog"],[aria-modal="true"],div[class^="game"],div[class^="modal"]');
   if(!portal||portal.closest('#factionstaxx-root'))return;
   const result=fsCtReadWordBoard(document.querySelector('#christmastownroot'));
   if(!result?.game.contains(e.target))return;
  }
  lease=performance.now()+3000;clearTimeout(leaseTimer);
  leaseTimer=setTimeout(()=>{if(!fsChristmasOverlayCurrent())suspend();},3000);
  refresh();
 }
 document.addEventListener('pointerdown',touch,true);document.addEventListener('pointerup',touch,true);
 document.addEventListener('touchstart',touch,true);document.addEventListener('touchend',touch,true);
 function dispose(){disposed=true;suspend();document.removeEventListener('pointerdown',touch,true);document.removeEventListener('pointerup',touch,true);document.removeEventListener('touchstart',touch,true);document.removeEventListener('touchend',touch,true);}
 function position(result){
  if(!card)return;
  const rect=result.game.getBoundingClientRect(),tiles=result.tiles.map(el=>el.getBoundingClientRect());
  const bottom=Math.max(...tiles.map(r=>r.bottom)),left=Math.min(...tiles.map(r=>r.left)),right=Math.max(...tiles.map(r=>r.right));
  const width=Math.max(0,Math.min(360,right-left,rect.width-16,innerWidth-16));
  const x=Math.max(8,Math.min(innerWidth-width-8,left+(right-left-width)/2)),y=Math.ceil(bottom+8);
  card.style.width=width+'px';
  const height=card.getBoundingClientRect().height,limit=Math.min(innerHeight-8,rect.bottom-8,result.guide?result.guide.getBoundingClientRect().top-8:Infinity);
  // Show directly under the tiles only if the native game owns that space
  // and no native interactive element occupies the proposed card area.
  const safe=width>=90&&height>0&&y+height<=limit&&[x+4,x+width/2,x+width-4].every(px=>{
   const hit=document.elementFromPoint(px,y+height/2);
   return hit&&result.game.contains(hit)&&!hit.closest('button,input,select,textarea,a,[role="button"],[draggable="true"]');
  });
  if(safe){
   if(card.parentElement!==document.body)document.body.append(card);
   card.style.position='fixed';card.style.zIndex='2147483000';card.style.top=y+'px';card.style.left=x+'px';
   return;
  }
  if(card.parentElement!==host)host.prepend(card);
  const fallbackWidth=Math.min(360,innerWidth-16);card.style.zIndex='';
  if(rect.bottom>=0&&rect.bottom+height+12<=innerHeight){
   card.style.position='fixed';card.style.width=fallbackWidth+'px';card.style.top=Math.ceil(rect.bottom+4)+'px';card.style.left=Math.max(8,Math.min(innerWidth-fallbackWidth-8,rect.left))+'px';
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
  if(shown===result.letters&&card?.isConnected){position(result);return;}
  clear();shown=result.letters;
  const search=fsChristmasWordFix(result.letters,'',result.spaceCount??null),words=search.words;
  card=make('div',null,host,'sx-card');card.dataset.ctWordSuggestions='1';
  card.setAttribute('role','status');card.style.cssText='width:100%;max-width:360px;box-sizing:border-box;background:var(--sx-card,#19191f);color:var(--sx-text,#eee);padding:8px;border:1px solid #477e70;border-radius:8px;font:13px system-ui;text-align:center;pointer-events:none!important;overflow-wrap:anywhere';
  make('strong','Word Fixer: '+result.letters+(result.spaceCount?' ('+result.spaceCount+' space'+(result.spaceCount===1?'':'s')+')':''),card);
  const list=make('div',words.length?words.slice(0,6).map(w=>w.toUpperCase()).join('  /  '):'No match in local dictionary.',card);list.style.cssText='font-size:clamp(18px,5vw,26px);font-weight:800;line-height:1.4;color:#9ff0c5';
  make('small',(words.length>6?'Showing 6 of '+words.length+' matches. ': '')+(search.truncated?'Search limited. ':'')+'Possible answers - enter manually',card,'sx-caption');
  host.prepend(card);position(result);
 }
 // Recheck on the existing overlay tick, plus changes within the recognised
 // game itself; lifecycle owner handles blur, navigation and permission loss.
 return {tick:refresh,suspend,dispose};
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
