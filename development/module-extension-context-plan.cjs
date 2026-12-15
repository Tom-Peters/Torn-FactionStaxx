'use strict';
// Pure advisory planning. Hosts are exclusive, pre-resolved by a trusted adapter.
const {planContextualMounts}=require('./contextual-mount-policy.cjs');
const fields=['id','surface','contexts','enabled','available'];
const surfaces=new Set(['widget','header','page-panel','profile','settings','diagnostic']);
function planExtensionContext({index,snapshot,rules,hosts}={}){
 if(!index||typeof index.get!=='function'||!Array.isArray(rules)||!(hosts instanceof Map))throw Error('Invalid extension plan dependencies');
 const seen=new Set(),policies=[],eligible=new Map();
 for(const rule of rules){
  if(!rule||typeof rule!=='object'||Reflect.ownKeys(rule).length!==fields.length||!fields.every(k=>Object.hasOwn(rule,k))||
   typeof rule.id!=='string'||!rule.id||seen.has(rule.id)||!surfaces.has(rule.surface)||
   !Array.isArray(rule.contexts)||!rule.contexts.length||new Set(rule.contexts).size!==rule.contexts.length||
   rule.contexts.some(x=>typeof x!=='string'||!x))throw Error('Invalid extension context rule');
  seen.add(rule.id);
  let row=null;
  try{row=index.get(rule.id);}catch{}
  const permitted=!!row&&row.id===rule.id&&row.surface===rule.surface;
  if(permitted)eligible.set(rule.id,row);
  policies.push({id:rule.id,contexts:[...rule.contexts],enabled:rule.enabled,available:rule.available,permitted});
 }
 const decisions=planContextualMounts(policies,snapshot),plan=[],claimed=new Set();
 for(const decision of decisions){
  if(!decision.selected)continue;
  let fresh=null;
  try{fresh=index.get(decision.id);}catch{}
  if(fresh!==eligible.get(decision.id))continue;
  const host=hosts.get(decision.id);
  if(!host||typeof host!=='object')continue;
  if(claimed.has(host))throw Error('Conflicting extension hosts');
  claimed.add(host);plan.push(Object.freeze({id:decision.id,host}));
 }
 return Object.freeze(plan);
}
module.exports={planExtensionContext};
