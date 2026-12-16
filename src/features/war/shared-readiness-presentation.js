// Only the identical readiness views use this guard; command and opponent-specific gates stay separate.
function fsWarReadinessViewLive(box,auth,id,warId,epoch){return box.isConnected&&!panel.hidden&&!document.hidden&&!usualWarView&&session?.token===auth&&session.expires>Date.now()&&verified?.id===id&&verified?.war?.warId===warId&&featureEpoch===epoch&&canViewWarReadiness(verified)&&['preparing','stacking','war'].includes(warMode(verified.war));}
function fsWarCompactNumber(n){return Number.isFinite(n)?new Intl.NumberFormat('en-GB',{notation:'compact',maximumFractionDigits:2}).format(n):'Unknown';}
function fsWarRatio(a,b){return Number.isFinite(a)&&Number.isFinite(b)&&b>0?a+' / '+b:'Unknown';}
function fsWarEvidenceNumber(v){return Number.isFinite(v)?new Intl.NumberFormat('en-GB',{maximumFractionDigits:2}).format(v):'Unknown';}
function fsWarEvidenceTime(n){return Number.isFinite(n)?new Date(n*1000).toISOString().slice(0,16).replace('T',' ')+' TCT':'Unknown';}
function fsWarMetricTile(host,label,value){return fsMetricCard(host,label,String(value),{labelTag:'small'}).card;}
