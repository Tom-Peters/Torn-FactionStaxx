/* UI preferences only. No response payloads, credentials or DOM nodes in this store. */
const fsViewStates=new Map();let fsViewStateOwner=null;
function fsClearViewStates(){fsViewStates.clear();fsViewStateOwner=null;}
function fsViewOwner(){return accessSignature(verified)+'|'+connectionEpoch+'|'+String(verified?.war?.warId??'');}
function fsViewState(key,initial){
 const owner=fsViewOwner();
 if(fsViewStateOwner!==owner){fsClearViewStates();fsViewStateOwner=owner;}
 if(!fsViewStates.has(key)){if(fsViewStates.size>=24)fsViewStates.delete(fsViewStates.keys().next().value);fsViewStates.set(key,initial());}
 return fsViewStates.get(key);
}
