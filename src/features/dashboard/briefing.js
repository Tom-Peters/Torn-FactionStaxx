function fsUiBriefingRows(now=Date.now()){
 const defs=[
  {id:'cases-due',label:'Leadership cases due',source:'case_management',key:'case_management',prepare:()=>{caseFilter='due';caseQuery='';}},
  {id:'oc-ready',label:'OC ready for review',source:'circle_oc',key:'circle_oc',tab:'ready'},
  {id:'oc-open',label:'Unfilled OC positions',source:'circle_oc',key:'circle_oc',tab:'open'},
  {id:'comp-pending',label:'Competitions awaiting verification',source:'competitions',key:'competitions',tab:'history'},
  {id:'member-review',label:'Members needing review',source:'circle_development',key:'circle_development',prepare:()=>{circleReviewMode='attention';circleReviewQuery='';}},
  {id:'member-gaps',label:'Member evidence gaps',source:'circle_development',key:'circle_development',prepare:()=>{circleReviewMode='gaps';circleReviewQuery='';}},
  {id:'discord',label:'My Discord verification',source:'discord-personal',key:'@settings',tab:'discord'}
 ];
 return defs.filter(r=>fsUiAllowed(r.key)&&fsUiActionSourceAllowed(r.source)).map(r=>({...r,value:fsUiActionValue(r.source,r.id,now)}));
}

