// Canonical UI component source. Bundled into FactionStaxx.user.js by development/build-ui.cjs.
// Dependency-free DOM primitives; callers retain all permissions, data and action ownership.
function fsCreateDesignSystem(doc) {
  const tokens=Object.freeze({
    canvas:'#101014', surface:'#19191f', raised:'#24232b', border:'#3c3945',
    text:'#f5f3fa', muted:'#bdb7cb', accent:'#cbbaff', active:'#322744',
    primary:'#7254b5', danger:'#fecdd3', dangerSurface:'#35212a', dangerBorder:'#a85d6d',
    warning:'#fde68a', success:'#a7f3d0', radius:'8px', touch:'44px'
  });
  const scope='#factionstaxx-root .fs-ds';
  const vars=Object.entries(tokens).map(([key,value])=>'--fs-ds-'+key+':'+value).join(';');
  const css=[
    scope+'{'+vars+';color:var(--fs-ds-text);font:14px/1.45 system-ui,sans-serif;min-width:0;color-scheme:dark}',
    scope+' [hidden]{display:none!important}',
    scope+' .fs-ds-heading{display:flex;align-items:center;gap:8px;padding:8px 0 14px;border-bottom:1px solid var(--fs-ds-border);min-width:0}',
    scope+' .fs-ds-title{margin:0!important;padding:0!important;border:0!important;font-size:clamp(20px,4vw,27px)!important;line-height:1.25!important;flex:1;min-width:0;overflow-wrap:anywhere;color:var(--fs-ds-text)!important}',
    scope+' .fs-ds-section-title{font-size:12px!important;letter-spacing:.055em;text-transform:uppercase;color:var(--fs-ds-muted)!important;margin:18px 0 4px!important;padding:0!important;border:0!important}',
    scope+' .fs-ds-copy{display:grid;gap:3px;min-width:0;flex:1;text-align:left;overflow-wrap:anywhere}',
    scope+' .fs-ds-copy>strong{color:var(--fs-ds-text)!important;font-size:15px;line-height:1.35}',
    scope+' .fs-ds-description{color:var(--fs-ds-muted)!important;font-size:12px;line-height:1.45;overflow-wrap:anywhere}',
    scope+' :is(button.fs-ds-button,button.fs-ds-nav,button.fs-ds-back){box-sizing:border-box!important;min-height:var(--fs-ds-touch)!important;height:auto!important;min-width:0;max-width:100%;border-radius:var(--fs-ds-radius)!important;font:inherit!important;box-shadow:none!important;white-space:normal!important;overflow-wrap:anywhere;cursor:pointer;color:var(--fs-ds-text)!important;background:var(--fs-ds-raised)!important;border:1px solid var(--fs-ds-border)!important;padding:9px 12px!important}',
    scope+' button.fs-ds-button[data-variant=primary]{background:var(--fs-ds-primary)!important;border-color:var(--fs-ds-accent)!important;font-weight:700!important;color:white!important}',
    scope+' button.fs-ds-button[data-variant=danger]{background:var(--fs-ds-dangerSurface)!important;border-color:var(--fs-ds-dangerBorder)!important;color:var(--fs-ds-danger)!important}',
    scope+' button.fs-ds-button[data-variant=text],'+scope+' button.fs-ds-back{background:transparent!important;border-color:transparent!important;color:var(--fs-ds-accent)!important}',
    scope+' button.fs-ds-back{width:44px;flex:0 0 44px;padding:7px!important;font-size:20px!important;line-height:1!important}',
    scope+' button.fs-ds-nav{display:flex!important;align-items:center;gap:12px;text-align:left;width:100%;min-height:64px!important;background:transparent!important;border:0!important;border-bottom:1px solid var(--fs-ds-border)!important;border-radius:0!important;padding:10px 4px!important}',
    scope+' .fs-ds-icon{width:22px;height:22px;flex:0 0 22px;color:var(--fs-ds-accent)}',
    scope+' .fs-ds-chevron{font-size:22px;color:var(--fs-ds-muted);flex:none}',
    scope+' .fs-ds-switch-row{display:flex!important;align-items:center;justify-content:space-between;gap:12px;min-height:64px;padding:10px 4px;border-bottom:1px solid var(--fs-ds-border);cursor:pointer;min-width:0}',
    scope+' input.fs-ds-switch[type=checkbox]{appearance:none!important;-webkit-appearance:none!important;box-sizing:border-box!important;flex:0 0 44px!important;width:44px!important;min-width:44px!important;height:26px!important;min-height:26px!important;padding:0!important;margin:0!important;border:1px solid #777080!important;border-radius:20px!important;background:#3d3945!important;position:relative;box-shadow:none!important;cursor:pointer}',
    scope+' input.fs-ds-switch[type=checkbox]::before{content:"";position:absolute;left:3px;top:3px;width:18px;height:18px;border-radius:50%;background:#eeeaf3;pointer-events:none}',
    scope+' input.fs-ds-switch[type=checkbox]:checked{background:var(--fs-ds-primary)!important;border-color:var(--fs-ds-accent)!important}',
    scope+' input.fs-ds-switch[type=checkbox]:checked::before{left:21px}',
    scope+' .fs-ds-field{display:grid;gap:5px;margin:10px 0;min-width:0}',
    scope+' :is(input.fs-ds-input,select.fs-ds-input){display:block!important;width:100%!important;min-width:0;min-height:var(--fs-ds-touch)!important;height:auto!important;box-sizing:border-box!important;background:var(--fs-ds-surface)!important;color:var(--fs-ds-text)!important;border:1px solid var(--fs-ds-border)!important;border-radius:var(--fs-ds-radius)!important;font:inherit!important;padding:10px!important;box-shadow:none!important}',
    scope+' .fs-ds-input::placeholder{color:var(--fs-ds-muted);opacity:1}',
    scope+' .fs-ds-disclosure{background:transparent!important;border:0!important;border-bottom:1px solid var(--fs-ds-border)!important;padding:0!important;min-width:0}',
    scope+' .fs-ds-disclosure>summary{min-height:44px!important;cursor:pointer;align-content:center;color:var(--fs-ds-accent)!important;overflow-wrap:anywhere}',
    scope+' .fs-ds-disclosure-body{padding:4px 0 12px;overflow-wrap:anywhere}',
    scope+' .fs-ds-message{padding:10px 0;overflow-wrap:anywhere;color:var(--fs-ds-muted)}',
    scope+' .fs-ds-message[data-tone=error]{color:var(--fs-ds-danger)}',
    scope+' .fs-ds-message[data-tone=warning]{color:var(--fs-ds-warning)}',
    scope+' .fs-ds-message[data-tone=success]{color:var(--fs-ds-success)}',
    scope+' :is(.fs-ds-button,.fs-ds-nav,.fs-ds-back,.fs-ds-switch,.fs-ds-input,summary):focus-visible{outline:2px solid var(--fs-ds-accent)!important;outline-offset:2px}',
    scope+' :is(button,input,select):disabled{opacity:.55!important;cursor:not-allowed!important}'
  ].join('\n');
  function node(tag,cls,text) {
    const el=doc.createElement(tag);
    if(cls)el.className=cls;
    if(text!=null)el.textContent=String(text);
    return el;
  }
  function mount(host) {
    if(!host.closest('#factionstaxx-root'))throw new Error('Design system must be mounted inside FactionStaxx');
    if(!doc.getElementById('fs-design-system-style')){
      const style=node('style');style.id='fs-design-system-style';style.textContent=css;doc.head.append(style);
    }
    host.classList.add('fs-ds');return host;
  }
  function copy(title,description) {
    const el=node('span','fs-ds-copy');el.append(node('strong','',title));
    if(description)el.append(node('small','fs-ds-description',description));
    return el;
  }
  function icon(path) {
    const ns='http://www.w3.org/2000/svg',svg=doc.createElementNS(ns,'svg'),line=doc.createElementNS(ns,'path');
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('class','fs-ds-icon');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
    line.setAttribute('d',path);line.setAttribute('fill','none');line.setAttribute('stroke','currentColor');line.setAttribute('stroke-width','1.8');line.setAttribute('stroke-linecap','round');line.setAttribute('stroke-linejoin','round');svg.append(line);return svg;
  }
  function action(label,onClick,{variant='secondary',disabled=false}={}) {
    if(!['primary','secondary','danger','text'].includes(variant))throw new Error('Unknown action variant');
    const el=node('button','fs-ds-button',label);el.type='button';el.dataset.variant=variant;el.disabled=!!disabled;
    if(onClick)el.addEventListener('click',onClick);return el;
  }
  function pageHeader(title,{onBack}={}) {
    const el=node('header','fs-ds-heading');
    if(onBack){const back=action('←',onBack,{variant:'text'});back.className='fs-ds-back';back.setAttribute('aria-label','Back');el.append(back);}
    el.append(node('h2','fs-ds-title',title));return el;
  }
  function navigationRow(title,{description='',iconPath,onClick,disabled=false}={}) {
    const el=node('button','fs-ds-nav');el.type='button';el.disabled=!!disabled;el.setAttribute('aria-label',title);
    if(iconPath)el.append(icon(iconPath));
    el.append(copy(title,description));const arrow=node('span','fs-ds-chevron','›');arrow.setAttribute('aria-hidden','true');el.append(arrow);
    if(onClick)el.addEventListener('click',onClick);return el;
  }
  function switchRow(title,{description='',checked=false,disabled=false,onChange}={}) {
    const row=node('label','fs-ds-switch-row'),input=node('input','fs-ds-switch');
    input.type='checkbox';input.setAttribute('role','switch');input.setAttribute('aria-label',title);input.checked=!!checked;input.disabled=!!disabled;
    if(onChange)input.addEventListener('change',()=>onChange(input.checked,input));
    row.append(copy(title,description),input);return {row,input};
  }
  function field(label,{type='text',value='',placeholder='',disabled=false,options,onChange}={}) {
    const row=node('label','fs-ds-field'),control=node(options?'select':'input','fs-ds-input');
    row.append(node('strong','',label));control.setAttribute('aria-label',label);control.disabled=!!disabled;
    if(options){for(const item of options){const option=node('option','',item.label);option.value=String(item.value);control.append(option);}}
    else{control.type=type;control.placeholder=placeholder;}
    control.value=String(value);if(onChange)control.addEventListener('change',()=>onChange(control.value,control));row.append(control);return {row,control};
  }
  function disclosure(title,{open=false}={}) {
    const el=node('details','fs-ds-disclosure'),body=node('div','fs-ds-disclosure-body');
    el.open=!!open;el.append(node('summary','',title),body);return {element:el,body};
  }
  function message(text,{tone='neutral'}={}) {
    const el=node('p','fs-ds-message',text);el.dataset.tone=tone;el.setAttribute('role',tone==='error'?'alert':'status');return el;
  }
  return Object.freeze({tokens,mount,action,pageHeader,navigationRow,switchRow,field,disclosure,message,sectionTitle:title=>node('h3','fs-ds-section-title',title)});
}
