compactSkin.textContent+=`
#factionstaxx-root .fs-workspace-toolbar>h3,#factionstaxx-root .fs-workspace-toolbar>strong{font-size:20px!important;font-weight:850!important}
#factionstaxx-root .fs-scan-list{display:grid;gap:3px!important;margin-top:5px}
#factionstaxx-root .fs-scan-list>.fs-scan-player{margin:0!important;padding:5px 8px 5px 9px!important;border:1px solid #45404f!important;border-left:4px solid var(--fs-scan-colour,#94a3b8)!important;background:#19191f!important;border-radius:6px!important;min-width:0}
#factionstaxx-root .fs-scan-list>.fs-scan-player:nth-child(even){background:#24232b!important}
#factionstaxx-root .fs-scan-list>.fs-scan-player[open]{background:#322744!important;border-color:#8f79c5!important;border-left-color:var(--fs-scan-colour,#94a3b8)!important}
#factionstaxx-root .fs-scan-player>.fs-player-summary{grid-template-columns:minmax(0,1fr) minmax(0,auto) 10px!important;gap:5px!important;min-height:44px!important;padding:0!important}
#factionstaxx-root .fs-scan-player .fs-war-roster-identity>strong{font-size:15px!important;line-height:1.2!important;font-weight:800!important;color:#f2f8ff!important}
#factionstaxx-root .fs-scan-player .fs-war-roster-stat>strong{font-size:15px!important;font-weight:800!important;color:#7dd3fc!important;white-space:normal!important;font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-scan-player .fs-war-roster-stat>strong[data-known=false]{font-size:12px!important;color:#b1c0cf!important;font-weight:650!important}
#factionstaxx-root .fs-scan-player .fs-player-status{color:var(--fs-scan-colour)!important;font-size:12px!important;font-weight:750!important}
#factionstaxx-root .fs-scan-player .fs-war-roster-stat>small{font-size:11px!important;color:#c0d3e5;line-height:1.2!important}
#factionstaxx-root .fs-scan-player .fs-war-roster-stat>small[data-tone=good]{color:#4ade80!important;font-weight:750}
#factionstaxx-root .fs-scan-player .fs-war-roster-stat>small[data-tone=warn]{color:#fbbf24!important}
#factionstaxx-root .fs-scan-player .fs-war-roster-stat>small[data-tone=danger]{color:#f87171!important;font-weight:750}
#factionstaxx-root .fs-scan-player .fs-war-roster-stat>small[data-tone=travel]{color:#7dd3fc!important;font-weight:750}
#factionstaxx-root .fs-scan-player .fs-war-roster-stat>small[data-tone=offline],#factionstaxx-root .fs-scan-player .fs-war-roster-stat>small[data-tone=unknown]{color:#b1c0cf!important}
#factionstaxx-root .fs-scan-player .fs-enemy-context{color:#c1d5e7;font-size:11px!important}
#factionstaxx-root .fs-scan-mini-track{display:block;min-width:64px;margin-top:1px}
#factionstaxx-root .fs-scan-mini-track>.fs-visual-track{height:4px!important}
#factionstaxx-root .fs-scan-spent{font-size:11px;font-weight:700}
#factionstaxx-root .fs-scan-coverage{margin:6px 0;padding:5px 0}
#factionstaxx-root .fs-scan-count{display:block;margin:5px 0;color:#bfd3e5!important}
#factionstaxx-root .fs-prep-overview .sx-number{font-size:22px!important}
#factionstaxx-root .fs-prep-attention[data-tone=warn]{border-left:3px solid #fbbf24;background:#302b20!important}
@media(max-width:719px){
 #factionstaxx-root .fs-war-main-tabs>button,#factionstaxx-root .fs-war-sub-tabs>button{font-size:12px!important;font-weight:750!important;min-height:36px!important}
 #factionstaxx-root .fs-war-enemy-roster .fs-visual-ring-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:center}
 #factionstaxx-root .fs-war-enemy-roster .fs-war-measure{display:flex!important;flex-direction:row!important;align-items:center!important;gap:6px!important}
 #factionstaxx-root .fs-war-enemy-roster .fs-war-ring{width:48px!important;height:48px!important;min-width:48px!important}
 #factionstaxx-root .fs-war-enemy-roster .fs-war-ring strong{font-size:11px!important}
}
`;
