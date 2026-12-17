// Shared finishing layer: accessible feedback, settings and screenshot reports.
circleSkin.textContent+=`
#factionstaxx-root .fs-feature-nav button[data-feature]{display:flex;align-items:center;justify-content:center;gap:4px;min-width:0}
#factionstaxx-root .fs-nav-icon{width:15px;height:15px;flex:none;opacity:.8;color:#7dd3fc}
#factionstaxx-root .fs-feature-nav button[aria-pressed=true] .fs-nav-icon{opacity:1;color:#e8f6ff}
#factionstaxx-root .fs-nav-label{min-width:0;overflow-wrap:anywhere}
#factionstaxx-root .fs-loading{margin:8px 0;padding:12px;border:1px solid #45404f;border-radius:10px;background:#19191f}
#factionstaxx-root .fs-loading-line{display:flex;align-items:center;gap:7px;color:#b1c4d8;font-size:12px}
#factionstaxx-root .fs-loading-line:before{content:"";width:14px;height:14px;border:2px solid #45404f;border-top-color:#38bdf8;border-radius:50%;animation:fs-spin .9s linear infinite;flex:none}
@keyframes fs-spin{to{transform:rotate(360deg)}}
#factionstaxx-root .fs-skeleton-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-top:12px}
#factionstaxx-root .fs-skeleton-grid span{display:block;height:52px;border-radius:7px;background:#24232b;border:1px solid #45404f}
#factionstaxx-root .fs-empty{padding:16px 10px;margin:7px 0;text-align:center;background:#19191f;border:1px dashed #45404f;border-radius:9px}
#factionstaxx-root .fs-empty strong{display:block;color:#e8f6ff;font-size:14px;margin-bottom:5px}
#factionstaxx-root .fs-empty p{margin:0;color:#b1c4d8}
#factionstaxx-root .fs-account .fs-settings-section{border:1px solid #45404f;background:#19191f;border-radius:9px;padding:9px;margin:7px 0}
#factionstaxx-root .fs-settings-section>h3{font-size:13px;color:#e8f6ff;margin:0 0 7px}
#factionstaxx-root .fs-account .fs-setting-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 0;margin:0;border-bottom:1px solid #45404f;min-height:38px;color:#e8f6ff}
#factionstaxx-root .fs-account .fs-setting-row:last-child{border-bottom:0}
#factionstaxx-root .fs-setting-row input{width:20px;height:20px;flex:none;accent-color:#38bdf8}
#factionstaxx-root .fs-account .fs-setting-row span{flex:1;min-width:0}
#factionstaxx-root .fs-account .fs-sharing-controls{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
#factionstaxx-root .fs-sharing-controls button{min-height:42px;font-size:12px}
#factionstaxx-root .fs-feature-body details.fs-member-detail>summary,#factionstaxx-root .fs-feature-body details.fs-tomorrow>summary{list-style:none;position:relative;padding-right:20px;cursor:pointer}
#factionstaxx-root .fs-feature-body details.fs-member-detail>summary::-webkit-details-marker,#factionstaxx-root .fs-feature-body details.fs-tomorrow>summary::-webkit-details-marker{display:none}
#factionstaxx-root .fs-feature-body details.fs-member-detail>summary:after,#factionstaxx-root .fs-feature-body details.fs-tomorrow>summary:after{content:"";position:absolute;right:5px;top:15px;width:7px;height:7px;border-right:2px solid #7dd3fc;border-bottom:2px solid #7dd3fc;transform:rotate(-45deg)}
#factionstaxx-root .fs-feature-body details[open].fs-member-detail>summary:after,#factionstaxx-root .fs-feature-body details[open].fs-tomorrow>summary:after{transform:rotate(45deg)}
#factionstaxx-root .fs-report-sheet{color:#e8f6ff;overflow:hidden}
#factionstaxx-root .fs-report-sheet .fs-report-brand{font-size:10px;letter-spacing:.07em;color:#7dd3fc;font-weight:750}
#factionstaxx-root .fs-report-sheet .fs-report-header{border-bottom:2px solid #38bdf8;padding-bottom:7px;margin-bottom:8px}
#factionstaxx-root .fs-report-sheet .fs-report-header h3{margin:4px 0!important;font-size:18px!important}
#factionstaxx-root .fs-report-sheet .fs-report-metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin:7px 0}
#factionstaxx-root .fs-report-sheet .fs-report-metrics .fs-member-tile{padding:6px!important;border-left-width:2px!important}
#factionstaxx-root .fs-report-sheet .fs-report-metrics .fs-member-value{font-size:clamp(13px,3.8vw,20px)!important}
#factionstaxx-root .fs-report-sheet .fs-report-metrics .fs-objective-label{font-size:10px!important}
#factionstaxx-root .fs-report-sheet .fs-report-metrics .sx-caption{font-size:9px}
#factionstaxx-root .fs-report-sheet .fs-report-table{border-collapse:collapse!important}
#factionstaxx-root .fs-report-sheet .fs-report-table :is(th,td){font-size:10px!important;padding:5px 3px!important;position:static!important}
#factionstaxx-root .fs-report-controls .fs-report-actions{display:flex;gap:5px;flex-wrap:wrap}
#factionstaxx-root .fs-report-actions button{flex:1 1 100px;min-height:40px}
#factionstaxx-root .fs-report-sheet.fs-report-compact .fs-report-metrics{grid-template-columns:repeat(3,minmax(0,1fr));gap:3px}
#factionstaxx-root .fs-report-sheet.fs-report-compact .fs-report-metrics .fs-member-tile{padding:4px!important}
#factionstaxx-root .fs-report-sheet.fs-report-compact .fs-report-header{padding-bottom:4px;margin-bottom:4px}
#factionstaxx-root .fs-report-sheet.fs-report-compact .fs-report-table :is(th,td){padding:3px 2px!important}
@media(max-width:380px){#factionstaxx-root .fs-feature-nav button[data-feature]{flex-direction:column;gap:2px;font-size:10px!important}#factionstaxx-root .fs-nav-icon{width:13px;height:13px}#factionstaxx-root .fs-report-sheet .fs-report-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(prefers-reduced-motion:reduce){#factionstaxx-root .fs-loading-line:before{animation:none}}
`;
