compactSkin.textContent+=`
/* Clear hierarchy throughout FactionStaxx; leave compact player summaries alone. */
#factionstaxx-root .fs-workspace-toolbar{border-bottom:1px solid #45404f!important;padding:7px 0 9px!important;margin:5px 0 10px!important}
#factionstaxx-root .fs-workspace-toolbar>h3,#factionstaxx-root .fs-workspace-toolbar>strong,#factionstaxx-root .fs-section-heading>strong{font-size:19px!important;font-weight:850!important;color:#f1f8ff!important;letter-spacing:-.35px!important;line-height:1.25}
#factionstaxx-root :is(.fs-feature-body,.fs-workspace-surface,.sx-panel) h3:not(.fs-workspace-toolbar>h3):not(.fs-history-scores h3){font-size:16px!important;font-weight:800!important;color:#e2f3ff!important;line-height:1.3;margin:9px 0 7px!important;padding-left:8px;border-left:3px solid #38bdf8}
#factionstaxx-root :is(.fs-feature-body,.fs-workspace-surface,.sx-panel) h4{font-size:14px!important;font-weight:750!important;color:#d3eaff!important;margin:8px 0 5px!important}
#factionstaxx-root details:not(.fs-player-card)>summary:not(.fs-player-summary):not(.fs-war-pair-summary){font-weight:750!important;color:#d6edff!important;line-height:1.3}
#factionstaxx-root .fs-visual-board{gap:6px}
#factionstaxx-root .fs-visual-line .fs-visual-track{height:8px}
#factionstaxx-root .fs-strength-distribution{margin:7px 0}
#factionstaxx-root .fs-strength-distribution .fs-compare-distribution{padding:5px 0;border-bottom:1px solid #45404f}
#factionstaxx-root .fs-strength-distribution .fs-compare-dist-line{display:grid;grid-template-columns:minmax(0,1fr) 32px;gap:6px;align-items:center}
#factionstaxx-root .fs-strength-distribution .fs-compare-dist-line .fs-visual-track{grid-column:auto;height:8px}
#factionstaxx-root .fs-strength-distribution .fs-compare-dist-line small{text-align:right;font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-decision-list{list-style:none;display:grid;gap:4px;padding:0;margin:6px 0}
#factionstaxx-root .fs-decision-list li{border-left:3px solid #38bdf8;background:#19191f;padding:6px 8px;border-radius:3px;overflow-wrap:anywhere;font-size:12px;line-height:1.4}
#factionstaxx-root .fs-decision-warnings li{border-color:#fbbf24;background:#332b22;color:#ffe4b0}
#factionstaxx-root .fs-war-form{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0}
#factionstaxx-root .fs-war-form span{min-width:25px;padding:4px;text-align:center;font-weight:800;border:1px solid #45404f;border-radius:5px;background:#19191f}
#factionstaxx-root .fs-war-form span[data-result=win]{color:#4ade80;border-color:#245a45}
#factionstaxx-root .fs-war-form span[data-result=loss]{color:#f87171;border-color:#74404a}
#factionstaxx-root .fs-trend-counts{display:grid;grid-template-columns:repeat(auto-fit,minmax(58px,1fr));gap:4px;margin:4px 0}
#factionstaxx-root .fs-trend-counts>div{display:grid;gap:1px;padding:4px;background:#19191f;border-radius:5px;min-width:0}
#factionstaxx-root .fs-trend-counts>div[data-tone=good]>strong{color:#4ade80}
#factionstaxx-root .fs-trend-counts>div[data-tone=warn]>strong{color:#fbbf24}
#factionstaxx-root .fs-health-line{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 8px;margin:6px 0}
#factionstaxx-root .fs-health-line>small{grid-column:1/-1}
#factionstaxx-root .fs-health-line>strong:last-of-type{font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-tactical-pace .fs-visual-line{margin:6px 0}
`;
