'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../src/features/competitions/presentation.js'),'utf8');
const make=(tag,text,p)=>{
 const n={text,style:{},dataset:{},children:[]};
 p.children.push(n);return n;
};
function render(board){
 const root={children:[]};
 const draw=new Function('make','fsHeadingRow','fsVisualTrack','stamp',src+';return competitionHomeLeaderboard')(make,(p,t)=>make('h3',t,p),()=>{},String);
 draw(root,board,4);
 const texts=n=>[n.text,...n.children.flatMap(texts)];
 return texts(root).join(' ');
}
const row=(id,score,rank)=>({id,name:'Player '+id,score,rank});
test('four registrations, a provisional score and missing evidence remain distinct through recovery',()=>{
 const initial={asOf:100,rankings:[row(1,125,1),row(2,100,2),row(3,0,3)],provisionalIds:[2],unrankedCount:1};
 const before=render(initial);
 assert.match(before,/Player 2.*100.*Partial logs/);
 assert.match(before,/Player 3.*\b0\b.*1 awaiting verification/);
 assert.doesNotMatch(before,/Player 4/);
 const late=render({...initial,asOf:200,rankings:[row(1,150,1),...initial.rankings.slice(1),row(4,25,4)],unrankedCount:0});
 assert.match(late,/Player 1.*150.*Player 4 \(you\).*25.*0 awaiting verification/);
});
test('absent standings and missing counts are not a confirmed empty board or zero pending',()=>{
 assert.match(render(null),/unavailable/i);
 assert.match(render({rankings:[],unrankedCount:4}),/4 awaiting verification/);
 for(const unrankedCount of [null,undefined,-1,0.5]){
  const text=render({rankings:[row(1,125,1)],unrankedCount});
  assert.match(text,/verification count unavailable/i);
  assert.doesNotMatch(text,/0 awaiting verification/);
 }
});
test('a personal position belonging to another account cannot appear beneath the top five',()=>{
 const rankings=[1,2,3,5,6].map((id,i)=>row(id,100-i,i+1));
 assert.doesNotMatch(render({rankings,mine:row(99,77,6)}),/Your position/);
 assert.match(render({rankings,mine:row(4,77,6),provisionalIds:[4]}),/Your position: #6 .*77.*partial logs/);
});
