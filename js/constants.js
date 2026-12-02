(function (global) {
  "use strict";

  var MarimbaGame = (global.MarimbaGame = global.MarimbaGame || {});

  MarimbaGame.Constants = Object.freeze({
    GAME_ID: "G0797",
    GAME_TITLE: "Marimba Bolometer",
    TOTAL_LEVELS: 5,

    CANVAS_WIDTH: 960,
    CANVAS_HEIGHT: 576,
    TILE_SIZE: 48,
    GRID_COLS: 20,
    GRID_ROWS: 12,

    TILE_TYPES: Object.freeze({
      VOID: 0,
      FLOOR: 1,
      WALL: 2,
      UNSTABLE: 3,
      EXIT: 4,
      START: 5
    }),

    TIMING: Object.freeze({
      DEFAULT_BPM: 100,
      UNSTABLE_CRUMBLE_MS: 2000,
      UNSTABLE_COLLAPSE_ANIM_MS: 450,
      MAX_DELTA_MS: 50,
      EXIT_UNLOCK_FLASH_MS: 2600,
      EXIT_LOCKED_NOTICE_MS: 1400,
      HAZARD_NOTICE_MS: 1600
    }),

    PLAYER: Object.freeze({
      RADIUS: 16,
      SPEED_PX_PER_SEC: 210,
      CHAMBER_PADDING: 24,
      WALK_ANIM_SPEED: 0.011,
      IDLE_ANIM_SPEED: 0.0032
    }),

    CAMERA: Object.freeze({
      FOLLOW_SMOOTHING: 10,
      SNAP_THRESHOLD: 0.05
    }),

    BOLOMETER: Object.freeze({
      STRIKE_COOLDOWN_MS: 220,
      STRIKE_ANIM_MS: 180,
      AIM_GUIDE_LENGTH: 84,
      WAVE_SPEED_PX_PER_SEC: 460,
      WAVE_MAX_RANGE: 340,
      WAVE_CONE_HALF_ANGLE: Math.PI / 7,
      WAVE_ARC_SAMPLES: 25,
      HEAT_SOURCE_RADIUS: 14,
      HINT_DURATION_MS: 950,
      DETECT_FLASH_MS: 1200,
      SENSOR_MISMATCH_MS: 900,
      SENSOR_LOCKED_MS: 1100,
      SENSOR_ACTIVATE_FLASH_MS: 1200,
      SENSOR_TIMING_ERROR_MS: 950,
      SENSOR_WINDOW_TRANSITION_MS: 260,
      DAMPENER_RADIUS: 72,
      DAMPENER_EMITTER_RADIUS: 13,
      DAMPENER_ABSORB_FLASH_MS: 550
    }),

    HAZARD: Object.freeze({
      RADIUS: 14,
      HIT_RADIUS: 11,
      DEFAULT_SPEED_PX_PER_SEC: 115
    }),

    GAME_STATES: Object.freeze({
      BOOT: "BOOT",
      TITLE: "TITLE",
      PLAYING: "PLAYING",
      PAUSED: "PAUSED",
      LEVEL_COMPLETE: "LEVEL_COMPLETE",
      FAILED: "FAILED",
      VICTORY: "VICTORY"
    }),

    PITCH_BANDS: Object.freeze([
      Object.freeze({ id: 0, label: "Low", note: "C4", frequencyHz: 261.63, color: "#38bdf8" }),
      Object.freeze({ id: 1, label: "Mid-Low", note: "E4", frequencyHz: 329.63, color: "#14b8a6" }),
      Object.freeze({ id: 2, label: "Mid", note: "G4", frequencyHz: 392.0, color: "#f59e0b" }),
      Object.freeze({ id: 3, label: "High", note: "B4", frequencyHz: 493.88, color: "#ef4444" })
    ])
  });
})(window);
