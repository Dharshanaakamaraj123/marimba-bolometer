(function (global) {
  "use strict";

  var MarimbaGame = (global.MarimbaGame = global.MarimbaGame || {});
  var Constants = MarimbaGame.Constants;
  var TILE_TYPES = Constants.TILE_TYPES;

  var CHAR_TO_TILE = {
    "#": TILE_TYPES.WALL,
    ".": TILE_TYPES.FLOOR,
    " ": TILE_TYPES.VOID,
    "U": TILE_TYPES.UNSTABLE,
    "E": TILE_TYPES.EXIT,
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

  // 20x12 Chamber 1 layout using solid walls (#), floor (.), unstable tiles (U), exit (E), and spawn (S)
  var LEVEL_1_LAYOUT = [
    "####################",
    "#..................#",
    "#..##...U..U...##..#",
    "#..##..........##..#",
    "#........##........#",
    "#....U...S...U....E#",
    "#.....#......#.....#",
    "#.....#.U..U.#.....#",
    "#..##..........##..#",
    "#..##..........##..#",
    "#..................#",
    "####################"
  ];

  // 26x14 Chamber 2 layout ("Fragile Keys") with suspended marimba-key platforms, void chasms ( ), and unstable bridges (U)
  var LEVEL_2_LAYOUT = [
    "##########################",
    "#....  .....UU.....  ....#",
    "#....UU.....##.....UU....#",
    "#....  ....#..#....  ....#",
    "###..###..U....U..###..###",
    "#......#............#....#",
    "#.S....U...##..##...U...E#",
    "#......#...##..##...#....#",
    "###..###..U....U..###..###",
    "#....  ....#..#....  ....#",
    "#....UU.....##.....UU....#",
    "#....  .....UU.....  ....#",
    "#..#..................#..#",
    "##########################"
  ];

  // 29x17 Chamber 3 maze layout ("Off-Beat Mutes") with interconnected corridors, turns, dead ends, spawn (S), and exit (E)
  var LEVEL_3_LAYOUT = [
    "#############################",
    "#.S.#.......#...#.........#.#",
    "#.#.#.#####.#.#.#.#######.#.#",
    "#.#...#...#...#.#.#.....#...#",
    "#.#####.#.#####.#.#.###.###.#",
    "#.......#.......#...#.#.....#",
    "#.###.#####.#########.#.#####",
    "#.#.#.#...#.....#.....#.....#",
    "#.#...#.#.###.#.#.#########.#",
    "#.#####.#.....#...#.......#.#",
    "#.....#.#######.###.#####.#.#",
    "#####.#.......#.#...#...#.#.#",
    "#...#.#######.#.#.###.#.#.#.#",
    "#.#.#...#.....#.#...#.#...#.#",
    "#.#.###.#.#####.###.#.#####.#",
    "#.#.......#.........#......E#",
    "#############################"
  ];

  // 28x16 Chamber 4 layout ("Syncopated Bridges") with separated platforms, void chasms ( ), and narrow bridge routes
  var LEVEL_4_LAYOUT = [
    "############################",
    "# .....    ......   ...... #",
    "# ..... ......... .........#",
    "# ..... .  ..#...   ...... #",
    "#  .    .   .         .    #",
    "#.....  ..... .....   .....#",
    "#.....     .#....#    #....#",
    "#.S.....................E..#",
    "#.....     .#....#  . #....#",
    "#.....     ......   . .....#",
    "#  .         .      .   .  #",
    "# .....   .......   ...... #",
    "# ..... ...#....# .........#",
    "# ..... ..          ...... #",
    "#                          #",
    "############################"
  ];

  // 32x18 Chamber 5 layout ("The Grand Bolometer Vault") with outer vault wings, resonator chasms ( ), fragile shortcuts (U), and central sanctuary
  var LEVEL_5_LAYOUT = [
    "################################",
    "#......#......    ......#......#",
    "#.#..#...##.#......#.##...#..#.#",
    "#......#....#..##..#....#......#",
    "#.###.U###..#......#..###U.###.#",
    "#.#....    ..........    ....#.#",
    "#.#.##.    .#......#.    .##.#.#",
    "#......    ..........    ......#",
    "#.S..........#....#............#",
    "#............#....#..........E.#",
    "#......    ..........    ......#",
    "#.#.##.    .#......#.    .##.#.#",
    "#.#....    ..........    ....#.#",
    "#.###.U###..#......#..###U.###.#",
    "#......#....#..##..#....#......#",
    "#.#..#...##.#......#.##...#..#.#",
    "#......#......    ......#......#",
    "################################"
  ];

  var LEVEL_MANIFEST = [
    {
      id: 1,
      name: "Resonance Chamber",
      bpm: 90,
      timeLimitSec: 90,
      theme: "resonance",
      grid: parseGrid(LEVEL_1_LAYOUT),
      heatSources: [
        { col: 2, row: 5, pitchIndex: 0 },
        { col: 15, row: 5, pitchIndex: 1 },
        { col: 10, row: 1, pitchIndex: 2 },
        { col: 10, row: 9, pitchIndex: 3 }
      ]
    },
    {
      id: 2,
      name: "Fragile Keys",
      bpm: 96,
      timeLimitSec: 80,
      theme: "fragile-keys",
      grid: parseGrid(LEVEL_2_LAYOUT),
      heatSources: [],
      sensors: [
        { col: 2, row: 2, pitchIndex: 0, links: [1] },
        { col: 9, row: 2, pitchIndex: 1, links: [2] },
        { col: 13, row: 6, pitchIndex: 2, links: [3, 4] },
        { col: 16, row: 10, pitchIndex: 3, links: [5] },
        { col: 23, row: 2, pitchIndex: 0, links: [5] },
        { col: 23, row: 10, pitchIndex: 1, links: [] }
      ],
      dampeners: [
        { col: 7, row: 2, phaseOffset: 0 },
        { col: 14, row: 6, phaseOffset: 0 },
        { col: 15, row: 10, phaseOffset: 0 },
        { col: 22, row: 9, phaseOffset: 0 }
      ]
    },
    {
      id: 3,
      name: "Off-Beat Mutes",
      bpm: 100,
      timeLimitSec: 70,
      theme: "offbeat-maze",
      grid: parseGrid(LEVEL_3_LAYOUT),
      heatSources: [],
      sensors: [
        { col: 5, row: 5, pitchIndex: 0, sequenceLabel: "1", requires: [], links: [1, 2] },
        { col: 9, row: 3, pitchIndex: 1, sequenceLabel: "2A", requires: [0], links: [3] },
        { col: 5, row: 10, pitchIndex: 2, sequenceLabel: "2B", requires: [0], links: [4] },
        { col: 21, row: 5, pitchIndex: 3, sequenceLabel: "3A", requires: [1], links: [5] },
        { col: 11, row: 15, pitchIndex: 1, sequenceLabel: "3B", requires: [2], links: [5] },
        { col: 25, row: 15, pitchIndex: 2, sequenceLabel: "4", requires: [3, 4], links: [] }
      ],
      dampeners: [],
      hazards: [
        { waypoints: [{ col: 11, row: 1 }, { col: 5, row: 1 }], speed: 115 },
        { waypoints: [{ col: 3, row: 15 }, { col: 9, row: 15 }], speed: 115 },
        {
          waypoints: [
            { col: 27, row: 9 },
            { col: 27, row: 15 },
            { col: 21, row: 15 }
          ],
          speed: 95
        },
        {
          waypoints: [
            { col: 12, row: 15 },
            { col: 19, row: 15 }
          ],
          speed: 95
        }
      ]
    },
    {
      id: 4,
      name: "Syncopated Bridges",
      bpm: 108,
      timeLimitSec: 90,
      theme: "syncopated-bridges",
      grid: parseGrid(LEVEL_4_LAYOUT),
      heatSources: [],
      sensors: [
        { col: 3, row: 2, pitchIndex: 0, links: [1, 2], requires: [], sequenceLabel: "1" },
        { col: 14, row: 2, pitchIndex: 1, links: [3], requires: [0], sequenceLabel: "2A", timingMode: "on-beat" },
        { col: 3, row: 12, pitchIndex: 2, links: [4], requires: [0], sequenceLabel: "2B", timingMode: "off-beat" },
        { col: 23, row: 2, pitchIndex: 3, links: [5], requires: [1], sequenceLabel: "3A", timingMode: "off-beat" },
        { col: 23, row: 12, pitchIndex: 1, links: [5], requires: [2], sequenceLabel: "3B", timingMode: "on-beat" },
        { col: 14, row: 6, pitchIndex: 3, links: [], requires: [3, 4], sequenceLabel: "4", timingMode: "on-beat" }
      ],
      dampeners: [],
      hazards: []
    },
    {
      id: 5,
      name: "The Grand Bolometer Vault",
      bpm: 116,
      timeLimitSec: 120,
      theme: "grand-vault",
      grid: parseGrid(LEVEL_5_LAYOUT),
      heatSources: [],
      sensors: [
        { col: 15, row: 7, pitchIndex: 0, links: [1, 2], requires: [], sequenceLabel: "1", stage: 1 },
        { col: 3, row: 1, pitchIndex: 1, links: [3], requires: [0], sequenceLabel: "2A", timingMode: "on-beat", stage: 2 },
        { col: 3, row: 16, pitchIndex: 2, links: [4], requires: [0], sequenceLabel: "2B", timingMode: "off-beat", stage: 2 },
        { col: 28, row: 1, pitchIndex: 3, links: [5], requires: [1], sequenceLabel: "3A", timingMode: "off-beat", stage: 3 },
        { col: 28, row: 16, pitchIndex: 1, links: [5], requires: [2], sequenceLabel: "3B", timingMode: "on-beat", stage: 3 },
        { col: 15, row: 10, pitchIndex: 2, links: [6], requires: [3, 4], sequenceLabel: "4", timingMode: "off-beat", stage: 4 },
        { col: 27, row: 8, pitchIndex: 3, links: [], requires: [5], sequenceLabel: "5", timingMode: "on-beat", stage: 4 }
      ],
      dampeners: [],
      hazards: [
        { waypoints: [{ col: 13, row: 4 }, { col: 18, row: 4 }], speed: 120 },
        { waypoints: [{ col: 18, row: 13 }, { col: 13, row: 13 }], speed: 120 },
        { waypoints: [{ col: 1, row: 14 }, { col: 6, row: 14 }], speed: 115 },
        { waypoints: [{ col: 30, row: 3 }, { col: 25, row: 3 }], speed: 115 }
      ]
    }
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
    },

    getHeatSources: function (level) {
      if (!level || !level.heatSources || level.heatSources.length === 0) {
        return [];
      }

      var Entities = MarimbaGame.Entities;
      var list = [];
      for (var i = 0; i < level.heatSources.length; i += 1) {
        var def = level.heatSources[i];
        list.push(
          Entities.createHeatSource(def.col, def.row, def.pitchIndex, i)
        );
      }
      return list;
    },

    getSensors: function (level) {
      if (!level || !level.sensors || level.sensors.length === 0) {
        return [];
      }
      if (MarimbaGame.SensorNetwork && typeof MarimbaGame.SensorNetwork.createFromList === "function") {
        return MarimbaGame.SensorNetwork.createFromList(level.sensors, level.bpm);
      }

      var Entities = MarimbaGame.Entities;
      var list = [];
      for (var i = 0; i < level.sensors.length; i += 1) {
        var def = level.sensors[i];
        list.push(
          Entities.createSensor(def.col, def.row, def.pitchIndex, i, def.links, {
            requires: def.requires,
            sequenceLabel: def.sequenceLabel,
            timingMode: def.timingMode,
            phaseOffset: def.phaseOffset,
            bpm: level.bpm,
            stage: def.stage
          })
        );
      }
      return list;
    },

    getDampeners: function (level) {
      if (!level || !level.dampeners || level.dampeners.length === 0) {
        return [];
      }
      if (MarimbaGame.Dampeners && typeof MarimbaGame.Dampeners.createFromList === "function") {
        return MarimbaGame.Dampeners.createFromList(level.dampeners, level.bpm);
      }

      var Entities = MarimbaGame.Entities;
      var list = [];
      for (var i = 0; i < level.dampeners.length; i += 1) {
        var def = level.dampeners[i];
        list.push(
          Entities.createAcousticDampener(def.col, def.row, def.phaseOffset, i, level.bpm)
        );
      }
      return list;
    },

    getHazards: function (level) {
      if (!level || !level.hazards || level.hazards.length === 0) {
        return [];
      }
      if (MarimbaGame.Hazards && typeof MarimbaGame.Hazards.createFromList === "function") {
        return MarimbaGame.Hazards.createFromList(level.hazards);
      }

      var Entities = MarimbaGame.Entities;
      var list = [];
      for (var i = 0; i < level.hazards.length; i += 1) {
        list.push(Entities.createMovingHazard(level.hazards[i], i));
      }
      return list;
    },

    getUnstableTiles: function (level) {
      if (!level || !level.grid || level.grid.length === 0 || !MarimbaGame.UnstableTiles) {
        return [];
      }
      return MarimbaGame.UnstableTiles.createFromGrid(level.grid);
    },

    getExitPosition: function (level) {
      var size = Constants.TILE_SIZE;
      if (level && level.grid && level.grid.length > 0) {
        for (var row = 0; row < level.grid.length; row += 1) {
          for (var col = 0; col < level.grid[row].length; col += 1) {
            if (level.grid[row][col] === TILE_TYPES.EXIT) {
              return {
                col: col,
                row: row,
                x: col * size + size * 0.5,
                y: row * size + size * 0.5
              };
            }
          }
        }
      }
      return null;
    },

    isPlayableLevel: function (level) {
      return Boolean(level && Array.isArray(level.grid) && level.grid.length > 0);
    }
  };

  MarimbaGame.Levels = LevelsModule;
})(window);
