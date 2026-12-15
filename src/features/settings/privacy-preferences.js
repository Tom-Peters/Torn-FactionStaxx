const consentFor=id=>{try{return localStorage.getItem('factionstaxx-consent-'+id)===SESSION_POLICY}catch{return false}};
const gymChoice=id=>{try{return localStorage.getItem('factionstaxx-gym-consent-'+id)}catch{return null}};
const gymConsentFor=id=>gymChoice(id)==='1';
const gymWithdrawalPending=id=>{try{return localStorage.getItem('factionstaxx-gym-withdrawal-'+id)==='1'}catch{return false}};
function setGymWithdrawalPending(id,pending){try{if(pending)localStorage.setItem('factionstaxx-gym-withdrawal-'+id,'1');else localStorage.removeItem('factionstaxx-gym-withdrawal-'+id)}catch{}}

const activityConsentFor=id=>{try{return validId(id)&&consentFor(id)&&localStorage.getItem('factionstaxx-activity-consent-'+id)!=='0'}catch{return false}};
const resourceConsentFor=id=>{try{return validId(id)&&consentFor(id)&&localStorage.getItem('factionstaxx-resource-consent-'+id)!=='0'}catch{return false}};
const resourceSharing=button('Enable resource sharing',sharingControls,()=>void toggleResourceSharing());resourceSharing.hidden=true;
const stackingEnergyConsentFor=id=>{try{return resourceConsentFor(id)&&localStorage.getItem('factionstaxx-stacking-energy-consent-'+id)==='1'}catch{return false}};
const stackingEnergySharing=button('Enable 24h last seen energy',sharingControls,()=>void toggleStackingEnergySharing());stackingEnergySharing.hidden=true;
const stackingDrugConsentFor=id=>{try{return resourceConsentFor(id)&&localStorage.getItem('factionstaxx-stacking-drug-consent-'+id)==='1'}catch{return false}};
const stackingDrugSharing=button('Enable 24h last seen drug cooldown',sharingControls,()=>void toggleStackingDrugSharing());stackingDrugSharing.hidden=true;
const activitySharing=button('Disable activity sharing',sharingControls,()=>void toggleActivitySharing());activitySharing.hidden=true;
