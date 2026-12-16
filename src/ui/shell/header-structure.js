const head=make('header',null,panel,'sx-header'),brand=make('div',null,head),title=make('h2','Faction',brand,'sx-title');make('span','Staxx',title,'sx-accent');make('div','THE SYNDICATE OF THE GODLESS \u00b7 v'+fsVersion,brand,'sx-caption');const suiteHome=button('Tools',head,()=>{const hub=document.getElementById('staxx-hub-home-bridge')||document.getElementById('staxx-hub-toggle');if(hub){open(false);hub.click() }},'staxx-suite-home');suiteHome.setAttribute('aria-label','Return to TornStaxx tools');const closePanel=button('Close \u00d7',head,()=>open(false));closePanel.setAttribute('aria-label','Close FactionStaxx');
const action=make('div',null,panel,'sx-action');make('div','YOUR CURRENT ORDER',action,'sx-caption');const current=make('strong','Connect to view your orders',action);
const note=make('p','Personal orders \u00b7 read only',action,'sx-caption');
const nextPhaseLine=make('p','',action,'sx-caption');
function updatePhaseCountdown(){const next=verified?.war?.next;nextPhaseLine.textContent=phaseCountdown(next);nextPhaseLine.hidden=!nextPhaseLine.textContent;}

const metrics=make('div',null,panel,'sx-grid');
function tile(label){const c=make('div',null,metrics,'sx-card');make('div',label,c,'sx-caption');return make('div','\u2014',c,'sx-number')}
const assignments=tile('Assigned targets'),claims=tile('Active claims');
const welcomeRow=make('div',null,brand,'fs-welcome-row');
const identityName=make('span','Checking account\u2026',welcomeRow,'fs-welcome');
const connectionStatus=make('span','Connecting\u2026',welcomeRow,'fs-connection');connectionStatus.setAttribute('role','status');connectionStatus.dataset.state='pending';
const headerActions=make('div',null,head,'fs-header-actions');
const settingsButton=button('\u2699',headerActions,()=>{if(fsUiAllowed('@settings')){if(fsUiRoute?.key==='@settings')fsUiBack();else void fsUiGo({key:'@settings'});}else showAccountSettings(identityBox.hidden);},'fs-settings-button');
settingsButton.title='Settings';settingsButton.setAttribute('aria-label','Settings');settingsButton.setAttribute('aria-expanded','false');settingsButton.setAttribute('aria-controls','fs-account-settings');
const expandCircle=button('Expand',headerActions,()=>setCircleExpanded(!root.classList.contains('fs-circle-expanded')),'fs-circle-expand');
expandCircle.hidden=true;expandCircle.setAttribute('aria-label','Expand faction panel');
headerActions.append(suiteHome,expandCircle,settingsButton,closePanel);
// Section navigation is rendered as permission-filtered buttons in the workspace.
function setCircleExpanded(value){
 const enabled=Boolean(value)&&!!session?.token&&session.expires>Date.now()&&innerCircleMember(verified);
 root.classList.toggle('fs-circle-expanded',enabled);
 expandCircle.textContent=enabled?'Shrink':'Expand';
 expandCircle.setAttribute('aria-label',enabled?'Restore faction panel':'Expand faction panel');
 expandCircle.setAttribute('aria-pressed',String(enabled));
}
