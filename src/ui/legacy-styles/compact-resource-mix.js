compactSkin.textContent+=`
#factionstaxx-root .fs-resource-mix{grid-column:1/-1;height:6px;display:flex;overflow:hidden;border-radius:4px;background:#24232b}
#factionstaxx-root .fs-resource-mix>span{height:100%;flex-shrink:0}
#factionstaxx-root .fs-resource-item>div.fs-resource-mix:last-child{max-width:none}
#factionstaxx-root .fs-resource-member-metrics{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;width:100%;grid-column:1/-1}
#factionstaxx-root .fs-resource-member-metrics>span{display:grid;gap:2px;padding:4px;background:#19191f;border-radius:4px}
#factionstaxx-root .fs-resource-member-metrics strong{color:#e2f3ff;font-size:12px;overflow-wrap:anywhere}
#factionstaxx-root .fs-resource-item>div:first-child>strong{font-size:15px;color:#e2f3ff}
#factionstaxx-root .fs-resource-item .fs-resource-costs strong{font-size:15px;font-variant-numeric:tabular-nums}
:is(#factionstaxx-root,#factionstaxx-profile-intel) .fs-profile-contribution-chart{margin:8px 0;padding:8px!important}
:is(#factionstaxx-root,#factionstaxx-profile-intel) .fs-profile-contribution-chart h3{font-size:16px!important;margin:3px 0 7px;color:#e2f3ff}
:is(#factionstaxx-root,#factionstaxx-profile-intel) .fs-profile-chart-controls>select{width:100%;min-height:36px}
:is(#factionstaxx-root,#factionstaxx-profile-intel) .fs-profile-objective-visual,:is(#factionstaxx-root,#factionstaxx-profile-intel) .fs-profile-objective-overview{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 8px;align-items:center;padding:7px;border:1px solid #45404f;border-radius:7px;background:#19191f;margin:4px 0}
:is(#factionstaxx-root,#factionstaxx-profile-intel) .fs-profile-objective-overview>small{grid-column:1/-1}
:is(#factionstaxx-root,#factionstaxx-profile-intel) .fs-profile-objective-visual>strong{font-variant-numeric:tabular-nums}
#factionstaxx-profile-intel .fs-visual-track{grid-column:1/-1;height:7px;background:#24232b;border-radius:8px;overflow:hidden}
#factionstaxx-profile-intel .fs-visual-track>span{display:block;height:100%;border-radius:8px}
#factionstaxx-profile-intel .fs-visual-track[data-known=false]{background:repeating-linear-gradient(135deg,#24232b 0 4px,#19191f 4px 8px)}
#factionstaxx-profile-intel .fs-daily-line svg{width:100%;height:auto;max-height:180px;display:block}
#factionstaxx-profile-intel .fs-chart-topline,#factionstaxx-profile-intel .fs-chart-axis{display:flex;justify-content:space-between;align-items:center;gap:5px}
#factionstaxx-profile-intel .fs-chart-topline>strong{font-size:19px;color:#d9f3ff;font-variant-numeric:tabular-nums}
#factionstaxx-profile-intel .fs-chart-axis{font-size:11px;color:#c2d6e8}
`;
