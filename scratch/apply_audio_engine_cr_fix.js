const fs = require('fs');

let src = fs.readFileSync('js/audio-engine.js', 'utf8');

// 1. In startBinaural, set this.isBinauralRunning = true;
const targetStartBin = `    startBinaural(carrier, beatType, sweepEnabled, timerMins, vol, customSettings = {}) {
        if (!this.isStarted) this.init();
        this.ensureRunning();`;

const replStartBin = `    startBinaural(carrier, beatType, sweepEnabled, timerMins, vol, customSettings = {}) {
        if (!this.isStarted) this.init();
        this.ensureRunning();
        this.isBinauralRunning = true;`;

if (!src.includes(targetStartBin)) {
    throw new Error('Target for startBinaural not found');
}
src = src.replace(targetStartBin, replStartBin);

// 2. In stopBinaural, set this.isBinauralRunning = false;
const targetStopBin = `    stopBinaural(fadeMs = 350) {`;
const replStopBin = `    stopBinaural(fadeMs = 350) {
        this.isBinauralRunning = false;`;

if (!src.includes(targetStopBin)) {
    throw new Error('Target for stopBinaural not found');
}
src = src.replace(targetStopBin, replStopBin);

// 3. In startCRTherapy, add this.isCRTherapyRunning = true; and lookahead scheduling
const targetCrSchedulingBlock = `        if (this.crDurationMode === "random") {
            // Cancel fixed interval if active
            if (this.crInterval) {
                clearTimeout(this.crInterval);
            }
            this.crInterval = null;
            // Cancel excess slot timers if voiceCount decreased
            for (let s = this.crVoiceCount; s < 3; s++) {
                if (this.crVoiceTimers[s]) {
                    clearTimeout(this.crVoiceTimers[s]);
                    this.crVoiceTimers[s] = null;
                }
            }
            // Launch independent asynchronous timer loop for each active voice slot
            for (let s = 0; s < this.crVoiceCount; s++) {
                if (!this.crVoiceTimers[s] || voiceCountChanged || prevMode !== "random") {
                    if (this.crVoiceTimers[s]) clearTimeout(this.crVoiceTimers[s]);
                    const staggerMs = s * 160; // gentle initial stagger so voices do not sound in sync
                    this.crVoiceTimers[s] = setTimeout(() => {
                        this.crVoiceTimers[s] = null;
                        this.playCRVoiceSlot(s);
                    }, staggerMs);
                }
            }
        } else {
            // Fixed duration mode: synchronized cycle
            for (let s = 0; s < 3; s++) {
                if (this.crVoiceTimers[s]) {
                    clearTimeout(this.crVoiceTimers[s]);
                    this.crVoiceTimers[s] = null;
                }
            }
            if (!this.crInterval || voiceCountChanged) {
                if (this.crInterval) {
                    clearTimeout(this.crInterval);
                    this.crInterval = null;
                }
                this.crNextStartTime = this.ctx.currentTime + 0.02;
                this.playNextCRTone();
            }
        }
    }`;

const replCrSchedulingBlock = `        this.isCRTherapyRunning = true;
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

if (!src.includes(targetCrSchedulingBlock)) {
    throw new Error('Target for targetCrSchedulingBlock not found');
}
src = src.replace(targetCrSchedulingBlock, replCrSchedulingBlock);

// 4. In stopCRTherapy, add cleanup
const targetStopCr = `    stopCRTherapy() {
        if (this.crInterval) {
            clearTimeout(this.crInterval);
            this.crInterval = null;
        }`;

const replStopCr = `    stopCRTherapy() {
        this.isCRTherapyRunning = false;
        if (this.crSchedulerTimer) {
            clearInterval(this.crSchedulerTimer);
            this.crSchedulerTimer = null;
        }
        if (this.crInterval) {
            clearTimeout(this.crInterval);
            this.crInterval = null;
        }
        this.crPermutationQueue = [];`;

if (!src.includes(targetStopCr)) {
    throw new Error('Target for stopCRTherapy not found');
}
src = src.replace(targetStopCr, replStopCr);

// 5. Replace playCRVoiceSlot and playNextCRTone with lookahead methods and 4-tone CR frequency calculation
const targetCrMethods = `    playCRVoiceSlot(slotIndex) {
        if (!this.isStarted || this.crFrequencies.length === 0 || this.crDurationMode !== "random") return;
        if (slotIndex >= this.crVoiceCount) return;

        // Distribute target frequencies across voices
        if (!this.crSlotTargetSteps) this.crSlotTargetSteps = [0, 1, 2];
        const numTargets = this.crFrequencies.length;
        const targetIdx = this.crSlotTargetSteps[slotIndex] % numTargets;
        const targetFreq = this.crFrequencies[targetIdx];
        this.crSlotTargetSteps[slotIndex] = (targetIdx + 1) % numTargets;

        // Stochastic flank selection across lower and upper stimulation bands
        const isAbove = Math.random() < 0.5;

        const allPitches = [...new Set(this.crFrequencies)].sort((a, b) => a - b);
        const bounds = this.computeCRFlankBounds(targetFreq, isAbove, this.crRangeOctaves, this.crNotchOctaves, allPitches, this.crNotchPlacement);
        const endpoints = this.computeCRSweepEndpoints(bounds.innerFreq, bounds.outerFreq, this.crSweepDirection);

        // Independent random duration for this voice
        const duration = this.crDurationMin + Math.random() * (this.crDurationMax - this.crDurationMin);
        const attack = Math.min(0.04, duration * 0.15);
        const release = Math.min(0.05, duration * 0.15);

        const now = this.ctx.currentTime;
        const startAt = now + 0.01;
        const rawCrVol = (typeof this.crVolume === 'number' && Number.isFinite(this.crVolume)) ? Math.max(0, Math.min(1.0, this.crVolume)) : 0;
        const voiceLevel = rawCrVol <= 0.001 ? 0 : Math.max(0.02, (rawCrVol * 0.35) / Math.sqrt(this.crVoiceCount));

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const panner = this.ctx.createStereoPanner();

        const tonePan = this.crPanByFrequency[targetFreq] !== undefined
            ? this.crPanByFrequency[targetFreq]
            : (this.crPanByFrequency[Math.round(targetFreq)] !== undefined
                ? this.crPanByFrequency[Math.round(targetFreq)]
                : 0);

        panner.pan.setValueAtTime(tonePan, startAt);
        osc.type = "sine";
        osc.frequency.setValueAtTime(endpoints.startFreq, startAt);
        if (this.crSweepDirection !== "straight" && endpoints.startFreq !== endpoints.endFreq) {
            osc.frequency.linearRampToValueAtTime(endpoints.endFreq, startAt + duration);
        }
        gain.gain.setValueAtTime(0, startAt);
        gain.gain.linearRampToValueAtTime(voiceLevel, startAt + attack);
        gain.gain.setValueAtTime(voiceLevel, startAt + duration - release);
        gain.gain.linearRampToValueAtTime(0, startAt + duration);

        osc.connect(gain);
        gain.connect(panner);
        panner.connect(this.crSubmaster || this.masterVolume);

        const voiceObj = { osc, gain, panner, slotIndex };
        this.crOscs.push(voiceObj);

        osc.onended = () => {
            try { osc.disconnect(); } catch (_) {}
            try { gain.disconnect(); } catch (_) {}
            try { panner.disconnect(); } catch (_) {}
            this.crOscs = this.crOscs.filter(v => v !== voiceObj);
        };

        osc.start(startAt);
        osc.stop(startAt + duration);

        if (typeof triggerBimodalHaptic === 'function') {
            try { triggerBimodalHaptic(25); } catch (_) {}
        }

        // Schedule next tone independently for this voice slot
        const pauseMs = 25 + Math.random() * 30; // brief natural articulation pause
        const nextDelayMs = Math.max(10, duration * 1000 + pauseMs);
        this.crVoiceTimers[slotIndex] = setTimeout(() => {
            this.crVoiceTimers[slotIndex] = null;
            if (this.isStarted && this.crDurationMode === "random") {
                this.playCRVoiceSlot(slotIndex);
            }
        }, nextDelayMs);

        this.updateCRStatusReadout();
    }

    playNextCRTone() {
        if (!this.isStarted || this.crFrequencies.length === 0) return;
        if (this.crDurationMode !== "fixed" && this.crDurationMode !== "clinical-tass") return;

        const isClinical = this.crDurationMode === "clinical-tass";
        const maxVoices = isClinical ? 1 : Math.max(1, Math.min(3, Math.round(Number(this.crVoiceCount) || 1)));
        const scheduledVoices = [];

        // Distribute simultaneous voices sequentially across ALL active matched frequencies/overtones
        const candidateBases = [];
        const numTargets = this.crFrequencies.length;
        if (numTargets > 0) {
            if (typeof this.crTargetStep !== 'number') this.crTargetStep = 0;
            for (let i = 0; i < maxVoices; i++) {
                const targetIdx = (this.crTargetStep + i) % numTargets;
                candidateBases.push(this.crFrequencies[targetIdx]);
            }
            this.crTargetStep = (this.crTargetStep + maxVoices) % numTargets;
        } else {
            candidateBases.push(4000);
        }

        const areTonesFarEnoughApart = (fA_start, fA_end, fB_start, fB_end) => {
            const midStart = (fA_start + fB_start) / 2;
            const midEnd = (fA_end + fB_end) / 2;
            const minSepStart = Math.max(30, midStart * 0.025);
            const minSepEnd = Math.max(30, midEnd * 0.025);
            return Math.abs(fA_start - fB_start) >= minSepStart && Math.abs(fA_end - fB_end) >= minSepEnd;
        };

        const duration = isClinical ? 0.145 : this.crCycleSeconds;
        const allPitches = [...new Set(this.crFrequencies)].sort((a, b) => a - b);
        if (typeof this.crFlankStep !== 'number') this.crFlankStep = 0;

        for (let voiceIdx = 0; voiceIdx < maxVoices; voiceIdx++) {
            const targetFreq = candidateBases[voiceIdx];
            let foundSafeTone = false;
            let chosenStart = 0;
            let chosenEnd = 0;

            const prevVoicesForThisTarget = scheduledVoices.filter(v => Math.round(v.targetFreq) === Math.round(targetFreq)).length;
            const isAbove = (voiceIdx === 0) ? (Math.random() < 0.5) : !scheduledVoices[voiceIdx - 1]?.isAbove;
            const flankVoiceIndex = Math.floor(prevVoicesForThisTarget / 2);

            const bounds = this.computeCRFlankBounds(targetFreq, isAbove, this.crRangeOctaves, this.crNotchOctaves, allPitches, this.crNotchPlacement);
            let vOuter = bounds.outerFreq;
            let vInner = bounds.innerFreq;

            if (flankVoiceIndex > 0) {
                vInner = bounds.outerFreq + 0.55 * (bounds.innerFreq - bounds.outerFreq);
                vOuter = bounds.outerFreq;
            } else if (prevVoicesForThisTarget >= 2 || maxVoices >= 4) {
                vOuter = bounds.outerFreq + 0.45 * (bounds.innerFreq - bounds.outerFreq);
                vInner = bounds.innerFreq;
            }

            for (let attempt = 0; attempt < 32; attempt++) {
                const endpoints = this.computeCRSweepEndpoints(vInner, vOuter, this.crSweepDirection);

                const isConflicting = scheduledVoices.some(voice =>
                    !areTonesFarEnoughApart(endpoints.startFreq, endpoints.endFreq, voice.startFrequency, voice.endFrequency)
                );

                if (!isConflicting) {
                    chosenStart = endpoints.startFreq;
                    chosenEnd = endpoints.endFreq;
                    foundSafeTone = true;
                    break;
                }
            }

            if (foundSafeTone) {
                scheduledVoices.push({
                    targetFreq,
                    isAbove,
                    startFrequency: chosenStart,
                    endFrequency: chosenEnd,
                    voiceDuration: duration,
                    voiceAttack: isClinical ? 0.015 : Math.min(0.04, duration * 0.15),
                    voiceRelease: isClinical ? 0.015 : Math.min(0.05, duration * 0.15)
                });
            }
        }

        if (scheduledVoices.length === 0) {
            const targetFreq = candidateBases[0] || this.crFrequencies[0] || 4000;
            const isAbove = Math.random() < 0.5;
            const bounds = this.computeCRFlankBounds(targetFreq, isAbove, this.crRangeOctaves, this.crNotchOctaves, allPitches, this.crNotchPlacement);
            const endpoints = this.computeCRSweepEndpoints(bounds.innerFreq, bounds.outerFreq, this.crSweepDirection);
            scheduledVoices.push({
                targetFreq,
                isAbove,
                startFrequency: endpoints.startFreq,
                endFrequency: endpoints.endFreq,
                voiceDuration: duration,
                voiceAttack: isClinical ? 0.015 : Math.min(0.04, duration * 0.15),
                voiceRelease: isClinical ? 0.015 : Math.min(0.05, duration * 0.15)
            });
        }

        const now = this.ctx.currentTime;
        const startAt = Math.max(this.crNextStartTime ?? now, now + 0.01);
        const rawCrVol = (typeof this.crVolume === 'number' && Number.isFinite(this.crVolume)) ? Math.max(0, Math.min(1.0, this.crVolume)) : 0;
        const voiceLevel = rawCrVol <= 0.001 ? 0 : Math.max(0.02, (rawCrVol * 0.35) / Math.sqrt(scheduledVoices.length));
        const activeFrequencies = [];

        scheduledVoices.forEach(voice => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const panner = this.ctx.createStereoPanner();

            const tonePan = this.crPanByFrequency[voice.targetFreq] !== undefined
                ? this.crPanByFrequency[voice.targetFreq]
                : (this.crPanByFrequency[Math.round(voice.targetFreq)] !== undefined
                    ? this.crPanByFrequency[Math.round(voice.targetFreq)]
                    : 0);

            panner.pan.setValueAtTime(tonePan, startAt);
            osc.type = "sine";
            osc.frequency.setValueAtTime(voice.startFrequency, startAt);
            if (this.crSweepDirection !== "straight" && voice.startFrequency !== voice.endFrequency) {
                osc.frequency.linearRampToValueAtTime(voice.endFrequency, startAt + voice.voiceDuration);
            }
            gain.gain.setValueAtTime(0, startAt);
            gain.gain.linearRampToValueAtTime(voiceLevel, startAt + voice.voiceAttack);
            gain.gain.setValueAtTime(voiceLevel, startAt + voice.voiceDuration - voice.voiceRelease);
            gain.gain.linearRampToValueAtTime(0, startAt + voice.voiceDuration);

            osc.connect(gain);
            gain.connect(panner);
            panner.connect(this.crSubmaster || this.masterVolume);

            const voiceObj = { osc, gain, panner };
            this.crOscs.push(voiceObj);
            osc.onended = () => {
                try { osc.disconnect(); } catch (_) {}
                try { gain.disconnect(); } catch (_) {}
                try { panner.disconnect(); } catch (_) {}
                this.crOscs = this.crOscs.filter(activeVoice => activeVoice !== voiceObj);
            };
            osc.start(startAt);
            osc.stop(startAt + voice.voiceDuration);

            const isSweeping = (this.crSweepDirection !== "straight" && Math.round(voice.startFrequency) !== Math.round(voice.endFrequency));
            activeFrequencies.push(isSweeping
                ? \`\${Math.round(voice.startFrequency)}→\${Math.round(voice.endFrequency)}\`
                : \`\${Math.round(voice.startFrequency)}\`);
        });

        if (isClinical) {
            this.crClinicalStep = ((this.crClinicalStep || 0) + 1);
            // In 1.5 Hz CR, 1 cycle = 4 tones. 3 cycles ON = 12 tones.
            // After 12 tones, pause for 2 full cycles (1.334 seconds).
            const isMacroPause = (this.crClinicalStep % 12 === 0);
            const stepGap = 0.022; // 145ms burst + 22ms gap = 167ms (1.5 Hz per tone slot)
            const pauseSec = isMacroPause ? 1.334 : 0;
            this.crNextStartTime = startAt + duration + stepGap + pauseSec;
        } else {
            this.crNextStartTime = startAt + duration;
        }

        if (typeof triggerBimodalHaptic === 'function') {
            try { triggerBimodalHaptic(35); } catch (_) {}
        }

        this.updateCRStatusReadout();

        const lookAhead = Math.min(0.05, duration / 2);
        const nextScheduleDelay = Math.max(0, (this.crNextStartTime - now - lookAhead) * 1000);
        this.crInterval = setTimeout(() => {
            this.crInterval = null;
            if (this.isStarted && (this.crDurationMode === "fixed" || this.crDurationMode === "clinical-tass")) {
                this.playNextCRTone();
            }
        }, nextScheduleDelay);
    }`;

const replCrMethods = `    // Acoustic CR 4-Quadrant Flank Tone Computation (Peter Tass Clinical Protocol)
    getCR4Frequencies(targetFreq) {
        const notchOct = Math.max(0.08, this.crNotchOctaves || 0.1667);
        const rangeOct = Math.max(0.12, this.crRangeOctaves || 0.5);
        const notchRatio = Math.pow(2, notchOct / 2);
        const edgeLower = targetFreq / notchRatio;
        const edgeUpper = targetFreq * notchRatio;

        // 2 distinct logarithmically distributed frequencies below the notch
        const f1 = edgeLower * Math.pow(2, -rangeOct);
        const f2 = edgeLower * Math.pow(2, -rangeOct * 0.42);

        // 2 distinct logarithmically distributed frequencies above the notch
        const f3 = edgeUpper * Math.pow(2, rangeOct * 0.42);
        const f4 = edgeUpper * Math.pow(2, rangeOct);

        return [Math.round(f1), Math.round(f2), Math.round(f3), Math.round(f4)];
    }

    // Dynamic Permutation Queue: Shuffles all 4 flank tones per cycle so every cycle plays a randomized order
    getNextCRBurstTone() {
        if (!this.crPermutationQueue || this.crPermutationQueue.length === 0) {
            const allTones = [];
            const targets = (this.crFrequencies && this.crFrequencies.length > 0) ? this.crFrequencies : [4000];
            targets.forEach(target => {
                const quad = this.getCR4Frequencies(target);
                quad.forEach(f => {
                    allTones.push({ freq: f, target });
                });
            });
            // Fisher-Yates shuffle
            for (let i = allTones.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [allTones[i], allTones[j]] = [allTones[j], allTones[i]];
            }
            this.crPermutationQueue = allTones;
        }
        return this.crPermutationQueue.shift();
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
    }`;

if (!src.includes(targetCrMethods)) {
    throw new Error('Target for playCRVoiceSlot and playNextCRTone not found');
}
src = src.replace(targetCrMethods, replCrMethods);

fs.writeFileSync('js/audio-engine.js', src, 'utf8');
console.log('Successfully updated js/audio-engine.js with lookahead scheduler and 4-tone CR randomization!');
