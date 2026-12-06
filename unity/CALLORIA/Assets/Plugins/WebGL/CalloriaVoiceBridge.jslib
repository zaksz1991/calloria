mergeInto(LibraryManager.library, {
  CalloriaVoiceSupported: function () {
    return (window.CalloriaUnityVoice && window.CalloriaUnityVoice.isRecognitionSupported()) ? 1 : 0;
  },
  CalloriaVoiceStart: function (receiverPtr) {
    var receiver = UTF8ToString(receiverPtr);
    return (window.CalloriaUnityVoice && window.CalloriaUnityVoice.start(receiver)) ? 1 : 0;
  },
  CalloriaVoiceStop: function () {
    if (window.CalloriaUnityVoice) window.CalloriaUnityVoice.stop();
  },
  CalloriaVoiceSpeak: function (receiverPtr, textPtr) {
    var receiver = UTF8ToString(receiverPtr);
    var text = UTF8ToString(textPtr);
    return (window.CalloriaUnityVoice && window.CalloriaUnityVoice.speak(receiver, text)) ? 1 : 0;
  },
  CalloriaVoiceCancelSpeech: function () {
    if (window.CalloriaUnityVoice) window.CalloriaUnityVoice.cancelSpeech();
  }
});
