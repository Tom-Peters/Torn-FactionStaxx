const NAV_ICON_PATHS={nav_back:'M19 12H5 M12 5l-7 7 7 7',nav_home:'M3 10l9-7 9 7v10H3z M9 20v-6h6v6',nav_bell:'M5 17h14l-2-3V9a5 5 0 00-10 0v5z M10 21h4',my_oc:'M4 4h16v16H4z M8 12l3 3 5-6',seasonal:'M3 8h18v4H3z M5 12v9h14v-9 M12 8v13 M12 8C5 8 5 2 9 3c2 0 3 3 3 5 M12 8c7 0 7-6 3-5-2 0-3 3-3 5',competitions:'M8 21h8 M12 17v4 M7 3h10v8a5 5 0 01-10 0z M7 5H3v3a4 4 0 004 4 M17 5h4v3a4 4 0 01-4 4',circle_home:'M3 10l9-7 9 7v10H3z M9 20v-6h6v6',manage_faction:'M3 5h18v14H3z M3 10h18 M10 10v9',stats_all:'M3 20v-4a4 4 0 014-4h2a4 4 0 014 4v4 M8 9a3 3 0 100-6 3 3 0 000 6 M16 12a4 4 0 014 4v4 M16 3a3 3 0 010 6',circle_member:'M12 11a4 4 0 100-8 4 4 0 000 8 M4 21v-3a6 6 0 016-6h4a6 6 0 016 6v3',circle_summary:'M5 3h10l4 4v14H5z M8 12h8 M8 16h8',circle_development:'M3 20V4 M3 20h18 M6 15l5-5 4 2 6-8',circle_resources:'M3 7l9-4 9 4v12l-9 3-9-3z M3 7l9 4 9-4 M12 11v11',circle_oc:'M4 4h16v16H4z M8 12l3 3 5-6',objectives:'M5 4h14v16H5z M8 11l2 2 5-5 M8 16h8',personal:'M3 12h4l3-7 4 14 3-7h4',development:'M3 20h18 M5 17l5-5 4 2 6-9',leaderboard:'M3 20v-7h5v7 M9 20V5h6v15 M16 20V9h5v11',reports:'M12 3v18 M3 12h18 M12 5a7 7 0 100 14 7 7 0 000-14',case_management:'M4 6h16v15H4z M8 6V3h8v3 M8 12h8 M8 16h6'};
// Shared SVG factory: keep path, stroke weight, label order and decorative semantics.
function fsStrokeIcon(path,classes,weight){
 const ns='http://www.w3.org/2000/svg',icon=document.createElementNS(ns,'svg'),line=document.createElementNS(ns,'path');
 icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');icon.setAttribute('class',classes);
 line.setAttribute('d',path);line.setAttribute('fill','none');line.setAttribute('stroke','currentColor');line.setAttribute('stroke-width',weight);line.setAttribute('stroke-linecap','round');line.setAttribute('stroke-linejoin','round');icon.append(line);return icon;
}
function addNavigationIcon(buttonNode,key,label){const path=NAV_ICON_PATHS[key];if(!path)return;buttonNode.replaceChildren();buttonNode.append(fsStrokeIcon(path,'fs-nav-icon','1.7'));make('span',label,buttonNode,'fs-nav-label');}
const FS_CONTROL_ICON_PATHS={dashboard:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',war:'M3 3l14 14 M3 3v5l5-5 M21 3L7 17 M21 3v5l-5-5 M14 14l6 6 M4 20l6-6 M16 20l4-4 M4 16l4 4',refresh:'M20 7v5h-5 M4 17v-5h5 M5 8a8 8 0 0114-2l1 6 M19 16a8 8 0 01-14 2l-1-6',search:'M10 17a7 7 0 100-14 7 7 0 000 14 M15 15l6 6',empty:'M4 5h16v14H4z M4 12h5l2 3h2l2-3h5',filter:'M4 5h16l-6 7v6l-4 2v-8z',chart:'M4 4v16h16 M8 15l4-5 4 3 4-6',reset:'M4 11a8 8 0 118 9 M4 4v7h7',back:'M19 12H5 M11 6l-6 6 6 6',display:'M3 4h18v12H3z M8 20h8 M12 16v4',account:'M12 11a4 4 0 100-8 4 4 0 000 8 M4 21v-2a8 8 0 0116 0v2',shield:'M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6z M9 12l2 2 4-4',bell:'M18 8a6 6 0 00-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9 M10 21h4',storage:'M4 5h16v14H4z M4 12h16 M7 8h1 M7 15h1'};
function fsControlIcon(host,key){const path=FS_CONTROL_ICON_PATHS[key];if(!path)return;host.prepend(fsStrokeIcon(path,'fs-control-icon','1.8'));}

// Preserve native disclosure semantics; return a dedicated label for live count updates.
function fsDecorateDisclosure(details,key){
 const summary=details.querySelector(':scope > summary'),label=summary.textContent;
 summary.replaceChildren();summary.classList.add('fs-disclosure-trigger');fsControlIcon(summary,key);
 return make('span',label,summary,'fs-disclosure-copy');
}
