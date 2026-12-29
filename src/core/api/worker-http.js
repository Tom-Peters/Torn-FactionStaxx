async function workerHttp(url,method,headers,body){
 // Torn's connect-src CSP blocks the faction Worker from page fetch even with CORS.
 // Use the PDA native bridge or userscript manager for cross-origin requests.
 // Bound the native leg of PDA account checks before the budgeted page fallback.
 const identityGet=method==='GET'&&/^https:\/\/api\.torn\.com\/v2\/user\/(basic|faction)$/.test(url);
 const timeout=url===V3+'session'?30000:identityGet?4000:12000;
 const parse=r=>{const status=Number(r?.status);if(!Number.isFinite(status)||status<100)throw Error('Worker native transport returned no HTTP status');let data;try{data=JSON.parse(String(r.responseText??''))}catch{data=null}return {status,ok:status>=200&&status<300,data}};
 const nativeGet=typeof PDA_httpGet==='function'?PDA_httpGet:window.PDA_httpGet;
 const nativePut=typeof PDA_httpPut==='function'?PDA_httpPut:window.PDA_httpPut;
 const nativePost=typeof PDA_httpPost==='function'?PDA_httpPost:window.PDA_httpPost;
 const native=method==='GET'?nativeGet:method==='PUT'?(nativePut||nativePost):method==='POST'&&url===V3+'attack-outside-targets'?nativePost:null;
 if(typeof native==='function'){
  let timer;try{return await Promise.race([Promise.resolve().then(()=>method==='GET'?native(url,headers):native(url,headers,body)).then(parse),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Worker native request timed out')),timeout)})])}finally{clearTimeout(timer)}
 }
 if(typeof GM_xmlhttpRequest==='function')return new Promise((resolve,reject)=>GM_xmlhttpRequest({method,url,headers,...(body===undefined?{}:{data:body}),timeout,onload:r=>{try{resolve(parse(r))}catch(e){reject(e)}},onerror:()=>reject(Error('Worker cross-origin connection failed')),ontimeout:()=>reject(Error('Worker request timed out'))}));
 throw Error('Native cross-origin HTTP unavailable. Restart or update Torn PDA, then reconnect.');
}
