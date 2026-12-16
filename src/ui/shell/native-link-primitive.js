const link=(text,path,parent)=>{const a=make('a',text,parent);a.href='https://www.torn.com/'+String(path).replace(/^\/+/, '');return a};
