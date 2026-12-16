compactSkin.textContent+=`
/* Common finishing layer: keep controls and content aligned without changing data or permissions. */
#factionstaxx-root .fs-workspace-toolbar{gap:8px!important;align-items:center}
#factionstaxx-root .fs-workspace-toolbar>.fs-toolbar-actions{margin-left:auto}
#factionstaxx-root .fs-toolbar-actions>button{min-height:36px!important;font-size:12px!important;white-space:nowrap}
#factionstaxx-root .fs-feature-nav.fs-grouped-nav{padding:4px!important;background:#0b1c30!important;border:1px solid #29435a!important;border-radius:8px!important}
#factionstaxx-root .fs-grouped-nav .fs-circle-group-bar{overflow:visible;flex-wrap:wrap;gap:4px;padding:2px;background:transparent}
#factionstaxx-root .fs-grouped-nav .fs-circle-group-bar>button{flex:1 1 auto;min-height:38px!important;font-size:13px!important}
#factionstaxx-root .fs-grouped-nav .fs-circle-nav-buttons{padding:2px 0 0;gap:4px}
#factionstaxx-root .fs-feature-nav button[data-feature]{font-size:13px!important;font-weight:700!important}
#factionstaxx-root .fs-feature-nav button[data-feature][aria-current=page]{background:#164360!important;border-color:#38bdf8!important;box-shadow:inset 3px 0 #38bdf8!important}
#factionstaxx-root .fs-workspace-subnav>button{font-size:12px!important;font-weight:700!important;line-height:1.25}
#factionstaxx-root .fs-workspace-period:not(.fs-workspace-subnav){display:flex!important;flex-wrap:wrap!important;gap:4px!important;padding:3px!important;margin:6px 0!important;background:#0b1c30;border:1px solid #29435a;border-radius:8px}
#factionstaxx-root .fs-workspace-period:not(.fs-workspace-subnav)>button{flex:1 1 auto;min-width:0;min-height:36px!important;padding:4px 8px!important;font-size:12px!important;font-weight:700}
#factionstaxx-root .fs-workspace-period>button[aria-pressed=true]{box-shadow:inset 0 -2px #38bdf8!important}
#factionstaxx-root .fs-inline-lookup{display:flex;align-items:flex-end;gap:6px;flex-wrap:wrap;margin:5px 0}
#factionstaxx-root .fs-inline-lookup>.sx-field{flex:1 1 140px;min-width:0;margin:0!important;padding:0!important;display:grid;gap:4px}
#factionstaxx-root .fs-inline-lookup>.sx-field>input{width:100%;min-height:40px}
#factionstaxx-root .fs-inline-lookup>button{flex:0 0 auto;min-height:40px!important}
#factionstaxx-root .fs-member-lookup{padding:8px!important;margin:5px 0}
#factionstaxx-root .fs-combat-lookup{padding:6px 8px;border:1px solid #30485f;border-radius:7px;background:#102338}
#factionstaxx-root .fs-workspace-surface :is(.fs-visual-board,.fs-resource-evidence){min-width:0}
#factionstaxx-root .fs-workspace-surface .fs-resource-evidence .fs-visual-board,#factionstaxx-root .fs-attention-board>.fs-visual-board,#factionstaxx-root .fs-development-goal .fs-visual-board{background:transparent!important;border:0!important;border-top:1px solid #30485f!important;border-radius:0!important;padding:8px 0 2px!important;margin:7px 0 3px!important}
#factionstaxx-root :is(.fs-prize-pool,.fs-oc-distribution,.fs-profile-contribution-chart) .fs-visual-board{background:transparent!important;border:0!important;border-radius:0!important;padding:5px 0!important}
#factionstaxx-root .fs-workspace-surface .fs-visual-board>h3,#factionstaxx-root .fs-feature-body .fs-visual-board>h3{font-size:15px!important;line-height:1.25;margin:0 0 4px!important;padding-left:0!important;border-left:0!important;color:#e2f3ff!important}
#factionstaxx-root .fs-prize-heading>h3,#factionstaxx-root .fs-goal-head>h3,#factionstaxx-root .fs-competition-title{border-left:0!important;padding-left:0!important;margin:0!important}
#factionstaxx-root .fs-feature-body :is(p.sx-caption,small.sx-caption),#factionstaxx-profile-intel :is(p.sx-caption,small.sx-caption){line-height:1.45;color:#b8cada}
#factionstaxx-root .fs-feature-body :is(p.sx-caption,small.sx-caption):is(.sx-good,.sx-warn,.sx-danger){color:inherit}
#factionstaxx-root .fs-feature-body p.sx-caption:empty,#factionstaxx-root .fs-workspace-surface p[role=status]:empty{display:none}
#factionstaxx-root .fs-table-scroll:focus-visible{outline:2px solid #38bdf8;outline-offset:2px}
#factionstaxx-root .fs-feature-body .fs-table-swipe{margin:3px 0;font-size:11px}
#factionstaxx-root .fs-workspace-surface .fs-compact-details>summary{min-height:36px;align-content:center}
@media(pointer:coarse){#factionstaxx-root .fs-workspace-subnav>button,#factionstaxx-root .fs-workspace-period>button,#factionstaxx-root .fs-grouped-nav .fs-circle-group-bar>button,#factionstaxx-root .fs-toolbar-actions>button,#factionstaxx-root .fs-inline-lookup>button{min-height:44px!important}}
@media(max-width:380px){#factionstaxx-root .fs-workspace-period[data-period-count="7"]>button{flex:1 1 21%}#factionstaxx-root .fs-inline-lookup>.sx-field{flex-basis:120px}}
@media(prefers-reduced-motion:reduce){#factionstaxx-root .fs-loading-line:before{animation:none!important}#factionstaxx-root .fs-loading .fs-skeleton-grid span{animation:none!important}}
`;
