function fsWarCompetitionMetric(metric){return ['ranked_war','ranked_war_respect','ranked_war_energy'].includes(metric)}
function fsCanRetryRankedEvidence(competition,report,entry){return fsWarCompetitionMetric(competition?.metric)&&competition.awaitingResults===true&&report?.status==='awaiting-verification'&&entry?.reason==='awaiting-ranked-evidence'}
// Creating a new competition must not require its new id to be in the existing competition list.
// All subsequent mutations still require a verified existing war competition.
function fsWarCompetitionMutationAllowed(body,competitionIds){
 if(!body||typeof body!=='object')return false;
 if(body.type==='create')return fsWarCompetitionMetric(body.metric);
 return typeof body.id==='string'&&competitionIds.has(body.id);
}
function fsWarCompetitionCreateIssue(data,warId){
 if(data?.launch?.ranked!==true)return 'Ranked-war competition pilot is disabled on the server.';
 const issues={
  'ranked-disabled':'Ranked-war competition pilot is disabled on the server.',
  'war-phase-missing':'The competition service has no recent verified ranked-war observation.',
  'war-phase-stale':'The faction collector has not refreshed the war observation within ten minutes.',
  'war-not-active':'The latest verified faction phase is not an active ranked war.',
  'war-details-incomplete':'The latest war observation is missing a verified war ID, opponent ID or start time.',
  'war-phase-invalid':'The competition service could not validate the latest war observation.'
 };
 if(!data.rankedMatch)return issues[data.rankedMatchIssue]||'The competition service has not yet verified an active ranked war.';
 if(data.rankedMatch.phase!=='war')return 'This ranked war is not yet active. Immediate competitions become available when the verified war starts.';
 if(data.rankedMatch.warId!==warId)return 'The verified ranked war differs from the war displayed. Refresh faction verification before creating a competition.';
 if(data.launch.lifecycle!==true||data.launch.scoring!==true)return 'Ranked competition lifecycle or scoring is currently disabled on the server.';
 return null;
}
