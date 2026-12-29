// BEGIN FESTIVE WORKSPACE SNOWFALL
// Preserve the existing seasonal opt-out and CSS hooks. Generate the two
// rings once. CSS owns the motion, with no canvas, timers or mounted nodes.
{
 const burst=(id,x,y,r,colour)=>Array.from({length:12},(_,i)=>{
  const angle=(i*30+8)*Math.PI/180,radius=i%2?r:r*.68;
  const dx=(radius*Math.cos(angle)).toFixed(1),dy=(radius*Math.sin(angle)).toFixed(1);
  const at='calc('+x+'% + '+dx+'px * var(--fs-radius-'+id+')) calc('+y+'% + '+dy+'px * var(--fs-radius-'+id+') + var(--fs-drop-'+id+'))';
  return 'radial-gradient(circle at '+at+',rgba('+colour+',var(--fs-glow-'+id+')) 0 .8px,transparent 1.8px)';
 }).join(',');
 style.textContent+=`
@property --fs-radius-a{syntax:'<number>';inherits:false;initial-value:.86}
@property --fs-radius-b{syntax:'<number>';inherits:false;initial-value:.72}
@property --fs-glow-a{syntax:'<number>';inherits:false;initial-value:.44}
@property --fs-glow-b{syntax:'<number>';inherits:false;initial-value:.48}
@property --fs-drop-a{syntax:'<length>';inherits:false;initial-value:0px}
@property --fs-drop-b{syntax:'<length>';inherits:false;initial-value:0px}
#factionstaxx-root[data-open=true][data-ct-snow] .sx-panel,
#factionstaxx-root[data-open=true][data-ct-snow] .sx-panel .sx-header,
#factionstaxx-root[data-open=true][data-ct-snow] .sx-panel .fs-feature-body .fs-christmas-workspace .fs-seasonal-hero,
#factionstaxx-status-host[data-ct-snow] .sx-bar{
 background-image:${burst('a',22,42,23,'255,203,116')},${burst('b',72,38,21,'190,157,255')},linear-gradient(115deg,#221d32,#171720 55%,#282139)!important;
 background-repeat:no-repeat!important;
 background-position:center!important;
 background-size:100% 100%!important;
 animation:fs-ct-fireworks 6s ease-out infinite;
}
@keyframes fs-ct-fireworks{
 0%,48%,100%{--fs-radius-a:0;--fs-glow-a:0;--fs-drop-a:0px;--fs-radius-b:0;--fs-glow-b:0;--fs-drop-b:0px}
 6%{--fs-radius-a:.32;--fs-glow-a:.7}
 21%{--fs-radius-a:.87;--fs-glow-a:.55;--fs-drop-a:2px}
 39%{--fs-radius-a:1;--fs-glow-a:0;--fs-drop-a:10px}
 54%{--fs-radius-b:.32;--fs-glow-b:.7}
 70%{--fs-radius-b:.87;--fs-glow-b:.56;--fs-drop-b:2px}
 89%{--fs-radius-b:1;--fs-glow-b:0;--fs-drop-b:10px}
}
@media(prefers-reduced-motion:reduce){
 #factionstaxx-root[data-open=true][data-ct-snow] .sx-panel,
 #factionstaxx-root[data-open=true][data-ct-snow] .sx-panel .sx-header,
 #factionstaxx-root[data-open=true][data-ct-snow] .sx-panel .fs-feature-body .fs-christmas-workspace .fs-seasonal-hero,
 #factionstaxx-status-host[data-ct-snow] .sx-bar{animation:none!important}
}
`;
}
// END FESTIVE WORKSPACE SNOWFALL
