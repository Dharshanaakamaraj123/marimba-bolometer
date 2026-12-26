(function (global) {
  "use strict";

  var MarimbaGame = (global.MarimbaGame = global.MarimbaGame || {});

  var MainModule = {
    initialized: false,
    rafId: null,
    lastTimestamp: 0,

    verifyDependencies: function () {
      var required = [
        "Constants",
        "Audio",
        "Input",
        "Entities",
        "Levels",
        "Renderer",
        "Game"
      ];
      var missing = [];

      for (var i = 0; i < required.length; i += 1) {
        if (!MarimbaGame[required[i]]) {
          missing.push(required[i]);
        }
      }

      if (missing.length > 0) {
        throw new Error("Missing MarimbaGame modules: " + missing.join(", "));
      }
    },

    collectDom: function () {
      return {
        canvas: document.getElementById("game-canvas"),
        hudLevel: document.getElementById("hud-level"),
        hudHeat: document.getElementById("hud-heat"),
        hudHeatLabel: document.getElementById("hud-heat-label"),
        hudHeatPill: document.getElementById("hud-heat-pill"),
        hudPitch: document.getElementById("hud-pitch"),
        hudPitchBars: document.querySelectorAll("[data-pitch-bar]"),
        hudBeat: document.getElementById("hud-beat"),
        hudBeatLabel: document.getElementById("hud-beat-label"),
        hudBeatPill: document.getElementById("hud-beat-pill"),
        hudTimer: document.getElementById("hud-timer"),
        hudTimerPill: document.getElementById("hud-timer-pill"),
        hudStatus: document.getElementById("hud-status"),
        btnMenu: document.getElementById("btn-menu"),
        btnMute: document.getElementById("btn-mute"),
        btnRestart: document.getElementById("btn-restart"),
        overlay: document.getElementById("game-overlay"),
        menuMain: document.getElementById("menu-main"),
        menuLevelSelect: document.getElementById("menu-level-select"),
        menuHowTo: document.getElementById("menu-howto"),
        menuSettings: document.getElementById("menu-settings"),
        menuLevelComplete: document.getElementById("menu-level-complete"),
        menuLevelPlaceholder: document.getElementById("menu-level-placeholder"),
        menuVictory: document.getElementById("menu-victory"),
        menuPause: document.getElementById("menu-pause"),
        menuTimeout: document.getElementById("menu-timeout"),
        timeoutKicker: document.getElementById("timeout-kicker"),
        btnTimeoutRetry: document.getElementById("btn-timeout-retry"),
        btnPlay: document.getElementById("btn-play"),
        btnLevelSelect: document.getElementById("btn-level-select"),
        btnLevelSelectClose: document.getElementById("btn-level-select-close"),
        levelSelectButtons: document.querySelectorAll("[data-select-level]"),
        btnHowToPlay: document.getElementById("btn-how-to-play"),
        btnSettings: document.getElementById("btn-settings"),
        btnHowToClose: document.getElementById("btn-howto-close"),
        btnSettingsClose: document.getElementById("btn-settings-close"),
        btnSettingsMute: document.getElementById("btn-settings-mute"),
        completeKicker: document.getElementById("complete-kicker"),
        completeTitle: document.getElementById("complete-title"),
        completeSubtitle: document.getElementById("complete-subtitle"),
        completeHeatLabel: document.getElementById("complete-heat-label"),
        completeHeatValue: document.getElementById("complete-heat-value"),
        completeTimeValue: document.getElementById("complete-time-value"),
        completeFallsValue: document.getElementById("complete-falls-value"),
        btnLevelContinue: document.getElementById("btn-level-continue"),
        btnLevelReplay: document.getElementById("btn-level-replay"),
        btnLevelMenu: document.getElementById("btn-level-menu"),
        placeholderKicker: document.getElementById("placeholder-kicker"),
        placeholderTitle: document.getElementById("placeholder-title"),
        placeholderMessage: document.getElementById("placeholder-message"),
        btnPlaceholderReplay: document.getElementById("btn-placeholder-replay"),
        btnPlaceholderMenu: document.getElementById("btn-placeholder-menu"),
        victoryKicker: document.getElementById("victory-kicker"),
        victoryChambersValue: document.getElementById("victory-chambers-value"),
        victoryTimeValue: document.getElementById("victory-time-value"),
        victoryFallsValue: document.getElementById("victory-falls-value"),
        btnVictoryPlayAgain: document.getElementById("btn-victory-play-again"),
        btnVictoryReplay: document.getElementById("btn-victory-replay"),
        btnVictoryMenu: document.getElementById("btn-victory-menu"),
        pauseKicker: document.getElementById("pause-kicker"),
        pauseMuteLabel: document.getElementById("pause-mute-label"),
        btnPauseResume: document.getElementById("btn-pause-resume"),
        btnPauseRestart: document.getElementById("btn-pause-restart"),
        btnPauseMute: document.getElementById("btn-pause-mute"),
        btnPauseMenu: document.getElementById("btn-pause-menu"),
        settingsMuteLabel: document.getElementById("settings-mute-label"),
        settingsAudioDesc: document.getElementById("settings-audio-desc"),
        tutorialTabs: document.querySelectorAll("[data-tutorial-tab]"),
        tutorialSteps: document.querySelectorAll("[data-tutorial-step]"),
        tutorialStepCounter: document.getElementById("tutorial-step-counter"),
        btnTutorialPrev: document.getElementById("btn-tutorial-prev"),
        btnTutorialNext: document.getElementById("btn-tutorial-next")
      };
    },

    bindMenuUi: function (ui) {
      var Game = MarimbaGame.Game;
      var Audio = MarimbaGame.Audio;

      function handleMuteToggle() {
        Audio.toggleMute();
        if (!Audio.isMuted()) {
          Audio.unlock();
        }
        Game.syncAudioControls();
        if (
          Game.getState() === MarimbaGame.Constants.GAME_STATES.PLAYING &&
          ui.btnMute &&
          document.activeElement === ui.btnMute
        ) {
          ui.btnMute.blur();
        }
      }

      if (ui.btnPlay) {
        ui.btnPlay.addEventListener("click", function () {
          Game.startFromMenu();
        });
      }

      if (ui.btnLevelSelect) {
        ui.btnLevelSelect.addEventListener("click", function () {
          Game.openMenuPanel(Game.MENU_PANELS.LEVEL_SELECT);
        });
      }

      if (ui.btnLevelSelectClose) {
        ui.btnLevelSelectClose.addEventListener("click", function () {
          Game.openMenuPanel(Game.MENU_PANELS.MAIN);
        });
      }

      if (ui.levelSelectButtons) {
        for (var l = 0; l < ui.levelSelectButtons.length; l += 1) {
          ui.levelSelectButtons[l].addEventListener("click", function () {
            var levelNum = Number(this.getAttribute("data-select-level")) || 1;
            Game.startLevel(levelNum);
          });
        }
      }

      if (ui.btnHowToPlay) {
        ui.btnHowToPlay.addEventListener("click", function () {
          Game.openMenuPanel(Game.MENU_PANELS.HOW_TO_PLAY);
        });
      }

      if (ui.btnSettings) {
        ui.btnSettings.addEventListener("click", function () {
          Game.openMenuPanel(Game.MENU_PANELS.SETTINGS);
        });
      }

      if (ui.btnHowToClose) {
        ui.btnHowToClose.addEventListener("click", function () {
          Game.openMenuPanel(Game.MENU_PANELS.MAIN);
        });
      }

      if (ui.tutorialTabs) {
        for (var i = 0; i < ui.tutorialTabs.length; i += 1) {
          ui.tutorialTabs[i].addEventListener("click", function () {
            var idx = Number(this.getAttribute("data-tutorial-tab"));
            Game.setTutorialStep(idx);
          });
        }
      }

      if (ui.btnTutorialPrev) {
        ui.btnTutorialPrev.addEventListener("click", function () {
          Game.stepTutorial(-1);
        });
      }

      if (ui.btnTutorialNext) {
        ui.btnTutorialNext.addEventListener("click", function () {
          Game.stepTutorial(1);
        });
      }

      if (ui.btnSettingsClose) {
        ui.btnSettingsClose.addEventListener("click", function () {
          Game.openMenuPanel(Game.MENU_PANELS.MAIN);
        });
      }

      if (ui.btnMenu) {
        ui.btnMenu.addEventListener("click", function () {
          Game.showMainMenu();
        });
      }

      if (ui.btnRestart) {
        ui.btnRestart.addEventListener("click", function () {
          Game.replayCurrentLevel();
        });
      }

      if (ui.btnLevelContinue) {
        ui.btnLevelContinue.addEventListener("click", function () {
          Game.continueFromLevelComplete();
        });
      }

      if (ui.btnLevelReplay) {
        ui.btnLevelReplay.addEventListener("click", function () {
          Game.replayCurrentLevel();
        });
      }

      if (ui.btnLevelMenu) {
        ui.btnLevelMenu.addEventListener("click", function () {
          Game.showMainMenu();
        });
      }

      if (ui.btnPlaceholderReplay) {
        ui.btnPlaceholderReplay.addEventListener("click", function () {
          Game.enterGameReady();
        });
      }

      if (ui.btnPlaceholderMenu) {
        ui.btnPlaceholderMenu.addEventListener("click", function () {
          Game.currentLevelNumber = 1;
          Game.showMainMenu();
        });
      }

      if (ui.btnVictoryPlayAgain) {
        ui.btnVictoryPlayAgain.addEventListener("click", function () {
          Game.startFromMenu();
        });
      }

      if (ui.btnVictoryReplay) {
        ui.btnVictoryReplay.addEventListener("click", function () {
          Game.replayCurrentLevel();
        });
      }

      if (ui.btnVictoryMenu) {
        ui.btnVictoryMenu.addEventListener("click", function () {
          Game.currentLevelNumber = 1;
          Game.showMainMenu();
        });
      }

      if (ui.btnPauseResume) {
        ui.btnPauseResume.addEventListener("click", function () {
          Game.resumeGame();
        });
      }

      if (ui.btnPauseRestart) {
        ui.btnPauseRestart.addEventListener("click", function () {
          Game.replayCurrentLevel();
        });
      }

      if (ui.btnPauseMute) {
        ui.btnPauseMute.addEventListener("click", handleMuteToggle);
      }

      if (ui.btnPauseMenu) {
        ui.btnPauseMenu.addEventListener("click", function () {
          Game.showMainMenu();
        });
      }

      if (ui.btnTimeoutRetry) {
        ui.btnTimeoutRetry.addEventListener("click", function () {
          Game.replayCurrentLevel();
        });
      }

      if (ui.btnMute) {
        ui.btnMute.addEventListener("click", handleMuteToggle);
      }

      if (ui.btnSettingsMute) {
        ui.btnSettingsMute.addEventListener("click", handleMuteToggle);
      }

      global.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
          if (Game.handleEscape()) {
            event.preventDefault();
          }
        } else if (event.code === "KeyP" || event.key === "p" || event.key === "P") {
          if (
            !event.repeat &&
            !event.ctrlKey &&
            !event.metaKey &&
            !event.altKey &&
            Game.togglePause()
          ) {
            event.preventDefault();
          }
        } else if (event.code === "KeyR" || event.key === "r" || event.key === "R") {
          if (
            !event.repeat &&
            !event.ctrlKey &&
            !event.metaKey &&
            !event.altKey &&
            Game.getState() === MarimbaGame.Constants.GAME_STATES.PLAYING
          ) {
            Game.replayCurrentLevel();
            event.preventDefault();
          }
        } else if (event.key === "m" || event.key === "M") {
          if (!event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey) {
            handleMuteToggle();
          }
        }
      });
    },

    bootstrap: function () {
      if (this.initialized) {
        return;
      }

      this.verifyDependencies();
      var ui = this.collectDom();

      if (!ui.canvas) {
        throw new Error("Missing #game-canvas element.");
      }

      MarimbaGame.Audio.init();
      MarimbaGame.Input.init(ui.canvas);
      MarimbaGame.Entities.init();
      MarimbaGame.Levels.init();
      MarimbaGame.Renderer.init(ui.canvas);
      MarimbaGame.Game.init({
        modules: {
          Constants: MarimbaGame.Constants,
          Audio: MarimbaGame.Audio,
          Input: MarimbaGame.Input,
          Entities: MarimbaGame.Entities,
          Levels: MarimbaGame.Levels,
          Renderer: MarimbaGame.Renderer
        },
        ui: ui
      });

      this.bindMenuUi(ui);
      this.initialized = true;
      this.startLoop();
    },

    startLoop: function () {
      var self = this;

      function tick(timestamp) {
        if (!self.lastTimestamp) {
          self.lastTimestamp = timestamp;
        }

        var rawDelta = timestamp - self.lastTimestamp;
        self.lastTimestamp = timestamp;
        var deltaMs = Math.min(
          Math.max(rawDelta, 0),
          MarimbaGame.Constants.TIMING.MAX_DELTA_MS
        );

        MarimbaGame.Game.update(deltaMs);
        MarimbaGame.Game.render();

        self.rafId = global.requestAnimationFrame(tick);
      }

      this.rafId = global.requestAnimationFrame(tick);
    }
  };

  MarimbaGame.Main = MainModule;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      MainModule.bootstrap();
    });
  } else {
    MainModule.bootstrap();
  }
})(window);
