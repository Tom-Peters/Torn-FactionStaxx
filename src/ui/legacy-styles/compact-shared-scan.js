compactSkin.textContent+=`
/* Shared scan hierarchy. Do not overwrite the specialised stacking/enemy colours. */
#factionstaxx-root .fs-player-card:has(>.fs-player-summary),#factionstaxx-root .fs-scan-growth,#factionstaxx-root .fs-scan-flat{border:1px solid #45404f!important;border-left:4px solid var(--fs-scan-colour,#60a5fa)!important;border-radius:6px!important;background:#19191f!important;padding:6px 8px!important;margin:4px 0!important;min-width:0}
#factionstaxx-root .fs-player-card:has(>.fs-player-summary[data-tone=good]){--fs-scan-colour:#4ade80}
#factionstaxx-root .fs-player-card:has(>.fs-player-summary[data-tone=warn]){--fs-scan-colour:#fbbf24}
#factionstaxx-root .fs-player-card:has(>.fs-player-summary[data-tone=danger]){--fs-scan-colour:#f87171}
#factionstaxx-root .fs-player-card:has(>.fs-player-summary[data-tone=unknown]){--fs-scan-colour:#94a3b8}
#factionstaxx-root :is(.fs-player-card:has(>.fs-player-summary),.fs-scan-growth,.fs-scan-flat):nth-child(even){background:#24232b!important}
#factionstaxx-root .fs-player-card>.fs-player-summary{min-height:44px!important;gap:5px!important;grid-template-columns:minmax(0,1fr) minmax(0,auto) 10px!important}
#factionstaxx-root .fs-player-card>.fs-player-summary .fs-war-roster-identity>strong,#factionstaxx-root .fs-scan-growth :is(.fs-roster-card-top,.fs-growth-player-summary>.sx-row)>strong,#factionstaxx-root .fs-scan-title>a,#factionstaxx-root .fs-oc-member a{font-size:15px!important;font-weight:800!important;color:#f2f8ff!important;line-height:1.25}
#factionstaxx-root .fs-player-card>.fs-player-summary .fs-war-roster-stat>strong{font-size:15px!important;color:#7dd3fc;font-weight:800!important}
#factionstaxx-root .fs-player-card>.fs-player-summary .fs-player-status{font-size:12px!important;font-weight:750!important;color:var(--fs-scan-colour,#bcd0e3)}
#factionstaxx-root .fs-player-card>.fs-player-summary small{line-height:1.3!important}
#factionstaxx-root .fs-scan-title{display:flex;justify-content:space-between;align-items:center;gap:8px;min-width:0}
#factionstaxx-root .fs-scan-title>a{min-width:0;overflow-wrap:anywhere}
#factionstaxx-root .fs-scan-title>strong{font-size:15px;font-weight:800;overflow-wrap:anywhere;text-align:right}
#factionstaxx-root .fs-matchup-target .fs-scan-title>strong{color:#7dd3fc}
#factionstaxx-root .fs-scan-context{font-size:12px;margin:3px 0 5px}
#factionstaxx-root .fs-scan-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(65px,1fr));gap:4px;margin:4px 0}
#factionstaxx-root .fs-scan-metrics>div{display:grid;gap:1px;border:1px solid #45404f;background:#111116;padding:4px 6px;border-radius:4px;min-width:0}
#factionstaxx-root .fs-scan-metrics strong{font-size:15px;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
#factionstaxx-root .fs-matchup-preview{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,125px),1fr));gap:3px;margin:6px 0}
#factionstaxx-root .fs-matchup-preview>strong{grid-column:1/-1;color:#dbeeff;font-size:12px}
#factionstaxx-root .fs-matchup-candidate{display:grid;gap:1px;border-left:2px solid var(--fs-scan-colour);background:#111116;padding:3px 6px;border-radius:3px;min-width:0}
#factionstaxx-root .fs-matchup-candidate>a{font-size:12px!important;font-weight:700;overflow-wrap:anywhere;padding:0!important}
#factionstaxx-root .fs-matchup-candidate>small{font-size:11px;overflow-wrap:anywhere}
#factionstaxx-root .fs-scan-growth :is(.fs-circle-member-metrics,.fs-roster-card-metrics) strong{font-size:15px!important;font-weight:800!important}
#factionstaxx-root .fs-scan-growth .fs-growth-player-summary>.sx-row>span{font-size:12px!important;color:var(--fs-scan-colour)!important;font-weight:750}
#factionstaxx-root .fs-visual-rank{border-left:3px solid #45404f!important;padding:6px 8px!important}
#factionstaxx-root .fs-visual-rank[data-mine=true]{border-left-color:#38bdf8!important;background:#322744!important}
#factionstaxx-root .fs-visual-rank .fs-rank-name{font-weight:750;color:#e8f5ff}
#factionstaxx-root .fs-visual-rank strong{font-size:15px!important}
#factionstaxx-root .fs-rank-row{border-bottom:1px solid #45404f;min-height:36px}
#factionstaxx-root .fs-rank-row:nth-child(even){background:#24232b}
#factionstaxx-root .fs-rank-row.fs-rank-own{background:#322744!important;border-left:3px solid #38bdf8}
#factionstaxx-root .fs-oc-card{border-left:3px solid #94a3b8!important}
#factionstaxx-root .fs-oc-card[data-state=ready]{border-left-color:#4ade80!important}
#factionstaxx-root .fs-oc-card[data-state=open],#factionstaxx-root .fs-oc-card[data-state=missing]{border-left-color:#fbbf24!important}
#factionstaxx-root .fs-oc-title>strong{font-size:15px!important;color:#f2f8ff}
#factionstaxx-root .fs-oc-card-metrics strong{font-size:15px!important}
#factionstaxx-root .fs-roster-table tbody tr:nth-child(even){background:#24232b}
#factionstaxx-root .fs-roster-table td{font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-roster-table th{color:#c9e3f7!important;font-weight:750!important}
#factionstaxx-root .fs-war-workspace-nav{gap:4px!important}
@media(max-width:719px){
 #factionstaxx-root .fs-war-main-tabs,#factionstaxx-root .fs-war-sub-tabs{display:flex!important;flex-wrap:wrap!important;gap:3px!important}
 #factionstaxx-root .fs-war-main-tabs>button,#factionstaxx-root .fs-war-sub-tabs>button{flex:1 1 28%;width:auto!important;min-height:34px!important;padding:4px 5px!important;font-size:12px!important}
 #factionstaxx-root .fs-workspace-subnav{gap:3px!important;padding:2px!important}
 #factionstaxx-root .fs-workspace-subnav button{font-size:12px!important;min-height:34px!important}
}
`;
