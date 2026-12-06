(function () {
  'use strict';

  const CONFIG_URL = '/unity/calloria/calloria-unity-config.json';
  const ROOT_ID = 'calloria-unity6-root';
  const MAX_PIXEL_RATIO = 1.5;
  const ALLOWED_MISSIONS = new Set(['candidate-floor-orientation', 'employee-floor-orientation']);
  const ALLOWED_SIMULATION_EVENTS = new Set(['orientation_started', 'orientation_step_completed', 'orientation_completed']);
  const ALLOWED_PRACTICE_SCENARIOS = new Set(['inbound-delayed-delivery-v1', 'outbound-service-followup-v1', 'digital-support-account-access-v1', 'voice-inbound-roleplay-v1', 'qa-call-calibration-v1', 'supervisor-escalation-coaching-v1', 'workforce-planning-shift-control-v1']);
  let configPromise = null;
  let loaderPromise = null;
  let unityInstance = null;
  let mountPromise = null;
  let root = null;
  let canvas = null;
  let active = false;
  const createVoiceRuntime = window.CalloriaUnityVoiceRuntime?.createCalloriaUnityVoiceRuntime;
  const voiceRuntime = typeof createVoiceRuntime === 'function'
    ? createVoiceRuntime({
        windowRef: window,
        sendToUnity: (receiver, method, value) => {
          if (!unityInstance || !active) return;
          unityInstance.SendMessage(receiver, method, value);
        }
      })
    : Object.freeze({
        isRecognitionSupported: () => false,
        isSpeechSynthesisSupported: () => false,
        start: () => false,
        stop: () => false,
        speak: () => false,
        cancelSpeech: () => false,
        dispose: () => false
      });
  window.CalloriaUnityVoice = voiceRuntime;

  function emit(name, detail) {
    window.dispatchEvent(new CustomEvent(name, { detail: detail || {} }));
  }

  function safePath(value, key) {
    if (typeof value !== 'string' || !value.startsWith('/unity/calloria/') || value.includes('..') || value.includes('\\')) {
      throw new Error(`Invalid Unity player path: ${key}`);
    }
    return value;
  }

  async function getConfig() {
    if (!configPromise) {
      configPromise = fetch(CONFIG_URL, { cache: 'no-store', credentials: 'same-origin' })
        .then(async (response) => {
          if (!response.ok) throw new Error('Unity Web player is not installed.');
          const config = await response.json();
          if (config.schemaVersion !== 1 || !String(config.unityVersion || '').startsWith('6000.3.')) {
            throw new Error('CALLORIA requires a Unity 6.3 LTS Web player.');
          }
          if (config.buildTarget !== 'WebGL' || config.compression !== 'disabled') {
            throw new Error('CALLORIA Unity player must be an uncompressed WebGL build.');
          }
          for (const key of ['loaderUrl', 'dataUrl', 'frameworkUrl', 'codeUrl', 'streamingAssetsUrl']) safePath(config[key], key);
          return config;
        })
        .catch((error) => { configPromise = null; throw error; });
    }
    return configPromise;
  }

  async function isAvailable() {
    try {
      const config = await getConfig();
      const response = await fetch(config.loaderUrl, { method: 'HEAD', cache: 'no-store', credentials: 'same-origin' });
      return response.ok;
    } catch {
      return false;
    }
  }

  function loadLoader(config) {
    if (window.createUnityInstance) return Promise.resolve();
    if (!loaderPromise) {
      loaderPromise = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = safePath(config.loaderUrl, 'loaderUrl');
        script.async = true;
        script.onload = () => window.createUnityInstance ? resolve() : reject(new Error('Unity loader loaded without createUnityInstance.'));
        script.onerror = () => reject(new Error('Unity loader could not be downloaded.'));
        document.head.appendChild(script);
      }).catch((error) => { loaderPromise = null; throw error; });
    }
    return loaderPromise;
  }

  function ensureRoot(container) {
    if (!container || !(container instanceof Element)) throw new TypeError('A valid CALLORIA world container is required.');
    if (!root) {
      root = document.createElement('div');
      root.id = ROOT_ID;
      root.setAttribute('role', 'application');
      root.setAttribute('aria-label', 'CALLORIA Unity 6 contact-centre simulation');
      canvas = document.createElement('canvas');
      canvas.id = 'calloria-unity6-canvas';
      canvas.tabIndex = 0;
      canvas.setAttribute('aria-label', 'Interactive CALLORIA workplace');
      canvas.addEventListener('contextmenu', (event) => event.preventDefault());
      root.appendChild(canvas);
    }
    if (root.parentElement !== container) container.appendChild(root);
    root.hidden = false;
    return { root, canvas };
  }

  async function enter(options) {
    if (mountPromise) return mountPromise;
    mountPromise = (async () => {
      const config = await getConfig();
      const target = ensureRoot(options?.container || document.querySelector('#worldCanvas'));
      await loadLoader(config);
      target.root.classList.add('is-active');

      if (!unityInstance) {
        const unityConfig = {
          dataUrl: safePath(config.dataUrl, 'dataUrl'),
          frameworkUrl: safePath(config.frameworkUrl, 'frameworkUrl'),
          codeUrl: safePath(config.codeUrl, 'codeUrl'),
          streamingAssetsUrl: safePath(config.streamingAssetsUrl || '/unity/calloria/CALLORIA/StreamingAssets', 'streamingAssetsUrl'),
          companyName: config.companyName || 'RuffNeck Entertainment',
          productName: config.productName || 'CALLORIA',
          productVersion: config.productVersion || '8.20.31',
          matchWebGLToCanvasSize: true,
          devicePixelRatio: Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)
        };
        unityInstance = await window.createUnityInstance(target.canvas, unityConfig, (progress) => {
          emit('calloria:unity-progress', { progress: Math.max(0, Math.min(1, Number(progress) || 0)) });
        });
      }
      active = true;
      target.root.classList.add('is-active');
      try {
        unityInstance.SendMessage('CalloriaBridge', 'OnWebEnter');
        unityInstance.SendMessage('CalloriaBridge', 'ApplyPlayerContext', JSON.stringify(options?.player || {}));
      } catch (error) {
        console.warn('CALLORIA Unity player context could not be applied:', error);
      }
      emit('calloria:unity-ready', { unityVersion: config.unityVersion, productVersion: config.productVersion || '8.20.31' });
      target.canvas.focus({ preventScroll: true });
      return true;
    })().catch((error) => {
      active = false;
      if (root) {
        root.classList.remove('is-active');
        root.hidden = true;
      }
      console.error('CALLORIA Unity 6 failed to initialise:', error);
      throw error;
    }).finally(() => { mountPromise = null; });
    return mountPromise;
  }

  function exit() {
    voiceRuntime.dispose();
    active = false;
    if (unityInstance) {
      try { unityInstance.SendMessage('CalloriaBridge', 'OnWebExit'); } catch { /* Player may still be loading. */ }
    }
    if (root) {
      root.classList.remove('is-active');
      root.hidden = true;
    }
  }

  function onUnityMessage(raw) {
    let message;
    try { message = typeof raw === 'string' ? JSON.parse(raw) : raw; }
    catch { return false; }
    if (!message || typeof message !== 'object' || typeof message.type !== 'string') return false;
    if (message.type === 'stationSelected') {
      const stationId = Number(message.stationId);
      if (!Number.isInteger(stationId) || stationId < 1 || stationId > 20) return false;
      emit('calloria:unity-message', { type: 'stationSelected', stationId, label: String(message.label || 'CALLORIA workstation').slice(0, 80) });
      return true;
    }
    if (message.type === 'worldReady') {
      emit('calloria:unity-message', { type: 'worldReady', unityVersion: String(message.unityVersion || '').slice(0, 32) });
      return true;
    }
    if (message.type === 'simulationEvent') {
      const eventName = String(message.eventName || '');
      const missionId = String(message.missionId || '');
      const stationId = Number(message.stationId);
      const step = Number(message.step);
      const total = Number(message.total);
      if (!ALLOWED_SIMULATION_EVENTS.has(eventName) || !ALLOWED_MISSIONS.has(missionId)) return false;
      if (!Number.isInteger(stationId) || stationId < 1 || stationId > 20) return false;
      if (!Number.isInteger(step) || !Number.isInteger(total) || total < 1 || total > 10 || step < 0 || step > total) return false;
      emit('calloria:unity-message', {
        type: 'simulationEvent', event: eventName, missionId, stationId, step, total,
        completed: message.completed === true
      });
      return true;
    }
    if (message.type === 'practiceCompleted') {
      const scenarioId = String(message.scenarioId || '');
      const score = Number(message.score);
      const maxScore = Number(message.maxScore);
      const passed = message.passed === true;
      if (!ALLOWED_PRACTICE_SCENARIOS.has(scenarioId)) return false;
      if (!Number.isInteger(score) || score < 0 || score > 100 || maxScore !== 100) return false;
      if (passed !== (score >= 75)) return false;
      emit('calloria:unity-message', {
        type: 'practiceCompleted', scenarioId, score, maxScore,
        passed, authority: 'session-only-practice-feedback'
      });
      return true;
    }
    return false;
  }

  async function dispose() {
    voiceRuntime.dispose();
    active = false;
    if (unityInstance) {
      const instance = unityInstance;
      unityInstance = null;
      try { await instance.Quit(); } catch { /* A closing page may already have torn down WebGL. */ }
    }
    root?.remove();
    root = null;
    canvas = null;
    configPromise = null;
    loaderPromise = null;
    mountPromise = null;
  }

  window.CalloriaUnity6 = Object.freeze({
    isAvailable,
    enter,
    exit,
    dispose,
    onUnityMessage,
    getStatus: () => Object.freeze({ active, loaded: Boolean(unityInstance), mounted: Boolean(root) })
  });

  window.addEventListener('pagehide', () => { void dispose(); }, { once: true });
})();
