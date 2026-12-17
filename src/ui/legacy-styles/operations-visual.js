// Compact comparison and profile surfaces.
circleSkin.textContent+=`
#factionstaxx-root .fs-filter-panel{margin:7px 0;padding:8px!important}
#factionstaxx-root .fs-filter-panel>.sx-field{margin:0 0 6px}
#factionstaxx-root .fs-filter-panel input[type=search]{width:100%;min-height:42px;background:#24232b;border-color:#45404f}
#factionstaxx-root .fs-filter-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
#factionstaxx-root .fs-filter-fields .sx-field{margin:2px 0;min-width:0;font-size:11px}
#factionstaxx-root .fs-filter-fields select{min-height:40px;width:100%}
#factionstaxx-root .fs-filter-tools{display:flex;align-items:center;flex-wrap:wrap;gap:5px;margin-top:6px}
#factionstaxx-root .fs-filter-tools button{flex:1 1 100px;min-height:40px!important;font-size:12px}
#factionstaxx-root .fs-roster-quick{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(85px,1fr));gap:4px!important;padding:0!important;background:transparent!important;border:0!important;margin:6px 0}
#factionstaxx-root .fs-roster-quick[hidden]{display:none!important}
#factionstaxx-root .fs-roster-quick button{min-height:40px!important;padding:4px;font-size:11px}
#factionstaxx-root .fs-table-scroll{border:1px solid #45404f;border-radius:9px;background:#19191f}
#factionstaxx-root .fs-table-scroll .fs-roster-table{border-collapse:separate!important;border-spacing:0}
#factionstaxx-root .fs-table-scroll .fs-roster-table th{background:#111116!important;vertical-align:middle}
#factionstaxx-root .fs-table-scroll .fs-roster-table th button{background:transparent;border:1px solid transparent;min-height:36px!important;white-space:nowrap;color:#b1c4d8;font-size:11px;padding:4px 6px}
#factionstaxx-root .fs-table-scroll .fs-roster-table th[aria-sort=ascending] button,#factionstaxx-root .fs-table-scroll .fs-roster-table th[aria-sort=descending] button{color:#7dd3fc;border-color:#8f79c5;background:#322744}
#factionstaxx-root .fs-table-scroll .fs-roster-table tbody tr:nth-child(even) td:not(:first-child){background:#24232b!important}
#factionstaxx-root .fs-table-scroll .fs-roster-table tbody td:first-child{background:#19191f!important;box-shadow:1px 0 #396e93;min-width:94px}
#factionstaxx-root .fs-table-scroll .fs-roster-table td[data-tone=unknown],#factionstaxx-root .fs-table-scroll .fs-roster-table td[data-unknown=true]{color:#a6b9cb!important}
#factionstaxx-root .fs-table-scroll .fs-roster-table td[data-tone=good]{color:#6ee7a0!important}
#factionstaxx-root .fs-table-scroll .fs-roster-table td[data-tone=warn]{color:#fbbf24!important}
#factionstaxx-root .fs-table-scroll .fs-roster-table td:first-child a{display:block;padding:3px 0;color:#c7eaff;font-weight:750}
#factionstaxx-root .fs-table-scroll .fs-roster-table td:first-child button{min-height:30px!important;padding:2px 8px;color:#7dd3fc;font-size:11px;background:#24232b;border-color:#45404f}
#factionstaxx-root .fs-roster-card-summary{display:block;list-style:none}
#factionstaxx-root .fs-roster-card-summary::-webkit-details-marker{display:none}
#factionstaxx-root .fs-roster-card-top{display:flex;justify-content:space-between;align-items:center;gap:6px}
#factionstaxx-root .fs-roster-card-top strong{font-size:15px;overflow-wrap:anywhere}
#factionstaxx-root .fs-roster-card-metrics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin:6px 0}
#factionstaxx-root .fs-roster-card-metrics>div{background:#19191f;border-radius:6px;padding:6px;min-width:0}
#factionstaxx-root .fs-roster-card-metrics strong{display:block;font-size:16px;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.staxx-v2 .fs-profile-compare .fs-stat-bar{height:4px;background:#24232b;border-radius:3px;overflow:hidden;margin-top:5px}
.staxx-v2 .fs-profile-compare .fs-stat-bar span{height:100%;display:block;border-radius:3px;background:#38bdf8}
.staxx-v2 .fs-profile-compact .fs-profile-objective{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:5px 8px;align-items:center;background:#19191f;border:1px solid #45404f;border-radius:8px;margin:5px 0;padding:8px}
.staxx-v2 .fs-profile-compact .fs-profile-objective[data-met=true]{border-color:#32745a}
.staxx-v2 .fs-profile-compact .fs-profile-objective .fs-objective-track{grid-column:1/-1;height:5px;background:#24232b;border-radius:4px;overflow:hidden;margin:0}
.staxx-v2 .fs-profile-compact .fs-profile-objective .fs-objective-track span{height:100%;display:block;background:#38bdf8}
.staxx-v2 .fs-profile-compact .fs-profile-objective[data-met=true] .fs-objective-track span{background:#4ade80}
@media(max-width:719px){#factionstaxx-root .fs-filter-tools button{min-height:44px!important}#factionstaxx-root .fs-filter-panel .fs-roster-quick button{min-height:44px!important}}
`;
// Operations visual layer: compact status controls, evidence-aware charts and resource rows.
circleSkin.textContent+=`
#factionstaxx-root .fs-operation-tabs{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(95px,1fr));gap:5px!important;background:transparent!important;border:0!important;padding:0!important;margin:8px 0!important}
#factionstaxx-root .fs-operation-tabs button{min-height:42px!important;padding:5px;font-size:12px}
#factionstaxx-root .fs-operation-metrics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:7px 0}
#factionstaxx-root .fs-operation-metric{display:block;width:100%;text-align:left;border:1px solid #45404f!important;border-left:3px solid var(--fs-metric-color,#45404f)!important;background:#19191f!important;border-radius:9px;padding:8px!important;min-width:0}
#factionstaxx-root .fs-operation-metric strong{display:block;font-size:21px;line-height:1.2;margin:4px 0;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
#factionstaxx-root .fs-operation-metric[aria-pressed=true]{background:#322744!important;border-color:#38bdf8!important}
#factionstaxx-root .fs-operation-filters{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:5px 0}
#factionstaxx-root .fs-operation-filters label{min-width:0;margin:0}
#factionstaxx-root .fs-operation-filters select{width:100%;min-height:42px}
#factionstaxx-root .fs-operation-search{width:100%;background:#19191f;border-color:#45404f;min-height:42px;margin:4px 0}
#factionstaxx-root .fs-operation-status{font-size:11px;color:#b1c4d8;margin:5px 0}
#factionstaxx-root .fs-oc-card{border-left:3px solid #45404f!important}
#factionstaxx-root .fs-oc-card[data-state=ready]{border-left-color:#4ade80!important}
#factionstaxx-root .fs-oc-card[data-state=open],#factionstaxx-root .fs-oc-card[data-state=missing]{border-left-color:#fbbf24!important}
#factionstaxx-root .fs-oc-card[data-state=waiting]{border-left-color:#38bdf8!important}
#factionstaxx-root .fs-oc-card[data-state=expired],#factionstaxx-root .fs-oc-card[data-state=stale]{border-left-color:#94a3b8!important}
#factionstaxx-root .fs-oc-card .fs-oc-title{display:flex;justify-content:space-between;align-items:flex-start;gap:7px}
#factionstaxx-root .fs-oc-card .fs-oc-title strong{font-size:14px}
#factionstaxx-root .fs-oc-card .fs-oc-state{font-size:11px;font-weight:750;text-align:right;max-width:45%}
#factionstaxx-root .fs-oc-card .fs-oc-slotbar{display:flex;height:6px;border-radius:4px;overflow:hidden;background:#24232b;margin:7px 0}
#factionstaxx-root .fs-oc-card .fs-oc-slotbar span{display:block;height:100%}
#factionstaxx-root .fs-resource-item{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;padding:9px!important;margin:5px 0;border:1px solid #45404f;border-radius:8px;background:#19191f}
#factionstaxx-root .fs-resource-item>div:last-child{text-align:right;max-width:150px}
#factionstaxx-root .fs-resource-item .fs-resource-sources{display:flex;flex-wrap:wrap;gap:4px;margin-top:5px}
#factionstaxx-root .fs-resource-sources span{font-size:11px;background:#19191f;border-radius:5px;padding:3px 5px}
#factionstaxx-root .fs-resource-sources [data-source=faction]{color:#7dd3fc}
#factionstaxx-root .fs-resource-sources [data-source=personal]{color:#c4b5fd}
#factionstaxx-root .fs-resource-sources [data-source=unknown]{color:#b1c4d8}
#factionstaxx-root .fs-chart-key{display:flex;flex-wrap:wrap;gap:5px 12px;align-items:center;margin:6px 0;font-size:11px;color:#b1c4d8}
#factionstaxx-root .fs-chart-key span:before{content:"";display:inline-block;width:8px;height:8px;border-radius:2px;background:var(--fs-key-color);margin-right:5px}
#factionstaxx-root .fs-chart-axis{display:flex;justify-content:space-between;font-size:10px;color:#b1c4d8;margin:4px 0}
#factionstaxx-root .fs-strategy-chart,#factionstaxx-root .fs-circle-gain-chart{height:92px;border:1px solid #45404f;background:#19191f!important}
#factionstaxx-root .fs-strategy-hours{grid-template-columns:repeat(6,minmax(0,1fr));gap:4px}
#factionstaxx-root .fs-strategy-hours>div{min-height:36px;display:flex;align-items:center;justify-content:center;font-variant-numeric:tabular-nums}
@media(min-width:720px){#factionstaxx-root .fs-operation-metrics{grid-template-columns:repeat(3,minmax(0,1fr))}#factionstaxx-root .fs-strategy-hours{grid-template-columns:repeat(12,minmax(0,1fr))}}
@media(max-width:719px){#factionstaxx-root .fs-operation-tabs button,#factionstaxx-root .fs-operation-metric{min-height:44px!important}}
`;
