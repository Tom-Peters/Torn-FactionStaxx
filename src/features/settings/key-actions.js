const keySave=button('Validate & save',keyActions,()=>void saveBrowserKey(),'sx-primary');
const keyRemove=button('Remove saved key',keyActions,()=>removeBrowserKey(),'fs-settings-danger');keyRemove.hidden=!browserKey;
let keySaving=false;
keyInput.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();void saveBrowserKey()}});
function resetBrowserSession(){
 invalidateConnection();identity=null;identityKeyProof=null;identityCheckedAt=0;identityRetryAt=0;
 writeSession(identityCache,null);writeSession(sessionCache,null);writeSession(resumeCache,null);
}
async function saveBrowserKey(){
 if(hasPdaKey||keySaving)return;
 const candidate=keyInput.value.trim();
 if(!validApiKey(candidate)){keyStatus.textContent='Enter a valid 16-character Torn API key.';return}
 if(typeof GM_setValue!=='function'||typeof GM_getValue!=='function'){keyStatus.textContent='Private userscript storage unavailable. Check Tampermonkey permissions or update your userscript manager.';return}
 keySaving=true;keySave.disabled=true;keyRemove.disabled=true;keyInput.disabled=true;keyStatus.textContent='Checking your account with Torn\u2026';
 try{
  const basic=await tornRead('basic',candidate),member=await tornRead('faction',candidate);
  const result=identityFrom(basic,member);
  if(!result){keyStatus.textContent='Torn account could not be verified. Check your key permissions.';return}
  if(!result.member){keyStatus.textContent='This API key does not belong to a current member of this faction.';return}
  try{GM_setValue(browserKeySlot,candidate);if(readBrowserKey()!==candidate)throw Error('Storage verification failed')}catch{keyStatus.textContent='Could not save your key in private userscript storage.';return}
  keyInput.value='';keyStatus.textContent='API key verified and saved. Reconnecting\u2026';
  resetBrowserSession();location.reload();
 }catch(e){keyStatus.textContent=e?.cooldownActive||e?.apiCode===5||e?.apiCode===14||e?.status===429?'Torn API temporarily rate limited. Retry after the cooldown.':'Could not verify the API key. Check its permissions and try again.'}
 finally{keySaving=false;keySave.disabled=false;keyRemove.disabled=false;keyInput.disabled=false}
}
function removeBrowserKey(){
 if(hasPdaKey||keySaving||!browserKey)return;
 if(!confirm('Remove the saved API key from this browser? FactionStaxx will require a key again.'))return;
 try{if(typeof GM_deleteValue==='function')GM_deleteValue(browserKeySlot);else if(typeof GM_setValue==='function')GM_setValue(browserKeySlot,'');else throw Error('Storage unavailable');if(readBrowserKey())throw Error('Key still stored')}catch{keyStatus.textContent='Could not remove the saved key. Check userscript storage permissions.';return}
 keyInput.value='';resetBrowserSession();location.reload();
}
