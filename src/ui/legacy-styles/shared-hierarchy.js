// Final visual layer: shared hierarchy, compact role navigation and readable touch targets.
circleSkin.textContent+=`
#factionstaxx-root .sx-panel{--fs-outline:#304c67;--fs-muted:#b1c4d8;--fs-surface:#13263c}
#factionstaxx-root .fs-feature-nav{gap:5px!important}
#factionstaxx-root .fs-feature-nav button{border:1px solid #304c67!important;background:#13263c;min-height:40px!important;font-size:12px!important;font-weight:650!important}
#factionstaxx-root .fs-feature-nav button[aria-pressed=true]{background:#124561!important;border-color:#38bdf8!important;color:#fff!important;box-shadow:inset 0 -2px #38bdf8!important}
#factionstaxx-root .fs-circle-workspace .fs-circle-nav{display:flex!important;flex-direction:column;gap:6px!important;margin:7px 0 9px!important;padding:6px!important;border:1px solid #304c67!important;border-radius:11px;background:#0b1c30!important}
#factionstaxx-root .fs-circle-group-bar{display:grid;grid-template-columns:repeat(auto-fit,minmax(65px,1fr));gap:4px}
#factionstaxx-root .fs-circle-group-bar button{min-height:38px!important;font-size:12px!important;background:#0e2035}
#factionstaxx-root .fs-circle-group-bar button[aria-pressed=true]{background:#123950!important;color:#8ee4ff!important;border-color:#38bdf8!important}
#factionstaxx-root .fs-circle-nav-group[hidden]{display:none!important}
#factionstaxx-root .fs-circle-nav-buttons{grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}
#factionstaxx-root .fs-circle-nav-buttons button{min-height:40px!important;font-size:12px!important;padding:5px 3px!important}
#factionstaxx-root .fs-section-heading{padding:6px 0!important;border-bottom:1px solid #304c67!important;margin:8px 0 6px!important;gap:6px}
#factionstaxx-root .fs-section-heading>strong{font-size:18px!important;letter-spacing:-.3px}
#factionstaxx-root .fs-heading-actions button{min-height:36px!important}
#factionstaxx-root .fs-feature-body .sx-caption{color:var(--fs-muted);letter-spacing:0;line-height:1.4}
#factionstaxx-root .fs-feature-body .sx-caption:empty{display:none}
#factionstaxx-root .fs-feature-body :is(h3,h4){font-size:15px;letter-spacing:-.15px;margin:12px 0 6px;line-height:1.3;color:#edf6ff}
#factionstaxx-root .fs-feature-body h4{font-size:13px}
#factionstaxx-root .fs-feature-body .sx-card{border:1px solid #304c67;border-radius:10px}
#factionstaxx-root .fs-feature-body .fs-member-summary{background:#102a43!important;border-color:#396e93!important}
#factionstaxx-root .fs-feature-body .fs-member-tile{padding:8px!important}
#factionstaxx-root .fs-feature-body .fs-member-value{font-size:clamp(17px,4.5vw,23px);margin:4px 0;line-height:1.15}
#factionstaxx-root .fs-feature-body .fs-objective-label{font-size:12px;font-weight:650;line-height:1.25}
#factionstaxx-root .fs-feature-body .fs-objective[data-met=true]{background:#102c30!important;border-color:#32745a!important}
#factionstaxx-root .fs-feature-body .fs-objective[data-met=true] .fs-objective-label{color:#6ee7a0!important}
#factionstaxx-root .fs-feature-body .fs-objective[data-met=false] .fs-objective-track{background:#304c67}
#factionstaxx-root .fs-feature-body .fs-period button{border-color:#304c67;min-height:36px!important}
#factionstaxx-root .fs-feature-body .fs-period button[aria-pressed=true]{border-color:#38bdf8!important;background:#124561!important}
#factionstaxx-root .fs-feature-body .fs-data-source{font-size:11px;margin:5px 0 8px;color:var(--fs-muted)}
#factionstaxx-root .fs-feature-body details>summary{min-height:34px;align-content:center;color:#e8f6ff;font-weight:700;cursor:pointer}
#factionstaxx-root .fs-feature-body .sx-row{gap:8px;min-width:0}
#factionstaxx-root .fs-feature-body .sx-row>*{min-width:0;overflow-wrap:anywhere}
#factionstaxx-root .fs-quick-review{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin-top:7px}
#factionstaxx-root .fs-quick-review button{min-height:40px!important;font-size:12px;padding:5px}
#factionstaxx-root .fs-activity-event{border-bottom:1px solid #304c67;padding:8px 2px!important}
#factionstaxx-root .fs-activity-event strong{color:#edf6ff}
#factionstaxx-root .fs-activity-event[data-kind=gym] strong{color:#6ee7a0}
#factionstaxx-root .fs-activity-event[data-kind=attack] strong{color:#fda4af}
#factionstaxx-root .fs-activity-event[data-kind=item] strong{color:#c4b5fd}
#factionstaxx-root .fs-activity-event[data-kind=flight] strong{color:#7dd3fc}
#factionstaxx-root .fs-activity-event>span{flex:none;max-width:42%;text-align:right;font-variant-numeric:tabular-nums}
@media(min-width:720px){#factionstaxx-root .fs-circle-nav-buttons{grid-template-columns:repeat(auto-fit,minmax(90px,1fr))}#factionstaxx-root .fs-quick-review{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(max-width:719px){#factionstaxx-root .fs-feature-nav button,#factionstaxx-root .fs-circle-group-bar button,#factionstaxx-root .fs-circle-nav-buttons button{min-height:44px!important}#factionstaxx-root .fs-feature-body .fs-member-detail>summary{min-height:44px}#factionstaxx-root .fs-feature-body .fs-period button{min-height:40px!important}#factionstaxx-root .fs-feature-body .fs-roster-table :is(td,th){font-size:11px}}
`;
// Dashboard density and hierarchy, shared by both permission-verified workspaces.
circleSkin.textContent+=`
#factionstaxx-root .fs-feature-body .fs-section-heading{margin-top:10px!important}
#factionstaxx-root .fs-feature-body .fs-data-source{display:flex;align-items:center;gap:5px;font-size:10px;margin:4px 0 8px}
#factionstaxx-root .fs-data-source:before{content:"";width:6px;height:6px;border-radius:50%;flex:none;background:#94a3b8}
#factionstaxx-root .fs-data-source[data-source=verified]:before{background:#4ade80}
#factionstaxx-root .fs-data-source[data-source=cached]:before{background:#38bdf8}
#factionstaxx-root .fs-circle-phase{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 12px!important}
#factionstaxx-root .fs-circle-phase .sx-number{font-size:22px;line-height:1.2}
#factionstaxx-root .fs-circle-phase>div:last-child{text-align:right;max-width:48%}
#factionstaxx-root .fs-overview-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:8px 0}
#factionstaxx-root .fs-overview-tile{display:block;width:100%;text-align:left;min-width:0;border:1px solid #304c67!important;background:#14243a!important;padding:10px!important;border-radius:10px!important}
#factionstaxx-root .fs-overview-tile:not(button){cursor:default}
#factionstaxx-root button.fs-overview-tile:active{background:#173b55!important}
#factionstaxx-root .fs-overview-tile .fs-member-value{font-size:clamp(16px,4.8vw,24px);line-height:1.15}
#factionstaxx-root .fs-overview-tile .fs-tile-link{display:block;font-size:11px;color:#7dd3fc;margin-top:5px}
#factionstaxx-root .fs-coverage-card{margin:8px 0;padding:10px!important}
#factionstaxx-root .fs-coverage-card h3{margin:0 0 6px!important}
#factionstaxx-root .fs-coverage-bar{height:7px;border-radius:5px;background:#304c67;display:flex;overflow:hidden;margin:8px 0}
#factionstaxx-root .fs-coverage-bar>span{height:100%;display:block}
#factionstaxx-root .fs-coverage-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
#factionstaxx-root .fs-coverage-grid button{display:flex;align-items:center;justify-content:space-between;gap:5px;text-align:left;min-width:0;min-height:40px!important;background:#10263e;border:1px solid #304c67;padding:6px 8px;font-size:11px}
#factionstaxx-root .fs-coverage-grid strong{font-size:17px;white-space:nowrap;font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-coach-card{border-left:3px solid #38bdf8!important}
#factionstaxx-root .fs-coach-card .fs-summary-value{font-size:21px;line-height:1.2}
#factionstaxx-root .fs-coach-actions>a{display:inline-flex;align-items:center;padding:7px 12px;border:1px solid #38bdf8;border-radius:8px;min-height:36px;background:#124561;text-decoration:none;font-weight:700;color:#e8f6ff}
#factionstaxx-root .fs-feature-body .fs-contribution{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:7px 0;padding:9px!important}
#factionstaxx-root .fs-contribution .fs-member-value{margin:0;text-align:right;font-size:21px;flex:none}
#factionstaxx-root .fs-feature-body .fs-objective-track{height:6px}
#factionstaxx-root .fs-feature-body .fs-objective[data-evidence=unknown]{border-style:dashed!important}
#factionstaxx-root .fs-feature-body .fs-objective[data-evidence=unknown] .fs-objective-value{color:#b1c4d8!important}
#factionstaxx-root .fs-timeline-more{width:100%;margin-top:6px;min-height:40px}
#factionstaxx-root .fs-timeline-summary{font-size:13px!important}
#factionstaxx-root .fs-tomorrow{margin:8px 0}
#factionstaxx-root .fs-tomorrow>summary{font-size:13px!important}
@media(min-width:720px){#factionstaxx-root .fs-overview-grid{grid-template-columns:repeat(3,minmax(0,1fr))}#factionstaxx-root .fs-coverage-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
`;
