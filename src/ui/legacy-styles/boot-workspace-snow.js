// BEGIN FESTIVE WORKSPACE SNOWFALL
style.textContent+=`
/* Paint only: keep native hit targets, scroll and stacking untouched. */
@property --fs-ct-snow-progress{syntax:'<number>';inherits:false;initial-value:0}
#factionstaxx-root[data-open=true][data-ct-snow] .sx-panel,
#factionstaxx-root[data-open=true][data-ct-snow] .sx-panel .sx-header,
#factionstaxx-root[data-open=true][data-ct-snow] .sx-panel .fs-feature-body .fs-christmas-workspace .fs-seasonal-hero,
#factionstaxx-status-host[data-ct-snow][data-ct-festive] .sx-bar{
 background-image:radial-gradient(circle at calc(13px * var(--fs-ct-snow-spacing,1)) calc(17px * var(--fs-ct-snow-spacing,1)),rgba(255,255,255,var(--fs-ct-flake-a,.38)) calc(1px * var(--fs-ct-snow-size,1)),transparent calc(1.8px * var(--fs-ct-snow-size,1))),radial-gradient(circle at calc(41px * var(--fs-ct-snow-spacing,1)) calc(37px * var(--fs-ct-snow-spacing,1)),rgba(216,235,255,var(--fs-ct-flake-b,.26)) calc(1.5px * var(--fs-ct-snow-size,1)),transparent calc(2.3px * var(--fs-ct-snow-size,1))),radial-gradient(circle at calc(70px * var(--fs-ct-snow-spacing,1)) calc(12px * var(--fs-ct-snow-spacing,1)),rgba(255,255,255,var(--fs-ct-flake-c,.18)) calc(0.8px * var(--fs-ct-snow-size,1)),transparent calc(1.6px * var(--fs-ct-snow-size,1))),var(--fs-ct-snow-base,linear-gradient(transparent,transparent))!important;
 background-size:calc(83px * var(--fs-ct-snow-spacing,1)) calc(97px * var(--fs-ct-snow-spacing,1)),calc(127px * var(--fs-ct-snow-spacing,1)) calc(151px * var(--fs-ct-snow-spacing,1)),calc(181px * var(--fs-ct-snow-spacing,1)) calc(211px * var(--fs-ct-snow-spacing,1)),100% 100%!important;
 background-repeat:repeat,repeat,repeat,no-repeat!important;
 background-position:calc(83px * var(--fs-ct-snow-spacing,1) * var(--fs-ct-snow-progress,0)) calc(97px * var(--fs-ct-snow-spacing,1) * var(--fs-ct-snow-progress,0)),calc(-127px * var(--fs-ct-snow-spacing,1) * var(--fs-ct-snow-progress,0)) calc(151px * var(--fs-ct-snow-spacing,1) * var(--fs-ct-snow-progress,0)),calc(181px * var(--fs-ct-snow-spacing,1) * var(--fs-ct-snow-progress,0)) calc(211px * var(--fs-ct-snow-spacing,1) * var(--fs-ct-snow-progress,0)),0 0!important;
 animation:fs-ct-workspace-snow 18s linear infinite;
}
/* Keep animation in the header and exposed page backdrop; never use dense flakes as a reading surface. */
#factionstaxx-root[data-open=true][data-ct-snow] .sx-panel{--fs-ct-flake-a:.22;--fs-ct-flake-b:.16;--fs-ct-flake-c:.11}
#factionstaxx-root[data-open=true][data-ct-snow] .sx-panel .sx-header{--fs-ct-flake-a:.19;--fs-ct-flake-b:.13;--fs-ct-flake-c:.08}
#factionstaxx-status-host[data-ct-snow][data-ct-festive] .sx-bar{--fs-ct-snow-base:linear-gradient(90deg,#153a2b,#3e232b)}
#factionstaxx-root[data-open=true][data-ct-snow] .sx-panel .fs-feature-body .fs-christmas-workspace .fs-seasonal-hero{--fs-ct-flake-a:.38;--fs-ct-flake-b:.26;--fs-ct-flake-c:.18;--fs-ct-snow-base:linear-gradient(135deg,#19362d,#19191f 85%)}
@keyframes fs-ct-workspace-snow{from{--fs-ct-snow-progress:0}to{--fs-ct-snow-progress:1}}
@media(prefers-reduced-motion:reduce){
 #factionstaxx-root[data-open=true][data-ct-snow] .sx-panel,
 #factionstaxx-root[data-open=true][data-ct-snow] .sx-panel .sx-header,
 #factionstaxx-root[data-open=true][data-ct-snow] .sx-panel .fs-feature-body .fs-christmas-workspace .fs-seasonal-hero,
 #factionstaxx-status-host[data-ct-snow][data-ct-festive] .sx-bar{animation:none!important}
}
`;
// END FESTIVE WORKSPACE SNOWFALL
