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

    getChamberPalette: function (levelInfo) {
      if (levelInfo && levelInfo.theme === "grand-vault") {
        return {
          backdropCenter: "#24111d",
          backdropMid: "#120a14",
          backdropEdge: "#060409",
          wallBase: "#0a070d",
          wallFace: "#2b1724",
          wallCap: "#3c2132",
          wallCatch: "rgba(251, 191, 36, 0.48)",
          wallTrim: "rgba(244, 63, 94, 0.36)",
          sconceGlow: "rgba(251, 191, 36, ",
          sconceCore: "rgba(254, 240, 138, ",
          floorEven: "rgba(26, 16, 26, 0.95)",
          floorOdd: "rgba(21, 13, 21, 0.95)",
          floorSeam: "rgba(138, 92, 62, 0.45)",
          floorInlay: "rgba(251, 191, 36, 0.065)",
          rivetColor: "rgba(251, 191, 36, 0.28)",
          voidRing: "rgba(251, 191, 36, ",
          headerBorder: "rgba(251, 191, 36, 0.56)",
          headerText: "rgba(253, 224, 71, 0.98)",
          keyInlay: false,
          mazeInlay: false,
          bridgeInlay: false,
          vaultInlay: true
        };
      }

      if (levelInfo && levelInfo.theme === "syncopated-bridges") {
        return {
          backdropCenter: "#101a38",
          backdropMid: "#080e20",
          backdropEdge: "#03050c",
          wallBase: "#060914",
          wallFace: "#182442",
          wallCap: "#22335c",
          wallCatch: "rgba(251, 191, 36, 0.42)",
          wallTrim: "rgba(56, 189, 248, 0.36)",
          sconceGlow: "rgba(245, 158, 11, ",
          sconceCore: "rgba(253, 224, 71, ",
          floorEven: "rgba(18, 28, 52, 0.94)",
          floorOdd: "rgba(14, 22, 42, 0.94)",
          floorSeam: "rgba(66, 94, 148, 0.44)",
          floorInlay: "rgba(251, 191, 36, 0.05)",
          rivetColor: "rgba(56, 189, 248, 0.2)",
          voidRing: "rgba(56, 189, 248, ",
          headerBorder: "rgba(251, 191, 36, 0.48)",
          headerText: "rgba(253, 224, 71, 0.96)",
          keyInlay: false,
          mazeInlay: false,
          bridgeInlay: true
        };
      }

      if (levelInfo && levelInfo.theme === "offbeat-maze") {
        return {
          backdropCenter: "#0d1f26",
          backdropMid: "#071116",
          backdropEdge: "#03070a",
          wallBase: "#050b0e",
          wallFace: "#12262f",
          wallCap: "#1a3742",
          wallCatch: "rgba(20, 184, 166, 0.38)",
          wallTrim: "rgba(245, 158, 11, 0.34)",
          sconceGlow: "rgba(56, 189, 248, ",
          sconceCore: "rgba(125, 211, 252, ",
          floorEven: "rgba(11, 22, 28, 0.94)",
          floorOdd: "rgba(9, 18, 23, 0.94)",
          floorSeam: "rgba(34, 72, 82, 0.45)",
          floorInlay: "rgba(20, 184, 166, 0.045)",
          rivetColor: "rgba(245, 158, 11, 0.18)",
          headerBorder: "rgba(56, 189, 248, 0.44)",
          headerText: "rgba(125, 211, 252, 0.95)",
          keyInlay: false,
          mazeInlay: true
        };
      }

      if (levelInfo && levelInfo.theme === "fragile-keys") {
        return {
          backdropCenter: "#1c1528",
          backdropMid: "#0f0d19",
          backdropEdge: "#05050b",
          wallBase: "#0b0912",
          wallFace: "#271d30",
          wallCap: "#362842",
          wallCatch: "rgba(251, 146, 60, 0.36)",
          wallTrim: "rgba(20, 184, 166, 0.3)",
          sconceGlow: "rgba(20, 184, 166, ",
          sconceCore: "rgba(94, 234, 212, ",
          floorEven: "rgba(27, 20, 34, 0.94)",
          floorOdd: "rgba(21, 16, 28, 0.94)",
          floorSeam: "rgba(128, 82, 56, 0.42)",
          floorInlay: "rgba(251, 191, 36, 0.045)",
          rivetColor: "rgba(251, 146, 60, 0.18)",
          headerBorder: "rgba(20, 184, 166, 0.45)",
          headerText: "rgba(94, 234, 212, 0.95)",
          keyInlay: true
        };
      }

      return {
        backdropCenter: "#121a2d",
        backdropMid: "#0a0e18",
        backdropEdge: "#05070b",
        wallBase: "#0a0f1a",
        wallFace: "#1a2438",
        wallCap: "#23304a",
        wallCatch: "rgba(245, 158, 11, 0.28)",
        wallTrim: "rgba(56, 189, 248, 0.26)",
        sconceGlow: "rgba(245, 158, 11, ",
        sconceCore: "rgba(251, 191, 36, ",
        floorEven: "rgba(16, 23, 38, 0.92)",
        floorOdd: "rgba(13, 19, 32, 0.92)",
        floorSeam: "rgba(38, 50, 76, 0.45)",
        floorInlay: "rgba(255, 255, 255, 0.028)",
        rivetColor: "rgba(56, 189, 248, 0.1)",
        headerBorder: "rgba(245, 158, 11, 0.36)",
        headerText: "rgba(245, 158, 11, 0.94)",
        keyInlay: false
      };
    },

    renderChamberBackdrop: function (elapsedMs, levelInfo) {
      var ctx = this.ctx;
      var w = Constants.CANVAS_WIDTH;
      var h = Constants.CANVAS_HEIGHT;
      var tile = Constants.TILE_SIZE;
      var palette = this.getChamberPalette(levelInfo);

      // Deep chamber radial gradient
      var bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.45, 40, w * 0.5, h * 0.5, w * 0.65);
      bgGrad.addColorStop(0, palette.backdropCenter);
      bgGrad.addColorStop(0.55, palette.backdropMid);
      bgGrad.addColorStop(1, palette.backdropEdge);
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

    isWallAt: function (grid, col, row) {
      if (!grid || row < 0 || row >= grid.length || col < 0 || col >= grid[row].length) {
        return true;
      }
      return grid[row][col] === Constants.TILE_TYPES.WALL;
    },

    renderWallTile: function (grid, col, row, x, y, size, elapsedMs, palette) {
      var ctx = this.ctx;
      var pal = palette || this.getChamberPalette(null);
      var upWall = this.isWallAt(grid, col, row - 1);
      var downWall = this.isWallAt(grid, col, row + 1);
      var leftWall = this.isWallAt(grid, col - 1, row);
      var rightWall = this.isWallAt(grid, col + 1, row);

      // Base dark obsidian masonry body
      ctx.fillStyle = pal.wallBase;
      ctx.fillRect(x, y, size, size);

      // Connected raised stone/baffle body (extends cleanly across adjacent wall tiles)
      var padLeft = leftWall ? 0 : 2;
      var padRight = rightWall ? 0 : 2;
      var padTop = upWall ? 0 : 2;
      var padBottom = downWall ? 0 : 6;

      var faceX = x + padLeft;
      var faceY = y + padTop;
      var faceW = size - padLeft - padRight;
      var faceH = size - padTop - padBottom;

      ctx.fillStyle = pal.wallFace;
      ctx.fillRect(faceX, faceY, faceW, faceH);

      // Inner chamfered acoustic cap
      var capLeft = leftWall ? 0 : 5;
      var capRight = rightWall ? 0 : 5;
      var capTop = upWall ? 0 : 5;
      var capBottom = downWall ? 0 : 10;

      ctx.fillStyle = pal.wallCap;
      ctx.fillRect(
        x + capLeft,
        y + capTop,
        size - capLeft - capRight,
        size - capTop - capBottom
      );

      // Subtle marimba resonator grooves on exposed pillar/wall faces
      ctx.fillStyle = "rgba(9, 13, 22, 0.48)";
      ctx.fillRect(x + 12, y + 8, 4, size - 20);
      ctx.fillRect(x + 22, y + 8, 4, size - 20);
      ctx.fillRect(x + 32, y + 8, 4, size - 20);

      // Exposed edges only: warm bronze-amber top catchlight & cool edge trim
      if (!upWall) {
        ctx.fillStyle = pal.wallCatch;
        ctx.fillRect(faceX + 1, faceY + 1, faceW - 2, 2);
      }

      ctx.strokeStyle = pal.wallTrim;
      ctx.lineWidth = 1;
      ctx.beginPath();
      if (!upWall) {
        ctx.moveTo(x + 0.5, y + 0.5);
        ctx.lineTo(x + size - 0.5, y + 0.5);
      }
      if (!downWall) {
        ctx.moveTo(x + 0.5, y + size - 0.5);
        ctx.lineTo(x + size - 0.5, y + size - 0.5);
      }
      if (!leftWall) {
        ctx.moveTo(x + 0.5, y + 0.5);
        ctx.lineTo(x + 0.5, y + size - 0.5);
      }
      if (!rightWall) {
        ctx.moveTo(x + size - 0.5, y + 0.5);
        ctx.lineTo(x + size - 0.5, y + size - 0.5);
      }
      ctx.stroke();

      // Subtle decorative perimeter resonator sconces on outer boundary walls
      var rows = grid.length;
      var cols = grid[0].length;
      var isTopBoundary = row === 0 && !downWall && col % 4 === 2;
      var isBottomBoundary = row === rows - 1 && !upWall && col % 4 === 2;
      var isSideBoundary =
        ((col === 0 && !rightWall) || (col === cols - 1 && !leftWall)) &&
        row % 3 === 2;

      if (isTopBoundary || isBottomBoundary || isSideBoundary) {
        var sconcePulse = 0.5 + 0.5 * Math.sin((elapsedMs || 0) * 0.0024 + col * 0.7 + row);
        var sx = x + size * 0.5;
        var sy = isTopBoundary ? y + size - 8 : (isBottomBoundary ? y + 8 : y + size * 0.5);

        ctx.fillStyle = pal.sconceGlow + (0.12 + sconcePulse * 0.1).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(sx, sy, 8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = pal.sconceCore + (0.55 + sconcePulse * 0.3).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    },

    renderVoidTile: function (grid, col, row, x, y, size, elapsedMs, palette) {
      var ctx = this.ctx;
      var cx = x + size * 0.5;
      var cy = y + size * 0.5;
      var pal = palette || this.getChamberPalette(null);
      var voidRingColor = pal.voidRing || "rgba(20, 184, 166, ";

      // Deep acoustic resonator chasm
      ctx.fillStyle = "#030408";
      ctx.fillRect(x, y, size, size);

      var chasmGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, size * 0.72);
      chasmGrad.addColorStop(0, "rgba(1, 2, 6, 0.96)");
      chasmGrad.addColorStop(1, "rgba(15, 18, 32, 0.65)");
      ctx.fillStyle = chasmGrad;
      ctx.fillRect(x, y, size, size);

      // Faint cylindrical resonator tube mouth deep below
      var tubePulse = 0.5 + 0.5 * Math.sin((elapsedMs || 0) * 0.0018 + col * 0.6 + row);
      ctx.strokeStyle = voidRingColor + (0.08 + tubePulse * 0.06).toFixed(3) + ")";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, 13, 0, Math.PI * 2);
      ctx.stroke();

      // Suspended platform rim shadows from adjacent walkable tiles
      var VOID_TYPE = Constants.TILE_TYPES.VOID;
      var hasLeftEdge = col > 0 && grid[row][col - 1] !== VOID_TYPE;
      var hasRightEdge = col < grid[row].length - 1 && grid[row][col + 1] !== VOID_TYPE;
      var hasTopEdge = row > 0 && grid[row - 1][col] !== VOID_TYPE;
      var hasBottomEdge = row < grid.length - 1 && grid[row + 1][col] !== VOID_TYPE;

      ctx.fillStyle = "rgba(148, 163, 184, 0.16)";
      if (hasTopEdge) ctx.fillRect(x, y, size, 2);
      if (hasBottomEdge) ctx.fillRect(x, y + size - 2, size, 2);
      if (hasLeftEdge) ctx.fillRect(x, y, 2, size);
      if (hasRightEdge) ctx.fillRect(x + size - 2, y, 2, size);
    },

    renderUnstableTile: function (tileState, x, y, size, elapsedMs) {
      var ctx = this.ctx;
      var status = tileState ? tileState.status : "intact";
      var duration = Constants.TIMING.UNSTABLE_CRUMBLE_MS;

      if (status === "collapsed") {
        // Deep abyssal pit where the unstable slab collapsed
        ctx.fillStyle = "#030408";
        ctx.fillRect(x, y, size, size);

        // Inner depth shading
        var pitGrad = ctx.createRadialGradient(
          x + size * 0.5,
          y + size * 0.5,
          4,
          x + size * 0.5,
          y + size * 0.5,
          size * 0.65
        );
        pitGrad.addColorStop(0, "rgba(1, 2, 5, 0.96)");
        pitGrad.addColorStop(1, "rgba(18, 25, 42, 0.85)");
        ctx.fillStyle = pitGrad;
        ctx.fillRect(x + 2, y + 2, size - 4, size - 4);

        // Broken stone ledge rim
        ctx.strokeStyle = "rgba(100, 116, 139, 0.45)";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 1.5, y + 1.5, size - 3, size - 3);

        // Jagged rim chips
        ctx.fillStyle = "#172033";
        ctx.fillRect(x + 2, y + 2, 7, 4);
        ctx.fillRect(x + size - 10, y + 2, 8, 5);
        ctx.fillRect(x + 3, y + size - 7, 9, 5);
        ctx.fillRect(x + size - 9, y + size - 6, 7, 4);

        // Brief breaking debris animation right after collapse
        if (tileState.collapseAnimMs > 0) {
          var animRatio = tileState.collapseAnimMs / Constants.TIMING.UNSTABLE_COLLAPSE_ANIM_MS;
          var dropOffset = (1 - animRatio) * 10;
          var scale = 0.45 + animRatio * 0.55;
          ctx.save();
          ctx.globalAlpha = animRatio * 0.85;
          ctx.translate(x + size * 0.5, y + size * 0.5 + dropOffset);
          ctx.scale(scale, scale);
          ctx.fillStyle = "#2b364d";
          ctx.fillRect(-14, -12, 11, 10);
          ctx.fillRect(3, -10, 10, 12);
          ctx.fillRect(-10, 3, 12, 9);
          ctx.fillRect(4, 4, 9, 8);
          ctx.restore();
        }
        return;
      }

      var progress = status === "crumbling"
        ? Math.max(0, Math.min(1, 1 - tileState.remainingMs / duration))
        : 0;

      // Progressive tremor/shake as tile nears 2000ms collapse
      var shakeX = 0;
      var shakeY = 0;
      if (status === "crumbling" && progress > 0.3) {
        var intensity = ((progress - 0.3) / 0.7) * 2.4;
        shakeX = Math.sin((elapsedMs || 0) * 0.085 + tileState.col * 3.1) * intensity;
        shakeY = Math.cos((elapsedMs || 0) * 0.095 + tileState.row * 2.7) * intensity;
      }

      // Base dark pit recess underneath trembling slab
      ctx.fillStyle = "#06080f";
      ctx.fillRect(x, y, size, size);

      ctx.save();
      ctx.translate(shakeX, shakeY);

      // Fragile weathered acoustic-wood/slate slab
      ctx.fillStyle = status === "crumbling" ? "#1e2436" : "#182032";
      ctx.fillRect(x + 2, y + 2, size - 4, size - 4);

      // Inner stressed border
      ctx.strokeStyle = status === "crumbling"
        ? "rgba(245, 158, 11, " + (0.4 + progress * 0.5).toFixed(3) + ")"
        : "rgba(245, 158, 11, 0.28)";
      ctx.lineWidth = status === "crumbling" ? 1.4 : 1;
      ctx.strokeRect(x + 3.5, y + 3.5, size - 7, size - 7);

      // Subtle corner fragility markers
      ctx.fillStyle = status === "crumbling"
        ? "rgba(239, 68, 68, " + (0.35 + progress * 0.55).toFixed(3) + ")"
        : "rgba(245, 158, 11, 0.32)";
      ctx.fillRect(x + 5, y + 5, 4, 2);
      ctx.fillRect(x + size - 9, y + 5, 4, 2);
      ctx.fillRect(x + 5, y + size - 7, 4, 2);
      ctx.fillRect(x + size - 9, y + size - 7, 4, 2);

      // Intact hairline crack so player recognizes fragile tiles early
      ctx.strokeStyle = status === "crumbling"
        ? "rgba(251, 146, 60, " + (0.45 + progress * 0.5).toFixed(3) + ")"
        : "rgba(148, 163, 184, 0.32)";
      ctx.lineWidth = status === "crumbling" ? 1.3 + progress * 1.1 : 1;
      ctx.beginPath();
      ctx.moveTo(x + 12, y + 10);
      ctx.lineTo(x + 22, y + 21);
      ctx.lineTo(x + 34, y + 17);
      ctx.stroke();

      // Stage 1+ cracks (crumbling started)
      if (status === "crumbling") {
        ctx.strokeStyle = progress > 0.65
          ? "rgba(239, 68, 68, " + (0.65 + progress * 0.32).toFixed(3) + ")"
          : "rgba(245, 158, 11, " + (0.5 + progress * 0.45).toFixed(3) + ")";
        ctx.lineWidth = 1.4 + progress * 1.2;
        ctx.beginPath();
        ctx.moveTo(x + 22, y + 21);
        ctx.lineTo(x + 19, y + 33);
        ctx.lineTo(x + 11, y + 39);
        ctx.stroke();

        if (progress >= 0.35) {
          ctx.beginPath();
          ctx.moveTo(x + 22, y + 21);
          ctx.lineTo(x + 31, y + 31);
          ctx.lineTo(x + 39, y + 36);
          ctx.moveTo(x + 34, y + 17);
          ctx.lineTo(x + 40, y + 11);
          ctx.stroke();
        }

        if (progress >= 0.68) {
          ctx.beginPath();
          ctx.moveTo(x + 19, y + 33);
          ctx.lineTo(x + 29, y + 41);
          ctx.moveTo(x + 14, y + 24);
          ctx.lineTo(x + 7, y + 27);
          ctx.stroke();
        }

        // Countdown progress bar along bottom edge of crumbling tile
        var barW = Math.max(0, (size - 12) * (1 - progress));
        ctx.fillStyle = "rgba(10, 14, 24, 0.8)";
        ctx.fillRect(x + 6, y + size - 9, size - 12, 3);
        ctx.fillStyle = progress > 0.65 ? "#ef4444" : "#f59e0b";
        ctx.fillRect(x + 6, y + size - 9, barW, 3);
      }

      ctx.restore();
    },

    renderExitTile: function (x, y, size, elapsedMs, game) {
      var ctx = this.ctx;
      var cx = x + size * 0.5;
      var cy = y + size * 0.5;
      var unlocked = Boolean(game && game.exitUnlocked);
      var flashMs = game ? game.exitUnlockFlashMs || 0 : 0;
      var progress = game && typeof game.getHeatProgress === "function"
        ? game.getHeatProgress()
        : { detected: 0, total: 4 };

      ctx.save();

      if (unlocked) {
        var pulse = 0.5 + 0.5 * Math.sin((elapsedMs || 0) * 0.0055);
        var flashMax = Constants.TIMING.EXIT_UNLOCK_FLASH_MS || 2600;
        var flashRatio = flashMs > 0 ? Math.min(1, flashMs / flashMax) : 0;

        // Bright teal & amber harmonic portal aura
        var auraRadius = size * 0.92 + pulse * 6 + flashRatio * 14;
        var aura = ctx.createRadialGradient(cx, cy, 3, cx, cy, auraRadius);
        aura.addColorStop(0, "rgba(254, 243, 199, 0.9)");
        aura.addColorStop(0.32, "rgba(20, 184, 166, 0.58)");
        aura.addColorStop(0.7, "rgba(245, 158, 11, 0.18)");
        aura.addColorStop(1, "rgba(20, 184, 166, 0)");
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(cx, cy, auraRadius, 0, Math.PI * 2);
        ctx.fill();

        // Expanding shockwave ring on unlock
        if (flashRatio > 0) {
          ctx.strokeStyle = "rgba(94, 234, 212, " + (flashRatio * 0.85).toFixed(3) + ")";
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(cx, cy, 16 + (1 - flashRatio) * 58, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Illuminated portal frame
        ctx.strokeStyle = "rgba(94, 234, 212, " + (0.72 + pulse * 0.25).toFixed(3) + ")";
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 4, y + 4, size - 8, size - 8);

        // Pulsing concentric portal rings
        ctx.strokeStyle = "rgba(251, 191, 36, " + (0.65 + pulse * 0.3).toFixed(3) + ")";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(cx, cy, 13 + pulse * 2.5, 0, Math.PI * 2);
        ctx.stroke();

        // Open portal core diamond
        ctx.fillStyle = "#ecfeff";
        ctx.beginPath();
        ctx.moveTo(cx, cy - 7);
        ctx.lineTo(cx + 7, cy);
        ctx.lineTo(cx, cy + 7);
        ctx.lineTo(cx - 7, cy);
        ctx.closePath();
        ctx.fill();

        // Clear floating "EXIT OPEN" pill above tile
        ctx.font = "700 9px 'Segoe UI', system-ui, sans-serif";
        var openLabel = "EXIT OPEN";
        var openW = ctx.measureText(openLabel).width + 10;
        var openX = cx - openW * 0.5;
        var openY = y - 15;
        ctx.fillStyle = "rgba(7, 18, 24, 0.9)";
        ctx.strokeStyle = "rgba(94, 234, 212, 0.85)";
        ctx.lineWidth = 1;
        ctx.fillRect(openX, openY, openW, 13);
        ctx.strokeRect(openX + 0.5, openY + 0.5, openW - 1, 12);
        ctx.fillStyle = "#5eead4";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(openLabel, cx, openY + 7);
      } else {
        // Locked exit seal
        var noticeRatio = game && game.lockedExitNoticeMs > 0
          ? Math.min(1, game.lockedExitNoticeMs / (Constants.TIMING.EXIT_LOCKED_NOTICE_MS || 1400))
          : 0;

        ctx.fillStyle = "rgba(30, 18, 26, 0.45)";
        ctx.fillRect(x + 4, y + 4, size - 8, size - 8);

        ctx.strokeStyle = "rgba(239, 68, 68, " + (0.42 + noticeRatio * 0.45).toFixed(3) + ")";
        ctx.lineWidth = 1.6;
        ctx.strokeRect(x + 5, y + 5, size - 10, size - 10);

        // Sealed barrier ring
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = "rgba(148, 163, 184, 0.55)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(cx, cy, 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Padlock shackle & body
        ctx.strokeStyle = noticeRatio > 0 ? "#fca5a5" : "#94a3b8";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(cx, cy - 2.5, 4.5, Math.PI, 0, false);
        ctx.stroke();

        ctx.fillStyle = noticeRatio > 0 ? "#ef4444" : "#64748b";
        ctx.fillRect(cx - 6, cy - 2, 12, 9);

        // Small locked progress label above tile
        ctx.font = "700 9px 'Segoe UI', system-ui, sans-serif";
        var lockLabel = progress.total > 0
          ? "LOCKED " + progress.detected + "/" + progress.total
          : "SEALED";
        var lockW = ctx.measureText(lockLabel).width + 10;
        var lockX = cx - lockW * 0.5;
        var lockY = y - 15;
        ctx.fillStyle = "rgba(14, 12, 20, 0.86)";
        ctx.strokeStyle = "rgba(239, 68, 68, " + (0.45 + noticeRatio * 0.45).toFixed(3) + ")";
        ctx.lineWidth = 1;
        ctx.fillRect(lockX, lockY, lockW, 13);
        ctx.strokeRect(lockX + 0.5, lockY + 0.5, lockW - 1, 12);
        ctx.fillStyle = noticeRatio > 0 ? "#fca5a5" : "#cbd5e1";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(lockLabel, cx, lockY + 7);
      }

      ctx.restore();
    },

    renderFloorTile: function (grid, col, row, x, y, size, elapsedMs, unstableTileMap, game, palette) {
      var ctx = this.ctx;
      var pal = palette || this.getChamberPalette(null);
      var tile = grid[row][col];
      if (tile === Constants.TILE_TYPES.VOID) {
        this.renderVoidTile(grid, col, row, x, y, size, elapsedMs, pal);
        return;
      }
      if (tile === Constants.TILE_TYPES.UNSTABLE) {
        var tileState = unstableTileMap ? unstableTileMap[col + "_" + row] : null;
        this.renderUnstableTile(tileState, x, y, size, elapsedMs);
        return;
      }
      var isEven = (row + col) % 2 === 0;

      // Walkable percussion chamber slate tile
      ctx.fillStyle = isEven ? pal.floorEven : pal.floorOdd;
      ctx.fillRect(x, y, size, size);

      // Subtle slate seam and recessed acoustic inlay
      ctx.strokeStyle = pal.floorSeam;
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, size - 1, size - 1);

      ctx.strokeStyle = pal.floorInlay;
      ctx.strokeRect(x + 5.5, y + 5.5, size - 11, size - 11);

      // Marimba resonator bar inlays for "Fragile Keys" chamber platforms
      if (pal.keyInlay) {
        ctx.fillStyle = "rgba(251, 146, 60, 0.08)";
        ctx.fillRect(x + 9, y + 10, size - 18, 4);
        ctx.fillRect(x + 9, y + size - 14, size - 18, 4);
        ctx.fillStyle = "rgba(20, 184, 166, 0.09)";
        ctx.fillRect(x + 14, y + size * 0.5 - 1, size - 28, 2);
      }

      // Acoustic waveguide inlays for Chamber 3 maze corridors
      if (pal.mazeInlay) {
        ctx.fillStyle = "rgba(20, 184, 166, 0.075)";
        ctx.fillRect(x + size * 0.5 - 1, y + 12, 2, size - 24);
        ctx.fillRect(x + 12, y + size * 0.5 - 1, size - 24, 2);
        ctx.fillStyle = "rgba(245, 158, 11, 0.11)";
        ctx.fillRect(x + size * 0.5 - 2, y + size * 0.5 - 2, 4, 4);
      }

      // Suspended bridge rails & planks for Chamber 4 ("Syncopated Bridges")
      if (pal.bridgeInlay) {
        var VOID_T = Constants.TILE_TYPES.VOID;
        var voidTop = row > 0 && grid[row - 1][col] === VOID_T;
        var voidBot = row < grid.length - 1 && grid[row + 1][col] === VOID_T;
        var voidLeft = col > 0 && grid[row][col - 1] === VOID_T;
        var voidRight = col < grid[row].length - 1 && grid[row][col + 1] === VOID_T;

        if ((voidTop && voidBot) || (voidLeft && voidRight)) {
          // Narrow bridge plank texture
          ctx.fillStyle = "rgba(251, 191, 36, 0.12)";
          if (voidTop && voidBot) {
            for (var bx = 8; bx < size - 8; bx += 10) {
              ctx.fillRect(x + bx, y + 6, 4, size - 12);
            }
          } else {
            for (var by = 8; by < size - 8; by += 10) {
              ctx.fillRect(x + 6, y + by, size - 12, 4);
            }
          }
        }

        // Guard rails along any void-facing edge
        ctx.fillStyle = "rgba(56, 189, 248, 0.34)";
        if (voidTop) ctx.fillRect(x, y, size, 2);
        if (voidBot) ctx.fillRect(x, y + size - 2, size, 2);
        if (voidLeft) ctx.fillRect(x, y, 2, size);
        if (voidRight) ctx.fillRect(x + size - 2, y, 2, size);
      }

      // Royal bronze & gilded acoustic vault filigree for Chamber 5 ("The Grand Bolometer Vault")
      if (pal.vaultInlay) {
        var V_TYPE = Constants.TILE_TYPES.VOID;
        var vTop = row > 0 && grid[row - 1][col] === V_TYPE;
        var vBot = row < grid.length - 1 && grid[row + 1][col] === V_TYPE;
        var vLeft = col > 0 && grid[row][col - 1] === V_TYPE;
        var vRight = col < grid[row].length - 1 && grid[row][col + 1] === V_TYPE;

        var half = size * 0.5;
        ctx.strokeStyle = "rgba(251, 191, 36, 0.095)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x + half, y + 10);
        ctx.lineTo(x + size - 10, y + half);
        ctx.lineTo(x + half, y + size - 10);
        ctx.lineTo(x + 10, y + half);
        ctx.closePath();
        ctx.stroke();

        // Gilded chasm rails on exposed vault bridges & sanctuary edges
        ctx.fillStyle = "rgba(251, 191, 36, 0.34)";
        if (vTop) ctx.fillRect(x, y, size, 2);
        if (vBot) ctx.fillRect(x, y + size - 2, size, 2);
        if (vLeft) ctx.fillRect(x, y, 2, size);
        if (vRight) ctx.fillRect(x + size - 2, y, 2, size);
      }

      // Subtle corner acoustic rivets
      ctx.fillStyle = pal.rivetColor;
      ctx.fillRect(x + 4, y + 4, 2, 2);
      ctx.fillRect(x + size - 6, y + size - 6, 2, 2);

      // Directional ambient occlusion shadows cast by adjacent solid walls/pillars
      if (this.isWallAt(grid, col, row - 1)) {
        ctx.fillStyle = "rgba(4, 6, 11, 0.46)";
        ctx.fillRect(x, y, size, 6);
      }
      if (this.isWallAt(grid, col - 1, row)) {
        ctx.fillStyle = "rgba(4, 6, 11, 0.28)";
        ctx.fillRect(x, y, 4, size);
      }
      if (this.isWallAt(grid, col + 1, row)) {
        ctx.fillStyle = "rgba(4, 6, 11, 0.28)";
        ctx.fillRect(x + size - 4, y, 4, size);
      }

      if (tile === Constants.TILE_TYPES.START) {
        var padPulse = 0.5 + 0.5 * Math.sin((elapsedMs || 0) * 0.0028);
        var cx = x + size * 0.5;
        var cy = y + size * 0.5;

        // Subtle teal/amber entry pad glow & acoustic ring
        var padGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, size * 0.72);
        padGlow.addColorStop(0, "rgba(20, 184, 166, " + (0.16 + padPulse * 0.06).toFixed(3) + ")");
        padGlow.addColorStop(1, "rgba(20, 184, 166, 0)");
        ctx.fillStyle = padGlow;
        ctx.beginPath();
        ctx.arc(cx, cy, size * 0.72, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "rgba(20, 184, 166, 0.48)";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 7, y + 7, size - 14, size - 14);

        ctx.beginPath();
        ctx.arc(cx, cy, 10 + padPulse * 1.5, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(245, 158, 11, 0.42)";
        ctx.stroke();
      } else if (tile === Constants.TILE_TYPES.EXIT) {
        this.renderExitTile(x, y, size, elapsedMs, game);
      }
    },

    renderChamberTiles: function (grid, camera, elapsedMs, unstableTileMap, game, levelInfo) {
      var size = Constants.TILE_SIZE;
      var TILE_TYPES = Constants.TILE_TYPES;
      var rows = grid.length;
      var cols = rows > 0 ? grid[0].length : 0;
      var palette = this.getChamberPalette(levelInfo);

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
            this.renderWallTile(grid, col, row, x, y, size, elapsedMs, palette);
          } else {
            this.renderFloorTile(
              grid,
              col,
              row,
              x,
              y,
              size,
              elapsedMs,
              unstableTileMap,
              game,
              palette
            );
          }
        }
      }
    },

    renderViewportAtmosphere: function (elapsedMs) {
      var ctx = this.ctx;
      var h = Constants.CANVAS_HEIGHT;

      // Subtle drifting thermal dust motes above the chamber floor
      for (var i = 0; i < this.particles.length; i += 1) {
        var p = this.particles[i];
        var py = (p.y - (elapsedMs || 0) * p.speedY) % h;
        if (py < 0) {
          py += h;
        }
        var px = p.x + Math.sin((elapsedMs || 0) * 0.0011 + p.phase) * 12;
        var alpha = 0.08 + 0.08 * Math.sin((elapsedMs || 0) * 0.002 + p.phase);

        ctx.fillStyle = p.warm
          ? "rgba(245, 158, 11, " + alpha.toFixed(3) + ")"
          : "rgba(56, 189, 248, " + alpha.toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(px, py, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    },

    renderChamberHeader: function (levelNumber, levelName, hasGrid, levelInfo, stageProg) {
      var ctx = this.ctx;
      var w = Constants.CANVAS_WIDTH;
      var pad = Constants.PLAYER.CHAMBER_PADDING;
      var palette = this.getChamberPalette(levelInfo);
      var stageSuffix = stageProg && !stageProg.completedAll
        ? " · STAGE " + stageProg.currentStage + "/" + stageProg.totalStages
        : "";
      var text = "CHAMBER " + levelNumber + " · " + levelName.toUpperCase() + stageSuffix;
      var yCenter = hasGrid ? 24 : pad + 20;

      ctx.save();
      ctx.font = "600 12px 'Segoe UI', system-ui, sans-serif";
      var textWidth = ctx.measureText(text).width;
      var pillW = textWidth + 30;
      var pillH = 22;
      var pillX = (w - pillW) * 0.5;
      var pillY = yCenter - pillH * 0.5;

      ctx.fillStyle = "rgba(8, 12, 22, 0.78)";
      ctx.strokeStyle = palette.headerBorder;
      ctx.lineWidth = 1;
      ctx.fillRect(pillX, pillY, pillW, pillH);
      ctx.strokeRect(pillX + 0.5, pillY + 0.5, pillW - 1, pillH - 1);

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = palette.headerText;
      ctx.fillText(text, w * 0.5, yCenter + 0.5);
      ctx.restore();
    },

    renderExitStatusBanner: function (game) {
      if (!game || game.state !== Constants.GAME_STATES.PLAYING) {
        return;
      }

      var ctx = this.ctx;
      var w = Constants.CANVAS_WIDTH;
      var bannerText = null;
      var alpha = 1;
      var borderColor = "rgba(20, 184, 166, 0.72)";
      var textColor = "#5eead4";

      var progress = typeof game.getHeatProgress === "function"
        ? game.getHeatProgress()
        : { detected: 0, total: 4, kind: "heat" };
      var isSensorNet = progress.kind === "sensor";

      var hasSensorNet = Boolean(game.sensors && game.sensors.length > 0 && MarimbaGame.SensorNetwork);
      var lockedSensor =
        hasSensorNet && typeof MarimbaGame.SensorNetwork.getActiveLockedNotice === "function"
          ? MarimbaGame.SensorNetwork.getActiveLockedNotice(game.sensors)
          : null;
      var timingSensor =
        hasSensorNet && typeof MarimbaGame.SensorNetwork.getActiveTimingNotice === "function"
          ? MarimbaGame.SensorNetwork.getActiveTimingNotice(game.sensors)
          : null;
      var mismatchSensor =
        hasSensorNet && typeof MarimbaGame.SensorNetwork.getActiveMismatchNotice === "function"
          ? MarimbaGame.SensorNetwork.getActiveMismatchNotice(game.sensors)
          : null;
      var showMismatchBanner = Boolean(
        mismatchSensor && (mismatchSensor.sequenceLabel || mismatchSensor.timingMode)
      );

      if (game.exitUnlockFlashMs > 0) {
        bannerText = isSensorNet
          ? "ALL " + progress.total + " SENSORS ACTIVATED · EXIT UNLOCKED"
          : "ALL " + progress.total + " HEAT SOURCES DETECTED · EXIT UNLOCKED";
        alpha = Math.min(1, game.exitUnlockFlashMs / 500);
      } else if (game.lockedExitNoticeMs > 0) {
        if (progress.total > 0) {
          bannerText = isSensorNet
            ? "EXIT LOCKED · ACTIVATE ALL " +
              progress.total +
              " SENSORS (" +
              progress.detected +
              "/" +
              progress.total +
              ")"
            : "EXIT LOCKED · DETECT ALL " +
              progress.total +
              " HEAT SOURCES (" +
              progress.detected +
              "/" +
              progress.total +
              ")";
        } else {
          bannerText = "EXIT SEALED · CHAMBER OBJECTIVES PENDING NEXT PHASE";
        }
        alpha = Math.min(1, game.lockedExitNoticeMs / 350);
        borderColor = "rgba(239, 68, 68, 0.72)";
        textColor = "#fca5a5";
      } else if (lockedSensor) {
        var nodeTag = lockedSensor.sequenceLabel ? "NODE " + lockedSensor.sequenceLabel : "SENSOR";
        var missingList =
          lockedSensor.lastMissingReqLabels && lockedSensor.lastMissingReqLabels.length > 0
            ? lockedSensor.lastMissingReqLabels.join(" + ")
            : "PREREQUISITE";
        bannerText = nodeTag + " LOCKED · ACTIVATE " + missingList + " FIRST";
        alpha = Math.min(1, lockedSensor.lockedTimerMs / 350);
        borderColor = "rgba(245, 158, 11, 0.82)";
        textColor = "#fcd34d";
      } else if (timingSensor) {
        var tNodeTag = timingSensor.sequenceLabel ? "NODE " + timingSensor.sequenceLabel : "SENSOR";
        var windowLabel = MarimbaGame.SensorNetwork.getTimingWindowLabel(timingSensor.timingMode);
        bannerText = tNodeTag + " OFF-WINDOW · STRIKE ON " + windowLabel;
        alpha = Math.min(1, timingSensor.timingErrorMs / 350);
        borderColor = "rgba(251, 146, 60, 0.88)";
        textColor = "#fed7aa";
      } else if (showMismatchBanner) {
        var mNodeTag = mismatchSensor.sequenceLabel ? "NODE " + mismatchSensor.sequenceLabel : "SENSOR";
        var expectedBand = MarimbaGame.Bolometer
          ? MarimbaGame.Bolometer.getPitchBand(mismatchSensor.pitchIndex)
          : null;
        var noteLabel = expectedBand ? expectedBand.note : "MATCHING PITCH";
        bannerText = mNodeTag + " WRONG PITCH · SWITCH TO " + noteLabel;
        alpha = Math.min(1, mismatchSensor.mismatchTimerMs / 350);
        borderColor = "rgba(239, 68, 68, 0.85)";
        textColor = "#fca5a5";
      } else if (game.hazardRestartNoticeMs > 0) {
        bannerText = "HAZARD HIT · CHAMBER RESTARTED";
        alpha = Math.min(1, game.hazardRestartNoticeMs / 350);
        borderColor = "rgba(239, 68, 68, 0.85)";
        textColor = "#fca5a5";
      }

      if (!bannerText) {
        return;
      }

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = "700 12px 'Segoe UI', system-ui, sans-serif";
      var textW = ctx.measureText(bannerText).width;
      var boxW = textW + 32;
      var boxH = 26;
      var boxX = (w - boxW) * 0.5;
      var boxY = 44;

      ctx.fillStyle = "rgba(7, 11, 20, 0.9)";
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 1.2;
      ctx.fillRect(boxX, boxY, boxW, boxH);
      ctx.strokeRect(boxX + 0.5, boxY + 0.5, boxW - 1, boxH - 1);

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = textColor;
      ctx.fillText(bannerText, w * 0.5, boxY + boxH * 0.5 + 0.5);
      ctx.restore();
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
        this.renderChamberTiles(
          levelInfo.grid,
          game.camera,
          game.elapsedMs,
          game.unstableTileMap,
          game,
          levelInfo
        );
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

      if (game.heatSources && game.heatSources.length > 0) {
        this.renderHeatSources(game.heatSources, game.elapsedMs);
      }

      if (game.sensors && game.sensors.length > 0) {
        this.renderSensorNetwork(game.sensors, game.exitPos, game.exitUnlocked, game.elapsedMs);
      }

      if (game.dampeners && game.dampeners.length > 0) {
        this.renderAcousticDampeners(game.dampeners, game.elapsedMs);
      }

      if (game.hazards && game.hazards.length > 0) {
        this.renderMovingHazards(game.hazards, game.elapsedMs);
      }

      if (game.waves && game.waves.length > 0) {
        this.renderBolometerWaves(game.waves);
      }

      if (game.player) {
        this.renderPlayerAimGuide(game.player);
        this.renderPlayer(game.player);
      }

      ctx.restore();

      // Screen space atmosphere, vignette & chamber header plaque
      this.renderViewportAtmosphere(game.elapsedMs);
      this.renderViewportVignette();
      if (game.state === Constants.GAME_STATES.VICTORY) {
        this.renderVictoryHarmonicWaves(game.elapsedMs);
      }
      var stageProg =
        game.sensors &&
        game.sensors.length > 0 &&
        MarimbaGame.SensorNetwork &&
        typeof MarimbaGame.SensorNetwork.getStageProgress === "function"
          ? MarimbaGame.SensorNetwork.getStageProgress(game.sensors)
          : null;
      this.renderChamberHeader(game.currentLevelNumber, levelName, hasGrid, levelInfo, stageProg);
      this.renderExitStatusBanner(game);
    },

    renderVictoryHarmonicWaves: function (elapsedMs) {
      var ctx = this.ctx;
      var w = Constants.CANVAS_WIDTH;
      var h = Constants.CANVAS_HEIGHT;
      var t = (elapsedMs || 0) * 0.001;
      var bands = Constants.PITCH_BANDS;

      ctx.save();
      var wash = ctx.createRadialGradient(w * 0.5, h * 0.5, 24, w * 0.5, h * 0.5, w * 0.58);
      wash.addColorStop(0, "rgba(251, 191, 36, 0.16)");
      wash.addColorStop(0.55, "rgba(20, 184, 166, 0.07)");
      wash.addColorStop(1, "rgba(6, 4, 9, 0)");
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, w, h);

      for (var i = 0; i < 4; i += 1) {
        var progress = ((t * 0.34 + i * 0.25) % 1);
        var radius = 50 + progress * 340;
        var alpha = (1 - progress) * 0.32;
        ctx.strokeStyle = bands[i % bands.length].color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.5, radius, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    },

    renderMovingHazards: function (hazards, elapsedMs) {
      var ctx = this.ctx;
      var time = elapsedMs || 0;

      // 1. Render predictable patrol path tracks & endpoint markers
      ctx.save();
      for (var t = 0; t < hazards.length; t += 1) {
        var tr = hazards[t];
        if (!tr.waypoints || tr.waypoints.length < 2) {
          continue;
        }

        ctx.strokeStyle = "rgba(239, 68, 68, 0.24)";
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(tr.waypoints[0].x, tr.waypoints[0].y);
        for (var w = 1; w < tr.waypoints.length; w += 1) {
          ctx.lineTo(tr.waypoints[w].x, tr.waypoints[w].y);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = "rgba(248, 113, 113, 0.42)";
        for (var p = 0; p < tr.waypoints.length; p += 1) {
          ctx.beginPath();
          ctx.arc(tr.waypoints[p].x, tr.waypoints[p].y, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // 2. Render each moving acoustic-blade hazard with danger aura & movement direction
      for (var i = 0; i < hazards.length; i += 1) {
        var h = hazards[i];
        var radius = h.radius || Constants.HAZARD.RADIUS;
        var pulse = 0.5 + 0.5 * Math.sin(time * 0.009 + i * 1.4);
        var spin = time * 0.0045 * (i % 2 === 0 ? 1 : -1);
        var dangerRadius = radius + 8 + pulse * 3;

        ctx.save();

        // Danger area radial aura & ring
        var aura = ctx.createRadialGradient(h.x, h.y, 2, h.x, h.y, dangerRadius);
        aura.addColorStop(0, "rgba(254, 202, 202, 0.82)");
        aura.addColorStop(0.35, "rgba(239, 68, 68, 0.46)");
        aura.addColorStop(0.75, "rgba(220, 38, 38, 0.16)");
        aura.addColorStop(1, "rgba(220, 38, 38, 0)");

        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(h.x, h.y, dangerRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "rgba(248, 113, 113, " + (0.36 + pulse * 0.28).toFixed(3) + ")";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(h.x, h.y, radius + 5, 0, Math.PI * 2);
        ctx.stroke();

        // Spinning resonance blades
        ctx.save();
        ctx.translate(h.x, h.y);
        ctx.rotate(spin);
        ctx.fillStyle = "#dc2626";
        ctx.strokeStyle = "#fca5a5";
        ctx.lineWidth = 1;
        for (var b = 0; b < 4; b += 1) {
          ctx.rotate(Math.PI * 0.5);
          ctx.beginPath();
          ctx.moveTo(radius - 3, -3);
          ctx.lineTo(radius + 4, 0);
          ctx.lineTo(radius - 3, 3);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        // Core body
        ctx.fillStyle = "#180b10";
        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(h.x, h.y, radius - 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#fecaca";
        ctx.beginPath();
        ctx.arc(h.x, h.y, 4, 0, Math.PI * 2);
        ctx.fill();

        // Movement direction chevron pointing along h.angle
        ctx.save();
        ctx.translate(h.x, h.y);
        ctx.rotate(h.angle || 0);
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(radius + 4, -4.5);
        ctx.lineTo(radius + 10, 0);
        ctx.lineTo(radius + 4, 4.5);
        ctx.stroke();
        ctx.restore();

        ctx.restore();
      }
    },

    renderAcousticDampeners: function (dampeners, elapsedMs) {
      var ctx = this.ctx;
      var time = elapsedMs || 0;

      for (var i = 0; i < dampeners.length; i += 1) {
        var d = dampeners[i];
        var fieldRadius = d.radius || Constants.BOLOMETER.DAMPENER_RADIUS;
        var emitterRadius = d.emitterRadius || Constants.BOLOMETER.DAMPENER_EMITTER_RADIUS;
        var absorbMax = Constants.BOLOMETER.DAMPENER_ABSORB_FLASH_MS || 550;
        var absorbRatio = d.absorbFlashMs > 0 ? Math.min(1, d.absorbFlashMs / absorbMax) : 0;

        ctx.save();

        if (d.active) {
          var pulse = 0.5 + 0.5 * Math.sin(time * 0.012 + i);
          var fieldGrad = ctx.createRadialGradient(d.x, d.y, 4, d.x, d.y, fieldRadius);
          fieldGrad.addColorStop(0, "rgba(245, 158, 11, " + (0.28 + absorbRatio * 0.25).toFixed(3) + ")");
          fieldGrad.addColorStop(0.65, "rgba(239, 68, 68, " + (0.12 + pulse * 0.06).toFixed(3) + ")");
          fieldGrad.addColorStop(1, "rgba(239, 68, 68, 0)");

          ctx.fillStyle = fieldGrad;
          ctx.beginPath();
          ctx.arc(d.x, d.y, fieldRadius, 0, Math.PI * 2);
          ctx.fill();

          // Active outer muffling ring
          ctx.strokeStyle = absorbRatio > 0
            ? "rgba(252, 165, 165, " + (0.65 + absorbRatio * 0.35).toFixed(3) + ")"
            : "rgba(245, 158, 11, " + (0.52 + pulse * 0.24).toFixed(3) + ")";
          ctx.lineWidth = 2 + absorbRatio * 1.4;
          ctx.beginPath();
          ctx.arc(d.x, d.y, fieldRadius, 0, Math.PI * 2);
          ctx.stroke();

          // Inward-pulling muffling ripple showing wave absorption
          var inwardProgress = ((d.phase - 0.5) * 2) % 1;
          var rippleRadius = emitterRadius + (1 - inwardProgress) * (fieldRadius - emitterRadius);
          ctx.strokeStyle = "rgba(251, 191, 36, " + (0.28 + inwardProgress * 0.22).toFixed(3) + ")";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(d.x, d.y, rippleRadius, 0, Math.PI * 2);
          ctx.stroke();

          // Active emitter hardware
          ctx.fillStyle = "#1c1317";
          ctx.strokeStyle = "#f59e0b";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(d.x, d.y, emitterRadius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = absorbRatio > 0 ? "#fca5a5" : "#fbbf24";
          ctx.beginPath();
          ctx.arc(d.x, d.y, 4.5 + pulse * 1.2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Inactive (open window) subtle zone boundary + pre-pulse telegraph
          ctx.setLineDash([5, 6]);
          ctx.strokeStyle = d.telegraphing
            ? "rgba(245, 158, 11, 0.34)"
            : "rgba(148, 163, 184, 0.16)";
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(d.x, d.y, fieldRadius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          // Beat-phase charge arc on emitter
          var chargeRatio = Math.min(1, (d.phase || 0) / 0.5);
          ctx.fillStyle = "rgba(12, 16, 26, 0.9)";
          ctx.strokeStyle = d.telegraphing ? "rgba(245, 158, 11, 0.72)" : "rgba(100, 116, 139, 0.55)";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(d.x, d.y, emitterRadius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.strokeStyle = "rgba(20, 184, 166, 0.65)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(
            d.x,
            d.y,
            emitterRadius - 3,
            -Math.PI * 0.5,
            -Math.PI * 0.5 + Math.PI * 2 * chargeRatio
          );
          ctx.stroke();

          ctx.fillStyle = d.telegraphing ? "#f59e0b" : "#475569";
          ctx.beginPath();
          ctx.arc(d.x, d.y, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Micro-badge when absorbing a wave or while dampening
        if (absorbRatio > 0 || d.active) {
          ctx.font = "700 8px 'Segoe UI', system-ui, sans-serif";
          var label = absorbRatio > 0 ? "MUFFLED" : "MUTE";
          var labelW = ctx.measureText(label).width + 8;
          var labelX = d.x - labelW * 0.5;
          var labelY = d.y - emitterRadius - 15;
          ctx.fillStyle = "rgba(14, 10, 16, 0.9)";
          ctx.strokeStyle = absorbRatio > 0
            ? "rgba(239, 68, 68, 0.85)"
            : "rgba(245, 158, 11, 0.65)";
          ctx.lineWidth = 1;
          ctx.fillRect(labelX, labelY, labelW, 11);
          ctx.strokeRect(labelX + 0.5, labelY + 0.5, labelW - 1, 10);
          ctx.fillStyle = absorbRatio > 0 ? "#fca5a5" : "#fbbf24";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(label, d.x, labelY + 6);
        }

        ctx.restore();
      }
    },

    renderSensorNetwork: function (sensors, exitPos, exitUnlocked, elapsedMs) {
      var ctx = this.ctx;
      var bolometer = MarimbaGame.Bolometer;
      var time = elapsedMs || 0;

      // 1. Render network conduit links between connected sensor nodes (and toward exit)
      ctx.save();
      for (var i = 0; i < sensors.length; i += 1) {
        var srcNode = sensors[i];
        var links = srcNode.links || [];
        for (var l = 0; l < links.length; l += 1) {
          var targetNode = sensors[links[l]];
          if (!targetNode) {
            continue;
          }
          var bothActive = srcNode.activated && targetNode.activated;
          var oneActive = srcNode.activated || targetNode.activated;
          ctx.beginPath();
          ctx.moveTo(srcNode.x, srcNode.y);
          ctx.lineTo(targetNode.x, targetNode.y);
          if (bothActive) {
            ctx.setLineDash([]);
            ctx.strokeStyle = "rgba(20, 184, 166, 0.65)";
            ctx.lineWidth = 2.2;
            ctx.stroke();

            var flowT = (time * 0.0009 + i * 0.25) % 1;
            var px = srcNode.x + (targetNode.x - srcNode.x) * flowT;
            var py = srcNode.y + (targetNode.y - srcNode.y) * flowT;
            ctx.fillStyle = "#5eead4";
            ctx.beginPath();
            ctx.arc(px, py, 2.6, 0, Math.PI * 2);
            ctx.fill();
          } else if (oneActive) {
            ctx.setLineDash([6, 6]);
            ctx.strokeStyle = "rgba(245, 158, 11, 0.36)";
            ctx.lineWidth = 1.4;
            ctx.stroke();
          } else {
            ctx.setLineDash([4, 6]);
            ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      if (exitPos && sensors.length > 0) {
        var hasSequence =
          MarimbaGame.SensorNetwork &&
          MarimbaGame.SensorNetwork.hasSequenceRules(sensors);
        for (var e = 0; e < sensors.length; e += 1) {
          var term = sensors[e];
          var isExitFeeder = hasSequence
            ? !term.links || term.links.length === 0
            : e >= Math.max(0, sensors.length - 2);
          if (!isExitFeeder) {
            continue;
          }
          ctx.beginPath();
          ctx.moveTo(term.x, term.y);
          ctx.lineTo(exitPos.x, exitPos.y);
          if (exitUnlocked) {
            ctx.setLineDash([]);
            ctx.strokeStyle = "rgba(94, 234, 212, 0.72)";
            ctx.lineWidth = 2;
          } else {
            ctx.setLineDash([4, 6]);
            ctx.strokeStyle = term.activated
              ? "rgba(245, 158, 11, 0.35)"
              : "rgba(148, 163, 184, 0.14)";
            ctx.lineWidth = 1.2;
          }
          ctx.stroke();
        }
      }
      ctx.setLineDash([]);
      ctx.restore();

      // 2. Render each sensor pylon with its pitch ring, lock state, activation glow, or mismatch feedback
      var sensorNet = MarimbaGame.SensorNetwork;
      for (var s = 0; s < sensors.length; s += 1) {
        var sensor = sensors[s];
        var band = bolometer
          ? bolometer.getPitchBand(sensor.pitchIndex)
          : Constants.PITCH_BANDS[0];
        var pulse = 0.5 + 0.5 * Math.sin(time * 0.0045 + s * 1.2);
        var reqMet = !sensorNet || sensorNet.areRequirementsMet(sensor, sensors);
        var missingReqs = !reqMet && sensorNet
          ? sensorNet.getMissingRequirementLabels(sensor, sensors)
          : [];

        ctx.save();

        if (sensor.activated) {
          var flashMax = Constants.BOLOMETER.SENSOR_ACTIVATE_FLASH_MS || 1200;
          var flashRatio = sensor.activateFlashMs > 0
            ? Math.min(1, sensor.activateFlashMs / flashMax)
            : 0;
          var auraRadius = 30 + pulse * 5 + flashRatio * 12;

          var aura = ctx.createRadialGradient(
            sensor.x,
            sensor.y,
            2,
            sensor.x,
            sensor.y,
            auraRadius
          );
          aura.addColorStop(0, "rgba(255, 248, 235, 0.95)");
          aura.addColorStop(0.32, band.color);
          aura.addColorStop(0.7, "rgba(20, 184, 166, 0.2)");
          aura.addColorStop(1, "rgba(0, 0, 0, 0)");

          ctx.fillStyle = aura;
          ctx.beginPath();
          ctx.arc(sensor.x, sensor.y, auraRadius, 0, Math.PI * 2);
          ctx.fill();

          if (flashRatio > 0) {
            ctx.strokeStyle = band.color;
            ctx.globalAlpha = flashRatio * 0.8;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.arc(
              sensor.x,
              sensor.y,
              sensor.radius + 8 + (1 - flashRatio) * 32,
              0,
              Math.PI * 2
            );
            ctx.stroke();
          }

          ctx.globalAlpha = 0.95;
          ctx.fillStyle = "#0f172a";
          ctx.strokeStyle = band.color;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(sensor.x, sensor.y, sensor.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#fff7ed";
          ctx.beginPath();
          ctx.arc(sensor.x, sensor.y, 6, 0, Math.PI * 2);
          ctx.fill();
        } else if (!reqMet) {
          var lockMax = Constants.BOLOMETER.SENSOR_LOCKED_MS || 1100;
          var lockRatio = sensor.lockedTimerMs > 0
            ? Math.min(1, sensor.lockedTimerMs / lockMax)
            : 0;

          // Dependency-locked sensor socket
          ctx.fillStyle = "rgba(10, 14, 24, 0.92)";
          ctx.strokeStyle = lockRatio > 0 ? "#f59e0b" : "rgba(148, 163, 184, 0.45)";
          ctx.globalAlpha = lockRatio > 0 ? 0.95 : 0.72;
          ctx.lineWidth = 1.6;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.arc(sensor.x, sensor.y, sensor.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.setLineDash([]);

          // Tiny padlock glyph inside locked sensor
          ctx.strokeStyle = lockRatio > 0 ? "#fcd34d" : "#94a3b8";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(sensor.x, sensor.y - 2, 3.5, Math.PI, 0, false);
          ctx.stroke();
          ctx.fillStyle = lockRatio > 0 ? "#f59e0b" : "#64748b";
          ctx.fillRect(sensor.x - 4.5, sensor.y - 1.5, 9, 6.5);

          if (lockRatio > 0) {
            ctx.strokeStyle = "rgba(245, 158, 11, " + (lockRatio * 0.85).toFixed(3) + ")";
            ctx.globalAlpha = 1;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(
              sensor.x,
              sensor.y,
              sensor.radius + 4 + (1 - lockRatio) * 18,
              0,
              Math.PI * 2
            );
            ctx.stroke();
          }
        } else {
          var mismatchMax = Constants.BOLOMETER.SENSOR_MISMATCH_MS || 900;
          var mismatchRatio = sensor.mismatchTimerMs > 0
            ? Math.min(1, sensor.mismatchTimerMs / mismatchMax)
            : 0;
          var timingErrMax = Constants.BOLOMETER.SENSOR_TIMING_ERROR_MS || 950;
          var timingErrRatio = sensor.timingErrorMs > 0
            ? Math.min(1, sensor.timingErrorMs / timingErrMax)
            : 0;
          var transitionMax = Constants.BOLOMETER.SENSOR_WINDOW_TRANSITION_MS || 260;
          var transitionRatio = sensor.windowTransitionMs > 0
            ? Math.min(1, sensor.windowTransitionMs / transitionMax)
            : 0;
          var hasTiming = Boolean(sensor.timingMode);
          var isWindowOpen = !hasTiming || Boolean(sensor.windowOpen);

          // Beat-synchronized timing halo for Level 4 timing nodes
          if (hasTiming) {
            var ringRadius = sensor.radius + 7;
            ctx.strokeStyle = isWindowOpen
              ? "rgba(45, 212, 191, 0.25)"
              : "rgba(100, 116, 139, 0.22)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(sensor.x, sensor.y, ringRadius, 0, Math.PI * 2);
            ctx.stroke();

            // Active beat arc sweep (top beat = on-beat [0..0.5), bottom beat = off-beat [0.5..1))
            var phaseAngle = -Math.PI * 0.5 + (sensor.timingPhase || 0) * Math.PI * 2;
            ctx.strokeStyle = timingErrRatio > 0
              ? "#fb923c"
              : (isWindowOpen
                ? (sensor.closingSoon ? "#fbbf24" : "#2dd4bf")
                : (sensor.openingSoon ? "#38bdf8" : "rgba(148, 163, 184, 0.5)"));
            ctx.lineWidth = isWindowOpen ? 2.6 : 1.6;
            ctx.beginPath();
            ctx.arc(sensor.x, sensor.y, ringRadius, phaseAngle - 0.55, phaseAngle + 0.55);
            ctx.stroke();

            // Window open/close transition pulse ring
            if (transitionRatio > 0) {
              var expand = sensor.lastWindowTransition === "open"
                ? (1 - transitionRatio) * 14
                : transitionRatio * 10;
              ctx.strokeStyle = sensor.lastWindowTransition === "open"
                ? "rgba(45, 212, 191, " + (transitionRatio * 0.78).toFixed(3) + ")"
                : "rgba(245, 158, 11, " + (transitionRatio * 0.65).toFixed(3) + ")";
              ctx.lineWidth = 1.8;
              ctx.beginPath();
              ctx.arc(sensor.x, sensor.y, sensor.radius + 5 + expand, 0, Math.PI * 2);
              ctx.stroke();
            }
          }

          // Dormant unlocked sensor pylon base
          ctx.fillStyle = "rgba(10, 15, 28, 0.92)";
          ctx.strokeStyle = mismatchRatio > 0
            ? "#ef4444"
            : (timingErrRatio > 0
              ? "#f97316"
              : (hasTiming && !isWindowOpen ? "rgba(148, 163, 184, 0.65)" : band.color));
          ctx.globalAlpha = mismatchRatio > 0 || timingErrRatio > 0
            ? 0.95
            : (isWindowOpen ? 0.68 + pulse * 0.27 : 0.45);
          ctx.lineWidth = isWindowOpen ? 2 : 1.5;
          ctx.beginPath();
          ctx.arc(sensor.x, sensor.y, sensor.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Inner dormant socket core (bright when window open, dimmed when waiting)
          ctx.fillStyle = timingErrRatio > 0
            ? "#fb923c"
            : (hasTiming && isWindowOpen ? "#2dd4bf" : band.color);
          ctx.globalAlpha = isWindowOpen ? 0.42 + pulse * 0.22 : 0.2;
          ctx.beginPath();
          ctx.arc(sensor.x, sensor.y, isWindowOpen ? 5.5 : 4, 0, Math.PI * 2);
          ctx.fill();

          // Expanding crimson mismatch ripple on wrong-pitch strike
          if (mismatchRatio > 0) {
            ctx.strokeStyle = "rgba(239, 68, 68, " + (mismatchRatio * 0.85).toFixed(3) + ")";
            ctx.globalAlpha = 1;
            ctx.lineWidth = 2;
            ctx.setLineDash([4, 3]);
            ctx.beginPath();
            ctx.arc(
              sensor.x,
              sensor.y,
              sensor.radius + 4 + (1 - mismatchRatio) * 16,
              0,
              Math.PI * 2
            );
            ctx.stroke();
            ctx.setLineDash([]);
          }

          // Expanding amber-orange timing ripple when struck outside timing window
          if (timingErrRatio > 0) {
            ctx.strokeStyle = "rgba(249, 115, 22, " + (timingErrRatio * 0.9).toFixed(3) + ")";
            ctx.globalAlpha = 1;
            ctx.lineWidth = 2.2;
            ctx.setLineDash([2, 3]);
            ctx.beginPath();
            ctx.arc(
              sensor.x,
              sensor.y,
              sensor.radius + 5 + (1 - timingErrRatio) * 18,
              0,
              Math.PI * 2
            );
            ctx.stroke();
            ctx.setLineDash([]);
          }
        }

        // Top timing-window status pill for ready timing sensors
        if (!sensor.activated && reqMet && sensor.timingMode) {
          var tShort = sensor.timingMode === "on-beat" ? "ON" : "OFF";
          var tStateText;
          if (sensor.timingErrorMs > 0) {
            tStateText = "OFF WINDOW";
          } else if (sensor.windowOpen) {
            tStateText = sensor.closingSoon ? tShort + " · CLOSING" : tShort + " · OPEN";
          } else {
            tStateText = sensor.openingSoon ? tShort + " · OPENING" : tShort + " · WAIT";
          }
          ctx.globalAlpha = 1;
          ctx.font = "700 8px 'Segoe UI', system-ui, sans-serif";
          var tw = ctx.measureText(tStateText).width + 8;
          var tx = sensor.x - tw * 0.5;
          var ty = sensor.y - sensor.radius - 20;
          ctx.fillStyle = "rgba(7, 10, 18, 0.9)";
          ctx.strokeStyle = sensor.timingErrorMs > 0
            ? "rgba(249, 115, 22, 0.9)"
            : (sensor.windowOpen
              ? (sensor.closingSoon ? "rgba(251, 191, 36, 0.9)" : "rgba(45, 212, 191, 0.88)")
              : (sensor.openingSoon ? "rgba(56, 189, 248, 0.78)" : "rgba(148, 163, 184, 0.42)"));
          ctx.lineWidth = 1;
          ctx.fillRect(tx, ty, tw, 11);
          ctx.strokeRect(tx + 0.5, ty + 0.5, tw - 1, 10);
          ctx.fillStyle = sensor.timingErrorMs > 0
            ? "#fdba74"
            : (sensor.windowOpen
              ? (sensor.closingSoon ? "#fde68a" : "#5eead4")
              : (sensor.openingSoon ? "#7dd3fc" : "#94a3b8"));
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(tStateText, sensor.x, ty + 6);
        }

        // Badge below sensor node (sequence/pitch, mismatch, timing error, or dependency lock)
        ctx.globalAlpha = 1;
        ctx.font = "700 9px 'Segoe UI', system-ui, sans-serif";
        var showLocked = !sensor.activated && !reqMet && sensor.lockedTimerMs > 0;
        var showMismatch = !sensor.activated && reqMet && sensor.mismatchTimerMs > 0;
        var showTimingError = !sensor.activated && reqMet && sensor.timingErrorMs > 0;
        var seqPrefix = sensor.sequenceLabel ? sensor.sequenceLabel + " · " : "";
        var tagText;
        if (showLocked) {
          tagText = "LOCKED · REQ " + missingReqs.join("+");
        } else if (!sensor.activated && !reqMet) {
          tagText = seqPrefix + "REQ " + missingReqs.join("+");
        } else if (showTimingError) {
          tagText = "BAD TIMING";
        } else if (showMismatch) {
          tagText = "MISMATCH";
        } else {
          tagText = seqPrefix + band.note;
        }
        var tagW = ctx.measureText(tagText).width + 8;
        var tagX = sensor.x - tagW * 0.5;
        var tagY = sensor.y + sensor.radius + 3;

        ctx.fillStyle = "rgba(7, 10, 18, 0.88)";
        ctx.strokeStyle = showLocked
          ? "rgba(245, 158, 11, 0.9)"
          : (showTimingError
            ? "rgba(249, 115, 22, 0.9)"
            : (showMismatch
              ? "rgba(239, 68, 68, 0.85)"
              : (!reqMet
                ? "rgba(148, 163, 184, 0.38)"
                : (sensor.activated ? band.color : "rgba(148, 163, 184, 0.45)"))));
        ctx.lineWidth = 1;
        ctx.fillRect(tagX, tagY, tagW, 12);
        ctx.strokeRect(tagX + 0.5, tagY + 0.5, tagW - 1, 11);

        ctx.fillStyle = showLocked
          ? "#fcd34d"
          : (showTimingError
            ? "#fdba74"
            : (showMismatch
              ? "#fca5a5"
              : (!reqMet
                ? "#94a3b8"
                : (sensor.activated ? "#f8fafc" : band.color))));
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(tagText, sensor.x, tagY + 6.5);

        ctx.restore();
      }
    },

    renderHeatSources: function (heatSources, elapsedMs) {
      var ctx = this.ctx;
      var bolometer = MarimbaGame.Bolometer;

      for (var i = 0; i < heatSources.length; i += 1) {
        var src = heatSources[i];

        // Keep undetected sources completely hidden unless hinted or detected
        if (!src.detected && src.hintTimerMs <= 0) {
          continue;
        }

        var band = bolometer
          ? bolometer.getPitchBand(src.pitchIndex)
          : Constants.PITCH_BANDS[0];

        if (src.detected) {
          // Strong, clear thermal beacon for correct-pitch detection
          var pulse = 0.5 + 0.5 * Math.sin((elapsedMs || 0) * 0.005 + i * 1.1);
          var flashRatio = src.detectFlashMs > 0
            ? src.detectFlashMs / Constants.BOLOMETER.DETECT_FLASH_MS
            : 0;
          var auraRadius = 32 + pulse * 6 + flashRatio * 12;

          var aura = ctx.createRadialGradient(src.x, src.y, 2, src.x, src.y, auraRadius);
          aura.addColorStop(0, "rgba(255, 245, 225, 0.92)");
          aura.addColorStop(0.28, band.color);
          aura.addColorStop(0.65, "rgba(245, 158, 11, 0.22)");
          aura.addColorStop(1, "rgba(0, 0, 0, 0)");

          ctx.save();
          ctx.fillStyle = aura;
          ctx.beginPath();
          ctx.arc(src.x, src.y, auraRadius, 0, Math.PI * 2);
          ctx.fill();

          // Crisp resonant ring & diamond core
          ctx.strokeStyle = band.color;
          ctx.lineWidth = 2;
          ctx.globalAlpha = 0.72 + pulse * 0.24;
          ctx.beginPath();
          ctx.arc(src.x, src.y, src.radius + 3 + pulse * 2, 0, Math.PI * 2);
          ctx.stroke();

          if (flashRatio > 0) {
            ctx.globalAlpha = flashRatio * 0.7;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(src.x, src.y, src.radius + 8 + (1 - flashRatio) * 34, 0, Math.PI * 2);
            ctx.stroke();
          }

          ctx.fillStyle = "#fff7ed";
          ctx.globalAlpha = 0.95;
          ctx.beginPath();
          ctx.arc(src.x, src.y, 5.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (src.hintTimerMs > 0) {
          // Subtle, low-alpha thermal clue on incorrect pitch without revealing pitch/core
          var hintRatio = src.hintTimerMs / Constants.BOLOMETER.HINT_DURATION_MS;
          var outerRipple = 12 + (1 - hintRatio) * 22;
          var innerRipple = 6 + (1 - hintRatio) * 14;

          ctx.save();
          var haze = ctx.createRadialGradient(src.x, src.y, 1, src.x, src.y, 28);
          haze.addColorStop(0, "rgba(251, 146, 60, " + (hintRatio * 0.34).toFixed(3) + ")");
          haze.addColorStop(0.55, "rgba(251, 191, 36, " + (hintRatio * 0.14).toFixed(3) + ")");
          haze.addColorStop(1, "rgba(0, 0, 0, 0)");
          ctx.fillStyle = haze;
          ctx.beginPath();
          ctx.arc(src.x, src.y, 28, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = "rgba(251, 191, 36, " + (hintRatio * 0.52).toFixed(3) + ")";
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.arc(src.x, src.y, outerRipple, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = "rgba(253, 224, 171, " + (hintRatio * 0.36).toFixed(3) + ")";
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(src.x, src.y, innerRipple, 0, Math.PI * 2);
          ctx.stroke();

          ctx.setLineDash([]);
          ctx.restore();
        }
      }
    },

    renderBolometerWaves: function (waves) {
      var ctx = this.ctx;
      var bolometer = MarimbaGame.Bolometer;

      for (var i = 0; i < waves.length; i += 1) {
        var wave = waves[i];
        var band = bolometer
          ? bolometer.getPitchBand(wave.pitchIndex)
          : Constants.PITCH_BANDS[0];
        var rangeDenominator = wave.effectiveMaxRange || wave.maxRange;
        var progress = Math.min(1, wave.radius / rangeDenominator);
        var alpha = Math.max(0, 1 - progress);

        if (!wave.rayLimits || wave.rayLimits.length === 0) {
          continue;
        }

        ctx.save();
        // Translucent acoustic-thermal sweep fill clipped by wall rays
        ctx.beginPath();
        ctx.moveTo(wave.originX, wave.originY);
        for (var r = 0; r < wave.rayLimits.length; r += 1) {
          var ray = wave.rayLimits[r];
          var d = Math.min(wave.radius, ray.maxDist);
          ctx.lineTo(
            wave.originX + Math.cos(ray.angle) * d,
            wave.originY + Math.sin(ray.angle) * d
          );
        }
        ctx.closePath();
        ctx.fillStyle = band.color;
        ctx.globalAlpha = alpha * 0.12;
        ctx.fill();

        // Outer wavefront arc segments (broken cleanly where walls obstruct)
        ctx.strokeStyle = band.color;
        ctx.lineWidth = 2.4;
        ctx.globalAlpha = alpha * 0.85;
        ctx.beginPath();
        var drawing = false;
        for (var s = 0; s < wave.rayLimits.length; s += 1) {
          var segRay = wave.rayLimits[s];
          if (wave.radius <= segRay.maxDist + 2) {
            var dist = Math.min(wave.radius, segRay.maxDist);
            var px = wave.originX + Math.cos(segRay.angle) * dist;
            var py = wave.originY + Math.sin(segRay.angle) * dist;
            if (!drawing) {
              ctx.moveTo(px, py);
              drawing = true;
            } else {
              ctx.lineTo(px, py);
            }
          } else {
            drawing = false;
          }
        }
        ctx.stroke();

        // Trailing harmonic arc
        var innerRadius = Math.max(0, wave.radius - 16);
        if (innerRadius > 8) {
          ctx.lineWidth = 1.2;
          ctx.globalAlpha = alpha * 0.4;
          ctx.beginPath();
          var innerDraw = false;
          for (var j = 0; j < wave.rayLimits.length; j += 1) {
            var inRay = wave.rayLimits[j];
            if (innerRadius <= inRay.maxDist + 2) {
              var inDist = Math.min(innerRadius, inRay.maxDist);
              var ix = wave.originX + Math.cos(inRay.angle) * inDist;
              var iy = wave.originY + Math.sin(inRay.angle) * inDist;
              if (!innerDraw) {
                ctx.moveTo(ix, iy);
                innerDraw = true;
              } else {
                ctx.lineTo(ix, iy);
              }
            } else {
              innerDraw = false;
            }
          }
          ctx.stroke();
        }
        ctx.restore();
      }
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
      var inStage = Boolean(
        game &&
        (game.state === Constants.GAME_STATES.PLAYING ||
          game.state === Constants.GAME_STATES.PAUSED ||
          game.state === Constants.GAME_STATES.LEVEL_COMPLETE ||
          game.state === Constants.GAME_STATES.VICTORY)
      );
      this.clear();
      this.renderChamberBackdrop(elapsedMs, inStage ? game.currentLevel : null);

      if (inStage) {
        this.renderGameReadyStage(game);
      } else {
        this.renderTitleWavesAndKeys(elapsedMs);
      }
    }
  };

  MarimbaGame.Renderer = RendererModule;
})(window);
