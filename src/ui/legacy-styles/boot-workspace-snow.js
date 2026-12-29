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
 // Confetti shares the fireworks clock. Its painted area stays inside the headers.
 const confetti=[[4,16],[12,82],[23,8],[32,90],[39,19],[43,73],[51,12],[56,85],[62,26],[69,92],[81,9],[94,86]].map(([x,y],i)=>{
  const color=['#ffce69aa','#6af5dfaa','#ef8cff99','#a6baffaa'][i%4];
  return 'linear-gradient('+(25+i*47)+'deg,transparent 29%,'+color+' 30% 70%,transparent 71%) '+x+'% calc('+y+'% + var(--fs-confetti-y,0px)) / 3px 5px no-repeat';
 }).join(',');
 const properties=bursts.map(([id])=>`
@property --fs-radius-${id}{syntax:'<number>';inherits:false;initial-value:.83}
@property --fs-glow-${id}{syntax:'<number>';inherits:false;initial-value:.46}
@property --fs-drop-${id}{syntax:'<length>';inherits:false;initial-value:0px}`).join('');
 // Pair the launches, then finish with three overlapping, larger bursts.
 // Reuse the same 56 sparks, clock and reduced-motion rule.
 const frames=finale=>bursts.map(([id,x,y,r,count,primary,accent,offset],i)=>{
  const start=finale?[0,8,43,51,59][i]:offset;
  const point=(t,size,glow,fall)=>(start+t)+'%{--fs-radius-'+id+':'+size+';--fs-glow-'+id+':'+glow+';--fs-drop-'+id+':'+fall+'px}';
  if(finale)return point(0,0,0,0)+point(5,.5,.92,0)+point(18,1.22,.77,2)+point(40,1.5,0,12);
  return point(0,0,0,0)+point(4,.36,.86,0)+point(15,.86,.67,2)+point(31,1,0,10);
 }).join('');
 const rest=bursts.map(([id])=>'--fs-radius-'+id+':0;--fs-glow-'+id+':0;--fs-drop-'+id+':0px;').join('');
 style.textContent+=`
${properties}
@property --fs-confetti-y{syntax:'<length>';inherits:false;initial-value:0px}
#factionstaxx-root[data-open=true][data-fs-moment] .sx-panel .sx-header,
#factionstaxx-status-host[data-fs-moment] .sx-bar,
#factionstaxx-root[data-open=true][data-ct-snow] .sx-panel,
#factionstaxx-root[data-open=true][data-ct-snow] .sx-panel .sx-header,
#factionstaxx-root[data-open=true][data-ct-snow] .sx-panel .fs-feature-body .fs-christmas-workspace .fs-seasonal-hero,
#factionstaxx-status-host[data-ct-snow] .sx-bar{
 --fs-firework-field:${sparks},linear-gradient(115deg,#221d32,#171720 55%,#282139);
 background-image:var(--fs-firework-field)!important;
 background-repeat:no-repeat!important;
 background-position:center!important;
 background-size:100% 100%!important;
 animation:fs-ct-fireworks 6s ease-out infinite;
}
#factionstaxx-root[data-open=true][data-ct-snow][data-fs-new-year] .sx-panel .sx-header,
#factionstaxx-status-host[data-ct-snow][data-fs-new-year] .sx-bar{
 background:${confetti},var(--fs-firework-field)!important;
}
#factionstaxx-status-host[data-fs-new-year] .sx-bar>.sx-primary{
 border-color:#eabc64!important;color:#ffe6a2!important;
 box-shadow:inset 0 0 9px #efb14f33!important;
}
#factionstaxx-root[data-fs-new-year] .sx-header :is(.sx-title .sx-accent,.sx-title + .sx-caption){color:#ffda89!important}
#factionstaxx-root[data-open=true][data-ct-snow][data-fs-new-year=finale] .sx-panel,
#factionstaxx-root[data-open=true][data-ct-snow][data-fs-new-year=finale] .sx-panel .sx-header,
#factionstaxx-root[data-open=true][data-ct-snow][data-fs-new-year=finale] .sx-panel .fs-feature-body .fs-christmas-workspace .fs-seasonal-hero,
#factionstaxx-status-host[data-ct-snow][data-fs-new-year=finale] .sx-bar{
 animation:fs-ct-finale 4.8s ease-out infinite;
}
#factionstaxx-root[data-open=true][data-fs-moment] .sx-panel .sx-header,
#factionstaxx-status-host[data-fs-moment] .sx-bar{
 animation:fs-ct-moment 5s ease-out 1;
 box-shadow:inset 0 0 0 1px #eabc64!important;
}
#factionstaxx-status-host[data-fs-moment=chain] .sx-bar,
#factionstaxx-root[data-fs-moment=chain] .sx-panel .sx-header{box-shadow:inset 0 0 0 1px #60dddb!important}
@keyframes fs-ct-moment{
 0%,100%{${rest}}
 ${frames(true)}
}
@keyframes fs-ct-fireworks{
 0%,100%{${rest}--fs-confetti-y:-3px}
 50%{--fs-confetti-y:3px}
 ${frames(false)}
}
@keyframes fs-ct-finale{
 0%,100%{${rest}--fs-confetti-y:-4px}
 50%{--fs-confetti-y:4px}
 ${frames(true)}
}
@media(prefers-reduced-motion:reduce){
 #factionstaxx-root[data-open=true][data-fs-moment] .sx-panel .sx-header,
#factionstaxx-status-host[data-fs-moment] .sx-bar,
#factionstaxx-root[data-open=true][data-ct-snow] .sx-panel,
 #factionstaxx-root[data-open=true][data-ct-snow] .sx-panel .sx-header,
 #factionstaxx-root[data-open=true][data-ct-snow] .sx-panel .fs-feature-body .fs-christmas-workspace .fs-seasonal-hero,
 #factionstaxx-status-host[data-ct-snow] .sx-bar{animation:none!important}
}
`;
}
// END FESTIVE WORKSPACE SNOWFALL
