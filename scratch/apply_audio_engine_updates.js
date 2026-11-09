const fs = require('fs');

let src = fs.readFileSync('js/audio-engine.js', 'utf8');

// Find startCRTherapy in js/audio-engine.js and replace it cleanly
const startCRTarget = `    startCRTherapy(frequencies, range, vol, durationSettings, options = {}) {
        if (!frequencies || !Array.isArray(frequencies) || frequencies.length === 0) {
            this.stopCRTherapy();
            return;
        }
        if (!this.isStarted) this.init();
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
            // Backward-compatibility: legacy percentage conversion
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
        if (this.crOscs && Array.isArray(this.crOscs) && this.crOscs.length > 0 && this.ctx && this.ctx.state === "running") {
            const now = this.ctx.currentTime;
            const liveVoiceLevel = this.crVolume <= 0.001 ? 0 : Math.max(0.02, (this.crVolume * 0.35) / Math.sqrt(Math.max(1, this.crVoiceCount || 1)));
            this.crOscs.forEach(({ gain }) => {
                try {
                    gain.gain.cancelScheduledValues(now);
                    if (liveVoiceLevel === 0) {
                        gain.gain.setValueAtTime(0, now);
                    } else {
                        gain.gain.setTargetAtTime(liveVoiceLevel, now, 0.02);
                    }
                } catch (_) {}
            });
        }
        const prevVoiceCount = this.crVoiceCount;
        this.crVoiceCount = Math.max(1, Math.min(3, Math.round(Number(options.voiceCount) || 1)));
        const voiceCountChanged = (typeof prevVoiceCount === 'number' && prevVoiceCount !== this.crVoiceCount);

        const validSweeps = ["straight", "random", "toward", "away", "toward-pitch", "away-pitch", "toward-notch", "away-notch"];
        this.crSweepDirection = validSweeps.includes(options.sweepDirection)
            ? options.sweepDirection
            : "straight";
        this.crNotchPlacement = ["outside", "inside", "ignore"].includes(options.notchPlacement)
            ? options.notchPlacement
            : "outside";
        // Optional: keep CR tones / sweep ends outside the noise notch band
        this.crNotchOctaves = Math.max(0, Math.min(0.5, Number(options.notchOctaves) || 0));
        const isClinical = (durationSettings.mode === "clinical-tass" || durationSettings.preset === "clinical-tass" || options.durationPreset === "clinical-tass");
        const prevMode = this.crDurationMode;
        this.crDurationMode = isClinical ? "clinical-tass" : (durationSettings.mode === "random" ? "random" : "fixed");
        const durationBounds = [durationSettings.min, durationSettings.max]
            .map(value => Math.max(0.05, Math.min(10, Number(value) || 1)))
            .sort((left, right) => left - right);
        this.crDurationMin = durationBounds[0];
        this.crDurationMax = durationBounds[1];
        this.crCycleSeconds = Math.max(0.05, Math.min(10, Number(durationSettings.fixed) || 2));
        this.updateMediaSession('Acoustic CR Neuromodulation', 'AcuTone Desynchronization Therapy', 'playing');

        if (!this.crVoiceTimers) this.crVoiceTimers = [null, null, null];

        // If voice count changed live while running, smoothly stop active oscillators and hot-reload immediately
        if (voiceCountChanged && this.isStarted && this.ctx && this.ctx.state === "running") {
            if (this.crOscs && this.crOscs.length > 0) {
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
        if (this.crVoiceTimers) {
            this.crVoiceTimers.forEach((timer, idx) => {
                if (timer) clearTimeout(timer);
                this.crVoiceTimers[idx] = null;
            });
        }

        this.crPermutationQueue = [];
        this.crNextStartTime = this.ctx.currentTime + 0.03;
        this.scheduleCR();

        this.crSchedulerTimer = setInterval(() => {
            if (this.isStarted && (this.isCRTherapyRunning || (this.crOscs && this.crOscs.length > 0))) {
                this.scheduleCR();
                this.updateCRStatusReadout();
            }
        }, 200);
    }`;

const replStartCR = `    startCRTherapy(frequencies, range, vol, durationSettings = {}, options = {}) {
        if (!frequencies || !Array.isArray(frequencies) || frequencies.length === 0) {
            this.stopCRTherapy();
            return;
        }
        if (!this.isStarted) this.init();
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

        // Smooth master volume scaling on submaster bus without corrupting scheduled burst envelopes
        if (this.crSubmaster && this.ctx && this.ctx.state === "running") {
            const now = this.ctx.currentTime;
            const targetGain = this.crVolume <= 0.001 ? 0 : this.crVolume * 0.35;
            this.crSubmaster.gain.cancelScheduledValues(now);
            this.crSubmaster.gain.setTargetAtTime(targetGain, now, 0.02);
        }

        this.crVoiceCount = 1;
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

        const configFingerprint = \`\${frequencyKey}|\${crOctaves.toFixed(4)}|\${this.crHzRate}|\${this.crThreeTwoEnabled}|\${this.crDurationMode}|\${this.crSweepDirection}|\${this.crNotchPlacement}|\${this.crNotchOctaves.toFixed(4)}\`;

        // If CR is ALREADY running and only volume or external module toggles changed: do NOT restart sequence or spawn echo loops!
        if (this.isCRTherapyRunning && this.crCurrentConfigFingerprint === configFingerprint) {
            this.updateCRStatusReadout();
            return;
        }

        this.crCurrentConfigFingerprint = configFingerprint;
        this.updateMediaSession('Acoustic CR Neuromodulation', 'AcuTone Desynchronization Therapy', 'playing');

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
        this.crClinicalStep = 0;
        this.crNextStartTime = this.ctx.currentTime + 0.03;
        this.scheduleCR();

        this.crSchedulerTimer = setInterval(() => {
            if (this.isStarted && (this.isCRTherapyRunning || (this.crOscs && this.crOscs.length > 0))) {
                this.scheduleCR();
                this.updateCRStatusReadout();
            }
        }, 200);
    }`;

if (!src.includes(startCRTarget)) {
    throw new Error('startCRTarget not found');
}
src = src.replace(startCRTarget, replStartCR);

// Replace scheduleSingleCRBurst with Hz timing and dynamic 3:2 ratio pause
const burstTarget = `    scheduleSingleCRBurst(startAt) {
        const isClinical = this.crDurationMode === "clinical-tass";
        const toneInfo = this.getNextCRBurstTone();
        if (!toneInfo) return;

        let duration = isClinical ? 0.145 : (this.crDurationMode === "random" ? (this.crDurationMin + Math.random() * (this.crDurationMax - this.crDurationMin)) : this.crCycleSeconds);
        duration = Math.max(0.05, duration);

        const attack = isClinical ? 0.015 : Math.min(0.04, duration * 0.15);
        const release = isClinical ? 0.015 : Math.min(0.05, duration * 0.15);

        let startFreq = toneInfo.freq;
        let endFreq = toneInfo.freq;
        if (this.crSweepDirection !== "straight") {
            const endpoints = this.computeCRSweepEndpoints(toneInfo.freq * 0.95, toneInfo.freq * 1.05, this.crSweepDirection);
            startFreq = endpoints.startFreq;
            endFreq = endpoints.endFreq;
        }

        const rawCrVol = (typeof this.crVolume === 'number' && Number.isFinite(this.crVolume)) ? Math.max(0, Math.min(1.0, this.crVolume)) : 0;
        const voiceLevel = rawCrVol <= 0.001 ? 0 : Math.max(0.02, rawCrVol * 0.35);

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

        gain.gain.setValueAtTime(0, startAt);
        gain.gain.linearRampToValueAtTime(voiceLevel, startAt + attack);
        gain.gain.setValueAtTime(voiceLevel, startAt + duration - release);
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

        // Advance crNextStartTime
        if (isClinical) {
            this.crClinicalStep = ((this.crClinicalStep || 0) + 1);
            const isMacroPause = (this.crClinicalStep % 12 === 0);
            const stepGap = 0.022; // 145ms burst + 22ms gap = 167ms (1.5 Hz per tone slot)
            const pauseSec = isMacroPause ? 1.334 : 0;
            this.crNextStartTime = startAt + duration + stepGap + pauseSec;
        } else if (this.crDurationMode === "random") {
            const gap = 0.025 + Math.random() * 0.03;
            this.crNextStartTime = startAt + duration + gap;
        } else {
            this.crNextStartTime = startAt + duration;
        }
    }`;

const replBurst = `    scheduleSingleCRBurst(startAt) {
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
    }`;

if (!src.includes(burstTarget)) {
    throw new Error('burstTarget not found');
}
src = src.replace(burstTarget, replBurst);

// Update stopCRTherapy to reset crCurrentConfigFingerprint
const stopCRTarget = `    stopCRTherapy() {
        this.isCRTherapyRunning = false;`;

const replStopCR = `    stopCRTherapy() {
        this.isCRTherapyRunning = false;
        this.crCurrentConfigFingerprint = null;`;

if (!src.includes(stopCRTarget)) {
    throw new Error('stopCRTarget not found');
}
src = src.replace(stopCRTarget, replStopCR);

fs.writeFileSync('js/audio-engine.js', src, 'utf8');
console.log('Successfully updated js/audio-engine.js with pure bus volume, Hz timing, and 3:2 ratio!');
