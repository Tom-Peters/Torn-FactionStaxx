'use strict';
// Proposed fixture-only client contract, not an existing CoreStaxx endpoint.
// Authority and compare-and-swap enforcement must be server-side.
function readPreferenceRecord(record,verifiedUserId){
 if(typeof verifiedUserId!=='string'||!(/^[1-9][0-9]*$/).test(verifiedUserId))throw Error('Verified account required');
 if(!record||record.userId!==verifiedUserId||record.version!==1||!Number.isSafeInteger(record.revision)||record.revision<0||!record.values||typeof record.values!=='object'||Array.isArray(record.values))throw Error('Invalid account preference record');
 const values=Object.create(null);
 for(const [id,value] of Object.entries(record.values)){
  if(!/^[a-z][a-z0-9.-]{0,79}$/.test(id)||typeof value!=='boolean')throw Error('Invalid stored preference');
  values[id]=value;
 }
 return Object.freeze({userId:verifiedUserId,version:1,revision:record.revision,values:Object.freeze(values)});
}
function preparePreferenceWrite(base,latest,edits,verifiedUserId,allowedIds){
 const original=readPreferenceRecord(base,verifiedUserId),remote=readPreferenceRecord(latest,verifiedUserId);
 if(remote.revision<original.revision)throw Error('Stale server revision');
 if(!Array.isArray(allowedIds)||!edits||typeof edits!=='object'||Array.isArray(edits))throw Error('Invalid preference edits');
 const allowed=new Set(allowedIds),patch=Object.create(null),conflicts=[];
 for(const [id,value] of Object.entries(edits)){
  if(!/^[a-z][a-z0-9.-]{0,79}$/.test(id)||!allowed.has(id)||typeof value!=='boolean')throw Error('Invalid preference edit');
  if(remote.values[id]===value)continue;
  if(remote.values[id]!==original.values[id])conflicts.push(id);
  else patch[id]=value;
 }
 const result=(status,write=null)=>Object.freeze({status,conflicts:Object.freeze(conflicts),write});
 if(conflicts.length)return result('CONFLICT');
 if(!Object.keys(patch).length)return result('UNCHANGED');
 // Patch only intended fields: preserve unrelated/unknown stored preferences.
 return result('READY',Object.freeze({version:1,expectedRevision:remote.revision,patch:Object.freeze(patch)}));
}
module.exports={readPreferenceRecord,preparePreferenceWrite};
