const make=(tag,txt,parent,cls)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;if(parent)parent.append(n);return n;};
const button=(text,parent,fn,cls)=>{const b=make('button',text,parent,cls);b.type='button';b.onclick=fn;return b};
