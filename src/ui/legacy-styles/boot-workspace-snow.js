// BEGIN FESTIVE WORKSPACE SNOWFALL
// Five staggered bursts, painted entirely behind the content. Reduced motion
// uses the initial values, with no timer, new nodes or background requests.
{
 const bursts=[
  ['a',34,41,22,12,'255,189,84','255,241,185',0],
  ['b',67,53,17,10,'73,225,234','191,255,245',19],
  ['c',48,32,24,14,'229,131,255','255,176,211',33],
  ['d',22,62,14,8,'255,126,108','255,212,135',54],
  ['e',58,55,21,12,'146,155,255','160,235,255',68]
 ];
 const sparks=bursts.map(([id,x,y,r,count,primary,accent],index)=>Array.from({length:count},(_,i)=>{
  const angle=(i*360/count+index*19)*Math.PI/180;
  const radius=r*(index===1?1:index===2 ? .58+.14*(i%4) : i%2?1:.63);
  const dx=(radius*Math.cos(angle)).toFixed(1),dy=(radius*Math.sin(angle)*(index===4 ? .68 : 1)).toFixed(1);
  const at='calc('+x+'% + '+dx+'px * var(--fs-radius-'+id+')) calc('+y+'% + '+dy+'px * var(--fs-radius-'+id+') + var(--fs-drop-'+id+'))';
  return 'radial-gradient(circle at '+at+',rgba('+(i%3?primary:accent)+',var(--fs-glow-'+id+')) 0 '+(i%3?1:1.3)+'px,transparent 2.2px)';
 }).join(',')).join(',');
 const properties=bursts.map(([id])=>`
@property --fs-radius-${id}{syntax:'<number>';inherits:false;initial-value:.83}
@property --fs-glow-${id}{syntax:'<number>';inherits:false;initial-value:.46}
@property --fs-drop-${id}{syntax:'<length>';inherits:false;initial-value:0px}`).join('');
 const frames=bursts.map(([id,x,y,r,count,primary,accent,start])=>{
  const point=(t,size,glow,fall)=>(start+t)+'%{--fs-radius-'+id+':'+size+';--fs-glow-'+id+':'+glow+';--fs-drop-'+id+':'+fall+'px}';
  return point(0,0,0,0)+point(4,.36,.86,0)+point(15,.86,.67,2)+point(31,1,0,10);
 }).join('');
 const rest=bursts.map(([id])=>'--fs-radius-'+id+':0;--fs-glow-'+id+':0;--fs-drop-'+id+':0px;').join('');
 style.textContent+=`
${properties}
#factionstaxx-root[data-open=true][data-ct-snow] .sx-panel,
#factionstaxx-root[data-open=true][data-ct-snow] .sx-panel .sx-header,
#factionstaxx-root[data-open=true][data-ct-snow] .sx-panel .fs-feature-body .fs-christmas-workspace .fs-seasonal-hero,
#factionstaxx-status-host[data-ct-snow] .sx-bar{
 background-image:${sparks},linear-gradient(115deg,#221d32,#171720 55%,#282139)!important;
 background-repeat:no-repeat!important;
 background-position:center!important;
 background-size:100% 100%!important;
 animation:fs-ct-fireworks 6s ease-out infinite;
}
@keyframes fs-ct-fireworks{
 0%,100%{${rest}}
 ${frames}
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
