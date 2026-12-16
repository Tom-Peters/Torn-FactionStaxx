// Local presentation only. Caller must supply permission-filtered rows and own refresh.
function fsCreateTableComponents(doc){
 const evidence=new Set(['verified','stale','missing']),own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 function node(tag,cls,text){
  const el=doc.createElement(tag);if(cls)el.className=cls;
  if(text!=null)el.textContent=String(text);return el;
 }
 function mount(host){
  if(!host.closest('#factionstaxx-root .sx-panel'))throw Error('Tables require a FactionStaxx panel');
  host.classList.add('fs-ds-tables');return host;
 }
 function table({title,columns,rows=[],pageSize=25,filterKey=null,initialSort=null}={}){
  if(typeof title!=='string'||!title.trim()||!Array.isArray(columns)||!columns.length||columns.length>20||
     !Number.isInteger(pageSize)||pageSize<1||pageSize>100)throw Error('Invalid table configuration');
  const keys=new Set();
  const cols=columns.map(c=>{
   if(!c||typeof c.key!=='string'||!c.key||keys.has(c.key)||typeof c.label!=='string'||!c.label||
      !['text','number'].includes(c.type))throw Error('Invalid table column');
   keys.add(c.key);return {key:c.key,label:c.label,type:c.type,sortable:c.sortable!==false,searchable:c.searchable!==false};
  });
  const byKey=new Map(cols.map(c=>[c.key,c]));
  if(filterKey!==null&&byKey.get(filterKey)?.type!=='text')throw Error('Filter must use a visible text column');
  if(initialSort!==null&&(!byKey.get(initialSort.key)?.sortable||!['ascending','descending'].includes(initialSort.direction)))throw Error('Invalid initial sort');
  const collator=new Intl.Collator(undefined,{numeric:true,sensitivity:'base'});
  function normalize(input){
   if(!Array.isArray(input)||input.length>5000)throw Error('Expected at most 5000 table rows');
   return input.map(row=>{
    if(!row||!row.cells)throw Error('Invalid table row');
    const cells=new Map();
    for(const col of cols){
     const cell=own(row.cells,col.key)?row.cells[col.key]:null;
     if(!cell||!evidence.has(cell.state))throw Error('Missing explicit table evidence');
     if(cell.state==='missing'?cell.value!==null:col.type==='number'?!Number.isFinite(cell.value)||Math.abs(cell.value)>Number.MAX_SAFE_INTEGER:typeof cell.value!=='string')throw Error('Invalid table value');
     cells.set(col.key,{value:cell.value,state:cell.state});
    }
    return cells;
   });
  }
  let data=normalize(rows),sort=initialSort?{...initialSort}:null,page=0;
  const el=node('section','fs-ds-table'),controls=node('div','fs-ds-table-controls');
  const searchLabel=node('label','fs-ds-table-control','Search '+title),search=node('input');
  search.type='search';search.placeholder='Search';searchLabel.append(search);controls.append(searchLabel);
  const filter=filterKey===null?null:node('select');
  if(filter){const label=node('label','fs-ds-table-control','Filter by '+byKey.get(filterKey).label);label.append(filter);controls.append(label);}
  const clear=node('button','fs-ds-table-action','Clear filters');clear.type='button';controls.append(clear);el.append(controls);
  const scroll=node('div','fs-ds-table-scroll');scroll.tabIndex=0;scroll.setAttribute('role','region');scroll.setAttribute('aria-label',title+' table');
  const grid=node('table','fs-ds-table-grid fs-workspace-table'),caption=node('caption','',title),head=node('thead'),heading=node('tr'),body=node('tbody');
  const headers=new Map();
  for(const col of cols){
   const th=node('th');th.scope='col';
   if(col.sortable){
    const button=node('button','fs-ds-table-sort',col.label);button.type='button';button.setAttribute('aria-label',col.label);
    button.addEventListener('click',()=>{
     sort={key:col.key,direction:sort?.key===col.key&&sort.direction==='ascending'?'descending':'ascending'};
     page=0;render();
    });th.append(button);
   }else th.textContent=col.label;
   headers.set(col.key,th);heading.append(th);
  }
  head.append(heading);grid.append(caption,head,body);scroll.append(grid);el.append(scroll);
  const footer=node('div','fs-ds-table-footer'),summary=node('p','fs-ds-table-summary');summary.setAttribute('role','status');
  const prev=node('button','fs-ds-table-action','Previous'),next=node('button','fs-ds-table-action','Next');
  prev.type=next.type='button';footer.append(summary,prev,next);el.append(footer);
  function updateFilter(){
   if(!filter)return;
   const before=filter.value,values=[...new Set(data.map(r=>r.get(filterKey)).filter(c=>c.state!=='missing').map(c=>c.value))].sort(collator.compare);
   const all=node('option','','All');all.value='';filter.replaceChildren(all);
   values.forEach((value,i)=>{const option=node('option','',value||'(blank)');option.value='v'+i;option.dataset.value=value;filter.append(option);});
   // Option IDs are index-based; restore by raw value in setRows instead.
   filter.value=before&&Array.from(filter.options).some(o=>o.value===before)?before:'';
  }
  function selectedFilter(){return filter&&filter.value!==''?filter.selectedOptions[0]?.dataset.value:undefined;}
  function render(){
   const query=search.value.trim().toLocaleLowerCase(),selected=selectedFilter();
   const visible=data.filter(r=>{
    if(selected!==undefined){const c=r.get(filterKey);if(c.state==='missing'||c.value!==selected)return false;}
    return !query||cols.some(c=>c.searchable&&r.get(c.key).state!=='missing'&&String(r.get(c.key).value).toLocaleLowerCase().includes(query));
   });
   if(sort){
    const col=byKey.get(sort.key),direction=sort.direction==='ascending'?1:-1;
    visible.sort((a,b)=>{
     const x=a.get(col.key),y=b.get(col.key);
     if(x.state==='missing'||y.state==='missing')return Number(x.state==='missing')-Number(y.state==='missing');
     return direction*(col.type==='number'?(x.value<y.value?-1:x.value>y.value?1:0):collator.compare(x.value,y.value));
    });
   }
   const pages=Math.max(1,Math.ceil(visible.length/pageSize));page=Math.max(0,Math.min(page,pages-1));
   for(const col of cols){
    const th=headers.get(col.key);
    if(sort?.key===col.key)th.setAttribute('aria-sort',sort.direction);else th.removeAttribute('aria-sort');
   }
   body.replaceChildren();
   for(const row of visible.slice(page*pageSize,(page+1)*pageSize)){
    const tr=node('tr');
    cols.forEach((col,i)=>{
     const cell=row.get(col.key),td=node(i===0?'th':'td');if(i===0)td.scope='row';
     td.dataset.evidence=cell.state;td.dataset.type=col.type;
     td.append(node('span','fs-ds-table-value',cell.state==='missing'?'\u2014':cell.value));
     if(cell.state!=='verified')td.append(node('small','fs-ds-table-evidence',cell.state==='missing'?'No data':'Stale data'));
     tr.append(td);
    });body.append(tr);
   }
   if(!visible.length){const tr=node('tr'),td=node('td','fs-ds-table-empty',data.length?'No matching rows':'No rows available');td.colSpan=cols.length;tr.append(td);body.append(tr);}
   summary.textContent=visible.length?'Showing '+(page*pageSize+1)+'\u2013'+Math.min((page+1)*pageSize,visible.length)+' of '+visible.length+' rows':'0 matching rows';
   prev.disabled=page===0;next.disabled=page>=pages-1;
  }
  search.addEventListener('input',()=>{page=0;render();});
  if(filter)filter.addEventListener('change',()=>{page=0;render();});
  clear.addEventListener('click',()=>{search.value='';if(filter)filter.value='';page=0;render();});
  prev.addEventListener('click',()=>{page--;render();});next.addEventListener('click',()=>{page++;render();});
  function setRows(input){
   const selected=selectedFilter();
   // Fail closed: clear previous rows if replacement evidence is malformed.
   try{data=normalize(input);}catch(err){data=[];page=0;updateFilter();render();throw err;}
   page=0;updateFilter();
   if(filter){const option=Array.from(filter.options).find(o=>o.value!==''&&o.dataset.value===selected);filter.value=option?option.value:'';}
   render();
  }
  updateFilter();render();return Object.freeze({element:el,setRows});
 }
 return Object.freeze({mount,table});
}
