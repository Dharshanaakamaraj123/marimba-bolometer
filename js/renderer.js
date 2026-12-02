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

    renderChamberTiles: function (grid, camera) {
      var ctx = this.ctx;
      var size = Constants.TILE_SIZE;
      var TILE_TYPES = Constants.TILE_TYPES;
      var rows = grid.length;
      var cols = rows > 0 ? grid[0].length : 0;

      var camX = camera ? camera.x : 0;
      var camY = camera ? camera.y : 0;
      var viewW = camera ? camera.viewportWidth : Constants.CANVAS_WIDTH;
      var viewH = camera ? camera.viewportHeight : Constants.CANVAS_HEIGHT;

      var startCol = Math.max(0, Math.floor(camX / size) - 1);
      var endCol = Math.min(cols - 1, Math.ceil((camX + viewW) / size) + 1);
      var startRow = Math.max(0, Math.floor(camY / size) - 1);
      var endRow = Math.min(rows - 1, Math.ceil((camY + viewH) / size) + 1);

      for (var row = startRow; row <= endRow; row += 1) {
        for (var col = startCol; col <= endCol; col += 1) {
          var tile = grid[row][col];
          var x = col * size;
          var y = row * size;

          if (tile === TILE_TYPES.WALL) {
            // Solid chamber stone / acoustic baffle wall
            ctx.fillStyle = "#0b101b";
            ctx.fillRect(x, y, size, size);

            // Raised upper baffle face
            ctx.fillStyle = "#1b253a";
            ctx.fillRect(x + 1, y + 1, size - 2, size - 7);

            // Inner chamfered stone cap
            ctx.fillStyle = "#25324d";
            ctx.fillRect(x + 4, y + 4, size - 8, size - 13);

            // Marimba resonator flute grooves
            ctx.fillStyle = "rgba(9, 13, 22, 0.55)";
            ctx.fillRect(x + 11, y + 8, 4, size - 21);
            ctx.fillRect(x + 22, y + 8, 4, size - 21);
            ctx.fillRect(x + 33, y + 8, 4, size - 21);

            // Warm bronze-amber top catchlight & cool cyan rim
            ctx.fillStyle = "rgba(245, 158, 11, 0.24)";
            ctx.fillRect(x + 4, y + 4, size - 8, 2);

            ctx.strokeStyle = "rgba(56, 189, 248, 0.22)";
            ctx.lineWidth = 1;
            ctx.strokeRect(x + 0.5, y + 0.5, size - 1, size - 1);
          } else {
            // Walkable percussion chamber floor tile
            var isEven = (row + col) % 2 === 0;
            ctx.fillStyle = isEven ? "rgba(16, 23, 38, 0.88)" : "rgba(13, 19, 32, 0.88)";
            ctx.fillRect(x, y, size, size);

            // Subtle slate seam and recessed inlay border
            ctx.strokeStyle = "rgba(38, 50, 76, 0.48)";
            ctx.lineWidth = 1;
            ctx.strokeRect(x + 0.5, y + 0.5, size - 1, size - 1);

            ctx.strokeStyle = "rgba(255, 255, 255, 0.03)";
            ctx.strokeRect(x + 5.5, y + 5.5, size - 11, size - 11);

            // Tiny corner acoustic rivet accent
            ctx.fillStyle = "rgba(56, 189, 248, 0.12)";
            ctx.fillRect(x + 4, y + 4, 2, 2);

            // Ambient occlusion shadow cast below solid walls
            if (row > 0 && grid[row - 1][col] === TILE_TYPES.WALL) {
              ctx.fillStyle = "rgba(4, 6, 11, 0.45)";
              ctx.fillRect(x, y, size, 6);
            }

            if (tile === TILE_TYPES.START) {
              ctx.strokeStyle = "rgba(20, 184, 166, 0.42)";
              ctx.lineWidth = 1.5;
              ctx.strokeRect(x + 7, y + 7, size - 14, size - 14);

              ctx.beginPath();
              ctx.arc(x + size * 0.5, y + size * 0.5, 9, 0, Math.PI * 2);
              ctx.strokeStyle = "rgba(245, 158, 11, 0.35)";
              ctx.stroke();
            }
          }
        }
      }
    },

    renderViewportVignette: function () {
      var ctx = this.ctx;
      var w = Constants.CANVAS_WIDTH;
      var h = Constants.CANVAS_HEIGHT;
      var vignette = ctx.createRadialGradient(
        w * 0.5,
        h * 0.5,
        h * 0.36,
        w * 0.5,
        h * 0.5,
        w * 0.65
      );
      vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
      vignette.addColorStop(1, "rgba(3, 5, 10, 0.42)");
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, w, h);
    },

    renderGameReadyStage: function (game) {
      var ctx = this.ctx;
      var w = Constants.CANVAS_WIDTH;
      var h = Constants.CANVAS_HEIGHT;
      var pad = Constants.PLAYER.CHAMBER_PADDING;
      var levelInfo =
        game.currentLevel ||
        (game.modules && game.modules.Levels
          ? game.modules.Levels.getLevel(game.currentLevelNumber)
          : null);
      var levelName = levelInfo ? levelInfo.name : "Resonance Chamber";
      var hasGrid = Boolean(levelInfo && levelInfo.grid && levelInfo.grid.length > 0);
      var camX = game.camera ? Math.round(game.camera.x) : 0;
      var camY = game.camera ? Math.round(game.camera.y) : 0;

      // World space rendering (camera-offset aligned for tiles and player)
      ctx.save();
      ctx.translate(-camX, -camY);

      if (hasGrid) {
        this.renderChamberTiles(levelInfo.grid, game.camera);
      } else {
        // Chamber perimeter frame fallback when no grid is defined
        ctx.strokeStyle = "rgba(20, 184, 166, 0.38)";
        ctx.lineWidth = 2;
        ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

        ctx.fillStyle = "rgba(245, 158, 11, 0.45)";
        var corners = [
          [pad, pad],
          [w - pad, pad],
          [pad, h - pad],
          [w - pad, h - pad]
        ];
        for (var c = 0; c < corners.length; c += 1) {
          ctx.fillRect(corners[c][0] - 3, corners[c][1] - 3, 6, 6);
        }
      }

      if (game.player) {
        this.renderPlayerAimGuide(game.player);
        this.renderPlayer(game.player);
      }

      ctx.restore();

      // Screen space atmospheric vignette & chamber header
      this.renderViewportVignette();

      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(245, 158, 11, 0.9)";
      ctx.font = "600 12px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(
        "CHAMBER " + game.currentLevelNumber + " · " + levelName.toUpperCase(),
        w * 0.5,
        hasGrid ? 29 : pad + 24
      );
    },

    renderPlayerAimGuide: function (player) {
      var ctx = this.ctx;
      var bolometer = MarimbaGame.Bolometer;
      var band = bolometer
        ? bolometer.getPitchBand(player.pitchIndex)
        : Constants.PITCH_BANDS[0];
      var guideLen = Constants.BOLOMETER.AIM_GUIDE_LENGTH;
      var aimX = player.x + Math.cos(player.aimAngle) * guideLen;
      var aimY = player.y + Math.sin(player.aimAngle) * guideLen;
      var strikeRatio = player.strikeAnimMs > 0
        ? player.strikeAnimMs / Constants.BOLOMETER.STRIKE_ANIM_MS
        : 0;

      // Pitch-colored tuning ring around explorer
      ctx.save();
      ctx.strokeStyle = band.color;
      ctx.globalAlpha = 0.28 + strikeRatio * 0.45;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(player.x, player.y, player.radius + 5 + strikeRatio * 4, 0, Math.PI * 2);
      ctx.stroke();

      // Dashed bolometer sightline
      ctx.globalAlpha = 0.42 + strikeRatio * 0.35;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(
        player.x + Math.cos(player.aimAngle) * (player.radius + 7),
        player.y + Math.sin(player.aimAngle) * (player.radius + 7)
      );
      ctx.lineTo(aimX, aimY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Aim reticle with pitch-band dot
      ctx.globalAlpha = 0.78;
      ctx.beginPath();
      ctx.arc(aimX, aimY, 6 + strikeRatio * 3, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = band.color;
      ctx.beginPath();
      ctx.arc(aimX, aimY, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Subtle strike-ready / swing flash at mallet tip
      if (strikeRatio > 0) {
        var tipX = player.x + Math.cos(player.aimAngle) * 24;
        var tipY = player.y + Math.sin(player.aimAngle) * 24;
        ctx.globalAlpha = strikeRatio * 0.65;
        ctx.beginPath();
        ctx.arc(tipX, tipY, 8 + (1 - strikeRatio) * 10, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    },

    renderPlayer: function (player) {
      var ctx = this.ctx;
      var bolometer = MarimbaGame.Bolometer;
      var band = bolometer
        ? bolometer.getPitchBand(player.pitchIndex)
        : Constants.PITCH_BANDS[0];
      var stride = player.isMoving ? Math.sin(player.walkTime) : 0;
      var bobY = player.isMoving
        ? -Math.abs(Math.sin(player.walkTime)) * 2.6
        : Math.sin(player.idleTime) * 1.4;
      var breathScale = player.isMoving ? 1 : 1 + Math.sin(player.idleTime) * 0.03;
      var lanternRadius = player.isMoving ? 74 : 68 + Math.sin(player.idleTime) * 4;
      var strikeRatio = player.strikeAnimMs > 0
        ? player.strikeAnimMs / Constants.BOLOMETER.STRIKE_ANIM_MS
        : 0;

      // Personal chamber lantern glow
      var glow = ctx.createRadialGradient(
        player.x,
        player.y,
        4,
        player.x,
        player.y,
        lanternRadius
      );
      glow.addColorStop(0, "rgba(245, 158, 11, 0.24)");
      glow.addColorStop(0.55, "rgba(20, 184, 166, 0.09)");
      glow.addColorStop(1, "rgba(5, 7, 11, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(player.x, player.y, lanternRadius, 0, Math.PI * 2);
      ctx.fill();

      // Ground shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.beginPath();
      ctx.ellipse(player.x, player.y + 10, 14, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // Explorer body rotated to movement facing direction
      ctx.save();
      ctx.translate(player.x, player.y + bobY);
      ctx.rotate(player.facingAngle);
      ctx.scale(breathScale, breathScale);

      // Animated feet (stride forward/back along facing axis)
      var leftFootX = stride * 6.5;
      var rightFootX = -stride * 6.5;
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 1;

      ctx.beginPath();
      ctx.ellipse(leftFootX, -7.5, 5.2, 3.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(rightFootX, 7.5, 5.2, 3.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Explorer cloak / shoulders
      ctx.fillStyle = "#17253d";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(-1, 0, 12.5, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Hood
      ctx.fillStyle = "#0f172a";
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(1, 0, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Aim-aligned mallet & bolometer visor assembly (rotates to player.aimAngle)
      ctx.save();
      ctx.translate(player.x, player.y + bobY);
      ctx.rotate(player.aimAngle);
      ctx.scale(breathScale, breathScale);

      var malletSwing = (player.isMoving ? -stride * 0.18 : Math.sin(player.idleTime) * 0.04)
        - Math.sin(strikeRatio * Math.PI) * 0.55;
      ctx.save();
      ctx.translate(3, 10);
      ctx.rotate(malletSwing);
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(15, 0);
      ctx.stroke();

      // Pitch-band colored mallet head
      ctx.fillStyle = band.color;
      ctx.beginPath();
      ctx.arc(16.5, 0, 4.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Glowing directional visor pointing along aimAngle
      ctx.fillStyle = band.color;
      ctx.beginPath();
      ctx.arc(7.5, 0, 3.2, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.fill();

      // Aim direction chevron
      ctx.strokeStyle = band.color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(13, -4);
      ctx.lineTo(19, 0);
      ctx.lineTo(13, 4);
      ctx.stroke();

      ctx.restore();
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
