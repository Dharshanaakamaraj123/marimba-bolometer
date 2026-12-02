(function (global) {
  "use strict";

  var MarimbaGame = (global.MarimbaGame = global.MarimbaGame || {});
  var Constants = MarimbaGame.Constants;
  var TILE_TYPES = Constants.TILE_TYPES;

  var CHAR_TO_TILE = {
    "#": TILE_TYPES.WALL,
    ".": TILE_TYPES.FLOOR,
    "S": TILE_TYPES.START
  };

  function parseGrid(layoutRows) {
    if (!layoutRows || layoutRows.length === 0) {
      return [];
    }

    var grid = [];
    for (var row = 0; row < layoutRows.length; row += 1) {
      var line = layoutRows[row];
      var parsedRow = [];
      for (var col = 0; col < line.length; col += 1) {
        var ch = line.charAt(col);
        parsedRow.push(
          Object.prototype.hasOwnProperty.call(CHAR_TO_TILE, ch)
            ? CHAR_TO_TILE[ch]
            : TILE_TYPES.FLOOR
        );
      }
      grid.push(parsedRow);
    }
    return grid;
  }

  // 20x12 Chamber 1 layout using only solid walls (#), floor (.), and spawn (S)
  var LEVEL_1_LAYOUT = [
    "####################",
    "#..................#",
    "#..##..........##..#",
    "#..##..........##..#",
    "#........##........#",
    "#........S.........#",
    "#.....#......#.....#",
    "#.....#......#.....#",
    "#..##..........##..#",
    "#..##..........##..#",
    "#..................#",
    "####################"
  ];

  var LEVEL_MANIFEST = [
    { id: 1, name: "Resonance Chamber", bpm: 90, grid: parseGrid(LEVEL_1_LAYOUT) },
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
    },

    getSpawnPosition: function (level) {
      var size = Constants.TILE_SIZE;
      if (level && level.grid && level.grid.length > 0) {
        for (var row = 0; row < level.grid.length; row += 1) {
          for (var col = 0; col < level.grid[row].length; col += 1) {
            if (level.grid[row][col] === TILE_TYPES.START) {
              return {
                x: col * size + size * 0.5,
                y: row * size + size * 0.5
              };
            }
          }
        }
      }

      return {
        x: Constants.CANVAS_WIDTH * 0.5,
        y: Constants.CANVAS_HEIGHT * 0.5
      };
    },

    getWorldDimensions: function (level) {
      var size = Constants.TILE_SIZE;
      if (level && level.grid && level.grid.length > 0 && level.grid[0].length > 0) {
        return {
          width: level.grid[0].length * size,
          height: level.grid.length * size
        };
      }

      return {
        width: Constants.CANVAS_WIDTH,
        height: Constants.CANVAS_HEIGHT
      };
    }
  };

  MarimbaGame.Levels = LevelsModule;
})(window);
