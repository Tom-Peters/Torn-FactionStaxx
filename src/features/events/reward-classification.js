// BEGIN CHRISTMAS REWARD CLASSIFICATION
const fsCtRewardKinds=Object.freeze([['present','Present'],['chest','Chest'],['key','Key'],['santa','Santa'],['wheel','Wheel'],['coupon','Coupon'],['game','Mini-game'],['bucks','Christmas Bucks'],['shop','Purchase / exchange'],['collection','Collection'],['unknown','Unclassified']]);
function fsCtActivityKind(title){
 if(typeof title!=='string'||title.length>160)return 'unknown';
 const t=title.toLowerCase().replace(/[-_]/g,' ');
 if(/\b(?:buy|bought|purchase|purchased|spend|spent|exchange|exchanged|redeem|redeemed|sell|sold|shop)\b/.test(t))return 'shop';
 if(/\b(?:snow\s?globe|ornament)\b/.test(t))return 'collection';
 if(/\b(?:santa claw[sz]|word fixer|hangman|typocalypse|garland assemble|snowball shooter|christmas wreath|mini\s?game)\b/.test(t))return 'game';
 if(/\b(?:wheel|spin)\b/.test(t))return 'wheel';
 if(/\bsanta\b/.test(t))return 'santa';
 if(/\bchests?\b/.test(t))return 'chest';
 if(/\bkeys?\b/.test(t))return 'key';
 if(/\b(?:present|gift)s?\b/.test(t))return 'present';
 if(/\bcoupons?\b/.test(t))return 'coupon';
 if(/\b(?:christmas bucks|ct bucks)\b/.test(t))return 'bucks';
 return 'unknown';
}
function fsCtRewardItems(text){
 if(typeof text!=='string'||text.length>4000)return null;
 const lines=text.split('\n').map(t=>t.trim()).filter(Boolean);
 if(lines.length>50)return null;
 const items=new Map();
 for(const line of lines){
  const m=line.match(/^([1-9]\d{0,4})\s*[xX]\s*([1-9]\d{0,8})$/);
  if(!m)return null;
  const quantity=(items.get(Number(m[2]))??0)+Number(m[1]);
  if(quantity>100000)return null;
  items.set(Number(m[2]),quantity);
 }
 return [...items].sort((a,b)=>a[0]-b[0]).map(([id,quantity])=>({id,quantity}));
}
function fsCtRewardAnnotation(raw){
 if(!raw||!fsCtRewardKinds.some(([id])=>id===raw.kind)||!Array.isArray(raw.items)||raw.items.length>50)return null;
 const items=[],seen=new Set();
 for(const i of raw.items){
  if(!Number.isSafeInteger(i?.id)||i.id<1||i.id>999999999||seen.has(i.id)||!Number.isSafeInteger(i.quantity)||i.quantity<1||i.quantity>100000)return null;
  seen.add(i.id);items.push({id:i.id,quantity:i.quantity});
 }
 const count=v=>v===null?null:Number.isSafeInteger(v)&&v>=0&&v<=100000?v:undefined;
 const coupons=count(raw.coupons),bucks=count(raw.bucks);
 if(coupons===undefined||bucks===undefined)return null;
 return {kind:raw.kind,items:items.sort((a,b)=>a.id-b.id),coupons,bucks,source:'manual'};
}
function fsCtRewardAnnotations(raw,rows){
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||!Array.isArray(rows)||Object.keys(raw).length>3000)return null;
 const ids=new Set(rows.map(r=>r.id)),out=Object.create(null);
 for(const [id,value] of Object.entries(raw)){
  const a=fsCtRewardAnnotation(value);
  if(!a||!ids.has(id))return null;
  out[id]=a;
 }
 return out;
}
function fsCtRewardEstimate(annotations,snapshot,now){
 const current=snapshot?.source==='CoreStaxx'&&Number.isSafeInteger(snapshot.at)&&snapshot.at>0&&snapshot.at<=now&&now-snapshot.at<86400000&&Array.isArray(snapshot.items);
 const prices=new Map(current?snapshot.items.map(r=>[r.id,r.price]):[]);
 let value=0,priced=0,unknown=0,coupons=0,bucks=0,couponRecords=0,buckRecords=0,records=0,excluded=0;
 for(const a of Object.values(annotations||{})){
  const row=fsCtRewardAnnotation(a);
  if(!row)continue;
  if(['shop','unknown','key','collection'].includes(row.kind)){excluded++;continue;}
  records++;
  if(row.coupons!==null){coupons+=row.coupons;couponRecords++;}
  if(row.bucks!==null){bucks+=row.bucks;buckRecords++;}
  for(const item of row.items){
   const price=prices.get(item.id),subtotal=item.quantity*price;
   if(!Number.isSafeInteger(price)||price<=0||!Number.isSafeInteger(subtotal)||!Number.isSafeInteger(value+subtotal)){unknown++;continue;}
   value+=subtotal;priced++;
  }
 }
 return {value:priced?value:null,priced,unknown,coupons:couponRecords?coupons:null,bucks:buckRecords?bucks:null,couponRecords,buckRecords,records,excluded,at:current?snapshot.at:null};
}
function fsCtRewardBreakdown(rows,manual,snapshot,now){
 if(!Array.isArray(rows)||!manual||typeof manual!=='object'||Array.isArray(manual))return null;
 const groups=new Map(),seen=new Set();
 for(const row of rows){
  if(typeof row?.id!=='string'||seen.has(row.id)||typeof row.details?.title!=='string')return null;
  seen.add(row.id);
  const reviewed=Object.hasOwn(manual,row.id),entry=reviewed?fsCtRewardAnnotation(manual[row.id]):null;
  if(reviewed&&!entry)return null;
  const kind=entry?.kind??fsCtActivityKind(row.details.title);
  if(!groups.has(kind))groups.set(kind,{activities:0,reviewed:0,entries:Object.create(null)});
  const g=groups.get(kind);g.activities++;
  if(entry){g.reviewed++;g.entries[row.id]=entry;}
 }
 if(Object.keys(manual).some(id=>!seen.has(id)))return null;
 return fsCtRewardKinds.filter(([key])=>groups.has(key)).map(([key,label])=>{
  const g=groups.get(key),e=fsCtRewardEstimate(g.entries,snapshot,now);
  return {kind:key,label,activities:g.activities,reviewed:g.reviewed,value:e.value,priced:e.priced,unknown:e.unknown,coupons:e.coupons,bucks:e.bucks,couponRecords:e.couponRecords,buckRecords:e.buckRecords,eligible:e.records,excluded:['shop','unknown','key','collection'].includes(key)};
 });
}
function fsCtRewardCoverage(rows,manual){
 if(!Array.isArray(rows)||!manual||typeof manual!=='object')return null;
 const entries=rows.filter(row=>Object.hasOwn(manual,row.id)).map(row=>manual[row.id]);
 const eligible=entries.filter(a=>!['shop','unknown','key','collection'].includes(a.kind));
 return {activities:rows.length,annotated:entries.length,remaining:rows.length-entries.length,eligible:eligible.length,items:eligible.filter(a=>a.items.length>0).length,coupons:eligible.filter(a=>a.coupons!==null).length,bucks:eligible.filter(a=>a.bucks!==null).length};
}
// END CHRISTMAS REWARD CLASSIFICATION
