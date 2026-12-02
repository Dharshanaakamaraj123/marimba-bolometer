(function (global) {
  "use strict";

  var MarimbaGame = (global.MarimbaGame = global.MarimbaGame || {});
  var Constants = MarimbaGame.Constants;

  var EntitiesModule = {
    initialized: false,

    init: function () {
      this.initialized = true;
    },

    createPlayer: function (x, y) {
      return {
        x: typeof x === "number" ? x : Constants.CANVAS_WIDTH * 0.5,
        y: typeof y === "number" ? y : Constants.CANVAS_HEIGHT * 0.5,
        vx: 0,
        vy: 0,
        radius: Constants.PLAYER.RADIUS,
        speed: Constants.PLAYER.SPEED_PX_PER_SEC,
        facingAngle: 0,
        facingDirection: "right",
        aimAngle: 0,
        aimDirection: "right",
        pitchIndex: 0,
        strikeCooldownMs: 0,
        strikeAnimMs: 0,
        strikeCount: 0,
        lastStrike: null,
        isMoving: false,
        animState: "idle",
        walkTime: 0,
        idleTime: 0
      };
    },

    createBolometerPulse: function (x, y, angle, pitchIndex) {
      return {
        x: x || 0,
        y: y || 0,
        angle: angle || 0,
        pitchIndex: pitchIndex || 0,
        active: false
      };
    },

    createHeatSource: function (col, row, pitchIndex) {
      return {
        col: col || 0,
        row: row || 0,
        pitchIndex: pitchIndex || 0,
        detected: false
      };
    },

    createAcousticDampener: function (col, row, phaseOffset) {
      return {
        col: col || 0,
        row: row || 0,
        phaseOffset: phaseOffset || 0,
        active: false
      };
    },

    createUnstableTileState: function (col, row) {
      return {
        col: col || 0,
        row: row || 0,
        status: "intact",
        remainingMs: Constants.TIMING.UNSTABLE_CRUMBLE_MS
      };
    }
  };

  function clampValue(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  var CollisionModule = {
    isSolidTileType: function (tileType) {
      return tileType === Constants.TILE_TYPES.WALL;
    },

    getTileAt: function (grid, col, row) {
      if (!grid || grid.length === 0) {
        return Constants.TILE_TYPES.FLOOR;
      }
      if (row < 0 || row >= grid.length || col < 0 || col >= grid[row].length) {
        return Constants.TILE_TYPES.WALL;
      }
      return grid[row][col];
    },

    isTileSolid: function (grid, col, row) {
      return this.isSolidTileType(this.getTileAt(grid, col, row));
    },

    getTileBounds: function (col, row) {
      var size = Constants.TILE_SIZE;
      return {
        left: col * size,
        top: row * size,
        right: (col + 1) * size,
        bottom: (row + 1) * size
      };
    },

    resolveCircleVsRect: function (cx, cy, radius, rect) {
      var closestX = clampValue(cx, rect.left, rect.right);
      var closestY = clampValue(cy, rect.top, rect.bottom);
      var dx = cx - closestX;
      var dy = cy - closestY;
      var distSq = dx * dx + dy * dy;
      var touchEpsilon = 1e-6;

      if (distSq >= radius * radius - touchEpsilon) {
        return { x: cx, y: cy, collided: false };
      }

      if (distSq > 1e-8) {
        var dist = Math.sqrt(distSq);
        var overlap = radius - dist;
        return {
          x: cx + (dx / dist) * overlap,
          y: cy + (dy / dist) * overlap,
          collided: true
        };
      }

      // Circle center is inside the rectangle: push out along nearest edge
      var penLeft = cx - rect.left;
      var penRight = rect.right - cx;
      var penTop = cy - rect.top;
      var penBottom = rect.bottom - cy;
      var minPen = Math.min(penLeft, penRight, penTop, penBottom);

      if (minPen === penLeft) {
        return { x: rect.left - radius, y: cy, collided: true };
      }
      if (minPen === penRight) {
        return { x: rect.right + radius, y: cy, collided: true };
      }
      if (minPen === penTop) {
        return { x: cx, y: rect.top - radius, collided: true };
      }
      return { x: cx, y: rect.bottom + radius, collided: true };
    },

    resolveCircleGridCollisions: function (cx, cy, radius, grid) {
      if (!grid || grid.length === 0) {
        return { x: cx, y: cy, collided: false };
      }

      var size = Constants.TILE_SIZE;
      var minCol = Math.floor((cx - radius) / size) - 1;
      var maxCol = Math.floor((cx + radius) / size) + 1;
      var minRow = Math.floor((cy - radius) / size) - 1;
      var maxRow = Math.floor((cy + radius) / size) + 1;

      var x = cx;
      var y = cy;
      var anyCollision = false;

      // Run two passes so corner/multi-tile pushouts converge cleanly
      for (var pass = 0; pass < 2; pass += 1) {
        for (var row = minRow; row <= maxRow; row += 1) {
          for (var col = minCol; col <= maxCol; col += 1) {
            if (!this.isTileSolid(grid, col, row)) {
              continue;
            }
            var rect = this.getTileBounds(col, row);
            var resolved = this.resolveCircleVsRect(x, y, radius, rect);
            if (resolved.collided) {
              x = resolved.x;
              y = resolved.y;
              anyCollision = true;
            }
          }
        }
      }

      return { x: x, y: y, collided: anyCollision };
    },

    moveCircleWithGridCollision: function (x, y, dx, dy, radius, grid, bounds) {
      var minX = bounds ? bounds.minX : radius;
      var maxX = bounds ? bounds.maxX : Constants.CANVAS_WIDTH - radius;
      var minY = bounds ? bounds.minY : radius;
      var maxY = bounds ? bounds.maxY : Constants.CANVAS_HEIGHT - radius;

      var maxDelta = Math.max(Math.abs(dx), Math.abs(dy));
      var maxStep = Math.max(1, radius * 0.5);
      var steps = Math.max(1, Math.ceil(maxDelta / maxStep));
      var stepDx = dx / steps;
      var stepDy = dy / steps;

      var nextX = x;
      var nextY = y;
      var collidedX = false;
      var collidedY = false;

      for (var i = 0; i < steps; i += 1) {
        // Horizontal axis step + resolution
        var targetX = nextX + stepDx;
        var clampedX = clampValue(targetX, minX, maxX);
        if (clampedX !== targetX) {
          collidedX = true;
        }
        var resX = this.resolveCircleGridCollisions(clampedX, nextY, radius, grid);
        if (resX.collided) {
          collidedX = true;
        }
        nextX = clampValue(resX.x, minX, maxX);
        nextY = clampValue(resX.y, minY, maxY);

        // Vertical axis step + resolution
        var targetY = nextY + stepDy;
        var clampedY = clampValue(targetY, minY, maxY);
        if (clampedY !== targetY) {
          collidedY = true;
        }
        var resY = this.resolveCircleGridCollisions(nextX, clampedY, radius, grid);
        if (resY.collided) {
          collidedY = true;
        }
        nextX = clampValue(resY.x, minX, maxX);
        nextY = clampValue(resY.y, minY, maxY);
      }

      return {
        x: nextX,
        y: nextY,
        collidedX: collidedX,
        collidedY: collidedY
      };
    }
  };

  var CameraModule = {
    create: function (viewportWidth, viewportHeight, worldWidth, worldHeight) {
      var vw = viewportWidth || Constants.CANVAS_WIDTH;
      var vh = viewportHeight || Constants.CANVAS_HEIGHT;
      var ww = Math.max(vw, worldWidth || vw);
      var wh = Math.max(vh, worldHeight || vh);

      return {
        x: 0,
        y: 0,
        targetX: 0,
        targetY: 0,
        viewportWidth: vw,
        viewportHeight: vh,
        worldWidth: ww,
        worldHeight: wh,
        maxX: Math.max(0, ww - vw),
        maxY: Math.max(0, wh - vh)
      };
    },

    setWorldSize: function (camera, worldWidth, worldHeight) {
      if (!camera) {
        return;
      }
      camera.worldWidth = Math.max(camera.viewportWidth, worldWidth || camera.viewportWidth);
      camera.worldHeight = Math.max(camera.viewportHeight, worldHeight || camera.viewportHeight);
      camera.maxX = Math.max(0, camera.worldWidth - camera.viewportWidth);
      camera.maxY = Math.max(0, camera.worldHeight - camera.viewportHeight);
      camera.x = clampValue(camera.x, 0, camera.maxX);
      camera.y = clampValue(camera.y, 0, camera.maxY);
    },

    computeClampedTarget: function (camera, focusX, focusY) {
      var rawX = focusX - camera.viewportWidth * 0.5;
      var rawY = focusY - camera.viewportHeight * 0.5;
      return {
        x: clampValue(rawX, 0, camera.maxX),
        y: clampValue(rawY, 0, camera.maxY)
      };
    },

    snapTo: function (camera, focusX, focusY) {
      if (!camera) {
        return;
      }
      var target = this.computeClampedTarget(camera, focusX, focusY);
      camera.targetX = target.x;
      camera.targetY = target.y;
      camera.x = target.x;
      camera.y = target.y;
    },

    follow: function (camera, focusX, focusY, deltaMs) {
      if (!camera) {
        return;
      }
      var target = this.computeClampedTarget(camera, focusX, focusY);
      camera.targetX = target.x;
      camera.targetY = target.y;

      var dtSec = Math.max(0, (deltaMs || 0) / 1000);
      var smoothing = Constants.CAMERA.FOLLOW_SMOOTHING;
      var alpha = 1 - Math.exp(-smoothing * dtSec);

      camera.x += (target.x - camera.x) * alpha;
      camera.y += (target.y - camera.y) * alpha;

      if (Math.abs(target.x - camera.x) < Constants.CAMERA.SNAP_THRESHOLD) {
        camera.x = target.x;
      }
      if (Math.abs(target.y - camera.y) < Constants.CAMERA.SNAP_THRESHOLD) {
        camera.y = target.y;
      }

      camera.x = clampValue(camera.x, 0, camera.maxX);
      camera.y = clampValue(camera.y, 0, camera.maxY);
    }
  };

  function resolveDirectionLabel(dx, dy) {
    var angle = Math.atan2(dy, dx);
    var deg = (angle * 180) / Math.PI;
    if (deg >= -22.5 && deg < 22.5) return "right";
    if (deg >= 22.5 && deg < 67.5) return "down-right";
    if (deg >= 67.5 && deg < 112.5) return "down";
    if (deg >= 112.5 && deg < 157.5) return "down-left";
    if (deg >= -67.5 && deg < -22.5) return "up-right";
    if (deg >= -112.5 && deg < -67.5) return "up";
    if (deg >= -157.5 && deg < -112.5) return "up-left";
    return "left";
  }

  var BolometerModule = {
    getPitchBandCount: function () {
      return Constants.PITCH_BANDS.length;
    },

    getPitchBand: function (pitchIndex) {
      var count = Constants.PITCH_BANDS.length;
      var normalized = ((Number(pitchIndex) || 0) % count + count) % count;
      return Constants.PITCH_BANDS[normalized];
    },

    setPitchBand: function (player, pitchIndex) {
      if (!player) {
        return false;
      }
      var count = Constants.PITCH_BANDS.length;
      var nextIndex = ((Number(pitchIndex) || 0) % count + count) % count;
      var changed = player.pitchIndex !== nextIndex;
      player.pitchIndex = nextIndex;
      return changed;
    },

    cyclePitchBand: function (player, delta) {
      if (!player) {
        return false;
      }
      return this.setPitchBand(player, player.pitchIndex + (Number(delta) || 0));
    },

    updateAim: function (player, inputState, keyboardAimVector, camera) {
      if (!player) {
        return;
      }

      var kbX = keyboardAimVector ? keyboardAimVector.x : 0;
      var kbY = keyboardAimVector ? keyboardAimVector.y : 0;

      if (kbX !== 0 || kbY !== 0) {
        player.aimAngle = Math.atan2(kbY, kbX);
        player.aimDirection = resolveDirectionLabel(kbX, kbY);
        return;
      }

      if (
        inputState &&
        inputState.aimMode === "mouse" &&
        inputState.pointer &&
        inputState.pointer.hasMoved
      ) {
        var camX = camera ? Math.round(camera.x) : 0;
        var camY = camera ? Math.round(camera.y) : 0;
        var worldMouseX = inputState.pointer.x + camX;
        var worldMouseY = inputState.pointer.y + camY;
        var dx = worldMouseX - player.x;
        var dy = worldMouseY - player.y;

        if (dx * dx + dy * dy > 1e-6) {
          player.aimAngle = Math.atan2(dy, dx);
          player.aimDirection = resolveDirectionLabel(dx, dy);
        }
        return;
      }

      if (player.isMoving) {
        player.aimAngle = player.facingAngle;
        player.aimDirection = resolveDirectionLabel(
          Math.cos(player.aimAngle),
          Math.sin(player.aimAngle)
        );
      }
    },

    tickTimers: function (player, deltaMs) {
      if (!player) {
        return;
      }
      var dt = Math.max(0, deltaMs || 0);
      if (player.strikeCooldownMs > 0) {
        player.strikeCooldownMs = Math.max(0, player.strikeCooldownMs - dt);
      }
      if (player.strikeAnimMs > 0) {
        player.strikeAnimMs = Math.max(0, player.strikeAnimMs - dt);
      }
    },

    canFire: function (player) {
      return Boolean(player && player.strikeCooldownMs <= 0);
    },

    triggerStrike: function (player, elapsedMs) {
      if (!this.canFire(player)) {
        return null;
      }

      var band = this.getPitchBand(player.pitchIndex);
      player.strikeCooldownMs = Constants.BOLOMETER.STRIKE_COOLDOWN_MS;
      player.strikeAnimMs = Constants.BOLOMETER.STRIKE_ANIM_MS;
      player.strikeCount += 1;
      player.lastStrike = {
        x: player.x,
        y: player.y,
        angle: player.aimAngle,
        pitchIndex: band.id,
        pitchLabel: band.label,
        timestampMs: elapsedMs || 0
      };
      return player.lastStrike;
    }
  };

  MarimbaGame.Entities = EntitiesModule;
  MarimbaGame.Collision = CollisionModule;
  MarimbaGame.Camera = CameraModule;
  MarimbaGame.Bolometer = BolometerModule;
})(window);
