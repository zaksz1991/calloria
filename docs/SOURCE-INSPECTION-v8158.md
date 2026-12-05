# Source inspection — v8.15.8

Inspected the current public repository source:

- `voice-simulator.html`: `https://github.com/zaksz1991/calloria/blob/main/voice-simulator.html`
- `styles/voice-simulator.css`: `https://github.com/zaksz1991/calloria/blob/main/styles/voice-simulator.css`
- `js/voice-simulator-workbench.js`: `https://github.com/zaksz1991/calloria/blob/main/js/voice-simulator-workbench.js`
- `vite.config.js`: `https://github.com/zaksz1991/calloria/blob/main/vite.config.js`

Confirmed page-specific elements include `.topbar`, `.topnav`, `#login-panel`, `#workspace`, `.setup-card`, `.setup-controls`, `.call-layout`, `.call-panel`, `.call-head`, `.caller-card`, `.call-controls`, `#conversation`, `.coach-panel`, `#agent-wording`, `#action-grid`, `#acw-panel`, `#score-panel`, `.history-panel` and `#history-list`.

The workbench imports the existing Supabase client and `voice-simulator-engine.js`; it calls `verifyAgentDesk`, `createCallSession`, `applyAgentAction`, `holdCall`, `resumeCall`, `moveToAfterContactWork`, `completeCall` and `buildPracticeRecord`. Existing browser speech synthesis and browser-local practice history are unchanged.

The new mobile runtime only adds accessible navigation and a coaching action sheet around the existing `#action-grid`. It does not call the API, alter authentication, send audio, record conversations, save practice results or change scoring.

This inspection is based on the public `main` branch source available at inspection time. The fixture is synthetic and reproduces the relevant DOM structure and workbench-rendered class names; it is not a copy of authenticated production data.
