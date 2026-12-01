'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
function segment(name){const i=src.indexOf('function '+name+'('),j=src.indexOf('\nfunction ',i+1);return src.slice(i,j<0?src.length:j);}
function node(tag){return {tag,children:[],classList:{add(){}},append(n){if(n.parent)n.parent.children.splice(n.parent.children.indexOf(n),1);this.children.push(n);n.parent=this;},insertBefore(n,b){if(n.parent)n.parent.children.splice(n.parent.children.indexOf(n),1);const i=this.children.indexOf(b);if(i<0)throw Error('Not a child');this.children.splice(i,0,n);n.parent=this;}};}
test('compact disclosures move original controls and preserve input state and handlers',()=>{
 const p=node('div'),a=node('input'),b=node('button'),anchor=node('div');a.value='preserved';b.onclick=()=>42;p.append(a);p.append(b);p.append(anchor);
 const group=new Function('fsVisualDetails',segment('fsCompactDetails')+'\n;return fsCompactDetails')((p,label)=>{const d=node('details');d.label=label;p.append(d);return d;});
 const d=group(p,'Options',[a,b],anchor);assert.equal(p.children[0],d);assert.equal(p.children[1],anchor);assert.equal(d.children[0],a);assert.equal(a.value,'preserved');assert.equal(b.onclick(),42);
});
test('priority layouts retain access, evidence collection and selected filters',()=>{
 assert.ok(segment('renderOwnDevelopment').includes('parent.insertBefore(plan,readiness)'));
 assert.ok(segment('renderCircleDevelopment').includes("options.querySelector('summary').textContent"));
 assert.ok(segment('renderFactionResources').includes('memberOptions.hidden=!memberMode'));
 assert.ok(segment('renderActivityDashboard').includes("extra.hidden=!memberPref('extraActivity')"));
 assert.ok(src.includes("renderOwnItemUsage(itemsHost,1,fresh,objectivePeriod==='yesterday',logs=>"));
 assert.ok(src.includes("if(!allowedFeature(k)){clearFeatureAccess();return}"));
});
test('competition cards share one authorised request but retain lane-specific standings',()=>{
 const code=segment('renderCompetitionHome');assert.ok(code.includes("standingsTask??=v3('competitions','GET',auth)"));
 assert.ok(code.includes('competitionStandingsFor(result,current.id)'));assert.ok(code.includes("!allowedFeature('competitions')"));
 assert.ok(code.includes('!fresh()||!board.isConnected'));assert.ok(code.includes('Prize pool / '));
 assert.doesNotThrow(()=>new Function(src));assert.doesNotMatch(src,/[^\x00-\x7f]/);
});
