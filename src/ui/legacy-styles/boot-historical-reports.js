// Historical report styles: isolated from live war and Torn native tables.
style.textContent+=`
#factionstaxx-root .fs-history-report{padding:7px!important;min-width:0;color:#e8f6ff!important;overflow:hidden}
#factionstaxx-root .fs-history-report h3{font-size:15px!important;line-height:1.3;color:#f0f9ff!important;margin:12px 0 7px!important}
#factionstaxx-root .fs-history-report h4{font-size:14px!important;color:#f0f9ff!important;margin:6px 0!important}
#factionstaxx-root .fs-history-report .sx-caption,#factionstaxx-root .fs-history-report small{color:#b4c8db!important;font-size:11px!important;line-height:1.45}
#factionstaxx-root .fs-history-report>summary{font-size:14px!important;color:#e8f6ff!important;font-weight:700}
#factionstaxx-root .fs-history-toolbar,#factionstaxx-root .fs-history-controls{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;padding:6px 0}
#factionstaxx-root .fs-history-controls{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
#factionstaxx-root .fs-history-controls :is(input,select),#factionstaxx-root .fs-history-toolbar select{width:100%!important;min-width:0;font-size:13px!important;color:#e8f6ff!important;background:#24232b!important}
#factionstaxx-root .fs-history-tabs{display:flex;flex-wrap:wrap;gap:5px;margin:10px 0 5px}
#factionstaxx-root .fs-history-tabs button{flex:1 1 22%;min-width:0;min-height:36px!important;font-size:12px!important;padding:5px!important;white-space:normal!important;color:#dbeafe!important;border:1px solid #45404f!important;background:#24232b!important}
#factionstaxx-root .fs-history-tabs button[aria-pressed=true]{background:#322744!important;color:#fff!important;border-color:#b5a0fa!important}
#factionstaxx-root .fs-history-kpis{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin:8px 0}
#factionstaxx-root .fs-history-kpis .fs-metric-card{padding:8px 6px!important;border:1px solid #45404f!important;background:#19191f!important;text-align:center}
#factionstaxx-root .fs-history-kpis .sx-number{display:block;font-size:19px!important;line-height:1.25}
#factionstaxx-root .fs-history-import,#factionstaxx-root .fs-history-method{border:1px solid #45404f;border-radius:7px;padding:6px 8px;margin:6px 0;background:#19191f}
#factionstaxx-root .fs-history-import>summary{display:flex;align-items:center;justify-content:space-between;gap:6px;cursor:pointer;color:#e8f6ff!important}
#factionstaxx-root .fs-history-import-count{color:#7dd3fc!important;font-size:12px;font-weight:700}
#factionstaxx-root .fs-history-method>summary{color:#b4c8db!important;font-size:12px!important;cursor:pointer}
#factionstaxx-root .fs-history-scroll{max-width:100%;min-width:0;overflow-x:auto;border:1px solid #45404f;border-radius:7px;overscroll-behavior-x:contain}
#factionstaxx-root .fs-history-table{border-collapse:separate!important;border-spacing:0!important;table-layout:auto!important;width:100%!important;color:#e8f6ff!important;font-size:12px!important;font-variant-numeric:tabular-nums}
#factionstaxx-root .fs-history-table :is(td,th){padding:7px 6px!important;white-space:nowrap;text-align:right!important;line-height:1.35!important;color:#edf5ff!important;background:#19191f!important;border:0!important;border-bottom:1px solid #45404f!important;text-shadow:none!important;font-size:12px!important;vertical-align:middle!important}
#factionstaxx-root .fs-history-table thead th{background:#24232b!important;color:#f0f9ff!important;font-size:11px!important;font-weight:750!important}
#factionstaxx-root .fs-history-table tbody tr:nth-child(even) td{background:#24232b!important}
#factionstaxx-root .fs-history-table :is(td,th):first-child{max-width:120px;white-space:normal;overflow-wrap:anywhere;position:sticky;left:0;z-index:1;text-align:left!important;box-shadow:1px 0 0 #36526c}
#factionstaxx-root .fs-history-table [data-tone=positive]{color:#86efac!important}
#factionstaxx-root .fs-history-table [data-tone=negative]{color:#fda4af!important}
#factionstaxx-root .fs-history-table [data-tone=unknown]{color:#aab9cb!important}
#factionstaxx-root .fs-history-name{display:block!important;max-width:112px!important;min-width:0!important;min-height:30px!important;padding:3px 4px!important;border:0!important;background:transparent!important;color:#e8f6ff!important;font-size:12px!important;font-weight:700!important;white-space:normal!important;overflow-wrap:anywhere!important;text-align:left!important}
#factionstaxx-root .fs-history-timeline-cell{min-width:52px!important;min-height:30px!important;padding:4px!important;color:#f0f9ff!important;font-size:12px!important;font-weight:650!important}
#factionstaxx-root .fs-history-timeline-unknown{background:transparent!important;border-color:#45404f!important;color:#aab9cb!important}\n#factionstaxx-root .fs-history-detail:empty{display:none}
#factionstaxx-root .fs-history-detail-head,#factionstaxx-root .fs-history-war-head{display:flex;justify-content:space-between;align-items:center;gap:6px}
#factionstaxx-root .fs-history-war-row{padding:9px 8px;margin:5px 0;border:1px solid #45404f;border-radius:8px;background:#19191f;color:#edf5ff!important}
#factionstaxx-root .fs-history-war-row>.sx-caption{display:inline-block;margin-right:9px}
#factionstaxx-root .fs-history-war-score{font-size:18px!important;font-weight:800;color:#f0f9ff!important;display:flex;align-items:center;justify-content:space-between;gap:6px;margin:4px 0}
#factionstaxx-root .fs-history-win,#factionstaxx-root .fs-history-loss{font-size:11px;font-weight:800;border-radius:4px;padding:3px 6px}
#factionstaxx-root .fs-history-win{background:#14532d;color:#bbf7d0!important}
#factionstaxx-root .fs-history-loss{background:#7f1d1d;color:#fecaca!important}
`;
