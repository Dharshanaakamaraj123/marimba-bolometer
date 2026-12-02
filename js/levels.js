(function (global) {
  "use strict";

  var MarimbaGame = (global.MarimbaGame = global.MarimbaGame || {});
  var Constants = MarimbaGame.Constants;

  var LEVEL_MANIFEST = [
    { id: 1, name: "Resonance Chamber", bpm: 90, grid: [] },
    { id: 2, name: "Fragile Keys", bpm: 96, grid: [] },
    { id: 3, name: "Off-Beat Mutes", bpm: 100, grid: [] },
    { id: 4, name: "Syncopated Bridges", bpm: 108, grid: [] },
    { id: 5, name: "The Grand Bolometer Vault", bpm: 116, grid: [] }
  ];

  var LevelsModule = {
    initialized: false,
    manifest: LEVEL_MANIFEST,

    init: function () {
      this.initialized = true;
    },

    getCount: function () {
      return Constants.TOTAL_LEVELS;
    },

    getLevel: function (levelNumber) {
      var index = Number(levelNumber) - 1;
      if (index < 0 || index >= this.manifest.length) {
        return null;
      }
      return this.manifest[index];
    }
  };

  MarimbaGame.Levels = LevelsModule;
})(window);
