compactSkin.textContent+=`
#factionstaxx-root .fs-daily-line svg{width:100%;height:auto;max-height:180px;display:block;overflow:visible}
#factionstaxx-root .fs-chart-topline{display:flex;justify-content:space-between;align-items:center;gap:6px;min-width:0}
#factionstaxx-root .fs-chart-topline>strong{font-size:20px;font-variant-numeric:tabular-nums;color:#d9f3ff}
#factionstaxx-root .fs-signed-track{grid-column:1/-1;position:relative;height:9px;border-radius:5px;background:#23384a;overflow:hidden}
#factionstaxx-root .fs-signed-track:after{content:'';position:absolute;top:0;bottom:0;left:50%;width:1px;background:#b6cadb}
#factionstaxx-root .fs-signed-track span{position:absolute;height:100%;border-radius:2px}
#factionstaxx-root .fs-signed-track[data-known=false]{background:repeating-linear-gradient(135deg,#344155 0 4px,#202b3c 4px 8px)}
#factionstaxx-root .fs-command-momentum .fs-signed-board{margin:5px 0;padding:6px}
`;
compactSkin.textContent+=`
#factionstaxx-root .fs-live-resource-track{margin-top:6px;height:6px}
#factionstaxx-root .fs-oc-charts{display:grid;gap:4px;margin:6px 0}
#factionstaxx-root .fs-competition-duration{margin:8px 0}
#factionstaxx-root .fs-competition-prize-visible{margin-top:6px}
#factionstaxx-root .fs-resource-evidence{margin:6px 0}
`;
