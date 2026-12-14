// PDA injects its own key; desktop userscript managers keep a separate local key.
const injectedPdaKey='###PDA-APIKEY###',browserKeySlot='factionstaxx-browser-api-key-v1';
const validApiKey=value=>typeof value==='string'&&/^[A-Za-z0-9]{16}$/.test(value);
const hasPdaKey=validApiKey(injectedPdaKey);
function readBrowserKey(){
 try{if(typeof GM_getValue==='function'){const value=GM_getValue(browserKeySlot,'');return validApiKey(value)?value:''}}catch{}
 return '';
}
const browserKey=hasPdaKey?'':readBrowserKey();
const PDA_KEY=hasPdaKey?injectedPdaKey:browserKey,SESSION_POLICY='factionstaxx-2026-11-v2',V3=worker+'/v3/faction/';
const keySection=make('div',null,identityBox,'fs-settings-section');
identityBox.insertBefore(keySection,connectionSection);
make('h3','Torn API key',keySection);
const keyStatus=make('p',hasPdaKey?'Using your Torn PDA API key.':browserKey?'API key saved on this browser.':'No API key configured.',keySection,'sx-caption');
keyStatus.setAttribute('role','status');
const keyForm=make('div',null,keySection);keyForm.hidden=hasPdaKey;
const fsApiLabel=make('label',browserKey?'Replace API key':'Enter your Torn API key',keyForm,'sx-field');
const keyInput=make('input',null,fsApiLabel);
keyInput.type='password';keyInput.autocomplete='off';keyInput.spellcheck=false;keyInput.maxLength=64;keyInput.placeholder='Paste your 16-character Torn API key';keyInput.setAttribute('autocapitalize','none');
make('p','Stored in your userscript manager on this browser. The key is checked with Torn before saving. Faction server access still requires your consent.',keyForm,'sx-caption');
const keyActions=make('div',null,keyForm,'sx-tabs');
