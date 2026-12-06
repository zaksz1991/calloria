/**
 * Browser voice adapter for the CALLORIA Unity Web player.
 * Uses browser-native speech APIs only. No recording, transcript persistence,
 * network fetch, or external service integration is performed by this module.
 * SpeechRecognition may itself use browser/provider infrastructure; the UI
 * explicitly discloses that before microphone use.
 */
export function createCalloriaUnityVoiceRuntime({
  windowRef = globalThis.window,
  sendToUnity = () => {}
} = {}) {
  let recognition = null;
  let receiver = '';
  let utterance = null;

  const cleanReceiver = value => String(value || '').trim().slice(0, 80);
  const send = (method, value = '') => {
    if (!receiver) return;
    try { sendToUnity(receiver, method, String(value ?? '').slice(0, 800)); }
    catch { /* A player can be closing while a browser speech event arrives. */ }
  };
  const recognitionConstructor = () => windowRef?.SpeechRecognition || windowRef?.webkitSpeechRecognition || null;
  const isRecognitionSupported = () => typeof recognitionConstructor() === 'function';
  const isSpeechSynthesisSupported = () => Boolean(
    windowRef?.speechSynthesis && typeof windowRef?.SpeechSynthesisUtterance === 'function'
  );

  function stop() {
    const current = recognition;
    recognition = null;
    if (current) {
      current.onresult = null;
      current.onerror = null;
      current.onend = null;
      try { current.stop(); } catch { try { current.abort(); } catch { /* already stopped */ } }
    }
    send('OnVoiceStatus', 'ready');
    return Boolean(current);
  }

  function cancelSpeech() {
    const wasSpeaking = Boolean(utterance);
    utterance = null;
    try { windowRef?.speechSynthesis?.cancel?.(); } catch { /* Browser speech may be closing. */ }
    return wasSpeaking;
  }

  function start(gameObjectName, language) {
    const safeReceiver = cleanReceiver(gameObjectName);
    if (!safeReceiver) return false;
    receiver = safeReceiver;
    cancelSpeech();
    stop();

    const Recognition = recognitionConstructor();
    if (typeof Recognition !== 'function') {
      send('OnVoiceStatus', 'not-supported');
      return false;
    }

    let current;
    try { current = new Recognition(); }
    catch {
      send('OnVoiceStatus', 'not-supported');
      return false;
    }

    current.lang = String(language || windowRef.CALLORIA_SPEECH_LANG || 'en-NG').slice(0, 16);
    current.continuous = false;
    current.interimResults = false;
    current.maxAlternatives = 1;
    recognition = current;

    current.onstart = () => {
      if (recognition === current) send('OnVoiceStatus', 'listening');
    };
    let errorReported = false;
    current.onresult = event => {
      if (recognition !== current) return;
      const raw = event?.results?.[0]?.[0]?.transcript;
      const transcript = String(raw || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 600);
      if (transcript) send('OnVoiceTranscript', transcript);
      else send('OnVoiceStatus', 'no-speech');
    };
    current.onerror = event => {
      if (recognition !== current) return;
      const code = String(event?.error || 'unknown');
      const mapped = code === 'not-allowed' || code === 'service-not-allowed'
        ? 'permission-denied'
        : ['no-speech', 'audio-capture', 'network', 'aborted'].includes(code) ? code : 'voice-error';
      errorReported = true;
      send('OnVoiceStatus', mapped);
    };
    current.onend = () => {
      if (recognition === current) recognition = null;
      if (!errorReported) send('OnVoiceStatus', 'ready');
    };

    try {
      current.start();
      return true;
    } catch (error) {
      recognition = null;
      const code = String(error?.name || '');
      send('OnVoiceStatus', code === 'NotAllowedError' ? 'permission-denied' : 'voice-error');
      return false;
    }
  }

  function speak(gameObjectName, text) {
    const safeReceiver = cleanReceiver(gameObjectName);
    const safeText = String(text || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 420);
    if (!safeReceiver || !safeText || !isSpeechSynthesisSupported()) return false;
    receiver = safeReceiver;
    stop();
    cancelSpeech();

    let current;
    try { current = new windowRef.SpeechSynthesisUtterance(safeText); }
    catch { send('OnVoiceStatus', 'speech-unavailable'); return false; }
    current.lang = String(windowRef.CALLORIA_SPEECH_LANG || 'en-NG').slice(0, 16);
    current.rate = 0.96;
    current.pitch = 1;
    current.volume = 1;
    current.onend = () => {
      if (utterance === current) utterance = null;
      send('OnVoiceStatus', 'ready');
    };
    current.onerror = () => {
      if (utterance === current) utterance = null;
      send('OnVoiceStatus', 'speech-unavailable');
    };
    utterance = current;
    try {
      windowRef.speechSynthesis.speak(current);
      send('OnVoiceStatus', 'speaking');
      return true;
    } catch {
      utterance = null;
      send('OnVoiceStatus', 'speech-unavailable');
      return false;
    }
  }

  function dispose() {
    stop();
    cancelSpeech();
    receiver = '';
  }

  return Object.freeze({
    isRecognitionSupported,
    isSpeechSynthesisSupported,
    start,
    stop,
    speak,
    cancelSpeech,
    dispose,
    getStatus: () => Object.freeze({ listening: Boolean(recognition), speaking: Boolean(utterance), receiver })
  });
}

if (typeof window !== 'undefined') {
  window.CalloriaUnityVoiceRuntime = Object.freeze({ createCalloriaUnityVoiceRuntime });
}
