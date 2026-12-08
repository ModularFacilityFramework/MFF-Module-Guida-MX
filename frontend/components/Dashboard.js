// This module's top-level content - the component actually passed to
// registerDashboardTab/registerMenuPage in frontend/index.js. Renders inside
// core's own Dashboard content wrapper (registerDashboardTab case) or inside
// the persistent shell (registerMenuPage case) - either way core already
// applies the outer page padding/background, so this component starts
// directly with its own sub-tab bar, no full-page wrapper of its own and no
// page heading (the tab already names the page). Colours are core's CSS
// variables only, never hex, so dark mode comes for free - see
// docs/MFF-Core_module-ui-guide.md, "Theme and layout" and "Colours".
//
// Add a new tab here for every real page/section this module grows.
// Who may open this module is decided by core's Access page alone; this
// module keeps no access setting of its own (core answers 404 to its API
// and hides the module for anyone without access).
import React from 'react';
import manifest from '../../module.manifest.json';
import OverviewTab from './OverviewTab';

const TABS = [
  { key: 'overview', label: 'Overview', component: OverviewTab }
];

// Every tab key a user could have saved as their selected tab. Passed to
// usePageState as its `validate` list, so a saved value that is no longer a
// real tab (a tab removed from this module later) silently becomes the
// default instead of an error.
const ALL_TAB_KEYS = TABS.map(t => t.key);

// Sub-tab bar, same rules as core's own tab row (ui-guide, "Recurring layout
// patterns"). Core already pads the page by 8 px, so there is no padding or
// card of our own around the content, only a small gap under the bar.
const tabBarStyle = {
  display: 'flex',
  borderBottom: '1px solid var(--line)',
  marginBottom: 'var(--page-padding)',
  backgroundColor: 'var(--surface-alt)'
};

function tabStyle(isActive) {
  return {
    padding: '6px 14px',
    cursor: 'pointer',
    backgroundColor: isActive ? 'var(--surface)' : 'transparent',
    borderBottom: isActive ? '2px solid var(--brand)' : '2px solid transparent',
    color: isActive ? 'var(--brand)' : 'var(--ink)',
    fontWeight: isActive ? 600 : 'normal',
    fontSize: '13px'
  };
}

const emptyStyle = { textAlign: 'center', padding: '20px', color: 'var(--ink-muted)' };
const helpIconStyle = { marginLeft: 'auto', alignSelf: 'center', padding: '0 8px' };

// Which help page (docs/help/<module id>/) a "?" in the tab bar opens for
// each inner tab. The Overview inner tab is described on the page named after
// the registered tab key; the module overview is a separate page.
const HELP_PAGES = {
  overview: { page: manifest.id, anchor: 'the-tab' }
};

function Dashboard({ coreApi }) {
  const { usePageState } = coreApi;
  // Core's Access page decides which of this module's declared pages
  // (module.manifest.json "pages") the user has. pages is null while unknown
  // or on a core without page access: then every tab shows.
  const moduleAccess = coreApi.useModuleAccess ? coreApi.useModuleAccess(manifest.id) : null;
  const pages = moduleAccess && Array.isArray(moduleAccess.pages) ? moduleAccess.pages : null;
  const tabs = pages ? TABS.filter(t => pages.includes(t.key)) : TABS;
  // Core >= 0.1.303; an older core has no help, so draw nothing.
  const HelpIcon = (coreApi.ui && coreApi.ui.HelpIcon) || (() => null);

  // The selected tab is remembered per user (survives leaving the page, a
  // reload and a logout) - see "usePageState" in docs/MFF-Core_module-core-api.md.
  // Key shape: <moduleId>.<page>.<what>. A saved key that is no longer a tab
  // falls back to the first tab without an error.
  const [activeTab, setActiveTab] = usePageState(`${manifest.id}.dashboard.tab`, 'overview', ALL_TAB_KEYS);

  const currentTab = tabs.find(t => t.key === activeTab) || tabs[0];
  if (!currentTab) return <div style={emptyStyle}>You have no access to any part of guida-MX. Ask the facility staff.</div>;
  const ActiveComponent = currentTab.component;
  const help = HELP_PAGES[currentTab.key];

  return (
    <div>
      <div style={tabBarStyle}>
        {tabs.map(tab => (
          <div
            key={tab.key}
            style={tabStyle(tab.key === currentTab.key)}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </div>
        ))}
        {help && (
          <div style={helpIconStyle}>
            <HelpIcon module={manifest.id} page={help.page} anchor={help.anchor} label={currentTab.label} />
          </div>
        )}
      </div>
      <ActiveComponent coreApi={coreApi} />
    </div>
  );
}

export default Dashboard;
