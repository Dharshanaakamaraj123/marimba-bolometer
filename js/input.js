(function (global) {
  "use strict";

  var MarimbaGame = (global.MarimbaGame = global.MarimbaGame || {});
  var Constants = MarimbaGame.Constants;

  var ARROW_CODES = {
    ArrowUp: true,
    ArrowDown: true,
    ArrowLeft: true,
    ArrowRight: true
  };

  var InputModule = {
    initialized: false,
    canvas: null,
    _onKeyDown: null,
    _onKeyUp: null,
    _onBlur: null,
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
      if (this.initialized) {
        this.destroy();
      }

      this.canvas = canvasElement || null;
      this.reset();

      var self = this;

      this._onKeyDown = function (event) {
        var code = event.code || event.key;
        if (code) {
          self.state.keys[code] = true;
        }
        if (event.key) {
          self.state.keys[event.key.toLowerCase()] = true;
        }

        if (
          ARROW_CODES[event.key] ||
          ARROW_CODES[event.code]
        ) {
          if (MarimbaGame.Game && MarimbaGame.Game.getState() === Constants.GAME_STATES.PLAYING) {
            event.preventDefault();
          }
        }
      };

      this._onKeyUp = function (event) {
        var code = event.code || event.key;
        if (code) {
          self.state.keys[code] = false;
        }
        if (event.key) {
          self.state.keys[event.key.toLowerCase()] = false;
        }
      };

      this._onBlur = function () {
        self.reset();
      };

      global.addEventListener("keydown", this._onKeyDown);
      global.addEventListener("keyup", this._onKeyUp);
      global.addEventListener("blur", this._onBlur);

      this.initialized = true;
    },

    isKeyDown: function (codeOrKey) {
      return Boolean(this.state.keys[codeOrKey]);
    },

    getMovementVector: function () {
      var up =
        this.isKeyDown("KeyW") ||
        this.isKeyDown("w") ||
        this.isKeyDown("ArrowUp") ||
        this.isKeyDown("arrowup");
      var down =
        this.isKeyDown("KeyS") ||
        this.isKeyDown("s") ||
        this.isKeyDown("ArrowDown") ||
        this.isKeyDown("arrowdown");
      var left =
        this.isKeyDown("KeyA") ||
        this.isKeyDown("a") ||
        this.isKeyDown("ArrowLeft") ||
        this.isKeyDown("arrowleft");
      var right =
        this.isKeyDown("KeyD") ||
        this.isKeyDown("d") ||
        this.isKeyDown("ArrowRight") ||
        this.isKeyDown("arrowright");

      var dx = (right ? 1 : 0) - (left ? 1 : 0);
      var dy = (down ? 1 : 0) - (up ? 1 : 0);

      if (dx !== 0 && dy !== 0) {
        var invLen = 1 / Math.hypot(dx, dy);
        dx *= invLen;
        dy *= invLen;
      }

      return { x: dx, y: dy };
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
      if (this._onKeyDown) {
        global.removeEventListener("keydown", this._onKeyDown);
        this._onKeyDown = null;
      }
      if (this._onKeyUp) {
        global.removeEventListener("keyup", this._onKeyUp);
        this._onKeyUp = null;
      }
      if (this._onBlur) {
        global.removeEventListener("blur", this._onBlur);
        this._onBlur = null;
      }
      this.reset();
      this.canvas = null;
      this.initialized = false;
    }
  };

  MarimbaGame.Input = InputModule;
})(window);
