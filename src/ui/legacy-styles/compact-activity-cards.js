compactSkin.textContent+=`
#factionstaxx-root .fs-war-enemy-roster .fs-enemy-context{font-size:11px;overflow-wrap:anywhere}
#factionstaxx-root .fs-activity-peaks{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:6px;margin:6px 0}
#factionstaxx-root .fs-activity-peak-card{padding:8px;border:1px solid #29435a;border-radius:9px;background:#102238;min-width:0}
#factionstaxx-root .fs-activity-peak-card[data-side=friendly]>strong{color:#38bdf8}
#factionstaxx-root .fs-activity-peak-card[data-side=enemy]>strong{color:#f87171}
#factionstaxx-root .fs-activity-peak-slots{display:flex;flex-wrap:wrap;gap:4px;margin-top:5px}
#factionstaxx-root .fs-activity-peak-slot{display:grid;flex:1 1 60px;min-width:0;gap:1px;text-align:center;background:#0b1c30;border-radius:5px;padding:5px 3px;font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-activity-peak-slot small{color:#a9bfd2;font-size:11px}
#factionstaxx-root .fs-history-scorecard{padding:8px!important;margin:5px 0!important}
#factionstaxx-root .fs-history-heading{display:flex;align-items:center;justify-content:space-between;gap:8px}
#factionstaxx-root .fs-history-identity{display:grid;min-width:0;gap:1px;overflow-wrap:anywhere}
#factionstaxx-root .fs-history-identity>a,#factionstaxx-root .fs-history-member a{padding:0!important;font-weight:700}
#factionstaxx-root .fs-history-result{border:1px solid #526176;background:#16283b;border-radius:5px;padding:3px 6px;font-size:11px;white-space:nowrap;color:#94a3b8}
#factionstaxx-root .fs-history-result[data-result=win]{color:#4ade80;border-color:#245a45}
#factionstaxx-root .fs-history-result[data-result=loss]{color:#f87171;border-color:#74404a}
#factionstaxx-root .fs-history-scores{border:0!important;padding:4px 0!important;margin:4px 0!important;gap:5px!important;background:transparent!important}
#factionstaxx-root .fs-history-scores h3{font-size:11px!important;color:#94a3b8;margin:0!important}
#factionstaxx-root .fs-history-scores .fs-visual-line{font-size:12px;gap:2px 8px}
#factionstaxx-root .fs-history-scores .fs-visual-track{height:5px}
#factionstaxx-root .fs-history-member{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;align-items:center;border-bottom:1px solid #29435a;padding:6px 0}
#factionstaxx-root .fs-history-member>div{display:grid;min-width:0;gap:1px;overflow-wrap:anywhere}
#factionstaxx-root .fs-history-member>div:last-child{text-align:right;font-variant-numeric:tabular-nums}
`;
