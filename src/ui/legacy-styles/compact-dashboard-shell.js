compactSkin.textContent+=`
/* Shared dashboard shell. Existing specialist table and chart layouts remain intact. */
#factionstaxx-root .fs-workspace-toolbar{display:flex;align-items:center;justify-content:space-between;gap:6px 10px;flex-wrap:wrap;border-bottom:1px solid #29435a;padding:4px 0 7px!important;margin:3px 0 7px!important}
#factionstaxx-root .fs-workspace-toolbar>h3,#factionstaxx-root .fs-workspace-toolbar>strong{margin:0!important;min-width:0;flex:1 1 110px;font-weight:750;overflow-wrap:anywhere;letter-spacing:-.2px}
#factionstaxx-root .fs-workspace-toolbar>h3{font-size:15px!important}
#factionstaxx-root .fs-toolbar-actions{display:flex;align-items:center;gap:4px;flex-wrap:wrap}
#factionstaxx-root .fs-toolbar-actions:empty{display:none}
#factionstaxx-root .fs-toolbar-actions button{display:inline-flex;align-items:center;justify-content:center;gap:4px;min-height:34px!important;font-size:11px;padding:4px 8px!important}
#factionstaxx-root .fs-toolbar-actions .fs-control-icon{margin:0}
#factionstaxx-root .fs-metric-card{min-width:0;overflow-wrap:anywhere}
#factionstaxx-root .fs-metric-card>strong{display:block;line-height:1.2;font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-metric-card>.sx-caption:empty{display:none}
#factionstaxx-root .fs-workspace-subnav{display:flex!important;flex-wrap:wrap;gap:4px!important;margin:5px 0 9px!important;padding:3px!important;border-radius:8px;background:#0b1c30!important}
#factionstaxx-root .fs-workspace-subnav button{flex:1 1 85px;min-width:0;min-height:34px!important;font-size:11px!important}
#factionstaxx-root .fs-workspace-subnav button[aria-current=page]{border-color:#38bdf8!important;background:#123950!important;box-shadow:inset 0 -2px #38bdf8!important}
#factionstaxx-root .fs-workspace-surface{min-width:0}
#factionstaxx-root .fs-workspace-surface[data-workspace-state=loading]{min-height:96px}
#factionstaxx-root .fs-workspace-error{border-color:#75513a!important}
#factionstaxx-root .fs-workspace-error button{margin-top:8px}
#factionstaxx-root .fs-workspace-period{scrollbar-width:thin}
@media(min-width:720px){
 #factionstaxx-root.fs-circle-expanded .fs-workspace-surface>.fs-member-grid,
 #factionstaxx-root.fs-circle-expanded .fs-workspace-surface>.fs-operation-metrics{grid-template-columns:repeat(auto-fit,minmax(140px,1fr))}
 #factionstaxx-root.fs-circle-expanded .fs-workspace-subnav button{flex:0 1 auto;min-width:86px}
 #factionstaxx-root.fs-circle-expanded .fs-workspace-toolbar{padding:4px 0 6px!important}
}
@media(max-width:719px){
 #factionstaxx-root .fs-toolbar-actions button,#factionstaxx-root .fs-workspace-subnav button{min-height:44px!important}
}
`;
compactSkin.textContent+=`
#factionstaxx-root .fs-more-rows{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:7px 0;padding:5px 7px;border-top:1px solid #29435a}
#factionstaxx-root .fs-more-rows button{min-height:36px!important;flex:none}
#factionstaxx-root .fs-roster-member-card .fs-member-detail{margin:4px 0}
#factionstaxx-root .fs-workspace-surface .fs-player-card{margin:4px 0!important}
@media(min-width:720px){#factionstaxx-root.fs-circle-expanded .fs-workspace-surface .fs-player-card{padding:6px 9px!important}#factionstaxx-root.fs-circle-expanded .fs-workspace-surface .fs-player-summary{min-height:36px!important}}
@media(max-width:719px){#factionstaxx-root .fs-more-rows button{min-height:44px!important}}
`;
