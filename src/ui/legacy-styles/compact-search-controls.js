compactSkin.textContent+=`
#factionstaxx-root .fs-control-icon{width:15px;height:15px;flex:0 0 15px;vertical-align:middle;margin-right:5px}
#factionstaxx-root .fs-search-control{position:relative;display:flex;align-items:center;gap:5px;margin:4px 0 7px;min-width:0}
#factionstaxx-root .fs-search-control[hidden],#factionstaxx-root .fs-search-control button[hidden],#factionstaxx-root .fs-personal-hours[hidden]{display:none!important}
#factionstaxx-root .fs-search-control>.fs-control-icon{position:absolute;left:9px;margin:0;color:#94a3b8;pointer-events:none}
#factionstaxx-root .fs-search-control>input{flex:1;min-width:0;width:100%;padding-left:30px!important}
#factionstaxx-root .fs-search-control>button{flex:none;min-height:34px!important;padding:4px 8px!important;font-size:11px}
#factionstaxx-root .fs-filter-pair{grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
#factionstaxx-root .fs-empty-heading{display:flex;align-items:center;justify-content:center;gap:3px;color:#cbd5e1}
#factionstaxx-root .fs-empty-heading svg{color:#94a3b8;width:20px;height:20px}
#factionstaxx-root .fs-empty p{margin:5px 0 0}
#factionstaxx-root .fs-loading{padding:10px;margin:5px 0}
#factionstaxx-root .fs-loading .fs-skeleton-grid{gap:5px;margin-top:8px}
#factionstaxx-root .fs-loading .fs-skeleton-grid span{height:40px;background:linear-gradient(110deg,#192e45 25%,#233d56 45%,#192e45 65%);background-size:200% 100%;animation:fs-skeleton-shimmer 1.5s ease-in-out infinite}
@keyframes fs-skeleton-shimmer{from{background-position:100% 0}to{background-position:-100% 0}}
#factionstaxx-root .fs-heatmap-legend{display:flex;align-items:center;flex-wrap:wrap;justify-content:space-between;gap:5px}
#factionstaxx-root .fs-activity-coverage-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px;align-items:center;margin:6px 0}
#factionstaxx-root .fs-activity-coverage-row .fs-visual-track{grid-column:1/-1}
#factionstaxx-root .fs-personal-hour-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:3px}
#factionstaxx-root .fs-personal-hour-grid button{display:grid;gap:2px;min-height:38px!important;min-width:0;padding:4px 2px!important;border:1px solid #304b64;background:#10263e}
#factionstaxx-root .fs-personal-hour-grid button[data-known=true]{background:rgba(56,189,248,var(--fs-hour-intensity,.12))}
#factionstaxx-root .fs-personal-hour-grid button[data-known=false]{border-style:dashed;color:#94a3b8}
#factionstaxx-root .fs-personal-hour-grid button[aria-pressed=true]{outline:2px solid #7dd3fc;outline-offset:-2px}
#factionstaxx-root .fs-personal-hour-grid button strong{font-size:12px;font-variant-numeric:tabular-nums}
@media(min-width:720px){#factionstaxx-root.fs-circle-expanded .fs-personal-hour-grid{grid-template-columns:repeat(12,minmax(0,1fr))}}
@media(max-width:719px){#factionstaxx-root .fs-search-control>input,#factionstaxx-root .fs-search-control>button,#factionstaxx-root .fs-personal-hour-grid button{min-height:44px!important}}
@media(prefers-reduced-motion:reduce){#factionstaxx-root .fs-loading .fs-skeleton-grid span{animation:none}}
`;
