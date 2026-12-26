(function (global) {
  "use strict";

  var MarimbaGame = (global.MarimbaGame = global.MarimbaGame || {});

  var AudioModule = {
    initialized: false,
    muted: false,
    masterVolume: 4.5,
    context: null,
    masterGain: null,
    compressor: null,

    init: function () {
      this.initialized = true;
      this.muted = false;
      this.context = null;
      this.masterGain = null;
      this.compressor = null;

      var self = this;
      if (!this._gestureBound && global && typeof global.addEventListener === "function") {
        this._gestureBound = true;
        var onFirstGesture = function () {
          self.unlock();
          if (self.context && self.context.state === "running") {
            global.removeEventListener("pointerdown", onFirstGesture, true);
            global.removeEventListener("mousedown", onFirstGesture, true);
            global.removeEventListener("keydown", onFirstGesture, true);
          }
        };
        global.addEventListener("pointerdown", onFirstGesture, true);
        global.addEventListener("mousedown", onFirstGesture, true);
        global.addEventListener("keydown", onFirstGesture, true);
      }
    },

    ensureOutputChain: function () {
      if (!this.context) {
        return null;
      }
      if (!this.masterGain) {
        this.masterGain = this.context.createGain();
        this.masterGain.gain.value = this.muted ? 0 : this.masterVolume;

        if (typeof this.context.createDynamicsCompressor === "function") {
          this.compressor = this.context.createDynamicsCompressor();
          this.compressor.threshold.value = -10;
          this.compressor.knee.value = 12;
          this.compressor.ratio.value = 6;
          this.compressor.attack.value = 0.003;
          this.compressor.release.value = 0.15;
          this.masterGain.connect(this.compressor);
          this.compressor.connect(this.context.destination);
        } else {
          this.masterGain.connect(this.context.destination);
        }
      }
      return this.masterGain;
    },

    getOutputNode: function () {
      return this.ensureOutputChain() || (this.context ? this.context.destination : null);
    },

    unlock: function () {
      if (this.context) {
        this.ensureOutputChain();
        if (this.context.state === "suspended" && typeof this.context.resume === "function") {
          this.context.resume();
        }
        return true;
      }

      var AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) {
        return false;
      }

      this.context = new AudioCtx();
      this.ensureOutputChain();
      if (this.context.state === "suspended" && typeof this.context.resume === "function") {
        this.context.resume();
      }
      return true;
    },

    isReady: function () {
      return this.initialized;
    },

    isMuted: function () {
      return this.muted;
    },

    setMuted: function (nextMuted) {
      this.muted = Boolean(nextMuted);
      if (this.masterGain) {
        this.masterGain.gain.value = this.muted ? 0 : this.masterVolume;
      }
    },

    toggleMute: function () {
      this.setMuted(!this.muted);
      return this.muted;
    },

    canPlaySound: function () {
      if (!this.initialized || this.muted) {
        return false;
      }
      if (!this.context) {
        this.unlock();
      }
      if (!this.context || this.context.state === "closed") {
        return false;
      }
      if (this.context.state === "suspended" && typeof this.context.resume === "function") {
        this.context.resume();
      }
      return true;
    },

    playTileCrack: function (stage) {
      if (!this.canPlaySound()) {
        return false;
      }

      try {
        var ctx = this.context;
        var now = ctx.currentTime;
        var level = Math.max(0, Math.min(3, Number(stage) || 0));

        var osc = ctx.createOscillator();
        var gain = ctx.createGain();

        osc.type = "triangle";
        var baseFreq = 190 + level * 55;
        osc.frequency.setValueAtTime(baseFreq, now);
        osc.frequency.exponentialRampToValueAtTime(Math.max(85, baseFreq * 0.55), now + 0.055);

        var peakGain = 0.025 + level * 0.01;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(peakGain, now + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

        osc.connect(gain);
        gain.connect(this.getOutputNode());
        osc.start(now);
        osc.stop(now + 0.07);
        return true;
      } catch (err) {
        return false;
      }
    },

    playTileCollapse: function () {
      if (!this.canPlaySound()) {
        return false;
      }

      try {
        var ctx = this.context;
        var now = ctx.currentTime;

        var osc = ctx.createOscillator();
        var gain = ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(145, now);
        osc.frequency.exponentialRampToValueAtTime(48, now + 0.14);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.055, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);

        osc.connect(gain);
        gain.connect(this.getOutputNode());
        osc.start(now);
        osc.stop(now + 0.16);
        return true;
      } catch (err) {
        return false;
      }
    },

    playSensorActivate: function (frequencyHz) {
      if (!this.canPlaySound()) {
        return false;
      }

      try {
        var ctx = this.context;
        var now = ctx.currentTime;
        var baseFreq = Number(frequencyHz) || 329.63;
        var partials = [baseFreq, baseFreq * 1.5];

        for (var i = 0; i < partials.length; i += 1) {
          var start = now + i * 0.045;
          var osc = ctx.createOscillator();
          var gain = ctx.createGain();
          osc.type = i === 0 ? "sine" : "triangle";
          osc.frequency.setValueAtTime(partials[i], start);
          gain.gain.setValueAtTime(0.0001, start);
          gain.gain.linearRampToValueAtTime(0.045, start + 0.01);
          gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + 0.3);
        }
        return true;
      } catch (err) {
        return false;
      }
    },

    playSensorMismatch: function () {
      if (!this.canPlaySound()) {
        return false;
      }

      try {
        var ctx = this.context;
        var now = ctx.currentTime;
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();

        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(165, now);
        osc.frequency.linearRampToValueAtTime(125, now + 0.11);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.024, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

        osc.connect(gain);
        gain.connect(this.getOutputNode());
        osc.start(now);
        osc.stop(now + 0.13);
        return true;
      } catch (err) {
        return false;
      }
    },

    playSensorLocked: function () {
      if (!this.canPlaySound()) {
        return false;
      }

      try {
        var ctx = this.context;
        var now = ctx.currentTime;
        var freqs = [220, 147];

        for (var i = 0; i < freqs.length; i += 1) {
          var start = now + i * 0.055;
          var osc = ctx.createOscillator();
          var gain = ctx.createGain();
          osc.type = "square";
          osc.frequency.setValueAtTime(freqs[i], start);
          gain.gain.setValueAtTime(0.0001, start);
          gain.gain.linearRampToValueAtTime(0.018, start + 0.008);
          gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.085);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + 0.09);
        }
        return true;
      } catch (err) {
        return false;
      }
    },

    playSensorTimingFail: function () {
      if (!this.canPlaySound()) {
        return false;
      }

      try {
        var ctx = this.context;
        var now = ctx.currentTime;
        var freqs = [311.13, 233.08];

        for (var i = 0; i < freqs.length; i += 1) {
          var start = now + i * 0.048;
          var osc = ctx.createOscillator();
          var gain = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(freqs[i], start);
          osc.frequency.exponentialRampToValueAtTime(freqs[i] * 0.88, start + 0.075);
          gain.gain.setValueAtTime(0.0001, start);
          gain.gain.linearRampToValueAtTime(0.032, start + 0.007);
          gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.085);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + 0.09);
        }
        return true;
      } catch (err) {
        return false;
      }
    },

    playTimingWindowCue: function (isOnBeat) {
      if (!this.canPlaySound()) {
        return false;
      }

      try {
        var ctx = this.context;
        var now = ctx.currentTime;
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(isOnBeat ? 523.25 : 392.0, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.011, now + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

        osc.connect(gain);
        gain.connect(this.getOutputNode());
        osc.start(now);
        osc.stop(now + 0.05);
        return true;
      } catch (err) {
        return false;
      }
    },

    playWaveDampened: function () {
      if (!this.canPlaySound()) {
        return false;
      }

      try {
        var ctx = this.context;
        var now = ctx.currentTime;
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();

        osc.type = "triangle";
        osc.frequency.setValueAtTime(175, now);
        osc.frequency.exponentialRampToValueAtTime(62, now + 0.095);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.042, now + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

        osc.connect(gain);
        gain.connect(this.getOutputNode());
        osc.start(now);
        osc.stop(now + 0.12);
        return true;
      } catch (err) {
        return false;
      }
    },

    playDampenerPulse: function () {
      if (!this.canPlaySound()) {
        return false;
      }

      try {
        var ctx = this.context;
        var now = ctx.currentTime;
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(112, now);
        osc.frequency.exponentialRampToValueAtTime(78, now + 0.055);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.015, now + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

        osc.connect(gain);
        gain.connect(this.getOutputNode());
        osc.start(now);
        osc.stop(now + 0.07);
        return true;
      } catch (err) {
        return false;
      }
    },

    playHazardHit: function () {
      if (!this.canPlaySound()) {
        return false;
      }

      try {
        var ctx = this.context;
        var now = ctx.currentTime;
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();

        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.exponentialRampToValueAtTime(68, now + 0.18);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.05, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);

        osc.connect(gain);
        gain.connect(this.getOutputNode());
        osc.start(now);
        osc.stop(now + 0.2);
        return true;
      } catch (err) {
        return false;
      }
    },

    playExitUnlock: function () {
      if (!this.canPlaySound()) {
        return false;
      }

      try {
        var ctx = this.context;
        var now = ctx.currentTime;
        var notes = [392.0, 493.88, 587.33];

        for (var i = 0; i < notes.length; i += 1) {
          var start = now + i * 0.065;
          var osc = ctx.createOscillator();
          var gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(notes[i], start);
          gain.gain.setValueAtTime(0.0001, start);
          gain.gain.linearRampToValueAtTime(0.045, start + 0.012);
          gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.24);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + 0.25);
        }
        return true;
      } catch (err) {
        return false;
      }
    },

    playLevelComplete: function () {
      if (!this.canPlaySound()) {
        return false;
      }

      try {
        var ctx = this.context;
        var now = ctx.currentTime;
        var chord = [261.63, 329.63, 392.0, 523.25];

        for (var i = 0; i < chord.length; i += 1) {
          var start = now + i * 0.07;
          var osc = ctx.createOscillator();
          var gain = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(chord[i], start);
          gain.gain.setValueAtTime(0.0001, start);
          gain.gain.linearRampToValueAtTime(0.04, start + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.42);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + 0.44);
        }
        return true;
      } catch (err) {
        return false;
      }
    },

    playVictoryFanfare: function () {
      if (!this.canPlaySound()) {
        return false;
      }

      try {
        var ctx = this.context;
        var now = ctx.currentTime;
        var notes = [261.63, 329.63, 392.0, 493.88, 523.25];

        for (var i = 0; i < notes.length; i += 1) {
          var start = now + i * 0.085;
          var isFinal = i === notes.length - 1;
          var osc = ctx.createOscillator();
          var gain = ctx.createGain();
          osc.type = isFinal ? "sine" : "triangle";
          osc.frequency.setValueAtTime(notes[i], start);
          gain.gain.setValueAtTime(0.0001, start);
          gain.gain.linearRampToValueAtTime(isFinal ? 0.055 : 0.042, start + 0.016);
          gain.gain.exponentialRampToValueAtTime(0.0001, start + (isFinal ? 0.72 : 0.45));
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + (isFinal ? 0.75 : 0.48));
        }
        return true;
      } catch (err) {
        return false;
      }
    },

    playStrikeNote: function (frequencyHz) {
      if (!this.canPlaySound()) {
        return false;
      }

      try {
        var ctx = this.context;
        var now = ctx.currentTime;
        var baseFreq = Number(frequencyHz) || 261.63;

        var bodyOsc = ctx.createOscillator();
        var bodyGain = ctx.createGain();
        bodyOsc.type = "sine";
        bodyOsc.frequency.setValueAtTime(baseFreq, now);
        bodyGain.gain.setValueAtTime(0.0001, now);
        bodyGain.gain.linearRampToValueAtTime(0.036, now + 0.008);
        bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);
        bodyOsc.connect(bodyGain);
        bodyGain.connect(this.getOutputNode());
        bodyOsc.start(now);
        bodyOsc.stop(now + 0.2);

        var knockOsc = ctx.createOscillator();
        var knockGain = ctx.createGain();
        knockOsc.type = "triangle";
        knockOsc.frequency.setValueAtTime(baseFreq * 3.98, now);
        knockGain.gain.setValueAtTime(0.0001, now);
        knockGain.gain.linearRampToValueAtTime(0.009, now + 0.003);
        knockGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);
        knockOsc.connect(knockGain);
        knockGain.connect(this.getOutputNode());
        knockOsc.start(now);
        knockOsc.stop(now + 0.04);
        return true;
      } catch (err) {
        return false;
      }
    },

    playPitchSelect: function (frequencyHz) {
      if (!this.canPlaySound()) {
        return false;
      }

      try {
        var ctx = this.context;
        var now = ctx.currentTime;
        var freq = Number(frequencyHz) || 261.63;

        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.016, now + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

        osc.connect(gain);
        gain.connect(this.getOutputNode());
        osc.start(now);
        osc.stop(now + 0.08);
        return true;
      } catch (err) {
        return false;
      }
    },

    playHeatDetect: function (frequencyHz) {
      if (!this.canPlaySound()) {
        return false;
      }

      try {
        var ctx = this.context;
        var now = ctx.currentTime;
        var baseFreq = Number(frequencyHz) || 261.63;
        var tones = [baseFreq, baseFreq * 1.5];

        for (var i = 0; i < tones.length; i += 1) {
          var start = now + i * 0.045;
          var osc = ctx.createOscillator();
          var gain = ctx.createGain();
          osc.type = i === 0 ? "sine" : "triangle";
          osc.frequency.setValueAtTime(tones[i], start);
          gain.gain.setValueAtTime(0.0001, start);
          gain.gain.linearRampToValueAtTime(i === 0 ? 0.042 : 0.03, start + 0.01);
          gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.26);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + 0.28);
        }
        return true;
      } catch (err) {
        return false;
      }
    },

    playHeatHint: function () {
      if (!this.canPlaySound()) {
        return false;
      }

      try {
        var ctx = this.context;
        var now = ctx.currentTime;
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();

        osc.type = "triangle";
        osc.frequency.setValueAtTime(210, now);
        osc.frequency.exponentialRampToValueAtTime(160, now + 0.095);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.018, now + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.105);

        osc.connect(gain);
        gain.connect(this.getOutputNode());
        osc.start(now);
        osc.stop(now + 0.11);
        return true;
      } catch (err) {
        return false;
      }
    }
  };

  MarimbaGame.Audio = AudioModule;
})(window);
