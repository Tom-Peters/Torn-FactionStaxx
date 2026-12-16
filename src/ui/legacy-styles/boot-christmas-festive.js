// BEGIN CHRISTMAS FESTIVE SKIN
style.textContent+=`
#factionstaxx-root[data-ct-festive] .sx-panel{box-shadow:inset 0 3px 0 rgba(74,222,128,var(--fs-ct-glow,.2)),inset 0 -3px 0 rgba(248,113,113,var(--fs-ct-glow,.2))}
#factionstaxx-root[data-ct-festive] .sx-launch,#factionstaxx-status-host[data-ct-festive] .sx-bar{background-image:linear-gradient(90deg,rgba(22,101,52,var(--fs-ct-glow,.2)),rgba(127,29,29,var(--fs-ct-glow,.2)))!important;box-shadow:inset 0 2px 0 rgba(250,204,21,var(--fs-ct-glow,.2))}
#factionstaxx-root[data-ct-festive] .fs-seasonal-hero{background-image:linear-gradient(135deg,rgba(22,101,52,var(--fs-ct-glow,.2)),rgba(127,29,29,var(--fs-ct-glow,.2)));box-shadow:inset 0 3px 0 rgba(250,204,21,var(--fs-ct-glow,.2))}
#factionstaxx-root .fs-ct-advent,#factionstaxx-root .fs-ct-route{display:grid;gap:8px;padding:10px;border:1px solid #477e70;border-radius:12px}
#factionstaxx-root .fs-ct-advent-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px}
#factionstaxx-root .fs-ct-advent-grid button{min-width:0;min-height:44px;padding:3px}
#factionstaxx-root .fs-ct-advent-grid button[aria-current=date]{border-color:#facc15!important;font-weight:800}
#factionstaxx-root .fs-ct-advent-grid button[aria-pressed=true]{background:#166534!important;color:#fff!important}
#factionstaxx-root .fs-ct-advent-grid button:disabled{opacity:.5}
#factionstaxx-root .fs-ct-route-line{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;border-top:1px solid #334155;padding:6px 0}
`;
// END CHRISTMAS FESTIVE SKIN
