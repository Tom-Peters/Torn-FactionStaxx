// BEGIN CHRISTMAS MOBILE SKIN
style.textContent+=`
#factionstaxx-root :is(.fs-christmas-workspace,.fs-christmas-enrolment,.fs-christmas-management,.fs-christmas-planner,#fs-christmas-manual-overlay){min-width:0;overflow-wrap:anywhere}
#factionstaxx-root :is(.fs-christmas-workspace,.fs-christmas-enrolment,.fs-christmas-management,.fs-christmas-planner,#fs-christmas-manual-overlay) :is(input:not([type=checkbox]),select,textarea){box-sizing:border-box;min-width:0;max-width:100%;width:100%;font-size:16px}
#factionstaxx-root :is(.fs-christmas-workspace,.fs-christmas-enrolment,.fs-christmas-management,.fs-christmas-planner,#fs-christmas-manual-overlay) :is(button,summary){min-height:44px;white-space:normal;overflow-wrap:anywhere;box-sizing:border-box}
#factionstaxx-root :is(.fs-christmas-workspace,.fs-christmas-enrolment,.fs-christmas-management,.fs-christmas-planner,#fs-christmas-manual-overlay) summary{cursor:pointer;padding:8px 4px;line-height:1.4}
#factionstaxx-root :is(.fs-christmas-workspace,.fs-christmas-enrolment,.fs-christmas-management,.fs-christmas-planner) .sx-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
#factionstaxx-root :is(.fs-christmas-workspace,.fs-christmas-enrolment,.fs-christmas-management,.fs-christmas-planner) .sx-grid>*{min-width:0}
#factionstaxx-root .fs-christmas-workspace .sx-row{min-width:0;gap:6px;align-items:center}
#factionstaxx-root .fs-christmas-workspace .sx-row>*{min-width:0}
#factionstaxx-root .fs-christmas-workspace .sx-caption,#factionstaxx-root .fs-christmas-enrolment .sx-caption,#factionstaxx-root .fs-christmas-management .sx-caption{line-height:1.45}
#factionstaxx-root .fs-ct-map-summary{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:6px}
#factionstaxx-root .fs-ct-map-summary>span{min-width:0}
#factionstaxx-root .fs-ct-map-state{font-size:11px;line-height:1.3;text-align:right;max-width:95px}
#factionstaxx-root .fs-ct-map-state[data-state="collected"]{color:#4ade80}
#factionstaxx-root .fs-ct-map-state[data-state="saved"]{color:#7dd3fc}
#factionstaxx-root .fs-ct-map-state[data-state="unavailable"]{color:#fbbf24}
#factionstaxx-root .fs-ct-personal-editor .sx-grid{grid-template-columns:minmax(0,1fr)}
#factionstaxx-root .fs-ct-compact-notes{padding:4px 6px}
#factionstaxx-root .fs-ct-compact-notes summary{font-size:12px;min-height:44px}
#factionstaxx-root .fs-christmas-workspace [data-ct-view]{min-width:0}
@media(max-width:380px){
 #factionstaxx-root .fs-christmas-workspace .sx-card,#factionstaxx-root .fs-christmas-enrolment,#factionstaxx-root .fs-christmas-management{padding:8px!important}
 #factionstaxx-root .fs-christmas-workspace .sx-number{font-size:clamp(13px,4.2vw,19px);overflow-wrap:anywhere}
 #factionstaxx-root .fs-ct-map-summary{grid-template-columns:minmax(0,1fr)}
 #factionstaxx-root .fs-ct-map-state{text-align:left;max-width:none}
}
`;
// END CHRISTMAS MOBILE SKIN
