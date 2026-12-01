'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
function make(tag,text,parent,cls){const el={tag,textContent:text,className:cls,dataset:{},children:[],attrs:{},style:{setProperty(k,v){this[k]=v}},setAttribute(k,v){this.attrs[k]=v}};if(parent)parent.children.push(el);return el;}
const helperCode=src.slice(src.indexOf('function fsVisualTrack('),src.indexOf('function featureCard('));
const h=new Function('make','fmt',helperCode+';return {fsVisualTrack,fsVisualBars,fsVisualDetails}')(make,String);
test('visual tracks distinguish known zero, unknown and relative values',()=>{
 const host=make('div');
 const zero=h.fsVisualTrack(host,0,0,'green');assert.equal(zero.dataset.known,'true');assert.equal(zero.children[0].style.width,'0%');
 for(const v of [null,undefined,NaN,-1]){const t=h.fsVisualTrack(host,v,100,'green');assert.equal(t.dataset.known,'false');assert.equal(t.children.length,0);}
 assert.equal(h.fsVisualTrack(host,50,100,'green').children[0].style.width,'50%');
 assert.equal(h.fsVisualTrack(host,120,100,'green').children[0].style.width,'100%');
});
test('visual boards show exact values and scale compatible metrics',()=>{
 const board=h.fsVisualBars(make('div'),'Energy',[['Gym',80,'green'],['Attack',20,'red'],['Unknown',null,'grey']]);
 assert.equal(board.children[1].children[2].children[0].style.width,'100%');
 assert.equal(board.children[2].children[2].children[0].style.width,'25%');
 assert.equal(board.children[3].children[1].textContent,'Unknown');
 assert.equal(board.children[3].children[2].dataset.known,'false');
 const prize=h.fsVisualBars(make('div'),'Cash',[['First',600,'gold'],['Second',300,'silver'],['Third',100,'bronze']],String,1000);
 assert.equal(prize.children[1].children[2].children[0].style.width,'60%');
});
test('details are native and development filters include visual controls',()=>{
 const d=h.fsVisualDetails(make('div'),'Full evidence');assert.equal(d.tag,'details');assert.equal(d.children[0].tag,'summary');
 assert.ok(src.includes("parent.querySelectorAll('button[data-review-mode]')"));
 assert.doesNotThrow(()=>new Function(src));assert.doesNotMatch(src,/[^\x00-\x7f]/);
});
