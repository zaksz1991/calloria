const TARGET = /[\/]js[\/]production-world\.js(?:\?.*)?$/;
const MARKER = 'CALLORIA v8.19.3 touch look sensitivity';

const STATE_ANCHOR = 'const touchMove = { x: 0, y: 0, pointerId: null, sprinting: false };';
const YAW_ANCHOR = 'player.yaw -= dx * (coarsePointer ? 0.0045 : 0.0038);';
const PITCH_ANCHOR = 'player.pitch = clamp(player.pitch - dy * 0.0030, -0.68, 0.42);';
const CORE_IMPORT = "import { getTouchLookGain } from './calloria-gameplay-look-sensitivity-core-v8193.mjs';";

function count(source, value) {
  return source.split(value).length - 1;
}

export function transformGameplayTouchLook(source) {
  if (typeof source !== 'string') throw new TypeError('CALLORIA touch-look transform requires source text.');
  if (source.includes(MARKER)) return source;

  const anchors = [STATE_ANCHOR, YAW_ANCHOR, PITCH_ANCHOR];
  const counts = anchors.map((anchor) => count(source, anchor));
  if (counts.some((value) => value !== 1)) {
    throw new Error(`CALLORIA v8.19.3 touch-look transform refused to patch production-world.js: expected anchors exactly once; found ${counts.join(', ')}.`);
  }

  let result = source.replace(
    STATE_ANCHOR,
    `${STATE_ANCHOR}\n  // ${MARKER}\n  const readCalloriaTouchLookGain = () => coarsePointer\n    ? getTouchLookGain(document.documentElement?.dataset?.calloriaTouchLookPreset)\n    : 1;`
  );
  result = result.replace(YAW_ANCHOR, 'player.yaw -= dx * (coarsePointer ? 0.0045 : 0.0038) * readCalloriaTouchLookGain();');
  result = result.replace(PITCH_ANCHOR, 'player.pitch = clamp(player.pitch - dy * 0.0030 * readCalloriaTouchLookGain(), -0.68, 0.42);');
  return `${CORE_IMPORT}\n${result}`;
}

export function calloriaGameplayTouchLookPlugin() {
  return {
    name: 'calloria-gameplay-touch-look-v8193',
    enforce: 'post',
    transform(source, id) {
      const cleanId = String(id || '').split('?')[0];
      if (!TARGET.test(cleanId.replace(/\\/g, '/'))) return null;
      return { code: transformGameplayTouchLook(source), map: null };
    }
  };
}
