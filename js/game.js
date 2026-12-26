(function (global) {
  "use strict";

  var MarimbaGame = (global.MarimbaGame = global.MarimbaGame || {});
  var Constants = MarimbaGame.Constants;

  var MENU_PANELS = Object.freeze({
    NONE: "NONE",
    MAIN: "MAIN",
    LEVEL_SELECT: "LEVEL_SELECT",
    HOW_TO_PLAY: "HOW_TO_PLAY",
    SETTINGS: "SETTINGS",
    LEVEL_COMPLETE: "LEVEL_COMPLETE",
    LEVEL_PLACEHOLDER: "LEVEL_PLACEHOLDER",
    PAUSED: "PAUSED",
    TIMEOUT: "TIMEOUT",
    VICTORY: "VICTORY"
  });

  function formatDurationSec(ms) {
    var totalSeconds = Math.max(0, Math.round((ms || 0) / 1000));
    var minutes = Math.floor(totalSeconds / 60);
    var seconds = totalSeconds % 60;
    return minutes + ":" + (seconds < 10 ? "0" + seconds : String(seconds));
  }

  var TUTORIAL_STEP_COUNT = 4;

  function resolveFacingDirection(dx, dy) {
    if (Math.abs(dx) > Math.abs(dy)) {
      return dx >= 0 ? "right" : "left";
    }
    if (Math.abs(dy) > Math.abs(dx)) {
      return dy >= 0 ? "down" : "up";
    }
    if (dx !== 0 && dy !== 0) {
      return (dy < 0 ? "up-" : "down-") + (dx > 0 ? "right" : "left");
    }
    return "right";
  }

  var GameModule = {
    initialized: false,
    state: Constants.GAME_STATES.BOOT,
    activeMenuPanel: MENU_PANELS.MAIN,
    tutorialStepIndex: 0,
    currentLevelNumber: 1,
    currentLevel: null,
    elapsedMs: 0,
    chamberElapsedMs: 0,
    timeLimitMs: 0,
    totalCampaignElapsedMs: 0,
    fallCount: 0,
    hazardHitCount: 0,
    player: null,
    camera: null,
    waves: [],
    heatSources: [],
    sensors: [],
    dampeners: [],
    hazards: [],
    unstableTiles: [],
    unstableTileMap: {},
    exitPos: null,
    exitUnlocked: false,
    exitUnlockFlashMs: 0,
    lockedExitNoticeMs: 0,
    hazardRestartNoticeMs: 0,
    levelCompleteStats: null,
    modules: null,
    ui: null,

    MENU_PANELS: MENU_PANELS,
    TUTORIAL_STEP_COUNT: TUTORIAL_STEP_COUNT,

    init: function (config) {
      this.modules = config.modules;
      this.ui = config.ui;
      this.currentLevelNumber = 1;
      this.elapsedMs = 0;
      this.initialized = true;
      this.showMainMenu();
    },

    setState: function (nextState) {
      this.state = nextState;
      this.syncUi();
    },

    getState: function () {
      return this.state;
    },

    showMainMenu: function () {
      this.state = Constants.GAME_STATES.TITLE;
      this.activeMenuPanel = MENU_PANELS.MAIN;
      this.currentLevelNumber = 1;
      this.currentLevel = null;
      this.player = null;
      this.waves = [];
      this.heatSources = [];
      this.sensors = [];
      this.dampeners = [];
      this.hazards = [];
      this.unstableTiles = [];
      this.unstableTileMap = {};
      this.exitPos = null;
      this.exitUnlocked = false;
      this.exitUnlockFlashMs = 0;
      this.lockedExitNoticeMs = 0;
      this.hazardRestartNoticeMs = 0;
      this.chamberElapsedMs = 0;
      this.timeLimitMs =
        this.currentLevel && typeof this.currentLevel.timeLimitSec === "number"
          ? this.currentLevel.timeLimitSec * 1000
          : 0;
      this.levelCompleteStats = null;
      if (this.modules && this.modules.Input) {
        this.modules.Input.reset();
      }
      if (document.activeElement && typeof document.activeElement.blur === "function") {
        document.activeElement.blur();
      }
      this.syncUi();
    },

    openMenuPanel: function (panelName) {
      if (this.state !== Constants.GAME_STATES.TITLE) {
        this.state = Constants.GAME_STATES.TITLE;
      }
      this.activeMenuPanel = panelName;
      if (panelName === MENU_PANELS.HOW_TO_PLAY) {
        this.tutorialStepIndex = 0;
      }
      this.syncUi();
    },

    setTutorialStep: function (stepIndex) {
      var clamped = Math.max(0, Math.min(TUTORIAL_STEP_COUNT - 1, Number(stepIndex) || 0));
      this.tutorialStepIndex = clamped;
      this.syncTutorialPanel();
    },

    stepTutorial: function (delta) {
      this.setTutorialStep(this.tutorialStepIndex + delta);
    },

    startFromMenu: function () {
      this.startLevel(1);
    },

    startLevel: function (levelNumber) {
      var target = Number(levelNumber) || 1;
      this.currentLevelNumber = Math.max(1, Math.min(Constants.TOTAL_LEVELS, target));
      this.fallCount = 0;
      this.hazardHitCount = 0;
      this.totalCampaignElapsedMs = 0;
      this.enterGameReady();
    },

    enterGameReady: function () {
      if (this.modules && this.modules.Audio) {
        this.modules.Audio.unlock();
      }
      if (this.modules && this.modules.Input) {
        this.modules.Input.reset();
      }
      if (document.activeElement && typeof document.activeElement.blur === "function") {
        document.activeElement.blur();
      }
      var Levels = this.modules && this.modules.Levels ? this.modules.Levels : null;
      this.currentLevel = Levels ? Levels.getLevel(this.currentLevelNumber) : null;
      if (
        Levels &&
        typeof Levels.isPlayableLevel === "function" &&
        !Levels.isPlayableLevel(this.currentLevel)
      ) {
        this.currentLevelNumber = 1;
        this.currentLevel = Levels.getLevel(1);
      }

      if (this.modules && this.modules.Entities) {
        var spawn =
          Levels && typeof Levels.getSpawnPosition === "function"
            ? Levels.getSpawnPosition(this.currentLevel)
            : { x: Constants.CANVAS_WIDTH * 0.5, y: Constants.CANVAS_HEIGHT * 0.5 };
        this.player = this.modules.Entities.createPlayer(spawn.x, spawn.y);
      }

      if (MarimbaGame.Camera) {
        var worldDims =
          Levels && typeof Levels.getWorldDimensions === "function"
            ? Levels.getWorldDimensions(this.currentLevel)
            : { width: Constants.CANVAS_WIDTH, height: Constants.CANVAS_HEIGHT };

        this.camera = MarimbaGame.Camera.create(
          Constants.CANVAS_WIDTH,
          Constants.CANVAS_HEIGHT,
          worldDims.width,
          worldDims.height
        );
        if (this.player) {
          MarimbaGame.Camera.snapTo(this.camera, this.player.x, this.player.y);
        }
      }

      this.waves = [];
      this.heatSources =
        Levels && typeof Levels.getHeatSources === "function"
          ? Levels.getHeatSources(this.currentLevel)
          : [];
      this.sensors =
        Levels && typeof Levels.getSensors === "function"
          ? Levels.getSensors(this.currentLevel)
          : [];
      this.dampeners =
        Levels && typeof Levels.getDampeners === "function"
          ? Levels.getDampeners(this.currentLevel)
          : [];
      this.hazards =
        Levels && typeof Levels.getHazards === "function"
          ? Levels.getHazards(this.currentLevel)
          : [];
      this.unstableTiles =
        Levels && typeof Levels.getUnstableTiles === "function"
          ? Levels.getUnstableTiles(this.currentLevel)
          : [];
      this.unstableTileMap = MarimbaGame.UnstableTiles
        ? MarimbaGame.UnstableTiles.buildLookupMap(this.unstableTiles)
        : {};
      this.exitPos =
        Levels && typeof Levels.getExitPosition === "function"
          ? Levels.getExitPosition(this.currentLevel)
          : null;

      this.chamberElapsedMs = 0;
      this.timeLimitMs =
        this.currentLevel && typeof this.currentLevel.timeLimitSec === "number"
          ? this.currentLevel.timeLimitSec * 1000
          : 0;
      if (
        MarimbaGame.SensorNetwork &&
        this.sensors &&
        this.sensors.length > 0 &&
        typeof MarimbaGame.SensorNetwork.updateTiming === "function"
      ) {
        MarimbaGame.SensorNetwork.updateTiming(this.sensors, this.chamberElapsedMs, 0, null);
      }
      this.exitUnlocked = false;
      this.exitUnlockFlashMs = 0;
      this.lockedExitNoticeMs = 0;
      this.hazardRestartNoticeMs = 0;
      this.levelCompleteStats = null;

      this.activeMenuPanel = MENU_PANELS.NONE;
      this.state = Constants.GAME_STATES.PLAYING;
      this.syncUi();
    },

    handleEscape: function () {
      if (
        this.state === Constants.GAME_STATES.TITLE &&
        (this.activeMenuPanel === MENU_PANELS.HOW_TO_PLAY ||
          this.activeMenuPanel === MENU_PANELS.SETTINGS ||
          this.activeMenuPanel === MENU_PANELS.LEVEL_SELECT)
      ) {
        this.openMenuPanel(MENU_PANELS.MAIN);
        return true;
      }

      if (this.state === Constants.GAME_STATES.LEVEL_COMPLETE) {
        if (this.activeMenuPanel === MENU_PANELS.LEVEL_PLACEHOLDER) {
          this.activeMenuPanel = MENU_PANELS.LEVEL_COMPLETE;
          this.syncMenuOverlay();
          if (this.ui && this.ui.btnLevelContinue && typeof this.ui.btnLevelContinue.focus === "function") {
            this.ui.btnLevelContinue.focus();
          }
          return true;
        }
        this.showMainMenu();
        return true;
      }

      if (this.state === Constants.GAME_STATES.VICTORY) {
        this.showMainMenu();
        return true;
      }

      if (this.state === Constants.GAME_STATES.PAUSED) {
        this.showMainMenu();
        return true;
      }

      if (this.state === Constants.GAME_STATES.PLAYING) {
        this.showMainMenu();
        return true;
      }

      return false;
    },

    pauseGame: function () {
      if (this.state !== Constants.GAME_STATES.PLAYING) {
        return false;
      }
      if (this.modules && this.modules.Input) {
        this.modules.Input.reset();
      }
      this.activeMenuPanel = MENU_PANELS.PAUSED;
      this.state = Constants.GAME_STATES.PAUSED;
      this.syncUi();
      if (this.ui && this.ui.btnPauseResume && typeof this.ui.btnPauseResume.focus === "function") {
        this.ui.btnPauseResume.focus();
      }
      return true;
    },

    resumeGame: function () {
      if (this.state !== Constants.GAME_STATES.PAUSED) {
        return false;
      }
      if (this.modules && this.modules.Input) {
        this.modules.Input.reset();
      }
      if (document.activeElement && typeof document.activeElement.blur === "function") {
        document.activeElement.blur();
      }
      this.activeMenuPanel = MENU_PANELS.NONE;
      this.state = Constants.GAME_STATES.PLAYING;
      this.syncUi();
      return true;
    },

    togglePause: function () {
      if (this.state === Constants.GAME_STATES.PLAYING) {
        return this.pauseGame();
      }
      if (this.state === Constants.GAME_STATES.PAUSED) {
        return this.resumeGame();
      }
      return false;
    },

    update: function (deltaMs) {
      var dtMs = deltaMs || 0;
      if (this.state === Constants.GAME_STATES.PAUSED) {
        return;
      }
      this.elapsedMs += dtMs;

      if (this.state !== Constants.GAME_STATES.PLAYING || !this.player) {
        return;
      }

      this.chamberElapsedMs += dtMs;
      this.totalCampaignElapsedMs += dtMs;
      if (this.timeLimitMs > 0 && this.chamberElapsedMs >= this.timeLimitMs) {
        this.handleTimeOut();
        return;
      }
      this.syncTimerHud();
      if (this.exitUnlockFlashMs > 0) {
        this.exitUnlockFlashMs = Math.max(0, this.exitUnlockFlashMs - dtMs);
      }
      if (this.lockedExitNoticeMs > 0) {
        this.lockedExitNoticeMs = Math.max(0, this.lockedExitNoticeMs - dtMs);
      }
      if (this.hazardRestartNoticeMs > 0) {
        this.hazardRestartNoticeMs = Math.max(0, this.hazardRestartNoticeMs - dtMs);
      }

      this.updatePlayer(dtMs);
      if (this.updateUnstableTiles(dtMs)) {
        return;
      }
      if (this.updateHazards(dtMs)) {
        return;
      }
      this.updateCamera(dtMs);
      this.updateBolometer(dtMs);
      this.updateExitCheck();
    },

    updateHazards: function (deltaMs) {
      var hazardsApi = MarimbaGame.Hazards;
      if (!hazardsApi || !this.hazards || this.hazards.length === 0 || !this.player) {
        return false;
      }

      hazardsApi.updateHazards(this.hazards, deltaMs);

      var hitHazard = hazardsApi.checkPlayerCollision(this.player, this.hazards);
      if (hitHazard) {
        this.handleHazardHit();
        return true;
      }

      return false;
    },

    handleHazardHit: function () {
      this.hazardHitCount += 1;
      if (this.modules && this.modules.Audio && typeof this.modules.Audio.playHazardHit === "function") {
        this.modules.Audio.playHazardHit();
      }
      this.enterGameReady();
      this.hazardRestartNoticeMs = Constants.TIMING.HAZARD_NOTICE_MS || 1600;
    },

    updateUnstableTiles: function (deltaMs) {
      var unstableApi = MarimbaGame.UnstableTiles;
      if (!unstableApi || !this.player) {
        return false;
      }

      var audio = this.modules && this.modules.Audio ? this.modules.Audio : null;

      // Trigger countdown if player is standing on an intact unstable tile
      unstableApi.triggerAtWorldPos(
        this.unstableTileMap,
        this.player.x,
        this.player.y,
        audio
      );

      // Advance independent 2000ms timers for all crumbling unstable tiles
      unstableApi.updateTiles(this.unstableTiles, deltaMs, audio);

      // Check if the player's current tile collapsed beneath them
      var standingTile = unstableApi.getTileAtWorldPos(
        this.unstableTileMap,
        this.player.x,
        this.player.y
      );
      if (standingTile && standingTile.status === "collapsed") {
        this.handlePlayerFall();
        return true;
      }

      return false;
    },

    handlePlayerFall: function () {
      this.fallCount += 1;
      this.enterGameReady();
    },

    handleTimeOut: function () {
      if (this.modules && this.modules.Input) {
        this.modules.Input.reset();
      }
      this.activeMenuPanel = MENU_PANELS.TIMEOUT;
      this.state = Constants.GAME_STATES.FAILED;
      this.syncUi();
      if (this.ui && this.ui.btnTimeoutRetry && typeof this.ui.btnTimeoutRetry.focus === "function") {
        this.ui.btnTimeoutRetry.focus();
      }
    },

    updateBolometer: function (deltaMs) {
      var bolometer = MarimbaGame.Bolometer;
      var input = this.modules && this.modules.Input ? this.modules.Input : null;
      if (!bolometer || !this.player) {
        return;
      }

      bolometer.tickTimers(this.player, deltaMs);

      var actions = input && typeof input.consumeActions === "function"
        ? input.consumeActions()
        : { pitchIndex: null, pitchDelta: 0, fire: false };

      var audio = this.modules && this.modules.Audio ? this.modules.Audio : null;

      var pitchChanged = false;
      if (actions.pitchIndex !== null) {
        pitchChanged = bolometer.setPitchBand(this.player, actions.pitchIndex);
      } else if (actions.pitchDelta !== 0) {
        pitchChanged = bolometer.cyclePitchBand(this.player, actions.pitchDelta);
      }

      if (pitchChanged && audio && typeof audio.playPitchSelect === "function") {
        var selectedBand = bolometer.getPitchBand(this.player.pitchIndex);
        audio.playPitchSelect(selectedBand ? selectedBand.frequencyHz : 261.63);
      }

      var inputState = input ? input.getState() : null;
      var kbAim = input && typeof input.getKeyboardAimVector === "function"
        ? input.getKeyboardAimVector()
        : { x: 0, y: 0 };

      bolometer.updateAim(this.player, inputState, kbAim, this.camera);

      if (actions.fire) {
        var strike = bolometer.triggerStrike(this.player, this.elapsedMs);
        if (strike && typeof bolometer.createWaveFromStrike === "function") {
          var grid = this.currentLevel && this.currentLevel.grid ? this.currentLevel.grid : [];
          var wave = bolometer.createWaveFromStrike(strike, grid);
          if (wave) {
            this.waves.push(wave);
          }
          if (audio && typeof audio.playStrikeNote === "function") {
            var strikeBand = bolometer.getPitchBand(strike.pitchIndex);
            audio.playStrikeNote(strikeBand ? strikeBand.frequencyHz : 261.63);
          }
        }
      }

      var gridForWaves = this.currentLevel && this.currentLevel.grid ? this.currentLevel.grid : [];
      var dampenerChanged = false;
      if (MarimbaGame.Dampeners && this.dampeners && this.dampeners.length > 0) {
        var dampenerResult = MarimbaGame.Dampeners.updateDampeners(
          this.dampeners,
          this.chamberElapsedMs,
          deltaMs,
          audio
        );
        dampenerChanged = dampenerResult.stateChanged;
      }

      var timingChanged = false;
      if (
        MarimbaGame.SensorNetwork &&
        this.sensors &&
        this.sensors.length > 0 &&
        typeof MarimbaGame.SensorNetwork.updateTiming === "function"
      ) {
        var timingResult = MarimbaGame.SensorNetwork.updateTiming(
          this.sensors,
          this.chamberElapsedMs,
          deltaMs,
          audio
        );
        timingChanged = timingResult.stateChanged;
      }

      var newlyDetected = false;
      if (typeof bolometer.updateWaves === "function") {
        newlyDetected = bolometer.updateWaves(
          this.waves,
          this.heatSources,
          gridForWaves,
          deltaMs,
          this.sensors,
          audio,
          this.dampeners
        );
      }
      if (typeof bolometer.tickHeatSources === "function") {
        bolometer.tickHeatSources(this.heatSources, deltaMs);
      }
      if (MarimbaGame.SensorNetwork && typeof MarimbaGame.SensorNetwork.tickSensors === "function") {
        MarimbaGame.SensorNetwork.tickSensors(this.sensors, deltaMs);
      }

      if (newlyDetected) {
        this.checkExitUnlock();
      }

      if (pitchChanged || newlyDetected || dampenerChanged || timingChanged) {
        this.syncHud();
      }
    },

    getHeatProgress: function () {
      if (this.sensors && this.sensors.length > 0 && MarimbaGame.SensorNetwork) {
        var sensorProgress = MarimbaGame.SensorNetwork.getProgress(this.sensors);
        return {
          detected: sensorProgress.active,
          total: sensorProgress.total,
          kind: "sensor"
        };
      }

      var total = this.heatSources ? this.heatSources.length : 0;
      var detected = 0;
      for (var i = 0; i < total; i += 1) {
        if (this.heatSources[i].detected) {
          detected += 1;
        }
      }
      return {
        detected: detected,
        total: total,
        kind: "heat"
      };
    },

    checkExitUnlock: function () {
      if (this.exitUnlocked) {
        return false;
      }
      var progress = this.getHeatProgress();
      if (progress.total > 0 && progress.detected >= progress.total) {
        this.exitUnlocked = true;
        this.exitUnlockFlashMs = Constants.TIMING.EXIT_UNLOCK_FLASH_MS || 2600;
        this.lockedExitNoticeMs = 0;
        if (this.modules && this.modules.Audio && typeof this.modules.Audio.playExitUnlock === "function") {
          this.modules.Audio.playExitUnlock();
        }
        return true;
      }
      return false;
    },

    updateExitCheck: function () {
      if (!this.player || !this.exitPos || this.state !== Constants.GAME_STATES.PLAYING) {
        return false;
      }

      var reachRadius = Constants.TILE_SIZE * 0.45;
      var dist = Math.hypot(this.player.x - this.exitPos.x, this.player.y - this.exitPos.y);
      if (dist > reachRadius) {
        return false;
      }

      if (this.exitUnlocked) {
        this.completeCurrentLevel();
        return true;
      }

      this.lockedExitNoticeMs = Constants.TIMING.EXIT_LOCKED_NOTICE_MS || 1400;
      return false;
    },

    completeCurrentLevel: function () {
      if (this.currentLevelNumber >= Constants.TOTAL_LEVELS) {
        this.completeFinalVictory();
        return;
      }

      var progress = this.getHeatProgress();
      this.levelCompleteStats = {
        levelNumber: this.currentLevelNumber,
        levelName: this.currentLevel ? this.currentLevel.name : "Chamber " + this.currentLevelNumber,
        detectedCount: progress.detected,
        totalCount: progress.total,
        objectiveKind: progress.kind,
        elapsedMs: this.chamberElapsedMs,
        fallCount: this.fallCount
      };

      if (this.modules && this.modules.Input) {
        this.modules.Input.reset();
      }
      if (this.modules && this.modules.Audio && typeof this.modules.Audio.playLevelComplete === "function") {
        this.modules.Audio.playLevelComplete();
      }

      this.activeMenuPanel = MENU_PANELS.LEVEL_COMPLETE;
      this.state = Constants.GAME_STATES.LEVEL_COMPLETE;
      this.syncUi();

      if (this.ui && this.ui.btnLevelContinue && typeof this.ui.btnLevelContinue.focus === "function") {
        this.ui.btnLevelContinue.focus();
      }
    },

    completeFinalVictory: function () {
      var progress = this.getHeatProgress();
      this.levelCompleteStats = {
        levelNumber: this.currentLevelNumber,
        levelName: this.currentLevel ? this.currentLevel.name : "The Grand Bolometer Vault",
        detectedCount: progress.detected,
        totalCount: progress.total,
        objectiveKind: progress.kind,
        elapsedMs: this.chamberElapsedMs,
        totalElapsedMs: this.totalCampaignElapsedMs || this.chamberElapsedMs,
        fallCount: this.fallCount
      };

      if (this.modules && this.modules.Input) {
        this.modules.Input.reset();
      }
      if (this.modules && this.modules.Audio && typeof this.modules.Audio.playVictoryFanfare === "function") {
        this.modules.Audio.playVictoryFanfare();
      }

      this.activeMenuPanel = MENU_PANELS.VICTORY;
      this.state = Constants.GAME_STATES.VICTORY;
      this.syncUi();

      if (this.ui && this.ui.btnVictoryPlayAgain && typeof this.ui.btnVictoryPlayAgain.focus === "function") {
        this.ui.btnVictoryPlayAgain.focus();
      }
    },

    continueFromLevelComplete: function () {
      var nextLevelNumber = this.currentLevelNumber + 1;
      var Levels = this.modules && this.modules.Levels ? this.modules.Levels : null;
      var nextLevel = Levels ? Levels.getLevel(nextLevelNumber) : null;

      if (Levels && typeof Levels.isPlayableLevel === "function" && Levels.isPlayableLevel(nextLevel)) {
        this.currentLevelNumber = nextLevelNumber;
        this.enterGameReady();
        return true;
      }

      this.activeMenuPanel = MENU_PANELS.LEVEL_PLACEHOLDER;
      this.syncLevelCompletePanel();
      this.syncMenuOverlay();
      if (this.ui && this.ui.btnPlaceholderReplay && typeof this.ui.btnPlaceholderReplay.focus === "function") {
        this.ui.btnPlaceholderReplay.focus();
      }
      return false;
    },

    replayCurrentLevel: function () {
      this.enterGameReady();
    },

    updateCamera: function (deltaMs) {
      if (!this.camera || !this.player || !MarimbaGame.Camera) {
        return;
      }

      var worldDims =
        this.modules &&
        this.modules.Levels &&
        typeof this.modules.Levels.getWorldDimensions === "function"
          ? this.modules.Levels.getWorldDimensions(this.currentLevel)
          : { width: Constants.CANVAS_WIDTH, height: Constants.CANVAS_HEIGHT };

      if (
        this.camera.worldWidth !== worldDims.width ||
        this.camera.worldHeight !== worldDims.height
      ) {
        MarimbaGame.Camera.setWorldSize(this.camera, worldDims.width, worldDims.height);
      }

      MarimbaGame.Camera.follow(this.camera, this.player.x, this.player.y, deltaMs);
    },

    updatePlayer: function (deltaMs) {
      var input = this.modules && this.modules.Input ? this.modules.Input : null;
      var move = input ? input.getMovementVector() : { x: 0, y: 0 };
      var dtSec = deltaMs / 1000;
      var player = this.player;

      var moveMag = Math.hypot(move.x, move.y);
      var dirX = moveMag > 0 ? move.x / moveMag : 0;
      var dirY = moveMag > 0 ? move.y / moveMag : 0;

      player.vx = dirX * player.speed;
      player.vy = dirY * player.speed;

      var grid = this.currentLevel && this.currentLevel.grid ? this.currentLevel.grid : [];
      var hasGrid = grid.length > 0;
      var pad = hasGrid ? 0 : Constants.PLAYER.CHAMBER_PADDING;
      var worldDims =
        this.modules &&
        this.modules.Levels &&
        typeof this.modules.Levels.getWorldDimensions === "function"
          ? this.modules.Levels.getWorldDimensions(this.currentLevel)
          : { width: Constants.CANVAS_WIDTH, height: Constants.CANVAS_HEIGHT };
      var bounds = {
        minX: pad + player.radius,
        maxX: worldDims.width - pad - player.radius,
        minY: pad + player.radius,
        maxY: worldDims.height - pad - player.radius
      };

      var collision = MarimbaGame.Collision;
      if (collision && typeof collision.moveCircleWithGridCollision === "function") {
        var result = collision.moveCircleWithGridCollision(
          player.x,
          player.y,
          player.vx * dtSec,
          player.vy * dtSec,
          player.radius,
          grid,
          bounds,
          this.unstableTileMap
        );
        player.x = result.x;
        player.y = result.y;
        player.collidedX = result.collidedX;
        player.collidedY = result.collidedY;
      } else {
        player.x = Math.max(bounds.minX, Math.min(bounds.maxX, player.x + player.vx * dtSec));
        player.y = Math.max(bounds.minY, Math.min(bounds.maxY, player.y + player.vy * dtSec));
        player.collidedX = false;
        player.collidedY = false;
      }

      if (moveMag > 0) {
        player.isMoving = true;
        player.animState = "walk";
        player.facingAngle = Math.atan2(dirY, dirX);
        player.facingDirection = resolveFacingDirection(dirX, dirY);
        player.walkTime += deltaMs * Constants.PLAYER.WALK_ANIM_SPEED;
      } else {
        player.isMoving = false;
        player.animState = "idle";
        player.idleTime += deltaMs * Constants.PLAYER.IDLE_ANIM_SPEED;
      }
    },

    render: function () {
      if (this.modules && this.modules.Renderer) {
        this.modules.Renderer.renderFrame(this);
      }
    },

    syncUi: function () {
      this.syncHud();
      this.syncPausePanel();
      this.syncLevelCompletePanel();
      this.syncMenuOverlay();
      this.syncTutorialPanel();
      this.syncAudioControls();
    },

    syncPausePanel: function () {
      var levelName = this.currentLevel ? this.currentLevel.name : "Resonance Chamber";
      if (this.ui && this.ui.pauseKicker) {
        this.ui.pauseKicker.textContent =
          "Chamber " + this.currentLevelNumber + " · " + levelName;
      }
      if (this.ui && this.ui.timeoutKicker) {
        this.ui.timeoutKicker.textContent =
          "Chamber " + this.currentLevelNumber + " · " + levelName;
      }
    },

    syncHud: function () {
      if (!this.ui) {
        return;
      }
      this.syncTimerHud();

      var isTitle = this.state === Constants.GAME_STATES.TITLE;
      var progress = isTitle
        ? { detected: 0, total: 0, kind: "heat" }
        : this.getHeatProgress();
      var allDetected = !isTitle && progress.total > 0 && progress.detected >= progress.total;

      var hasSequencePuzzle = Boolean(
        !isTitle &&
        this.sensors &&
        this.sensors.length > 0 &&
        MarimbaGame.SensorNetwork &&
        MarimbaGame.SensorNetwork.hasSequenceRules(this.sensors)
      );

      if (this.ui.hudLevel) {
        var displayLevel = isTitle ? 1 : this.currentLevelNumber;
        this.ui.hudLevel.textContent =
          displayLevel + " / " + Constants.TOTAL_LEVELS;
      }
      if (this.ui.hudHeatLabel) {
        if (isTitle || progress.total === 0) {
          this.ui.hudHeatLabel.textContent = "Objectives";
        } else if (hasSequencePuzzle) {
          this.ui.hudHeatLabel.textContent = "Puzzle Nodes";
        } else if (progress.kind === "sensor") {
          this.ui.hudHeatLabel.textContent = "Sensor Network";
        } else {
          this.ui.hudHeatLabel.textContent = "Heat Sources";
        }
      }
      if (this.ui.hudHeat) {
        this.ui.hudHeat.textContent = progress.detected + " / " + progress.total;
      }
      if (this.ui.hudHeatPill) {
        this.ui.hudHeatPill.classList.toggle("is-complete", allDetected);
      }
      var activeIndex = !isTitle && this.player ? this.player.pitchIndex : 0;
      if (this.ui.hudPitch) {
        var activePitch = MarimbaGame.Bolometer
          ? MarimbaGame.Bolometer.getPitchBand(activeIndex)
          : Constants.PITCH_BANDS[0];
        this.ui.hudPitch.textContent = activePitch.label + " (" + activePitch.note + ")";
        this.ui.hudPitch.style.color = activePitch.color;
      }
      if (this.ui.hudPitchBars) {
        for (var p = 0; p < this.ui.hudPitchBars.length; p += 1) {
          var bar = this.ui.hudPitchBars[p];
          var barId = Number(bar.getAttribute("data-pitch-bar"));
          bar.classList.toggle("is-active", barId === activeIndex);
        }
      }
      var hasTimingPuzzle = Boolean(
        MarimbaGame.SensorNetwork &&
        typeof MarimbaGame.SensorNetwork.hasTimingWindows === "function" &&
        MarimbaGame.SensorNetwork.hasTimingWindows(this.sensors)
      );

      if (this.ui.hudBeatLabel) {
        this.ui.hudBeatLabel.textContent =
          hasTimingPuzzle &&
          (this.state === Constants.GAME_STATES.PLAYING ||
            this.state === Constants.GAME_STATES.PAUSED)
            ? "Timing Beat"
            : "Dampener Beat";
      }

      if (this.ui.hudBeat) {
        var hasDampeners = Boolean(this.dampeners && this.dampeners.length > 0);
        var dampActive =
          hasDampeners &&
          this.state === Constants.GAME_STATES.PLAYING &&
          MarimbaGame.Dampeners &&
          MarimbaGame.Dampeners.isAnyActive(this.dampeners);
        var dampOpen =
          hasDampeners &&
          this.state === Constants.GAME_STATES.PLAYING &&
          !dampActive;

        if (this.state === Constants.GAME_STATES.LEVEL_COMPLETE) {
          this.ui.hudBeat.textContent = "Complete";
        } else if (this.state === Constants.GAME_STATES.VICTORY) {
          this.ui.hudBeat.textContent = "Harmonic Victory";
          dampOpen = true;
          dampActive = false;
        } else if (this.state === Constants.GAME_STATES.PAUSED) {
          this.ui.hudBeat.textContent = "Paused";
          dampOpen = false;
          dampActive = false;
        } else if (this.state === Constants.GAME_STATES.PLAYING) {
          if (hasDampeners) {
            this.ui.hudBeat.textContent = dampActive ? "Off-Beat Active" : "Open Window";
          } else if (hasTimingPuzzle) {
            if (this.exitUnlocked) {
              this.ui.hudBeat.textContent = "All Synced";
              dampOpen = true;
              dampActive = false;
            } else {
              var beatState = MarimbaGame.SensorNetwork.getChamberBeatState(
                this.sensors,
                this.chamberElapsedMs
              );
              this.ui.hudBeat.textContent = beatState.label;
              dampOpen = beatState.hasReadyTiming ? beatState.anyReadyOpen : beatState.isOnBeat;
              dampActive = beatState.hasReadyTiming && !beatState.anyReadyOpen;
            }
          } else {
            this.ui.hudBeat.textContent = "Ready";
          }
        } else {
          this.ui.hudBeat.textContent = "Standby";
        }

        if (this.ui.hudBeatPill) {
          this.ui.hudBeatPill.classList.toggle("is-dampening", Boolean(dampActive));
          this.ui.hudBeatPill.classList.toggle("is-open", Boolean(dampOpen));
        }
      }
      if (this.ui.hudStatus) {
        var statusText = "Main Menu";
        var isUnlocked = false;
        var isLocked = false;
        var isComplete = false;

        if (this.state === Constants.GAME_STATES.PLAYING) {
          if (this.exitUnlocked) {
            statusText = "Exit Unlocked";
            isUnlocked = true;
          } else if (progress.total === 0) {
            statusText = "Exit Sealed";
            isLocked = true;
          } else if (hasSequencePuzzle) {
            var stageProg = typeof MarimbaGame.SensorNetwork.getStageProgress === "function"
              ? MarimbaGame.SensorNetwork.getStageProgress(this.sensors)
              : null;
            var readyLabels = hasTimingPuzzle && typeof MarimbaGame.SensorNetwork.getReadySensorHints === "function"
              ? MarimbaGame.SensorNetwork.getReadySensorHints(this.sensors)
              : MarimbaGame.SensorNetwork.getReadySensorLabels(this.sensors);
            if (readyLabels.length > 0) {
              statusText = stageProg
                ? "Stage " + stageProg.currentStage + "/" + stageProg.totalStages + " · Next: " + readyLabels.join(", ")
                : "Next: " + readyLabels.join(", ");
            } else {
              statusText = "Exit Locked";
            }
            isLocked = true;
          } else {
            statusText = "Exit Locked";
            isLocked = true;
          }
        } else if (this.state === Constants.GAME_STATES.LEVEL_COMPLETE) {
          statusText = "Level " + this.currentLevelNumber + " Complete";
          isComplete = true;
        } else if (this.state === Constants.GAME_STATES.VICTORY) {
          statusText = "All Chambers Cleared";
          isComplete = true;
        } else if (this.state === Constants.GAME_STATES.PAUSED) {
          statusText = "Paused";
        }

        this.ui.hudStatus.textContent = statusText;
        this.ui.hudStatus.classList.toggle("is-unlocked", isUnlocked);
        this.ui.hudStatus.classList.toggle("is-locked", isLocked);
        this.ui.hudStatus.classList.toggle("is-complete", isComplete);
      }

      var inGameReady = this.state === Constants.GAME_STATES.PLAYING;
      if (this.ui.btnMenu) {
        this.ui.btnMenu.hidden = !inGameReady;
      }
      if (this.ui.btnRestart) {
        this.ui.btnRestart.hidden = !inGameReady;
      }
    },

    syncTimerHud: function () {
      if (!this.ui || !this.ui.hudTimer) {
        return;
      }
      if (this.state === Constants.GAME_STATES.TITLE || this.timeLimitMs <= 0) {
        this.ui.hudTimer.textContent = "Standby";
        if (this.ui.hudTimerPill) {
          this.ui.hudTimerPill.classList.remove("is-dampening");
        }
        return;
      }
      var remainingMs = Math.max(0, this.timeLimitMs - this.chamberElapsedMs);
      var remainingSec = Math.ceil(remainingMs / 1000);
      var mins = Math.floor(remainingSec / 60);
      var secs = remainingSec % 60;
      this.ui.hudTimer.textContent = mins + ":" + (secs < 10 ? "0" + secs : String(secs));
      if (this.ui.hudTimerPill) {
        this.ui.hudTimerPill.classList.toggle(
          "is-dampening",
          this.state === Constants.GAME_STATES.PLAYING && remainingSec <= 15
        );
      }
    },

    syncLevelCompletePanel: function () {
      if (!this.ui) {
        return;
      }

      var stats = this.levelCompleteStats || {
        levelNumber: this.currentLevelNumber,
        levelName: this.currentLevel ? this.currentLevel.name : "Resonance Chamber",
        detectedCount: this.getHeatProgress().detected,
        totalCount: this.getHeatProgress().total,
        objectiveKind: this.getHeatProgress().kind,
        elapsedMs: this.chamberElapsedMs,
        fallCount: this.fallCount
      };

      if (this.ui.completeKicker) {
        this.ui.completeKicker.textContent =
          "Chamber " + stats.levelNumber + " · " + stats.levelName;
      }
      if (this.ui.completeTitle) {
        this.ui.completeTitle.textContent = "LEVEL " + stats.levelNumber + " COMPLETE";
      }
      if (this.ui.completeSubtitle) {
        this.ui.completeSubtitle.textContent =
          stats.objectiveKind === "sensor"
            ? "All network sensors activated and the chamber exit was unlocked."
            : "All hidden heat sources resonated and the chamber exit was unlocked.";
      }
      if (this.ui.completeHeatLabel) {
        this.ui.completeHeatLabel.textContent =
          stats.objectiveKind === "sensor" ? "Sensors" : "Heat Sources";
      }
      if (this.ui.completeHeatValue) {
        this.ui.completeHeatValue.textContent = stats.detectedCount + " / " + stats.totalCount;
      }
      if (this.ui.btnPlaceholderReplay) {
        this.ui.btnPlaceholderReplay.textContent = "REPLAY CHAMBER " + stats.levelNumber;
      }
      if (this.ui.completeTimeValue) {
        this.ui.completeTimeValue.textContent = formatDurationSec(stats.elapsedMs);
      }
      if (this.ui.completeFallsValue) {
        this.ui.completeFallsValue.textContent = String(stats.fallCount);
      }

      var nextLevelNum = stats.levelNumber + 1;
      var Levels = this.modules && this.modules.Levels ? this.modules.Levels : null;
      var nextLevel = Levels ? Levels.getLevel(nextLevelNum) : null;
      var nextName = nextLevel ? nextLevel.name : "Next Chamber";

      if (this.ui.placeholderKicker) {
        this.ui.placeholderKicker.textContent = "Chamber " + nextLevelNum + " · " + nextName;
      }
      if (this.ui.placeholderTitle) {
        this.ui.placeholderTitle.textContent = "CHAMBER " + nextLevelNum + " COMING SOON";
      }
      if (this.ui.placeholderMessage) {
        this.ui.placeholderMessage.textContent =
          'Chamber ' +
          nextLevelNum +
          ' ("' +
          nextName +
          '") is currently a placeholder and is not implemented yet. Your Chamber ' +
          stats.levelNumber +
          " progress is complete.";
      }

      if (this.ui.victoryKicker) {
        this.ui.victoryKicker.textContent =
          "Chambers 1–" + Constants.TOTAL_LEVELS + " Complete · " + stats.levelName;
      }
      if (this.ui.victoryChambersValue) {
        this.ui.victoryChambersValue.textContent =
          Constants.TOTAL_LEVELS + " / " + Constants.TOTAL_LEVELS;
      }
      if (this.ui.victoryTimeValue) {
        var totalRunMs =
          typeof stats.totalElapsedMs === "number"
            ? stats.totalElapsedMs
            : (this.totalCampaignElapsedMs || stats.elapsedMs);
        this.ui.victoryTimeValue.textContent = formatDurationSec(totalRunMs);
      }
      if (this.ui.victoryFallsValue) {
        this.ui.victoryFallsValue.textContent = String(stats.fallCount);
      }
    },

    syncMenuOverlay: function () {
      if (!this.ui || !this.ui.overlay) {
        return;
      }

      var showOverlay =
        this.state === Constants.GAME_STATES.TITLE ||
        this.state === Constants.GAME_STATES.PAUSED ||
        this.state === Constants.GAME_STATES.FAILED ||
        this.state === Constants.GAME_STATES.LEVEL_COMPLETE ||
        this.state === Constants.GAME_STATES.VICTORY;
      this.ui.overlay.classList.toggle("is-hidden", !showOverlay);

      if (this.ui.menuMain) {
        this.ui.menuMain.hidden = this.activeMenuPanel !== MENU_PANELS.MAIN;
      }
      if (this.ui.menuLevelSelect) {
        this.ui.menuLevelSelect.hidden = this.activeMenuPanel !== MENU_PANELS.LEVEL_SELECT;
      }
      if (this.ui.menuHowTo) {
        this.ui.menuHowTo.hidden = this.activeMenuPanel !== MENU_PANELS.HOW_TO_PLAY;
      }
      if (this.ui.menuSettings) {
        this.ui.menuSettings.hidden = this.activeMenuPanel !== MENU_PANELS.SETTINGS;
      }
      if (this.ui.menuPause) {
        this.ui.menuPause.hidden = this.activeMenuPanel !== MENU_PANELS.PAUSED;
      }
      if (this.ui.menuTimeout) {
        this.ui.menuTimeout.hidden = this.activeMenuPanel !== MENU_PANELS.TIMEOUT;
      }
      if (this.ui.menuLevelComplete) {
        this.ui.menuLevelComplete.hidden = this.activeMenuPanel !== MENU_PANELS.LEVEL_COMPLETE;
      }
      if (this.ui.menuLevelPlaceholder) {
        this.ui.menuLevelPlaceholder.hidden =
          this.activeMenuPanel !== MENU_PANELS.LEVEL_PLACEHOLDER;
      }
      if (this.ui.menuVictory) {
        this.ui.menuVictory.hidden = this.activeMenuPanel !== MENU_PANELS.VICTORY;
      }
    },

    syncTutorialPanel: function () {
      if (!this.ui) {
        return;
      }

      var stepIndex = this.tutorialStepIndex;

      if (this.ui.tutorialTabs) {
        for (var i = 0; i < this.ui.tutorialTabs.length; i += 1) {
          var tab = this.ui.tutorialTabs[i];
          var tabIdx = Number(tab.getAttribute("data-tutorial-tab"));
          var isCurrent = tabIdx === stepIndex;
          tab.classList.toggle("is-active", isCurrent);
          tab.setAttribute("aria-selected", String(isCurrent));
        }
      }

      if (this.ui.tutorialSteps) {
        for (var j = 0; j < this.ui.tutorialSteps.length; j += 1) {
          var panel = this.ui.tutorialSteps[j];
          var panelIdx = Number(panel.getAttribute("data-tutorial-step"));
          panel.hidden = panelIdx !== stepIndex;
        }
      }

      if (this.ui.tutorialStepCounter) {
        this.ui.tutorialStepCounter.textContent =
          "Step " + (stepIndex + 1) + " of " + TUTORIAL_STEP_COUNT;
      }

      if (this.ui.btnTutorialPrev) {
        this.ui.btnTutorialPrev.disabled = stepIndex <= 0;
      }

      if (this.ui.btnTutorialNext) {
        this.ui.btnTutorialNext.disabled = stepIndex >= TUTORIAL_STEP_COUNT - 1;
      }
    },

    syncAudioControls: function () {
      if (!this.ui || !this.modules || !this.modules.Audio) {
        return;
      }

      var muted = this.modules.Audio.isMuted();

      if (this.ui.btnMute) {
        this.ui.btnMute.textContent = muted ? "Audio: Off" : "Audio: On";
        this.ui.btnMute.setAttribute("aria-pressed", String(muted));
      }

      if (this.ui.btnSettingsMute) {
        this.ui.btnSettingsMute.setAttribute("aria-pressed", String(muted));
      }

      if (this.ui.btnPauseMute) {
        this.ui.btnPauseMute.setAttribute("aria-pressed", String(muted));
      }

      if (this.ui.pauseMuteLabel) {
        this.ui.pauseMuteLabel.textContent = muted ? "Audio: Off" : "Audio: On";
      }

      if (this.ui.settingsMuteLabel) {
        this.ui.settingsMuteLabel.textContent = muted ? "Muted" : "Unmuted";
      }

      if (this.ui.settingsAudioDesc) {
        this.ui.settingsAudioDesc.textContent = muted
          ? "All sound effects and resonance cues are muted."
          : "Sound effects and marimba resonance cues are enabled.";
      }
    }
  };

  MarimbaGame.Game = GameModule;
})(window);
