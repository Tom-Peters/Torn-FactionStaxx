'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'FactionStaxx-0.7.0-candidate.js'),'utf8');
function extract(start,end){
 const i=source.indexOf(start),j=source.indexOf(end,i+1);
 assert(i>=0&&j>i,'Missing '+start);
 return source.slice(i,j);
}
const model=extract('const FS_FRYING_PAN_ID=439;', 'function fsWarPrepSlot(')
 +extract('function fsWarTemplateStrategy(', 'let fsWarPrepMonitor=');
const load=new Function(`const faction=57819,validId=x=>Number.isSafeInteger(x)&&x>0;
 function fsOfficialRows(v){return Array.isArray(v)?v:v&&typeof v==='object'?Object.entries(v).map(([id,x])=>({...x,id:x?.id??Number(id)})):[];}
 ${model}
 return {fsOfficialMatchedWar,fsWarTemplateKind,fsWarTemplateEffective,fsWarTemplateName,fsWarEquipmentReadiness,fsFactionPanStock,fsFryingAttackCompliance,fsWarTemplateStrategy};`);
const {fsOfficialMatchedWar,fsWarTemplateKind,fsWarTemplateEffective,fsWarTemplateName,fsWarEquipmentReadiness,fsFactionPanStock,fsFryingAttackCompliance,fsWarTemplateStrategy}=load();

test('official current war parser keeps the matched template and opponent',()=>{
 const body={wars:{ranked:{war_id:88,start:1796740000,end:null,target:1250,winner:null,template:{mode:'Tug of War',rules:['Frying Pans']},factions:[{id:57819,name:'Westworld',score:0},{id:51933,name:'The Black Pearl',score:0}]}}};
 const war=fsOfficialMatchedWar(body,88,57819);
 assert.deepEqual(war,{id:88,start:1796740000,end:null,target:1250,template:{mode:'Tug of War',rules:['Frying Pans'],source:'official'},opponentId:51933,opponentName:'The Black Pearl'});
 assert.equal(fsWarTemplateKind(war.template),'frying');
 assert.equal(fsWarTemplateName(war.template),'Frying Pans');
});

test('unknown future templates remain named and leadership override is explicit',()=>{
 const future={mode:'Sudden Death',rules:['No travel'],source:'official'};
 assert.equal(fsWarTemplateKind(future),'standard');
 assert.equal(fsWarTemplateName(future),'Sudden Death');
 const override=fsWarTemplateEffective(future,'day');
 assert.equal(fsWarTemplateKind(override),'day');
 assert.equal(override.source,'Inner Circle override');
 assert.equal(fsWarTemplateEffective(future,'auto'),future);
 assert.match(fsWarTemplateStrategy('day',900).join(' '),/24-hour/);
});

test('personal readiness verifies ownership, slot and conflicting damage risks',()=>{
 const pan={id:439,name:'Frying Pan',slot:3},primary={id:1,name:'ArmaLite M-15A4',slot:1},temporary={id:229,name:'HEG',slot:5};
 const inventory={inventory:{items:[{id:439,name:'Frying Pan',amount:1,equipped:true}]}};
 assert.deepEqual(fsWarEquipmentReadiness({equipment:[pan]},inventory),{state:'ready',equipped:true,owned:true,conflicts:[],temporary:[],message:'Frying-pan equipment verified.'});
 const unsafe=fsWarEquipmentReadiness({equipment:[pan,primary,temporary]},inventory);
 assert.equal(unsafe.state,'action');
 assert.deepEqual(unsafe.conflicts.map(x=>x.name),['ArmaLite M-15A4']);
 assert.deepEqual(unsafe.temporary.map(x=>x.name),['HEG']);
 const missing=fsWarEquipmentReadiness({equipment:[]},{inventory:{items:[]}});
 assert.equal(missing.state,'action');assert.equal(missing.equipped,false);assert.equal(missing.owned,false);
 assert.equal(fsWarEquipmentReadiness(null,inventory).state,'unverified');
});

test('armoury stock separates available pans from member loans',()=>{
 const stock=fsFactionPanStock([
  {id:439,name:'Frying Pan',amount:1,loaned:null},
  {id:439,name:'Frying Pan',amount:1,loaned:{id:7,name:'Seven'}},
  {id:439,name:'Frying Pan',amount:2,loaned:null},
  {id:100,name:'Other',amount:50,loaned:null}
 ]);
 assert.deepEqual(stock,{available:3,loaned:1,total:4,loans:[{id:7,name:'Seven'}]});
});

test('attack compliance classifies only recorded damaging hits',()=>{
 const attack={attacker:{id:11}},pan={action:'hit',attacker:{id:11,item:{id:439,name:'Frying Pan'}}},miss={action:'missed',attacker:{id:11,item:{id:1,name:'Rifle'}}};
 assert.deepEqual(fsFryingAttackCompliance(attack,{attacklog:{log:[pan,miss]}}),{state:'compliant',hits:1,wrong:[],message:'All recorded damaging hits used a frying pan.'});
 const wrong=fsFryingAttackCompliance(attack,{attacklog:{log:[pan,{action:'critical hit',attacker:{id:11,item:{id:2,name:'Pistol'}}}]}});
 assert.equal(wrong.state,'noncompliant');assert.deepEqual(wrong.wrong,['Pistol']);
 assert.equal(fsFryingAttackCompliance(attack,{attacklog:{log:[miss]}}).state,'unverified');
});
