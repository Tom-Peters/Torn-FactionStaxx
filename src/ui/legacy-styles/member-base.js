const memberPolish=make('style',null,document.head);
memberPolish.textContent=`
#factionstaxx-root .fs-roster-member-card{border:1px solid #45404f!important;padding:10px!important}
#factionstaxx-root .fs-roster-member-card[open]{border-color:#8f79c5!important}
#factionstaxx-root .fs-roster-card-top{gap:8px}
#factionstaxx-root .fs-roster-card-top>strong{font-size:16px;letter-spacing:-.2px;min-width:0;overflow-wrap:anywhere}
#factionstaxx-root .fs-disclosure-chevron{display:inline-block;width:8px;height:8px;border-right:2px solid #94a3b8;border-bottom:2px solid #94a3b8;transform:rotate(45deg);flex:none;margin:0 3px 4px 0}
#factionstaxx-root .fs-roster-member-card[open]>summary .fs-disclosure-chevron{transform:rotate(225deg);margin-bottom:0}
#factionstaxx-root .fs-roster-card-metrics{gap:6px;margin:7px 0}
#factionstaxx-root .fs-roster-card-metrics>div{padding:7px 8px;border:1px solid #45404f;border-radius:8px}
#factionstaxx-root .fs-roster-card-metrics strong{font-size:clamp(16px,4.5vw,20px);letter-spacing:-.3px}
#factionstaxx-root .fs-roster-evidence{display:flex;align-items:center;flex-wrap:wrap;gap:4px 7px;margin:5px 0 0}
#factionstaxx-root .fs-roster-evidence .sx-caption{margin:0;min-width:0}
#factionstaxx-root :is(.fs-evidence-tag,.fs-roster-status){display:inline-block;border:1px solid #45404f;background:#19191f;border-radius:6px;padding:2px 6px;font-size:10px;font-weight:750;line-height:1.4;max-width:100%;overflow-wrap:anywhere}
#factionstaxx-root .fs-roster-status{margin-top:2px}
#factionstaxx-root :is(.fs-evidence-tag,.fs-roster-status,.fs-roster-sync,.fs-circle-member-metrics strong)[data-tone=good]{color:#6ee7a0}
#factionstaxx-root :is(.fs-evidence-tag,.fs-roster-status,.fs-roster-sync,.fs-circle-member-metrics strong)[data-tone=unknown]{color:#a6b9cb}
#factionstaxx-root :is(.fs-evidence-tag,.fs-roster-status,.fs-roster-sync)[data-tone=warn]{color:#fbbf24}
#factionstaxx-root .fs-roster-sync{font-size:11px;margin:6px 0}
#factionstaxx-root .fs-roster-member-card>summary{min-height:44px}
#factionstaxx-root .fs-circle-member-metrics{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
#factionstaxx-root .fs-circle-member-metrics>span{border:1px solid #45404f;padding:7px;border-radius:7px}
#factionstaxx-root .fs-circle-member-metrics strong{font-size:17px;font-variant-numeric:tabular-nums;line-height:1.3}
#factionstaxx-root .fs-review-progress{display:block;height:4px;margin-top:5px;border-radius:5px;background:#24232b;overflow:hidden}
#factionstaxx-root .fs-review-progress>span{display:block;height:100%;background:#38bdf8;border-radius:5px}
#factionstaxx-root .fs-circle-member-metrics strong[data-tone=good]+.fs-review-progress>span{background:#4ade80}
#factionstaxx-root .fs-circle-gain-chart{height:80px;border:1px solid #45404f;background:#19191f}
#factionstaxx-root .fs-feature-body details.fs-member-detail>summary,#factionstaxx-profile-intel details.fs-profile-fold>summary{padding:5px 0;cursor:pointer}
#factionstaxx-profile-intel .fs-native-profile-head{border:0;padding:0;gap:8px}
#factionstaxx-profile-intel .fs-native-brand{font-size:16px;letter-spacing:-.3px;color:#7dd3fc}
#factionstaxx-profile-intel .fs-native-profile-head .sx-caption{margin:1px 0}
#factionstaxx-profile-intel .fs-native-profile-body{margin-top:10px;border-top:1px solid #45404f;padding-top:10px;min-width:0;overflow-wrap:anywhere}
#factionstaxx-profile-intel .fs-native-profile-title{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap}
#factionstaxx-profile-intel .fs-native-profile-title strong{font-size:18px;color:#e8f6ff}
#factionstaxx-profile-intel .fs-native-period{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;padding:0;margin:8px 0;border:0}
#factionstaxx-profile-intel .fs-native-period button{padding:5px;min-height:40px;min-width:0}
#factionstaxx-profile-intel .fs-profile-compact h3{font-size:15px;line-height:1.3;color:#e8f6ff;margin:14px 0 7px}
#factionstaxx-profile-intel .fs-profile-evidence>div{border-top:2px solid #38bdf8}
#factionstaxx-profile-intel .fs-profile-compact .fs-profile-fold{padding:8px 10px}
#factionstaxx-profile-intel .fs-profile-compact .fs-stat-bar{height:5px}
#factionstaxx-profile-intel .fs-profile-compact .fs-table-scroll{border:1px solid #45404f;border-radius:8px}
#factionstaxx-profile-intel .fs-profile-compact .fs-wide-table tr:nth-child(even){background:#24232b}
@media(min-width:720px){#factionstaxx-root .fs-circle-member-metrics{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(pointer:coarse){#factionstaxx-profile-intel .fs-native-period button,#factionstaxx-profile-intel .fs-native-profile-head button{min-height:44px}}
`;
