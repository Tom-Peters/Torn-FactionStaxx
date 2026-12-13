'use strict';
// Report actionable failures without dumping a multi-megabyte userscript
// into the CI log when a source assertion fails.
module.exports=async function* (source){
 let passed=0,failed=0;
 for await(const event of source){
  if(event.type==='test:pass'){passed++;continue;}
  if(event.type!=='test:fail')continue;
  failed++;
  const d=event.data,e=d.details?.error,c=e?.cause??e;
  yield 'FAIL '+d.name+' ('+(d.file??'unknown')+':'+(d.line??'?')+')\n';
  const message=String(c?.message??e?.message??'unknown failure');
  yield message.slice(0,1200)+'\n';
  const stack=String(c?.stack??'').split('\n').filter(x=>/^\s*at /.test(x)).slice(0,5);
  if(stack.length)yield stack.join('\n')+'\n';
 }
 yield 'Passed: '+passed+'; failed: '+failed+'\n';
};
