const fmt=n=>typeof n==='number'&&Number.isFinite(n)?Math.round(n).toLocaleString('en-GB'):'\u2014';
const stamp=n=>typeof n==='number'&&Number.isFinite(n)?new Date(n).toISOString().slice(0,16).replace('T',' ')+' TCT':'Unknown';
