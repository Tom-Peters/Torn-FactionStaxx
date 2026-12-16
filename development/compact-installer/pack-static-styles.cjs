'use strict';
// Lossless distribution-only string packing. Does not parse/rewrite CSS rules,
// combine selectors, change rule order or evaluate code at runtime.
const acorn=require('acorn');
const MARKER='~!',CODES='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const DECODER='fsUnpackStaticStyle';
const makeDefinition="const make=(tag,txt,parent,cls)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;if(parent)parent.append(n);return n;};";
const ident=(n,name)=>n?.type==='Identifier'&&n.name===name;
const member=(n,object,property)=>n?.type==='MemberExpression'&&!n.computed&&ident(n.object,object)&&ident(n.property,property);
const staticString=n=>n?.type==='Literal'&&typeof n.value==='string'?n.value:n?.type==='TemplateLiteral'&&!n.expressions.length?n.quasis[0].value.cooked:null;
// Stable, common tokens only. Longest match wins; substitutions never cascade.
const candidates=Object.freeze([
 '#factionstaxx-root[data-open=true] .sx-panel', '#factionstaxx-root .sx-panel', '#factionstaxx-root',
 '#factionstaxx-status-host', '.fs-war-', '.fs-ct-', '.fs-native-', '.sx-panel', '.sx-caption', '.sx-card', '.sx-row',
 '!important', 'grid-template-columns:', 'font-variant-numeric:', 'font-weight:', 'font-size:',
 'border-radius:', 'box-shadow:', 'border-bottom:', 'border-color:', 'border-top:', 'border-left:',
 'background:', 'background-color:', 'min-width:', 'max-width:', 'min-height:', 'max-height:',
 'padding:', 'margin:', 'margin-top:', 'margin-bottom:', 'line-height:', 'text-align:', 'text-overflow:',
 'overflow-wrap:', 'white-space:', 'align-items:', 'justify-content:', 'flex-direction:', 'flex-wrap:',
 'grid-column:', 'overflow:hidden', 'overflow:auto', 'display:grid', 'display:flex', 'display:block',
 'display:none', 'position:relative', 'position:absolute', 'cursor:pointer', 'pointer-events:',
 'transition:', 'border:1px solid ', 'var(--fs-', 'var(--sx-', 'color:', 'rgba(', 'repeat(', 'minmax(',
 '@media(max-width:'
]);
if(candidates.length>CODES.length||new Set(candidates).size!==candidates.length)throw Error('Invalid static style dictionary');
const escapeRegExp=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function locateStaticWrites(body){
 const ast=acorn.parse(body,{ecmaVersion:'latest'});
 const wrappers=ast.body.filter(n=>n.type==='ExpressionStatement'&&n.expression.type==='CallExpression'&&n.expression.callee.type==='FunctionExpression');
 if(wrappers.length!==1)return null;
 const boots=wrappers[0].expression.callee.body.body.filter(n=>n.type==='FunctionDeclaration'&&ident(n.id,'boot'));
 if(boots.length!==1)return null;
 const statements=boots[0].body.body;
 const knownMake=statements.some(n=>n.type==='VariableDeclaration'&&body.slice(n.start,n.end)===makeDefinition);
 const styleNames=new Set();
 const styleInit=n=>n?.type==='CallExpression'&&staticString(n.arguments[0])==='style'&&(
  (member(n.callee,'document','createElement')&&n.arguments.length===1)||
  (knownMake&&ident(n.callee,'make')&&n.arguments.length===3&&n.arguments[1]?.type==='Literal'&&n.arguments[1].value===null&&member(n.arguments[2],'document','head'))
 );
 const writes=[];
 for(const stmt of statements){
  // Collect only declarations in this lexical block, prior to the assignment.
  if(stmt.type==='VariableDeclaration'&&stmt.kind==='const'){
   for(const d of stmt.declarations)if(d.id.type==='Identifier'&&styleInit(d.init))styleNames.add(d.id.name);
  }
  const a=stmt.type==='ExpressionStatement'?stmt.expression:null;
  if(a?.type!=='AssignmentExpression'||!['=','+='].includes(a.operator)||a.left.type!=='MemberExpression'||a.left.computed||a.left.object.type!=='Identifier'||!styleNames.has(a.left.object.name)||!ident(a.left.property,'textContent'))continue;
  const css=staticString(a.right);
  if(typeof css==='string'&&css.length>=100&&!css.includes(MARKER))writes.push({start:a.right.start,end:a.right.end,css});
 }
 // No helper outside boot; preserve any directive prologue.
 const first=statements.find(n=>!n.directive);
 return first?{at:first.start,writes}:null;
}
function createDictionary(writes){
 // Count with the same non-overlapping, longest-first matcher used for packing.
 const order=[...candidates].sort((a,b)=>b.length-a.length||(a<b?-1:a>b?1:0));
 const all=new RegExp(order.map(escapeRegExp).join('|'),'g');
 const counts=new Map();
 for(const w of writes)for(const m of w.css.matchAll(all))counts.set(m[0],(counts.get(m[0])||0)+1);
 // Conservative threshold accounts for a dictionary entry and helper overhead.
 const selected=order.filter(t=>(counts.get(t)||0)*(t.length-3)>t.length+12);
 const dictionary=Object.fromEntries(selected.map((token,i)=>[CODES[i],token]));
 const encodeMap=new Map(selected.map((token,i)=>[token,MARKER+CODES[i]]));
 return {dictionary,encodeMap,pattern:selected.length?new RegExp(selected.map(escapeRegExp).join('|'),'g'):null};
}
function packStaticStyles(body){
 const unchanged={body,fragments:0,savedBytes:0,entries:0,originalBytes:0,packedLiteralBytes:0};
 if(typeof body!=='string')throw Error('Expected executable userscript body');
 // A reserved helper collision opts out, even if the occurrence is in a comment.
 if(body.includes(DECODER))return unchanged;
 const match=locateStaticWrites(body);
 if(!match?.writes.length)return unchanged;
 const {dictionary,encodeMap,pattern}=createDictionary(match.writes);
 if(!pattern)return unchanged;
 const helper='function '+DECODER+'(text){const dictionary='+JSON.stringify(dictionary)+';return text.replace(/~!([a-zA-Z0-9])/g,(_,key)=>dictionary[key]);}\n';
 const patches=[];
 let originalBytes=0,packedLiteralBytes=0;
 for(const w of match.writes){
  const packed=w.css.replace(pattern,token=>encodeMap.get(token));
  // Verify byte equality on every input using the actual emitted decode rule.
  if(packed.replace(/~!([a-zA-Z0-9])/g,(_,key)=>dictionary[key])!==w.css)throw Error('Static style round-trip mismatch');
  const text=DECODER+'('+JSON.stringify(packed)+')';
  if(text.length>=w.end-w.start)continue;
  patches.push({start:w.start,end:w.end,text});
  originalBytes+=w.css.length;packedLiteralBytes+=packed.length;
 }
 if(!patches.length)return unchanged;
 patches.push({start:match.at,end:match.at,text:helper});
 let result=body;
 for(const p of patches.sort((a,b)=>b.start-a.start))result=result.slice(0,p.start)+p.text+result.slice(p.end);
 if(Buffer.byteLength(result)>=Buffer.byteLength(body))return unchanged;
 // Always parse the modified program before returning it to the minifier.
 acorn.parse(result,{ecmaVersion:'latest'});
 return {body:result,fragments:patches.length-1,savedBytes:Buffer.byteLength(body)-Buffer.byteLength(result),entries:Object.keys(dictionary).length,originalBytes,packedLiteralBytes};
}
module.exports={packStaticStyles,locateStaticWrites};
