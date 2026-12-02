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
        originX: x || 0,
        originY: y || 0,
        x: x || 0,
        y: y || 0,
        angle: angle || 0,
        pitchIndex: pitchIndex || 0,
        radius: 10,
        prevRadius: 0,
        maxRange: Constants.BOLOMETER.WAVE_MAX_RANGE,
        effectiveMaxRange: Constants.BOLOMETER.WAVE_MAX_RANGE,
        speed: Constants.BOLOMETER.WAVE_SPEED_PX_PER_SEC,
        halfAngle: Constants.BOLOMETER.WAVE_CONE_HALF_ANGLE,
        rayLimits: [],
        hitSourceIds: {},
        hitSensorIds: {},
        hitDampenerIds: {},
        dampened: false,
        active: true
      };
    },

    createHeatSource: function (col, row, pitchIndex, id) {
      var size = Constants.TILE_SIZE;
      var c = col || 0;
      var r = row || 0;
      return {
        id: typeof id === "number" ? id : c + "_" + r,
        col: c,
        row: r,
        x: c * size + size * 0.5,
        y: r * size + size * 0.5,
        radius: Constants.BOLOMETER.HEAT_SOURCE_RADIUS,
        pitchIndex: pitchIndex || 0,
        detected: false,
        hintTimerMs: 0,
        detectFlashMs: 0,
        lastHintPitchIndex: null,
        lastFeedbackType: null
      };
    },

    createSensor: function (col, row, pitchIndex, id, links, options) {
      var size = Constants.TILE_SIZE;
      var c = col || 0;
      var r = row || 0;
      var opts = options || {};
      var bpm = opts.bpm || Constants.TIMING.DEFAULT_BPM || 100;
      var beatMs = 60000 / Math.max(1, bpm);
      var timingMode = opts.timingMode || null;
      return {
        id: typeof id === "number" ? id : c + "_" + r,
        col: c,
        row: r,
        x: c * size + size * 0.5,
        y: r * size + size * 0.5,
        radius: Constants.BOLOMETER.HEAT_SOURCE_RADIUS,
        pitchIndex: pitchIndex || 0,
        links: Array.isArray(links) ? links.slice() : [],
        requires: Array.isArray(opts.requires) ? opts.requires.slice() : [],
        sequenceLabel: opts.sequenceLabel || null,
        stage: typeof opts.stage === "number" ? opts.stage : null,
        bpm: bpm,
        cycleMs: beatMs * 2,
        timingMode: timingMode,
        phaseOffset: opts.phaseOffset || 0,
        timingPhase: 0,
        windowOpen: timingMode !== "off-beat",
        openingSoon: false,
        closingSoon: false,
        windowTransitionMs: 0,
        lastWindowTransition: null,
        activated: false,
        mismatchTimerMs: 0,
        lockedTimerMs: 0,
        timingErrorMs: 0,
        activateFlashMs: 0,
        lastMismatchPitchIndex: null,
        lastMissingReqLabels: [],
        lastFeedbackType: null
      };
    },

    createAcousticDampener: function (col, row, phaseOffset, id, bpm) {
      var size = Constants.TILE_SIZE;
      var c = col || 0;
      var r = row || 0;
      var beatMs = 60000 / (Number(bpm) || 96);
      return {
        id: typeof id === "number" ? id : c + "_" + r,
        col: c,
        row: r,
        x: c * size + size * 0.5,
        y: r * size + size * 0.5,
        radius: Constants.BOLOMETER.DAMPENER_RADIUS,
        emitterRadius: Constants.BOLOMETER.DAMPENER_EMITTER_RADIUS,
        phaseOffset: Number(phaseOffset) || 0,
        beatMs: beatMs,
        cycleMs: beatMs * 2,
        phase: 0,
        active: false,
        telegraphing: false,
        absorbFlashMs: 0,
        absorbCount: 0
      };
    },

    createMovingHazard: function (def, id) {
      var size = Constants.TILE_SIZE;
      var rawWaypoints = def && Array.isArray(def.waypoints) ? def.waypoints : [];
      var waypoints = [];
      for (var i = 0; i < rawWaypoints.length; i += 1) {
        var wp = rawWaypoints[i];
        var col = wp.col || 0;
        var row = wp.row || 0;
        waypoints.push({
          col: col,
          row: row,
          x: col * size + size * 0.5,
          y: row * size + size * 0.5
        });
      }

      var startX = waypoints.length > 0 ? waypoints[0].x : 0;
      var startY = waypoints.length > 0 ? waypoints[0].y : 0;
      var targetIdx = waypoints.length > 1 ? 1 : 0;
      var angle = 0;
      if (waypoints.length > 1) {
        angle = Math.atan2(waypoints[1].y - startY, waypoints[1].x - startX);
      }

      var speed = Number(def && def.speed) || Constants.HAZARD.DEFAULT_SPEED_PX_PER_SEC;
      return {
        id: typeof id === "number" ? id : 0,
        x: startX,
        y: startY,
        initialX: startX,
        initialY: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        angle: angle,
        speed: speed,
        radius: Constants.HAZARD.RADIUS,
        hitRadius: Constants.HAZARD.HIT_RADIUS,
        waypoints: waypoints,
        waypointIndex: 0,
        targetIndex: targetIdx,
        direction: 1,
        pulseTime: 0
      };
    },

    createUnstableTileState: function (col, row) {
      var c = col || 0;
      var r = row || 0;
      return {
        key: c + "_" + r,
        col: c,
        row: r,
        status: "intact",
        elapsedMs: 0,
        remainingMs: Constants.TIMING.UNSTABLE_CRUMBLE_MS,
        collapseAnimMs: 0,
        lastCreakStage: -1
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

    isTileImpassable: function (grid, col, row, unstableTileMap) {
      var tileType = this.getTileAt(grid, col, row);
      if (this.isSolidTileType(tileType) || tileType === Constants.TILE_TYPES.VOID) {
        return true;
      }
      if (unstableTileMap && tileType === Constants.TILE_TYPES.UNSTABLE) {
        var tileState = unstableTileMap[col + "_" + row];
        if (tileState && tileState.status === "collapsed") {
          return true;
        }
      }
      return false;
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

    resolveCircleGridCollisions: function (cx, cy, radius, grid, unstableTileMap) {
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
            if (!this.isTileImpassable(grid, col, row, unstableTileMap)) {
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

    moveCircleWithGridCollision: function (x, y, dx, dy, radius, grid, bounds, unstableTileMap) {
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
        var resX = this.resolveCircleGridCollisions(clampedX, nextY, radius, grid, unstableTileMap);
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
        var resY = this.resolveCircleGridCollisions(nextX, clampedY, radius, grid, unstableTileMap);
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
    },

    castRayToWall: function (originX, originY, angle, maxDist, grid) {
      var distMax = Math.max(0, maxDist || 0);
      if (!grid || grid.length === 0) {
        return distMax;
      }

      var size = Constants.TILE_SIZE;
      var step = 4;
      var cosA = Math.cos(angle);
      var sinA = Math.sin(angle);

      for (var d = step; d <= distMax; d += step) {
        var px = originX + cosA * d;
        var py = originY + sinA * d;
        var col = Math.floor(px / size);
        var row = Math.floor(py / size);
        if (this.isTileSolid(grid, col, row)) {
          return Math.max(0, d - step * 0.5);
        }
      }

      var endX = originX + cosA * distMax;
      var endY = originY + sinA * distMax;
      if (this.isTileSolid(grid, Math.floor(endX / size), Math.floor(endY / size))) {
        return Math.max(0, distMax - step * 0.5);
      }

      return distMax;
    },

    hasLineOfSight: function (x1, y1, x2, y2, grid) {
      if (!grid || grid.length === 0) {
        return true;
      }

      var dx = x2 - x1;
      var dy = y2 - y1;
      var dist = Math.hypot(dx, dy);
      if (dist <= 1) {
        return true;
      }

      var size = Constants.TILE_SIZE;
      var step = 4;
      var steps = Math.floor(dist / step);
      var ux = dx / dist;
      var uy = dy / dist;

      for (var i = 1; i <= steps; i += 1) {
        var d = i * step;
        if (d >= dist) {
          break;
        }
        var px = x1 + ux * d;
        var py = y1 + uy * d;
        var col = Math.floor(px / size);
        var row = Math.floor(py / size);
        if (this.isTileSolid(grid, col, row)) {
          return false;
        }
      }

      return true;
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

  function normalizeSignedAngle(angle) {
    var a = angle;
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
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
    },

    createWaveFromStrike: function (strike, grid) {
      if (!strike) {
        return null;
      }
      var wave = EntitiesModule.createBolometerPulse(
        strike.x,
        strike.y,
        strike.angle,
        strike.pitchIndex
      );
      var samples = Constants.BOLOMETER.WAVE_ARC_SAMPLES;
      wave.rayLimits = [];
      var maxRayDist = 0;

      for (var i = 0; i < samples; i += 1) {
        var t = samples > 1 ? (i / (samples - 1)) * 2 - 1 : 0;
        var rayAngle = wave.angle + t * wave.halfAngle;
        var limit = CollisionModule.castRayToWall(
          wave.originX,
          wave.originY,
          rayAngle,
          wave.maxRange,
          grid
        );
        if (limit > maxRayDist) {
          maxRayDist = limit;
        }
        wave.rayLimits.push({
          angle: rayAngle,
          maxDist: limit
        });
      }

      // If every ray hits a nearby wall, allow a brief wall-contact dissipation instead of lingering to maxRange
      wave.effectiveMaxRange = maxRayDist < wave.maxRange
        ? Math.min(wave.maxRange, Math.max(18, maxRayDist + 16))
        : wave.maxRange;

      return wave;
    },

    isSourceWithinWaveCone: function (wave, source) {
      var dx = source.x - wave.originX;
      var dy = source.y - wave.originY;
      var dist = Math.hypot(dx, dy);

      if (dist > wave.maxRange + source.radius) {
        return { inCone: false, dist: dist };
      }

      if (dist <= source.radius) {
        return { inCone: true, dist: dist };
      }

      var dirAngle = Math.atan2(dy, dx);
      var diff = Math.abs(normalizeSignedAngle(dirAngle - wave.angle));
      var angularPad = Math.atan2(source.radius, dist);
      return {
        inCone: diff <= wave.halfAngle + angularPad,
        dist: dist
      };
    },

    hasWaveSourceLineOfSight: function (wave, source, grid) {
      if (CollisionModule.hasLineOfSight(wave.originX, wave.originY, source.x, source.y, grid)) {
        return true;
      }

      var dx = source.x - wave.originX;
      var dy = source.y - wave.originY;
      var dist = Math.hypot(dx, dy);
      if (dist <= source.radius) {
        return true;
      }

      // Check left/right edge samples on the source disc so corner peeks match rendered cone rays
      var perpX = -dy / dist;
      var perpY = dx / dist;
      var offset = source.radius * 0.55;
      var size = Constants.TILE_SIZE;

      for (var sign = -1; sign <= 1; sign += 2) {
        var sx = source.x + perpX * offset * sign;
        var sy = source.y + perpY * offset * sign;
        var sampleCol = Math.floor(sx / size);
        var sampleRow = Math.floor(sy / size);
        if (CollisionModule.isTileSolid(grid, sampleCol, sampleRow)) {
          continue;
        }

        var sampleAngle = Math.atan2(sy - wave.originY, sx - wave.originX);
        var angleDiff = Math.abs(normalizeSignedAngle(sampleAngle - wave.angle));
        if (angleDiff > wave.halfAngle) {
          continue;
        }

        if (CollisionModule.hasLineOfSight(wave.originX, wave.originY, sx, sy, grid)) {
          return true;
        }
      }

      return false;
    },

    evaluateWaveTargetContact: function (wave, target, hitMap, grid) {
      if (!wave || !target || !hitMap || hitMap[target.id]) {
        return false;
      }

      var coneCheck = this.isSourceWithinWaveCone(wave, target);
      if (!coneCheck.inCone) {
        return false;
      }

      var dist = coneCheck.dist;
      var wavefrontReached =
        wave.radius >= dist - target.radius &&
        wave.prevRadius <= dist + target.radius;

      if (!wavefrontReached) {
        return false;
      }

      hitMap[target.id] = true;
      return this.hasWaveSourceLineOfSight(wave, target, grid);
    },

    evaluateWaveHeatDetection: function (wave, heatSources, grid, audio) {
      var newlyDetected = false;
      if (!wave || !heatSources || heatSources.length === 0) {
        return false;
      }

      for (var i = 0; i < heatSources.length; i += 1) {
        var source = heatSources[i];
        if (!this.evaluateWaveTargetContact(wave, source, wave.hitSourceIds, grid)) {
          continue;
        }

        if (wave.pitchIndex === source.pitchIndex) {
          if (!source.detected) {
            newlyDetected = true;
            if (audio && typeof audio.playHeatDetect === "function") {
              var band = this.getPitchBand(source.pitchIndex);
              audio.playHeatDetect(band ? band.frequencyHz : 261.63);
            }
          }
          source.detected = true;
          source.detectFlashMs = Constants.BOLOMETER.DETECT_FLASH_MS;
          source.hintTimerMs = 0;
          source.lastFeedbackType = "match";
        } else if (!source.detected) {
          source.hintTimerMs = Constants.BOLOMETER.HINT_DURATION_MS;
          source.lastHintPitchIndex = wave.pitchIndex;
          source.lastFeedbackType = "hint";
          if (audio && typeof audio.playHeatHint === "function") {
            audio.playHeatHint();
          }
        }
      }

      return newlyDetected;
    },

    updateWaves: function (waves, heatSources, grid, deltaMs, sensors, audio, dampeners) {
      if (!waves || waves.length === 0) {
        return false;
      }

      var dtSec = Math.max(0, (deltaMs || 0) / 1000);
      var anyNewlyDetected = false;

      for (var i = waves.length - 1; i >= 0; i -= 1) {
        var wave = waves[i];
        if (!wave.active) {
          waves.splice(i, 1);
          continue;
        }

        var rangeLimit = wave.effectiveMaxRange || wave.maxRange;
        wave.prevRadius = wave.radius;
        wave.radius = Math.min(rangeLimit, wave.radius + wave.speed * dtSec);

        if (
          dampeners &&
          dampeners.length > 0 &&
          DampenersModule.evaluateWave(wave, dampeners, grid, audio)
        ) {
          waves.splice(i, 1);
          continue;
        }

        if (this.evaluateWaveHeatDetection(wave, heatSources, grid, audio)) {
          anyNewlyDetected = true;
        }
        if (
          sensors &&
          sensors.length > 0 &&
          SensorNetworkModule.evaluateWave(wave, sensors, grid, audio)
        ) {
          anyNewlyDetected = true;
        }

        if (wave.radius >= rangeLimit) {
          wave.active = false;
          waves.splice(i, 1);
        }
      }

      return anyNewlyDetected;
    },

    tickHeatSources: function (heatSources, deltaMs) {
      if (!heatSources) {
        return;
      }
      var dt = Math.max(0, deltaMs || 0);
      for (var i = 0; i < heatSources.length; i += 1) {
        var source = heatSources[i];
        if (source.hintTimerMs > 0) {
          source.hintTimerMs = Math.max(0, source.hintTimerMs - dt);
        }
        if (source.detectFlashMs > 0) {
          source.detectFlashMs = Math.max(0, source.detectFlashMs - dt);
        }
      }
    }
  };

  var UnstableTilesModule = {
    createFromGrid: function (grid) {
      var list = [];
      if (!grid || grid.length === 0) {
        return list;
      }

      for (var row = 0; row < grid.length; row += 1) {
        for (var col = 0; col < grid[row].length; col += 1) {
          if (grid[row][col] === Constants.TILE_TYPES.UNSTABLE) {
            list.push(EntitiesModule.createUnstableTileState(col, row));
          }
        }
      }
      return list;
    },

    buildLookupMap: function (tileList) {
      var map = {};
      if (!tileList) {
        return map;
      }
      for (var i = 0; i < tileList.length; i += 1) {
        var tile = tileList[i];
        map[tile.key] = tile;
      }
      return map;
    },

    getTileAtWorldPos: function (unstableTileMap, worldX, worldY) {
      if (!unstableTileMap) {
        return null;
      }
      var size = Constants.TILE_SIZE;
      var col = Math.floor(worldX / size);
      var row = Math.floor(worldY / size);
      return unstableTileMap[col + "_" + row] || null;
    },

    triggerAtWorldPos: function (unstableTileMap, worldX, worldY, audio) {
      var tile = this.getTileAtWorldPos(unstableTileMap, worldX, worldY);
      if (!tile) {
        return null;
      }

      if (tile.status === "intact") {
        tile.status = "crumbling";
        tile.elapsedMs = 0;
        tile.remainingMs = Constants.TIMING.UNSTABLE_CRUMBLE_MS;
        tile.lastCreakStage = 0;
        if (audio && typeof audio.playTileCrack === "function") {
          audio.playTileCrack(0);
        }
      }

      return tile;
    },

    updateTiles: function (tileList, deltaMs, audio) {
      if (!tileList || tileList.length === 0) {
        return [];
      }

      var dt = Math.max(0, deltaMs || 0);
      var duration = Constants.TIMING.UNSTABLE_CRUMBLE_MS;
      var newlyCollapsed = [];

      for (var i = 0; i < tileList.length; i += 1) {
        var tile = tileList[i];

        if (tile.status === "crumbling") {
          tile.elapsedMs += dt;
          tile.remainingMs = Math.max(0, duration - tile.elapsedMs);

          var stage = 0;
          if (tile.elapsedMs >= 1700) {
            stage = 3;
          } else if (tile.elapsedMs >= 1250) {
            stage = 2;
          } else if (tile.elapsedMs >= 650) {
            stage = 1;
          }

          if (stage > tile.lastCreakStage) {
            tile.lastCreakStage = stage;
            if (audio && typeof audio.playTileCrack === "function") {
              audio.playTileCrack(stage);
            }
          }

          if (tile.remainingMs <= 0) {
            tile.status = "collapsed";
            tile.remainingMs = 0;
            tile.collapseAnimMs = Constants.TIMING.UNSTABLE_COLLAPSE_ANIM_MS;
            newlyCollapsed.push(tile);
            if (audio && typeof audio.playTileCollapse === "function") {
              audio.playTileCollapse();
            }
          }
        } else if (tile.status === "collapsed" && tile.collapseAnimMs > 0) {
          tile.collapseAnimMs = Math.max(0, tile.collapseAnimMs - dt);
        }
      }

      return newlyCollapsed;
    }
  };

  var SensorNetworkModule = {
    createFromList: function (sensorDefs, bpm) {
      var list = [];
      if (!sensorDefs || sensorDefs.length === 0) {
        return list;
      }
      for (var i = 0; i < sensorDefs.length; i += 1) {
        var def = sensorDefs[i];
        list.push(
          EntitiesModule.createSensor(def.col, def.row, def.pitchIndex, i, def.links, {
            requires: def.requires,
            sequenceLabel: def.sequenceLabel,
            timingMode: def.timingMode,
            phaseOffset: def.phaseOffset,
            bpm: def.bpm || bpm,
            stage: def.stage
          })
        );
      }
      return list;
    },

    hasSequenceRules: function (sensors) {
      if (!sensors || sensors.length === 0) {
        return false;
      }
      for (var i = 0; i < sensors.length; i += 1) {
        var s = sensors[i];
        if ((s.requires && s.requires.length > 0) || s.sequenceLabel) {
          return true;
        }
      }
      return false;
    },

    areRequirementsMet: function (sensor, sensors) {
      if (!sensor || !sensor.requires || sensor.requires.length === 0) {
        return true;
      }
      if (!sensors) {
        return false;
      }
      for (var i = 0; i < sensor.requires.length; i += 1) {
        var reqIndex = sensor.requires[i];
        var reqSensor = sensors[reqIndex];
        if (!reqSensor || !reqSensor.activated) {
          return false;
        }
      }
      return true;
    },

    getMissingRequirementLabels: function (sensor, sensors) {
      var missing = [];
      if (!sensor || !sensor.requires || sensor.requires.length === 0) {
        return missing;
      }
      for (var i = 0; i < sensor.requires.length; i += 1) {
        var reqIndex = sensor.requires[i];
        var reqSensor = sensors ? sensors[reqIndex] : null;
        if (!reqSensor || !reqSensor.activated) {
          missing.push(
            reqSensor && reqSensor.sequenceLabel
              ? reqSensor.sequenceLabel
              : String(reqIndex + 1)
          );
        }
      }
      return missing;
    },

    getReadySensorLabels: function (sensors) {
      var ready = [];
      if (!sensors || sensors.length === 0) {
        return ready;
      }
      for (var i = 0; i < sensors.length; i += 1) {
        var s = sensors[i];
        if (!s.activated && this.areRequirementsMet(s, sensors)) {
          ready.push(s.sequenceLabel || String(i + 1));
        }
      }
      return ready;
    },

    getActiveLockedNotice: function (sensors) {
      if (!sensors || sensors.length === 0) {
        return null;
      }
      var best = null;
      for (var i = 0; i < sensors.length; i += 1) {
        var s = sensors[i];
        if (!s.activated && s.lockedTimerMs > 0) {
          if (!best || s.lockedTimerMs > best.lockedTimerMs) {
            best = s;
          }
        }
      }
      return best;
    },

    hasTimingWindows: function (sensors) {
      if (!sensors || sensors.length === 0) {
        return false;
      }
      for (var i = 0; i < sensors.length; i += 1) {
        if (sensors[i].timingMode) {
          return true;
        }
      }
      return false;
    },

    isPhaseInTimingWindow: function (phase, timingMode) {
      if (!timingMode) {
        return true;
      }
      if (timingMode === "on-beat") {
        return phase < 0.5;
      }
      if (timingMode === "off-beat") {
        return phase >= 0.5;
      }
      return true;
    },

    getTimingWindowLabel: function (timingMode) {
      if (timingMode === "on-beat") {
        return "ON-BEAT";
      }
      if (timingMode === "off-beat") {
        return "OFF-BEAT";
      }
      return "";
    },

    getTimingShortLabel: function (timingMode) {
      if (timingMode === "on-beat") {
        return "ON";
      }
      if (timingMode === "off-beat") {
        return "OFF";
      }
      return "";
    },

    getReadySensorHints: function (sensors) {
      var hints = [];
      if (!sensors || sensors.length === 0) {
        return hints;
      }
      for (var i = 0; i < sensors.length; i += 1) {
        var s = sensors[i];
        if (!s.activated && this.areRequirementsMet(s, sensors)) {
          var label = s.sequenceLabel || String(i + 1);
          var band = BolometerModule.getPitchBand(s.pitchIndex);
          var note = band ? band.note : "";
          var timingShort = this.getTimingShortLabel(s.timingMode);
          var detail = timingShort ? note + "·" + timingShort : note;
          hints.push(detail ? label + " (" + detail + ")" : label);
        }
      }
      return hints;
    },

    getActiveTimingNotice: function (sensors) {
      if (!sensors || sensors.length === 0) {
        return null;
      }
      var best = null;
      for (var i = 0; i < sensors.length; i += 1) {
        var s = sensors[i];
        if (!s.activated && s.timingErrorMs > 0) {
          if (!best || s.timingErrorMs > best.timingErrorMs) {
            best = s;
          }
        }
      }
      return best;
    },

    getActiveMismatchNotice: function (sensors) {
      if (!sensors || sensors.length === 0) {
        return null;
      }
      var best = null;
      for (var i = 0; i < sensors.length; i += 1) {
        var s = sensors[i];
        if (!s.activated && s.mismatchTimerMs > 0) {
          if (!best || s.mismatchTimerMs > best.mismatchTimerMs) {
            best = s;
          }
        }
      }
      return best;
    },

    getChamberBeatState: function (sensors, chamberElapsedMs) {
      var elapsed = Math.max(0, chamberElapsedMs || 0);
      var cycleMs = 1111.111;
      var hasTiming = false;
      var anyReadyOpen = false;
      var hasReadyTiming = false;

      if (sensors && sensors.length > 0) {
        for (var i = 0; i < sensors.length; i += 1) {
          var s = sensors[i];
          if (s.timingMode) {
            hasTiming = true;
            if (s.cycleMs) {
              cycleMs = s.cycleMs;
            }
            if (!s.activated && this.areRequirementsMet(s, sensors)) {
              hasReadyTiming = true;
              if (s.windowOpen) {
                anyReadyOpen = true;
              }
            }
          }
        }
      }

      var rawPhase = elapsed / cycleMs;
      var phase = ((rawPhase % 1) + 1) % 1;
      var isOnBeat = phase < 0.5;
      var label;
      if (hasReadyTiming) {
        if (anyReadyOpen) {
          label = isOnBeat ? "Beat 1 · ON Open" : "Beat 2 · OFF Open";
        } else {
          label = isOnBeat ? "Beat 1 · Wait OFF" : "Beat 2 · Wait ON";
        }
      } else {
        label = isOnBeat ? "Beat 1 · On-Beat" : "Beat 2 · Off-Beat";
      }
      return {
        hasTiming: hasTiming,
        phase: phase,
        beatIndex: isOnBeat ? 1 : 2,
        isOnBeat: isOnBeat,
        label: label,
        hasReadyTiming: hasReadyTiming,
        anyReadyOpen: anyReadyOpen
      };
    },

    updateTiming: function (sensors, chamberElapsedMs, deltaMs, audio) {
      if (!sensors || sensors.length === 0) {
        return { stateChanged: false };
      }

      var elapsed = Math.max(0, chamberElapsedMs || 0);
      var stateChanged = false;
      var cueOnBeat = null;

      for (var i = 0; i < sensors.length; i += 1) {
        var sensor = sensors[i];
        if (!sensor.timingMode) {
          sensor.windowOpen = true;
          sensor.openingSoon = false;
          sensor.closingSoon = false;
          continue;
        }

        var cycle = sensor.cycleMs || 1111.111;
        var rawPhase = elapsed / cycle + (sensor.phaseOffset || 0);
        var phase = ((rawPhase % 1) + 1) % 1;
        var wasOpen = sensor.windowOpen;
        var nextOpen = this.isPhaseInTimingWindow(phase, sensor.timingMode);
        var isOnBeat = phase < 0.5;
        var nearMid = phase >= 0.38 && phase < 0.5;
        var nearWrap = phase >= 0.88 && phase < 1.0;

        sensor.timingPhase = phase;
        sensor.windowOpen = nextOpen;
        sensor.closingSoon =
          nextOpen && (sensor.timingMode === "on-beat" ? nearMid : nearWrap);
        sensor.openingSoon =
          !nextOpen && (sensor.timingMode === "off-beat" ? nearMid : nearWrap);

        if (nextOpen !== wasOpen) {
          sensor.windowTransitionMs =
            Constants.BOLOMETER.SENSOR_WINDOW_TRANSITION_MS || 260;
          sensor.lastWindowTransition = nextOpen ? "open" : "close";
          stateChanged = true;
          if (cueOnBeat === null) {
            cueOnBeat = isOnBeat;
          }
        }
      }

      if (
        cueOnBeat !== null &&
        deltaMs > 0 &&
        audio &&
        typeof audio.playTimingWindowCue === "function"
      ) {
        audio.playTimingWindowCue(cueOnBeat);
      }

      return {
        stateChanged: stateChanged
      };
    },

    getProgress: function (sensors) {
      var total = sensors ? sensors.length : 0;
      var active = 0;
      for (var i = 0; i < total; i += 1) {
        if (sensors[i].activated) {
          active += 1;
        }
      }
      return {
        active: active,
        total: total
      };
    },

    getStageProgress: function (sensors) {
      if (!sensors || sensors.length === 0) {
        return null;
      }
      var maxStage = 0;
      var minPendingStage = Infinity;
      for (var i = 0; i < sensors.length; i += 1) {
        var s = sensors[i];
        if (typeof s.stage === "number" && s.stage > 0) {
          if (s.stage > maxStage) {
            maxStage = s.stage;
          }
          if (!s.activated && s.stage < minPendingStage) {
            minPendingStage = s.stage;
          }
        }
      }
      if (maxStage === 0) {
        return null;
      }
      var completedAll = minPendingStage === Infinity;
      return {
        currentStage: completedAll ? maxStage : minPendingStage,
        totalStages: maxStage,
        completedAll: completedAll
      };
    },

    isNetworkComplete: function (sensors) {
      var progress = this.getProgress(sensors);
      return progress.total > 0 && progress.active >= progress.total;
    },

    evaluateWave: function (wave, sensors, grid, audio) {
      var newlyActivated = false;
      if (!wave || !sensors || sensors.length === 0) {
        return false;
      }

      if (!wave.hitSensorIds) {
        wave.hitSensorIds = {};
      }

      for (var i = 0; i < sensors.length; i += 1) {
        var sensor = sensors[i];
        if (!BolometerModule.evaluateWaveTargetContact(wave, sensor, wave.hitSensorIds, grid)) {
          continue;
        }

        if (!this.areRequirementsMet(sensor, sensors)) {
          if (!sensor.activated) {
            sensor.lockedTimerMs = Constants.BOLOMETER.SENSOR_LOCKED_MS || 1100;
            sensor.mismatchTimerMs = 0;
            sensor.timingErrorMs = 0;
            sensor.lastFeedbackType = "locked";
            sensor.lastMissingReqLabels = this.getMissingRequirementLabels(sensor, sensors);
            if (audio && typeof audio.playSensorLocked === "function") {
              audio.playSensorLocked();
            }
          }
          continue;
        }

        if (wave.pitchIndex === sensor.pitchIndex) {
          if (sensor.timingMode && !sensor.windowOpen) {
            if (!sensor.activated) {
              sensor.timingErrorMs = Constants.BOLOMETER.SENSOR_TIMING_ERROR_MS || 950;
              sensor.mismatchTimerMs = 0;
              sensor.lockedTimerMs = 0;
              sensor.lastFeedbackType = "timing";
              if (audio && typeof audio.playSensorTimingFail === "function") {
                audio.playSensorTimingFail();
              }
            }
            continue;
          }
          if (!sensor.activated) {
            newlyActivated = true;
            if (audio && typeof audio.playSensorActivate === "function") {
              var band = BolometerModule.getPitchBand(sensor.pitchIndex);
              audio.playSensorActivate(band ? band.frequencyHz : 329.63);
            }
          }
          sensor.activated = true;
          sensor.activateFlashMs = Constants.BOLOMETER.SENSOR_ACTIVATE_FLASH_MS || 1200;
          sensor.mismatchTimerMs = 0;
          sensor.lockedTimerMs = 0;
          sensor.timingErrorMs = 0;
          sensor.lastFeedbackType = "activate";
        } else if (!sensor.activated) {
          sensor.mismatchTimerMs = Constants.BOLOMETER.SENSOR_MISMATCH_MS || 900;
          sensor.lockedTimerMs = 0;
          sensor.timingErrorMs = 0;
          sensor.lastMismatchPitchIndex = wave.pitchIndex;
          sensor.lastFeedbackType = "mismatch";
          if (audio && typeof audio.playSensorMismatch === "function") {
            audio.playSensorMismatch();
          }
        }
      }

      return newlyActivated;
    },

    tickSensors: function (sensors, deltaMs) {
      if (!sensors) {
        return;
      }
      var dt = Math.max(0, deltaMs || 0);
      for (var i = 0; i < sensors.length; i += 1) {
        var sensor = sensors[i];
        if (sensor.mismatchTimerMs > 0) {
          sensor.mismatchTimerMs = Math.max(0, sensor.mismatchTimerMs - dt);
        }
        if (sensor.lockedTimerMs > 0) {
          sensor.lockedTimerMs = Math.max(0, sensor.lockedTimerMs - dt);
        }
        if (sensor.timingErrorMs > 0) {
          sensor.timingErrorMs = Math.max(0, sensor.timingErrorMs - dt);
        }
        if (sensor.windowTransitionMs > 0) {
          sensor.windowTransitionMs = Math.max(0, sensor.windowTransitionMs - dt);
        }
        if (sensor.activateFlashMs > 0) {
          sensor.activateFlashMs = Math.max(0, sensor.activateFlashMs - dt);
        }
      }
    }
  };

  var DampenersModule = {
    createFromList: function (dampenerDefs, bpm) {
      var list = [];
      if (!dampenerDefs || dampenerDefs.length === 0) {
        return list;
      }
      for (var i = 0; i < dampenerDefs.length; i += 1) {
        var def = dampenerDefs[i];
        list.push(
          EntitiesModule.createAcousticDampener(
            def.col,
            def.row,
            def.phaseOffset,
            i,
            bpm
          )
        );
      }
      return list;
    },

    isAnyActive: function (dampeners) {
      if (!dampeners || dampeners.length === 0) {
        return false;
      }
      for (var i = 0; i < dampeners.length; i += 1) {
        if (dampeners[i].active) {
          return true;
        }
      }
      return false;
    },

    updateDampeners: function (dampeners, chamberElapsedMs, deltaMs, audio) {
      if (!dampeners || dampeners.length === 0) {
        return { anyActive: false, stateChanged: false };
      }

      var elapsed = Math.max(0, chamberElapsedMs || 0);
      var dt = Math.max(0, deltaMs || 0);
      var prevAnyActive = this.isAnyActive(dampeners);
      var anyActive = false;
      var anyJustActivated = false;

      for (var i = 0; i < dampeners.length; i += 1) {
        var dampener = dampeners[i];
        var cycle = dampener.cycleMs || 1250;
        var rawPhase = elapsed / cycle + (dampener.phaseOffset || 0);
        var phase = ((rawPhase % 1) + 1) % 1;
        var wasActive = dampener.active;
        var nextActive = phase >= 0.5;

        dampener.phase = phase;
        dampener.active = nextActive;
        dampener.telegraphing = !nextActive && phase >= 0.36;

        if (nextActive) {
          anyActive = true;
          if (!wasActive) {
            anyJustActivated = true;
          }
        }

        if (dampener.absorbFlashMs > 0) {
          dampener.absorbFlashMs = Math.max(0, dampener.absorbFlashMs - dt);
        }
      }

      if (anyJustActivated && audio && typeof audio.playDampenerPulse === "function") {
        audio.playDampenerPulse();
      }

      return {
        anyActive: anyActive,
        stateChanged: anyActive !== prevAnyActive
      };
    },

    evaluateWave: function (wave, dampeners, grid, audio) {
      if (!wave || !wave.active || !dampeners || dampeners.length === 0) {
        return false;
      }

      if (!wave.hitDampenerIds) {
        wave.hitDampenerIds = {};
      }

      for (var i = 0; i < dampeners.length; i += 1) {
        var dampener = dampeners[i];
        if (!dampener.active) {
          continue;
        }

        if (!BolometerModule.evaluateWaveTargetContact(wave, dampener, wave.hitDampenerIds, grid)) {
          continue;
        }

        wave.active = false;
        wave.dampened = true;
        dampener.absorbFlashMs = Constants.BOLOMETER.DAMPENER_ABSORB_FLASH_MS || 550;
        dampener.absorbCount += 1;
        if (audio && typeof audio.playWaveDampened === "function") {
          audio.playWaveDampened();
        }
        return true;
      }

      return false;
    }
  };

  var HazardsModule = {
    createFromList: function (hazardDefs) {
      var list = [];
      if (!hazardDefs || hazardDefs.length === 0) {
        return list;
      }
      for (var i = 0; i < hazardDefs.length; i += 1) {
        list.push(EntitiesModule.createMovingHazard(hazardDefs[i], i));
      }
      return list;
    },

    advanceWaypoint: function (hazard) {
      var count = hazard.waypoints.length;
      if (count < 2) {
        return;
      }

      var next = hazard.targetIndex + hazard.direction;
      if (next >= count) {
        hazard.direction = -1;
        next = count - 2;
      } else if (next < 0) {
        hazard.direction = 1;
        next = 1;
      }
      hazard.waypointIndex = hazard.targetIndex;
      hazard.targetIndex = next;

      var nextWp = hazard.waypoints[next];
      var dx = nextWp.x - hazard.x;
      var dy = nextWp.y - hazard.y;
      if (dx * dx + dy * dy > 1e-6) {
        hazard.angle = Math.atan2(dy, dx);
      }
    },

    updateHazard: function (hazard, deltaMs) {
      if (!hazard || !hazard.waypoints || hazard.waypoints.length < 2) {
        return;
      }

      var dt = Math.max(0, deltaMs || 0);
      var remainingDist = hazard.speed * (dt / 1000);
      var maxSteps = hazard.waypoints.length + 2;

      while (remainingDist > 1e-6 && maxSteps > 0) {
        maxSteps -= 1;
        var target = hazard.waypoints[hazard.targetIndex];
        var dx = target.x - hazard.x;
        var dy = target.y - hazard.y;
        var distToTarget = Math.hypot(dx, dy);

        if (distToTarget <= 1e-6) {
          this.advanceWaypoint(hazard);
          continue;
        }

        hazard.angle = Math.atan2(dy, dx);
        var ux = dx / distToTarget;
        var uy = dy / distToTarget;

        if (remainingDist >= distToTarget) {
          hazard.x = target.x;
          hazard.y = target.y;
          remainingDist -= distToTarget;
          this.advanceWaypoint(hazard);
        } else {
          hazard.x += ux * remainingDist;
          hazard.y += uy * remainingDist;
          remainingDist = 0;
        }
      }

      hazard.vx = Math.cos(hazard.angle) * hazard.speed;
      hazard.vy = Math.sin(hazard.angle) * hazard.speed;
      hazard.pulseTime += dt * 0.005;
    },

    updateHazards: function (hazards, deltaMs) {
      if (!hazards || hazards.length === 0) {
        return;
      }
      for (var i = 0; i < hazards.length; i += 1) {
        this.updateHazard(hazards[i], deltaMs);
      }
    },

    checkPlayerCollision: function (player, hazards) {
      if (!player || !hazards || hazards.length === 0) {
        return null;
      }
      var playerRadius = player.radius || Constants.PLAYER.RADIUS;
      for (var i = 0; i < hazards.length; i += 1) {
        var h = hazards[i];
        var hitDist = playerRadius + (h.hitRadius || Constants.HAZARD.HIT_RADIUS);
        var dx = player.x - h.x;
        var dy = player.y - h.y;
        if (dx * dx + dy * dy <= hitDist * hitDist) {
          return h;
        }
      }
      return null;
    }
  };

  MarimbaGame.Entities = EntitiesModule;
  MarimbaGame.Collision = CollisionModule;
  MarimbaGame.Camera = CameraModule;
  MarimbaGame.Bolometer = BolometerModule;
  MarimbaGame.UnstableTiles = UnstableTilesModule;
  MarimbaGame.SensorNetwork = SensorNetworkModule;
  MarimbaGame.Dampeners = DampenersModule;
  MarimbaGame.Hazards = HazardsModule;
})(window);
