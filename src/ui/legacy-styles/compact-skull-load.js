compactSkin.textContent+=`
#factionstaxx-root .fs-skull-load-board{gap:6px;margin:6px 0}
#factionstaxx-root .fs-skull-load-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 7px;padding:4px 0;border-bottom:1px solid #30485f;align-items:center}
#factionstaxx-root .fs-skull-load-row>strong{overflow-wrap:anywhere}
#factionstaxx-root .fs-skull-load-row>small{text-align:right}
#factionstaxx-root .fs-skull-load-track{display:flex;height:7px;border-radius:4px;background:#26374e;overflow:hidden}
#factionstaxx-root .fs-skull-load-track>span{height:100%;flex-shrink:0}
#factionstaxx-root .fs-skull-candidate{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;padding:6px;margin:4px 0;background:#102338;border:1px solid #30485f;border-radius:6px}
#factionstaxx-root .fs-skull-candidate-main,#factionstaxx-root .fs-skull-candidate-metrics{display:grid;gap:2px;min-width:0;overflow-wrap:anywhere}
#factionstaxx-root .fs-skull-candidate-metrics{text-align:right;font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-skull-candidate-metrics>strong{font-size:12px;color:#7dd3fc}
#factionstaxx-root .fs-skull-backup-picks{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,110px),1fr));gap:4px;margin:5px 0}
#factionstaxx-root .fs-skull-backup-picks>button{min-height:36px;font-size:12px;overflow-wrap:anywhere}
#factionstaxx-root .fs-skull-backup-picks>button[aria-pressed=true]{border-color:#38bdf8!important;background:#164360!important}
@media(pointer:coarse){#factionstaxx-root .fs-skull-backup-picks>button{min-height:44px}}
`;
