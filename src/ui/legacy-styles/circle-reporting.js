circleSkin.textContent+=`
/* Shared compact profile layout, attached only for Inner Circle viewers. */
.staxx-v2 .fs-profile-compact{min-width:0;max-width:100%;color:#e8f6ff}
.staxx-v2 .fs-profile-compact .fs-profile-evidence{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:6px 0}
.staxx-v2 .fs-profile-compact .fs-profile-evidence>div{background:#10263e;border:1px solid #2a4964;border-radius:8px;padding:8px;min-width:0}
.staxx-v2 .fs-profile-compact .fs-profile-evidence strong{display:block;font-size:clamp(15px,3vw,22px);font-variant-numeric:tabular-nums;overflow-wrap:anywhere;color:#38bdf8;margin:4px 0}
.staxx-v2 .fs-profile-compact [data-tone=good]{color:#4ade80!important}
.staxx-v2 .fs-profile-compact [data-tone=warn]{color:#fbbf24!important}
.staxx-v2 .fs-profile-compact [data-tone=unknown]{color:#a6b9cb!important}
.staxx-v2 .fs-profile-compact .fs-profile-compare{width:100%;table-layout:fixed;border-collapse:collapse;font-variant-numeric:tabular-nums;margin:6px 0}
.staxx-v2 .fs-profile-compact .fs-profile-compare :is(th,td){text-align:right;padding:7px 4px;border-bottom:1px solid #2a4964;overflow-wrap:anywhere;font-size:12px}
.staxx-v2 .fs-profile-compact .fs-profile-compare :is(th,td):first-child{text-align:left;width:22%}
.staxx-v2 .fs-profile-compact .fs-profile-compare th{color:#a6b9cb;font-size:11px}
.staxx-v2 .fs-profile-compact .fs-profile-fold{margin:6px 0;border:1px solid #2a4964;border-radius:8px;padding:8px;background:#10263e}
.staxx-v2 .fs-profile-compact .fs-profile-fold>summary{cursor:pointer;font-weight:700;line-height:1.35;min-height:36px;align-content:center}
.staxx-v2 .fs-profile-compact .fs-table-scroll{overflow-x:auto;max-width:100%;overscroll-behavior-x:contain}
.staxx-v2 .fs-profile-compact .fs-wide-table{min-width:max-content}
.staxx-v2 .fs-profile-compact .fs-profile-activity-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
.staxx-v2 .fs-profile-compact .fs-profile-activity-grid .sx-card{min-width:0;padding:6px!important}
.staxx-v2 .fs-profile-compact .fs-profile-activity-grid .sx-number{font-size:15px;overflow-wrap:anywhere}
@media(max-width:600px){.staxx-v2 .fs-profile-compact .fs-profile-activity-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.staxx-v2 .fs-profile-compact .fs-profile-fold>summary{min-height:44px}.staxx-v2 .fs-profile-compact .fs-profile-compare :is(th,td){font-size:11px;padding:6px 2px}.staxx-v2 .fs-profile-compact .fs-table-swipe{display:block}}
`;
circleSkin.textContent+=`
#factionstaxx-root .fs-circle-workspace .fs-roster-compare{width:100%;font-variant-numeric:tabular-nums;border-collapse:separate;border-spacing:0}
#factionstaxx-root .fs-circle-workspace .fs-roster-compare :is(th,td){padding:5px 7px;border-bottom:1px solid #294057}
#factionstaxx-root .fs-circle-workspace .fs-roster-compare :is(th,td):first-child{position:sticky;left:0;z-index:1;background:#10263e;min-width:94px;max-width:135px;box-shadow:1px 0 #396e93}
#factionstaxx-root .fs-circle-workspace .fs-roster-compare th button{min-height:32px;white-space:nowrap;font-size:11px;padding:4px}
#factionstaxx-root .fs-circle-workspace .fs-roster-compare td:first-child button{font-size:11px;min-height:32px;padding:4px;margin-top:3px}
#factionstaxx-root .fs-circle-workspace .fs-roster-compare tbody tr:nth-child(even) td:not(:first-child){background:#14243a}
#factionstaxx-root .fs-circle-workspace .fs-roster-compare td[data-tone=good]{color:#4ade80!important}
#factionstaxx-root .fs-circle-workspace .fs-roster-compare td[data-tone=warn]{color:#fbbf24!important}
#factionstaxx-root .fs-circle-workspace .fs-roster-compare td[data-tone=unknown]{color:#a6b9cb!important}
`;
