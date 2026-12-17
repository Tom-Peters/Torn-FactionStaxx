compactSkin.textContent+=`
#factionstaxx-root .fs-hour-pairs{display:grid;grid-template-columns:repeat(24,minmax(0,1fr));gap:2px;align-items:start;margin-top:5px}
#factionstaxx-root .fs-hour-column{display:grid;gap:3px;min-width:0}
#factionstaxx-root .fs-hour-column>small{font-variant-numeric:tabular-nums;white-space:nowrap;font-size:10px!important}
#factionstaxx-root .fs-hour-pair{display:flex!important;align-items:flex-end!important;justify-content:center!important;gap:1px!important;min-width:0!important;width:100%!important;height:104px!important;min-height:104px!important;padding:0!important;background:repeating-linear-gradient(to top,#24232b 0 1px,transparent 1px 25%)!important;border:0!important;border-radius:0!important}
#factionstaxx-root .fs-hour-pair>span{flex:1;min-width:0;max-width:10px;border-radius:2px 2px 0 0}
#factionstaxx-root .fs-hour-pair[aria-pressed=true]{outline:2px solid #e8f6ff;outline-offset:1px}
#factionstaxx-root .fs-hour-readout{margin-top:6px}
#factionstaxx-root .fs-hour-readout .fs-visual-board{margin:3px 0;padding:4px}
#factionstaxx-root .fs-activity-axis>small{font-weight:750;color:#c5dcee!important}
#factionstaxx-root .fs-activity-grid>button{font-size:12px!important;font-weight:750!important;font-variant-numeric:tabular-nums;min-height:35px!important}
#factionstaxx-root .fs-activity-grid[data-side=friendly]>small:first-child{color:#7dd3fc!important;font-weight:750}
#factionstaxx-root .fs-activity-grid[data-side=enemy]>small:first-child{color:#fca5a5!important;font-weight:750}
#factionstaxx-root .fs-activity-grid>button[data-known=false]{background:repeating-linear-gradient(135deg,#24232b 0 3px,#24232b 3px 6px)!important;color:#a6b9ca!important}
#factionstaxx-root .fs-activity-grid>button[data-partial=true]{border-style:dashed!important}
#factionstaxx-root .fs-activity-coverage-row{margin:6px 0}
#factionstaxx-root .fs-visual-board>h3{font-size:16px!important;line-height:1.25;color:#e2f3ff!important}
#factionstaxx-root .fs-chart-axis{font-size:11px!important;font-variant-numeric:tabular-nums;color:#c2d6e8}
#factionstaxx-root .fs-visual-line>strong{font-size:14px;font-weight:800;font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-visual-line>span:first-child{font-weight:650}
#factionstaxx-root .fs-metric-card>strong{font-variant-numeric:tabular-nums;letter-spacing:-.25px}
#factionstaxx-root .fs-feature-body>.sx-card,#factionstaxx-root .fs-workspace-surface>.sx-card{border-color:#45404f}
@media(max-width:719px){
 #factionstaxx-root .fs-war-view>.fs-war-lazy-view,#factionstaxx-root .fs-war-view>.fs-war-lazy-view[open]{padding:0!important;border:0!important;background:transparent!important}
 #factionstaxx-root .fs-war-activity{padding:6px!important}
 #factionstaxx-root .fs-activity-block{padding:4px!important}
 #factionstaxx-root .fs-activity-grid{gap:2px!important}
 #factionstaxx-root .fs-visual-board{padding:6px!important}
}
`;
