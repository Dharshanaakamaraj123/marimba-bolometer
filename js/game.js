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
    elapsedMs: 0,
    player: null,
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
      if (this.modules && this.modules.Entities) {
        this.player = this.modules.Entities.createPlayer(
          Constants.CANVAS_WIDTH * 0.5,
          Constants.CANVAS_HEIGHT * 0.5
        );
      }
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

      var minX = Constants.PLAYER.CHAMBER_PADDING + player.radius;
      var maxX = Constants.CANVAS_WIDTH - Constants.PLAYER.CHAMBER_PADDING - player.radius;
      var minY = Constants.PLAYER.CHAMBER_PADDING + player.radius;
      var maxY = Constants.CANVAS_HEIGHT - Constants.PLAYER.CHAMBER_PADDING - player.radius;

      player.x = Math.max(minX, Math.min(maxX, player.x + player.vx * dtSec));
      player.y = Math.max(minY, Math.min(maxY, player.y + player.vy * dtSec));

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
        this.ui.hudHeat.textContent = "0 / 0";
      }
      if (this.ui.hudPitch) {
        var defaultPitch = Constants.PITCH_BANDS[0];
        this.ui.hudPitch.textContent = defaultPitch.label + " (" + defaultPitch.note + ")";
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
