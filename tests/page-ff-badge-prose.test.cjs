'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const part=src.slice(src.indexOf('function fsPageBadgeProse('),src.indexOf('function fsPageBadgeHost('));
const {prose,total}=new Function('getComputedStyle',part+';return {prose:fsPageBadgeProse,total:fsPageBadgeShortTotal}') (node=>node.style);
const link=(text,display='block',linkDisplay='inline',image=false)=>{
 const parent={matches:()=>false,style:{display},childNodes:[{nodeType:3,textContent:text}]};
 return {parentElement:parent,querySelector:()=>image?{}:null,style:{display:linkDisplay,backgroundImage:'none'}};
};
test('text events reserve inline space rather than hide the score',()=>{
 assert.equal(prose(link('attacked you but lost')),true);
 assert.equal(prose(link('You were sent money from')),true);
 assert.equal(prose(link('')),false);
 assert.equal(prose(link('attacked you','flex')),false);
 assert.equal(prose(link('attacked you','block','inline',true)),false);
});
test('compact total retains thousands, millions and billions',()=>{
 assert.equal(total('BSE ~203k'),'203k');
 assert.equal(total('BSE ~2b'),'2b');
 assert.equal(total('BSE ~1.25m'),'1.25m');
 assert.equal(total('BSE ?'),'?');
});
test('compact and inline badges render both values without floating during scroll',()=>{
 assert.match(src,/measure\(compact,true\)\+measure\(shortTotal,false\)/);
 assert.match(src,/b.total.textContent!==b.widths.shortTotal/);
 assert.match(src,/a.after\(b.node\)/);
 assert.match(src,/\.fs-page-bse\[data-layout=inline\]\{position:static!important/);
 assert.doesNotMatch(src,/\.fs-page-bse\[data-layout=compact\] \.fs-page-total,\.fs-page-bse\[data-layout=minimal\] \.fs-page-total\{display:none/);
 assert.match(src,/if\(b.inline\)continue/);
 assert.doesNotThrow(()=>new Function(src));
});
