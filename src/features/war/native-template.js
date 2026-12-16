 // Frying-pan roster audit: only outgoing attacks on the matched opponent;
 // count individual recorded damaging hits, not respect or attack attempts.
 let fsPanAudit={key:'',records:new Map(),pending:new Map(),headAt:0,logAt:0,cursor:null,complete:false,headOK:false,busy:false,error:''};
 let fsNativeTemplateRead={key:'',at:0,busy:false,template:null};
 function fsNativeTemplateKey(){
  const w=verified?.war;
  return fsCombatAllowed()&&warWorkspaceActive()&&validId(w?.warId)&&validId(w?.opponentId)?identity.id+':'+faction+':'+w.warId+':'+w.opponentId:'';
 }
 function fsNativePanSlot(){const key=fsNativeTemplateKey();return key?'fs-native-pan-manual-v1:'+key:'';}
 function fsNativePanManual(){try{const slot=fsNativePanSlot();return !!slot&&localStorage.getItem(slot)==='1';}catch{return false;}}
 function fsNativeTemplateKind(){
  const w=verified?.war,key=fsNativeTemplateKey();if(!key)return 'unknown';
  const override=fsSharedPrepCurrent()?.template??'auto';
  if(override!=='auto'&&FS_WAR_TEMPLATE_OVERRIDES[override])return fsWarTemplateKind(FS_WAR_TEMPLATE_OVERRIDES[override]);
  if(fsSharedPrepCurrent())return fsWarTemplateKind(fsCentralWarTemplate());
  const m=fsWarPrepMonitor,templates=[fsNativeTemplateRead.key===key?fsNativeTemplateRead.template:null,m.key===verified.id+':'+w.warId?m.template:null,fsWarTemplate(w.template,'session')].filter(Boolean);
  // A bare mode is not sufficient to disprove a special condition.
  const withRules=templates.find(t=>t.rules?.length);
  return fsWarTemplateKind(withRules??templates.find(t=>t.mode));
 }
 function fsNativeFryingWar(){return !!fsNativeTemplateKey()&&(fsNativeTemplateKind()==='frying'||fsNativePanManual());}
 async function fsPollNativeTemplate(){
  const key=fsNativeTemplateKey();
  if(fsNativeTemplateRead.key!==key)fsNativeTemplateRead={key,at:0,busy:false,template:null};
  const state=fsNativeTemplateRead,now=Date.now();
  if(!key||state.busy||document.hidden||fsSharedPrepCurrent()||!validApiKey(PDA_KEY)||!fsCombatPref('native')||!/^\/factions\.php$/i.test(location.pathname)||!/^#\/war(?:\/|$)/i.test(location.hash||'')||now-state.at<60000)return;
  state.at=now;state.busy=true;
  const warId=verified.war.warId,opponent=verified.war.opponentId;
  try{
   for(const route of ['wars','rankedwars?limit=5']){
    if(fsNativeTemplateKey()!==key||fsNativeTemplateRead!==state)return;
    try{
     const body=await fsOfficialFactionRead(faction,route);
     if(fsNativeTemplateKey()!==key||fsNativeTemplateRead!==state)return;
     const match=fsOfficialMatchedWar(body,warId,faction,true);
     if(!match||match.opponentId&&match.opponentId!==opponent)continue;
     const t=match.template;
     if(t.rules.length){state.template=t;break;}
     if(t.mode&&!state.template?.rules?.length)state.template=t;
    }catch{/* Try the other official endpoint. */}
   }
  }finally{state.busy=false;if(fsNativeTemplateKey()===key&&fsNativeTemplateRead===state)fsSyncNativeCombat();}
 }
