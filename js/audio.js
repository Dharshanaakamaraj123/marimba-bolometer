(function (global) {
  "use strict";

  var MarimbaGame = (global.MarimbaGame = global.MarimbaGame || {});

  var AudioModule = {
    initialized: false,
    muted: false,
    context: null,

    init: function () {
      this.initialized = true;
      this.muted = false;
      this.context = null;
    },

    unlock: function () {
      if (this.context) {
        if (this.context.state === "suspended" && typeof this.context.resume === "function") {
          this.context.resume();
        }
        return true;
      }

      var AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) {
        return false;
      }

      this.context = new AudioCtx();
      return true;
    },

    isReady: function () {
      return this.initialized;
    },

    isMuted: function () {
      return this.muted;
    },

    setMuted: function (nextMuted) {
      this.muted = Boolean(nextMuted);
    },

    toggleMute: function () {
      this.muted = !this.muted;
      return this.muted;
    }
  };

  MarimbaGame.Audio = AudioModule;
})(window);
