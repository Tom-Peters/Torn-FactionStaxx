circleSkin.textContent+=`
 .staxx-v2 .fs-table-swipe{display:none}
#factionstaxx-root .fs-circle-workspace .fs-table-scroll{max-width:100%;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:thin;scrollbar-color:#396e93 #10263e}
#factionstaxx-root .fs-circle-workspace .fs-table-scroll:focus-visible{outline:2px solid #38bdf8;outline-offset:-2px}
#factionstaxx-root .fs-circle-workspace .fs-wide-table{min-width:max-content}
#factionstaxx-root .fs-circle-workspace .fs-wide-table :is(td,th){white-space:nowrap}
#factionstaxx-root .fs-circle-workspace .fs-wide-table :is(td,th):first-child{max-width:130px;white-space:normal;overflow-wrap:anywhere}
#factionstaxx-root .fs-circle-workspace .fs-wide-table td:first-child button{display:block;min-width:44px;margin-top:2px}
#factionstaxx-root .fs-circle-workspace .fs-report-table :is(td,th){white-space:normal;overflow-wrap:anywhere}
@media(max-width:719px){
 #factionstaxx-root.fs-circle-mobile-ready[data-open=true]{padding:0!important}
 #factionstaxx-root.fs-circle-mobile-ready .sx-panel{width:100%!important;height:100%!important;max-height:100dvh!important;border-radius:0!important;padding:0 8px max(12px,env(safe-area-inset-bottom))!important;scrollbar-gutter:auto!important;overflow-x:hidden}
 #factionstaxx-root.fs-circle-mobile-ready .sx-header{top:0!important;flex-wrap:wrap;gap:5px!important;padding:max(6px,env(safe-area-inset-top)) 2px 6px!important;margin:0 0 5px!important}
 #factionstaxx-root.fs-circle-mobile-ready .sx-header>div:first-child{flex:1 1 105px;min-width:0}
 #factionstaxx-root.fs-circle-mobile-ready .sx-header .sx-title{font-size:19px}
 #factionstaxx-root.fs-circle-mobile-ready .fs-header-actions{gap:3px}
 #factionstaxx-root.fs-circle-mobile-ready .fs-header-actions button{min-height:44px!important;min-width:44px!important;padding:4px!important;font-size:11px}
 #factionstaxx-root.fs-circle-mobile-ready .fs-header-actions .fs-circle-expand{display:none!important}
 #factionstaxx-root.fs-circle-mobile-ready .fs-header-actions .fs-settings-button{font-size:19px!important}
 #factionstaxx-root.fs-circle-mobile-ready .fs-circle-workspace .fs-circle-nav{display:flex!important}
 #factionstaxx-root .fs-circle-workspace .fs-feature-body{min-width:0;max-width:100%}
 #factionstaxx-root .fs-circle-workspace .fs-feature-body :is(button,select,input:not([type=checkbox]),textarea){min-height:44px!important;max-width:100%}
 #factionstaxx-root .fs-circle-workspace .fs-feature-body input[type=checkbox]{width:20px;height:20px;flex:none}
 #factionstaxx-root .fs-circle-workspace .fs-feature-body label:has(input[type=checkbox]){min-height:44px;cursor:pointer}
 #factionstaxx-root .fs-circle-workspace .fs-feature-body details>summary{min-height:44px;align-content:center}
 #factionstaxx-root .fs-circle-workspace .fs-feature-body .sx-tabs:not(.fs-period){flex-wrap:wrap;gap:4px!important}
 #factionstaxx-root .fs-circle-workspace .fs-feature-body .sx-tabs:not(.fs-period) button{flex:1 1 80px;min-width:0}
 #factionstaxx-root .fs-circle-workspace .fs-feature-body .fs-period{overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:thin}
 #factionstaxx-root .fs-circle-workspace .fs-roster-totals{grid-template-columns:repeat(3,minmax(0,1fr))}
 #factionstaxx-root .fs-circle-workspace .fs-member-grid,#factionstaxx-root .fs-circle-workspace .sx-grid{gap:5px}
 #factionstaxx-root .fs-circle-workspace .fs-member-tile{padding:8px!important}
 #factionstaxx-root .fs-circle-workspace .fs-table-swipe{display:block}
 #factionstaxx-root .fs-circle-workspace .fs-report-table :is(td,th){padding:5px 2px;font-size:10px;line-height:1.25}
 #factionstaxx-root .fs-circle-workspace .fs-report-table :is(td,th):first-child{position:static}
 #factionstaxx-root .fs-circle-workspace .fs-week-cell{padding:4px 0}
 #factionstaxx-root .fs-circle-workspace .fs-week-cell strong{font-size:9px;overflow-wrap:anywhere}
}
@media(max-width:359px){
 #factionstaxx-root.fs-circle-mobile-ready .fs-header-actions button{min-width:40px!important}
 #factionstaxx-root .fs-circle-workspace .fs-roster-totals{grid-template-columns:repeat(2,minmax(0,1fr))}
 #factionstaxx-root .fs-circle-workspace .fs-member-value{font-size:15px}
}
`;
