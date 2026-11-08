/**
 * js/gamma-40.js - Gamma 40 Sensory Stimulation Engine
 *
 * Overview:
 * Implements a 40 Hz gamma-frequency sensory stimulation mode for wellness,
 * relaxation, and research interest only.
 *
 * Compliance Notice:
 * This module does NOT diagnose, treat, cure, or prevent any disease.
 * It makes zero medical claims regarding dementia, Alzheimer's, or cognitive
 * impairment. All research references are framed as ongoing scientific investigation.
 *
 * Modular Architecture:
 * - GammaModulator: Real-time 40 Hz Web Audio amplitude modulation with click-free scheduling.
 * - VisualStimulator: Rhythmic brightness modulation (OFF by default, requires consent).
 * - SafetyManager: Legal disclaimer, epilepsy warnings, visibility/blur cutoffs, reduced-motion.
 * - SessionManager: Timed sessions, live countdown, smooth fade-in and fade-out.
 */

(function (root, factory) {
    if (typeof define === 'function' && define.amd) {
        define([], factory);
    } else if (typeof module === 'object' && module.exports) {
        module.exports = factory();
    } else {
        root.Gamma40 = factory();
    }
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    // =========================================================================
    // 1. COMPLIANCE & LEGAL STRINGS
    // =========================================================================
    const COMPLIANCE = {
        DISCLAIMER_KEY: 'acutone_gamma40_disclaimer_accepted',
        VISUAL_WARNING_KEY: 'acutone_gamma40_visual_warning_accepted',
        LEGAL_DISCLAIMER_TEXT:
            "This feature is not intended to diagnose, treat, cure, or prevent any disease.\n\n" +
            "Research involving 40 Hz sensory stimulation is ongoing and remains an active area of scientific investigation.\n\n" +
            "The feature is provided for wellness, relaxation, and educational purposes only.\n\n" +
            "If you have epilepsy, seizures, light sensitivity, migraine triggered by flashing lights, neurological conditions, or concerns regarding cognitive health, consult a qualified healthcare professional before use.",
        VISUAL_WARNING_TEXT:
            "Visual stimulation uses rhythmic screen brightness changes.\n" +
            "Flashing lights may trigger seizures or discomfort in susceptible individuals.\n\n" +
            "Do not use this feature if you have epilepsy, a history of seizures, light sensitivity, migraine triggered by flashing lights, or any condition that could be affected by visual stimulation.\n\n" +
            "Consult a healthcare professional if unsure.",
        DISPLAY_FALLBACK_TEXT:
            "Your device display cannot produce an exact 40 Hz visual pattern. The closest supported mode is being used.",
        DISPLAY_120HZ_TEXT:
            "120 Hz display detected: Exact 40 Hz visual cadence active (3 refresh frames per cycle).",
        REDUCED_MOTION_TEXT:
            "Visual stimulation is disabled because Reduced Motion is enabled in your device settings.",
        EDUCATIONAL_SUMMARY:
            "Gamma 40 in this app is provided for relaxation, wellness, and educational purposes only. " +
            "Research is ongoing, and no medical benefits are guaranteed."
    };

    // =========================================================================
    // 2. GAMMA MODULATOR (AUDIO ENGINE COMPONENT)
    // =========================================================================
    class GammaModulator {
        constructor() {
            this.ctx = null;
            this.active = false;
            this.soundType = 'brown'; // brown, pink, white, rain, ocean, windstorm, forest
            this.masterVolume = 0.6;
            this.modulationDepth = 0.8; // 0.0 to 1.0 (80% default)
            this.backgroundVolume = 0.2; // 0.0 to 1.0 (20% default unmodulated carrier)
            this.fadeInDuration = 5; // seconds
            this.fadeOutDuration = 30; // seconds

            // Web Audio Nodes
            this.masterGain = null;
            this.preMasterGain = null;
            this.carrierSource = null;
            this.carrierGain = null;
            this.amGainNode = null;
            this.lfoOsc = null;
            this.lfoGain = null;
            this.backgroundGain = null;
            this.filterNode = null;
            this.mediaElement = null;

            // Optional Notch Filter for Tinnitus Pitch Lateral Inhibition (OFF by default for pure 40 Hz research protocol)
            this.notchEnabled = false;
            this.notchFrequency = 6000;
            this.notchFrequencies = [];
            this.notchOctaves = 0.1667; // 1/6 octave default
            this.notchFilters = [];

            // Cached audio buffers
            this.noiseBuffers = {};
            this.mediaBuffers = {};
            this.fadeTimeout = null;
        }

        get isPlaying() {
            return this.active;
        }

        init(audioContext) {
            if (audioContext) {
                this.ctx = audioContext;
            } else if (typeof window !== 'undefined' && window.audio && window.audio.ctx) {
                this.ctx = window.audio.ctx;
            } else if (!this.ctx) {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (AudioCtx) this.ctx = new AudioCtx();
            }
            return this.ctx;
        }

        ensureContextRunning() {
            if (!this.ctx || this.ctx.state === 'closed') return Promise.resolve();
            if (this.ctx.state !== 'running') {
                try { this.ctx.resume().catch(() => {}); } catch (_) {}
            }
            if (this.active && this.masterGain) {
                const destination = (typeof window !== 'undefined' && window.audio && window.audio.masterVolume && window.audio.ctx === this.ctx)
                    ? window.audio.masterVolume
                    : (this.ctx && this.ctx.destination);
                if (destination) {
                    try { this.masterGain.connect(destination); } catch (_) {}
                }
            }
            return Promise.resolve();
        }

        /**
         * Generates synthetic noise buffers (2 seconds looping, perfectly seamless)
         */
        getOrCreateNoiseBuffer(type) {
            if (this.noiseBuffers[type]) return this.noiseBuffers[type];
            if (!this.ctx) return null;

            const sampleRate = this.ctx.sampleRate;
            const length = 2 * sampleRate;
            const buffer = this.ctx.createBuffer(1, length, sampleRate);
            const data = buffer.getChannelData(0);
            let lastOut = 0;

            for (let i = 0; i < length; i++) {
                const white = Math.random() * 2 - 1;
                if (type === 'white') {
                    data[i] = white * 0.4;
                } else if (type === 'pink') {
                    // Paul Kellet's filtered pink noise approximation
                    data[i] = (lastOut + (0.02 * white)) / 1.02;
                    lastOut = data[i];
                    data[i] *= 1.8;
                } else {
                    // Brown noise (default warm carrier)
                    data[i] = (lastOut + (0.05 * white)) / 1.05;
                    lastOut = data[i];
                    data[i] *= 2.6;
                }
            }

            this.noiseBuffers[type] = buffer;
            return buffer;
        }

        /**
         * Starts 40 Hz amplitude-modulated audio
         */
        start(options = {}) {
            if (this.fadeTimeout) {
                clearTimeout(this.fadeTimeout);
                this.fadeTimeout = null;
            }
            this.init(options.audioContext || (typeof window !== 'undefined' && window.audio && window.audio.ctx));
            if (!this.ctx) return false;
            this.ensureContextRunning();

            if (this.active) {
                this.stopImmediate();
            }

            if (options.soundType) this.soundType = options.soundType;
            if (options.masterVolume !== undefined) this.masterVolume = Math.max(0, Math.min(1, options.masterVolume));
            if (options.modulationDepth !== undefined) this.modulationDepth = Math.max(0, Math.min(1, options.modulationDepth));
            if (options.backgroundVolume !== undefined) this.backgroundVolume = Math.max(0, Math.min(1, options.backgroundVolume));
            if (options.fadeInDuration !== undefined) this.fadeInDuration = Math.max(0, options.fadeInDuration);
            if (options.fadeOutDuration !== undefined) this.fadeOutDuration = Math.max(0, options.fadeOutDuration);
            if (options.notchEnabled !== undefined) this.notchEnabled = Boolean(options.notchEnabled);
            if (options.notchFrequency !== undefined && Number.isFinite(options.notchFrequency)) {
                this.notchFrequency = Math.max(50, options.notchFrequency);
            }
            if (Array.isArray(options.notchFrequencies) && options.notchFrequencies.length > 0) {
                this.notchFrequencies = options.notchFrequencies.filter(f => Number.isFinite(f) && f >= 50);
                if (this.notchFrequencies.length > 0) this.notchFrequency = this.notchFrequencies[0];
            }
            if (options.notchOctaves !== undefined && Number.isFinite(options.notchOctaves) && options.notchOctaves > 0) {
                this.notchOctaves = options.notchOctaves;
            }

            const now = this.ctx.currentTime;

            // 1. Master Output Gain for Gamma 40 (with smooth Fade-In)
            this.masterGain = this.ctx.createGain();
            const startVol = this.fadeInDuration > 0 ? 0.0001 : this.masterVolume;
            this.masterGain.gain.setValueAtTime(startVol, now);
            if (this.fadeInDuration > 0) {
                this.masterGain.gain.setTargetAtTime(this.masterVolume, now, this.fadeInDuration / 3);
            }

            // Connect to AudioEngine's master volume or destination
            const destination = (typeof window !== 'undefined' && window.audio && window.audio.masterVolume && window.audio.ctx === this.ctx)
                ? window.audio.masterVolume
                : this.ctx.destination;
            this.masterGain.connect(destination);

            // 2. Set up AM Amplitude Modulator at 40 Hz
            // AM Formula: s(t) * [(1 - depth/2) + (depth/2) * sin(2*pi*40*t)]
            const depth = this.modulationDepth;
            const baseGain = 1 - (depth / 2);
            const lfoScale = depth / 2;

            this.amGainNode = this.ctx.createGain();
            this.amGainNode.gain.setValueAtTime(baseGain, now);

            this.lfoOsc = this.ctx.createOscillator();
            this.lfoOsc.type = 'sine';
            this.lfoOsc.frequency.setValueAtTime(40, now); // Exact 40 Hz Gamma sine

            this.lfoGain = this.ctx.createGain();
            this.lfoGain.gain.setValueAtTime(lfoScale, now);

            this.lfoOsc.connect(this.lfoGain);
            this.lfoGain.connect(this.amGainNode.gain);
            this.lfoOsc.start(now);

            // 3. Modulated carrier path vs Background unmodulated path
            this.preMasterGain = this.ctx.createGain();
            this.preMasterGain.gain.setValueAtTime(1.0, now);

            this.carrierGain = this.ctx.createGain();
            this.carrierGain.gain.setValueAtTime(1.0, now);
            this.carrierGain.connect(this.amGainNode);
            this.amGainNode.connect(this.preMasterGain);

            this.backgroundGain = this.ctx.createGain();
            this.backgroundGain.gain.setValueAtTime(this.backgroundVolume, now);
            this.backgroundGain.connect(this.preMasterGain);

            // Rebuild optional Notch filter chain or direct pass-through
            this.rebuildNotchChain(now);

            // 4. Source Generation (Noise or Nature/Ambient Soundscape)
            this.attachSource(this.soundType, now);

            this.active = true;
            return true;
        }

        /**
         * Dynamically inserts or removes steep 3-stage notch filters around all matched tinnitus frequencies & harmonic overtones
         */
        rebuildNotchChain(now = null) {
            if (!this.ctx || !this.preMasterGain || !this.masterGain) return;
            const time = now || this.ctx.currentTime;

            // Disconnect old notch filter nodes
            if (this.notchFilters && this.notchFilters.length > 0) {
                this.notchFilters.forEach(f => {
                    try { f.disconnect(); } catch (e) {}
                });
                this.notchFilters = [];
            }
            try { this.preMasterGain.disconnect(); } catch (e) {}

            const targets = (Array.isArray(this.notchFrequencies) && this.notchFrequencies.length > 0)
                ? this.notchFrequencies.filter(f => Number.isFinite(f) && f >= 50)
                : (this.notchFrequency >= 50 ? [this.notchFrequency] : []);

            if (this.notchEnabled && targets.length > 0) {
                // Cascaded 3-stage notch filter per matched frequency for steep attenuation (>40 dB)
                const octaves = (Number.isFinite(this.notchOctaves) && this.notchOctaves > 0) ? this.notchOctaves : 0.1667;
                const baseQ = 1 / (Math.pow(2, octaves / 2) - Math.pow(2, -octaves / 2));
                let lastNode = this.preMasterGain;
                this.notchFilters = [];
                targets.forEach(targetFreq => {
                    for (let i = 0; i < 3; i++) {
                        const filter = this.ctx.createBiquadFilter();
                        filter.type = 'notch';
                        filter.frequency.setValueAtTime(targetFreq, time);
                        filter.Q.setValueAtTime(baseQ, time);
                        lastNode.connect(filter);
                        lastNode = filter;
                        this.notchFilters.push(filter);
                    }
                });
                lastNode.connect(this.masterGain);
            } else {
                this.preMasterGain.connect(this.masterGain);
            }
        }

        setNotch(enabled, freqOrList = null, octaves = null) {
            this.notchEnabled = Boolean(enabled);
            if (Array.isArray(freqOrList) && freqOrList.length > 0) {
                this.notchFrequencies = freqOrList.filter(f => Number.isFinite(f) && f >= 50);
                if (this.notchFrequencies.length > 0) this.notchFrequency = this.notchFrequencies[0];
            } else if (freqOrList && Number.isFinite(freqOrList) && freqOrList >= 50) {
                this.notchFrequency = freqOrList;
                this.notchFrequencies = [freqOrList];
            }
            if (octaves && Number.isFinite(octaves) && octaves > 0) {
                this.notchOctaves = octaves;
            }
            if (this.active && this.ctx) {
                this.rebuildNotchChain();
            }
        }

        attachSource(type, now) {
            if (type === 'brown' || type === 'pink' || type === 'white') {
                const buffer = this.getOrCreateNoiseBuffer(type);
                this.carrierSource = this.ctx.createBufferSource();
                this.carrierSource.buffer = buffer;
                this.carrierSource.loop = true;

                // Split source into both modulated path and background unmodulated path
                this.carrierSource.connect(this.carrierGain);
                this.carrierSource.connect(this.backgroundGain);
                this.carrierSource.start(now);
            } else if (type === 'ocean') {
                // Procedural ocean: lowpass-filtered Brownian noise with gentle breath pacing
                const buffer = this.getOrCreateNoiseBuffer('brown');
                this.carrierSource = this.ctx.createBufferSource();
                this.carrierSource.buffer = buffer;
                this.carrierSource.loop = true;

                this.filterNode = this.ctx.createBiquadFilter();
                this.filterNode.type = 'lowpass';
                this.filterNode.frequency.setValueAtTime(480, now);
                this.filterNode.Q.setValueAtTime(1.1, now);

                this.carrierSource.connect(this.filterNode);
                this.filterNode.connect(this.carrierGain);
                this.filterNode.connect(this.backgroundGain);
                this.carrierSource.start(now);
            } else {
                // Media audio files (Rain, Thunder, Windstorm, Forest)
                const fileMap = {
                    'rain': 'dragon-studio-relaxing-rain-444802.mp3',
                    'windstorm': 'dragon-studio-windstorm-ambience-372486.mp3',
                    'forest': 'enternalrainsounds-light-rain-ambience-with-cricket-sound-in-forest-night-420326.mp3'
                };
                const fileName = fileMap[type] || fileMap['rain'];
                const fileUrl = (typeof document !== 'undefined' && document.baseURI)
                    ? new URL(`js/media/${fileName}`, document.baseURI).href
                    : `js/media/${fileName}`;

                // Check pre-decoded buffers in AudioEngine if available
                const engine = typeof window !== 'undefined' ? window.audio : null;
                const mediaKey = type === 'rain' ? 'media-relaxing-rain' :
                                 type === 'windstorm' ? 'media-windstorm' :
                                 type === 'forest' ? 'media-forest-night' : null;

                if (engine && engine.mediaAudioBuffers && mediaKey && engine.mediaAudioBuffers[mediaKey]) {
                    this.carrierSource = this.ctx.createBufferSource();
                    this.carrierSource.buffer = engine.mediaAudioBuffers[mediaKey];
                    this.carrierSource.loop = true;
                    this.carrierSource.connect(this.carrierGain);
                    this.carrierSource.connect(this.backgroundGain);
                    this.carrierSource.start(now);
                } else if (typeof Audio !== 'undefined') {
                    // HTML5 Audio stream connected to Web Audio context
                    try {
                        this.mediaElement = new Audio(fileUrl);
                        this.mediaElement.loop = true;
                        this.mediaElement.crossOrigin = 'anonymous';
                        const mediaNode = this.ctx.createMediaElementSource(this.mediaElement);
                        mediaNode.connect(this.carrierGain);
                        mediaNode.connect(this.backgroundGain);
                        this.mediaElement.play().catch(() => {
                            // Fallback to warm procedural rain if file fetch is restricted
                            this.attachSource('ocean', now);
                        });
                    } catch (e) {
                        this.attachSource('ocean', now);
                    }
                } else {
                    this.attachSource('brown', now);
                }
            }
        }

        setModulationDepth(val) {
            this.modulationDepth = Math.max(0, Math.min(1, Number(val)));
            if (!this.active || !this.ctx || !this.amGainNode || !this.lfoGain) return;
            const now = this.ctx.currentTime;
            const depth = this.modulationDepth;
            const baseGain = 1 - (depth / 2);
            const lfoScale = depth / 2;

            // Click-free exponential smooth ramp
            this.amGainNode.gain.setTargetAtTime(baseGain, now, 0.02);
            this.lfoGain.gain.setTargetAtTime(lfoScale, now, 0.02);
        }

        setMasterVolume(val) {
            this.masterVolume = Math.max(0, Math.min(1, Number(val)));
            if (!this.active || !this.ctx || !this.masterGain) return;
            this.masterGain.gain.setTargetAtTime(this.masterVolume, this.ctx.currentTime, 0.02);
        }

        setBackgroundVolume(val) {
            this.backgroundVolume = Math.max(0, Math.min(1, Number(val)));
            if (!this.active || !this.ctx || !this.backgroundGain) return;
            this.backgroundGain.gain.setTargetAtTime(this.backgroundVolume, this.ctx.currentTime, 0.02);
        }

        setSoundType(type) {
            if (this.soundType === type) return;
            this.soundType = type;
            if (this.active) {
                // Smooth cross-fade to new sound source
                const now = this.ctx.currentTime;
                this.stopSources();
                this.attachSource(type, now);
            }
        }

        stopImmediate() {
            if (this.fadeTimeout) {
                clearTimeout(this.fadeTimeout);
                this.fadeTimeout = null;
            }
            this.stopSources();
            if (this.lfoOsc) {
                try { this.lfoOsc.stop(); } catch (e) {}
                try { this.lfoOsc.disconnect(); } catch (e) {}
                this.lfoOsc = null;
            }
            if (this.notchFilters && this.notchFilters.length > 0) {
                this.notchFilters.forEach(f => {
                    try { f.disconnect(); } catch (e) {}
                });
                this.notchFilters = [];
            }
            if (this.preMasterGain) {
                try { this.preMasterGain.disconnect(); } catch (e) {}
                this.preMasterGain = null;
            }
            if (this.masterGain) {
                try { this.masterGain.disconnect(); } catch (e) {}
                this.masterGain = null;
            }
            this.active = false;
        }

        stopSources() {
            if (this.carrierSource) {
                try { this.carrierSource.stop(); } catch (e) {}
                try { this.carrierSource.disconnect(); } catch (e) {}
                this.carrierSource = null;
            }
            if (this.filterNode) {
                try { this.filterNode.disconnect(); } catch (e) {}
                this.filterNode = null;
            }
            if (this.mediaElement) {
                try {
                    this.mediaElement.pause();
                    this.mediaElement.src = '';
                } catch (e) {}
                this.mediaElement = null;
            }
        }

        /**
         * Smoothly fades out and then stops
         */
        stop(duration = null) {
            if (this.fadeTimeout) {
                clearTimeout(this.fadeTimeout);
                this.fadeTimeout = null;
            }
            if (!this.active) return Promise.resolve();
            const fade = duration !== null ? duration : this.fadeOutDuration;
            if (!this.ctx || fade <= 0 || !this.masterGain) {
                this.stopImmediate();
                return Promise.resolve();
            }

            const now = this.ctx.currentTime;
            this.masterGain.gain.cancelScheduledValues(now);
            this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
            this.masterGain.gain.setTargetAtTime(0.0001, now, fade / 3);

            return new Promise(resolve => {
                this.fadeTimeout = setTimeout(() => {
                    this.fadeTimeout = null;
                    this.stopImmediate();
                    if (typeof window !== 'undefined' && window.gamma40 && typeof window.gamma40.updateUI === 'function') {
                        window.gamma40.updateUI();
                    }
                    if (typeof updateMasterDockStatus === 'function') {
                        updateMasterDockStatus();
                    }
                    resolve();
                }, Math.max(50, fade * 1000));
            });
        }
    }

    // =========================================================================
    // 3. VISUAL STIMULATOR (OPTIONAL BRIGHTNESS PACING COMPONENT)
    // =========================================================================
    class VisualStimulator {
        constructor() {
            this.enabled = false; // OFF by default
            this.running = false;
            this.brightness = 0.8; // 20% to 100% ceiling
            this.intensity = 0.5; // 10% to 80% modulation depth
            this.targetFps = 60;
            this.is120Hz = false;
            this.rafId = null;
            this.startTime = null;
            this.frameIndex = 0;
            this.onCutoffCallback = null;

            // DOM elements
            this.visualTargetEl = null; // Canvas or pulsing orb container
            this.fullscreenOverlayEl = null;
        }

        init(elements = {}) {
            if (elements.visualTarget) this.visualTargetEl = elements.visualTarget;
            if (elements.fullscreenOverlay) this.fullscreenOverlayEl = elements.fullscreenOverlay;
            this.detectRefreshRate();
        }

        /**
         * Detects display refresh rate using requestAnimationFrame timestamp sampling
         */
        detectRefreshRate(callback) {
            if (typeof window === 'undefined' || !window.requestAnimationFrame) {
                if (callback) callback(60, false);
                return;
            }

            let frames = 0;
            let start = null;
            const measure = (now) => {
                if (!start) start = now;
                frames++;
                if (frames < 45) {
                    window.requestAnimationFrame(measure);
                } else {
                    const elapsed = now - start;
                    const fps = Math.round((frames * 1000) / elapsed);
                    this.targetFps = fps;
                    this.is120Hz = fps >= 105 && fps <= 140;
                    if (callback) callback(fps, this.is120Hz);
                }
            };
            window.requestAnimationFrame(measure);
        }

        getDisplayMessage() {
            if (this.is120Hz) {
                return COMPLIANCE.DISPLAY_120HZ_TEXT;
            }
            return COMPLIANCE.DISPLAY_FALLBACK_TEXT;
        }

        isReducedMotion() {
            if (typeof window === 'undefined' || !window.matchMedia) return false;
            try {
                return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            } catch (e) {
                return false;
            }
        }

        start() {
            if (!this.enabled) return false;
            if (this.isReducedMotion()) {
                this.stop('reduced_motion');
                return false;
            }

            if (this.running) return true;
            this.running = true;
            this.startTime = (typeof performance !== 'undefined' ? performance.now() : Date.now());
            this.frameIndex = 0;

            const loop = (now) => {
                if (!this.running) return;

                let luminance;
                if (this.is120Hz) {
                    // On 120 Hz displays: 120 / 40 = 3 frames per cycle exactly
                    // Cadence: Frame 0 (Peak), Frame 1 (Mid), Frame 2 (Trough)
                    const cyclePos = this.frameIndex % 3;
                    const factors = [1.0, 1.0 - (this.intensity * 0.5), 1.0 - this.intensity];
                    luminance = this.brightness * factors[cyclePos];
                    this.frameIndex++;
                } else {
                    // Continuous smooth sinusoidal brightness cycling based on 40 Hz wave
                    // L(t) = Brightness * [1 - Intensity * (0.5 + 0.5 * sin(2*PI*40*t))]
                    const t = (now - this.startTime) / 1000;
                    const wave = 0.5 + 0.5 * Math.sin(2 * Math.PI * 40 * t);
                    luminance = this.brightness * (1 - (this.intensity * wave));
                }

                this.applyLuminance(luminance);
                this.rafId = window.requestAnimationFrame(loop);
            };

            this.rafId = window.requestAnimationFrame(loop);
            return true;
        }

        applyLuminance(lum) {
            const clamped = Math.max(0.1, Math.min(1.0, lum));
            const pct = Math.round(clamped * 100);

            // Apply to CSS variables so elements can smoothly scale illumination
            if (typeof document !== 'undefined') {
                document.documentElement.style.setProperty('--gamma-visual-lum', clamped);
                document.documentElement.style.setProperty('--gamma-visual-pct', `${pct}%`);
            }

            if (this.visualTargetEl) {
                this.visualTargetEl.style.opacity = clamped;
                this.visualTargetEl.style.filter = `brightness(${clamped * 1.25}) drop-shadow(0 0 ${pct * 0.3}px rgba(0, 240, 255, ${clamped * 0.5}))`;
            }

            if (this.fullscreenOverlayEl && !this.fullscreenOverlayEl.hidden) {
                this.fullscreenOverlayEl.style.backgroundColor = '#000000';
                this.fullscreenOverlayEl.style.opacity = '1';
                const innerOrb = this.fullscreenOverlayEl.querySelector('.gamma40-orb');
                if (innerOrb) {
                    innerOrb.style.filter = `brightness(${clamped * 1.5}) contrast(1.1)`;
                    innerOrb.style.transform = `scale(${0.96 + clamped * 0.08})`;
                    innerOrb.style.boxShadow = `0 0 ${40 + clamped * 60}px rgba(168, 85, 247, ${0.4 + clamped * 0.5})`;
                }
            }
        }

        stop(reason = 'manual') {
            const wasRunning = this.running;
            this.running = false;
            if (this.rafId && typeof window !== 'undefined') {
                window.cancelAnimationFrame(this.rafId);
                this.rafId = null;
            }
            this.applyLuminance(0.85);

            if (this.fullscreenOverlayEl) {
                this.fullscreenOverlayEl.hidden = true;
            }

            if (wasRunning && reason !== 'manual_toggle' && reason !== 'init' && this.onCutoffCallback) {
                this.onCutoffCallback(reason);
            }
        }

        setBrightness(val) {
            this.brightness = Math.max(0.2, Math.min(1.0, Number(val)));
        }

        setIntensity(val) {
            this.intensity = Math.max(0.1, Math.min(0.8, Number(val)));
        }
    }

    // =========================================================================
    // 4. SAFETY & COMPLIANCE MANAGER
    // =========================================================================
    class SafetyManager {
        constructor() {
            this.onCutoffHandler = null;
            this.listenersBound = false;
        }

        isLegalDisclaimerAccepted() {
            try {
                return localStorage.getItem(COMPLIANCE.DISCLAIMER_KEY) === 'true' || localStorage.getItem('tinie_gamma40_disclaimer_accepted') === 'true';
            } catch (e) {
                return false;
            }
        }

        acceptLegalDisclaimer() {
            try {
                localStorage.setItem(COMPLIANCE.DISCLAIMER_KEY, 'true');
                return true;
            } catch (e) {
                return false;
            }
        }

        isVisualWarningAccepted() {
            try {
                return localStorage.getItem(COMPLIANCE.VISUAL_WARNING_KEY) === 'true' || localStorage.getItem('tinie_gamma40_visual_warning_accepted') === 'true';
            } catch (e) {
                return false;
            }
        }

        acceptVisualWarning() {
            try {
                localStorage.setItem(COMPLIANCE.VISUAL_WARNING_KEY, 'true');
                return true;
            } catch (e) {
                return false;
            }
        }

        registerSafetyListeners(options = {}) {
            if (this.listenersBound || typeof window === 'undefined') return;
            this.listenersBound = true;
            this.onCutoffHandler = options.onVisualCutoff;

            // 1. Immediately cut off visual stimulation if screen moves to background
            if (typeof document !== 'undefined') {
                document.addEventListener('visibilitychange', () => {
                    if (document.hidden && this.onCutoffHandler) {
                        this.onCutoffHandler('background');
                    }
                });
            }

            // 2. Cut off visual stimulation if window blurs (lock screen, phone call, task switch)
            window.addEventListener('blur', () => {
                if (this.onCutoffHandler) {
                    this.onCutoffHandler('blur_or_call');
                }
            });

            // 3. Monitor Battery Critical Level (< 15%)
            if (typeof navigator !== 'undefined' && 'getBattery' in navigator) {
                navigator.getBattery().then(battery => {
                    const checkBattery = () => {
                        if (battery.level <= 0.15 && !battery.charging && this.onCutoffHandler) {
                            this.onCutoffHandler('battery_critical');
                        }
                    };
                    checkBattery();
                    battery.addEventListener('levelchange', checkBattery);
                }).catch(() => {});
            }

            // 4. Monitor Reduced Motion Accessibility Changes
            if (window.matchMedia) {
                try {
                    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
                    const handleMotion = (e) => {
                        if (e.matches && this.onCutoffHandler) {
                            this.onCutoffHandler('reduced_motion');
                        }
                    };
                    if (motionQuery.addEventListener) {
                        motionQuery.addEventListener('change', handleMotion);
                    } else if (motionQuery.addListener) {
                        motionQuery.addListener(handleMotion);
                    }
                } catch (e) {}
            }
        }
    }

    // =========================================================================
    // 5. SESSION MANAGER (TIMING & PROGRESS)
    // =========================================================================
    class SessionManager {
        constructor() {
            this.durationMinutes = 30; // 15, 30, 45, 60, or 'continuous'
            this.remainingSeconds = 1800;
            this.isRunning = false;
            this.timerInterval = null;
            this.startTime = null;
            this.totalSeconds = 1800;
            this.fadeOutSeconds = 30;
            this.fadeOutStarted = false;

            this.onTick = null;
            this.onFadeOut = null;
            this.onComplete = null;
        }

        start(options = {}) {
            this.stop();
            this.durationMinutes = options.durationMinutes !== undefined ? options.durationMinutes : 30;
            this.fadeOutSeconds = options.fadeOutSeconds !== undefined ? options.fadeOutSeconds : 30;
            this.onTick = options.onTick;
            this.onFadeOut = options.onFadeOut;
            this.onComplete = options.onComplete;

            this.fadeOutStarted = false;
            this.isRunning = true;
            this.startTime = Date.now();

            if (this.durationMinutes === 'continuous' || this.durationMinutes <= 0) {
                this.totalSeconds = Infinity;
                this.remainingSeconds = Infinity;
            } else {
                this.totalSeconds = Math.round(this.durationMinutes * 60);
                this.remainingSeconds = this.totalSeconds;
            }

            this.timerInterval = setInterval(() => {
                if (!this.isRunning) return;

                if (this.durationMinutes === 'continuous' || this.totalSeconds === Infinity) {
                    const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
                    if (this.onTick) this.onTick({ elapsed, remaining: Infinity, pct: 100 });
                    return;
                }

                const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
                const remaining = Math.max(0, this.totalSeconds - elapsed);
                this.remainingSeconds = remaining;
                const pct = Math.max(0, Math.min(100, (1 - (remaining / this.totalSeconds)) * 100));

                // Trigger gentle fade-out ahead of session completion
                if (remaining <= this.fadeOutSeconds && !this.fadeOutStarted) {
                    this.fadeOutStarted = true;
                    if (this.onFadeOut) this.onFadeOut(remaining);
                }

                if (this.onTick) this.onTick({ elapsed, remaining, pct });

                if (remaining <= 0) {
                    this.stop();
                    if (this.onComplete) this.onComplete();
                }
            }, 1000);
        }

        stop() {
            this.isRunning = false;
            if (this.timerInterval) {
                clearInterval(this.timerInterval);
                this.timerInterval = null;
            }
        }

        formatRemaining(seconds) {
            if (seconds === Infinity || this.durationMinutes === 'continuous') {
                return 'Continuous';
            }
            const mins = Math.floor(seconds / 60);
            const secs = seconds % 60;
            return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
    }

    // =========================================================================
    // 6. MAIN CONTROLLER & UI BINDINGS
    // =========================================================================
    class Gamma40Controller {
        constructor() {
            this.compliance = COMPLIANCE;
            this.modulator = new GammaModulator();
            this.visualizer = new VisualStimulator();
            this.safety = new SafetyManager();
            this.session = new SessionManager();
            this.initialized = false;
        }

        initUI() {
            if (this.initialized || typeof document === 'undefined') return;
            this.initialized = true;

            // Register Safety Cutoff Handlers
            this.safety.registerSafetyListeners({
                onVisualCutoff: (reason) => {
                    if (this.visualizer.running) {
                        this.visualizer.stop(reason);
                        this.setVisualState(false, true);
                        this.showToast(this.getCutoffMessage(reason));
                    }
                }
            });

            this.visualizer.onCutoffCallback = (reason) => {
                this.setVisualState(false, true);
            };

            // Display refresh rate benchmark & label
            this.visualizer.detectRefreshRate((fps, is120) => {
                const badge = document.getElementById('gamma40RefreshBadge');
                const note = document.getElementById('gamma40DisplayMessage');
                if (badge) badge.textContent = `${fps} Hz Display`;
                if (note) note.textContent = this.visualizer.getDisplayMessage();
            });

            // Reduced Motion initial state
            if (this.visualizer.isReducedMotion()) {
                const note = document.getElementById('gamma40ReducedMotionNote');
                const visualBtn = document.getElementById('btnToggleGamma40Visual');
                if (note) note.hidden = false;
                if (visualBtn) {
                    visualBtn.disabled = true;
                    this.setVisualState(false);
                }
            } else {
                // Ensure initial visual state is OFF and settings collapsed
                this.setVisualState(false);
            }

            this.bindDOMEvents();
            this.updateUI();
        }

        getCutoffMessage(reason) {
            switch (reason) {
                case 'background': return 'Visual stimulation stopped: Screen moved to background.';
                case 'blur_or_call': return 'Visual stimulation paused for incoming call or interruption.';
                case 'battery_critical': return 'Visual stimulation stopped: Device battery critical (≤ 15%).';
                case 'reduced_motion': return 'Visual stimulation disabled: Reduced Motion is active.';
                default: return 'Visual stimulation stopped safely.';
            }
        }

        showToast(msg) {
            if (typeof addLogEntry === 'function') {
                addLogEntry('⚡ Gamma 40 Safety', msg, 'system');
            }
        }

        bindDOMEvents() {
            // Start Button
            const startBtn = document.getElementById('btnGamma40Start');
            if (startBtn) {
                startBtn.addEventListener('click', () => {
                    this.requestSessionStart();
                });
            }

            // Stop Button
            const stopBtn = document.getElementById('btnGamma40Stop');
            if (stopBtn) {
                stopBtn.addEventListener('click', () => {
                    this.stopSession();
                });
            }

            // Sound Source Select
            const soundSelect = document.getElementById('gamma40SoundType');
            if (soundSelect) {
                soundSelect.addEventListener('change', (e) => {
                    this.modulator.setSoundType(e.target.value);
                });
            }

            // Modulation Depth Slider
            const depthSlider = document.getElementById('gamma40DepthSlider');
            const depthVal = document.getElementById('gamma40DepthVal');
            if (depthSlider) {
                depthSlider.addEventListener('input', (e) => {
                    const val = parseFloat(e.target.value) / 100;
                    this.modulator.setModulationDepth(val);
                    if (depthVal) depthVal.textContent = `${e.target.value}%`;
                });
            }

            // Master Volume Slider
            const masterSlider = document.getElementById('gamma40MasterSlider');
            const masterVal = document.getElementById('gamma40MasterVal');
            if (masterSlider) {
                masterSlider.addEventListener('input', (e) => {
                    const val = parseFloat(e.target.value) / 100;
                    this.modulator.setMasterVolume(val);
                    if (masterVal) masterVal.textContent = `${e.target.value}%`;
                });
            }

            // Background Ratio Slider
            const bgSlider = document.getElementById('gamma40BgSlider');
            const bgVal = document.getElementById('gamma40BgVal');
            if (bgSlider) {
                bgSlider.addEventListener('input', (e) => {
                    const val = parseFloat(e.target.value) / 100;
                    this.modulator.setBackgroundVolume(val);
                    if (bgVal) bgVal.textContent = `${e.target.value}%`;
                });
            }

            // Fade Duration Sliders
            const fadeInSlider = document.getElementById('gamma40FadeInSlider');
            const fadeInVal = document.getElementById('gamma40FadeInVal');
            if (fadeInSlider) {
                fadeInSlider.addEventListener('input', (e) => {
                    this.modulator.fadeInDuration = parseFloat(e.target.value);
                    if (fadeInVal) fadeInVal.textContent = `${e.target.value}s`;
                });
            }

            const fadeOutSlider = document.getElementById('gamma40FadeOutSlider');
            const fadeOutVal = document.getElementById('gamma40FadeOutVal');
            if (fadeOutSlider) {
                fadeOutSlider.addEventListener('input', (e) => {
                    this.modulator.fadeOutDuration = parseFloat(e.target.value);
                    if (fadeOutVal) fadeOutVal.textContent = `${e.target.value}s`;
                });
            }

            // Tinnitus Pitch Notch Filter Toggle (Default OFF for pure 40 Hz research protocol)
            const notchBtn = document.getElementById('btnToggleGamma40Notch');
            const notchWidthSelect = document.getElementById('gamma40NotchWidth');
            const mainNotchWidthSelect = document.getElementById('notchWidth');

            if (notchWidthSelect) {
                notchWidthSelect.addEventListener('change', (e) => {
                    const oct = parseFloat(e.target.value) || 0.1667;
                    this.modulator.notchOctaves = oct;
                    if (mainNotchWidthSelect) mainNotchWidthSelect.value = e.target.value;
                    if (this.modulator.notchEnabled) {
                        const freqs = this.getMatchedTinnitusFrequencies();
                        this.modulator.setNotch(true, freqs, oct);
                    }
                    this.syncNotchUI();
                });
            }

            if (notchBtn) {
                notchBtn.addEventListener('click', () => {
                    const freqs = this.getMatchedTinnitusFrequencies();
                    const oct = parseFloat(notchWidthSelect?.value || mainNotchWidthSelect?.value || '0.1667') || 0.1667;
                    const nextState = !this.modulator.notchEnabled;
                    this.modulator.setNotch(nextState, freqs, oct);
                    this.syncNotchUI();

                    if (nextState) {
                        const freqSummary = freqs.map(f => `${Math.round(f)} Hz`).join(' + ');
                        this.showToast(`Notch filter active at ${freqSummary}`);
                    } else {
                        this.showToast('Gamma 40 set to full un-notched broadband');
                    }
                });
            }

            // Duration Preset Chips
            document.querySelectorAll('[data-gamma-timer]').forEach(chip => {
                chip.addEventListener('click', () => {
                    document.querySelectorAll('[data-gamma-timer]').forEach(c => c.classList.remove('active'));
                    chip.classList.add('active');
                    const val = chip.getAttribute('data-gamma-timer');
                    this.session.durationMinutes = val === 'continuous' ? 'continuous' : parseFloat(val);
                    const readout = document.getElementById('gamma40TimerReadout');
                    if (readout) readout.textContent = val === 'continuous' ? 'Continuous' : `${val}:00`;
                });
            });

            // Visual Stimulation Labeled Button Toggle (Guarded by Epilepsy Modal)
            const visualBtn = document.getElementById('btnToggleGamma40Visual');
            if (visualBtn) {
                visualBtn.addEventListener('click', () => {
                    if (!this.visualizer.enabled) {
                        if (this.visualizer.isReducedMotion()) {
                            this.setVisualState(false);
                            alert(COMPLIANCE.REDUCED_MOTION_TEXT);
                            return;
                        }
                        if (!this.safety.isVisualWarningAccepted()) {
                            this.showVisualWarningModal();
                            return;
                        }
                        this.setVisualState(true);
                        this.showToast('Visual stimulation enabled (rhythmic brightness pacing)');
                    } else {
                        this.setVisualState(false);
                        this.showToast('Visual stimulation turned off');
                    }
                });
            }

            // Visual Brightness & Intensity
            const brightSlider = document.getElementById('gamma40VisualBrightness');
            const brightVal = document.getElementById('gamma40VisualBrightnessVal');
            if (brightSlider) {
                brightSlider.addEventListener('input', (e) => {
                    const val = parseFloat(e.target.value) / 100;
                    this.visualizer.setBrightness(val);
                    if (brightVal) brightVal.textContent = `${e.target.value}%`;
                });
            }

            const intensSlider = document.getElementById('gamma40VisualIntensity');
            const intensVal = document.getElementById('gamma40VisualIntensityVal');
            if (intensSlider) {
                intensSlider.addEventListener('input', (e) => {
                    const val = parseFloat(e.target.value) / 100;
                    this.visualizer.setIntensity(val);
                    if (intensVal) intensVal.textContent = `${e.target.value}%`;
                });
            }

            // Fullscreen Visual Mode Button
            const fsBtn = document.getElementById('btnGamma40Fullscreen');
            const fsOverlay = document.getElementById('gamma40FullscreenVisual');
            if (fsBtn && fsOverlay) {
                fsBtn.addEventListener('click', () => {
                    if (!this.visualizer.enabled) {
                        if (!this.safety.isVisualWarningAccepted()) {
                            this.showVisualWarningModal();
                            return;
                        }
                        this.setVisualState(true);
                    }
                    fsOverlay.hidden = false;
                    this.visualizer.fullscreenOverlayEl = fsOverlay;
                    this.visualizer.start();
                });

                fsOverlay.addEventListener('click', () => {
                    fsOverlay.hidden = true;
                });
            }

            // Modals: Legal Disclaimer
            document.getElementById('btnAcceptGamma40Disclaimer')?.addEventListener('click', () => {
                this.safety.acceptLegalDisclaimer();
                this.hideModal('gamma40DisclaimerModal');
                this.startSessionActual();
            });

            document.getElementById('btnCloseGamma40Disclaimer')?.addEventListener('click', () => {
                this.hideModal('gamma40DisclaimerModal');
            });

            // Modals: Visual Warning
            document.getElementById('btnAcceptGamma40Visual')?.addEventListener('click', () => {
                this.safety.acceptVisualWarning();
                this.hideModal('gamma40VisualWarningModal');
                this.setVisualState(true);
                this.showToast('Visual stimulation enabled');
            });

            document.getElementById('btnCancelGamma40Visual')?.addEventListener('click', () => {
                this.hideModal('gamma40VisualWarningModal');
                this.setVisualState(false);
            });

            // "What is Gamma 40?" Info Modal triggers
            document.querySelectorAll('[data-open-gamma40-info]').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.showModal('gamma40InfoModal');
                });
            });
            document.getElementById('btnCloseGamma40Info')?.addEventListener('click', () => {
                this.hideModal('gamma40InfoModal');
            });

            // Legal & Safety Modal triggers
            document.querySelectorAll('[data-open-gamma40-legal]').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.showModal('gamma40DisclaimerModal');
                });
            });

            // Modal backdrop click to dismiss
            ['gamma40DisclaimerModal', 'gamma40VisualWarningModal', 'gamma40InfoModal'].forEach(id => {
                const el = document.getElementById(id);
                if (el) {
                    el.addEventListener('click', (e) => {
                        if (e.target === el) {
                            this.hideModal(id);
                            if (id === 'gamma40VisualWarningModal' && !this.safety.isVisualWarningAccepted()) {
                                this.setVisualState(false);
                            }
                        }
                    });
                }
            });

            // Quick Stop from Home Showcase Card
            const cardStopBtn = document.getElementById('btnCardStopGamma40');
            if (cardStopBtn) {
                cardStopBtn.addEventListener('click', (e) => {
                    if (e && typeof e.preventDefault === 'function') e.preventDefault();
                    if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
                    this.stopSession();
                    this.showToast('Gamma 40 stopped');
                });
            }

            // Quick Stop from Suite Switcher Banner
            const bannerStopBtn = document.getElementById('btnBannerStopGamma40');
            if (bannerStopBtn) {
                bannerStopBtn.addEventListener('click', (e) => {
                    if (e && typeof e.preventDefault === 'function') e.preventDefault();
                    if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
                    this.stopSession();
                    this.showToast('Gamma 40 stopped');
                });
            }

            // Visual target preview element
            this.visualizer.visualTargetEl = document.getElementById('gamma40VisualOrb');
        }

        getMatchedTinnitusFrequencies() {
            if (typeof window !== 'undefined' && typeof window.getTinnitusNotchFrequencies === 'function') {
                try {
                    const freqs = window.getTinnitusNotchFrequencies();
                    if (Array.isArray(freqs) && freqs.length > 0) {
                        const valid = freqs.filter(f => Number.isFinite(f) && f >= 50);
                        if (valid.length > 0) return valid;
                    }
                } catch (_) {}
            }
            if (typeof window !== 'undefined' && window.primaryToneState && window.primaryToneState.frequency) {
                return [window.primaryToneState.frequency];
            }
            const freqSlider = document.getElementById('freqSlider');
            if (freqSlider && parseFloat(freqSlider.value)) return [parseFloat(freqSlider.value)];
            return [6000];
        }

        getMatchedTinnitusFrequency() {
            const freqs = this.getMatchedTinnitusFrequencies();
            return freqs[0] || 6000;
        }

        syncNotchUI() {
            const notchBtn = document.getElementById('btnToggleGamma40Notch');
            const notchBtnText = document.getElementById('gamma40NotchBtnText');
            const notchSubtext = document.getElementById('gamma40NotchSubtext');
            const notchWidthSelect = document.getElementById('gamma40NotchWidth');
            const freqs = this.getMatchedTinnitusFrequencies();
            const octVal = notchWidthSelect?.value || '0.1667';
            const octLabel = octVal === '0.0833' ? '1/12 Oct' : octVal === '0.25' ? '1/4 Oct' : '1/6 Oct';
            const freqSummary = freqs.map(f => `${Math.round(f)} Hz`).join(' + ');

            if (this.modulator.notchEnabled) {
                this.modulator.notchFrequencies = freqs;
                this.modulator.notchFrequency = freqs[0] || 6000;
                if (this.modulator.active && this.modulator.ctx) {
                    this.modulator.rebuildNotchChain();
                }
                if (notchBtn) notchBtn.classList.add('is-active');
                if (notchBtnText) {
                    notchBtnText.textContent = freqs.length > 1
                        ? `ON (${freqs.length} Tones)`
                        : `ON (${Math.round(freqs[0])} Hz)`;
                }
                if (notchSubtext) {
                    notchSubtext.textContent = `Notching ${freqSummary} (${octLabel} lateral inhibition + 40 Hz AM)`;
                }
            } else {
                if (notchBtn) notchBtn.classList.remove('is-active');
                if (notchBtnText) notchBtnText.textContent = 'OFF (Full Spectrum)';
                if (notchSubtext) {
                    notchSubtext.textContent = 'Off = Pure broadband 40 Hz protocol · Turn ON to carve lateral-inhibition notch at your matched pitch(es)';
                }
            }
        }

        requestSessionStart() {
            // First-use legal disclaimer gate (40 Hz sensory stimulation disclaimer)
            if (!this.safety.isLegalDisclaimerAccepted()) {
                this.showModal('gamma40DisclaimerModal');
                return;
            }
            this.startSessionActual();
        }

        startSessionActual() {
            if (typeof window !== 'undefined' && window.audio && typeof window.audio.init === 'function') {
                try { window.audio.init(); } catch (_) {}
            }

            // Mutual exclusion: Stop standard noise, CR and binaural beats to prevent acoustic interference
            try {
                if (typeof window !== 'undefined') window.activeOneClickPreset = null;
                const noiseToggle = document.getElementById('masterNoiseToggle');
                const crToggle = document.getElementById('masterTherapyToggle');
                const binToggle = document.getElementById('masterBinauralToggle');
                let stoppedOther = false;
                if (noiseToggle && noiseToggle.checked) {
                    noiseToggle.checked = false;
                    noiseToggle.dispatchEvent(new Event('change', { bubbles: true }));
                    stoppedOther = true;
                }
                if (crToggle && crToggle.checked) {
                    crToggle.checked = false;
                    crToggle.dispatchEvent(new Event('change', { bubbles: true }));
                    stoppedOther = true;
                }
                if (binToggle && binToggle.checked) {
                    binToggle.checked = false;
                    binToggle.dispatchEvent(new Event('change', { bubbles: true }));
                    stoppedOther = true;
                }
                if (stoppedOther) {
                    this.syncGlobalAudioUI();
                }
            } catch (_) {}

            const soundSelect = document.getElementById('gamma40SoundType');
            const depthSlider = document.getElementById('gamma40DepthSlider');
            const masterSlider = document.getElementById('gamma40MasterSlider');
            const bgSlider = document.getElementById('gamma40BgSlider');
            const fadeInSlider = document.getElementById('gamma40FadeInSlider');
            const fadeOutSlider = document.getElementById('gamma40FadeOutSlider');

            const soundType = soundSelect ? soundSelect.value : 'brown';
            const modulationDepth = depthSlider ? parseFloat(depthSlider.value) / 100 : 0.8;
            const masterVolume = masterSlider ? parseFloat(masterSlider.value) / 100 : 0.6;
            const backgroundVolume = bgSlider ? parseFloat(bgSlider.value) / 100 : 0.2;
            const fadeInDuration = fadeInSlider ? parseFloat(fadeInSlider.value) : 5;
            const fadeOutDuration = fadeOutSlider ? parseFloat(fadeOutSlider.value) : 30;
            const matchedFreqs = this.getMatchedTinnitusFrequencies();
            const notchWidthSelect = document.getElementById('gamma40NotchWidth');
            const notchOctaves = parseFloat(notchWidthSelect?.value || '0.1667') || 0.1667;

            const started = this.modulator.start({
                soundType,
                modulationDepth,
                masterVolume,
                backgroundVolume,
                fadeInDuration,
                fadeOutDuration,
                notchEnabled: this.modulator.notchEnabled,
                notchFrequency: matchedFreqs[0] || 6000,
                notchFrequencies: matchedFreqs,
                notchOctaves
            });

            if (!started) return;

            // Start optional visual mode if enabled
            if (this.visualizer.enabled && !this.visualizer.isReducedMotion()) {
                this.visualizer.start();
            }

            // Start Session Countdown
            this.session.start({
                durationMinutes: this.session.durationMinutes,
                fadeOutSeconds: fadeOutDuration,
                onTick: ({ elapsed, remaining, pct }) => {
                    const timeEl = document.getElementById('gamma40TimerReadout');
                    const progressEl = document.getElementById('gamma40ProgressBar');
                    const liveBadge = document.getElementById('gammaLiveBadge');
                    const timeFormatted = this.session.formatRemaining(remaining);
                    if (timeEl) timeEl.textContent = timeFormatted;
                    if (progressEl) progressEl.style.width = `${pct}%`;
                    if (liveBadge) liveBadge.textContent = `● ACTIVE · ${timeFormatted}`;
                },
                onFadeOut: (rem) => {
                    this.showToast(`Entering gentle ${rem}s fade-out…`);
                    this.modulator.stop(rem);
                },
                onComplete: () => {
                    this.stopSession();
                    this.showToast('Gamma 40 session completed.');
                }
            });

            this.updateUI();
            this.syncGlobalAudioUI();
            this.showToast('✨ Gamma 40 Session Active (40 Hz sensory modulation)');
        }

        stopSession() {
            this.session.stop();
            this.modulator.stopImmediate();
            this.visualizer.stop('session_stop');
            this.updateUI();
            this.syncGlobalAudioUI();
        }

        stop() {
            this.stopSession();
        }

        start() {
            this.requestSessionStart();
        }

        syncGlobalAudioUI() {
            if (typeof window !== 'undefined') {
                if (typeof window.updateMasterDockStatus === 'function') window.updateMasterDockStatus();
                if (typeof window.updateSuiteButtonsUI === 'function') window.updateSuiteButtonsUI();
                if (typeof window.updateTopStatusChips === 'function') window.updateTopStatusChips();
                if (typeof window.updateVisualizerVisibility === 'function') window.updateVisualizerVisibility();
            } else {
                if (typeof updateMasterDockStatus === 'function') updateMasterDockStatus();
                if (typeof updateSuiteButtonsUI === 'function') updateSuiteButtonsUI();
                if (typeof updateTopStatusChips === 'function') updateTopStatusChips();
                if (typeof updateVisualizerVisibility === 'function') updateVisualizerVisibility();
            }
        }

        setVisualState(enabled, skipStop = false) {
            this.visualizer.enabled = !!enabled;
            const btn = document.getElementById('btnToggleGamma40Visual');
            const btnText = document.getElementById('gamma40VisualBtnText');
            const settingsContainer = document.getElementById('gamma40VisualSettingsContainer');
            const orbCard = document.getElementById('gamma40VisualCard');

            if (btn) {
                btn.classList.toggle('is-active', this.visualizer.enabled);
                btn.setAttribute('aria-expanded', String(this.visualizer.enabled));
            }
            if (btnText) {
                btnText.textContent = this.visualizer.enabled ? 'Click to Turn OFF' : 'Click to Turn ON';
            }
            if (settingsContainer) {
                settingsContainer.hidden = !this.visualizer.enabled;
            }
            if (orbCard) {
                orbCard.classList.toggle('active', this.modulator.active && this.visualizer.enabled);
            }

            if (this.visualizer.enabled) {
                if (this.modulator.active) {
                    this.visualizer.start();
                }
            } else if (!skipStop && this.visualizer.running) {
                this.visualizer.stop('manual_toggle');
            }
        }

        updateUI() {
            const isPlaying = Boolean((this.modulator && this.modulator.active) || (this.session && this.session.isRunning));
            const startBtn = document.getElementById('btnGamma40Start');
            const stopBtn = document.getElementById('btnGamma40Stop');
            const statusPill = document.getElementById('gamma40StatusPill');
            const orbCard = document.getElementById('gamma40VisualCard');

            if (startBtn) startBtn.disabled = isPlaying;
            if (stopBtn) stopBtn.disabled = !isPlaying;

            if (statusPill) {
                if (isPlaying) {
                    statusPill.textContent = '40 Hz ACTIVE';
                    statusPill.className = 'status-pill playing';
                } else {
                    statusPill.textContent = 'STOPPED';
                    statusPill.className = 'status-pill stopped';
                }
            }

            if (orbCard) {
                orbCard.classList.toggle('active', isPlaying && this.visualizer.enabled);
            }

            // 1. Sync Home Showcase Card (#gateGamma40)
            const gateCard = document.getElementById('gateGamma40');
            const cardActionBar = document.getElementById('gammaCardActionBar');
            const liveBadge = document.getElementById('gammaLiveBadge');
            const betaBadge = document.getElementById('gammaBetaBadge');

            if (gateCard) {
                gateCard.classList.toggle('gamma-card-running', isPlaying);
            }
            if (cardActionBar) {
                cardActionBar.style.display = isPlaying ? 'flex' : 'none';
            }
            if (liveBadge) {
                liveBadge.style.display = isPlaying ? 'inline-flex' : 'none';
                if (!isPlaying) liveBadge.textContent = '● ACTIVE';
            }
            if (betaBadge) {
                betaBadge.style.display = isPlaying ? 'none' : 'inline-flex';
            }

            // 2. Sync Sound Therapy Suite Switcher Banner (.gamma-switcher-banner)
            const banner = typeof document !== 'undefined' && typeof document.querySelector === 'function'
                ? document.querySelector('.gamma-switcher-banner')
                : null;
            const bannerStopBtn = document.getElementById('btnBannerStopGamma40');
            const bannerArrow = document.getElementById('gammaBannerArrow');
            const bannerText = document.getElementById('gammaBannerSmallText');

            if (banner) {
                banner.classList.toggle('banner-running', isPlaying);
            }
            if (bannerStopBtn) {
                bannerStopBtn.style.display = isPlaying ? 'inline-flex' : 'none';
            }
            if (bannerArrow) {
                bannerArrow.style.display = isPlaying ? 'none' : 'inline';
            }
            if (bannerText) {
                bannerText.textContent = isPlaying
                    ? '● 40 Hz Sensory Stimulation is active · Tap to stop or adjust'
                    : 'Open Gamma 40 for real-time 40 Hz amplitude-modulated soundscapes & rhythmic brightness pacing →';
            }

            // 3. Sync Persistent Master Audio Dock & Top Status Chips
            if (typeof updateMasterDockStatus === 'function') {
                try { updateMasterDockStatus(); } catch (_) {}
            }
            if (typeof updateTopStatusChips === 'function') {
                try { updateTopStatusChips(); } catch (_) {}
            }

            if (typeof updateVisualizerVisibility === 'function') {
                try { updateVisualizerVisibility(); } catch (_) {}
            }
        }

        showModal(id) {
            const m = document.getElementById(id);
            if (m) {
                m.hidden = false;
                m.removeAttribute('hidden');
                m.style.display = 'flex';
                m.classList.add('active');
            }
        }

        hideModal(id) {
            const m = document.getElementById(id);
            if (m) {
                m.hidden = true;
                m.setAttribute('hidden', '');
                m.style.display = 'none';
                m.classList.remove('active');
            }
        }

        showVisualWarningModal() {
            this.showModal('gamma40VisualWarningModal');
        }
    }

    const controller = new Gamma40Controller();

    if (typeof window !== 'undefined') {
        window.Gamma40 = controller;
        window.gamma40 = controller;
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => controller.initUI());
        } else {
            controller.initUI();
        }
    }

    return {
        COMPLIANCE,
        GammaModulator,
        VisualStimulator,
        SafetyManager,
        SessionManager,
        Gamma40Controller,
        controller
    };
}));
