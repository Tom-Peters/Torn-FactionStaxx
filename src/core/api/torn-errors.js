// Torn can respond with HTTP 200 and a structured API error. Only actual key or
// permission failures should revoke a verified account; rate limits and outages
// must not clear a still-valid, server-authorised faction session.
function tornApiError(res,body){
 if(body?.error){
  const raw=body.error.code,code=raw===undefined||raw===null?null:Number(raw);
  const apiCode=Number.isInteger(code)?code:null;
  const reason=String(body.error.error||'Request rejected').replace(/\s+/g,' ').slice(0,90);
  const retryable=apiCode===null||[0,5,8,9,12,14,15,17].includes(apiCode);
  const e=new Error(apiCode===5?'Torn rate limit reached (API code 5).':apiCode===14?'Torn daily read limit reached (API code 14).':'Torn API error '+(apiCode??'unknown')+': '+reason);
  e.apiCode=apiCode;e.retryable=retryable;
  e.retryDelayMs=apiCode===14?600000:apiCode===5?90000:apiCode===8||apiCode===9?120000:60000;
  return e;
 }
 if(!res?.ok){
  const status=Number(res?.status),e=new Error('Torn API HTTP '+(Number.isFinite(status)?status:'unknown'));
  e.status=status;e.retryable=!Number.isFinite(status)||status===408||status===429||status>=500;
  e.retryDelayMs=status===429?90000:30000;
  return e;
 }
 if(!body||typeof body!=='object'){
  const e=new Error('Empty or invalid Torn API response');
  e.retryable=true;e.retryDelayMs=30000;return e;
 }
 return null;
}
function tornRead(selection,apiKey=PDA_KEY){
 const url='https://api.torn.com/v2/user/'+selection;
 return fsReadTornUrl(url,apiKey);
}
