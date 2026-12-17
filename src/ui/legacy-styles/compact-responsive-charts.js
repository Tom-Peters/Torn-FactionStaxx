compactSkin.textContent+=`
/* Responsive pairs respond to the actual panel width, not the viewport. */
:is(#factionstaxx-root,#factionstaxx-profile-intel) .fs-responsive-chart-pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:7px;align-items:start;min-width:0;margin:5px 0}
:is(#factionstaxx-root,#factionstaxx-profile-intel) .fs-responsive-chart-pair>*{min-width:0;margin:0!important}
#factionstaxx-root .fs-responsive-chart-pair>div>.fs-visual-board:first-child{margin-top:0!important}
#factionstaxx-root .fs-responsive-chart-pair>.fs-coverage-card{padding:8px!important}
#factionstaxx-root .fs-circle-home-overview>.fs-overview-grid{align-self:start}
#factionstaxx-root .fs-circle-home-overview .fs-overview-tile{min-width:0}
#factionstaxx-root .fs-development-overview>.fs-visual-ring-grid{grid-template-columns:repeat(auto-fit,minmax(min(100%,95px),1fr));gap:5px}
#factionstaxx-root .fs-development-overview>.fs-operation-metrics{align-self:center}
#factionstaxx-root .fs-oc-distribution .fs-responsive-chart-pair{margin:0}
#factionstaxx-root .fs-oc-distribution .fs-oc-distribution-block{padding:6px;background:#19191f;border-radius:6px}
#factionstaxx-root .fs-resource-evidence .fs-responsive-chart-pair .fs-visual-board{border-top:0!important;margin:0!important;padding:4px 0!important}
#factionstaxx-root .fs-resource-evidence>.fs-resource-coverage{border-top:1px solid #45404f;padding-top:7px}
:is(#factionstaxx-root,#factionstaxx-profile-intel) .fs-chart-latest{display:grid;gap:2px}
:is(#factionstaxx-root,#factionstaxx-profile-intel) .fs-chart-latest>strong{font-size:20px;font-variant-numeric:tabular-nums;color:#d9f3ff}
:is(#factionstaxx-root,#factionstaxx-profile-intel) .fs-chart-range{font-variant-numeric:tabular-nums;gap:6px;flex-wrap:wrap}
#factionstaxx-root .fs-chart-key{gap:4px 9px!important;flex-wrap:wrap}
#factionstaxx-root .fs-chart-key>span{font-size:11px;line-height:1.3}
#factionstaxx-root .fs-personal-activity-overview .fs-member-grid{grid-template-columns:repeat(auto-fit,minmax(min(100%,105px),1fr));gap:4px}
#factionstaxx-root .fs-personal-activity-overview .fs-member-tile{padding:6px!important}
#factionstaxx-root .fs-personal-activity-overview .fs-member-value{font-size:clamp(16px,4vw,22px);line-height:1.15}
#factionstaxx-root.fs-circle-expanded .fs-workspace-content{max-width:1600px;margin-inline:auto}
#factionstaxx-root.fs-circle-expanded .fs-feature-nav{max-width:1600px;margin-inline:auto!important}
`;
