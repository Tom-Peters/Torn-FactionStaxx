memberPolish.textContent+=`
#factionstaxx-root .fs-war-share{padding:8px!important;margin:6px 0;background:#10263e!important}
#factionstaxx-root .fs-war-share>.sx-row{border:0;padding:0 0 6px}
#factionstaxx-root .fs-war-share-track{height:7px;background:#30485f;border-radius:5px;overflow:hidden}
#factionstaxx-root .fs-war-share-track span{display:block;height:100%;background:#4ade80;border-radius:5px}
#factionstaxx-root .fs-war-presets{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin:6px 0}
#factionstaxx-root .fs-war-presets button{min-width:0;padding:5px!important;font-size:11px}
#factionstaxx-root .fs-war-presets button[aria-pressed=true]{border-color:#38bdf8!important;background:#124561!important;color:#e8f6ff!important}
#factionstaxx-root .fs-strategy-report .fs-roster-table td[data-metric=winShare]{color:#7dd3fc!important}
#factionstaxx-root .fs-strategy-report .fs-roster-table td[data-metric=winShare][data-unknown=true]{color:#a6b9cb!important}
#factionstaxx-root .fs-combat-card{margin:5px 0;padding:8px!important}
#factionstaxx-root .fs-combat-pair{display:flex;align-items:center;gap:6px;font-weight:700;overflow-wrap:anywhere}
#factionstaxx-root .fs-combat-pair a{min-width:0;color:#c7eaff}
#factionstaxx-root .fs-combat-meta{display:flex;align-items:center;gap:5px 8px;flex-wrap:wrap;margin:5px 0}
#factionstaxx-root .fs-combat-kind{font-size:10px;font-weight:700;border:1px solid #36536c;background:#10263e;border-radius:5px;padding:2px 5px;color:#b1c4d8}
#factionstaxx-root .fs-combat-kind[data-ranked=true]{color:#7dd3fc;border-color:#396e93}
#factionstaxx-root .fs-combat-card>p:last-child{margin:0;font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-travel-group[data-fresh=false]{border-style:dashed}
#factionstaxx-root .fs-travel-row{gap:6px}
#factionstaxx-root .fs-travel-time{text-align:right;max-width:50%;font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-travel-time strong{display:block;font-size:11px;color:#7dd3fc}
@media(max-width:360px){#factionstaxx-root .fs-war-presets{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(pointer:coarse){#factionstaxx-root .fs-war-presets button{min-height:44px}}
`;
memberPolish.textContent+=`
#factionstaxx-root .fs-notices:not(:has(button:not([hidden]))){display:none}
#factionstaxx-root .fs-notices button[hidden]{display:none!important}
#factionstaxx-root .fs-notices button{border:1px solid #396e93!important;background:#102a43!important;color:#bfeaff!important;box-shadow:none!important;text-align:left;padding:7px 10px!important}
#factionstaxx-root .fs-notices button[data-notice=development]{border-color:#785c2c!important;border-left:3px solid #fbbf24!important;background:#30291d!important;color:#fde68a!important}
#factionstaxx-root .fs-notices button[data-notice=briefing]{border-left:3px solid #38bdf8!important}
#factionstaxx-root .fs-settings-head>strong{font-size:16px;color:#e8f6ff}
#factionstaxx-root .fs-account .fs-pref-copy{display:flex;flex-direction:column;gap:2px}
#factionstaxx-root .fs-pref-copy strong{font-size:12px}
#factionstaxx-root .fs-pref-copy small{font-size:10px}
#factionstaxx-root .fs-account .fs-setting-row{min-height:44px;padding:8px 0}
#factionstaxx-root .fs-account .fs-setting-row input[role=switch]{appearance:none;width:34px;height:20px;border-radius:12px;background:#30485f;border:1px solid #57738a;position:relative;margin:0;cursor:pointer}
#factionstaxx-root .fs-account .fs-setting-row input[role=switch]:before{content:"";position:absolute;top:2px;left:2px;width:14px;height:14px;background:#e8f6ff;border-radius:50%}
#factionstaxx-root .fs-account .fs-setting-row input[role=switch]:checked{background:#155a82;border-color:#38bdf8}
#factionstaxx-root .fs-account .fs-setting-row input[role=switch]:checked:before{left:16px}
#factionstaxx-root .fs-sharing-controls button[data-sharing=on]{border-color:#32745a!important;color:#6ee7a0!important}
#factionstaxx-root .fs-sharing-controls button[data-sharing=off]{border-color:#49627a!important;color:#b1c4d8!important}
@media(pointer:coarse){#factionstaxx-root .fs-notices button{min-height:44px}}
`;
