compactSkin.textContent+=`
/* Decision-first Inner Circle command (0.5.168). */
#factionstaxx-root .fs-command-decision{display:grid;gap:6px;padding:10px!important;margin:0!important}
#factionstaxx-root .fs-command-decision .fs-command-focus-scores{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin:4px 0}
#factionstaxx-root .fs-command-focus-scores>div{display:grid;gap:3px;padding:7px 6px;border:1px solid #45404f;background:#19191f;border-radius:7px;min-width:0}
#factionstaxx-root .fs-command-focus-scores strong{font-size:clamp(15px,4vw,21px);font-weight:850;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
#factionstaxx-root .fs-command-focus-scores [data-tone=good] strong{color:#4ade80}
#factionstaxx-root .fs-command-focus-scores [data-tone=danger] strong{color:#f87171}
#factionstaxx-root .fs-command-focus-actions{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:5px!important}
#factionstaxx-root .fs-command-focus-actions>.fs-command-action-tile{min-height:66px!important;padding:7px 5px!important}
#factionstaxx-root .fs-command-focus-actions .sx-number{font-size:19px!important}
#factionstaxx-root .fs-command-focus-label{font-size:13px!important;margin:4px 0 0!important}
#factionstaxx-root .fs-command-focus-reason{margin:4px 0!important;color:#dfedfa;font-size:13px;line-height:1.35}
#factionstaxx-root .fs-command-risk-count{margin:3px 0!important;color:#fbbf24;font-weight:750;font-size:12px}
#factionstaxx-root .fs-command-member-panel{padding:8px!important;margin:5px 0!important}
#factionstaxx-root .fs-command-member-panel>summary{font-size:14px!important;min-height:42px!important;font-weight:800!important}
#factionstaxx-root .fs-command-member-panel:not([open])>.fs-command-controls{display:none!important}
#factionstaxx-root .fs-command-member-panel[open]>.fs-command-controls{padding-top:8px}
#factionstaxx-root .fs-command-decision>.fs-war-command-shortcuts{display:none}
/* Action-first command centre: visible evidence stays visible, with explicit review shortcuts. */
#factionstaxx-root .fs-command-action-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,105px),1fr));gap:5px}
#factionstaxx-root .fs-command-action-grid>.sx-card{padding:7px!important;margin:0!important;min-width:0;text-align:left}
#factionstaxx-root .fs-command-action-tile{display:grid;gap:3px;min-height:70px;border-color:#45404f!important;background:#19191f!important}
#factionstaxx-root .fs-command-action-tile[aria-pressed=true]{border-color:#38bdf8!important;box-shadow:inset 0 -2px #38bdf8}
#factionstaxx-root .fs-command-action-tile:disabled{opacity:.65}
#factionstaxx-root .fs-command-action-tile>small:last-child{font-size:10px;color:#b8cada}
#factionstaxx-root .fs-live-strategy>.fs-command-distribution{margin:7px 0;padding:7px!important;border-color:#45404f!important}
#factionstaxx-root .fs-command-critical-risks{border-left:3px solid #fbbf24!important;background:#28271f!important;margin:6px 0!important}
#factionstaxx-root .fs-command-priority-metrics{gap:5px!important}
#factionstaxx-root .fs-command-priority-metrics>.sx-card{padding:7px!important;margin:0!important}
#factionstaxx-root .fs-live-command .fs-scan-list .fs-command-member{border-left-color:#45404f!important}
#factionstaxx-root .fs-live-command .fs-command-member:has(.fs-player-summary[data-tone=danger]){border-left-color:#f87171!important}
#factionstaxx-root .fs-opening-content>.fs-war-action-list{padding:7px!important;border:1px solid #45404f;border-left:3px solid #38bdf8;border-radius:8px;background:#19191f;margin:6px 0}
#factionstaxx-root .fs-opening-content>.fs-war-action-list>h3{margin:2px 0 5px!important}
#factionstaxx-root .fs-opening-content .fs-opening-plan,#factionstaxx-root .fs-opening-content .fs-opening-risks{margin:5px 0!important;padding:7px!important}
@media(pointer:coarse){#factionstaxx-root .fs-command-action-tile{min-height:76px}}
`;
