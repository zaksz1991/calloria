mergeInto(LibraryManager.library, {
  CalloriaUnitySendMessage: function (messagePointer) {
    var payload = UTF8ToString(messagePointer);
    if (typeof window !== 'undefined' && window.CalloriaUnity6 && typeof window.CalloriaUnity6.onUnityMessage === 'function') {
      window.CalloriaUnity6.onUnityMessage(payload);
    }
  }
});
