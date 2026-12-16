// BEGIN CHRISTMAS MANUAL ASSISTANT
// Historical rules: unique digits 1-9, G correct position, O elsewhere, R absent.
// Manual scratchpad only: scoped to the current page, account and event year.
const fsChristmasScratchpads=new Map();
function fsChristmasScratchpad(member,year){
 const key=String(member)+':'+String(year);
 if(!fsChristmasScratchpads.has(key))fsChristmasScratchpads.set(key,{history:[],guess:'',clues:['','',''],keys:{Bronze:'',Silver:'',Gold:''}});
 return fsChristmasScratchpads.get(key);
}
function fsChestClearDraft(state){state.guess='';state.clues=['','','']}
function fsChestReset(state){state.history.length=0;fsChestClearDraft(state)}
function fsChestCodes(){
 const codes=[];
 for(let a=1;a<=9;a++)for(let b=1;b<=9;b++)for(let c=1;c<=9;c++)if(a!==b&&a!==c&&b!==c)codes.push(''+a+b+c);
 return codes;
}
function fsChestValidGuess(guess){return typeof guess==='string'&&/^[1-9]{3}$/.test(guess)&&new Set(guess).size===3}
function fsChestFeedback(code,guess){
 return [...guess].map((d,i)=>code[i]===d?'G':code.includes(d)?'O':'R').join('');
}
function fsChestSolve(history){
 if(!Array.isArray(history)||history.length>4||history.some(h=>!fsChestValidGuess(h?.guess)||!/^[GOR]{3}$/.test(h?.feedback||'')))return {valid:false,count:0,candidates:[],next:null};
 const candidates=fsChestCodes().filter(code=>history.every(h=>fsChestFeedback(code,h.guess)===h.feedback));
 let next=null,best=Infinity,bestSum=Infinity;
 if(history.length<4&&candidates.length&&!history.some(h=>h.feedback==='GGG')){
  if(!history.length)next='123';
  else if(candidates.length===1)next=candidates[0];
  else if(history.length===3)next=candidates[0];
  else for(const guess of fsChestCodes()){
   if(history.some(h=>h.guess===guess))continue;
   const groups=new Map();
   for(const code of candidates){const f=fsChestFeedback(code,guess);groups.set(f,(groups.get(f)||0)+1)}
   const sizes=[...groups.values()],worst=Math.max(...sizes),sum=sizes.reduce((n,x)=>n+x*x,0);
   if(worst<best||worst===best&&(sum<bestSum||sum===bestSum&&candidates.includes(guess)&&!candidates.includes(next))){next=guess;best=worst;bestSum=sum;}
  }
 }
 return {valid:true,count:candidates.length,candidates,next};
}
function fsChestDraftSuggestion(state,result){
 if(!state||!Array.isArray(state.history)||state.history.length>=4||state.history.some(h=>h.feedback==='GGG')||!result?.valid||!result.count||!fsChestValidGuess(result.next))return null;
 return {guess:result.next,clues:['','',''],replaces:!!(state.guess&&state.guess!==result.next||state.clues.some(Boolean))};
}
function fsChestAttemptSummary(history,result){
 const used=Array.isArray(history)?history.length:0,left=Math.max(0,4-used);
 if(!result.valid||!result.count)return {left,label:'Check clues',detail:'No consistent code. Undo or correct the last entry.'};
 if(history.some(h=>h.feedback==='GGG'))return {left,label:'Code confirmed',detail:'Start a new chest for a different puzzle.'};
 if(!left)return {left,label:'Attempts recorded',detail:'No additional guess suggested.'};
 if(result.count===1)return {left,label:'One matching code',detail:'Based on your entered clues only.'};
 if(left===1)return {left,label:'Final attempt: '+result.count+' possibilities',detail:'No guaranteed solution; choose manually.'};
 return {left,label:result.count+' possible codes',detail:'Suggested guess reduces remaining possibilities; not guaranteed.'};
}
const fsChristmasLocations=Object.freeze([
 ['Christmas Wreath',97,6],['Gingerbread Men',68,28],['Hangman',82,25],['Present Pick',60,24],['Santa Claws',82,5],['Snowball Shooter',75,27],['Word Fixer',73,11],['Garland Assemble',76,6],['Spin the Wheel',83,21],['Typocalypse',70,4]
]);
function fsChristmasKeyStatus(value){
 if(value===''||value===null||value===undefined)return 'Unknown';
 if(typeof value!=='string'&&!Number.isSafeInteger(value))return 'Unknown';
 const s=String(value);if(!/^\d{1,6}$/.test(s))return 'Unknown';
 return Number(s)>0?'Key available':'No matching key';
}
function fsChristmasOverlayAllowed(path,visible,focused,verifiedSeason,mainPanelOpen){
 return path==='/christmas_town.php'&&visible===true&&focused===true&&verifiedSeason===true&&mainPanelOpen===false;
}
// END CHRISTMAS MANUAL ASSISTANT
