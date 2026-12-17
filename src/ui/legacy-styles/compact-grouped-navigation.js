compactSkin.textContent+=`
#factionstaxx-root .fs-feature-nav.fs-grouped-nav{display:flex!important;flex-direction:column!important;gap:5px!important}
#factionstaxx-root .fs-grouped-nav .fs-circle-group-bar{display:flex;gap:4px;padding:3px;overflow-x:auto;scrollbar-width:thin}
#factionstaxx-root .fs-grouped-nav .fs-circle-group-bar button{flex:1 0 auto;min-width:0;white-space:nowrap;padding:5px 10px!important}
#factionstaxx-root .fs-grouped-nav .fs-circle-nav-group[hidden]{display:none!important}
#factionstaxx-root .fs-grouped-nav .fs-circle-nav-buttons{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,100px),1fr));gap:4px}
#factionstaxx-root .fs-grouped-nav button[data-feature],#factionstaxx-root .fs-simple-nav button[data-feature]{display:flex;align-items:center;justify-content:flex-start;text-align:left;gap:6px;min-width:0}
#factionstaxx-root .fs-grouped-nav button[data-feature] .fs-nav-label,#factionstaxx-root .fs-simple-nav button[data-feature] .fs-nav-label{overflow-wrap:anywhere;line-height:1.2}
#factionstaxx-root .fs-simple-nav{grid-template-columns:repeat(auto-fit,minmax(min(100%,96px),1fr))!important}
#factionstaxx-root .fs-player-card{border:1px solid #45404f!important;border-radius:8px!important;padding:7px 9px!important;margin:4px 0!important}
#factionstaxx-root .fs-player-summary{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,auto) 12px;align-items:center;gap:8px;min-height:38px;cursor:pointer;list-style:none;min-width:0}
#factionstaxx-root .fs-player-summary::-webkit-details-marker{display:none}
#factionstaxx-root .fs-player-summary::after{content:'>';position:static;right:auto;top:auto;width:auto;height:auto;border:0;transform:none;font-size:14px;color:#94a3b8;justify-self:end;grid-column:3;grid-row:1}
#factionstaxx-root details[open]>.fs-player-summary::after{transform:rotate(90deg)}
#factionstaxx-root .fs-player-summary .fs-player-secondary{grid-column:1/-1;grid-row:2;text-align:left}
#factionstaxx-root .fs-feature-nav[hidden],#factionstaxx-root .fs-feature-nav.fs-grouped-nav[hidden],#factionstaxx-root .fs-circle-workspace .fs-feature-nav[hidden]{display:none!important}
#factionstaxx-root .fs-player-summary{padding-right:0}
#factionstaxx-root .fs-growth-player-summary{position:relative;padding-right:14px}
#factionstaxx-root .fs-growth-player-summary::after{content:'>';position:absolute;top:3px;right:0;color:#94a3b8}
#factionstaxx-root details[open]>.fs-growth-player-summary::after{transform:rotate(90deg)}
#factionstaxx-root .fs-player-summary .fs-war-roster-identity,#factionstaxx-root .fs-player-summary .fs-war-roster-stat{display:grid;gap:2px;min-width:0}
#factionstaxx-root .fs-player-summary .fs-war-roster-stat{text-align:right;max-width:100%}
#factionstaxx-root .fs-player-summary :is(strong,small){overflow-wrap:anywhere;white-space:normal!important;line-height:1.25}
#factionstaxx-root .fs-player-summary strong{font-size:13px;font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-player-summary[data-tone=good] .fs-player-status{color:#4ade80}
#factionstaxx-root .fs-player-summary[data-tone=warn] .fs-player-status{color:#fbbf24}
#factionstaxx-root .fs-player-summary[data-tone=danger] .fs-player-status{color:#f87171}
#factionstaxx-root .fs-player-summary[data-tone=unknown] .fs-player-status{color:#94a3b8}
#factionstaxx-root .fs-player-card[open]>.fs-player-summary{border-bottom:1px solid #8f79c5;padding-bottom:7px;margin-bottom:6px}
#factionstaxx-root .fs-war-main-tabs,#factionstaxx-root .fs-war-sub-tabs{gap:4px!important}
#factionstaxx-root .fs-war-sub-tabs button[aria-current=page]{box-shadow:inset 0 -2px #b5a0fa}
#factionstaxx-root .fs-compact-workspace .fs-visual-board strong{color:inherit}
#factionstaxx-root .fs-compact-workspace .sx-caption{overflow-wrap:anywhere}
#factionstaxx-root .fs-compact-workspace .fs-visual-ring-grid{grid-template-columns:repeat(auto-fit,minmax(min(100%,110px),1fr))}
#factionstaxx-root .fs-compact-workspace .fs-report-sheet .fs-visual-board{padding:6px;gap:4px}
@media(max-width:719px){
 #factionstaxx-root .fs-grouped-nav button[data-feature],#factionstaxx-root .fs-simple-nav button[data-feature],#factionstaxx-root .fs-player-summary{min-height:44px!important}
 #factionstaxx-root .fs-grouped-nav .fs-circle-nav-buttons{grid-template-columns:repeat(2,minmax(0,1fr))}
 #factionstaxx-root .fs-player-summary{grid-template-columns:minmax(0,1fr) minmax(0,42%) 12px;gap:5px}
 #factionstaxx-root .fs-player-summary strong{font-size:12px}
}
@media(min-width:720px){
 #factionstaxx-root.fs-circle-expanded .fs-grouped-nav .fs-circle-nav-buttons{grid-template-columns:repeat(auto-fit,minmax(125px,1fr))}
 #factionstaxx-root.fs-circle-expanded .fs-compact-workspace .fs-visual-ring-grid{grid-template-columns:repeat(auto-fit,minmax(140px,1fr))}
 #factionstaxx-root.fs-circle-expanded .fs-player-card{padding:9px 12px!important}
}
`;
