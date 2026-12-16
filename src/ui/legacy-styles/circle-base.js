// Inner Circle-only visual layer; member dashboards and native Torn chrome are unchanged.
const circleSkin=make('style',null,document.head);
circleSkin.textContent=`
#factionstaxx-root .fs-circle-workspace{--ic-line:#2a4964;--ic-surface:#10263e;--ic-text:#e8f6ff;--ic-muted:#a6b9cb;--ic-accent:#38bdf8;--ic-good:#4ade80;--ic-warn:#fbbf24;--ic-danger:#f87171;--ic-resource:#a78bfa;min-width:0}
#factionstaxx-root .fs-circle-workspace .fs-circle-nav{display:flex!important;flex-direction:column;gap:7px!important;margin:8px 0 10px!important}
#factionstaxx-root .fs-circle-nav-group{min-width:0;display:grid;gap:4px}
#factionstaxx-root .fs-circle-nav-label{font-size:10px;font-weight:750;letter-spacing:.08em;text-transform:uppercase;color:var(--ic-muted)}
#factionstaxx-root .fs-circle-nav-buttons{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}
#factionstaxx-root .fs-circle-nav-buttons button{min-width:0;min-height:40px!important;line-height:1.25!important;padding:5px 4px!important;border:1px solid var(--ic-line)!important}
#factionstaxx-root .fs-circle-nav-buttons button[aria-pressed=true]{border-color:var(--ic-accent)!important;background:#155a82!important}
#factionstaxx-root .fs-circle-workspace .fs-section-heading{border-bottom:1px solid var(--ic-line)!important;padding:7px 0!important;margin:6px 0!important;flex-wrap:wrap}
#factionstaxx-root .fs-heading-actions{display:flex;gap:4px;align-items:center;flex-wrap:wrap}
#factionstaxx-root .fs-circle-workspace .fs-section-heading>strong{font-size:17px;font-weight:800;letter-spacing:-.25px}
#factionstaxx-root .fs-circle-workspace .fs-data-source{font-size:10px;color:var(--ic-muted);margin:3px 0 8px}
#factionstaxx-root .fs-circle-workspace .fs-feature-body :is(h3,h4){color:var(--ic-text);font-size:15px;font-weight:800;line-height:1.25;margin:12px 0 6px;letter-spacing:-.15px}
#factionstaxx-root .fs-circle-workspace .fs-feature-body h4{font-size:13px}
#factionstaxx-root .fs-circle-workspace .fs-feature-body p{overflow-wrap:anywhere}
#factionstaxx-root .fs-circle-workspace .fs-feature-body .sx-caption{color:var(--ic-muted);letter-spacing:0;line-height:1.35}
#factionstaxx-root .fs-circle-workspace .fs-feature-body .sx-card{border:1px solid var(--ic-line);border-radius:9px;padding:9px!important}
#factionstaxx-root .fs-circle-workspace .fs-feature-body .sx-card .sx-card{background:var(--ic-surface)!important}
#factionstaxx-root .fs-circle-workspace .fs-member-value,#factionstaxx-root .fs-circle-workspace .fs-feature-tile .sx-number{font-size:clamp(15px,2.6vw,21px);font-variant-numeric:tabular-nums;line-height:1.2;margin:4px 0;letter-spacing:-.3px;overflow-wrap:anywhere}
#factionstaxx-root .fs-circle-workspace .fs-feature-tile .sx-number{color:var(--ic-accent)}
#factionstaxx-root .fs-circle-workspace .fs-objective-label{font-size:11px;font-weight:650;line-height:1.2;color:var(--ic-muted)}
#factionstaxx-root .fs-circle-workspace .fs-member-tile .sx-caption:empty{display:none}
#factionstaxx-root .fs-circle-workspace .fs-member-tile button{display:block;margin-top:5px;width:100%;font-size:11px;min-height:32px;padding:4px 6px}
#factionstaxx-root .fs-circle-workspace .fs-feature-body .sx-row{gap:7px;min-width:0}
#factionstaxx-root .fs-circle-workspace .fs-feature-body .sx-row>*{min-width:0;overflow-wrap:anywhere}
#factionstaxx-root .fs-circle-workspace .fs-feature-body :is(input,select,textarea){border:1px solid var(--ic-line);background:#10263e}
#factionstaxx-root .fs-circle-workspace .fs-feature-body details>summary{cursor:pointer;color:var(--ic-text);font-weight:700;line-height:1.35}
#factionstaxx-root .fs-circle-workspace .fs-circle-member>summary:after{content:"+";display:block;text-align:right;font-size:15px;color:var(--ic-accent);line-height:1}
#factionstaxx-root .fs-circle-workspace .fs-circle-member[open]>summary:after{content:"-"}
#factionstaxx-root .fs-circle-workspace .fs-roster-table :is(th,td){padding:6px 5px;text-align:right;font-variant-numeric:tabular-nums;color:var(--ic-text)!important}
#factionstaxx-root .fs-circle-workspace .fs-roster-table :is(th,td):first-child{text-align:left}
#factionstaxx-root .fs-circle-workspace .fs-roster-table th{font-size:11px;color:var(--ic-muted)!important}
#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=gym],#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=trains],#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=gain],#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=rankedWins]{color:var(--ic-good)!important}
#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=attacks],#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=hitE],#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=rankedHits],#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=conceded]{color:var(--ic-danger)!important}
#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=mugs]{color:var(--ic-warn)!important}
#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=rankedEnergy],#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=personal],#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=drugCount]{color:var(--ic-resource)!important}
#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=faction],#factionstaxx-root .fs-circle-workspace .fs-faction-total td{color:var(--ic-accent)!important}
#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-unknown=true],#factionstaxx-root .fs-circle-workspace .fs-roster-table td[data-metric=unknown]{color:var(--ic-muted)!important}
@media(min-width:720px){#factionstaxx-root .fs-circle-workspace .fs-circle-nav{display:grid!important;grid-template-columns:2fr 1.4fr 1.6fr;align-items:start;gap:10px!important}#factionstaxx-root .fs-circle-nav-buttons{grid-template-columns:repeat(2,minmax(0,1fr))}}
`;
