const fsSettingsNav=make('nav',null,identityBox,'fs-settings-jump');fsSettingsNav.setAttribute('aria-label','Settings sections');identityBox.insertBefore(fsSettingsNav,fsDisplaySettings);
const fsSettingsNavigation=fsCreateNavigationComponents(document);fsSettingsNavigation.mount(fsSettingsNav);
const fsSettingsNavLabel=make('p','Settings categories',null,'fs-settings-index-label');identityBox.insertBefore(fsSettingsNavLabel,fsSettingsNav);
