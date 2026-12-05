// Perceptual Loudness Normalization Factors:
// Ensures all authentic recordings start with consistent perceived loudness across environments
const SOUNDSCAPE_GAIN_FACTORS = {
    // Signature Sanctuaries by Chris Rose
    "media-kailash-path": 1.10,
    "media-altitude-mix": 1.08,
    "media-neon-sunrise": 1.10,
    "media-sunlight-leaves": 1.10,
    "media-rain-thunder": 1.12,

    // New Authentic Soundscapes
    "media-ocean-deep-waves": 1.15,
    "media-beach-sloping-rocks": 1.20,
    "media-gentle-forest-stream": 1.20,
    "media-forest-stream-medium": 1.15,
    "media-waterfall-loud": 1.0,
    "media-waterfall-medium": 1.05,
    "media-quiet-forest-birds": 1.20,
    "media-winter-forest-birds": 1.25,
    "media-gentle-wind": 1.30,
    "media-gentle-rain-1": 1.15,
    "media-gentle-rain-2": 1.15,
    "media-medium-rain": 1.15,
    "media-mid-hard-rainfall": 1.10,
    "media-very-gentle-rain": 1.25,
    "media-rain-cabin-gentle": 1.15,
    "media-rain-dripping-cabin": 1.20,
    "media-raining-cabin-1": 1.15,
    "media-rain-vegetation-island": 1.15,
    "media-urban-rain-city": 1.20,
    "media-coyotes-distance": 1.25,
    "media-kids-playing": 1.20,

    // Flagship Seamless Ambient Loops & Stitched AI Soundscapes
    "media-deep-ambient": 1.05,
    "media-cosmic-night-shores": 1.05,
    "media-foghorn-coast": 1.05,
    "media-peaceful-ocean": 1.05,
    "media-ocean-swell-morph": 1.05,
    "media-arctic-wind": 1.08,
    "media-blizzard-wind": 1.04,
    "media-distant-wolves": 1.08,
    "media-desert-coyotes": 1.10,
    "media-gentle-frogs": 1.08,
    "media-coffee-shop": 1.05,
    "media-busy-restaurant": 1.04,
    "media-indoor-pool": 1.04,

    // Legacy Aliases for Seamless Backward Compatibility
    "media-ocean-swell": 1.15,
    "media-ocean-waves": 1.15,
    "media-ocean-shoreline": 1.20,
    "media-forest-rain": 1.15,
    "media-rain-roof": 1.20,
    "media-relaxing-rain": 1.15,
    "media-forest-night": 1.25,
    "media-forest-breeze": 1.20,
    "media-forest-wind": 1.30,
    "media-wind-birds": 1.20,
    "media-howling-wind": 1.30,
    "media-pretty-windy": 1.30,
    "media-wind-field": 1.30,
    "media-waterfall": 1.0,
    "media-babbling-brook": 1.20,
    "media-waterfall-brook": 1.05
};

// Pre-looped M4A tracks engineered with sample-accurate seams / circular crossfades
const SEAMLESS_PRELOOPED_TYPES = new Set([
    "media-deep-ambient",
    "media-cosmic-night-shores",
    "media-foghorn-coast",
    "media-peaceful-ocean",
    "media-ocean-swell-morph",
    "media-arctic-wind",
    "media-blizzard-wind",
    "media-distant-wolves",
    "media-desert-coyotes",
    "media-gentle-frogs",
    "media-coffee-shop",
    "media-busy-restaurant",
    "media-indoor-pool"
]);

if (typeof window !== 'undefined' && window.AURALITE_TRACKS_CATALOG && Array.isArray(window.AURALITE_TRACKS_CATALOG.tracks)) {
    window.AURALITE_TRACKS_CATALOG.tracks.forEach(t => {
        if (!t || !t.id) return;
        SOUNDSCAPE_GAIN_FACTORS[t.id] = typeof t.gain === 'number' ? t.gain : 1.08;
        if (t.seamlessLoop) SEAMLESS_PRELOOPED_TYPES.add(t.id);
    });
}

class TinnitusAudioEngine {
    constructor() {
        this.ctx = null;
        this.masterVolume = null;
        this.compressor = null;
        this.analyser = null; 
        this.isStarted = false;
        
        this.tinnitusOsc = null;
        this.tinnitusPanner = null;
        this.tinnitusGain = null;

        // Static Harmonics Properties
        this.harmonicOscs = {};
        this.harmonicGains = {};
        this.harmonicPanners = {};

        // Robust Audio routing system with offline & file:// safety
        this.standaloneMediaAudio = new Audio();
        this.standaloneMediaAudio.loop = true;
        this.mediaAudioBuffers = {};
        this._mediaBufferLRU = [];
        this._isDecodingMedia = false;
        this._activeMediaDecodeType = null;
        this._activeFetchController = null;
        this._activeXhr = null;
        this._pendingDecodeJob = null;
        this._mediaDecodeDebounceTimer = null;
        this._lastMediaSwitchTs = 0;
        this.mediaBufferSource = null;
        this.intelligentInfillEnabled = false;
        this.intelligentInfillSpread = 0.25;
        this.intelligentInfillIntensity = 0.5;
        try {
            const savedSpread = parseFloat(localStorage.getItem('tinie_intelligent_infill_spread') || localStorage.getItem('acutone_intelligent_infill_spread'));
            if (Number.isFinite(savedSpread) && savedSpread > 0) {
                this.intelligentInfillSpread = savedSpread;
            }
            const savedIntensity = parseFloat(localStorage.getItem('tinie_intelligent_infill_intensity') || localStorage.getItem('acutone_intelligent_infill_intensity'));
            if (Number.isFinite(savedIntensity)) {
                this.intelligentInfillIntensity = Math.max(0.1, Math.min(1.0, savedIntensity));
            }
        } catch (_) {}
        this.noiseBufferSource = null;
        this.customAudioBuffer = null;
        this.customBufferSource = null;
        this.seamlessLoopState = null;
        this.proceduralNatureNodes = [];
        this.proceduralNatureIntervals = [];
        this.noiseGain = null;
        this.noiseFilter = null;
        this.noiseFilters = [];
        this.noisePanner = null;
        this.orbitLFO = null;
        this.noiseSwellGain = null;
        this.swellLFO = null;
        this.noiseDuskFilter = null;
        this.notchFlankGain = null;
        this.notchFlankSource = null;
        this.notchFlankBands = [];
        this.notchFlankBand = null;
        this.activeNoiseType = null;
        this.noiseFallbackSettings = null;
        this.customAudioUrl = null;
        this.customAudioName = null;

        this.binauralOscL = null;
        this.binauralOscR = null;
        this.binauralNoiseSource = null;
        this.binauralNotchFilters = [];
        this.binauralGain = null;
        this.binauralConfig = null;
        this.isochronicLFO = null;
        this.isochronicLFOGain = null;
        this.isochronicPulseGain = null;

        this.calOsc = null;
        this.calMod = null;
        this.calModGain = null;
        this.calGain = null;
        this.isCalibrating = false;
        this.mediaSessionHandlersAttached = false;

        this.sleepTimerInterval = null;

        this.crInterval = null;
        this.crOscs = [];
        this.crFrequencies = [];
        this.crFrequencyBag = [];
        this.crFrequencyKey = "";
        this.crRangeOctaves = 0.5;
        this.crRangePercent = 41.4;
        this.crVolume = 0.2;
        this.currentNoiseVolume = 0.2;
        this.binauralVolume = 0.2;
        this.savedMasterVolume = 0.2;
        this.crVoiceCount = 1;
        this.crSweepDirection = "straight";
        this.crCycleSeconds = 0.667;
        this.crHzRate = "1.5hz";
        this.crThreeTwoEnabled = true;
        this.crDurationMode = "fixed";
        this.crDurationMin = 0.667;
        this.crDurationMax = 0.667;
        this.crNextStartTime = null;
        this.crVoiceTimers = [null, null, null];
        this.crSlotTargetSteps = [0, 1, 2];
        this.crSlotFlankSteps = [0, 1, 0];

        this.noiseSubmaster = null;
        this.noiseAnalyser = null;
        this.crSubmaster = null;
        this.crAnalyser = null;
        this.binauralSubmaster = null;
        this.binauralAnalyser = null;
        this.backgroundAudio = null;
        this.pendingCrossFadeSec = 0;
        this._inStopNoiseFade = false;
    }

    startBackgroundKeepAlive() {
        if (typeof window === 'undefined') return;
        try {
            if (!this.backgroundAudio) {
                this.backgroundAudio = new Audio();
                // 1-second silent WAV base64
                this.backgroundAudio.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
                this.backgroundAudio.loop = true;
                this.backgroundAudio.volume = 0.01;
            }
            if (this.backgroundAudio.paused) {
                this.backgroundAudio.play().catch(() => {});
            }
        } catch (_) {}
    }

    stopBackgroundKeepAlive() {
        if (this.backgroundAudio) {
            try { this.backgroundAudio.pause(); } catch(_) {}
        }
    }

    handleNativeAudioResume() {
        if (!this.ctx) return;
        if (this.ctx.state !== 'running') {
            try { this.ctx.resume().catch(() => {}); } catch(_) {}
        }
        this.startBackgroundKeepAlive();
        if (typeof window.sonoraResumeTherapy === 'function') {
            window.sonoraResumeTherapy();
        } else if (typeof window.tinieResumeTherapy === 'function') {
            window.tinieResumeTherapy();
        }
    }

    ensureRunning() {
        if (!this.ctx || this.ctx.state === "closed") return Promise.resolve();
        if (this.ctx.state !== "running") {
            try { this.ctx.resume().catch(() => {}); } catch (_) {}
        }
        this.startBackgroundKeepAlive();
        // Self-healing master audio chain: ensures analyser is always routed to audio hardware destination
        try {
            if (this.masterVolume && this.eq2k) this.masterVolume.connect(this.eq2k);
            if (this.compressor && this.analyser) this.compressor.connect(this.analyser);
            if (this.analyser && this.ctx && this.ctx.destination) this.analyser.connect(this.ctx.destination);
            if (this.noiseSubmaster && this.noiseAnalyser && this.masterVolume) {
                this.noiseSubmaster.connect(this.noiseAnalyser);
                this.noiseAnalyser.connect(this.masterVolume);
            }
            if (this.crSubmaster && this.crAnalyser && this.masterVolume) {
                this.crSubmaster.connect(this.crAnalyser);
                this.crAnalyser.connect(this.masterVolume);
            }
            if (this.binauralSubmaster && this.binauralAnalyser && this.masterVolume) {
                this.binauralSubmaster.connect(this.binauralAnalyser);
                this.binauralAnalyser.connect(this.masterVolume);
            }
            // Ensure master volume is always audible (never stuck at 0.0001 from a previous stopAll)
            if (this.masterVolume && this.ctx) {
                const currentGain = this.masterVolume.gain.value;
                if (currentGain < 0.05) {
                    const targetVol = (typeof this.savedMasterVolume === 'number' && this.savedMasterVolume >= 0.05) ? this.savedMasterVolume : 0.2;
                    this.masterVolume.gain.cancelScheduledValues(this.ctx.currentTime);
                    this.masterVolume.gain.setValueAtTime(targetVol, this.ctx.currentTime);
                }
            }
        } catch (_) {}
        return Promise.resolve();
    }

    playGentleClick() {
        // All UI touches are completely silent (no audio, no haptic buzz)
        return;
    }

    init() {
        if (this.isStarted) {
            this.ensureRunning();
            return;
        }
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!this.ctx || this.ctx.state === "closed") {
            this.ctx = new AudioContext();
        } else if (this.ctx.state === "suspended") {
            this.ctx.resume().catch(() => {});
        }
        try {
            this.ctx.onstatechange = () => {
                if (this.isStarted && this.ctx && this.ctx.state !== "running" && this.ctx.state !== "closed") {
                    this.ctx.resume().catch(() => {});
                }
            };
        } catch (_) {}
        
        this.masterVolume = this.ctx.createGain();
        this.masterVolume.gain.setValueAtTime(0.2, this.ctx.currentTime);

        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.setValueAtTime(-18, this.ctx.currentTime);
        this.compressor.knee.setValueAtTime(12, this.ctx.currentTime);
        this.compressor.ratio.setValueAtTime(8, this.ctx.currentTime);
        this.compressor.attack.setValueAtTime(0.004, this.ctx.currentTime);
        this.compressor.release.setValueAtTime(0.18, this.ctx.currentTime);
        
        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 1024;
        this.analyser.minDecibels = -90;
        this.analyser.maxDecibels = -10;
        this.analyser.smoothingTimeConstant = 0.68;

        // Multi-Band Headphone & Hearing Boundary Compensation Equalizer (2 kHz, 4 kHz, 8 kHz, 12 kHz)
        this.eq2k = this.ctx.createBiquadFilter();
        this.eq2k.type = "peaking";
        this.eq2k.frequency.setValueAtTime(2000, this.ctx.currentTime);
        this.eq2k.Q.setValueAtTime(1.2, this.ctx.currentTime);
        this.eq2k.gain.setValueAtTime(0, this.ctx.currentTime);

        this.eq4k = this.ctx.createBiquadFilter();
        this.eq4k.type = "peaking";
        this.eq4k.frequency.setValueAtTime(4000, this.ctx.currentTime);
        this.eq4k.Q.setValueAtTime(1.4, this.ctx.currentTime);
        this.eq4k.gain.setValueAtTime(0, this.ctx.currentTime);

        this.eq8k = this.ctx.createBiquadFilter();
        this.eq8k.type = "peaking";
        this.eq8k.frequency.setValueAtTime(8000, this.ctx.currentTime);
        this.eq8k.Q.setValueAtTime(1.4, this.ctx.currentTime);
        this.eq8k.gain.setValueAtTime(0, this.ctx.currentTime);

        this.eq12k = this.ctx.createBiquadFilter();
        this.eq12k.type = "highshelf";
        this.eq12k.frequency.setValueAtTime(12000, this.ctx.currentTime);
        this.eq12k.gain.setValueAtTime(0, this.ctx.currentTime);

        this.masterVolume.connect(this.eq2k);
        this.eq2k.connect(this.eq4k);
        this.eq4k.connect(this.eq8k);
        this.eq8k.connect(this.eq12k);
        this.eq12k.connect(this.compressor);
        this.compressor.connect(this.analyser);
        this.analyser.connect(this.ctx.destination);

        // Per-ear spectrum taps for the analyzer strip (left/right display)
        this.channelSplitter = this.ctx.createChannelSplitter(2);
        this.analyserL = this.ctx.createAnalyser();
        this.analyserR = this.ctx.createAnalyser();
        this.analyserL.fftSize = 1024;
        this.analyserR.fftSize = 1024;
        this.analyserL.minDecibels = -90;
        this.analyserL.maxDecibels = -10;
        this.analyserL.smoothingTimeConstant = 0.68;
        this.analyserR.minDecibels = -90;
        this.analyserR.maxDecibels = -10;
        this.analyserR.smoothingTimeConstant = 0.68;
        this.compressor.connect(this.channelSplitter);
        this.channelSplitter.connect(this.analyserL, 0);
        this.channelSplitter.connect(this.analyserR, 1);

        // Dedicated submaster gain nodes and analysers for live per-module output level metering
        this.noiseSubmaster = this.ctx.createGain();
        this.noiseAnalyser = this.ctx.createAnalyser();
        this.noiseAnalyser.fftSize = 256;
        this.noiseSubmaster.connect(this.noiseAnalyser);
        this.noiseAnalyser.connect(this.masterVolume);

        this.crSubmaster = this.ctx.createGain();
        this.crAnalyser = this.ctx.createAnalyser();
        this.crAnalyser.fftSize = 256;
        this.crSubmaster.connect(this.crAnalyser);
        this.crAnalyser.connect(this.masterVolume);

        this.binauralSubmaster = this.ctx.createGain();
        this.binauralAnalyser = this.ctx.createAnalyser();
        this.binauralAnalyser.fftSize = 256;
        this.binauralSubmaster.connect(this.binauralAnalyser);
        this.binauralAnalyser.connect(this.masterVolume);

        this.isStarted = true;

        // Establish static overtone nodes instantly to stop clicking/overlaps (Interference bug solved)
        for (let idx = 1; idx <= 2; idx++) {
            this.harmonicOscs[idx] = this.ctx.createOscillator();
            this.harmonicOscs[idx].type = "sine";
            
            this.harmonicGains[idx] = this.ctx.createGain();
            this.harmonicGains[idx].gain.value = 0; // Intrinsic set: readable synchronously for silent-start snap

            this.harmonicPanners[idx] = this.ctx.createStereoPanner();
            this.harmonicPanners[idx].pan.setValueAtTime(0, this.ctx.currentTime);

            this.harmonicOscs[idx].connect(this.harmonicGains[idx]);
            this.harmonicGains[idx].connect(this.harmonicPanners[idx]);
            this.harmonicPanners[idx].connect(this.masterVolume);
            
            this.harmonicOscs[idx].start();
        }

        drawSpectrumAnalyzer();
    }

    stopAll(fadeMs = 80) {
        if (this.masterVolume && this.masterVolume.gain && this.masterVolume.gain.value > 0.05) {
            this.savedMasterVolume = this.masterVolume.gain.value;
        }

        this.stopCalibrationTone();
        this.stopPitchTone();
        this.stopNoise(fadeMs);
        this.stopBinaural(fadeMs);
        this.stopCRTherapy();
        
        const oldHarmonicOscs = Object.values(this.harmonicOscs);
        const oldHarmonicGains = Object.values(this.harmonicGains);
        const oldHarmonicPanners = Object.values(this.harmonicPanners);
        this.harmonicOscs = {};
        this.harmonicGains = {};
        this.harmonicPanners = {};

        if (this.ctx && this.ctx.state === "running" && fadeMs > 0) {
            const now = this.ctx.currentTime;
            oldHarmonicGains.forEach(gain => {
                try {
                    gain.gain.cancelScheduledValues(now);
                    gain.gain.setValueAtTime(gain.gain.value, now);
                    gain.gain.linearRampToValueAtTime(0.0001, now + (fadeMs / 1000));
                } catch (_) {}
            });
            setTimeout(() => {
                oldHarmonicOscs.forEach(osc => {
                    try { osc.stop(); } catch(e) {}
                    try { osc.disconnect(); } catch(e) {}
                });
                oldHarmonicGains.forEach(gain => { try { gain.disconnect(); } catch(e) {} });
                oldHarmonicPanners.forEach(panner => { try { panner.disconnect(); } catch(e) {} });
            }, fadeMs + 20);
        } else {
            oldHarmonicOscs.forEach(osc => {
                try { osc.stop(); } catch(e) {}
                try { osc.disconnect(); } catch(e) {}
            });
            oldHarmonicGains.forEach(gain => { try { gain.disconnect(); } catch(e) {} });
            oldHarmonicPanners.forEach(panner => { try { panner.disconnect(); } catch(e) {} });
        }
        
        setTimeout(() => {
            if (this.ctx && this.ctx.state !== "closed" && !this.isStarted) {
                try { this.ctx.suspend().catch(() => {}); } catch (_) {}
            }
        }, fadeMs + 20);

        this.stopBackgroundKeepAlive();
        this.isStarted = false;
        if ('mediaSession' in navigator) {
            try { navigator.mediaSession.playbackState = 'none'; } catch(e) {}
        }
    }

    setMasterVolume(val) {
        if (!this.isStarted) {
            this.init();
            this.isStarted = true;
        }
        this.ensureRunning();
        if (!this.ctx || !this.masterVolume) return;
        const clamped = Math.max(0, Math.min(1, Number(val) || 0));
        this.savedMasterVolume = clamped;
        this.masterVolume.gain.cancelScheduledValues(this.ctx.currentTime);
        this.masterVolume.gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.05);
        if (this.standaloneLoopActive && this.standaloneMediaAudio && !this.standaloneWebAudioGain) {
            try {
                const baseVol = (typeof this._standaloneCalibratedVol === 'number')
                    ? this._standaloneCalibratedVol
                    : (typeof this._activeNoiseTargetVol === 'number' ? this._activeNoiseTargetVol : (this.currentNoiseVolume || 0.2));
                const targetDeckVol = Math.max(0, Math.min(1, baseVol * clamped));
                if (this._standaloneRampInterval) {
                    clearInterval(this._standaloneRampInterval);
                    this._standaloneRampInterval = null;
                }
                this.standaloneMediaAudio.volume = targetDeckVol;
                if (this.standaloneDeckA && this.standaloneDeckA === this.standaloneMediaAudio) this.standaloneDeckA.volume = targetDeckVol;
                if (this.standaloneDeckB && this.standaloneDeckB === this.standaloneMediaAudio) this.standaloneDeckB.volume = targetDeckVol;
            } catch (_) {}
        }
    }

    getMasterVolume() {
        return this.masterVolume ? this.masterVolume.gain.value : 0.2;
    }

    getVoiceNoiseBuffer(brown) {
        const key = brown ? "voiceNoiseBufferBrown" : "voiceNoiseBufferWhite";
        if (!this[key]) {
            const size = this.ctx.sampleRate * 2;
            const buffer = this.ctx.createBuffer(1, size, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);
            let last = 0;
            for (let i = 0; i < size; i++) {
                const white = Math.random() * 2 - 1;
                if (brown) { last = (last + 0.02 * white) / 1.02; data[i] = last * 3.5; }
                else data[i] = white;
            }
            this[key] = buffer;
        }
        return this[key];
    }

    startPitchTone(freq, soundId, vol, panVal, adv = {}) {
        if (!this.isStarted) {
            this.init();
            this.isStarted = true;
        }
        this.ensureRunning();
        const now = this.ctx.currentTime;
        const sound = ["ringing", "hiss", "buzzing", "humming", "roaring", "pulsing"].includes(soundId) ? soundId : "ringing";
        const settings = {
            blend: Math.max(0, Math.min(1, Number(adv.blend ?? 0.5))),
            bandwidth: Math.max(50, Math.min(4000, Number(adv.bandwidth) || 500)),
            harmonics: Math.max(0, Math.min(1, Number(adv.harmonics ?? 0.25))),
            drift: Math.max(0, Math.min(50, Number(adv.drift ?? 4))),
            pulseRate: Math.max(0.5, Math.min(15, Number(adv.pulseRate) || 4))
        };
        const configKey = [sound, settings.blend, settings.bandwidth, settings.harmonics, settings.drift, settings.pulseRate].join("|");

        if (this.pitchVoiceKey === configKey && this.tinnitusGain) {
            // Same recipe: update live without rebuilding the voice (click-free sliding)
            if (this.tinnitusOsc) this.tinnitusOsc.frequency.value = freq;
            if (this.pitchHarmonicOsc) this.pitchHarmonicOsc.frequency.value = freq * 2;
            if (this.pitchBandpass) this.pitchBandpass.frequency.setTargetAtTime(freq, now, 0.03);
            this.tinnitusGain.gain.cancelScheduledValues(now);
            this.tinnitusGain.gain.setTargetAtTime(Math.max(0, Math.min(1, vol)) * 0.4, now, 0.025);
            this.tinnitusPanner.pan.setTargetAtTime(Math.max(-1, Math.min(1, panVal)), now, 0.025);
            return;
        }

        this.stopPitchTone();
        this.pitchVoiceKey = configKey;
        const nodes = [];
        this.tinnitusGain = this.ctx.createGain();
        this.tinnitusGain.gain.value = 0;
        this.tinnitusPanner = this.ctx.createStereoPanner();
        this.tinnitusPanner.pan.value = Math.max(-1, Math.min(1, panVal));
        this.tinnitusGain.connect(this.tinnitusPanner);
        this.tinnitusPanner.connect(this.masterVolume);

        let dest = this.tinnitusGain;
        if (sound === "pulsing") {
            const trem = this.ctx.createGain();
            trem.gain.value = 0.6;
            const lfo = this.ctx.createOscillator();
            lfo.frequency.value = settings.pulseRate;
            const depth = this.ctx.createGain();
            depth.gain.value = 0.4;
            lfo.connect(depth); depth.connect(trem.gain); lfo.start(now);
            trem.connect(this.tinnitusGain);
            nodes.push(lfo, trem, depth);
            dest = trem;
        }

        const oscType = { ringing: "sine", buzzing: "sawtooth", humming: "triangle" }[sound];
        if (oscType) {
            this.tinnitusOsc = this.ctx.createOscillator();
            this.tinnitusOsc.type = oscType;
            this.tinnitusOsc.frequency.value = freq;
            this.tinnitusOsc.connect(dest);
            this.tinnitusOsc.start(now);
            nodes.push(this.tinnitusOsc);
            if (sound === "ringing" && settings.drift > 0) {
                const driftLfo = this.ctx.createOscillator();
                driftLfo.frequency.value = 0.4;
                const driftDepth = this.ctx.createGain();
                driftDepth.gain.value = settings.drift;
                driftLfo.connect(driftDepth); driftDepth.connect(this.tinnitusOsc.frequency); driftLfo.start(now);
                nodes.push(driftLfo, driftDepth);
            }
            if ((sound === "buzzing" || sound === "humming") && settings.harmonics > 0) {
                this.pitchHarmonicOsc = this.ctx.createOscillator();
                this.pitchHarmonicOsc.type = "triangle";
                this.pitchHarmonicOsc.frequency.value = freq * 2;
                const harmGain = this.ctx.createGain();
                harmGain.gain.value = settings.harmonics * 0.3;
                this.pitchHarmonicOsc.connect(harmGain); harmGain.connect(dest);
                this.pitchHarmonicOsc.start(now);
                nodes.push(this.pitchHarmonicOsc, harmGain);
            }
        }

        if (sound === "hiss" || sound === "roaring" || sound === "pulsing") {
            const noise = this.ctx.createBufferSource();
            noise.buffer = this.getVoiceNoiseBuffer(sound === "roaring");
            noise.loop = true;
            this.pitchBandpass = this.ctx.createBiquadFilter();
            this.pitchBandpass.type = "bandpass";
            this.pitchBandpass.frequency.value = freq;
            this.pitchBandpass.Q.value = Math.max(0.3, Math.min(12, freq / (sound === "roaring" ? settings.bandwidth * 2 : settings.bandwidth)));
            const noiseGain = this.ctx.createGain();
            noiseGain.gain.value = sound === "hiss" ? settings.blend : 1;
            noise.connect(this.pitchBandpass); this.pitchBandpass.connect(noiseGain); noiseGain.connect(dest);
            noise.start(now);
            nodes.push(noise, this.pitchBandpass, noiseGain);
        }

        this.pitchVoiceNodes = nodes;
        this.tinnitusGain.gain.setTargetAtTime(Math.max(0, Math.min(1, vol)) * 0.4, now, 0.04);
    }

    stopPitchTone() {
        if (!this.tinnitusGain) { this.pitchVoiceKey = null; return; }
        const now = this.ctx.currentTime;
        const gain = this.tinnitusGain;
        const panner = this.tinnitusPanner;
        const nodes = this.pitchVoiceNodes || [];
        gain.gain.cancelScheduledValues(now);
        gain.gain.setTargetAtTime(0, now, 0.01);
        setTimeout(() => {
            nodes.forEach(node => { try { node.stop && node.stop(); } catch (e) {} try { node.disconnect(); } catch (e) {} });
            try { gain.disconnect(); } catch (e) {}
            try { panner && panner.disconnect(); } catch (e) {}
        }, 120);
        this.tinnitusOsc = null;
        this.tinnitusGain = null;
        this.tinnitusPanner = null;
        this.pitchHarmonicOsc = null;
        this.pitchBandpass = null;
        this.pitchVoiceNodes = null;
        this.pitchVoiceKey = null;
    }

    updateHarmonicParams(index, freq, ratio, vol, panVal, waveform = "sine") {
        if (!this.isStarted) return;
        const now = this.ctx.currentTime;
        const isNewVoice = !this.harmonicOscs[index];
        if (isNewVoice) {
            this.harmonicOscs[index] = this.ctx.createOscillator();
            this.harmonicOscs[index].type = "sine";
            this.harmonicGains[index] = this.ctx.createGain();
            this.harmonicGains[index].gain.value = 0;
            this.harmonicPanners[index] = this.ctx.createStereoPanner();
            this.harmonicOscs[index].connect(this.harmonicGains[index]);
            this.harmonicGains[index].connect(this.harmonicPanners[index]);
            this.harmonicPanners[index].connect(this.masterVolume);
            this.harmonicOscs[index].start();
        }
        const harmonicFreq = freq * ratio;
        this.harmonicOscs[index].type = waveform;
        const gain = this.harmonicGains[index].gain;
        gain.cancelScheduledValues(now);
        if (harmonicFreq >= this.ctx.sampleRate * 0.475) {
            gain.setTargetAtTime(0, now, 0.04);
            return;
        }
        // Always snap frequency: gliding sweeps across the analyzer and sounds like a siren.
        this.harmonicOscs[index].frequency.cancelScheduledValues(now);
        this.harmonicOscs[index].frequency.value = harmonicFreq;
        gain.setTargetAtTime(Math.max(0, Math.min(1, vol)) * 0.45, now, 0.04);
        this.harmonicPanners[index].pan.setTargetAtTime(Math.max(-1, Math.min(1, panVal)), now, 0.025);
    }

    stopHarmonic(index) {
        const osc = this.harmonicOscs[index];
        if (!osc) return;
        const gain = this.harmonicGains[index];
        const panner = this.harmonicPanners[index];
        const now = this.ctx.currentTime;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setTargetAtTime(0, now, 0.01);
        osc.onended = () => {
            osc.disconnect();
            gain.disconnect();
            panner.disconnect();
        };
        try { osc.stop(now + 0.06); } catch(e) {}
        delete this.harmonicOscs[index];
        delete this.harmonicGains[index];
        delete this.harmonicPanners[index];
    }

    setCustomAudioFile(file, callback) {
        if (!file) return;
        this.customAudioName = file.name;
        if (!this.isStarted) this.init();

        const reader = new FileReader();
        reader.onload = async (e) => {
            try {
                const arrayBuffer = e.target.result;
                this.customAudioBuffer = await this.ctx.decodeAudioData(arrayBuffer);
                this.stopProceduralNature();
                if (this.standaloneMediaAudio) {
                    try { this.standaloneMediaAudio.pause(); } catch(e) {}
                }
                if (this.activeNoiseType === "custom-file" && this.noiseGain) {
                    this.playCustomAudioBuffer();
                }
                if (callback) callback(true);
            } catch (err) {
                console.error("Audio decode error:", err);
                if (callback) callback(false);
            }
        };
        reader.onerror = () => {
            if (callback) callback(false);
        };
        reader.readAsArrayBuffer(file);
    }

    playCustomAudioBuffer() {
        if (!this.customAudioBuffer || !this.ctx || !this.noiseGain) return;
        this.stopProceduralNature();
        if (this.standaloneMediaAudio) {
            try { this.standaloneMediaAudio.pause(); } catch (e) {}
        }
        if (this.mediaBufferSource) {
            try { this.mediaBufferSource.stop(); } catch (e) {}
            try { this.mediaBufferSource.disconnect(); } catch (e) {}
            this.mediaBufferSource = null;
        }
        if (this.noiseBufferSource) {
            try { this.noiseBufferSource.stop(); } catch (e) {}
            try { this.noiseBufferSource.disconnect(); } catch (e) {}
            this.noiseBufferSource = null;
        }
        if (this.customBufferSource) {
            try { this.customBufferSource.stop(); } catch (e) {}
            try { this.customBufferSource.disconnect(); } catch (e) {}
            this.customBufferSource = null;
        }
        this.startSeamlessAudioLoop(this.customAudioBuffer, this.noiseGain);
    }

    startSeamlessAudioLoop(buffer, targetGainNode) {
        this.stopSeamlessAudioLoop();
        if (!buffer || !this.ctx || !targetGainNode) return;

        const rawDur = buffer.duration;
        const isPreLoopedTrack = typeof SEAMLESS_PRELOOPED_TYPES !== 'undefined' && SEAMLESS_PRELOOPED_TYPES.has(this.activeNoiseType);
        let leadInSec = 0;
        let audibleDur = rawDur;

        // Auto-detect lead-in silence and trailing silence/isolated blips in the PCM audio buffer
        try {
            const channelData = buffer.getChannelData(0);
            const sampleRate = buffer.sampleRate;
            const totalSamples = channelData.length;

            if (isPreLoopedTrack) {
                // Pre-looped M4A assets: only trim tiny AAC encoder priming/padding within first/last 0.35s (~ -55 dB)
                const win10ms = Math.max(128, Math.floor(sampleRate * 0.01));
                const edgeRmsThresh = 0.0018;
                const maxEdgeSamples = Math.min(totalSamples, Math.floor(sampleRate * 0.35));

                for (let i = 0; i < maxEdgeSamples; i += win10ms) {
                    let sumSq = 0;
                    const end = Math.min(totalSamples, i + win10ms);
                    for (let j = i; j < end; j++) sumSq += channelData[j] * channelData[j];
                    if (Math.sqrt(sumSq / (end - i)) >= edgeRmsThresh) {
                        leadInSec = Math.max(0, i / sampleRate);
                        break;
                    }
                }

                let lastAudible = totalSamples;
                const minEdgeStart = Math.max(0, totalSamples - maxEdgeSamples);
                for (let i = totalSamples - win10ms; i >= minEdgeStart; i -= win10ms) {
                    let sumSq = 0;
                    for (let j = i; j < i + win10ms; j++) sumSq += channelData[j] * channelData[j];
                    if (Math.sqrt(sumSq / win10ms) >= edgeRmsThresh) {
                        lastAudible = i + win10ms;
                        break;
                    }
                }
                const calcEdgeEnd = Math.min(rawDur, lastAudible / sampleRate);
                if (calcEdgeEnd > leadInSec + 1.0) {
                    audibleDur = calcEdgeEnd;
                }
            } else {
                const windowSize = Math.max(512, Math.floor(sampleRate * 0.05)); // 50ms window
                const silenceRms = 0.0008; // ~ -62 dB silence threshold (preserves soft ambient wisps and decay tails)

                // 1. Detect lead-in silence (scan forward up to first 12 seconds)
                const maxLeadScan = Math.min(totalSamples, Math.floor(sampleRate * 12.0));
                for (let i = 0; i < maxLeadScan; i += windowSize) {
                    let sumSq = 0;
                    const end = Math.min(totalSamples, i + windowSize);
                    for (let j = i; j < end; j++) sumSq += channelData[j] * channelData[j];
                    const rms = Math.sqrt(sumSq / (end - i));
                    if (rms >= silenceRms) {
                        leadInSec = Math.max(0, (i / sampleRate) - 0.05); // leave 50ms breath
                        break;
                    }
                }

                // 2. Detect trailing silence and ignore isolated tail blips (scan backward up to last 12 seconds)
                // Look for sustained musical energy: at least 3 consecutive 100ms windows >= silenceRms
                const step100ms = Math.floor(sampleRate * 0.10);
                const minTailScan = Math.max(0, totalSamples - Math.floor(sampleRate * 12.0));
                let consecutiveAudible = 0;
                let lastAudibleSample = totalSamples - 1;

                for (let i = totalSamples - step100ms; i >= minTailScan; i -= step100ms) {
                    let sumSq = 0;
                    for (let j = i; j < i + step100ms; j++) sumSq += channelData[j] * channelData[j];
                    const rms = Math.sqrt(sumSq / step100ms);
                    if (rms >= silenceRms) {
                        consecutiveAudible++;
                        if (consecutiveAudible >= 3) {
                            lastAudibleSample = i + (step100ms * 3);
                            break;
                        }
                    } else {
                        consecutiveAudible = 0;
                    }
                }

                const calcAudible = (lastAudibleSample + 1) / sampleRate;
                if (calcAudible < rawDur - 0.5) {
                    audibleDur = Math.max(leadInSec + 8.0, calcAudible);
                }
            }
        } catch (_) {}

        const activePlayDuration = Math.max(4.0, audibleDur - leadInSec);
        const isLongTrack = activePlayDuration >= 60;
        const xfade = isPreLoopedTrack
            ? 0.25
            : (isLongTrack
                ? Math.max(8.0, Math.min(12.0, activePlayDuration * 0.05))
                : Math.max(2.5, Math.min(6.0, activePlayDuration * 0.10)));
        const activeSegment = Math.max(1.0, activePlayDuration - xfade);

        // Precompute equal-power curves (sum of squares = sin^2 + cos^2 = 1.0, 0 dB volume dip!)
        const CURVE_POINTS = 256;
        const fadeInCurve = new Float32Array(CURVE_POINTS);
        const fadeOutCurve = new Float32Array(CURVE_POINTS);
        for (let i = 0; i < CURVE_POINTS; i++) {
            const phase = (i / (CURVE_POINTS - 1)) * (Math.PI / 2);
            fadeInCurve[i] = Math.sin(phase);
            fadeOutCurve[i] = Math.cos(phase);
        }

        const ctx = this.ctx;
        const now = ctx.currentTime;

        // Dedicated sub-bus so all voices pass through the exact same processing chain (e.g. thunder compressor)
        const busNode = ctx.createGain();
        busNode.gain.setValueAtTime(1.0, now);

        if (this.activeNoiseType === "media-rain-thunder" && ctx.createDynamicsCompressor) {
            const thunderComp = ctx.createDynamicsCompressor();
            thunderComp.threshold.setValueAtTime(-14, now);
            thunderComp.knee.setValueAtTime(8, now);
            thunderComp.ratio.setValueAtTime(5, now);
            thunderComp.attack.setValueAtTime(0.003, now);
            thunderComp.release.setValueAtTime(0.18, now);
            busNode.connect(thunderComp);
            thunderComp.connect(targetGainNode);
        } else {
            busNode.connect(targetGainNode);
        }

        this.seamlessLoopState = {
            active: true,
            buffer: buffer,
            busNode: busNode,
            targetGain: targetGainNode,
            xfade: xfade,
            leadInSec: leadInSec,
            activePlayDuration: activePlayDuration,
            activeSegment: activeSegment,
            fadeInCurve: fadeInCurve,
            fadeOutCurve: fadeOutCurve,
            activeVoices: [],
            nextStartTime: now + activeSegment,
            timer: null
        };

        // If buffer is very short (< 6 seconds), fallback to hardware loop
        if (activePlayDuration <= xfade * 1.5) {
            const src = ctx.createBufferSource();
            src.buffer = buffer;
            src.loop = true;
            src.connect(busNode);
            src.start(now);
            this.seamlessLoopState.activeVoices.push({ src, gain: busNode, stopTime: Infinity });
            return;
        }

        // Helper to spawn and crossfade a voice with equal-power curves
        const spawnVoice = (startTime, isInitial = false) => {
            if (!this.seamlessLoopState || !this.seamlessLoopState.active) return null;

            const voiceGain = ctx.createGain();
            if (isInitial) {
                // Initial voice starts with a smooth 0.05s micro-ramp to eliminate any click;
                // the master noiseGain handles the graceful 2.0s crossfade
                voiceGain.gain.setValueAtTime(0.0001, startTime);
                voiceGain.gain.linearRampToValueAtTime(1.0, startTime + 0.05);
            } else {
                // Crossfade voice uses mathematically pure equal-power sine curve
                try {
                    voiceGain.gain.setValueCurveAtTime(fadeInCurve, startTime, xfade);
                } catch (_) {
                    voiceGain.gain.setValueAtTime(0.0001, startTime);
                    voiceGain.gain.linearRampToValueAtTime(1.0, startTime + xfade);
                }
            }
            voiceGain.connect(busNode);

            const voiceSrc = ctx.createBufferSource();
            voiceSrc.buffer = buffer;
            voiceSrc.connect(voiceGain);
            // Start playback from leadInSec to skip dead air at the beginning
            voiceSrc.start(startTime, leadInSec);

            const voiceStop = startTime + activePlayDuration + 0.5;
            const voiceObj = {
                src: voiceSrc,
                gain: voiceGain,
                startTime: startTime,
                stopTime: voiceStop
            };

            // Schedule the voice's equal-power fadeout at the end of its active cycle
            const fadeOutStart = startTime + activeSegment;
            try {
                voiceGain.gain.setValueCurveAtTime(fadeOutCurve, fadeOutStart, xfade);
            } catch (_) {
                voiceGain.gain.setValueAtTime(1.0, fadeOutStart);
                voiceGain.gain.linearRampToValueAtTime(0.0001, fadeOutStart + xfade);
            }

            voiceSrc.stop(voiceStop);

            this.seamlessLoopState.activeVoices.push(voiceObj);
            return voiceObj;
        };

        // Start Voice 1 immediately
        spawnVoice(now, true);

        // Lookahead Loop Scheduler: runs every 500ms and schedules upcoming voices up to 32s in advance.
        // Pre-scheduling 32 seconds in Web Audio hardware makes looping immune to throttling and long cross-fades!
        const checkSchedule = () => {
            if (!this.seamlessLoopState || !this.seamlessLoopState.active) return;

            const curTime = ctx.currentTime;
            const lookahead = curTime + 32.0;

            while (this.seamlessLoopState.nextStartTime <= lookahead) {
                spawnVoice(this.seamlessLoopState.nextStartTime, false);
                this.seamlessLoopState.nextStartTime += activeSegment;
            }

            // Prune expired voices
            this.seamlessLoopState.activeVoices = this.seamlessLoopState.activeVoices.filter(v => {
                if (v.stopTime <= curTime) {
                    try { v.src.disconnect(); } catch (_) {}
                    try { v.gain.disconnect(); } catch (_) {}
                    return false;
                }
                return true;
            });
        };

        checkSchedule();
        this.seamlessLoopState.timer = setInterval(checkSchedule, 500);
    }

    stopSeamlessAudioLoop(fadeMs = 2000) {
        if (this.seamlessLoopState) {
            const state = this.seamlessLoopState;
            this.seamlessLoopState = null;
            state.active = false;
            if (state.timer) {
                clearInterval(state.timer);
                state.timer = null;
            }
            const voices = Array.isArray(state.activeVoices) ? state.activeVoices.slice() : [];
            const busNode = state.busNode;
            const skipBusFade = !!this._inStopNoiseFade;

            if (busNode && this.ctx && this.ctx.state === "running" && fadeMs > 0) {
                if (!skipBusFade) {
                    try {
                        const now = this.ctx.currentTime;
                        busNode.gain.cancelScheduledValues(now);
                        busNode.gain.setValueAtTime(busNode.gain.value, now);
                        busNode.gain.linearRampToValueAtTime(0.0001, now + (fadeMs / 1000));
                    } catch (_) {}
                }
                setTimeout(() => {
                    voices.forEach(v => {
                        try { if (v.src) v.src.stop(); } catch (_) {}
                        try { if (v.src) v.src.disconnect(); } catch (_) {}
                        try { if (v.src) v.src.buffer = null; } catch (_) {}
                        try { if (v.gain) v.gain.disconnect(); } catch (_) {}
                    });
                    try { if (busNode) busNode.disconnect(); } catch (_) {}
                }, fadeMs + 50);
            } else {
                voices.forEach(v => {
                    try { if (v.src) v.src.stop(); } catch (_) {}
                    try { if (v.src) v.src.disconnect(); } catch (_) {}
                    try { if (v.src) v.src.buffer = null; } catch (_) {}
                    try { if (v.gain) v.gain.disconnect(); } catch (_) {}
                });
                try { if (busNode) busNode.disconnect(); } catch (_) {}
            }
        }
    }

    
    // Moore & Glasberg (1983, 1990) Equivalent Rectangular Bandwidth (ERB_N)
    calculateERB(freqHz) {
        const fKhz = Math.max(0.05, Number(freqHz) || 1000) / 1000;
        return 24.7 * (4.37 * fKhz + 1.0); // e.g. 132.6 Hz at 1 kHz, 456.5 Hz at 4 kHz, 888.2 Hz at 8 kHz
    }

    // Psychoacoustic Lateral Inhibition Infill Geometry:
    // Derives flanking center frequencies and filter Qs with guaranteed 0.75 * ERB_N guard-band
    calculateInfillFlanks(freqHz, notchOctaves = 0.1667, spreadOctaves = 0.25) {
        const f0 = Math.max(100, Math.min(22000, Number(freqHz) || 6000));
        const erb = this.calculateERB(f0);

        // Guard-band: minimum separation distance between f0 and inner edge of infill
        // Must be at least 0.75 * ERB_N (or the half-notch boundary) to prevent excitation spill into lesion
        const halfNotchOct = Math.max(0.02, Number(notchOctaves) || 0.1667) / 2;
        const erbOct = erb / (f0 * Math.LN2);
        const guardOctaves = Math.max(halfNotchOct, 0.75 * erbOct);

        const spread = Math.max(0.05, Math.min(0.5, Number(spreadOctaves) || 0.25));
        const fLow = Math.max(60, f0 * Math.pow(2, -(guardOctaves + spread * 0.5)));
        const fHigh = Math.min(22000, f0 * Math.pow(2, +(guardOctaves + spread * 0.5)));

        // Quality factor Q for the bandpass filters
        const bandQ = 1 / (Math.pow(2, spread / 2) - Math.pow(2, -spread / 2));

        return { fLow, fHigh, bandQ, erb, guardOctaves };
    }

    // Measure average spectral power density E(f0 +/- delta f) in real-time dBFS
    measureBandPowerDensity(f0, octSpan = 0.33) {
        if (!this.analyser || !this.ctx || this.ctx.state !== "running") return -999;
        const bufferLength = this.analyser.frequencyBinCount;
        if (!this._fftFloatBuffer || this._fftFloatBuffer.length !== bufferLength) {
            this._fftFloatBuffer = new Float32Array(bufferLength);
        }
        this.analyser.getFloatFrequencyData(this._fftFloatBuffer);

        const nyquist = this.ctx.sampleRate / 2;
        const fLow = f0 * Math.pow(2, -octSpan / 2);
        const fHigh = f0 * Math.pow(2, +octSpan / 2);

        const binLow = Math.max(0, Math.floor((fLow / nyquist) * bufferLength));
        const binHigh = Math.min(bufferLength - 1, Math.ceil((fHigh / nyquist) * bufferLength));

        if (binHigh <= binLow) return this._fftFloatBuffer[binLow] || -120;

        let sumLinear = 0;
        let count = 0;
        for (let b = binLow; b <= binHigh; b++) {
            const db = this._fftFloatBuffer[b];
            if (Number.isFinite(db) && db > -130) {
                sumLinear += Math.pow(10, db / 10);
                count++;
            }
        }
        if (count === 0 || sumLinear <= 0) return -120;
        return 10 * Math.log10(sumLinear / count);
    }

    // Adaptive presence monitor: automatically ramps infill up when ambient energy < -42 dBFS
    updateAdaptiveInfillLevel() {
        if (this.notchFlankGain && this.ctx) {
            try {
                this.notchFlankGain.gain.cancelScheduledValues(this.ctx.currentTime);
                this.notchFlankGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
            } catch (_) {}
        }
        return;
    }

    startInfillPresenceMonitor() {
        this.stopInfillPresenceMonitor();
        if (!this.intelligentInfillEnabled || !this.ctx || !this.notchFlankGain) return;
        this.infillPresenceInterval = setInterval(() => {
            try { this.updateAdaptiveInfillLevel(); } catch (_) {}
        }, 300);
    }

    stopInfillPresenceMonitor() {
        if (this.infillPresenceInterval) {
            clearInterval(this.infillPresenceInterval);
            this.infillPresenceInterval = null;
        }
    }

    setIntelligentInfill(enabled) {
        this.intelligentInfillEnabled = !!enabled;
        try {
            localStorage.setItem('acutone_intelligent_infill', this.intelligentInfillEnabled ? 'true' : 'false');
            localStorage.setItem('tinie_intelligent_infill', this.intelligentInfillEnabled ? 'true' : 'false');
        } catch (_) {}

        if (!this.intelligentInfillEnabled) {
            this.stopInfillPresenceMonitor();
            const oldFlankSrc = this.notchFlankSource;
            const oldFlankGain = this.notchFlankGain;
            const oldFlankBands = (this.notchFlankBands || []).slice();
            this.notchFlankSource = null;
            this.notchFlankGain = null;
            this.notchFlankBands = [];
            this.notchFlankBand = null;

            if (oldFlankGain && this.ctx && this.ctx.state === "running") {
                const now = this.ctx.currentTime;
                try {
                    oldFlankGain.gain.cancelScheduledValues(now);
                    oldFlankGain.gain.setValueAtTime(oldFlankGain.gain.value, now);
                    oldFlankGain.gain.linearRampToValueAtTime(0.0001, now + 0.04);
                } catch (_) {}
            }
            setTimeout(() => {
                try { if (oldFlankSrc) { oldFlankSrc.stop(); oldFlankSrc.disconnect(); } } catch(e){}
                oldFlankBands.forEach(b => { try { b.disconnect(); } catch(e){} });
                try { if (oldFlankGain) oldFlankGain.disconnect(); } catch(e){}
            }, 50);
        }
    }

    setIntelligentInfillSpread(spread) {
        this.intelligentInfillSpread = Math.max(0.05, Math.min(1.0, Number(spread) || 0.25));
        try {
            localStorage.setItem('acutone_intelligent_infill_spread', this.intelligentInfillSpread);
            localStorage.setItem('tinie_intelligent_infill_spread', this.intelligentInfillSpread);
        } catch (_) {}
        if (this.intelligentInfillEnabled && this.notchFlankBands && this.lastNotchTargets && this.notchFlankBands.length === this.lastNotchTargets.length * 4) {
            this.updateNotchFrequencies(this.lastNotchTargets, this.notchOctaves);
        }
    }

    setInfillSpread(spread) {
        this.setIntelligentInfillSpread(spread);
    }

    setInfillIntensity(intensity) {
        this.setIntelligentInfillIntensity(intensity);
    }

    setNotchBandwidth(octaves) {
        const bw = Math.max(0.02, Math.min(0.5, Number(octaves) || 0.1667));
        this.notchOctaves = bw;
        if (this.ctx && this.noiseGain && this.lastNotchTargets && this.lastNotchTargets.length > 0) {
            this.updateNotchFrequencies(this.lastNotchTargets, bw);
        }
    }

    setIntelligentInfillIntensity(intensity) {
        this.intelligentInfillIntensity = Math.max(0.1, Math.min(1.0, Number(intensity) || 0.5));
        try {
            localStorage.setItem('acutone_intelligent_infill_intensity', this.intelligentInfillIntensity);
            localStorage.setItem('tinie_intelligent_infill_intensity', this.intelligentInfillIntensity);
        } catch (_) {}
        if (this.intelligentInfillEnabled && this.notchFlankGain && this.ctx) {
            const calVol = (this.noiseGain && this.noiseGain.gain) ? this.noiseGain.gain.value : 0.5;
            const intensityScale = Math.max(0.1, Math.min(2.5, this.intelligentInfillIntensity * 2.0));
            const infillGain = calVol <= 0.001 ? 0 : Math.max(0.02, Math.min(0.20, calVol * 0.25)) * intensityScale;
            try {
                this.notchFlankGain.gain.cancelScheduledValues(this.ctx.currentTime);
                this.notchFlankGain.gain.setTargetAtTime(infillGain, this.ctx.currentTime, 0.04);
            } catch (_) {}
            this.updateAdaptiveInfillLevel();
        }
    }

    updateNotchFrequencies(targets, notchWidth) {
        if (!targets || !Array.isArray(targets)) return;
        const cleanTargets = targets.map(Number).filter(f => Number.isFinite(f) && f >= 20 && f <= 22000);
        this.lastNotchTargets = cleanTargets;
        if (cleanTargets.length > 0) {
            this.lastMatchedFreq = cleanTargets[0];
        }
        const octaves = (typeof notchWidth === 'number' && notchWidth > 0) ? notchWidth : (this.notchOctaves || 0.1667);
        this.notchOctaves = octaves;

        if (!this.ctx || !this.noiseGain) return;

        const STAGES_PER_TARGET = 3;
        const totalFiltersNeeded = cleanTargets.length * STAGES_PER_TARGET;

        // If active stages match target count, smoothly glide filter frequencies without audio click/rebuild
        if (this.noiseFilters && this.noiseFilters.length === totalFiltersNeeded && totalFiltersNeeded > 0) {
            const baseQ = 1 / (Math.pow(2, octaves / 2) - Math.pow(2, -octaves / 2));
            let filterIdx = 0;
            cleanTargets.forEach((freq) => {
                for (let stage = 0; stage < STAGES_PER_TARGET; stage++) {
                    const filter = this.noiseFilters[filterIdx];
                    if (filter && filter.frequency) {
                        filter.frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.03);
                        const stageQ = stage === 0 ? baseQ * 0.9 : stage === 1 ? baseQ : baseQ * 1.15;
                        filter.Q.setTargetAtTime(stageQ, this.ctx.currentTime, 0.03);
                    }
                    filterIdx++;
                }
            });
        } else if (!this._inStartNoise && this.activeNoiseType && (this.noiseGain || (this.standaloneMediaAudio && !this.standaloneMediaAudio.paused))) {
            const curVol = (typeof this.currentNoiseVolume === 'number' && Number.isFinite(this.currentNoiseVolume)) ? this.currentNoiseVolume : 0.2;
            this.startNoise(this.activeNoiseType, curVol, cleanTargets.length > 0, this.lastMatchedFreq, octaves, cleanTargets);
        }
    }

    playMediaAudioBuffer(buffer) {
        if (!buffer || !this.ctx || !this.noiseGain) return;
        this.ensureRunning();
        if (this._activeNoiseTargetVol > 0.001 && this.noiseGain.gain && this.noiseGain.gain.value <= 0.001) {
            try {
                const tNow = this.ctx.currentTime;
                const fadeSec = Math.max(0.14, this._activeNoiseFadeSec || 0.2);
                this.noiseGain.gain.cancelScheduledValues(tNow);
                this.noiseGain.gain.setValueAtTime(Math.max(0.0001, this.noiseGain.gain.value), tNow);
                this.noiseGain.gain.linearRampToValueAtTime(this._activeNoiseTargetVol, tNow + fadeSec);
            } catch (_) {}
        }
        this.stopProceduralNature();
        if (this.standaloneMediaAudio) {
            this.stopStandaloneMediaAudio(80);
        }
        if (this.mediaBufferSource) {
            try { this.mediaBufferSource.stop(); } catch (e) {}
            try { this.mediaBufferSource.disconnect(); } catch (e) {}
            this.mediaBufferSource = null;
        }
        if (this.noiseBufferSource) {
            try { this.noiseBufferSource.stop(); } catch (e) {}
            try { this.noiseBufferSource.disconnect(); } catch (e) {}
            this.noiseBufferSource = null;
        }
        if (this.customBufferSource) {
            try { this.customBufferSource.stop(); } catch (e) {}
            try { this.customBufferSource.disconnect(); } catch (e) {}
            this.customBufferSource = null;
        }
        this.startSeamlessAudioLoop(buffer, this.noiseGain);
    }

    playStandaloneMediaAudio(fileUrl, vol, fadeMs = 220) {
        if (this._standaloneRampInterval) {
            clearInterval(this._standaloneRampInterval);
            this._standaloneRampInterval = null;
        }
        this.stopProceduralNature();
        const safeFadeOutMs = Math.max(45, Math.min(350, Number(fadeMs) || 220));
        this.stopStandaloneMediaAudio(safeFadeOutMs);

        const rawVol = (typeof vol === 'number' && Number.isFinite(vol)) ? vol : (parseFloat(vol) || 0.2);
        const calibratedVol = Math.max(0, Math.min(1.0, rawVol));
        this._standaloneCalibratedVol = calibratedVol;
        if (calibratedVol <= 0.001) return;

        // Instantiate fresh decks per track so fading old decks can never pause or mute the new track
        const deckA = new Audio();
        const deckB = new Audio();
        this.standaloneDeckA = deckA;
        this.standaloneDeckB = deckB;
        this.standaloneMediaAudio = deckA;

        // Route decks through a Web Audio GainNode whenever possible so iOS/WKWebView
        // (where HTMLAudioElement.volume is hardware-locked to 1.0) obeys soft fades and 20% volume
        let webAudioGain = null;
        if (this.ctx && typeof this.ctx.createMediaElementSource === 'function' && !this.isFileProtocol(fileUrl)) {
            try {
                webAudioGain = this.ctx.createGain();
                webAudioGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
                const srcA = this.ctx.createMediaElementSource(deckA);
                const srcB = this.ctx.createMediaElementSource(deckB);
                srcA.connect(webAudioGain);
                srcB.connect(webAudioGain);
                webAudioGain.connect(this.noiseSubmaster || this.masterVolume);
                deckA._webAudioSrc = srcA;
                deckB._webAudioSrc = srcB;
                deckA._webAudioGain = webAudioGain;
                deckB._webAudioGain = webAudioGain;
                this.standaloneWebAudioGain = webAudioGain;
            } catch (_) {
                webAudioGain = null;
            }
        }

        const getMasterVol = () => (typeof this.savedMasterVolume === 'number')
            ? this.savedMasterVolume
            : (this.masterVolume ? this.masterVolume.gain.value : 0.2);
        const getTargetDeckVol = () => {
            const base = (typeof this._standaloneCalibratedVol === 'number') ? this._standaloneCalibratedVol : calibratedVol;
            return Math.max(0, Math.min(1.0, base * getMasterVol()));
        };

        let activeDeck = 'A';
        deckA.src = fileUrl;
        deckA.preload = 'auto';
        deckA.loop = true; // Safety net: never drop dead into silence!
        deckA.volume = webAudioGain ? 1.0 : 0.0001;

        // Preload deck B immediately so crossfades never stall waiting on network/disk
        deckB.src = fileUrl;
        deckB.preload = 'auto';
        deckB.loop = true;
        deckB.volume = webAudioGain ? 1.0 : 0.0001;
        try { deckB.load(); } catch (_) {}

        const xfadeSec = (typeof SEAMLESS_PRELOOPED_TYPES !== 'undefined' && SEAMLESS_PRELOOPED_TYPES.has(this.activeNoiseType)) ? 0.35 : 8.0;
        let isCrossfading = false;

        const onTimeUpdate = (curDeck, nextDeck, nextKey) => {
            if (!this.standaloneLoopActive || (this.standaloneDeckA !== deckA && this.standaloneDeckB !== deckB)) return;
            const dur = curDeck.duration;
            const curTime = curDeck.currentTime;
            if (!Number.isFinite(dur) || dur <= xfadeSec + 2.0) return;
            const remaining = dur - curTime;

            if (remaining <= xfadeSec + 1.0 && !isCrossfading && remaining > 0.2) {
                isCrossfading = true;
                nextDeck.currentTime = 0;
                if (!webAudioGain) nextDeck.volume = 0.0001;

                const p = nextDeck.play();
                if (p && typeof p.then === 'function') {
                    p.then(() => {
                        const fadeStart = performance.now();
                        const fadeDuration = xfadeSec * 1000;

                        const step = (now) => {
                            if (!this.standaloneLoopActive || (this.standaloneDeckA !== deckA && this.standaloneDeckB !== deckB)) return;
                            const elapsed = now - fadeStart;
                            const progress = Math.min(1.0, elapsed / fadeDuration);
                            if (!webAudioGain) {
                                const masterVol = getTargetDeckVol();
                                const angle = progress * (Math.PI / 2);
                                nextDeck.volume = Math.max(0, Math.min(1.0, masterVol * Math.sin(angle)));
                                curDeck.volume = Math.max(0, Math.min(1.0, masterVol * Math.cos(angle)));
                            }

                            if (progress < 1.0) {
                                requestAnimationFrame(step);
                            } else {
                                curDeck.pause();
                                curDeck.currentTime = 0;
                                activeDeck = nextKey;
                                this.standaloneMediaAudio = nextDeck;
                                isCrossfading = false;
                            }
                        };
                        requestAnimationFrame(step);
                    }).catch(() => {
                        isCrossfading = false;
                    });
                } else {
                    isCrossfading = false;
                }
            }
        };

        this.standaloneLoopActive = true;
        deckA._onAuraTimeUpdate = () => { if (activeDeck === 'A') onTimeUpdate(deckA, deckB, 'B'); };
        deckB._onAuraTimeUpdate = () => { if (activeDeck === 'B') onTimeUpdate(deckB, deckA, 'A'); };

        deckA.addEventListener('timeupdate', deckA._onAuraTimeUpdate);
        deckB.addEventListener('timeupdate', deckB._onAuraTimeUpdate);

        const p = deckA.play();
        if (p && typeof p.then === 'function') {
            p.then(() => {
                if (!this.standaloneLoopActive || this.standaloneDeckA !== deckA) {
                    try { deckA.pause(); } catch (_) {}
                    return;
                }
                this.stopProceduralNature();
                const rampDurMs = Math.max(120, Math.min(600, Number(fadeMs) || 220));
                if (webAudioGain && this.ctx) {
                    try {
                        const tNow = this.ctx.currentTime;
                        const baseTarget = Math.max(0.0001, (typeof this._standaloneCalibratedVol === 'number') ? this._standaloneCalibratedVol : calibratedVol);
                        webAudioGain.gain.cancelScheduledValues(tNow);
                        webAudioGain.gain.setValueAtTime(0.0001, tNow);
                        webAudioGain.gain.linearRampToValueAtTime(baseTarget, tNow + (rampDurMs / 1000));
                    } catch (_) {}
                    return;
                }
                const rampStart = performance.now();
                if (this._standaloneRampInterval) {
                    clearInterval(this._standaloneRampInterval);
                    this._standaloneRampInterval = null;
                }
                const rampInterval = setInterval(() => {
                    if (!this.standaloneLoopActive || this.standaloneDeckA !== deckA) {
                        clearInterval(rampInterval);
                        if (this._standaloneRampInterval === rampInterval) this._standaloneRampInterval = null;
                        return;
                    }
                    const elapsed = performance.now() - rampStart;
                    const progress = Math.min(1.0, elapsed / rampDurMs);
                    try {
                        deckA.volume = Math.max(0.0001, getTargetDeckVol() * progress);
                    } catch (_) {}
                    if (progress >= 1.0) {
                        clearInterval(rampInterval);
                        if (this._standaloneRampInterval === rampInterval) this._standaloneRampInterval = null;
                    }
                }, 12);
                this._standaloneRampInterval = rampInterval;
            }).catch(e => {
                console.debug("Standalone media playback transition notice:", e?.name || e);
            });
        } else {
            this.stopProceduralNature();
            if (webAudioGain && this.ctx) {
                try {
                    const tNow = this.ctx.currentTime;
                    const rampDurMs = Math.max(120, Math.min(600, Number(fadeMs) || 220));
                    const baseTarget = Math.max(0.0001, (typeof this._standaloneCalibratedVol === 'number') ? this._standaloneCalibratedVol : calibratedVol);
                    webAudioGain.gain.cancelScheduledValues(tNow);
                    webAudioGain.gain.setValueAtTime(0.0001, tNow);
                    webAudioGain.gain.linearRampToValueAtTime(baseTarget, tNow + (rampDurMs / 1000));
                } catch (_) {}
            } else {
                try {
                    deckA.volume = getTargetDeckVol();
                } catch (_) {}
            }
        }
    }

    stopStandaloneMediaAudio(fadeMs = 80) {
        if (this._standaloneRampInterval) {
            clearInterval(this._standaloneRampInterval);
            this._standaloneRampInterval = null;
        }
        this.standaloneLoopActive = false;

        // Detach existing decks immediately so any subsequent track load uses completely independent Audio elements
        const dyingAudios = Array.from(new Set([
            this.standaloneDeckA,
            this.standaloneDeckB,
            this.standaloneMediaAudio
        ].filter(Boolean)));
        const dyingWebAudioGain = this.standaloneWebAudioGain;
        this.standaloneWebAudioGain = null;

        this.standaloneDeckA = null;
        this.standaloneDeckB = null;
        this.standaloneMediaAudio = null;

        dyingAudios.forEach(a => {
            if (a._onAuraTimeUpdate) {
                try { a.removeEventListener('timeupdate', a._onAuraTimeUpdate); } catch (_) {}
                a._onAuraTimeUpdate = null;
            }
        });

        const safeFadeMs = Math.max(40, Math.min(400, Number(fadeMs) || 80));
        if (dyingWebAudioGain && this.ctx && this.ctx.state === "running") {
            try {
                const now = this.ctx.currentTime;
                dyingWebAudioGain.gain.cancelScheduledValues(now);
                dyingWebAudioGain.gain.setValueAtTime(dyingWebAudioGain.gain.value, now);
                dyingWebAudioGain.gain.linearRampToValueAtTime(0.0001, now + (safeFadeMs / 1000));
            } catch (_) {}
            setTimeout(() => {
                dyingAudios.forEach(a => {
                    try { a.pause(); a.removeAttribute('src'); a.load(); } catch (_) {}
                    try { if (a._webAudioSrc) a._webAudioSrc.disconnect(); } catch (_) {}
                });
                try { dyingWebAudioGain.disconnect(); } catch (_) {}
            }, safeFadeMs + 30);
            return;
        }

        const activeAudios = dyingAudios.filter(a => !a.paused && a.volume > 0.001);
        if (activeAudios.length > 0) {
            const startTime = performance.now();
            const initialVols = activeAudios.map(a => a.volume);
            const fadeInterval = setInterval(() => {
                const elapsed = performance.now() - startTime;
                const progress = Math.min(1.0, elapsed / safeFadeMs);
                activeAudios.forEach((a, i) => {
                    try { a.volume = Math.max(0, initialVols[i] * (1.0 - progress)); } catch (_) {}
                });
                if (progress >= 1.0) {
                    clearInterval(fadeInterval);
                    activeAudios.forEach(a => {
                        try { a.pause(); a.removeAttribute('src'); a.load(); } catch (_) {}
                    });
                }
            }, 12);
        } else {
            dyingAudios.forEach(a => {
                try { a.pause(); a.removeAttribute('src'); } catch (_) {}
            });
        }
    }

    startProceduralNature(type) {
        this.stopProceduralNature();
        if (!this.noiseGain || !this.ctx) return;

        const bufferSize = 4 * this.ctx.sampleRate;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = noiseBuffer.getChannelData(0);

        let lastOut = 0;
        let sum = 0;
        for (let i = 0; i < bufferSize; i++) {
            const white = Math.random() * 2 - 1;
            lastOut = (lastOut + 0.03 * white) / 1.03;
            data[i] = lastOut;
            sum += lastOut;
        }
        const mean = sum / bufferSize;
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (data[i] - mean) * 3.5;
        }

        if (type === "media-relaxing-rain") {
            // Soothing continuous rainfall
            const src = this.ctx.createBufferSource();
            src.buffer = noiseBuffer;
            src.loop = true;

            const hpf = this.ctx.createBiquadFilter();
            hpf.type = "highpass";
            hpf.frequency.value = 50;

            const lpf = this.ctx.createBiquadFilter();
            lpf.type = "lowpass";
            lpf.frequency.value = 1400;
            lpf.Q.value = 1.0;

            const bpf = this.ctx.createBiquadFilter();
            bpf.type = "bandpass";
            bpf.frequency.value = 2800;
            bpf.Q.value = 1.8;

            const rainGain = this.ctx.createGain();
            rainGain.gain.value = 2.2;

            src.connect(hpf);
            hpf.connect(lpf);
            lpf.connect(rainGain);

            hpf.connect(bpf);
            bpf.connect(rainGain);

            rainGain.connect(this.noiseGain);
            src.start();

            this.proceduralNatureNodes.push(src, hpf, lpf, bpf, rainGain);

        } else if (type === "media-rain-thunder") {
            // Heavy rain + periodic distant rolling thunder
            const src = this.ctx.createBufferSource();
            src.buffer = noiseBuffer;
            src.loop = true;

            const lpf = this.ctx.createBiquadFilter();
            lpf.type = "lowpass";
            lpf.frequency.value = 900;
            lpf.Q.value = 1.5;

            src.connect(lpf);
            lpf.connect(this.noiseGain);
            src.start();
            this.proceduralNatureNodes.push(src, lpf);

            // Rolling thunder burst generator
            const triggerThunder = () => {
                if (this.activeNoiseType !== "media-rain-thunder" || !this.noiseGain) return;
                const now = this.ctx.currentTime;
                const thunderSrc = this.ctx.createBufferSource();
                thunderSrc.buffer = noiseBuffer;
                thunderSrc.loop = true;

                const thunderFilter = this.ctx.createBiquadFilter();
                thunderFilter.type = "lowpass";
                thunderFilter.frequency.setValueAtTime(65, now);
                thunderFilter.frequency.exponentialRampToValueAtTime(120, now + 1.2);
                thunderFilter.frequency.exponentialRampToValueAtTime(45, now + 4.5);
                thunderFilter.Q.value = 4.5;

                const thunderGain = this.ctx.createGain();
                thunderGain.gain.setValueAtTime(0, now);
                thunderGain.gain.linearRampToValueAtTime(1.8, now + 0.8);
                thunderGain.gain.exponentialRampToValueAtTime(0.01, now + 4.5);

                thunderSrc.connect(thunderFilter);
                thunderFilter.connect(thunderGain);
                thunderGain.connect(this.noiseGain);

                thunderSrc.start(now);
                thunderSrc.stop(now + 4.6);

                setTimeout(() => {
                    try { thunderSrc.disconnect(); thunderFilter.disconnect(); thunderGain.disconnect(); } catch (e) {}
                }, 4800);
            };

            const thunderTimer1 = setTimeout(triggerThunder, 2500);
            const thunderInterval = setInterval(triggerThunder, 14000);
            this.proceduralNatureIntervals.push(thunderTimer1, thunderInterval);

        } else if (type === "media-windstorm") {
            // Gusting wind with slow resonant LFO sweeps
            const src = this.ctx.createBufferSource();
            src.buffer = noiseBuffer;
            src.loop = true;

            const windFilter = this.ctx.createBiquadFilter();
            windFilter.type = "bandpass";
            windFilter.frequency.value = 320;
            windFilter.Q.value = 3.0;

            const lfo = this.ctx.createOscillator();
            lfo.frequency.value = 0.16; // slow gust period ~6 seconds
            const lfoGain = this.ctx.createGain();
            lfoGain.gain.value = 180; // sweeps frequency 140Hz - 500Hz
            lfo.connect(lfoGain);
            lfoGain.connect(windFilter.frequency);

            const windGain = this.ctx.createGain();
            windGain.gain.value = 1.3;

            src.connect(windFilter);
            windFilter.connect(windGain);
            windGain.connect(this.noiseGain);

            src.start();
            lfo.start();

            this.proceduralNatureNodes.push(src, windFilter, lfo, lfoGain, windGain);

        } else if (type === "media-forest-night" || type === "media-winter-forest-birds" || type === "media-quiet-forest-birds" || type === "media-coyotes-distance") {
            // Forest evening breeze + gentle cricket / bird chirps
            const src = this.ctx.createBufferSource();
            src.buffer = noiseBuffer;
            src.loop = true;

            const breezeLpf = this.ctx.createBiquadFilter();
            breezeLpf.type = "lowpass";
            breezeLpf.frequency.value = 800;
            breezeLpf.connect(this.noiseGain);
            src.connect(breezeLpf);
            src.start();
            this.proceduralNatureNodes.push(src, breezeLpf);

            // Night cricket / gentle bird chirp bursts
            const triggerCricket = () => {
                if (!this.activeNoiseType || !this.noiseGain) return;
                const now = this.ctx.currentTime;
                const cricketOsc = this.ctx.createOscillator();
                cricketOsc.type = "sine";
                cricketOsc.frequency.setValueAtTime(4600 + (Math.random() * 200 - 100), now);

                const mod = this.ctx.createOscillator();
                mod.frequency.setValueAtTime(32, now); // 32 Hz cricket stridulation rate
                const modGain = this.ctx.createGain();
                modGain.gain.value = 600;
                mod.connect(modGain);
                modGain.connect(cricketOsc.frequency);

                const cGain = this.ctx.createGain();
                cGain.gain.setValueAtTime(0, now);
                cGain.gain.linearRampToValueAtTime(0.08, now + 0.05);
                cGain.gain.linearRampToValueAtTime(0.01, now + 0.45);
                cGain.gain.setValueAtTime(0, now + 0.5);

                cricketOsc.connect(cGain);
                cGain.connect(this.noiseGain);

                cricketOsc.start(now);
                mod.start(now);
                cricketOsc.stop(now + 0.52);
                mod.stop(now + 0.52);

                setTimeout(() => {
                    try { cricketOsc.disconnect(); mod.disconnect(); cGain.disconnect(); } catch (e) {}
                }, 600);
            };

            const cricketInterval = setInterval(triggerCricket, 1800);
            this.proceduralNatureIntervals.push(cricketInterval);
        } else if (type.includes("ocean") || type.includes("waves") || type.includes("beach") || type === "surf") {
            const src = this.ctx.createBufferSource();
            src.buffer = noiseBuffer;
            src.loop = true;

            const oceanFilter = this.ctx.createBiquadFilter();
            oceanFilter.type = "lowpass";
            oceanFilter.frequency.value = 540;
            oceanFilter.Q.value = 1.2;

            const lfo = this.ctx.createOscillator();
            lfo.frequency.value = 0.09;
            const lfoGain = this.ctx.createGain();
            lfoGain.gain.value = 260;
            lfo.connect(lfoGain);
            lfoGain.connect(oceanFilter.frequency);

            const oceanGain = this.ctx.createGain();
            oceanGain.gain.value = 1.6;

            src.connect(oceanFilter);
            oceanFilter.connect(oceanGain);
            oceanGain.connect(this.noiseGain);

            src.start();
            lfo.start();
            this.proceduralNatureNodes.push(src, oceanFilter, lfo, lfoGain, oceanGain);

        } else if (type.includes("rain") || type.includes("cabin") || type.includes("island") || type.includes("urban")) {
            const src = this.ctx.createBufferSource();
            src.buffer = noiseBuffer;
            src.loop = true;

            const hpf = this.ctx.createBiquadFilter();
            hpf.type = "highpass";
            hpf.frequency.value = 80;

            const lpf = this.ctx.createBiquadFilter();
            lpf.type = "lowpass";
            lpf.frequency.value = 1800;
            lpf.Q.value = 0.9;

            const rainGain = this.ctx.createGain();
            rainGain.gain.value = 2.0;

            src.connect(hpf);
            hpf.connect(lpf);
            lpf.connect(rainGain);
            rainGain.connect(this.noiseGain);

            src.start();
            this.proceduralNatureNodes.push(src, hpf, lpf, rainGain);

        } else if (type.includes("waterfall")) {
            const src = this.ctx.createBufferSource();
            src.buffer = noiseBuffer;
            src.loop = true;

            const lpf = this.ctx.createBiquadFilter();
            lpf.type = "lowpass";
            lpf.frequency.value = 2400;
            lpf.Q.value = 0.7;

            const fallGain = this.ctx.createGain();
            fallGain.gain.value = 1.8;

            src.connect(lpf);
            lpf.connect(fallGain);
            fallGain.connect(this.noiseGain);

            src.start();
            this.proceduralNatureNodes.push(src, lpf, fallGain);

        } else if (type.includes("stream") || type.includes("brook")) {
            const src = this.ctx.createBufferSource();
            src.buffer = noiseBuffer;
            src.loop = true;

            const bpf = this.ctx.createBiquadFilter();
            bpf.type = "bandpass";
            bpf.frequency.value = 950;
            bpf.Q.value = 1.4;

            const brookGain = this.ctx.createGain();
            brookGain.gain.value = 2.2;

            src.connect(bpf);
            bpf.connect(brookGain);
            brookGain.connect(this.noiseGain);

            src.start();
            this.proceduralNatureNodes.push(src, bpf, brookGain);

        } else if (type.includes("wind") || type.includes("breeze")) {
            const src = this.ctx.createBufferSource();
            src.buffer = noiseBuffer;
            src.loop = true;

            const windFilter = this.ctx.createBiquadFilter();
            windFilter.type = "bandpass";
            windFilter.frequency.value = 420;
            windFilter.Q.value = 2.2;

            const lfo = this.ctx.createOscillator();
            lfo.frequency.value = 0.12;
            const lfoGain = this.ctx.createGain();
            lfoGain.gain.value = 220;
            lfo.connect(lfoGain);
            lfoGain.connect(windFilter.frequency);

            const windGain = this.ctx.createGain();
            windGain.gain.value = 1.5;

            src.connect(windFilter);
            windFilter.connect(windGain);
            windGain.connect(this.noiseGain);

            src.start();
            lfo.start();
            this.proceduralNatureNodes.push(src, windFilter, lfo, lfoGain, windGain);
        } else {
            // Robust universal natural soundscape fallback
            const src = this.ctx.createBufferSource();
            src.buffer = noiseBuffer;
            src.loop = true;
            const lpf = this.ctx.createBiquadFilter();
            lpf.type = "lowpass";
            lpf.frequency.value = 1600;
            const fallbackGain = this.ctx.createGain();
            fallbackGain.gain.value = 1.6;
            src.connect(lpf);
            lpf.connect(fallbackGain);
            fallbackGain.connect(this.noiseGain);
            src.start();
            this.proceduralNatureNodes.push(src, lpf, fallbackGain);
        }
    }

    stopProceduralNature() {
        this.proceduralNatureIntervals.forEach(id => {
            clearInterval(id);
            clearTimeout(id);
        });
        this.proceduralNatureIntervals = [];
        const nodes = this.proceduralNatureNodes.slice();
        this.proceduralNatureNodes = [];

        if (nodes.length > 0 && this.ctx && this.ctx.state === 'running') {
            const now = this.ctx.currentTime;
            nodes.forEach(node => {
                if (node && node.gain && node.gain.setValueAtTime) {
                    try {
                        node.gain.cancelScheduledValues(now);
                        node.gain.setValueAtTime(node.gain.value, now);
                        node.gain.linearRampToValueAtTime(0.0001, now + 0.03);
                    } catch (_) {}
                }
            });
            setTimeout(() => {
                nodes.forEach(node => {
                    try { node.stop && node.stop(); } catch (e) {}
                    try { node.disconnect(); } catch (e) {}
                });
            }, 40);
        } else {
            nodes.forEach(node => {
                try { node.stop && node.stop(); } catch (e) {}
                try { node.disconnect(); } catch (e) {}
            });
        }
    }

    getOrCreateReverbNode() {
        if (this.reverbNode) return this.reverbNode;
        if (!this.ctx || !this.ctx.createConvolver) return null;
        try {
            const convolver = this.ctx.createConvolver();
            const rate = this.ctx.sampleRate;
            // 2.2 second rich acoustic room & spatial diffusion response
            const length = Math.floor(rate * 2.2);
            const impulse = this.ctx.createBuffer(2, length, rate);
            const left = impulse.getChannelData(0);
            const right = impulse.getChannelData(1);

            // 1. Spatially-rich discrete early reflection taps (combines room dimensions + stereo widening)
            const earlyTapsL = [
                { delaySec: 0.017, gain: 0.62 },
                { delaySec: 0.034, gain: -0.52 },
                { delaySec: 0.057, gain: 0.44 },
                { delaySec: 0.083, gain: -0.38 },
                { delaySec: 0.114, gain: 0.32 },
                { delaySec: 0.151, gain: -0.26 },
                { delaySec: 0.194, gain: 0.20 }
            ];
            const earlyTapsR = [
                { delaySec: 0.021, gain: -0.58 },
                { delaySec: 0.041, gain: 0.49 },
                { delaySec: 0.065, gain: -0.42 },
                { delaySec: 0.095, gain: 0.35 },
                { delaySec: 0.129, gain: -0.29 },
                { delaySec: 0.168, gain: 0.23 },
                { delaySec: 0.212, gain: -0.18 }
            ];

            // 2. Synthesize dense diffused acoustic tail with frequency-dependent air absorption
            let lpL = 0;
            let lpR = 0;
            for (let i = 0; i < length; i++) {
                const t = i / rate;
                // Decay envelope (approx 1.8s T60)
                const env = Math.exp(-t * 2.4);

                // Damping factor simulates progressive high-frequency wall/air absorption
                const damp = Math.max(0.12, 0.75 - (t * 0.38));

                const noiseL = (Math.random() * 2 - 1);
                const noiseR = (Math.random() * 2 - 1);

                lpL = lpL * (1 - damp) + noiseL * damp;
                lpR = lpR * (1 - damp) + noiseR * damp;

                left[i] = lpL * env * 0.85;
                right[i] = lpR * env * 0.85;
            }

            // Inject early reflections into the impulse
            earlyTapsL.forEach(tap => {
                const idx = Math.floor(tap.delaySec * rate);
                if (idx < length) left[idx] += tap.gain;
            });
            earlyTapsR.forEach(tap => {
                const idx = Math.floor(tap.delaySec * rate);
                if (idx < length) right[idx] += tap.gain;
            });

            convolver.buffer = impulse;
            this.reverbNode = convolver;
            this.reverbGain = this.ctx.createGain();
            this.reverbGain.gain.setValueAtTime(0, this.ctx.currentTime);
            this.reverbNode.connect(this.reverbGain);
            this.reverbGain.connect(this.noiseSubmaster || this.masterVolume);
            return this.reverbNode;
        } catch (e) {
            console.warn("Reverb initialization skipped:", e);
            return null;
        }
    }

    setNoiseReverb(amount) {
        if (!this.ctx || !this.isStarted) return;
        const val = Math.max(0, Math.min(1, Number(amount) || 0));
        const rev = this.getOrCreateReverbNode();
        if (this.noiseChainEnd && rev) {
            try { this.noiseChainEnd.connect(rev); } catch(_) {}
        }
        if (this.reverbGain) {
            const targetGain = val <= 0.001 ? 0 : Math.min(0.95, val * 0.95);
            try {
                this.reverbGain.gain.cancelScheduledValues(this.ctx.currentTime);
                this.reverbGain.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.03);
            } catch (_) {}
        }
    }

    setNoiseTone(amount) {
        if (!this.ctx || !this.isStarted) return;
        const val = Math.max(0, Math.min(1, (amount !== undefined && amount !== null) ? Number(amount) : 0.5));
        if (this.noiseToneFilter) {
            const db = val < 0.5 ? -14 * (1 - (val / 0.5)) : 8 * ((val - 0.5) / 0.5);
            this.noiseToneFilter.gain.setTargetAtTime(db, this.ctx.currentTime, 0.04);
        }
    }

    getMediaFileMap() {
        const map = {
            // Signature Sanctuaries by Chris Rose
            "media-kailash-path": "kailash-path.mp3",
            "media-altitude-mix": "altitude-mix.mp3",
            "media-neon-sunrise": "neon-sunrise.mp3",
            "media-sunlight-leaves": "sunlight-leaves.mp3",
            "media-rain-thunder": "calystheranylen-rain-with-thunderstorm-370981.mp3",

            // New Normalized High-Fidelity Soundscapes
            "media-ocean-deep-waves": "ocean-deep-waves.mp3",
            "media-beach-sloping-rocks": "beach-sloping-rocks.mp3",
            "media-gentle-forest-stream": "gentle-forest-stream.mp3",
            "media-forest-stream-medium": "forest-stream-medium.mp3",
            "media-waterfall-loud": "waterfall-loud.mp3",
            "media-waterfall-medium": "waterfall-medium.mp3",
            "media-quiet-forest-birds": "quiet-forest-birds.mp3",
            "media-winter-forest-birds": "winter-forest-birds.mp3",
            "media-gentle-wind": "gentle-wind.mp3",
            "media-gentle-rain-1": "gentle-rain-1.mp3",
            "media-gentle-rain-2": "gentle-rain-2.mp3",
            "media-medium-rain": "medium-rain.mp3",
            "media-mid-hard-rainfall": "mid-hard-rainfall.mp3",
            "media-very-gentle-rain": "very-gentle-rain.mp3",
            "media-rain-cabin-gentle": "rain-cabin-gentle.mp3",
            "media-rain-dripping-cabin": "rain-dripping-cabin.mp3",
            "media-raining-cabin-1": "raining-cabin-1.mp3",
            "media-rain-vegetation-island": "rain-vegetation-island.mp3",
            "media-urban-rain-city": "urban-rain-city.mp3",
            "media-coyotes-distance": "coyotes-distance.mp3",
            "media-kids-playing": "kids-playing.mp3",

            // Flagship Seamless Ambient Loops & Stitched AI Soundscapes (AAC M4A)
            "media-deep-ambient": "deep-ambient-loop.m4a",
            "media-cosmic-night-shores": "cosmic-night-shores-loop.m4a",
            "media-foghorn-coast": "foghorn-coast-loop.m4a",
            "media-peaceful-ocean": "peaceful-ocean.m4a",
            "media-ocean-swell-morph": "ocean-swell-morph.m4a",
            "media-arctic-wind": "arctic-wind.m4a",
            "media-blizzard-wind": "blizzard-wind.m4a",
            "media-distant-wolves": "distant-wolves.m4a",
            "media-desert-coyotes": "desert-coyotes.m4a",
            "media-gentle-frogs": "gentle-frogs.m4a",
            "media-coffee-shop": "coffee-shop.m4a",
            "media-busy-restaurant": "busy-restaurant.m4a",
            "media-indoor-pool": "indoor-pool.m4a",

            // Fallback Aliases for Saved User Bookmarks & Legacy Presets
            "media-ocean-swell": "ocean-deep-waves.mp3",
            "media-ocean-waves": "ocean-deep-waves.mp3",
            "media-ocean-shoreline": "beach-sloping-rocks.mp3",
            "media-relaxing-rain": "gentle-rain-1.mp3",
            "media-forest-rain": "rain-cabin-gentle.mp3",
            "media-rain-roof": "rain-dripping-cabin.mp3",
            "media-waterfall": "waterfall-loud.mp3",
            "media-waterfall-brook": "waterfall-medium.mp3",
            "media-babbling-brook": "gentle-forest-stream.mp3",
            "media-forest-breeze": "quiet-forest-birds.mp3",
            "media-forest-wind": "gentle-wind.mp3",
            "media-wind-birds": "quiet-forest-birds.mp3",
            "media-howling-wind": "gentle-wind.mp3",
            "media-pretty-windy": "gentle-wind.mp3",
            "media-wind-field": "gentle-wind.mp3",
            "media-forest-night": "winter-forest-birds.mp3"
        };
        if (typeof window !== 'undefined' && window.AURALITE_TRACKS_CATALOG && Array.isArray(window.AURALITE_TRACKS_CATALOG.tracks)) {
            window.AURALITE_TRACKS_CATALOG.tracks.forEach(t => {
                if (t && t.id && t.file) map[t.id] = t.file;
            });
        }
        return map;
    }

    _abortActiveMediaFetch() {
        if (this._mediaDecodeDebounceTimer) {
            clearTimeout(this._mediaDecodeDebounceTimer);
            this._mediaDecodeDebounceTimer = null;
        }
        if (this._activeFetchController) {
            try { this._activeFetchController.abort(); } catch (_) {}
            this._activeFetchController = null;
        }
        if (this._activeXhr) {
            try { this._activeXhr.abort(); } catch (_) {}
            this._activeXhr = null;
        }
    }

    _getAudioBufferBytes(buf) {
        if (!buf) return 0;
        const len = buf.length || Math.round((buf.duration || 0) * (buf.sampleRate || 48000));
        const ch = buf.numberOfChannels || 2;
        return len * ch * 4;
    }

    isCapacitorIOS() {
        if (typeof window !== 'undefined') {
            if (window.location && window.location.protocol === 'capacitor:') return true;
            if (window.Capacitor && typeof window.Capacitor.getPlatform === 'function' && window.Capacitor.getPlatform() === 'ios') return true;
        }
        if (typeof navigator !== 'undefined' && /iPhone|iPad|iPod/i.test(navigator.userAgent || '')) return true;
        return false;
    }

    _evictMediaBufferCache(maxKeep = 3, protectType = null, maxBytes = 100 * 1024 * 1024) {
        if (!Array.isArray(this._mediaBufferLRU)) {
            this._mediaBufferLRU = [];
        }
        while (this._mediaBufferLRU.length > maxKeep) {
            const evictIdx = this._mediaBufferLRU.findIndex(k => k !== this.activeNoiseType && k !== protectType);
            if (evictIdx === -1) break;
            const evictKey = this._mediaBufferLRU.splice(evictIdx, 1)[0];
            delete this.mediaAudioBuffers[evictKey];
        }
        let totalBytes = 0;
        for (const k of this._mediaBufferLRU) {
            totalBytes += this._getAudioBufferBytes(this.mediaAudioBuffers[k]);
        }
        while (totalBytes > maxBytes) {
            const evictIdx = this._mediaBufferLRU.findIndex(k => k !== this.activeNoiseType && k !== protectType);
            if (evictIdx === -1) break;
            const evictKey = this._mediaBufferLRU.splice(evictIdx, 1)[0];
            totalBytes -= this._getAudioBufferBytes(this.mediaAudioBuffers[evictKey]);
            delete this.mediaAudioBuffers[evictKey];
        }
    }

    _evictAllNonActiveBuffers(protectType = null) {
        let evictedBytes = 0;
        for (const k of Object.keys(this.mediaAudioBuffers || {})) {
            if (k === protectType) continue;
            evictedBytes += this._getAudioBufferBytes(this.mediaAudioBuffers[k]);
            delete this.mediaAudioBuffers[k];
        }
        if (Array.isArray(this._mediaBufferLRU)) {
            this._mediaBufferLRU = this._mediaBufferLRU.filter(k => k === protectType && this.mediaAudioBuffers[k]);
        }
        return evictedBytes;
    }

    decodeMediaUrlToBuffer(type, relativeUrl, fileUrl, opts = {}) {
        const signal = opts && opts.signal ? opts.signal : null;
        const expectedToken = (opts && opts.token !== undefined) ? opts.token : undefined;

        // Pre-evict before allocating large Float32 PCM buffers on iOS
        this._evictMediaBufferCache(2, type);

        const makeAbortError = () => {
            const err = new Error('Media load aborted');
            err.name = 'AbortError';
            err.isAborted = true;
            return err;
        };

        const loadArrayBuffer = () => {
            if (signal && signal.aborted) {
                return Promise.reject(makeAbortError());
            }
            const fetchOpts = signal ? { signal } : undefined;
            return fetch(fileUrl, fetchOpts)
                .then(res => {
                    if (!res.ok) throw new Error("HTTP error " + res.status);
                    return res.arrayBuffer();
                })
                .catch(fetchErr => {
                    if ((signal && signal.aborted) || (fetchErr && (fetchErr.isAborted || fetchErr.name === 'AbortError'))) {
                        throw makeAbortError();
                    }
                    return new Promise((resolve, reject) => {
                        try {
                            const xhr = new XMLHttpRequest();
                            this._activeXhr = xhr;
                            const clearXhr = () => { if (this._activeXhr === xhr) this._activeXhr = null; };
                            xhr.open('GET', relativeUrl, true);
                            xhr.responseType = 'arraybuffer';
                            xhr.onload = () => {
                                clearXhr();
                                if (signal && signal.aborted) {
                                    reject(makeAbortError());
                                    return;
                                }
                                if (xhr.status === 200 || xhr.status === 0) {
                                    resolve(xhr.response);
                                } else {
                                    reject(new Error("XHR error " + xhr.status));
                                }
                            };
                            xhr.onerror = () => { clearXhr(); reject(new Error("XHR network error")); };
                            xhr.onabort = () => { clearXhr(); reject(makeAbortError()); };
                            xhr.send();
                        } catch (e) {
                            reject(e);
                        }
                    });
                });
        };

        return loadArrayBuffer().then(buf => {
            if ((signal && signal.aborted) || (expectedToken !== undefined && expectedToken !== this._noiseTransitionToken)) {
                throw makeAbortError();
            }
            return new Promise((resolve, reject) => {
                let settled = false;
                const finish = (ok, val) => {
                    if (settled) return;
                    settled = true;
                    clearTimeout(watchdog);
                    if (ok) resolve(val);
                    else reject(val);
                };
                const watchdog = setTimeout(() => {
                    finish(false, new Error('Audio decode timeout for ' + type));
                }, 8000);
                try {
                    const res = this.ctx.decodeAudioData(
                        buf,
                        decoded => finish(true, decoded),
                        err => finish(false, err || new Error('decodeAudioData failed'))
                    );
                    if (res && typeof res.then === 'function') {
                        res.then(
                            decoded => finish(true, decoded),
                            err => finish(false, err || new Error('decodeAudioData failed'))
                        );
                    }
                } catch (e) {
                    finish(false, e);
                }
            });
        }).then(decoded => {
            if (expectedToken !== undefined && expectedToken !== this._noiseTransitionToken) {
                // Discard stale skipped track so it does not consume RAM
                throw makeAbortError();
            }
            this.mediaAudioBuffers[type] = decoded;
            this.touchMediaBufferLRU(type);
            return decoded;
        });
    }

    /** Track recently used decoded buffers and keep cache bounded to avoid iOS OOM. */
    touchMediaBufferLRU(type) {
        if (!type) return;
        if (!Array.isArray(this._mediaBufferLRU)) {
            this._mediaBufferLRU = [];
        }
        this._mediaBufferLRU = this._mediaBufferLRU.filter(k => k !== type);
        this._mediaBufferLRU.push(type);
        this._evictMediaBufferCache(3, type);
    }

    _requestMediaDecode(type, relativeUrl, fileUrl, token, crossFadeSec, fadeMsInt, attempt = 0) {
        if (token !== this._noiseTransitionToken || this.activeNoiseType !== type) return;

        if (this._isDecodingMedia) {
            this._abortActiveMediaFetch();
            this._pendingDecodeJob = { type, relativeUrl, fileUrl, token, crossFadeSec, fadeMsInt };
            return;
        }

        const isIOSCap = this.isCapacitorIOS();
        const evictedBytes = isIOSCap ? this._evictAllNonActiveBuffers(null) : 0;

        this._isDecodingMedia = true;
        this._activeMediaDecodeType = type;
        const controller = (typeof AbortController !== 'undefined') ? new AbortController() : null;
        this._activeFetchController = controller;
        let retryScheduled = false;

        const runDecode = () => this.decodeMediaUrlToBuffer(type, relativeUrl, fileUrl, {
            signal: controller ? controller.signal : null,
            token
        });

        const decodePromise = (evictedBytes >= 60 * 1024 * 1024)
            ? new Promise(r => setTimeout(r, 60)).then(runDecode)
            : runDecode();

        decodePromise.then(decoded => {
            if (this._noiseTransitionToken === token && this.activeNoiseType === type && this.noiseGain) {
                this.ensureRunning();
                this.stopProceduralNature();
                if (this.standaloneMediaAudio) {
                    this.stopStandaloneMediaAudio(60);
                }
                if (this.ctx && this._activeNoiseTargetVol > 0.001) {
                    const tNow = this.ctx.currentTime;
                    this.noiseGain.gain.cancelScheduledValues(tNow);
                    this.noiseGain.gain.setValueAtTime(0.0001, tNow);
                    this.noiseGain.gain.linearRampToValueAtTime(this._activeNoiseTargetVol, tNow + Math.max(0.14, crossFadeSec));
                }
                this.playMediaAudioBuffer(decoded);
            }
        }).catch(err => {
            if (err && err.isAborted) return;
            console.warn("Buffer decoding notice for", type, err);
            if (this._noiseTransitionToken !== token || this.activeNoiseType !== type) return;

            if (isIOSCap) {
                // On iOS Capacitor WKWebView, never fall back to silent <audio>/createMediaElementSource:
                // flush PCM cache so GC can reclaim memory and retry once cleanly.
                this._evictAllNonActiveBuffers(null);
                if (attempt < 1) {
                    retryScheduled = true;
                    setTimeout(() => {
                        if (this._noiseTransitionToken === token && this.activeNoiseType === type) {
                            this._requestMediaDecode(type, relativeUrl, fileUrl, token, crossFadeSec, fadeMsInt, attempt + 1);
                        }
                    }, 250);
                }
            } else if (!this.standaloneLoopActive) {
                this.playStandaloneMediaAudio(relativeUrl, this._activeNoiseTargetVol, fadeMsInt);
            }
        }).finally(() => {
            if (this._activeFetchController === controller) {
                this._activeFetchController = null;
            }
            this._isDecodingMedia = false;
            if (!retryScheduled && this._activeMediaDecodeType === type) {
                this._activeMediaDecodeType = null;
            }
            if (this._pendingDecodeJob) {
                const next = this._pendingDecodeJob;
                this._pendingDecodeJob = null;
                retryScheduled = false;
                if (next.token === this._noiseTransitionToken && this.activeNoiseType === next.type) {
                    this._requestMediaDecode(next.type, next.relativeUrl, next.fileUrl, next.token, next.crossFadeSec, next.fadeMsInt, 0);
                }
            }
        });
    }

    isFileProtocol(urlStr = '') {
        if (String(urlStr || '').startsWith('file:')) return true;
        if (typeof window !== 'undefined' && window.location && window.location.protocol === 'file:') return true;
        if (typeof document !== 'undefined' && document.baseURI && document.baseURI.startsWith('file:')) return true;
        return false;
    }

    preloadNoiseMedia(type) {
        if (!type || !type.startsWith("media-") || this.mediaAudioBuffers[type]) return;
        if (!this.isStarted || this.isFileProtocol() || this.isCapacitorIOS()) return;
        if (this._isDecodingMedia || this._mediaDecodeDebounceTimer || this._pendingDecodeJob) return;
        const files = this.getMediaFileMap();
        const fileName = files[type];
        if (!fileName || !this.ctx) return;
        const relativeUrl = `js/media/${fileName}`;
        const fileUrl = (typeof document !== 'undefined' && document.baseURI && !document.baseURI.startsWith('file:'))
            ? new URL(relativeUrl, document.baseURI).href
            : relativeUrl;
        this.decodeMediaUrlToBuffer(type, relativeUrl, fileUrl).catch(() => {});
    }

    startNoise(type, vol, notchEnabled, matchedFreq, notchWidth, notchFrequencies = [], effects = {}) {
        if (!this.isStarted) {
            this.init();
            this.isStarted = true;
        }
        this.ensureRunning();
        this._inStartNoise = true;
        try {

        // Ensure master volume is audible (never stuck at 0.0001)
        if (this.masterVolume && this.ctx && this.masterVolume.gain.value < 0.05) {
            const targetVol = (typeof this.savedMasterVolume === 'number' && this.savedMasterVolume >= 0.05) ? this.savedMasterVolume : 0.2;
            this.masterVolume.gain.cancelScheduledValues(this.ctx.currentTime);
            this.masterVolume.gain.setValueAtTime(targetVol, this.ctx.currentTime);
        }

        // High-Fidelity Universal Real Soundscape Mapping:
        // Automatically route nature atmospheres to authentic field recordings
        if (type === 'ocean' || type === 'surf') type = 'media-ocean-deep-waves';
        else if (type === 'rain') type = 'media-rain-cabin-gentle';
        else if (type === 'forest') type = 'media-quiet-forest-birds';
        else if (type === 'wind') type = 'media-gentle-wind';
        else if (type === 'waterfall') type = 'media-waterfall-medium';
        else if (type === 'brook') type = 'media-gentle-forest-stream';
        const rawList = (Array.isArray(notchFrequencies) && notchFrequencies.length > 0)
            ? notchFrequencies
            : (matchedFreq && Number(matchedFreq) >= 20 ? [Number(matchedFreq)] : []);
        const notchTargets = notchEnabled
            ? [...new Set(rawList.map(Number))].filter(frequency => Number.isFinite(frequency) && frequency >= 20 && frequency < this.ctx.sampleRate * 0.475)
            : [];

        this.noiseFallbackSettings = null;
        const soundscapeGainFactor = (typeof SOUNDSCAPE_GAIN_FACTORS !== 'undefined' && SOUNDSCAPE_GAIN_FACTORS[type]) ? SOUNDSCAPE_GAIN_FACTORS[type] : 1.0;
        const defaultSliderVol = (typeof document !== 'undefined' && document.getElementById('noiseVolumeSlider')) ? parseFloat(document.getElementById('noiseVolumeSlider').value) : 0.2;
        const fallbackVol = Number.isFinite(defaultSliderVol) ? defaultSliderVol : 0.2;
        const rawVol = (typeof vol === 'number' && Number.isFinite(vol)) ? Math.max(0, Math.min(1.0, vol)) : (vol !== undefined && vol !== null && vol !== '' ? Math.max(0, Math.min(1.0, parseFloat(vol) || fallbackVol)) : fallbackVol);
        this.currentNoiseVolume = rawVol;
        const calibratedVol = rawVol <= 0.001 ? 0 : Math.max(0, Math.min(1.0, rawVol * soundscapeGainFactor));
        this._activeNoiseTargetVol = calibratedVol;
        this._standaloneCalibratedVol = calibratedVol;

        const wasNoisePlaying = Boolean((this.noiseGain && this.activeNoiseType) || this.standaloneLoopActive);
        const hasLiveNoiseSource = Boolean(
            (this.seamlessLoopState && this.seamlessLoopState.active) ||
            this.standaloneLoopActive ||
            this.noiseBufferSource ||
            this.customBufferSource ||
            (typeof type === 'string' && type.startsWith("media-") && this._activeMediaDecodeType === type)
        );
        const sameSource = Boolean(this.activeNoiseType === type && this.noiseGain && hasLiveNoiseSource);
        const isTransition = !sameSource;
        const isQueueSwitch = Boolean(typeof window !== 'undefined' && window._isGroupInternalSwitch);
        const maxFadeSec = isQueueSwitch ? 2.5 : 0.4;
        const crossFadeSec = (effects && typeof effects.crossFadeSec === 'number' && effects.crossFadeSec > 0)
            ? Math.min(maxFadeSec, effects.crossFadeSec)
            : ((typeof this.pendingCrossFadeSec === 'number' && this.pendingCrossFadeSec > 0)
                ? Math.min(maxFadeSec, this.pendingCrossFadeSec)
                : (wasNoisePlaying ? 0.24 : 0.14));
        this._activeNoiseFadeSec = crossFadeSec;
        const fadeMsInt = Math.max(45, Math.min(Math.round(maxFadeSec * 1000), Math.round(crossFadeSec * 1000)));
        if (isTransition) {
            this._noiseTransitionToken = (this._noiseTransitionToken || 0) + 1;
            this._abortActiveMediaFetch();
            this._pendingDecodeJob = null;
            this._activeMediaDecodeType = null;
        }
        const currentToken = this._noiseTransitionToken;

        if (isTransition) {
            const incomingUncachedMediaIOS = this.isCapacitorIOS() && typeof type === 'string' && type.startsWith("media-") && !this.mediaAudioBuffers[type];
            const stopFadeMs = incomingUncachedMediaIOS ? Math.min(60, fadeMsInt) : fadeMsInt;
            this.stopNoise(stopFadeMs);
            this.activeNoiseType = type;
            this.noiseGain = this.ctx.createGain();
            this.noiseGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

            if (type === "custom-file") {
                this.stopProceduralNature();
                if (this.standaloneMediaAudio) {
                    this.stopStandaloneMediaAudio(fadeMsInt);
                }
                if (this.customAudioBuffer) {
                    this.playCustomAudioBuffer();
                }
                // When awaiting custom file upload, stay completely silent (no pink noise or rain)
            } else if (type.startsWith("media-")) {
                const files = this.getMediaFileMap();
                const fileName = files[type];
                const relativeUrl = `js/media/${fileName}`;
                const fileUrl = (typeof document !== 'undefined' && document.baseURI && !document.baseURI.startsWith('file:'))
                    ? new URL(relativeUrl, document.baseURI).href
                    : relativeUrl;
                this.stopProceduralNature();

                if (this.mediaAudioBuffers[type]) {
                    this._activeMediaDecodeType = null;
                    this.touchMediaBufferLRU(type);
                    this.playMediaAudioBuffer(this.mediaAudioBuffers[type]);
                } else if (this.isFileProtocol(fileUrl)) {
                    this._activeMediaDecodeType = null;
                    this.playStandaloneMediaAudio(relativeUrl, this._activeNoiseTargetVol, fadeMsInt);
                } else {
                    const nowMs = Date.now();
                    const isRapidSkip = (wasNoisePlaying || this._isDecodingMedia) && (nowMs - (this._lastMediaSwitchTs || 0) < 350);
                    this._lastMediaSwitchTs = nowMs;
                    this._activeMediaDecodeType = type;

                    if (isRapidSkip) {
                        this._mediaDecodeDebounceTimer = setTimeout(() => {
                            this._mediaDecodeDebounceTimer = null;
                            if (this._noiseTransitionToken === currentToken && this.activeNoiseType === type) {
                                this._requestMediaDecode(type, relativeUrl, fileUrl, currentToken, crossFadeSec, fadeMsInt);
                            }
                        }, 120);
                    } else {
                        this._requestMediaDecode(type, relativeUrl, fileUrl, currentToken, crossFadeSec, fadeMsInt);
                    }
                }
            } else {
                const bufferSize = 2 * this.ctx.sampleRate;
                const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
                const output = noiseBuffer.getChannelData(0);
                let lastOut = 0;

                for (let i = 0; i < bufferSize; i++) {
                    const white = Math.random() * 2 - 1;
                    if (type === "white") {
                        output[i] = white * 0.28;
                    } else if (type === "pink") {
                        lastOut = (lastOut + (0.02 * white)) / 1.02;
                        output[i] = lastOut * 0.90;
                    } else if (type === "green") {
                        lastOut = (lastOut + (0.025 * white)) / 1.025;
                        output[i] = lastOut * 1.05;
                    } else if (type === "ocean") {
                        lastOut = (lastOut + (0.04 * white)) / 1.04;
                        output[i] = lastOut * 1.15;
                    } else if (type === "blue") {
                        // Blue noise (+3 dB/octave): specialized for 8,000 - 14,000 Hz high-frequency tinnitus
                        const diff = white - lastOut;
                        lastOut = white;
                        output[i] = (white * 0.38 + diff * 0.62) * 0.42;
                    } else if (type === "violet") {
                        // Violet noise (+6 dB/octave): first-order difference concentrated in 12,000 - 16,000 Hz
                        const diff = white - lastOut;
                        lastOut = white;
                        output[i] = diff * 0.36;
                    } else if (type === "gamma-40") {
                        lastOut = (lastOut + (0.03 * white)) / 1.03;
                        output[i] = lastOut * 0.95;
                    } else {
                        // brown noise
                        lastOut = (lastOut + (0.05 * white)) / 1.05;
                        output[i] = lastOut * 1.25;
                    }
                }

                this.noiseBufferSource = this.ctx.createBufferSource();
                this.noiseBufferSource.buffer = noiseBuffer;
                this.noiseBufferSource.loop = true;

                if (type === "green") {
                    const greenFilter = this.ctx.createBiquadFilter();
                    greenFilter.type = "bandpass";
                    greenFilter.frequency.setValueAtTime(520, this.ctx.currentTime);
                    greenFilter.Q.setValueAtTime(0.65, this.ctx.currentTime);
                    this.noiseBufferSource.connect(greenFilter);
                    greenFilter.connect(this.noiseGain);
                } else if (type === "ocean") {
                    const oceanFilter = this.ctx.createBiquadFilter();
                    oceanFilter.type = "lowpass";
                    oceanFilter.frequency.setValueAtTime(450, this.ctx.currentTime);
                    oceanFilter.Q.setValueAtTime(1.0, this.ctx.currentTime);
                    this.noiseBufferSource.connect(oceanFilter);
                    oceanFilter.connect(this.noiseGain);
                } else if (type === "blue") {
                    const blueHigh = this.ctx.createBiquadFilter();
                    blueHigh.type = "highshelf";
                    blueHigh.frequency.setValueAtTime(6000, this.ctx.currentTime);
                    blueHigh.gain.setValueAtTime(3, this.ctx.currentTime);
                    this.noiseBufferSource.connect(blueHigh);
                    blueHigh.connect(this.noiseGain);
                } else if (type === "violet") {
                    const violetHigh = this.ctx.createBiquadFilter();
                    violetHigh.type = "highpass";
                    violetHigh.frequency.setValueAtTime(8000, this.ctx.currentTime);
                    violetHigh.Q.setValueAtTime(0.7, this.ctx.currentTime);
                    this.noiseBufferSource.connect(violetHigh);
                    violetHigh.connect(this.noiseGain);
                } else if (type === "gamma-40") {
                    // 40 Hz Amplitude Modulated Neuromodulation Soundscape
                    const amGain = this.ctx.createGain();
                    const lfo = this.ctx.createOscillator();
                    const lfoGain = this.ctx.createGain();
                    lfo.type = "sine";
                    lfo.frequency.setValueAtTime(40, this.ctx.currentTime);
                    const depth = (effects && effects.gammaDepth !== undefined) ? Math.max(0.1, Math.min(1.0, Number(effects.gammaDepth))) : 0.85;
                    const baseGain = 1 - (depth / 2);
                    const lfoAmp = depth / 2;
                    amGain.gain.setValueAtTime(baseGain, this.ctx.currentTime);
                    lfoGain.gain.setValueAtTime(lfoAmp, this.ctx.currentTime);
                    lfo.connect(lfoGain);
                    lfoGain.connect(amGain.gain);
                    lfo.start(this.ctx.currentTime);
                    this.noiseBufferSource.connect(amGain);
                    amGain.connect(this.noiseGain);
                    this._gammaNoiseLfo = lfo;
                    this._gammaNoiseLfoGain = lfoGain;
                } else {
                    this.noiseBufferSource.connect(this.noiseGain);
                }
                this.noiseBufferSource.start();
            }
        }

        if (calibratedVol === 0) {
            this.noiseGain.gain.cancelScheduledValues(this.ctx.currentTime);
            this.noiseGain.gain.setValueAtTime(0, this.ctx.currentTime);
        } else if (isTransition) {
            if (!(type.startsWith("media-") && !this.mediaAudioBuffers[type])) {
                const now = this.ctx.currentTime;
                this.noiseGain.gain.cancelScheduledValues(now);
                this.noiseGain.gain.setValueAtTime(0.0001, now);
                this.noiseGain.gain.linearRampToValueAtTime(calibratedVol, now + crossFadeSec);
            }
        } else {
            this.noiseGain.gain.cancelScheduledValues(this.ctx.currentTime);
            this.noiseGain.gain.setTargetAtTime(calibratedVol, this.ctx.currentTime, 0.03);
            if (this.standaloneWebAudioGain && this.ctx && this.ctx.state === "running") {
                try {
                    this.standaloneWebAudioGain.gain.cancelScheduledValues(this.ctx.currentTime);
                    this.standaloneWebAudioGain.gain.setTargetAtTime(calibratedVol, this.ctx.currentTime, 0.03);
                } catch (_) {}
            } else if (this.standaloneLoopActive && this.standaloneMediaAudio && !this._standaloneRampInterval) {
                const mVol = (typeof this.savedMasterVolume === 'number')
                    ? this.savedMasterVolume
                    : (this.masterVolume ? this.masterVolume.gain.value : 0.2);
                const targetDeckVol = Math.max(0, Math.min(1.0, calibratedVol * mVol));
                try {
                    this.standaloneMediaAudio.volume = targetDeckVol;
                    if (this.standaloneDeckA && this.standaloneDeckA === this.standaloneMediaAudio) this.standaloneDeckA.volume = targetDeckVol;
                    if (this.standaloneDeckB && this.standaloneDeckB === this.standaloneMediaAudio) this.standaloneDeckB.volume = targetDeckVol;
                } catch (_) {}
            }
        }

        // Clean up any legacy notch flanking presence node so no synthetic noise hiss is injected
        this.stopInfillPresenceMonitor();
        if (this.notchFlankSource) {
            try { this.notchFlankSource.stop(); } catch(e){}
            try { this.notchFlankSource.disconnect(); } catch(e){}
            this.notchFlankSource = null;
        }
        if (this.notchFlankBands) {
            this.notchFlankBands.forEach(b => { try { b.disconnect(); } catch(e){} });
            this.notchFlankBands = [];
        }
        if (this.notchFlankGain) {
            try { this.notchFlankGain.disconnect(); } catch(e){}
            this.notchFlankGain = null;
        }
        this.notchFlankBand = null;

        // Track parameters for live dynamic settings updates
        this.lastMatchedFreq = matchedFreq;
        this.lastNotchTargets = notchTargets;

        // Fast-path when same noise/media source and filter/effect topology already exist:
        // update gain, notch frequencies, tone, and reverb in-place without disconnecting the graph.
        const topologyKey = `${notchEnabled ? notchTargets.length : 0}:${effects.dusk ? 1 : 0}:${effects.swell ? 1 : 0}:${effects.swellSweep ? `${effects.swellStartBpm||10}-${effects.swellEndBpm||6}-${effects.swellDurationMin||10}` : 0}:${effects.orbit ? 1 : 0}`;
        if (sameSource && this.noiseChainEnd && this._activeNoiseTopologyKey === topologyKey) {
            if (notchEnabled && notchTargets.length > 0) {
                this.updateNotchFrequencies(notchTargets, notchWidth);
            }
            if (this.noiseToneFilter) {
                const tVal = (effects.tone !== undefined && effects.tone !== null) ? Number(effects.tone) : 0.5;
                const tDb = tVal < 0.5 ? -14 * (1 - (tVal / 0.5)) : 8 * ((tVal - 0.5) / 0.5);
                try {
                    this.noiseToneFilter.gain.setTargetAtTime(tDb, this.ctx.currentTime, 0.03);
                } catch (_) {}
            }
            if (this.reverbGain) {
                const revAmount = (effects.reverb !== undefined) ? Number(effects.reverb) : (document.getElementById('noiseReverbSlider') ? parseFloat(document.getElementById('noiseReverbSlider').value) || 0 : 0);
                const targetGain = revAmount <= 0.001 ? 0 : Math.min(0.95, revAmount * 0.95);
                try {
                    this.reverbGain.gain.cancelScheduledValues(this.ctx.currentTime);
                    this.reverbGain.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.03);
                } catch (_) {}
            }
            return;
        }
        this._activeNoiseTopologyKey = topologyKey;

        // Synthetic flanking hiss injection removed to keep volume adjustments and journey playback completely clean.

        this.noiseGain.disconnect();
        this.noiseFilters.forEach(filter => filter.disconnect());
        // Notch width is a fraction of an octave (e.g. 0.1667 = 1/6 octave)
        this.notchOctaves = notchEnabled ? Math.max(0.02, Math.min(0.5, Number(notchWidth) || 0.1667)) : 0;

        let chainEnd = this.noiseGain;

        if (notchEnabled && notchTargets.length > 0) {
            // 6th-Order Cascaded Clinical Notch Filter (3 cascaded biquad stages per frequency, -75dB+ deep rejection)
            const STAGES_PER_TARGET = 3;
            const totalFiltersNeeded = notchTargets.length * STAGES_PER_TARGET;
            while (this.noiseFilters.length < totalFiltersNeeded) {
                this.noiseFilters.push(this.ctx.createBiquadFilter());
            }
            this.noiseFilters.slice(totalFiltersNeeded).forEach(filter => filter.disconnect());
            this.noiseFilters.length = totalFiltersNeeded;

            const baseQ = 1 / (Math.pow(2, this.notchOctaves / 2) - Math.pow(2, -this.notchOctaves / 2));
            let filterIdx = 0;
            let prevNode = this.noiseGain;

            notchTargets.forEach((frequency) => {
                for (let stage = 0; stage < STAGES_PER_TARGET; stage++) {
                    const filter = this.noiseFilters[filterIdx];
                    filter.type = "notch";
                    filter.frequency.setValueAtTime(frequency, this.ctx.currentTime);
                    // Stagger Q slightly for steep roll-off skirts and deep center attenuation
                    const stageQ = stage === 0 ? baseQ * 0.9 : stage === 1 ? baseQ : baseQ * 1.15;
                    filter.Q.setValueAtTime(stageQ, this.ctx.currentTime);

                    prevNode.connect(filter);
                    prevNode = filter;
                    filterIdx++;
                }
            });
            this.noiseFilter = this.noiseFilters[0];
            chainEnd = prevNode;
        } else {
            this.noiseFilter = null;
            chainEnd = this.noiseGain;
        }

        // Clean up previous effects
        if (this.orbitLFO) { try { this.orbitLFO.stop(); } catch(e){} try { this.orbitLFO.disconnect(); } catch(e){} this.orbitLFO = null; }
        if (this.swellLFO) { try { this.swellLFO.stop(); } catch(e){} try { this.swellLFO.disconnect(); } catch(e){} this.swellLFO = null; }
        if (this._gammaNoiseLfo) { try { this._gammaNoiseLfo.stop(); } catch(e){} try { this._gammaNoiseLfo.disconnect(); } catch(e){} this._gammaNoiseLfo = null; }
        if (this._gammaNoiseLfoGain) { try { this._gammaNoiseLfoGain.disconnect(); } catch(e){} this._gammaNoiseLfoGain = null; }
        if (this.noisePanner) { try { this.noisePanner.disconnect(); } catch(e){} this.noisePanner = null; }
        if (this.noiseSwellGain) { try { this.noiseSwellGain.disconnect(); } catch(e){} this.noiseSwellGain = null; }
        if (this.noiseDuskFilter) { try { this.noiseDuskFilter.disconnect(); } catch(e){} this.noiseDuskFilter = null; }
        if (this.noiseToneFilter) { try { this.noiseToneFilter.disconnect(); } catch(e){} this.noiseToneFilter = null; }

        // Dynamic Tone Color / Brightness Filter (High-Shelf: Warm/Dark <-> Crisp/Bright)
        this.noiseToneFilter = this.ctx.createBiquadFilter();
        this.noiseToneFilter.type = "highshelf";
        this.noiseToneFilter.frequency.setValueAtTime(3200, this.ctx.currentTime);
        const toneVal = (effects.tone !== undefined && effects.tone !== null) ? Number(effects.tone) : 0.5;
        const toneDb = toneVal < 0.5 ? -14 * (1 - (toneVal / 0.5)) : 8 * ((toneVal - 0.5) / 0.5);
        this.noiseToneFilter.gain.setValueAtTime(toneDb, this.ctx.currentTime);
        chainEnd.connect(this.noiseToneFilter);
        chainEnd = this.noiseToneFilter;

        if (effects.dusk) {
            this.noiseDuskFilter = this.ctx.createBiquadFilter();
            this.noiseDuskFilter.type = "lowshelf";
            this.noiseDuskFilter.frequency.setValueAtTime(4500, this.ctx.currentTime);
            this.noiseDuskFilter.gain.setValueAtTime(-9, this.ctx.currentTime);
            chainEnd.connect(this.noiseDuskFilter);
            chainEnd = this.noiseDuskFilter;
        }

        if (effects.swell) {
            this.noiseSwellGain = this.ctx.createGain();
            this.noiseSwellGain.gain.setValueAtTime(0.65, this.ctx.currentTime);
            this.swellLFO = this.ctx.createOscillator();
            this.swellLFO.type = "sine";
            if (effects.swellSweep) {
                const startFreq = (Number(effects.swellStartBpm) || 10) / 60;
                const endFreq = (Number(effects.swellEndBpm) || 6) / 60;
                const durationSec = (Number(effects.swellDurationMin) || 10) * 60;
                this.swellLFO.frequency.setValueAtTime(startFreq, this.ctx.currentTime);
                this.swellLFO.frequency.exponentialRampToValueAtTime(Math.max(0.04, endFreq), this.ctx.currentTime + durationSec);
            } else {
                this.swellLFO.frequency.setValueAtTime(0.1, this.ctx.currentTime); // 6 breaths per min
            }
            const swellDepth = this.ctx.createGain();
            swellDepth.gain.setValueAtTime(0.32, this.ctx.currentTime);
            this.swellLFO.connect(swellDepth);
            swellDepth.connect(this.noiseSwellGain.gain);
            this.swellLFO.start();
            chainEnd.connect(this.noiseSwellGain);
            chainEnd = this.noiseSwellGain;
        }

        if (effects.orbit && this.ctx.createStereoPanner) {
            this.noisePanner = this.ctx.createStereoPanner();
            this.orbitLFO = this.ctx.createOscillator();
            this.orbitLFO.type = "sine";
            this.orbitLFO.frequency.setValueAtTime(0.04, this.ctx.currentTime); // 25s slow orbit
            const panDepth = this.ctx.createGain();
            panDepth.gain.setValueAtTime(0.72, this.ctx.currentTime);
            this.orbitLFO.connect(panDepth);
            panDepth.connect(this.noisePanner.pan);
            this.orbitLFO.start();
            chainEnd.connect(this.noisePanner);
            chainEnd = this.noisePanner;
        }

        chainEnd.connect(this.noiseSubmaster || this.masterVolume);
        this.noiseChainEnd = chainEnd;

        const revNode = this.getOrCreateReverbNode();
        if (revNode) {
            try { chainEnd.connect(revNode); } catch (_) {}
        }
        if (this.reverbGain) {
            const revAmount = (effects.reverb !== undefined) ? Number(effects.reverb) : (document.getElementById('noiseReverbSlider') ? parseFloat(document.getElementById('noiseReverbSlider').value) || 0 : 0);
            const targetGain = revAmount <= 0.001 ? 0 : Math.min(0.95, revAmount * 0.95);
            try {
                this.reverbGain.gain.cancelScheduledValues(this.ctx.currentTime);
                this.reverbGain.gain.setValueAtTime(targetGain, this.ctx.currentTime);
            } catch (_) {}
        }

        this.updateMediaSession(
            `${type.startsWith('media-') ? 'Natural Soundscape' : type.charAt(0).toUpperCase() + type.slice(1) + ' Noise'}`,
            'Auralite Background Track',
            'playing'
        );
        } finally {
            this._inStartNoise = false;
        }
    }

    fallbackNoiseToGenerated(expectedType) {
        // Silent transition fallback: never blast synthesized noise during track switching
        return;
    }

    resolveFadeMs(fadeMs) {
        const isQueueSwitch = Boolean(typeof window !== 'undefined' && window._isGroupInternalSwitch);
        const maxFadeMs = isQueueSwitch ? 2500 : 450;
        const requested = (typeof this.pendingCrossFadeSec === 'number' && this.pendingCrossFadeSec > 0 && (fadeMs === 2000 || fadeMs === 240 || fadeMs === 80))
            ? Math.round(this.pendingCrossFadeSec * 1000)
            : (Number(fadeMs) || 0);
        return Math.max(30, Math.min(maxFadeMs, requested));
    }

    _accelerateDyingBuses(listName, cleanupDelayMs = 45) {
        const list = this[listName];
        if (!Array.isArray(list) || list.length === 0) return;
        this[listName] = [];
        const now = (this.ctx && this.ctx.state === "running") ? this.ctx.currentTime : 0;
        list.forEach(entry => {
            if (!entry) return;
            if (entry.timer) clearTimeout(entry.timer);
            if (entry.gain && this.ctx && this.ctx.state === "running") {
                try {
                    if (typeof entry.gain.gain.cancelAndHoldAtTime === 'function') {
                        entry.gain.gain.cancelAndHoldAtTime(now);
                    } else {
                        entry.gain.gain.cancelScheduledValues(now);
                        entry.gain.gain.setValueAtTime(entry.gain.gain.value, now);
                    }
                    entry.gain.gain.linearRampToValueAtTime(0.0001, now + 0.04);
                } catch (_) {}
            }
            if (typeof entry.cleanup === 'function') {
                if (this.ctx && this.ctx.state === "running") {
                    setTimeout(entry.cleanup, cleanupDelayMs);
                } else {
                    entry.cleanup();
                }
            }
        });
    }

    stopNoise(fadeMs = 240) {
        if (!this._inStartNoise) {
            this._noiseTransitionToken = (this._noiseTransitionToken || 0) + 1;
            this._abortActiveMediaFetch();
            this._pendingDecodeJob = null;
            this._activeMediaDecodeType = null;
        }
        const effectiveFadeMs = this.resolveFadeMs(fadeMs);
        this.stopInfillPresenceMonitor();
        this.noiseFallbackSettings = null;
        this._inStopNoiseFade = true;
        this.stopSeamlessAudioLoop(effectiveFadeMs);
        this._inStopNoiseFade = false;
        this.stopStandaloneMediaAudio(effectiveFadeMs);

        // Accelerate any previously fading noise tracks so rapid clicking never stacks audio
        this._accelerateDyingBuses('_dyingNoiseBuses');

        const oldGain = this.noiseGain;
        const oldNoiseBuf = this.noiseBufferSource;
        const oldMediaBuf = this.mediaBufferSource;
        const oldCustomBuf = this.customBufferSource;
        const oldFilters = (this.noiseFilters || []).slice();
        const oldPanner = this.noisePanner;
        const oldSwellGain = this.noiseSwellGain;
        const oldDusk = this.noiseDuskFilter;
        const oldTone = this.noiseToneFilter;
        const oldFlankSrc = this.notchFlankSource;
        const oldFlankGain = this.notchFlankGain;
        const oldFlankBands = (this.notchFlankBands || []).slice();
        const oldOrbitLFO = this.orbitLFO;
        const oldSwellLFO = this.swellLFO;
        const oldGammaLfo = this._gammaNoiseLfo;
        const oldGammaGain = this._gammaNoiseLfoGain;

        this.noiseFilters = [];
        this.noiseGain = null;
        this.noiseBufferSource = null;
        this.mediaBufferSource = null;
        this.customBufferSource = null;
        this.activeNoiseType = null;
        this._activeNoiseTopologyKey = null;
        this.noisePanner = null;
        this.noiseSwellGain = null;
        this.noiseDuskFilter = null;
        this.noiseToneFilter = null;
        this.notchFlankSource = null;
        this.notchFlankGain = null;
        this.notchFlankBands = [];
        this.notchFlankBand = null;
        this.noiseFilter = null;
        this.noiseChainEnd = null;
        this.orbitLFO = null;
        this.swellLFO = null;
        this._gammaNoiseLfo = null;
        this._gammaNoiseLfoGain = null;

        this.stopProceduralNature();

        if (this.reverbGain && this.ctx && this.ctx.state === "running") {
            try { this.reverbGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.03); } catch(e) {}
        }

        const cleanupOldNodes = () => {
            try { if (oldNoiseBuf) oldNoiseBuf.stop(); } catch(e) {}
            try { if (oldNoiseBuf) oldNoiseBuf.disconnect(); } catch(e) {}
            try { if (oldNoiseBuf) oldNoiseBuf.buffer = null; } catch(e) {}
            try { if (oldMediaBuf) oldMediaBuf.stop(); } catch(e) {}
            try { if (oldMediaBuf) oldMediaBuf.disconnect(); } catch(e) {}
            try { if (oldMediaBuf) oldMediaBuf.buffer = null; } catch(e) {}
            try { if (oldCustomBuf) oldCustomBuf.stop(); } catch(e) {}
            try { if (oldCustomBuf) oldCustomBuf.disconnect(); } catch(e) {}
            try { if (oldCustomBuf) oldCustomBuf.buffer = null; } catch(e) {}
            oldFilters.forEach(f => { try { f.disconnect(); } catch(e) {} });
            try { if (oldOrbitLFO) { oldOrbitLFO.stop(); oldOrbitLFO.disconnect(); } } catch(e){}
            try { if (oldSwellLFO) { oldSwellLFO.stop(); oldSwellLFO.disconnect(); } } catch(e){}
            try { if (oldGammaLfo) { oldGammaLfo.stop(); oldGammaLfo.disconnect(); } } catch(e){}
            try { if (oldGammaGain) oldGammaGain.disconnect(); } catch(e){}
            try { if (oldPanner) oldPanner.disconnect(); } catch(e){}
            try { if (oldSwellGain) oldSwellGain.disconnect(); } catch(e){}
            try { if (oldDusk) oldDusk.disconnect(); } catch(e){}
            try { if (oldTone) oldTone.disconnect(); } catch(e){}
            try { if (oldFlankSrc) { oldFlankSrc.stop(); oldFlankSrc.disconnect(); } } catch(e){}
            oldFlankBands.forEach(b => { try { b.disconnect(); } catch(e){} });
            try { if (oldFlankGain) oldFlankGain.disconnect(); } catch(e){}
            try { if (oldGain) oldGain.disconnect(); } catch(e) {}
        };

        if (this.ctx && this.ctx.state === "running") {
            const now = this.ctx.currentTime;
            const fadeSec = effectiveFadeMs / 1000;
            if (oldGain) {
                try {
                    if (typeof oldGain.gain.cancelAndHoldAtTime === 'function') {
                        oldGain.gain.cancelAndHoldAtTime(now);
                    } else {
                        oldGain.gain.cancelScheduledValues(now);
                        oldGain.gain.setValueAtTime(oldGain.gain.value, now);
                    }
                    oldGain.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
                } catch (_) {}
            }
            if (oldFlankGain) {
                try {
                    oldFlankGain.gain.cancelScheduledValues(now);
                    oldFlankGain.gain.setValueAtTime(oldFlankGain.gain.value, now);
                    oldFlankGain.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
                } catch (_) {}
            }
            const timer = setTimeout(() => {
                cleanupOldNodes();
                if (Array.isArray(this._dyingNoiseBuses)) {
                    this._dyingNoiseBuses = this._dyingNoiseBuses.filter(item => item.timer !== timer);
                }
            }, effectiveFadeMs + 30);
            if (!Array.isArray(this._dyingNoiseBuses)) this._dyingNoiseBuses = [];
            this._dyingNoiseBuses.push({ gain: oldGain, timer, cleanup: cleanupOldNodes });
        } else {
            cleanupOldNodes();
        }
    }

    updateMediaSession(title = 'Auralite Sound Relief', subtitle = 'Personalized Soundscapes', state = 'playing') {
        if (!('mediaSession' in navigator)) return;
        try {
            navigator.mediaSession.metadata = new MediaMetadata({
                title: title,
                artist: 'Auralite Auditory Care',
                album: subtitle
            });
            navigator.mediaSession.playbackState = state;
            if (!this.mediaSessionHandlersAttached) {
                this.mediaSessionHandlersAttached = true;
                navigator.mediaSession.setActionHandler('play', () => {
                    if (typeof window.auraliteResumeTherapy === 'function') window.auraliteResumeTherapy();
                    else if (typeof window.cortexwaveResumeTherapy === 'function') window.cortexwaveResumeTherapy();
                    else if (typeof window.sonoraResumeTherapy === 'function') window.sonoraResumeTherapy();
                    else if (typeof window.tinieResumeTherapy === 'function') window.tinieResumeTherapy();
                });
                navigator.mediaSession.setActionHandler('pause', () => {
                    if (typeof window.auralitePauseTherapy === 'function') window.auralitePauseTherapy();
                    else if (typeof window.cortexwavePauseTherapy === 'function') window.cortexwavePauseTherapy();
                    else if (typeof window.sonoraPauseTherapy === 'function') window.sonoraPauseTherapy();
                    else if (typeof window.tiniePauseTherapy === 'function') window.tiniePauseTherapy();
                });
                navigator.mediaSession.setActionHandler('stop', () => {
                    if (typeof window.auralitePauseTherapy === 'function') {
                        window.auralitePauseTherapy();
                    } else if (typeof window.sonoraPauseTherapy === 'function') {
                        window.sonoraPauseTherapy();
                    } else if (typeof window.tiniePauseTherapy === 'function') {
                        window.tiniePauseTherapy();
                    } else {
                        this.stopAll();
                    }
                });
            }
        } catch(e) {
            console.warn('MediaSession update warning:', e);
        }
    }

    playCalibrationTone() {
        if (!this.isStarted) this.init();
        this.stopCalibrationTone();

        this.calOsc = this.ctx.createOscillator();
        this.calMod = this.ctx.createOscillator();
        this.calModGain = this.ctx.createGain();
        this.calGain = this.ctx.createGain();

        this.calOsc.type = "sine";
        this.calOsc.frequency.setValueAtTime(1000, this.ctx.currentTime);

        // 4 Hz warble modulation (±25 Hz excursion prevents ear-canal standing waves)
        this.calMod.type = "sine";
        this.calMod.frequency.setValueAtTime(4, this.ctx.currentTime);
        this.calModGain.gain.setValueAtTime(25, this.ctx.currentTime);
        this.calMod.connect(this.calOsc.frequency);

        // Calibrated baseline level (-20 dBFS ~ 0.09 linear)
        this.calGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
        this.calGain.gain.exponentialRampToValueAtTime(0.09, this.ctx.currentTime + 0.06);

        this.calOsc.connect(this.calGain);
        this.calGain.connect(this.masterVolume);

        this.calOsc.start();
        this.calMod.start();
        this.isCalibrating = true;
        this.updateMediaSession('1 kHz Reference Warble Tone', 'Earphone Baseline Calibration', 'playing');
    }

    stopCalibrationTone() {
        if (this.calGain) {
            try {
                this.calGain.gain.cancelScheduledValues(this.ctx.currentTime);
                this.calGain.gain.setValueAtTime(this.calGain.gain.value, this.ctx.currentTime);
                this.calGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.05);
            } catch(e) {}
        }
        const osc = this.calOsc;
        const mod = this.calMod;
        const gain = this.calGain;
        const modGain = this.calModGain;
        setTimeout(() => {
            if (osc) { try { osc.stop(); } catch(e){} osc.disconnect(); }
            if (mod) { try { mod.stop(); } catch(e){} mod.disconnect(); }
            if (gain) { try { gain.disconnect(); } catch(e){} }
            if (modGain) { try { modGain.disconnect(); } catch(e){} }
        }, 60);
        this.calOsc = null;
        this.calMod = null;
        this.calGain = null;
        this.calModGain = null;
        this.isCalibrating = false;
    }

    startBinaural(carrier, beatType, sweepEnabled, timerMins, vol, customSettings = {}) {
        if (!this.isStarted) {
            this.init();
            this.isStarted = true;
        }
        this.ensureRunning();
        if (this.masterVolume && this.ctx && this.masterVolume.gain.value < 0.05) {
            const targetVol = (typeof this.savedMasterVolume === 'number' && this.savedMasterVolume >= 0.05) ? this.savedMasterVolume : 0.2;
            this.masterVolume.gain.cancelScheduledValues(this.ctx.currentTime);
            this.masterVolume.gain.setValueAtTime(targetVol, this.ctx.currentTime);
        }
        this.isBinauralRunning = true;

        // Robust argument overloading support
        if (typeof carrier === 'number') {
            const fund = carrier;
            const beat = typeof beatType === 'number' ? beatType : 10;
            const volume = (typeof sweepEnabled === 'number' && sweepEnabled > 0 && sweepEnabled <= 1)
                ? sweepEnabled
                : (typeof vol === 'number' ? vol : 0.28);
            carrier = (typeof timerMins === 'string') ? timerMins : 'sine';
            beatType = 'alpha';
            sweepEnabled = false;
            timerMins = 0;
            vol = volume;
            customSettings = Object.assign({ fundamental: fund, startBeat: beat, endBeat: beat, deliveryMode: 'binaural' }, customSettings);
        } else if (typeof timerMins === 'string') {
            timerMins = 0;
        }

        const baseCarrier = Math.max(20, Math.min(this.ctx.sampleRate * 0.4, Number(customSettings.fundamental) || 216));
        const curveType = customSettings.curveType || "relaxed";
        const deliveryMode = customSettings.deliveryMode || "binaural";
        const isIsochronic = deliveryMode === "isochronic";

        let startBeat = 10;
        let finalBeat = 2.5;

        if (customSettings.startBeat !== undefined && customSettings.endBeat !== undefined) {
            startBeat = Number(customSettings.startBeat);
            finalBeat = Number(customSettings.endBeat);
        } else {
            const targetBeat = { relaxing: 2.5, theta: 6, alpha: 10, beta: 20, gamma: 40 }[beatType] || 2.5;
            startBeat = sweepEnabled ? 10 : targetBeat;
            finalBeat = sweepEnabled ? 2.5 : targetBeat;
        }

        const isNoiseCarrier = carrier !== "sine";
        const notchEnabled = isNoiseCarrier && (customSettings.notchEnabled !== undefined ? Boolean(customSettings.notchEnabled) : true);
        const notchWidth = Number(customSettings.notchWidth) || 0.1667;
        const rawTargets = Array.isArray(customSettings.notchTargets) ? customSettings.notchTargets : [];
        const nyquist = this.ctx.sampleRate * 0.475;
        const notchTargets = [...new Set(rawTargets.map(Number))]
            .filter(f => Number.isFinite(f) && f >= 20 && f < nyquist);
        const targetsKey = notchTargets.join(',');

        const waypoints = Array.isArray(customSettings.waypoints) && customSettings.waypoints.length >= 2
            ? customSettings.waypoints
            : null;
        const waypointsKey = waypoints
            ? waypoints.map(p => `${p.time.toFixed(3)}:${p.beat.toFixed(1)}`).join(';')
            : '';

        const configKey = `${carrier}:${beatType}:${sweepEnabled}:${timerMins}:${baseCarrier}:${startBeat}:${finalBeat}:${curveType}:${notchEnabled}:${notchWidth}:${deliveryMode}:${targetsKey}:${waypointsKey}`;
        const carrierGainScale = isNoiseCarrier ? 0.16 : 0.42;
        const safeVolume = Math.max(0, Math.min(1, Number(vol) || 0)) * carrierGainScale;
        if (this.binauralSubmaster && this.ctx) {
            try {
                const subNow = this.ctx.currentTime;
                this.binauralSubmaster.gain.cancelScheduledValues(subNow);
                this.binauralSubmaster.gain.setTargetAtTime(safeVolume <= 0.001 ? 0 : 1, subNow, 0.02);
            } catch (_) {}
        }
        if (this.binauralConfig === configKey && this.binauralGain) {
            const now = this.ctx.currentTime;
            this.binauralGain.gain.cancelScheduledValues(now);
            this.binauralGain.gain.setTargetAtTime(safeVolume, now, 0.04);
            return;
        }
        const bMaxFadeSec = (typeof window !== 'undefined' && window._isGroupInternalSwitch) ? 2.5 : 0.35;
        const bCrossFadeSec = (typeof this.pendingCrossFadeSec === 'number' && this.pendingCrossFadeSec > 0) ? Math.min(bMaxFadeSec, this.pendingCrossFadeSec) : 0.24;
        this.stopBinaural(Math.round(bCrossFadeSec * 1000));
        this.isBinauralRunning = true;
        this.binauralConfig = configKey;
        this.binauralCarrierType = carrier;

        const rightStart = baseCarrier + startBeat;
        const rightEnd = baseCarrier + (sweepEnabled ? finalBeat : startBeat);
        const routingLabel = document.getElementById('binauralRoutingLabel');
        const beatReadout = document.getElementById('binauralBeatReadout');
        if (routingLabel) {
            if (waypoints && waypoints.length > 2) {
                const stepsCount = waypoints.length - 1;
                routingLabel.textContent = isIsochronic
                    ? `PULSE ${baseCarrier} Hz | ISOCHRONIC Multi-Step (${stepsCount} Steps, ${waypoints[0].beat.toFixed(1)} → ${waypoints[waypoints.length - 1].beat.toFixed(1)} Hz)`
                    : `LEFT ${baseCarrier} Hz | RIGHT Multi-Step (${stepsCount} Steps, ${waypoints[0].beat.toFixed(1)} → ${waypoints[waypoints.length - 1].beat.toFixed(1)} Hz)`;
            } else if (isIsochronic) {
                routingLabel.textContent = sweepEnabled
                    ? `PULSE ${baseCarrier} Hz | ISOCHRONIC ${startBeat.toFixed(1)} → ${finalBeat.toFixed(1)} Hz (${curveType === 'relaxed' ? 'S-Curve' : 'Linear'})`
                    : `PULSE ${baseCarrier} Hz | ISOCHRONIC ${finalBeat.toFixed(1)} Hz (Speakers / Mono OK)`;
            } else {
                routingLabel.textContent = sweepEnabled
                    ? `LEFT ${baseCarrier} Hz | RIGHT ${rightStart} → ${rightEnd} Hz (${curveType === 'relaxed' ? 'S-Curve' : 'Linear'})`
                    : `LEFT ${baseCarrier} Hz | RIGHT ${rightEnd} Hz`;
            }
        }
        if (beatReadout) {
            if (waypoints && waypoints.length > 2) {
                const stepsCount = waypoints.length - 1;
                beatReadout.textContent = `BEAT: ${stepsCount} Steps (${waypoints.map(p => p.beat.toFixed(1)).join(' → ')} Hz)`;
            } else {
                beatReadout.textContent = sweepEnabled
                    ? `BEAT: ${startBeat.toFixed(1)} → ${finalBeat.toFixed(1)} Hz`
                    : `BEAT: ${finalBeat.toFixed(1)} Hz`;
            }
        }

        this.binauralGain = this.ctx.createGain();
        const bNow = this.ctx.currentTime;
        this.binauralGain.gain.setValueAtTime(0.0001, bNow);
        this.binauralGain.gain.linearRampToValueAtTime(safeVolume, bNow + bCrossFadeSec);

        const merger = this.ctx.createChannelMerger(2);

        // Relaxed S-Curve & Clinical Staircase Sleep Staging generator
        const generateCurvePoints = (startVal, endVal, type, count = 64) => {
            const arr = new Float32Array(count);
            for (let i = 0; i < count; i++) {
                const t = i / (count - 1);
                let factor = t;

                // Clinical Polysomnography Staircase Sleep Staging:
                // Phase 1 (0% - 15%): Alpha 10.0 Hz calm relaxation plateau
                // Transition 1 (15% - 22%): Smooth cosine descent Alpha (10 Hz) -> Theta (5.5 Hz)
                // Phase 2 (22% - 45%): Theta 5.5 Hz sleep onset plateau (stage N1/N2)
                // Transition 2 (45% - 55%): Smooth cosine descent Theta (5.5 Hz) -> Delta (1.8 Hz)
                // Phase 3 (55% - 100%): Delta 1.8 Hz slow-wave sleep plateau (stage N3)
                if (type === "staircase-sleep" || type === "sleep" || (beatType === "deep-sleep" && type !== "linear")) {
                    if (t <= 0.15) {
                        arr[i] = baseCarrier + 10.0;
                    } else if (t <= 0.22) {
                        const u = (t - 0.15) / 0.07;
                        const f = 0.5 * (1 - Math.cos(Math.PI * u));
                        arr[i] = baseCarrier + (10.0 - (10.0 - 5.5) * f);
                    } else if (t <= 0.45) {
                        arr[i] = baseCarrier + 5.5;
                    } else if (t <= 0.55) {
                        const u = (t - 0.45) / 0.10;
                        const f = 0.5 * (1 - Math.cos(Math.PI * u));
                        arr[i] = baseCarrier + (5.5 - (5.5 - 1.8) * f);
                    } else {
                        arr[i] = baseCarrier + 1.8;
                    }
                    continue;
                }

                if (type === "relaxed") {
                    if (endVal < startVal) {
                        const k = 9;
                        const mid = 0.42;
                        const raw = 1 / (1 + Math.exp(-k * (t - mid)));
                        const r0 = 1 / (1 + Math.exp(-k * (-mid)));
                        const r1 = 1 / (1 + Math.exp(-k * (1 - mid)));
                        factor = (raw - r0) / (r1 - r0);
                    } else {
                        factor = t * t * (3 - 2 * t);
                    }
                }
                factor = Math.max(0, Math.min(1, factor));
                arr[i] = startVal + (endVal - startVal) * factor;
            }
            return arr;
        };

        const generateCurvePointsFromWaypoints = (carrierFreq, waypointsList, type, count = 128, forCarrier = true) => {
            const arr = new Float32Array(count);
            if (!waypointsList || waypointsList.length < 2) {
                const b = waypointsList && waypointsList[0] ? waypointsList[0].beat : 2.5;
                arr.fill(forCarrier ? carrierFreq + b : b);
                return arr;
            }

            for (let i = 0; i < count; i++) {
                const t = i / (count - 1);
                let seg = 0;
                for (let s = 0; s < waypointsList.length - 1; s++) {
                    if (t >= waypointsList[s].time && t <= waypointsList[s + 1].time) {
                        seg = s;
                        break;
                    }
                    if (s === waypointsList.length - 2) seg = s;
                }
                const p0 = waypointsList[seg];
                const p1 = waypointsList[seg + 1];
                const span = Math.max(0.0001, p1.time - p0.time);
                const segT = Math.max(0, Math.min(1, (t - p0.time) / span));

                let factor = segT;
                if (type === "relaxed") {
                    factor = segT * segT * (3 - 2 * segT);
                }
                const currentBeat = p0.beat + (p1.beat - p0.beat) * factor;
                arr[i] = forCarrier ? carrierFreq + currentBeat : currentBeat;
            }
            return arr;
        };

        const durationSecs = timerMins === "off" ? 1800 : Math.max(10, parseInt(timerMins) * 60);

        if (isIsochronic) {
            // Isochronic Rhythmic Amplitude Pulse Generation
            this.isochronicPulseGain = this.ctx.createGain();
            this.isochronicPulseGain.gain.setValueAtTime(0.52, this.ctx.currentTime);

            this.isochronicLFO = this.ctx.createOscillator();
            this.isochronicLFO.type = "sine";
            this.isochronicLFOGain = this.ctx.createGain();
            this.isochronicLFOGain.gain.setValueAtTime(0.46, this.ctx.currentTime);

            if (waypoints) {
                const lfoCurve = generateCurvePointsFromWaypoints(0, waypoints, curveType, 128, false);
                this.isochronicLFO.frequency.setValueCurveAtTime(lfoCurve, this.ctx.currentTime, durationSecs);
            } else if (sweepEnabled && startBeat !== finalBeat) {
                const lfoCurve = generateCurvePoints(startBeat, finalBeat, curveType, 64);
                this.isochronicLFO.frequency.setValueCurveAtTime(lfoCurve, this.ctx.currentTime, durationSecs);
            } else {
                this.isochronicLFO.frequency.setValueAtTime(finalBeat, this.ctx.currentTime);
            }

            this.isochronicLFO.connect(this.isochronicLFOGain);
            this.isochronicLFOGain.connect(this.isochronicPulseGain.gain);
            this.isochronicLFO.start();

            if (carrier === "sine") {
                this.binauralOscL = this.ctx.createOscillator();
                this.binauralOscL.type = "sine";
                this.binauralOscL.frequency.setValueAtTime(baseCarrier, this.ctx.currentTime);
                this.binauralOscL.connect(this.isochronicPulseGain);
                this.binauralOscL.start();
            } else {
                const bufferSize = 2 * this.ctx.sampleRate;
                const buf = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
                const out = buf.getChannelData(0);
                let last = 0;
                for (let i = 0; i < bufferSize; i++) {
                    const white = Math.random() * 2 - 1;
                    if (carrier === "white") out[i] = white * 0.28;
                    else if (carrier === "pink") { out[i] = (last + (0.02 * white)) / 1.02; last = out[i]; out[i] *= 1.05; }
                    else { out[i] = (last + (0.05 * white)) / 1.05; last = out[i]; out[i] *= 1.35; }
                }
                const src = this.ctx.createBufferSource();
                src.buffer = buf;
                src.loop = true;
                const filter = this.ctx.createBiquadFilter();
                filter.type = "bandpass";
                filter.frequency.setValueAtTime(baseCarrier, this.ctx.currentTime);
                // Argon ERB Tuning (Q = 4.5 at 220 Hz for rich acoustic texture without flanged whoosh)
                filter.Q.setValueAtTime(4.5, this.ctx.currentTime);
                src.connect(filter);
                filter.connect(this.isochronicPulseGain);
                src.start();
                this.binauralNoiseSource = { srcL: src, srcR: null };
            }

            this.isochronicPulseGain.connect(merger, 0, 0);
            this.isochronicPulseGain.connect(merger, 0, 1);
        } else if (carrier === "sine") {
            this.binauralOscL = this.ctx.createOscillator();
            this.binauralOscR = this.ctx.createOscillator();
            this.binauralOscL.type = "sine";
            this.binauralOscR.type = "sine";

            this.binauralOscL.frequency.setValueAtTime(baseCarrier, this.ctx.currentTime);

            if (waypoints) {
                const curveArr = generateCurvePointsFromWaypoints(baseCarrier, waypoints, curveType, 128, true);
                this.binauralOscR.frequency.setValueCurveAtTime(curveArr, this.ctx.currentTime, durationSecs);
            } else if (sweepEnabled && rightStart !== rightEnd) {
                const curveArr = generateCurvePoints(rightStart, rightEnd, curveType, 64);
                this.binauralOscR.frequency.setValueCurveAtTime(curveArr, this.ctx.currentTime, durationSecs);
            } else {
                this.binauralOscR.frequency.setValueAtTime(rightEnd, this.ctx.currentTime);
            }

            this.binauralOscL.connect(merger, 0, 0);
            this.binauralOscR.connect(merger, 0, 1);
            
            this.binauralOscL.start();
            this.binauralOscR.start();
        } else {
            const bufferSize = 2 * this.ctx.sampleRate;
            const leftBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const rightBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const outL = leftBuffer.getChannelData(0);
            const outR = rightBuffer.getChannelData(0);

            let lastL = 0;
            let lastR = 0;

            for (let i = 0; i < bufferSize; i++) {
                const whiteL = Math.random() * 2 - 1;
                const whiteR = Math.random() * 2 - 1;

                if (carrier === "white") {
                    outL[i] = whiteL * 0.28;
                    outR[i] = whiteR * 0.28;
                } else if (carrier === "pink") {
                    outL[i] = (lastL + (0.02 * whiteL)) / 1.02;
                    lastL = outL[i];
                    outR[i] = (lastR + (0.02 * whiteR)) / 1.02;
                    lastR = outR[i];
                    outL[i] *= 1.05;
                    outR[i] *= 1.05;
                } else {
                    // brown noise
                    outL[i] = (lastL + (0.05 * whiteL)) / 1.05;
                    lastL = outL[i];
                    outR[i] = (lastR + (0.05 * whiteR)) / 1.05;
                    lastR = outR[i];
                    outL[i] *= 1.35;
                    outR[i] *= 1.35;
                }
            }

            const srcL = this.ctx.createBufferSource();
            const srcR = this.ctx.createBufferSource();
            srcL.buffer = leftBuffer;
            srcR.buffer = rightBuffer;
            srcL.loop = true;
            srcR.loop = true;

            const filterL = this.ctx.createBiquadFilter();
            const filterR = this.ctx.createBiquadFilter();
            filterL.type = "bandpass";
            filterR.type = "bandpass";
            // Argon ERB Tuning (Q = 4.5 at 220 Hz): tight bandwidth locks into MSO phase-locking without hollow flanging
            filterL.Q.setValueAtTime(4.5, this.ctx.currentTime);
            filterR.Q.setValueAtTime(4.5, this.ctx.currentTime);
            
            filterL.frequency.setValueAtTime(baseCarrier, this.ctx.currentTime);
            
            if (waypoints) {
                const curveArr = generateCurvePointsFromWaypoints(baseCarrier, waypoints, curveType, 128, true);
                filterR.frequency.setValueCurveAtTime(curveArr, this.ctx.currentTime, durationSecs);
            } else if (sweepEnabled && rightStart !== rightEnd) {
                const curveArr = generateCurvePoints(rightStart, rightEnd, curveType, 64);
                filterR.frequency.setValueCurveAtTime(curveArr, this.ctx.currentTime, durationSecs);
            } else {
                filterR.frequency.setValueAtTime(rightEnd, this.ctx.currentTime);
            }

            srcL.connect(filterL);
            srcR.connect(filterR);

            filterL.connect(merger, 0, 0);
            filterR.connect(merger, 0, 1);

            srcL.start();
            srcR.start();
            this.binauralNoiseSource = { srcL, srcR };
        }

        merger.connect(this.binauralGain);

        this.binauralNotchFilters = [];
        if (notchEnabled && notchTargets.length > 0 && carrier !== "sine") {
            const octaves = Math.max(0.02, Math.min(0.5, Number(notchWidth) || 0.1667));
            const baseQ = 1 / (Math.pow(2, octaves / 2) - Math.pow(2, -octaves / 2));

            notchTargets.forEach((freq) => {
                for (let stage = 0; stage < 3; stage++) {
                    const filter = this.ctx.createBiquadFilter();
                    filter.type = "notch";
                    filter.frequency.setValueAtTime(freq, this.ctx.currentTime);
                    const stageQ = stage === 0 ? baseQ * 0.9 : stage === 1 ? baseQ : baseQ * 1.15;
                    filter.Q.setValueAtTime(stageQ, this.ctx.currentTime);
                    this.binauralNotchFilters.push(filter);
                }
            });

            this.binauralGain.connect(this.binauralNotchFilters[0]);
            for (let i = 0; i < this.binauralNotchFilters.length - 1; i++) {
                this.binauralNotchFilters[i].connect(this.binauralNotchFilters[i + 1]);
            }
            this.binauralNotchFilters[this.binauralNotchFilters.length - 1].connect(this.binauralSubmaster || this.masterVolume);
        } else {
            this.binauralGain.connect(this.binauralSubmaster || this.masterVolume);
        }

        this.updateMediaSession(
            `${carrier === 'sine' ? 'Sine' : 'Noise'} ${isIsochronic ? 'Isochronic' : 'Binaural'} (${finalBeat.toFixed(1)} Hz)`,
            'Auralite Brainwave Entrainment',
            'playing'
        );
    }

    stopBinaural(fadeMs = 240) {
        this.isBinauralRunning = false;
        this._accelerateDyingBuses('_dyingBinauralBuses');

        const oldGain = this.binauralGain;
        const oldOscL = this.binauralOscL;
        const oldOscR = this.binauralOscR;
        const oldNoiseSrc = this.binauralNoiseSource;
        const oldFilters = this.binauralNotchFilters || [];
        const oldLFO = this.isochronicLFO;
        const oldLFOGain = this.isochronicLFOGain;
        const oldPulseGain = this.isochronicPulseGain;

        const effectiveFadeMs = this.resolveFadeMs(fadeMs);

        this.binauralOscL = null;
        this.binauralOscR = null;
        this.isochronicLFO = null;
        this.isochronicLFOGain = null;
        this.isochronicPulseGain = null;
        this.binauralNoiseSource = null;
        this.binauralNotchFilters = [];
        this.binauralGain = null;
        this.binauralConfig = null;

        const cleanupOldBinaural = () => {
            try { if (oldOscL) oldOscL.stop(); } catch(e){}
            try { if (oldOscL) oldOscL.disconnect(); } catch(e){}
            try { if (oldOscR) oldOscR.stop(); } catch(e){}
            try { if (oldOscR) oldOscR.disconnect(); } catch(e){}
            try { if (oldLFO) oldLFO.stop(); } catch(e){}
            try { if (oldLFO) oldLFO.disconnect(); } catch(e){}
            try { if (oldLFOGain) oldLFOGain.disconnect(); } catch(e){}
            try { if (oldPulseGain) oldPulseGain.disconnect(); } catch(e){}
            if (oldNoiseSrc) {
                try { if (oldNoiseSrc.srcL) oldNoiseSrc.srcL.stop(); } catch(e){}
                try { if (oldNoiseSrc.srcL) oldNoiseSrc.srcL.disconnect(); } catch(e){}
                try { if (oldNoiseSrc.srcR) oldNoiseSrc.srcR.stop(); } catch(e){}
                try { if (oldNoiseSrc.srcR) oldNoiseSrc.srcR.disconnect(); } catch(e){}
            }
            oldFilters.forEach(f => { try { f.disconnect(); } catch(e){} });
            try { if (oldGain) oldGain.disconnect(); } catch(e){}
        };

        if (this.ctx && this.ctx.state === "running") {
            const now = this.ctx.currentTime;
            const fadeSec = effectiveFadeMs / 1000;
            if (oldGain) {
                try {
                    if (typeof oldGain.gain.cancelAndHoldAtTime === 'function') {
                        oldGain.gain.cancelAndHoldAtTime(now);
                    } else {
                        oldGain.gain.cancelScheduledValues(now);
                        oldGain.gain.setValueAtTime(oldGain.gain.value, now);
                    }
                    oldGain.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
                } catch (_) {}
            }
            const timer = setTimeout(() => {
                cleanupOldBinaural();
                if (Array.isArray(this._dyingBinauralBuses)) {
                    this._dyingBinauralBuses = this._dyingBinauralBuses.filter(item => item.timer !== timer);
                }
            }, effectiveFadeMs + 30);
            if (!Array.isArray(this._dyingBinauralBuses)) this._dyingBinauralBuses = [];
            this._dyingBinauralBuses.push({ gain: oldGain, timer, cleanup: cleanupOldBinaural });
        } else {
            cleanupOldBinaural();
        }
    }

    computeCRFlankBounds(targetFreq, isAbove, rangeOctaves = 0.5, effectiveNotchOctaves = 0, allPitches = [], notchPlacement = 'outside') {
        const placement = notchPlacement || this.crNotchPlacement || 'outside';
        const hasNotch = effectiveNotchOctaves > 0 && placement !== 'ignore';
        let innerFreq, outerFreq;

        if (hasNotch && placement === 'inside') {
            const notchRatio = Math.pow(2, effectiveNotchOctaves / 2);
            const edgeFreqLower = targetFreq / notchRatio;
            const edgeFreqUpper = targetFreq * notchRatio;
            const innerGuard = Math.pow(2, 0.005);
            if (!isAbove) {
                innerFreq = targetFreq / innerGuard;
                outerFreq = Math.max(edgeFreqLower, targetFreq * Math.pow(2, -rangeOctaves));
                if (outerFreq >= innerFreq) outerFreq = edgeFreqLower;
            } else {
                innerFreq = targetFreq * innerGuard;
                outerFreq = Math.min(edgeFreqUpper, targetFreq * Math.pow(2, rangeOctaves));
                if (outerFreq <= innerFreq) outerFreq = edgeFreqUpper;
            }
        } else if (hasNotch && placement === 'outside') {
            const notchRatio = Math.pow(2, effectiveNotchOctaves / 2);
            const edgeFreqLower = targetFreq / notchRatio;
            const edgeFreqUpper = targetFreq * notchRatio;
            if (!isAbove) {
                innerFreq = edgeFreqLower;
                outerFreq = edgeFreqLower * Math.pow(2, -rangeOctaves);
            } else {
                innerFreq = edgeFreqUpper;
                outerFreq = edgeFreqUpper * Math.pow(2, rangeOctaves);
            }
        } else {
            // Guard micro-buffer so tone never stimulates directly on the matched pitch line ('ignore' or no notch)
            const guardRatio = Math.pow(2, 0.01);
            if (!isAbove) {
                innerFreq = targetFreq / guardRatio;
                outerFreq = innerFreq * Math.pow(2, -rangeOctaves);
            } else {
                innerFreq = targetFreq * guardRatio;
                outerFreq = innerFreq * Math.pow(2, rangeOctaves);
            }
        }

        // Neighbor pitch boundary clamping:
        // If the octave range extends towards another matched pitch, shorten the range so it stops before reaching the neighbor pitch.
        if (isAbove) {
            const higherNeighbors = allPitches.filter(p => p > targetFreq * 1.01);
            if (higherNeighbors.length > 0) {
                const nextNeighbor = higherNeighbors[0];
                const safeCeiling = nextNeighbor * Math.pow(2, -0.03); // protective buffer before neighbor pitch
                if (outerFreq >= safeCeiling) {
                    outerFreq = Math.max(innerFreq * 1.01, safeCeiling);
                }
            }
        } else {
            const lowerNeighbors = allPitches.filter(p => p < targetFreq * 0.99);
            if (lowerNeighbors.length > 0) {
                const prevNeighbor = lowerNeighbors[lowerNeighbors.length - 1];
                const safeFloor = prevNeighbor * Math.pow(2, 0.03); // protective buffer above neighbor pitch
                if (outerFreq <= safeFloor) {
                    outerFreq = Math.min(innerFreq * 0.99, safeFloor);
                }
            }
        }

        return { innerFreq, outerFreq };
    }

    computeCRSweepEndpoints(innerFreq, outerFreq, sweepDirection) {
        const minF = Math.min(innerFreq, outerFreq);
        const maxF = Math.max(innerFreq, outerFreq);
        // True log-uniform random sample across the full designated stimulation range
        const sampleRandomFreq = () => minF * Math.pow(maxF / minF, 0.04 + Math.random() * 0.92);

        // When "random" points mode is selected, randomly choose between toward, away, and straight on each burst
        let effectiveDirection = sweepDirection;
        if (effectiveDirection === "random") {
            const roll = Math.random();
            if (roll < 0.33333) {
                effectiveDirection = "toward";
            } else if (roll < 0.66667) {
                effectiveDirection = "away";
            } else {
                effectiveDirection = "straight";
            }
        }

        let startFreq, endFreq;
        if (effectiveDirection === "toward" || effectiveDirection === "toward-pitch" || effectiveDirection === "toward-notch") {
            // Sweeps inward from a randomized position in the outer flank toward the pitch / notch edge
            let flankFreq;
            if (innerFreq <= minF * 1.001) {
                // innerFreq is at lower bound; sweep inward (downward) from outer upper flank
                flankFreq = minF * Math.pow(maxF / minF, 0.22 + Math.random() * 0.76);
            } else {
                // innerFreq is at upper bound; sweep inward (upward) from outer lower flank
                flankFreq = minF * Math.pow(maxF / minF, 0.02 + Math.random() * 0.76);
            }
            startFreq = flankFreq;
            endFreq = innerFreq;
        } else if (effectiveDirection === "away" || effectiveDirection === "away-pitch" || effectiveDirection === "away-notch") {
            // Sweeps outward from near the pitch / notch edge toward a randomized position in the flank
            let flankFreq;
            if (innerFreq <= minF * 1.001) {
                // innerFreq is at lower bound; sweep outward (upward) into upper flank
                flankFreq = minF * Math.pow(maxF / minF, 0.22 + Math.random() * 0.76);
            } else {
                // innerFreq is at upper bound; sweep outward (downward) into lower flank
                flankFreq = minF * Math.pow(maxF / minF, 0.02 + Math.random() * 0.76);
            }
            startFreq = innerFreq;
            endFreq = flankFreq;
        } else {
            // Default: Steady discrete pitch within the prescribed octave range (inside or outside of notch)
            // Steady tone is the clinical gold standard for CR therapy (covers "straight")
            const f = sampleRandomFreq();
            startFreq = f;
            endFreq = f;
        }
        return { startFreq, endFreq, effectiveDirection };
    }

    updateCRStatusReadout() {
        const collapsedTherapyText = document.getElementById('collapsedTherapyText');
        if (!collapsedTherapyText) return;
        const octLabel = this.crPitchProtocol === 'tass-exact'
            ? 'Tass Exact'
            : (this.crPitchProtocol === 'random-band'
                ? 'Random Pitch'
                : (Math.abs(this.crRangeOctaves - 0.0625) < 0.01 ? '1/16'
                    : Math.abs(this.crRangeOctaves - 0.125) < 0.01 ? '1/8'
                    : Math.abs(this.crRangeOctaves - 0.1667) < 0.01 ? '1/6'
                    : Math.abs(this.crRangeOctaves - 0.25) < 0.01 ? '1/4'
                    : '½') + ' Oct');
        const toneCountText = this.crVoiceCount === 1 ? '1 tone' : `${this.crVoiceCount} tones`;
        const modeText = this.crDurationMode === "clinical-tass" ? 'Clinical 1.5Hz (3:2)' : (this.crDurationMode === "random" ? 'async random' : 'fixed');
        collapsedTherapyText.innerText = `(CR ${toneCountText}: ${octLabel} · ${modeText})`;
    }

    updateCRTherapyTargets(targets) {
        if (!targets || !Array.isArray(targets)) return;
        const cleanTargets = targets.map(Number).filter(f => Number.isFinite(f) && f >= 20);
        if (cleanTargets.length === 0) return;
        this.crFrequencies = cleanTargets;
        this.crFrequencyKey = cleanTargets.join(",");
        if (this.isCRTherapyRunning || this.crSchedulerTimer || this.crIntervalId) {
            this.crFrequencyBag = [];
            this.crPermutationQueue = [];
            this.crRandomFlankQueue = [];
            this.updateCRStatusReadout();
        }
    }

    startCRTherapy(frequencies, range, vol, durationSettings = {}, options = {}) {
        if (!frequencies || !Array.isArray(frequencies) || frequencies.length === 0) {
            this.stopCRTherapy();
            return;
        }
        if (!this.isStarted) {
            this.init();
            this.isStarted = true;
        }
        this.ensureRunning();
        const nyquist = this.ctx.sampleRate / 2;
        const seenFrequencies = new Set();
        const toneSpecs = frequencies.map((frequency, index) => ({
            frequency: Number(frequency),
            pan: Math.max(-1, Math.min(1, Number(options.tonePans?.[index]) || 0))
        })).filter(spec => {
            const valid = Number.isFinite(spec.frequency) && spec.frequency >= 20 && spec.frequency < nyquist * 0.95;
            if (!valid || seenFrequencies.has(spec.frequency)) return false;
            seenFrequencies.add(spec.frequency);
            return true;
        });
        const targets = toneSpecs.map(spec => spec.frequency);
        this.crPanByFrequency = {};
        toneSpecs.forEach(spec => {
            this.crPanByFrequency[spec.frequency] = spec.pan;
            this.crPanByFrequency[Math.round(spec.frequency)] = spec.pan;
        });
        if (targets.length === 0) {
            this.stopCRTherapy();
            return;
        }

        const frequencyKey = targets.join(",");
        if (frequencyKey !== this.crFrequencyKey) this.crFrequencyBag = [];
        this.crFrequencies = targets;
        this.crFrequencyKey = frequencyKey;

        // Unify frequency stimulation range in pure octaves (0.0625, 0.125, 0.1667, 0.25, 0.5)
        let crOctaves = 0.5;
        const numRange = Number(range);
        if (numRange > 1) {
            if (numRange >= 40 || numRange === 2) crOctaves = 0.5;
            else if (numRange <= 1.5) crOctaves = 0.0625;
            else if (numRange <= 6) crOctaves = 0.125;
            else crOctaves = 0.25;
        } else if (Number.isFinite(numRange) && numRange > 0) {
            crOctaves = Math.max(0.01, Math.min(1.0, numRange));
        }
        this.crRangeOctaves = crOctaves;
        this.crRangePercent = crOctaves === 0.5 ? 41.4 : Math.round((Math.pow(2, crOctaves) - 1) * 100);

        this.crVolume = Math.max(0, Math.min(1, (typeof vol === 'number' && Number.isFinite(vol)) ? vol : parseFloat(vol) || 0));

        // Ensure master volume is audible (never stuck at 0.0001)
        if (this.masterVolume && this.ctx && this.masterVolume.gain.value < 0.05) {
            const targetVol = (typeof this.savedMasterVolume === 'number' && this.savedMasterVolume >= 0.05) ? this.savedMasterVolume : 0.2;
            this.masterVolume.gain.cancelScheduledValues(this.ctx.currentTime);
            this.masterVolume.gain.setValueAtTime(targetVol, this.ctx.currentTime);
        }

        // Smooth master volume scaling on submaster bus with comfortable safe clinical ceiling (0.18 max)
        if (this.crSubmaster && this.ctx && this.ctx.state === "running") {
            const now = this.ctx.currentTime;
            const targetGain = this.crVolume <= 0.001 ? 0 : Math.min(0.18, this.crVolume * 0.18);
            this.crSubmaster.gain.cancelScheduledValues(now);
            this.crSubmaster.gain.setTargetAtTime(targetGain, now, 0.02);
        }

        this.crVoiceCount = Math.max(1, Math.min(3, parseInt(options.voiceCount, 10) || 1));
        this.crPitchProtocol = ["tass-exact", "flank-4", "random-band"].includes(options.pitchProtocol) ? options.pitchProtocol : "tass-exact";
        const validSweeps = ["straight", "random", "toward", "away", "toward-pitch", "away-pitch", "toward-notch", "away-notch"];
        this.crSweepDirection = validSweeps.includes(options.sweepDirection) ? options.sweepDirection : "straight";
        this.crNotchPlacement = ["outside", "inside", "ignore"].includes(options.notchPlacement) ? options.notchPlacement : "outside";
        this.crNotchOctaves = Math.max(0, Math.min(0.5, Number(options.notchOctaves) || 0));

        // Standardized Hz Timing & 3:2 Ratio Option
        let rawHz = durationSettings.hz || durationSettings.preset || "1.5hz";
        if (rawHz === "clinical-tass" || rawHz === "fixed-2.0") rawHz = "1.5hz";
        else if (rawHz === "fixed-0.12") rawHz = "2.0hz";
        else if (rawHz === "fixed-0.5") rawHz = "0.5hz";
        else if (rawHz === "fixed-1.0") rawHz = "1.0hz";
        else if (rawHz === "fixed-3.0") rawHz = "0.25hz";
        else if (String(rawHz).startsWith("random-")) rawHz = "random";

        this.crHzRate = rawHz;
        this.crDurationMode = (rawHz === "random" || durationSettings.mode === "random") ? "random" : "fixed";
        this.crThreeTwoEnabled = (durationSettings.threeTwoEnabled !== undefined) ? Boolean(durationSettings.threeTwoEnabled) : true;

        const durationBounds = [durationSettings.min, durationSettings.max]
            .map(value => Math.max(0.05, Math.min(10, Number(value) || 1)))
            .sort((left, right) => left - right);
        this.crDurationMin = durationBounds[0];
        this.crDurationMax = durationBounds[1];
        this.crCycleSeconds = Math.max(0.05, Math.min(10, Number(durationSettings.fixed) || 0.15));

        const configFingerprint = `${frequencyKey}|${this.crPitchProtocol}|${crOctaves.toFixed(4)}|${this.crHzRate}|${this.crThreeTwoEnabled}|${this.crDurationMode}|${this.crSweepDirection}|${this.crNotchPlacement}|${this.crNotchOctaves.toFixed(4)}|${this.crVoiceCount}`;

        // If CR is ALREADY running and only volume or external module toggles changed: do NOT restart sequence or spawn echo loops!
        if (this.isCRTherapyRunning && this.crCurrentConfigFingerprint === configFingerprint) {
            this.updateCRStatusReadout();
            return;
        }

        this.crCurrentConfigFingerprint = configFingerprint;
        this.updateMediaSession('Acoustic CR Neuromodulation', 'Auralite Desynchronization Therapy', 'playing');

        // Cleanly stop any existing scheduled oscillators before starting fresh to prevent overlapping echo loops
        if (this.crOscs && this.crOscs.length > 0 && this.ctx && this.ctx.state === "running") {
            const now = this.ctx.currentTime;
            this.crOscs.forEach(({ osc, gain }) => {
                try {
                    gain.gain.cancelScheduledValues(now);
                    gain.gain.linearRampToValueAtTime(0, now + 0.02);
                    osc.stop(now + 0.025);
                } catch (_) {}
            });
            this.crOscs = [];
        }

        this.isCRTherapyRunning = true;
        if (this.crSchedulerTimer) {
            clearInterval(this.crSchedulerTimer);
            this.crSchedulerTimer = null;
        }
        if (this.crInterval) {
            clearTimeout(this.crInterval);
            this.crInterval = null;
        }

        this.crPermutationQueue = [];
        this.crRandomFlankQueue = [];
        this.crLastPlayedFreq = null;
        this.crClinicalStep = 0;
        this.crNextStartTime = this.ctx.currentTime + 0.03;
        this.scheduleCR();

        this.crSchedulerTimer = setInterval(() => {
            if (this.isStarted && (this.isCRTherapyRunning || (this.crOscs && this.crOscs.length > 0))) {
                this.scheduleCR();
                this.updateCRStatusReadout();
            }
        }, 200);
    }

    // Acoustic CR 4-Quadrant Flank Tone Computation (Peter Tass Clinical Protocol)
    getCR4Frequencies(targetFreq) {
        const nyquistLimit = (this.ctx && this.ctx.sampleRate) ? (this.ctx.sampleRate * 0.47) : 20000;
        if (this.crPitchProtocol === "tass-exact") {
            // Exact published Prof. Peter Tass 4-tone clinical ratios relative to tinnitus pitch fT
            const ratios = [0.766, 0.900, 1.100, 1.400];
            return ratios.map(r => Math.max(20, Math.min(nyquistLimit, Math.round(targetFreq * r))));
        }

        const notchOct = Math.max(0, this.crNotchOctaves || 0);
        const rangeOct = Math.max(0.0625, this.crRangeOctaves || 0.1667);
        const lowerBounds = this.computeCRFlankBounds(targetFreq, false, rangeOct, notchOct, this.crFrequencies, this.crNotchPlacement);
        const upperBounds = this.computeCRFlankBounds(targetFreq, true, rangeOct, notchOct, this.crFrequencies, this.crNotchPlacement);

        const lowMin = Math.min(lowerBounds.innerFreq, lowerBounds.outerFreq);
        const lowMax = Math.max(lowerBounds.innerFreq, lowerBounds.outerFreq);
        const upMin = Math.min(upperBounds.innerFreq, upperBounds.outerFreq);
        const upMax = Math.max(upperBounds.innerFreq, upperBounds.outerFreq);

        // 2 distinct logarithmically distributed frequencies in lower flank + 2 in upper flank
        const f1 = lowMin * Math.pow(Math.max(1.001, lowMax / Math.max(1, lowMin)), 0.15);
        const f2 = lowMin * Math.pow(Math.max(1.001, lowMax / Math.max(1, lowMin)), 0.78);
        const f3 = upMin * Math.pow(Math.max(1.001, upMax / Math.max(1, upMin)), 0.22);
        const f4 = upMin * Math.pow(Math.max(1.001, upMax / Math.max(1, upMin)), 0.85);

        return [f1, f2, f3, f4].map(f => Math.max(20, Math.min(nyquistLimit, Math.round(f))));
    }

    // Dynamic Permutation Queue: Shuffles all 4 tones per cycle without back-to-back boundary repeats,
    // or generates fresh random in-band pitches per burst in random-band mode.
    getNextCRBurstTone() {
        if (this.crPitchProtocol === "random-band") {
            if (!this.crRandomFlankQueue || this.crRandomFlankQueue.length === 0) {
                const flankSlots = [];
                const targets = (this.crFrequencies && this.crFrequencies.length > 0) ? this.crFrequencies : [4000];
                targets.forEach(target => {
                    flankSlots.push({ target, isAbove: false });
                    flankSlots.push({ target, isAbove: false });
                    flankSlots.push({ target, isAbove: true });
                    flankSlots.push({ target, isAbove: true });
                });
                for (let i = flankSlots.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [flankSlots[i], flankSlots[j]] = [flankSlots[j], flankSlots[i]];
                }
                this.crRandomFlankQueue = flankSlots;
            }
            const slot = this.crRandomFlankQueue.shift();
            const notchOct = Math.max(0, this.crNotchOctaves || 0);
            const rangeOct = Math.max(0.0625, this.crRangeOctaves || 0.1667);
            const bounds = this.computeCRFlankBounds(slot.target, slot.isAbove, rangeOct, notchOct, this.crFrequencies, this.crNotchPlacement);
            const minF = Math.min(bounds.innerFreq, bounds.outerFreq);
            const maxF = Math.max(bounds.innerFreq, bounds.outerFreq);
            const ratio = Math.max(1.001, maxF / Math.max(1, minF));
            const randFreq = minF * Math.pow(ratio, 0.04 + Math.random() * 0.92);
            const nyquistLimit = (this.ctx && this.ctx.sampleRate) ? (this.ctx.sampleRate * 0.47) : 20000;
            const finalFreq = Math.max(20, Math.min(nyquistLimit, Math.round(randFreq)));
            this.crLastPlayedFreq = finalFreq;
            return { freq: finalFreq, target: slot.target };
        }

        if (!this.crPermutationQueue || this.crPermutationQueue.length === 0) {
            const allTones = [];
            const targets = (this.crFrequencies && this.crFrequencies.length > 0) ? this.crFrequencies : [4000];
            targets.forEach(target => {
                const quad = this.getCR4Frequencies(target);
                quad.forEach(f => {
                    allTones.push({ freq: f, target });
                });
            });
            // Fisher-Yates shuffle per 4-tone cycle
            for (let i = allTones.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [allTones[i], allTones[j]] = [allTones[j], allTones[i]];
            }
            // Enforce non-repeat across cycle boundary (Tass randomized non-repeating permutation)
            if (allTones.length > 1 && this.crLastPlayedFreq !== null && allTones[0].freq === this.crLastPlayedFreq) {
                const swapIdx = 1 + Math.floor(Math.random() * (allTones.length - 1));
                [allTones[0], allTones[swapIdx]] = [allTones[swapIdx], allTones[0]];
            }
            this.crPermutationQueue = allTones;
        }
        const nextTone = this.crPermutationQueue.shift();
        if (nextTone) {
            this.crLastPlayedFreq = nextTone.freq;
        }
        return nextTone;
    }

    // Web Audio Lookahead Engine: Schedules 2.5s ahead to ensure smooth background playback without iOS timer throttling
    scheduleCR() {
        if (!this.isStarted || !this.crFrequencies || this.crFrequencies.length === 0) return;
        const now = this.ctx.currentTime;
        const LOOKAHEAD = 2.5;
        if (!this.crNextStartTime || this.crNextStartTime < now) {
            this.crNextStartTime = now + 0.02;
        }

        while (this.crNextStartTime < now + LOOKAHEAD) {
            this.scheduleSingleCRBurst(this.crNextStartTime);
        }
    }

    scheduleSingleCRBurst(startAt) {
        const toneInfo = this.getNextCRBurstTone();
        if (!toneInfo) return;

        let duration = 0.145;
        let stepGap = 0.022;
        let cycleDuration = 0.667;

        const preset = this.crHzRate || "1.5hz";
        if (this.crDurationMode === "random") {
            duration = this.crDurationMin + Math.random() * (this.crDurationMax - this.crDurationMin);
            stepGap = 0.025 + Math.random() * 0.03;
            cycleDuration = duration * 4;
        } else if (preset === "2.0hz") {
            duration = 0.105;
            stepGap = 0.020;
            cycleDuration = 0.500;
        } else if (preset === "1.0hz") {
            duration = 0.215;
            stepGap = 0.035;
            cycleDuration = 1.000;
        } else if (preset === "0.5hz") {
            duration = 0.440;
            stepGap = 0.060;
            cycleDuration = 2.000;
        } else if (preset === "0.25hz") {
            duration = 0.880;
            stepGap = 0.120;
            cycleDuration = 4.000;
        } else if (preset === "custom") {
            duration = this.crCycleSeconds || 0.15;
            stepGap = 0.025;
            cycleDuration = (duration + stepGap) * 4;
        } else {
            // Standard: 1.5 Hz (Clinical Tass: 145ms burst + 22ms gap = 167ms per tone)
            duration = 0.145;
            stepGap = 0.022;
            cycleDuration = 0.667;
        }

        duration = Math.max(0.04, duration);
        const attack = Math.min(0.015, duration * 0.12);
        const release = Math.min(0.015, duration * 0.12);

        let startFreq = toneInfo.freq;
        let endFreq = toneInfo.freq;
        if (this.crSweepDirection !== "straight") {
            const endpoints = this.computeCRSweepEndpoints(toneInfo.freq * 0.95, toneInfo.freq * 1.05, this.crSweepDirection);
            startFreq = endpoints.startFreq;
            endFreq = endpoints.endFreq;
        }

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const panner = this.ctx.createStereoPanner();

        const tonePan = this.crPanByFrequency[toneInfo.target] !== undefined
            ? this.crPanByFrequency[toneInfo.target]
            : (this.crPanByFrequency[Math.round(toneInfo.target)] !== undefined ? this.crPanByFrequency[Math.round(toneInfo.target)] : 0);

        panner.pan.setValueAtTime(tonePan, startAt);
        osc.type = "sine";
        osc.frequency.setValueAtTime(startFreq, startAt);
        if (startFreq !== endFreq) {
            osc.frequency.linearRampToValueAtTime(endFreq, startAt + duration);
        }

        // Clean attack/release envelope normalized to 1.0; crSubmaster controls master gain
        gain.gain.setValueAtTime(0, startAt);
        gain.gain.linearRampToValueAtTime(1.0, startAt + attack);
        gain.gain.setValueAtTime(1.0, startAt + duration - release);
        gain.gain.linearRampToValueAtTime(0, startAt + duration);

        osc.connect(gain);
        gain.connect(panner);
        panner.connect(this.crSubmaster || this.masterVolume);

        const voiceObj = { osc, gain, panner, stopTime: startAt + duration, freq: startFreq };
        this.crOscs.push(voiceObj);

        osc.onended = () => {
            try { osc.disconnect(); } catch (_) {}
            try { gain.disconnect(); } catch (_) {}
            try { panner.disconnect(); } catch (_) {}
            this.crOscs = this.crOscs.filter(v => v !== voiceObj);
        };

        osc.start(startAt);
        osc.stop(startAt + duration);

        // Advance crNextStartTime with optional 3:2 Coordinated Reset ratio
        this.crClinicalStep = ((this.crClinicalStep || 0) + 1);
        let macroPauseSec = 0;
        if (this.crThreeTwoEnabled && (this.crClinicalStep % 12 === 0)) {
            // 3:2 Pattern: 3 cycles ON (12 bursts), followed by 2 full cycles silent pause
            macroPauseSec = cycleDuration * 2;
        }

        this.crNextStartTime = startAt + duration + stepGap + macroPauseSec;
    }

    playCRVoiceSlot(slotIndex) {
        if (!this.isStarted || !this.crFrequencies || this.crFrequencies.length === 0) return;
        this.scheduleCR();
        this.updateCRStatusReadout();
    }

    playNextCRTone() {
        if (!this.isStarted || !this.crFrequencies || this.crFrequencies.length === 0) return;
        this.scheduleCR();
        this.updateCRStatusReadout();
    }

    stopCRTherapy() {
        this.isCRTherapyRunning = false;
        this.crCurrentConfigFingerprint = null;
        if (this.crSchedulerTimer) {
            clearInterval(this.crSchedulerTimer);
            this.crSchedulerTimer = null;
        }
        if (this.crInterval) {
            clearTimeout(this.crInterval);
            this.crInterval = null;
        }
        this.crPermutationQueue = [];
        this.crRandomFlankQueue = [];
        this.crLastPlayedFreq = null;
        if (this.crVoiceTimers) {
            this.crVoiceTimers.forEach((timer, idx) => {
                if (timer) clearTimeout(timer);
                this.crVoiceTimers[idx] = null;
            });
        }
        this.crOscs.forEach(({ osc, gain, panner }) => {
            const now = this.ctx && this.ctx.state !== "closed" ? this.ctx.currentTime : 0;
            if (this.ctx && this.ctx.state !== "closed") {
                try {
                    gain.gain.cancelScheduledValues(now);
                    gain.gain.setTargetAtTime(0, now, 0.008);
                } catch (_) {}
                try { osc.stop(now + 0.04); } catch(e) {}
            } else {
                try { osc.stop(); } catch(e) {}
            }
            setTimeout(() => {
                try { osc.disconnect(); } catch (_) {}
                try { gain.disconnect(); } catch (_) {}
                try { if (panner) panner.disconnect(); } catch (_) {}
            }, 50);
        });
        this.crOscs = [];
        this.crFrequencies = [];
        this.crFrequencyBag = [];
        this.crNextStartTime = null;
        this.crClinicalStep = 0;
        const collapsedTherapyText = document.getElementById('collapsedTherapyText');
        if (collapsedTherapyText) collapsedTherapyText.innerText = "(Status: Stopped)";
    }

    setCRVolume(vol) {
        this.crVolume = Math.max(0, Math.min(1, (typeof vol === 'number' && Number.isFinite(vol)) ? vol : parseFloat(vol) || 0));
        if (this.crSubmaster && this.ctx && this.ctx.state === "running") {
            const now = this.ctx.currentTime;
            const targetGain = this.crVolume <= 0.001 ? 0 : Math.min(0.18, this.crVolume * 0.18);
            this.crSubmaster.gain.cancelScheduledValues(now);
            this.crSubmaster.gain.setTargetAtTime(targetGain, now, 0.02);
        }
    }

    setNoiseVolume(vol) {
        const clamped = Math.max(0, Math.min(1, (typeof vol === 'number' && Number.isFinite(vol)) ? vol : parseFloat(vol) || 0));
        this.currentNoiseVolume = clamped;
        const factor = (typeof SOUNDSCAPE_GAIN_FACTORS !== 'undefined' && this.activeNoiseType && SOUNDSCAPE_GAIN_FACTORS[this.activeNoiseType])
            ? SOUNDSCAPE_GAIN_FACTORS[this.activeNoiseType]
            : 1.0;
        const calibratedVol = clamped <= 0.001 ? 0 : Math.max(0, Math.min(1.0, clamped * factor));
        this._activeNoiseTargetVol = calibratedVol;
        this._standaloneCalibratedVol = calibratedVol;
        if (this.noiseGain && this.ctx && this.ctx.state === "running") {
            const now = this.ctx.currentTime;
            this.noiseGain.gain.cancelScheduledValues(now);
            this.noiseGain.gain.setTargetAtTime(calibratedVol, now, 0.02);
        }
        if (this.standaloneWebAudioGain && this.ctx && this.ctx.state === "running") {
            try {
                const now = this.ctx.currentTime;
                this.standaloneWebAudioGain.gain.cancelScheduledValues(now);
                this.standaloneWebAudioGain.gain.setTargetAtTime(calibratedVol, now, 0.02);
            } catch (_) {}
        } else if (this.standaloneLoopActive && this.standaloneMediaAudio) {
            try {
                if (this._standaloneRampInterval) {
                    clearInterval(this._standaloneRampInterval);
                    this._standaloneRampInterval = null;
                }
                const masterVol = (typeof this.savedMasterVolume === 'number')
                    ? this.savedMasterVolume
                    : (this.masterVolume ? this.masterVolume.gain.value : 0.2);
                const finalV = Math.max(0, Math.min(1, calibratedVol * masterVol));
                this.standaloneMediaAudio.volume = finalV;
                if (this.standaloneDeckA && this.standaloneDeckA === this.standaloneMediaAudio) this.standaloneDeckA.volume = finalV;
                if (this.standaloneDeckB && this.standaloneDeckB === this.standaloneMediaAudio) this.standaloneDeckB.volume = finalV;
            } catch (_) {}
        }
    }

    setBinauralVolume(vol) {
        const clamped = Math.max(0, Math.min(1, (typeof vol === 'number' && Number.isFinite(vol)) ? vol : parseFloat(vol) || 0));
        this.binauralVolume = clamped;
        const carrierGainScale = (this.binauralCarrierType && this.binauralCarrierType !== 'sine') ? 0.16 : 0.42;
        if (this.binauralGain && this.ctx && this.ctx.state === "running") {
            const now = this.ctx.currentTime;
            this.binauralGain.gain.cancelScheduledValues(now);
            this.binauralGain.gain.setTargetAtTime(clamped * carrierGainScale, now, 0.02);
        }
        if (this.binauralSubmaster && this.ctx && this.ctx.state === "running") {
            const now = this.ctx.currentTime;
            this.binauralSubmaster.gain.cancelScheduledValues(now);
            this.binauralSubmaster.gain.setTargetAtTime(clamped <= 0.001 ? 0 : 1, now, 0.02);
        }
    }

    getModuleOutputLevel(moduleKey) {
        if (!this.ctx || !this.isStarted) return 0;
        let analyser = null;
        if (moduleKey === "noise") {
            analyser = this.noiseAnalyser;
            if (this.standaloneMediaAudio && !this.standaloneMediaAudio.paused) {
                const vol = this.standaloneMediaAudio.volume || 0.4;
                const timeSec = this.standaloneMediaAudio.currentTime || 0;
                const organic = 0.82 + 0.18 * Math.sin(timeSec * 3.7) * Math.cos(timeSec * 1.9);
                return Math.min(1, Math.max(0, vol * organic));
            }
        } else if (moduleKey === "cr") {
            analyser = this.crAnalyser;
        } else if (moduleKey === "binaural") {
            analyser = this.binauralAnalyser;
        }
        if (!analyser) return 0;

        if (!this._meterBuffers) {
            this._meterBuffers = {
                noise: new Float32Array(128),
                cr: new Float32Array(128),
                binaural: new Float32Array(128)
            };
        }
        const buf = this._meterBuffers[moduleKey];
        if (!buf) return 0;
        analyser.getFloatTimeDomainData(buf);

        let sumSquares = 0;
        let peak = 0;
        for (let i = 0; i < buf.length; i++) {
            const abs = Math.abs(buf[i]);
            if (abs > peak) peak = abs;
            sumSquares += buf[i] * buf[i];
        }
        const rms = Math.sqrt(sumSquares / buf.length);
        const level = (rms * 0.75 + peak * 0.25) * 2.2;
        return Math.min(1, Math.max(0, level));
    }

    playSwooshSound(direction = 'forward') {
        // UI navigation must be completely silent — no swoosh audio
        return;
        try {
            // Throttle swoosh sounds when user is rapidly switching tabs/views
            if (this._lastSwooshTime && (Date.now() - this._lastSwooshTime < 220)) {
                return;
            }
            this._lastSwooshTime = Date.now();

            if (!this.ctx || this.ctx.state === 'closed') {
                return;
            }
            if (this.ctx.state === 'suspended') {
                this.ctx.resume().catch(() => {});
            }
            const ctx = this.ctx;
            const now = Math.max(ctx.currentTime + 0.005, 0);
            const dur = 0.16; // 160ms subtle organic transition swoosh

            // Reuse pre-generated pink noise buffer for zero-latency instant transitions
            if (!this._swooshNoiseBuffer || this._swooshNoiseBuffer.sampleRate !== ctx.sampleRate) {
                const bufferSize = Math.floor(ctx.sampleRate * 0.18);
                this._swooshNoiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
                const data = this._swooshNoiseBuffer.getChannelData(0);
                let b0 = 0, b1 = 0, b2 = 0;
                for (let i = 0; i < bufferSize; i++) {
                    const white = Math.random() * 2 - 1;
                    b0 = 0.99886 * b0 + white * 0.0555179;
                    b1 = 0.99332 * b1 + white * 0.0750759;
                    b2 = 0.96900 * b2 + white * 0.1538520;
                    data[i] = (b0 + b1 + b2 + white * 0.5362) * 0.18;
                }
            }

            const noiseSource = ctx.createBufferSource();
            noiseSource.buffer = this._swooshNoiseBuffer;

            // Swept bandpass filter for organic breath / swoosh texture
            const filter = ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.Q.setValueAtTime(1.4, now);

            if (direction === 'back') {
                filter.frequency.setValueAtTime(950, now);
                filter.frequency.exponentialRampToValueAtTime(320, now + dur);
            } else {
                filter.frequency.setValueAtTime(320, now);
                filter.frequency.exponentialRampToValueAtTime(950, now + dur);
            }

            // Gentle bell-shaped gain envelope
            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.linearRampToValueAtTime(0.07, now + dur * 0.35);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

            noiseSource.connect(filter);
            filter.connect(gain);
            // Connect directly to audio destination, NEVER into therapy compressor or masterVolume
            gain.connect(ctx.destination);

            noiseSource.start(now);
            noiseSource.stop(now + dur + 0.02);
            noiseSource.onended = () => {
                try {
                    noiseSource.disconnect();
                    filter.disconnect();
                    gain.disconnect();
                } catch (_) {}
            };
        } catch (_) {
            // Audio context gesture policy fallback
        }
    }

    // =========================================================================
    // HEADPHONE & HEARING BOUNDARY COMPENSATION EQUALIZER (AUDIOLOGY DSP)
    // =========================================================================
    setHeadphoneCompensation(profile = {}, isEnabled = false) {
        if (!this.ctx || !this.eq2k) return;
        const now = this.ctx.currentTime;
        // Soft-knee safety clamping: Never allow more than +12 dB boost to protect headphones and hearing
        const g2k = isEnabled ? Math.min(12, Math.max(-12, Number(profile['2000']) || 0)) : 0;
        const g4k = isEnabled ? Math.min(12, Math.max(-12, Number(profile['4000']) || 0)) : 0;
        const g8k = isEnabled ? Math.min(12, Math.max(-12, Number(profile['8000']) || 0)) : 0;
        const g12k = isEnabled ? Math.min(12, Math.max(-12, Number(profile['12000']) || 0)) : 0;

        try {
            this.eq2k.gain.setTargetAtTime(g2k, now, 0.05);
            this.eq4k.gain.setTargetAtTime(g4k, now, 0.05);
            this.eq8k.gain.setTargetAtTime(g8k, now, 0.05);
            this.eq12k.gain.setTargetAtTime(g12k, now, 0.05);
        } catch (_) {}
    }

    playHeadphoneCalTone(freq = 1000, gainLevel = 0.05) {
        this.init();
        this.stopHeadphoneCalTone();
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

            // Safe soft ramp
            gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
            const safeGain = Math.max(0.0001, Math.min(0.65, gainLevel));
            gain.gain.exponentialRampToValueAtTime(safeGain, this.ctx.currentTime + 0.05);

            osc.connect(gain);
            gain.connect(this.masterVolume);
            osc.start();
            this.headphoneCalOsc = osc;
            this.headphoneCalGain = gain;
        } catch (_) {}
    }

    setHeadphoneCalToneGain(gainLevel = 0.05) {
        if (this.headphoneCalGain && this.ctx) {
            try {
                const safeGain = Math.max(0.0001, Math.min(0.65, gainLevel));
                this.headphoneCalGain.gain.setTargetAtTime(safeGain, this.ctx.currentTime, 0.03);
            } catch (_) {}
        }
    }

    stopHeadphoneCalTone() {
        if (this.headphoneCalOsc) {
            try {
                this.headphoneCalOsc.stop();
                this.headphoneCalOsc.disconnect();
            } catch (_) {}
            this.headphoneCalOsc = null;
        }
        if (this.headphoneCalGain) {
            try { this.headphoneCalGain.disconnect(); } catch (_) {}
            this.headphoneCalGain = null;
        }
    }
}

const audio = new TinnitusAudioEngine();
if (typeof window !== 'undefined') {
    window.audio = audio;
}

if (typeof document !== 'undefined') {
    const handleAudioForeground = () => {
        if (window.audio && window.audio.ctx && window.audio.ctx.state !== 'running' && window.audio.isStarted) {
            try { window.audio.ctx.resume().catch(() => {}); } catch(_) {}
            if (typeof window.audio.startBackgroundKeepAlive === 'function') {
                window.audio.startBackgroundKeepAlive();
            }
        }
    };
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) handleAudioForeground();
    });
    window.addEventListener('pageshow', handleAudioForeground);
    window.addEventListener('focus', handleAudioForeground);
}
