(function (global) {
  "use strict";

  var MarimbaGame = (global.MarimbaGame = global.MarimbaGame || {});

  var InputModule = {
    initialized: false,
    canvas: null,
    state: {
      keys: {},
      pointer: {
        x: 0,
        y: 0,
        inside: false,
        pressed: false
      }
    },

    init: function (canvasElement) {
      this.canvas = canvasElement || null;
      this.reset();
      this.initialized = true;
    },

    reset: function () {
      this.state.keys = {};
      this.state.pointer.x = 0;
      this.state.pointer.y = 0;
      this.state.pointer.inside = false;
      this.state.pointer.pressed = false;
    },

    getState: function () {
      return this.state;
    },

    destroy: function () {
      this.reset();
      this.canvas = null;
      this.initialized = false;
    }
  };

  MarimbaGame.Input = InputModule;
})(window);
