 function fsNativePresence(row){
   const states=new Set(),read=v=>{
    const value=String(v||'').trim().toLowerCase();
    const m=value.match(/^(?:(?:user|player|activity|last action|online) status\s*:\s*)?(online|idle|offline)(?: now)?$/);
    if(m)states.add(m[1]);
   };
   for(const el of [row,...row.querySelectorAll('[title],[aria-label],[data-tooltip],[data-status],[data-online-status],[alt],[class*="online"],[class*="offline"],[class*="idle"]')]){
    if(el.closest('.fsnw-intel,.fsnw-skull-mark,.fs-page-bse,.fsnw-country-heading,#factionstaxx-root'))continue;
    for(const key of ['title','aria-label','data-tooltip','data-status','data-online-status','alt'])read(el.getAttribute(key));
    for(const token of el.classList||[]){const m=token.match(/^(?:(?:user|player|member|activity|status|online-status)[_-])?(online|idle|offline)(?:[_-](?:status|icon))?(?:___[\w-]+)?$/i);if(m)read(m[1]);}
   }
   return states.size===1?[...states][0]:'';
  }
  function fsNativeConditionText(row){
   const el=row.querySelector('div.status');if(!el)return '';
   const text=el.textContent||'',status=fsNativeStatus(text);
   const details=[el,...el.querySelectorAll('[title],[aria-label],[data-tooltip]')].flatMap(n=>['title','aria-label','data-tooltip'].map(k=>n.getAttribute(k))).filter(v=>v&&fsNativeStatus(v)===status);
   return [text,...new Set(details)].filter(Boolean).join(' | ');
  }
  function fsNativeStatus(text){
  const v=String(text||'').toLowerCase();return /hospital/.test(v)?'hospital':/travel|flying|returning|abroad/.test(v)?'away':/\bokay\b/.test(v)?'ready':/jail|federal/.test(v)?'unavailable':'unknown';
 }
 function fsOrderNativeRows(list,rows){
  const requested=new Set(rows),current=[...list.children].filter(r=>requested.has(r));if(current.length===rows.length&&current.every((r,i)=>r===rows[i]))return;
  const slots=current.map(r=>{const slot=document.createComment('fs-native-order');list.insertBefore(slot,r);return slot;});slots.forEach((slot,i)=>slot.replaceWith(rows[i]));
 }
