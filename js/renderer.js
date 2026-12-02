(function (global) {
  "use strict";

  var MarimbaGame = (global.MarimbaGame = global.MarimbaGame || {});
  var Constants = MarimbaGame.Constants;

  function createMenuParticles() {
    var particles = [];
    for (var i = 0; i < 24; i += 1) {
      particles.push({
        x: ((i * 137) % Constants.CANVAS_WIDTH),
        y: ((i * 89) % Constants.CANVAS_HEIGHT),
        radius: 1.2 + (i % 3) * 0.7,
        speedY: 0.012 + (i % 4) * 0.005,
        phase: i * 0.7,
        warm: i % 3 === 0
      });
    }
    return particles;
  }

  var RendererModule = {
    initialized: false,
    canvas: null,
    ctx: null,
    particles: createMenuParticles(),

    init: function (canvasElement) {
      this.canvas = canvasElement || null;
      this.ctx = this.canvas ? this.canvas.getContext("2d") : null;

      if (this.canvas) {
        this.canvas.width = Constants.CANVAS_WIDTH;
        this.canvas.height = Constants.CANVAS_HEIGHT;
      }

      this.initialized = Boolean(this.ctx);
      return this.initialized;
    },

    clear: function () {
      if (!this.ctx) {
        return;
      }
      this.ctx.fillStyle = "#06080d";
      this.ctx.fillRect(0, 0, Constants.CANVAS_WIDTH, Constants.CANVAS_HEIGHT);
    },

    renderChamberBackdrop: function (elapsedMs) {
      var ctx = this.ctx;
      var w = Constants.CANVAS_WIDTH;
      var h = Constants.CANVAS_HEIGHT;
      var tile = Constants.TILE_SIZE;

      // Deep chamber radial gradient
      var bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.45, 40, w * 0.5, h * 0.5, w * 0.65);
      bgGrad.addColorStop(0, "#121a2d");
      bgGrad.addColorStop(0.55, "#0a0e18");
      bgGrad.addColorStop(1, "#05070b");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Subtle chamber tile grid
      ctx.strokeStyle = "rgba(45, 58, 86, 0.25)";
      ctx.lineWidth = 1;
      ctx.beginPath();

      for (var col = 0; col <= Constants.GRID_COLS; col += 1) {
        var gx = col * tile + 0.5;
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
      }

      for (var row = 0; row <= Constants.GRID_ROWS; row += 1) {
        var gy = row * tile + 0.5;
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
      }
      ctx.stroke();

      // Subtle floating thermal motes
      for (var i = 0; i < this.particles.length; i += 1) {
        var p = this.particles[i];
        var py = (p.y - elapsedMs * p.speedY) % h;
        if (py < 0) {
          py += h;
        }
        var px = p.x + Math.sin(elapsedMs * 0.0012 + p.phase) * 14;
        var alpha = 0.16 + 0.14 * Math.sin(elapsedMs * 0.002 + p.phase);

        ctx.fillStyle = p.warm
          ? "rgba(245, 158, 11, " + alpha.toFixed(3) + ")"
          : "rgba(56, 189, 248, " + alpha.toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(px, py, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    },

    renderTitleWavesAndKeys: function (elapsedMs) {
      var ctx = this.ctx;
      var w = Constants.CANVAS_WIDTH;
      var h = Constants.CANVAS_HEIGHT;
      var cx = w * 0.5;
      var cy = h * 0.48;

      // Concentric acoustic sound-wave rings
      for (var r = 0; r < 4; r += 1) {
        var cycle = ((elapsedMs * 0.00022) + r * 0.25) % 1;
        var radius = 50 + cycle * 380;
        var alpha = (1 - cycle) * 0.22;

        ctx.strokeStyle =
          r % 2 === 0
            ? "rgba(245, 158, 11, " + alpha.toFixed(3) + ")"
            : "rgba(20, 184, 166, " + alpha.toFixed(3) + ")";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Subtle marimba key silhouette row along bottom of chamber
      var keyCount = 14;
      var keyGap = 10;
      var keyWidth = 42;
      var totalSpan = keyCount * keyWidth + (keyCount - 1) * keyGap;
      var startX = (w - totalSpan) * 0.5;

      for (var k = 0; k < keyCount; k += 1) {
        var distFromCenter = Math.abs(k - (keyCount - 1) * 0.5);
        var keyHeight = 86 - distFromCenter * 5.5;
        var waveGlow = 0.5 + 0.5 * Math.sin(elapsedMs * 0.0022 - k * 0.45);
        var kx = startX + k * (keyWidth + keyGap);
        var ky = h - keyHeight - 16;

        ctx.fillStyle = "rgba(22, 30, 48, 0.62)";
        ctx.fillRect(kx, ky, keyWidth, keyHeight);

        ctx.strokeStyle = "rgba(245, 158, 11, " + (0.08 + waveGlow * 0.16).toFixed(3) + ")";
        ctx.lineWidth = 1;
        ctx.strokeRect(kx + 0.5, ky + 0.5, keyWidth - 1, keyHeight - 1);

        // Resonator highlight cap
        ctx.fillStyle = "rgba(56, 189, 248, " + (0.06 + waveGlow * 0.12).toFixed(3) + ")";
        ctx.fillRect(kx + 6, ky + 6, keyWidth - 12, 3);
      }
    },

    renderGameReadyStage: function (game) {
      var ctx = this.ctx;
      var w = Constants.CANVAS_WIDTH;
      var h = Constants.CANVAS_HEIGHT;
      var levelInfo =
        game.modules && game.modules.Levels
          ? game.modules.Levels.getLevel(game.currentLevelNumber)
          : null;
      var levelName = levelInfo ? levelInfo.name : "Resonance Chamber";
      var pulse = 0.5 + 0.5 * Math.sin(game.elapsedMs * 0.003);

      // Chamber perimeter frame
      ctx.strokeStyle = "rgba(20, 184, 166, 0.35)";
      ctx.lineWidth = 2;
      ctx.strokeRect(24, 24, w - 48, h - 48);

      // Center standby resonance emblem
      ctx.strokeStyle = "rgba(245, 158, 11, " + (0.22 + pulse * 0.2).toFixed(3) + ")";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.5 - 24, 34 + pulse * 10, 0, Math.PI * 2);
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillStyle = "#f59e0b";
      ctx.font = "600 13px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText("CHAMBER " + game.currentLevelNumber + " · GAME READY", w * 0.5, h * 0.5 + 34);

      ctx.fillStyle = "#eef2fa";
      ctx.font = "700 22px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(levelName, w * 0.5, h * 0.5 + 64);

      ctx.fillStyle = "#97a5c2";
      ctx.font = "400 14px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(
        "Chamber initialized. Gameplay mechanics will be added in upcoming phases.",
        w * 0.5,
        h * 0.5 + 94
      );
    },

    renderFrame: function (game) {
      if (!this.ctx) {
        return;
      }

      var elapsedMs = game ? game.elapsedMs : 0;
      this.clear();
      this.renderChamberBackdrop(elapsedMs);

      if (game && game.state === Constants.GAME_STATES.PLAYING) {
        this.renderGameReadyStage(game);
      } else {
        this.renderTitleWavesAndKeys(elapsedMs);
      }
    }
  };

  MarimbaGame.Renderer = RendererModule;
})(window);
