function fsUiActionGroup(source,value){
 if(!source)return 'shortcuts';
 if(!Number.isFinite(value?.n))return 'unknown';
 return value.n>0?'attention':'clear';
}
function fsUiActions(parent){
 const o=parent||fsUiOpenOverlay('Action Centre');if(parent)make('h3','Action Centre',o);
 const status=make('p','Review outstanding actions and open the relevant workspace.',o,'sx-caption'),controls=make('div',null,o,'sx-row'),body=make('div',null,o,'fs-ui-action-list');
 const owner=fsUiOwner,live=()=>o.isConnected&&fsUiValid()&&owner===fsUiOwner&&(!parent?fsUiOverlay===o:fsUiRoute?.key==='@home');
 let loading=false,clearExpanded=false;
 const defs=[
 ['member-review','Member review flags','circle_development','circle_development',()=>{circleReviewMode='attention';circleReviewQuery='';}],
 ['member-gaps','Member evidence gaps','circle_development','circle_development',()=>{circleReviewMode='gaps';circleReviewQuery='';}],
 ['comp-pending','Competitions awaiting verification','competitions','competitions',null,'history'],
 ['comp-prizes','Outstanding prizes','competitions','competitions',null,'prizes',true],
 ['oc-open','Unfilled OC positions','circle_oc','circle_oc',null,'open'],
 ['oc-ready','OC ready for review','circle_oc','circle_oc',null,'ready'],
 ['cases-due','Due leadership cases','case_management','case_management',()=>{caseFilter='due';caseQuery='';}],
 ['discord','My Discord verification','discord-personal','@settings',null,'discord'],
 ['season','Current seasonal event',null,'seasonal'],
 ['war','War preparation & orders',null,'@war'],
 ['my-oc','My organised crime',null,'my_oc']
 ];
 function visible(row){return fsUiAllowed(row[3])&&(!row[6]||(['inner_circle','leadership'].some(g=>verified.groups?.includes(g))&&['reports','targets'].every(p=>verified.permissions?.includes(p))&&(!fsUiActionCache.has('competitions')||fsUiActionCache.get('competitions').model['comp-prizes'])));}
 function draw(){
  if(!live())return;
  const previousClear=body.querySelector('details[data-kind=clear]');if(previousClear)clearExpanded=previousClear.open;
  body.replaceChildren();
  const rows=defs.filter(visible).map(row=>({row,value:row[2]?fsUiActionValue(row[2],row[0]):null}));
  for(const [kind,title] of [['attention','Needs attention'],['unknown','Not verified'],['shortcuts','Quick links'],['clear','No outstanding actions']]){
   const items=rows.filter(x=>fsUiActionGroup(x.row[2],x.value)===kind);if(!items.length)continue;
   const group=make(kind==='clear'?'details':'section',null,body,'fs-ui-action-group');group.dataset.kind=kind;group.setAttribute('aria-label',title);
   if(kind==='clear'){group.open=clearExpanded;make('summary',title+' ('+items.length+')',group,'fs-ui-action-clear-heading');}else make('h4',title+' ('+items.length+')',group);
   for(const {row,value:v} of items){const [id,label,source,key,prepare,tab]=row,b=button(null,group,()=>{if(!live()||!visible(row))return;void fsUiGo({key,tab,prepare})},'fs-ui-action-row');const left=make('span',null,b);make('strong',label,left);if(v?.note)make('small',v.note,left,'sx-caption');make('strong',source?(Number.isFinite(v?.n)?(id==='discord'?(v.n?'Link':'Linked'):fmt(v.n)):loading?'Checking':'Unknown'):'Open',b,source&&v?.n>0?'sx-warn':'sx-caption');}
  }
 }
 const refresh=button('Refresh action counts',controls,()=>void load(true));
 async function load(force=false){if(!live()||loading)return;loading=true;refresh.disabled=true;draw();status.textContent='Checking authorised action sources...';const sources=[...new Set(defs.filter(visible).map(r=>r[2]).filter(Boolean))];const results=await Promise.allSettled(sources.map(k=>fsUiReadActionSource(k,force)));if(!live())return;loading=false;refresh.disabled=false;status.textContent=results.some(x=>x.status==='rejected')?'Some sources unavailable. Unknown is not zero.':'Checked '+new Date().toISOString().slice(11,16)+' TCT. Counts reflect captured evidence.';draw();}
 draw();
 if(!parent)void load();
}
