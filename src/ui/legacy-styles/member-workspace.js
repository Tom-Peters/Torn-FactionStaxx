memberPolish.textContent+=`
#factionstaxx-root .fs-circle-group-bar{gap:3px;padding:3px;border-radius:8px;background:#09192b}
#factionstaxx-root .fs-circle-group-bar button{border:1px solid transparent!important;background:transparent!important;box-shadow:none!important;color:#a9bfd2!important}
#factionstaxx-root .fs-circle-group-bar button[aria-expanded=true]{background:#173950!important;color:#e8f6ff!important;border-color:#396e93!important;box-shadow:inset 0 -2px #38bdf8!important}
#factionstaxx-root .fs-circle-nav-group{padding-top:3px}
#factionstaxx-root .fs-circle-nav-buttons button[data-feature]{justify-content:flex-start;text-align:left;padding:6px!important}
#factionstaxx-root .fs-circle-nav-buttons button[aria-current=page]{background:#124561!important;border-color:#38bdf8!important}
#factionstaxx-root .fs-chart-scale{display:flex;justify-content:space-between;gap:6px;align-items:baseline;font-size:11px;color:#a6b9cb;margin:6px 0 3px}
#factionstaxx-root .fs-chart-scale strong{color:#e8f6ff;font-variant-numeric:tabular-nums}
#factionstaxx-root :is(.fs-circle-gain-chart,.fs-strategy-chart){height:110px;background:repeating-linear-gradient(to top,#10263e 0,#10263e calc(25% - 1px),#29435a calc(25% - 1px),#29435a 25%)!important}
#factionstaxx-root :is(.fs-circle-gain-chart,.fs-strategy-chart) span[data-evidence=missing]{background:repeating-linear-gradient(135deg,#526176 0 2px,#26374e 2px 4px)!important}
#factionstaxx-root :is(.fs-circle-gain-chart,.fs-strategy-chart) span[data-evidence=zero]{opacity:.85}
#factionstaxx-root .fs-chart-counts{white-space:nowrap;font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-strategy-hours{grid-template-columns:repeat(6,minmax(0,1fr));gap:4px}
#factionstaxx-root .fs-strategy-hours>div{flex-direction:column;gap:2px;padding:6px 2px;min-width:0;min-height:52px;border:1px solid #36536c}
#factionstaxx-root .fs-heat-hour{font-size:10px;color:#d5e5f2}
#factionstaxx-root .fs-heat-count{font-size:13px;line-height:1.2;color:#fff;overflow-wrap:anywhere}
#factionstaxx-root .fs-strategy-hours>[data-evidence=missing]{border-style:dashed}
#factionstaxx-root .fs-strategy-hours>[data-evidence=missing] .fs-heat-count{color:#a6b9cb}
#factionstaxx-root .fs-week-cell{border:1px solid #30485f}
#factionstaxx-root .fs-week-cell[data-evidence=met]{background:#102e2d;border-color:#32745a}
#factionstaxx-root .fs-week-cell[data-evidence=review]{background:#342b1c;border-color:#785c2c}
#factionstaxx-root .fs-week-cell:is([data-evidence=insufficient],[data-evidence=unknown_phase]){border-style:dashed}
@media(max-width:360px){#factionstaxx-root .fs-circle-nav-buttons{grid-template-columns:repeat(2,minmax(0,1fr))}#factionstaxx-root .fs-strategy-hours{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(min-width:720px){#factionstaxx-root .fs-strategy-hours{grid-template-columns:repeat(12,minmax(0,1fr))}}
`;
memberPolish.textContent+=`
#factionstaxx-root .fs-oc-overview .fs-operation-metric[data-unknown=true] strong{color:#a6b9cb!important}
#factionstaxx-root .fs-oc-snapshot{margin:5px 0 8px;padding:6px 8px;background:#10263e;border:1px solid #30485f;border-radius:7px}
#factionstaxx-root .fs-oc-snapshot[data-state=fresh]{border-left:3px solid #4ade80}
#factionstaxx-root .fs-oc-snapshot[data-state=unknown]{border-left:3px solid #fbbf24}
#factionstaxx-root .fs-oc-card .fs-oc-title{align-items:flex-start;gap:8px}
#factionstaxx-root .fs-oc-card .fs-oc-state{border:1px solid #36536c;border-radius:6px;padding:3px 6px;background:#10263e;line-height:1.3}
#factionstaxx-root .fs-oc-card-metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin:7px 0}
#factionstaxx-root .fs-oc-card-metrics>div{background:#10263e;border:1px solid #30485f;border-radius:6px;padding:5px;min-width:0}
#factionstaxx-root .fs-oc-card-metrics strong{display:block;font-size:15px;font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-oc-card-metrics strong[data-tone=warn]{color:#fbbf24}
#factionstaxx-root .fs-oc-card .fs-oc-slotbar{height:8px}
#factionstaxx-root .fs-oc-timing{display:flex;justify-content:space-between;align-items:center;gap:6px;margin:5px 0;font-size:11px}
#factionstaxx-root .fs-oc-role{margin:5px 0;padding:7px!important;border:1px solid #30485f;border-radius:7px;background:#10263e}
#factionstaxx-root .fs-oc-role[data-occupancy=open]{border-left:3px solid #fbbf24}
#factionstaxx-root .fs-oc-role[data-occupancy=unknown]{border-style:dashed}
#factionstaxx-root .fs-oc-cpr{text-align:right;flex:none}
#factionstaxx-root .fs-oc-cpr strong{display:block;font-size:17px;color:#7dd3fc}
#factionstaxx-root .fs-oc-cpr strong[data-tone=unknown]{color:#a6b9cb}
#factionstaxx-root .fs-oc-participation{font-size:11px;padding:4px 7px;border:1px solid #36536c;border-radius:6px;background:#10263e}
#factionstaxx-root .fs-oc-participation[data-tone=good]{color:#6ee7a0}
#factionstaxx-root .fs-oc-participation[data-tone=warn]{color:#fbbf24}
#factionstaxx-root .fs-oc-participation[data-tone=unknown]{color:#a6b9cb}
#factionstaxx-root .fs-resource-coverage{margin:5px 0 8px;padding:9px!important}
#factionstaxx-root .fs-resource-coverage>.sx-row{border:0;padding:0 0 5px}
#factionstaxx-root .fs-resource-coverage-track{height:6px;background:#30485f;border-radius:5px;overflow:hidden}
#factionstaxx-root .fs-resource-coverage-track span{display:block;height:100%;background:#38bdf8;border-radius:5px}
#factionstaxx-root .fs-resource-sort{margin:6px 0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}
#factionstaxx-root .fs-resource-sort button{min-width:0;padding:4px!important;font-size:11px}
#factionstaxx-root .fs-resource-item{grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start}
#factionstaxx-root .fs-resource-item .fs-resource-costs{max-width:none;display:grid;gap:4px;text-align:right}
#factionstaxx-root .fs-resource-costs strong{display:block;font-size:14px;line-height:1.25;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
#factionstaxx-root .fs-resource-costs .sx-caption{margin:0}
#factionstaxx-root .fs-resource-sources span{border:1px solid #30485f}
@media(max-width:360px){#factionstaxx-root .fs-oc-card-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}#factionstaxx-root .fs-resource-sort{grid-template-columns:repeat(2,minmax(0,1fr))}}
`;
