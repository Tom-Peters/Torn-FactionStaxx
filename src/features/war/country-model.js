 const fsCountryPatterns=[['Argentina',/\bArgentina\b/i],['Canada',/\bCanada\b/i],['Cayman Islands',/\b(?:Cayman Islands|Caymans?)\b/i],['China',/\bChina\b/i],['Hawaii',/\bHawaii\b/i],['Japan',/\bJapan\b/i],['Mexico',/\bMexico\b/i],['South Africa',/\bSouth Africa\b/i],['Switzerland',/\bSwitzerland\b/i],['United Kingdom',/\b(?:United Kingdom|Great Britain|UK)\b/i],['UAE',/\b(?:United Arab Emirates|UAE)\b/i],['Torn',/\b(?:Torn City|Torn)\b/i]];
 function fsCountryName(text){return fsCountryPatterns.find(([,re])=>re.test(String(text||'')))?.[0]||null;}
 function fsCountryInStatus(value){
  for(const part of String(value||'').split(/\b(?:in|at|abroad(?:\s+in)?)\s+(?:the\s+)?/i).slice(1)){
   const text=part.trim();for(const [country,pattern] of fsCountryPatterns){const m=text.match(pattern);if(m&&m.index===0)return country;}
  }return null;
 }
 function fsNativePlace(p){
  if(!p)return {country:'Unknown',phase:'unknown'};
  const desc=[p.description,p.details].filter(Boolean).join(' ').trim(),loc=fsCountryName(p.location),dest=fsCountryName(p.destination);
  if(p.status==='away'){
   if(/\b(?:returning from|flying back|flight back|back to torn)\b/i.test(desc))return {country:'Torn',phase:'flight'};
   const to=desc.match(/\bto\s+([^.,;|]+)/i),country=dest||fsCountryName(to?.[1]);
   if(country)return {country,phase:'flight'};
   if(/^abroad$/i.test(p.rawState)){const place=loc||fsCountryName(desc);if(place)return {country:place,phase:'present'};}
   return {country:'Unknown',phase:'unknown-travel'};
  }
  if(p.status==='hospital'){
   const m=desc.match(/\b(?:in|at)\s+(?:(?:a|an|the)\s+)?(Argentinian|Argentine|Canadian|Cayman(?:ian| Islands)?|Chinese|Emirati|Hawaiian|Japanese|Mexican|South African|Swiss|British|UK|United Kingdom|UAE|United Arab Emirates|Torn(?: City)?)\s+(?:hospital|clinic|medical\s+cent(?:er|re))\b/i);
   const aliases={'argentinian':'Argentina','argentine':'Argentina','canadian':'Canada','cayman':'Cayman Islands','caymanian':'Cayman Islands','cayman islands':'Cayman Islands','chinese':'China','emirati':'UAE','hawaiian':'Hawaii','japanese':'Japan','mexican':'Mexico','south african':'South Africa','swiss':'Switzerland','british':'United Kingdom'};
   const country=m?(aliases[m[1].toLowerCase()]||fsCountryName(m[1])):null;
   const where=country||fsCountryInStatus(desc)||loc;if(where)return {country:where,phase:'present'};
   if(/\b(?:in|at)\s+(?:the\s+)?hospital\b/i.test(desc))return {country:'Torn',phase:'present'};
   return {country:'Unknown',phase:'unknown-hospital'};
  }
  return {country:loc||(p.status==='ready'?'Torn':'Unknown'),phase:p.status==='ready'?'present':'unknown'};
 }
 function fsClearCountryHeadings(list){for(const h of list.querySelectorAll(':scope > .fsnw-country-heading'))h.remove();}
