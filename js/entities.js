(function (global) {
  "use strict";

  var MarimbaGame = (global.MarimbaGame = global.MarimbaGame || {});
  var Constants = MarimbaGame.Constants;

  var EntitiesModule = {
    initialized: false,

    init: function () {
      this.initialized = true;
    },

    createPlayer: function (x, y) {
      return {
        x: typeof x === "number" ? x : Constants.CANVAS_WIDTH * 0.5,
        y: typeof y === "number" ? y : Constants.CANVAS_HEIGHT * 0.5,
        vx: 0,
        vy: 0,
        radius: Constants.PLAYER.RADIUS,
        speed: Constants.PLAYER.SPEED_PX_PER_SEC,
        facingAngle: 0,
        facingDirection: "right",
        aimAngle: 0,
        pitchIndex: 0,
        isMoving: false,
        animState: "idle",
        walkTime: 0,
        idleTime: 0
      };
    },

    createBolometerPulse: function (x, y, angle, pitchIndex) {
      return {
        x: x || 0,
        y: y || 0,
        angle: angle || 0,
        pitchIndex: pitchIndex || 0,
        active: false
      };
    },

    createHeatSource: function (col, row, pitchIndex) {
      return {
        col: col || 0,
        row: row || 0,
        pitchIndex: pitchIndex || 0,
        detected: false
      };
    },

    createAcousticDampener: function (col, row, phaseOffset) {
      return {
        col: col || 0,
        row: row || 0,
        phaseOffset: phaseOffset || 0,
        active: false
      };
    },

    createUnstableTileState: function (col, row) {
      return {
        col: col || 0,
        row: row || 0,
        status: "intact",
        remainingMs: Constants.TIMING.UNSTABLE_CRUMBLE_MS
      };
    }
  };

  MarimbaGame.Entities = EntitiesModule;
})(window);
