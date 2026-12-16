'use strict';
// Build-only cleanup, not a CSS optimizer. Only non-license comments between
// complete rule groups are removed; every other CSS byte is preserved.
const acorn=require('acorn');
const whitespace=c=>/[\t\n\f\r ]/.test(c);
const preserveComment=/^\/\*!|@license|@preserve|copyright|sourceMappingURL|sourceURL/i;
function stripRuleComments(css){
 if(typeof css!=='string')throw Error('Expected static CSS string');
 const unchanged={css,removed:0,complete:false};
 const stack=[],cuts=[];
 let quote='',previous='';
 for(let i=0;i<css.length;i++){
  const c=css[i],n=css[i+1];
  if(quote){
   if(c==='\\'){if(++i>=css.length)return unchanged;continue;}
   if(c===quote){quote='';previous=c;}
   else if(c==='\n'||c==='\r'||c==='\f')return unchanged;
   continue;
  }
  // Outside a CSS string an escape can affect token boundaries. Do not guess.
  if(c==='\\')return unchanged;
  if(c==='"'||c==="'"){quote=c;continue;}
  if(c==='/'&&n==='*'){
   // In a function token (for example an unquoted URL), comment-like text
   // may be data. Leave the entire fragment untouched.
   if(stack.includes('('))return unchanged;
   const end=css.indexOf('*/',i+2);
   if(end<0)return unchanged;
   const stop=end+2,comment=css.slice(i,stop),after=css[stop];
   if(!stack.length&&(!previous||previous==='}')&&(after===undefined||whitespace(after))&&!preserveComment.test(comment))
    cuts.push([i,stop]);
   i=stop-1;
   continue;
  }
  if(c==='{'||c==='('||c==='[')stack.push(c);
  else if(c==='}'||c===')'||c===']'){
   const expected={'}':'{',')':'(',']':'['}[c];
   if(stack.pop()!==expected)return unchanged;
  }
  if(!whitespace(c))previous=c;
 }
 if(quote||stack.length)return unchanged;
 let output='',offset=0;
 for(const [start,end] of cuts){output+=css.slice(offset,start);offset=end;}
 output+=css.slice(offset);
 // Keep a comment-only fragment intact rather than changing its boundary.
 if(!output.trim()&&css.trim())return {css,removed:0,complete:true};
 return {css:output,removed:cuts.length,complete:true};
}
const makeDefinition="const make=(tag,txt,parent,cls)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;if(parent)parent.append(n);return n;};";
const ident=(n,name)=>n?.type==='Identifier'&&n.name===name;
const member=(n,object,property)=>n?.type==='MemberExpression'&&!n.computed&&ident(n.object,object)&&ident(n.property,property);
const staticString=n=>n?.type==='Literal'&&typeof n.value==='string'?n.value:n?.type==='TemplateLiteral'&&!n.expressions.length?n.quasis[0].value.cooked:null;
function normalizeStyleComments(body){
 const ast=acorn.parse(body,{ecmaVersion:'latest'}),unchanged={body,removed:0,fragments:0};
 // Only FactionStaxx's known installer boot block. Never rewrite arbitrary
 // textContent literals, nested functions, DOM helpers, or dynamic templates.
 const wrappers=ast.body.filter(n=>n.type==='ExpressionStatement'&&n.expression.type==='CallExpression'&&n.expression.callee.type==='FunctionExpression');
 if(wrappers.length!==1)return unchanged;
 const boots=wrappers[0].expression.callee.body.body.filter(n=>n.type==='FunctionDeclaration'&&ident(n.id,'boot'));
 if(boots.length!==1)return unchanged;
 const statements=boots[0].body.body;
 const knownMake=statements.some(n=>n.type==='VariableDeclaration'&&body.slice(n.start,n.end)===makeDefinition);
 const styles=new Map();
 const styleInit=n=>n?.type==='CallExpression'&&staticString(n.arguments[0])==='style'&&(
  (member(n.callee,'document','createElement')&&n.arguments.length===1)||
  (knownMake&&ident(n.callee,'make')&&n.arguments.length===3&&n.arguments[1]?.type==='Literal'&&n.arguments[1].value===null&&member(n.arguments[2],'document','head'))
 );
 for(const stmt of statements)if(stmt.type==='VariableDeclaration'&&stmt.kind==='const')
  for(const d of stmt.declarations)if(d.id.type==='Identifier'&&styleInit(d.init))styles.set(d.id.name,[]);
 const directTargets=new Set();
 for(const stmt of statements){
  const a=stmt.type==='ExpressionStatement'?stmt.expression:null;
  if(a?.type!=='AssignmentExpression'||a.left.type!=='MemberExpression'||a.left.computed||a.left.object.type!=='Identifier'||!styles.has(a.left.object.name)||!ident(a.left.property,'textContent'))continue;
  directTargets.add(a.left);
  const css=staticString(a.right),valid=(a.operator==='='||a.operator==='+=')&&typeof css==='string';
  styles.get(a.left.object.name).push(valid?{value:a.right,info:stripRuleComments(css)}:null);
 }
 // Unknown writes, explicit text reads and nested/shadowed textContent uses
 // opt out conservatively. Never infer that a comment is unobservable to JS.
 const blocked=new Set();
 function scan(n){
  if(!n||typeof n!=='object')return;
  if(n.type==='MemberExpression'&&n.object.type==='Identifier'&&styles.has(n.object.name)&&
     ((!n.computed&&ident(n.property,'textContent'))||(n.computed&&staticString(n.property)==='textContent'))&&!directTargets.has(n))blocked.add(n.object.name);
  for(const value of Object.values(n))if(value&&typeof value==='object')Array.isArray(value)?value.forEach(scan):scan(value);
 }
 scan(boots[0].body);
 const patches=[];
 for(const [name,writes] of styles){
  // A partial or interpolated stylesheet opts the whole style binding out.
  if(blocked.has(name)||writes.some(w=>!w||!w.info.complete))continue;
  for(const w of writes)if(w.info.removed)patches.push({start:w.value.start,end:w.value.end,text:JSON.stringify(w.info.css),removed:w.info.removed});
 }
 let result=body;
 for(const p of patches.sort((a,b)=>b.start-a.start))result=result.slice(0,p.start)+p.text+result.slice(p.end);
 return {body:result,removed:patches.reduce((sum,p)=>sum+p.removed,0),fragments:patches.length};
}
module.exports={stripRuleComments,normalizeStyleComments};
