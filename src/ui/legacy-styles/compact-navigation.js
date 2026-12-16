compactSkin.textContent+=`
#factionstaxx-root .fs-feature-nav button[aria-current=page]{color:#fff!important;border-color:#38bdf8!important;font-weight:800}
#factionstaxx-root .fs-feature-body{min-width:0;overflow-wrap:anywhere}
#factionstaxx-root .fs-feature-body :is(.sx-number,.fs-objective-value,td){font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-section-heading{gap:8px;align-items:center}
#factionstaxx-root .fs-section-heading>strong{min-width:0;overflow-wrap:anywhere}
#factionstaxx-root .fs-heading-actions{flex-wrap:wrap;justify-content:flex-end}
#factionstaxx-root .fs-connection{white-space:normal;overflow-wrap:anywhere}
#factionstaxx-root .fs-data-source[data-source=cached]{color:#b9c8da}
#factionstaxx-root .fs-data-source[data-source=verified]{color:#9bc9b1}
@media(pointer:coarse){#factionstaxx-root .fs-header-actions button,#factionstaxx-root .fs-feature-nav button,#factionstaxx-root .fs-period button,#factionstaxx-root .fs-heading-actions button{min-height:44px!important}#factionstaxx-root .fs-period{scrollbar-width:thin}}
@media(max-width:360px){#factionstaxx-root .fs-header-actions{gap:3px}#factionstaxx-root .fs-header-actions button{padding-inline:5px!important}#factionstaxx-root .fs-welcome-row{gap:2px 4px}#factionstaxx-root .fs-section-heading{flex-wrap:wrap}}
`;
// Shared presentation refinements, scoped to the faction workspace.
compactSkin.textContent+=`
#factionstaxx-root .fs-feature-body h3{font-size:15px;line-height:1.3;letter-spacing:-.15px;color:#e8f6ff;margin:12px 0 7px}
#factionstaxx-root .fs-feature-body .sx-card>h3:first-child{margin-top:0}
#factionstaxx-root .fs-feature-body .fs-member-tile{border:1px solid #30485f!important;border-top:2px solid var(--fs-tile-accent,#396e93)!important;text-align:left}
#factionstaxx-root .fs-feature-body .fs-member-tile .sx-caption:empty{display:none}
#factionstaxx-root .fs-feature-body .fs-member-value{font-size:clamp(18px,4.3vw,23px);letter-spacing:-.4px;line-height:1.15}
#factionstaxx-root .fs-feature-body .fs-member-tile .fs-objective-label{color:#b9cadd;font-weight:650}
#factionstaxx-root .fs-feature-body .fs-member-tile[data-unknown=true]{border-top-color:#64748b!important}
#factionstaxx-root .fs-overview-tile{border-top:2px solid var(--fs-tile-accent,#396e93)!important;display:flex;flex-direction:column;align-items:flex-start;gap:3px}
#factionstaxx-root .fs-overview-tile .fs-member-value{margin:2px 0;overflow-wrap:anywhere;max-width:100%}
#factionstaxx-root .fs-overview-tile .fs-tile-link{margin-top:auto;padding-top:4px;font-weight:650}
#factionstaxx-root .fs-circle-phase{border-left:3px solid var(--fs-tile-accent,#396e93)!important;background:#10243a!important}
#factionstaxx-root .fs-coverage-bar{height:9px}
#factionstaxx-root .fs-coach-card{background:#10243a!important;padding:12px!important}
#factionstaxx-root .fs-coach-card .fs-summary-value{display:block;margin:3px 0 6px;color:#e8f6ff}
#factionstaxx-root .fs-coach-actions :is(button,a){min-height:44px}
#factionstaxx-root .fs-feature-body details.sx-card>summary{font-weight:750;color:#dbeafe;line-height:1.4}
#factionstaxx-root .fs-feature-body details.sx-card[open]>summary{margin-bottom:7px}
#factionstaxx-root .fs-roster-totals{grid-template-columns:repeat(auto-fit,minmax(105px,1fr));gap:6px;margin:8px 0}
#factionstaxx-root .fs-feature-body .fs-roster-totals .fs-member-tile{padding:7px!important}
#factionstaxx-root .fs-feature-body .fs-roster-totals .fs-member-value{font-size:clamp(15px,3.8vw,20px)}
#factionstaxx-root .fs-activity-presets button[aria-pressed=true]{background:#155a82!important;border-color:#38bdf8!important;color:#fff!important}
#factionstaxx-root .fs-table-scroll .fs-roster-table th:first-child{z-index:2;box-shadow:1px 0 #396e93}
#factionstaxx-root .fs-table-scroll .fs-roster-table td:first-child a{text-decoration:none}
#factionstaxx-root .fs-table-scroll .fs-roster-table td:first-child a:focus-visible{text-decoration:underline}
#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=refills],#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=points],#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=meds],#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=cans],#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=boosters]{color:#c4b5fd!important}
#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-unknown=true]{color:#a6b9cb!important}
#factionstaxx-root .fs-table-scroll .fs-roster-table tr.fs-faction-total td{background:#12334b!important;border-bottom:2px solid #38bdf8}
#factionstaxx-root .fs-table-scroll .fs-roster-table tr.fs-faction-total td[data-unknown=true]{color:#a6b9cb!important}
@media(max-width:719px){#factionstaxx-root .fs-overview-grid>.fs-overview-tile:last-child:nth-child(odd){grid-column:1/-1}#factionstaxx-root .fs-coverage-grid button{min-height:44px!important}#factionstaxx-root .fs-feature-body .fs-member-grid{gap:6px}}
@media(hover:hover){#factionstaxx-root button.fs-overview-tile:hover{border-color:#7dd3fc!important;background:#17334b!important}#factionstaxx-root .fs-table-scroll .fs-roster-table tbody tr:not(.fs-faction-total):hover td:not(:first-child){background:#203d55!important}}
`;
