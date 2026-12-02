(function (global) {
  "use strict";

  var MarimbaGame = (global.MarimbaGame = global.MarimbaGame || {});
  var Constants = MarimbaGame.Constants;

  var MENU_PANELS = Object.freeze({
    NONE: "NONE",
    MAIN: "MAIN",
    HOW_TO_PLAY: "HOW_TO_PLAY",
    SETTINGS: "SETTINGS"
  });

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
    fallCount: 0,
    player: null,
    camera: null,
    waves: [],
    heatSources: [],
    unstableTiles: [],
    unstableTileMap: {},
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
      this.currentLevel =
        this.modules && this.modules.Levels
          ? this.modules.Levels.getLevel(this.currentLevelNumber)
          : null;

      if (this.modules && this.modules.Entities) {
        var spawn =
          this.modules.Levels && typeof this.modules.Levels.getSpawnPosition === "function"
            ? this.modules.Levels.getSpawnPosition(this.currentLevel)
            : { x: Constants.CANVAS_WIDTH * 0.5, y: Constants.CANVAS_HEIGHT * 0.5 };
        this.player = this.modules.Entities.createPlayer(spawn.x, spawn.y);
      }

      if (MarimbaGame.Camera) {
        var worldDims =
          this.modules &&
          this.modules.Levels &&
          typeof this.modules.Levels.getWorldDimensions === "function"
            ? this.modules.Levels.getWorldDimensions(this.currentLevel)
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
        this.modules &&
        this.modules.Levels &&
        typeof this.modules.Levels.getHeatSources === "function"
          ? this.modules.Levels.getHeatSources(this.currentLevel)
          : [];
      this.unstableTiles =
        this.modules &&
        this.modules.Levels &&
        typeof this.modules.Levels.getUnstableTiles === "function"
          ? this.modules.Levels.getUnstableTiles(this.currentLevel)
          : [];
      this.unstableTileMap = MarimbaGame.UnstableTiles
        ? MarimbaGame.UnstableTiles.buildLookupMap(this.unstableTiles)
        : {};

      this.activeMenuPanel = MENU_PANELS.NONE;
      this.state = Constants.GAME_STATES.PLAYING;
      this.syncUi();
    },

    handleEscape: function () {
      if (
        this.state === Constants.GAME_STATES.TITLE &&
        (this.activeMenuPanel === MENU_PANELS.HOW_TO_PLAY ||
          this.activeMenuPanel === MENU_PANELS.SETTINGS)
      ) {
        this.openMenuPanel(MENU_PANELS.MAIN);
        return true;
      }

      if (this.state === Constants.GAME_STATES.PLAYING) {
        this.showMainMenu();
        return true;
      }

      return false;
    },

    update: function (deltaMs) {
      var dtMs = deltaMs || 0;
      this.elapsedMs += dtMs;

      if (this.state !== Constants.GAME_STATES.PLAYING || !this.player) {
        return;
      }

      this.updatePlayer(dtMs);
      if (this.updateUnstableTiles(dtMs)) {
        return;
      }
      this.updateCamera(dtMs);
      this.updateBolometer(dtMs);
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

      var pitchChanged = false;
      if (actions.pitchIndex !== null) {
        pitchChanged = bolometer.setPitchBand(this.player, actions.pitchIndex);
      } else if (actions.pitchDelta !== 0) {
        pitchChanged = bolometer.cyclePitchBand(this.player, actions.pitchDelta);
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
        }
      }

      var gridForWaves = this.currentLevel && this.currentLevel.grid ? this.currentLevel.grid : [];
      var newlyDetected = false;
      if (typeof bolometer.updateWaves === "function") {
        newlyDetected = bolometer.updateWaves(this.waves, this.heatSources, gridForWaves, deltaMs);
      }
      if (typeof bolometer.tickHeatSources === "function") {
        bolometer.tickHeatSources(this.heatSources, deltaMs);
      }

      if (pitchChanged || newlyDetected) {
        this.syncHud();
      }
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
      this.syncMenuOverlay();
      this.syncTutorialPanel();
      this.syncAudioControls();
    },

    syncHud: function () {
      if (!this.ui) {
        return;
      }

      if (this.ui.hudLevel) {
        this.ui.hudLevel.textContent =
          this.currentLevelNumber + " / " + Constants.TOTAL_LEVELS;
      }
      if (this.ui.hudHeat) {
        var totalHeat = this.heatSources ? this.heatSources.length : 0;
        var detectedHeat = 0;
        for (var h = 0; h < totalHeat; h += 1) {
          if (this.heatSources[h].detected) {
            detectedHeat += 1;
          }
        }
        this.ui.hudHeat.textContent = detectedHeat + " / " + totalHeat;
      }
      if (this.ui.hudPitch) {
        var activeIndex = this.player ? this.player.pitchIndex : 0;
        var activePitch = MarimbaGame.Bolometer
          ? MarimbaGame.Bolometer.getPitchBand(activeIndex)
          : Constants.PITCH_BANDS[0];
        this.ui.hudPitch.textContent = activePitch.label + " (" + activePitch.note + ")";
        this.ui.hudPitch.style.color = activePitch.color;
      }
      if (this.ui.hudPitchBars) {
        var currentPitchId = this.player ? this.player.pitchIndex : 0;
        for (var p = 0; p < this.ui.hudPitchBars.length; p += 1) {
          var bar = this.ui.hudPitchBars[p];
          var barId = Number(bar.getAttribute("data-pitch-bar"));
          bar.classList.toggle("is-active", barId === currentPitchId);
        }
      }
      if (this.ui.hudBeat) {
        this.ui.hudBeat.textContent =
          this.state === Constants.GAME_STATES.PLAYING ? "Ready" : "Standby";
      }
      if (this.ui.hudStatus) {
        this.ui.hudStatus.textContent =
          this.state === Constants.GAME_STATES.PLAYING ? "Chamber Ready" : "Main Menu";
      }

      var inGameReady = this.state === Constants.GAME_STATES.PLAYING;
      if (this.ui.btnMenu) {
        this.ui.btnMenu.hidden = !inGameReady;
      }
      if (this.ui.btnRestart) {
        this.ui.btnRestart.hidden = !inGameReady;
      }
    },

    syncMenuOverlay: function () {
      if (!this.ui || !this.ui.overlay) {
        return;
      }

      var showOverlay = this.state === Constants.GAME_STATES.TITLE;
      this.ui.overlay.classList.toggle("is-hidden", !showOverlay);

      if (this.ui.menuMain) {
        this.ui.menuMain.hidden = this.activeMenuPanel !== MENU_PANELS.MAIN;
      }
      if (this.ui.menuHowTo) {
        this.ui.menuHowTo.hidden = this.activeMenuPanel !== MENU_PANELS.HOW_TO_PLAY;
      }
      if (this.ui.menuSettings) {
        this.ui.menuSettings.hidden = this.activeMenuPanel !== MENU_PANELS.SETTINGS;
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
