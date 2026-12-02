(function (global) {
  "use strict";

  var MarimbaGame = (global.MarimbaGame = global.MarimbaGame || {});
  var Constants = MarimbaGame.Constants;

  var PREVENT_PLAYING_KEYS = {
    ArrowUp: true,
    ArrowDown: true,
    ArrowLeft: true,
    ArrowRight: true,
    Space: true,
    " ": true
  };

  function isPlayingState() {
    return (
      MarimbaGame.Game &&
      MarimbaGame.Game.getState() === Constants.GAME_STATES.PLAYING
    );
  }

  function mapClientToCanvas(canvas, clientX, clientY) {
    if (!canvas) {
      return { x: 0, y: 0 };
    }
    var rect = canvas.getBoundingClientRect();
    var scaleX = rect.width > 0 ? canvas.width / rect.width : 1;
    var scaleY = rect.height > 0 ? canvas.height / rect.height : 1;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  }

  var InputModule = {
    initialized: false,
    canvas: null,
    _onKeyDown: null,
    _onKeyUp: null,
    _onBlur: null,
    _onMouseMove: null,
    _onMouseDown: null,
    _onMouseUp: null,
    _onMouseLeave: null,
    state: {
      keys: {},
      aimMode: "keyboard",
      pointer: {
        x: 0,
        y: 0,
        inside: false,
        pressed: false,
        hasMoved: false
      },
      pendingPitchIndex: null,
      pendingPitchDelta: 0,
      pendingFire: false
    },

    init: function (canvasElement) {
      if (this.initialized) {
        this.destroy();
      }

      this.canvas = canvasElement || null;
      this.reset();

      var self = this;

      this._onKeyDown = function (event) {
        if (event.ctrlKey || event.metaKey || event.altKey) {
          return;
        }

        var code = event.code || event.key;
        if (code) {
          self.state.keys[code] = true;
        }
        if (event.key) {
          self.state.keys[event.key.toLowerCase()] = true;
        }

        if (!isPlayingState()) {
          return;
        }

        if (PREVENT_PLAYING_KEYS[event.key] || PREVENT_PLAYING_KEYS[event.code]) {
          event.preventDefault();
        }

        // Switch aim mode back to keyboard when dedicated aim keys (IJKL) are pressed
        if (
          code === "KeyI" ||
          code === "KeyJ" ||
          code === "KeyK" ||
          code === "KeyL"
        ) {
          self.state.aimMode = "keyboard";
        }

        if (!event.repeat) {
          if (code === "Digit1" || event.key === "1") {
            self.state.pendingPitchIndex = 0;
          } else if (code === "Digit2" || event.key === "2") {
            self.state.pendingPitchIndex = 1;
          } else if (code === "Digit3" || event.key === "3") {
            self.state.pendingPitchIndex = 2;
          } else if (code === "Digit4" || event.key === "4") {
            self.state.pendingPitchIndex = 3;
          } else if (code === "KeyQ" || event.key === "q" || event.key === "Q") {
            self.state.pendingPitchDelta -= 1;
          } else if (code === "KeyE" || event.key === "e" || event.key === "E") {
            self.state.pendingPitchDelta += 1;
          } else if (code === "Space" || event.key === " ") {
            self.state.pendingFire = true;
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

      this._onMouseMove = function (event) {
        var coords = mapClientToCanvas(self.canvas, event.clientX, event.clientY);
        self.state.pointer.x = coords.x;
        self.state.pointer.y = coords.y;
        self.state.pointer.inside = true;
        self.state.pointer.hasMoved = true;
        self.state.aimMode = "mouse";
      };

      this._onMouseDown = function (event) {
        if (event.button !== 0) {
          return;
        }
        var coords = mapClientToCanvas(self.canvas, event.clientX, event.clientY);
        self.state.pointer.x = coords.x;
        self.state.pointer.y = coords.y;
        self.state.pointer.inside = true;
        self.state.pointer.pressed = true;
        self.state.pointer.hasMoved = true;
        self.state.aimMode = "mouse";

        if (isPlayingState()) {
          if (
            document.activeElement &&
            document.activeElement !== self.canvas &&
            typeof document.activeElement.blur === "function"
          ) {
            document.activeElement.blur();
          }
          self.state.pendingFire = true;
        }
      };

      this._onMouseUp = function (event) {
        if (event.button === 0) {
          self.state.pointer.pressed = false;
        }
      };

      this._onMouseLeave = function () {
        self.state.pointer.inside = false;
        self.state.pointer.pressed = false;
      };

      this._onBlur = function () {
        self.reset();
      };

      global.addEventListener("keydown", this._onKeyDown);
      global.addEventListener("keyup", this._onKeyUp);
      global.addEventListener("blur", this._onBlur);

      if (this.canvas) {
        this.canvas.addEventListener("mousemove", this._onMouseMove);
        this.canvas.addEventListener("mousedown", this._onMouseDown);
        global.addEventListener("mouseup", this._onMouseUp);
        this.canvas.addEventListener("mouseleave", this._onMouseLeave);
      }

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

    getKeyboardAimVector: function () {
      var up = this.isKeyDown("KeyI") || this.isKeyDown("i");
      var down = this.isKeyDown("KeyK") || this.isKeyDown("k");
      var left = this.isKeyDown("KeyJ") || this.isKeyDown("j");
      var right = this.isKeyDown("KeyL") || this.isKeyDown("l");

      var dx = (right ? 1 : 0) - (left ? 1 : 0);
      var dy = (down ? 1 : 0) - (up ? 1 : 0);

      if (dx !== 0 && dy !== 0) {
        var invLen = 1 / Math.hypot(dx, dy);
        dx *= invLen;
        dy *= invLen;
      }

      return { x: dx, y: dy };
    },

    consumeActions: function () {
      var actions = {
        pitchIndex: this.state.pendingPitchIndex,
        pitchDelta: this.state.pendingPitchDelta,
        fire: this.state.pendingFire
      };
      this.state.pendingPitchIndex = null;
      this.state.pendingPitchDelta = 0;
      this.state.pendingFire = false;
      return actions;
    },

    reset: function () {
      this.state.keys = {};
      this.state.aimMode = "keyboard";
      this.state.pointer.x = 0;
      this.state.pointer.y = 0;
      this.state.pointer.inside = false;
      this.state.pointer.pressed = false;
      this.state.pointer.hasMoved = false;
      this.state.pendingPitchIndex = null;
      this.state.pendingPitchDelta = 0;
      this.state.pendingFire = false;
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
      if (this.canvas && this._onMouseMove) {
        this.canvas.removeEventListener("mousemove", this._onMouseMove);
        this._onMouseMove = null;
      }
      if (this.canvas && this._onMouseDown) {
        this.canvas.removeEventListener("mousedown", this._onMouseDown);
        this._onMouseDown = null;
      }
      if (this._onMouseUp) {
        global.removeEventListener("mouseup", this._onMouseUp);
        this._onMouseUp = null;
      }
      if (this.canvas && this._onMouseLeave) {
        this.canvas.removeEventListener("mouseleave", this._onMouseLeave);
        this._onMouseLeave = null;
      }
      this.reset();
      this.canvas = null;
      this.initialized = false;
    }
  };

  MarimbaGame.Input = InputModule;
})(window);
