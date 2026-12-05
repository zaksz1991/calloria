# Mobile route selector map — v8.14.2

Selectors are based on the inspected current public source, not guessed route names.

| Area | Root / actual classes targeted | Change |
|---|---|---|
| Main simulator | `.app-shell.calloria-shell`, `.sidebar`, `.nav-item[data-view]`, `.main-area`, `.content-wrap` | Five primary bottom actions plus an expanded More drawer using the original nav buttons. |
| Assessment | `body.calloria-assessment-mode`, `.assessment-layout`, `.assessment-workspace`, `.assessment-footer`, `.test-navigation` | Single-column assessment, sticky action area and keyboard-safe spacing. |
| 3D world | `body.calloria-game-playing`, `.touch-controls`, `.touch-joystick`, `.touch-game-button`, `.station-panel` | Preserve touch controls, reduce landscape footprint and bound station panel. |
| Agent Desk | `.desk-shell`, `.topbar`, `.topnav`, `.workspace-heading`, `.metric-row`, `.desk-grid`, `.queue-panel`, `.interaction-panel`, `.tools-panel` | Responsive header menu, two-up metrics and ordered one-column agent work panels. |
| Performance & Career | `.perf-shell`, `.perf-topbar`, `.perf-nav`, `.perf-heading`, `.perf-metrics`, `.perf-columns`, `.career-actions`, `.table-wrap` | Stacked career/review panels, readable metrics and local table scrolling. |
| Workforce | `.wfm-shell`, `.wfm-topbar`, `.wfm-nav`, `.wfm-heading`, `.wfm-metrics`, `.wfm-grid`, `.activity-buttons`, `.shift-actions` | Stacked shift workspace, two-up activity choices and full-width actions. |
| Customer Care | `.care-shell`, `.care-header`, `.header-meta`, `.care-layout`, `.portfolio-panel`, `.assistant-panel`, `.platform-list`, `.topic-grid` | Product/service panel above assistant conversation; responsive menu and topic chips. |
| Other multi-page workspaces | `.main`, `.page-content`, `.workspace-body`, `.queue-workspace`, `.message-workspace`, `.case-layout`, `.voice-grid`, `.knowledge-grid`, `.support-grid`, `.routing-grid`, `.dashboard-grid` | Shared one-column phone rules, internal table scroll and full-width forms. |

The shared plugin injects the stylesheet/runtime into each configured HTML entry. The runtime labels the route using the current pathname, installs header navigation drawers, wraps late-arriving tables, records visual viewport/keyboard dimensions and optionally exposes an overflow audit panel when `?mobileaudit=1` is present.
