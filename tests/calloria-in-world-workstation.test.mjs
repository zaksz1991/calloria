import test from 'node:test';
import assert from 'node:assert/strict';
import {
  __workstationExperienceTest as workstation,
  calloriaWorkstationExperiencePlugin
} from '../build/calloria-workstation-experience-plugin.mjs';
import { __calloriaThirdPersonV704Test as thirdPerson } from '../build/calloria-third-person-player-plugin.mjs';

const mainFixture = `
function exit3dFloor(){ close3dStationPanel();productionWorld?.exit();document.body.classList.remove('calloria-game-playing'); }
function open3dWorkView(view){
  close3dStationPanel();
  document.body.classList.remove('calloria-game-launch','calloria-game-playing');
  if(view==='recruitment'){
    exit3dFloor();state.currentView='overview';renderView();document.querySelector('.content-wrap')?.scrollIntoView({behavior:'smooth',block:'start'});return;
  }
  if(!state.hired){toast('Complete recruitment and accept an employment offer before handling customer interactions.','warning');return;}
  if((view==='inbound'||view==='outbound'||view==='digital')&&!state.shiftActive)startShift();
  state.currentView=view;
  saveState();
  ${workstation.OPERATION_EVENT}
  exit3dFloor();
  renderView();
  document.querySelector('.content-wrap')?.scrollIntoView({behavior:'smooth',block:'start'});
}
function handleAction(action,event={}){
 switch(action){ ${workstation.RETURN_ACTION} }
}
`;
const avatarFixture = `
const CLIP_PATTERNS = Object.freeze({ idle: /idle|stand|standing|rest|breath|listen/i, walk: /walk|walking|locomotion|move/i, run: /run|running|sprint/i });
const runClip = findClip(clips, CLIP_PATTERNS.run);
update({ x = 0, z = 0, yaw = 0, moving = false, sprinting = false, delta = 0 } = {}) {
  if (!visible) return;
  if (mixer) {
    const desired = moving ? (sprinting && runClip ? runClip : walkClip || runClip || idleClip) : (idleClip || (walkClip ? null : clips[0]));
    if (desired) setClip(desired);
  }
}
const status = { hasRun: Boolean(runClip) };
`;
const worldFixture = `
${thirdPerson.RENDER_READY}
    updatePlayer(delta);
${thirdPerson.CURRENT_DISPOSE}
${thirdPerson.IMMERSIVE_CALLBACK}
`;
const context = { error(message) { throw new Error(message); } };

test('operations open from the in-world workstation without exiting the workplace for active work', () => {
  const result = workstation.transformMain(context, mainFixture).code;
  assert.match(result, /calloria-game-operation/);
  assert.match(result, /renderView\(\);/);
  assert.doesNotMatch(result, /calloria:game-operation-selected[\s\S]*?exit3dFloor\(\);[\s\S]*?renderView\(\);/);
  assert.match(result, /calloria:workstation-resumed/);
});

test('recruitment route retains the full-page entry flow', () => {
  const result = workstation.transformMain(context, mainFixture).code;
  const recruitment = result.slice(result.indexOf("if(view==='recruitment')"), result.indexOf('if(!state.hired)'));
  assert.match(recruitment, /exit3dFloor\(\)/);
  assert.doesNotMatch(recruitment, /calloria-game-operation/);
});

test('avatar source can expose real work and talk clip semantics when those clips exist', () => {
  const result = workstation.transformAvatar(context, avatarFixture).code;
  assert.match(result, /work: \/sit\|sitting\|seated\|typing/);
  assert.match(result, /talk: \/talk\|talking\|speak/);
  assert.match(result, /activity = 'idle'/);
  assert.match(result, /hasWork: Boolean\(workClip\)/);
  assert.match(result, /hasTalk: Boolean\(talkClip\)/);
});

test('workstation overlay exposes app controls on desktop and mobile', () => {
  assert.match(workstation.WORKSTATION_CSS, /content-wrap \{[\s\S]*display:flex!important/);
  assert.match(workstation.WORKSTATION_CSS, /@media \(max-width:760px\)/);
  assert.match(workstation.WORKSTATION_CSS, /touch-controls \{ display:none!important/);
  const html = calloriaWorkstationExperiencePlugin().transformIndexHtml('<html><head></head><body></body></html>');
  assert.match(html, /CALLORIA_IN_WORLD_WORKSTATION_CSS_V25/);
});

test('third-person player pauses movement while the operations console is open', () => {
  const result = thirdPerson.transformWorld(context, worldFixture).code;
  assert.match(result, /calloriaWorkstationBusy/);
  assert.match(result, /calloria:game-call-connected/);
  assert.match(result, /calloria:game-case-saved/);
  assert.match(result, /calloria:workstation-resumed/);
  assert.match(result, /if \(operationMode\) calloriaClearMovement\(\);\s*else updatePlayer\(delta\);/);
  assert.match(result, /activity: operationMode \? calloriaPlayerActivity/);
  assert.match(result, /removeEventListener\('calloria:game-operation-selected'/);
});
