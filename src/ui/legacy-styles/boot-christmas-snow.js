// BEGIN CHRISTMAS SNOW SKIN
style.textContent+=`
#factionstaxx-root[data-ct-snow] .fs-seasonal-hero{background-image:radial-gradient(circle at 12px 13px,rgba(255,255,255,.5) 1px,transparent 2px),radial-gradient(circle at 36px 29px,rgba(255,255,255,.35) 1px,transparent 2px),linear-gradient(135deg,#163f36,#40252c);background-size:54px 71px,83px 103px,100% 100%;animation:fs-ct-snowfall 10s linear infinite}
#factionstaxx-status-host[data-ct-snow] .sx-bar{background-image:radial-gradient(circle at 12px 13px,rgba(255,255,255,.45) 1px,transparent 2px),linear-gradient(90deg,#153a2b,#3e232b)!important;background-size:60px 70px,100% 100%;animation:fs-ct-snowbar 12s linear infinite}
@keyframes fs-ct-snowfall{from{background-position:0 0,0 0,0 0}to{background-position:0 71px,0 103px,0 0}}
@keyframes fs-ct-snowbar{from{background-position:0 0,0 0}to{background-position:0 70px,0 0}}
@media(prefers-reduced-motion:reduce){#factionstaxx-root[data-ct-snow] .fs-seasonal-hero,#factionstaxx-status-host[data-ct-snow] .sx-bar{animation:none!important}}
#factionstaxx-root .fs-ct-achievements{display:grid;gap:6px;padding:10px}
#factionstaxx-root .fs-ct-achievement{border:1px solid #3e5a59;border-radius:8px;padding:8px;min-width:0}
#factionstaxx-root .fs-ct-achievement[data-earned=true]{border-color:#d4af37;background:rgba(22,101,52,.22)}
`;
// END CHRISTMAS SNOW SKIN
