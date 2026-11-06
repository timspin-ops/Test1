const fs = require('fs');

// =========================================================================
// 1. UPDATE index.html: Remove "Vol" tags and extend quickFreqSlider min
// =========================================================================
let html = fs.readFileSync('index.html', 'utf8');

// Remove <span class="vol-label-tag">Vol</span>
html = html.replace(/<span class="vol-label-tag">Vol<\/span>\s*/g, '');

// Extend quickFreqSlider min from 5500 to 100
html = html.replace('id="quickFreqSlider" min="5500"', 'id="quickFreqSlider" min="100"');
html = html.replace('id="resultsFineSlider" min="7700" max="8300"', 'id="resultsFineSlider" min="100" max="16000"');

fs.writeFileSync('index.html', html, 'utf8');
console.log('✓ Updated index.html');

// =========================================================================
// 2. UPDATE style.css: Clean suite-volume-row layout
// =========================================================================
let css = fs.readFileSync('style.css', 'utf8');

// Ensure suite-volume-row expands slider nicely
if (!css.includes('.suite-volume-row input[type="range"]')) {
    css += `
/* Full-width clean slider row without cramped Vol tag */
.suite-volume-row {
    display: flex !important;
    align-items: center !important;
    gap: 8px !important;
    width: 100% !important;
    padding: 2px 0 !important;
}
.suite-volume-row input[type="range"] {
    flex: 1 1 auto !important;
    min-width: 60px !important;
}
.suite-volume-row .vol-num-pill {
    min-width: 38px !important;
    text-align: right !important;
    font-size: 11px !important;
    font-weight: 700 !important;
    color: var(--text-secondary, #94a3b8) !important;
}
`;
    fs.writeFileSync('style.css', css, 'utf8');
    console.log('✓ Updated style.css');
}

// =========================================================================
// 3. UPDATE js/app.js:
//   a) Safe viewDashboard redirect to viewReliefNow in consumer mode
//   b) Results fine slider extended down to 100 Hz
//   c) Quick match ranges extended to low frequencies
//   d) Update bottom Now Playing island on favorite/journey clicks
//   e) Absolute silence when volume slider is at 0
// =========================================================================
let appJs = fs.readFileSync('js/app.js', 'utf8');

// 3a. In switchAppView, prevent blank screen by redirecting viewDashboard to viewReliefNow in consumer mode
const switchViewOld = `function switchAppView(viewId, isBack = false) {
    if (!viewId) return;`;

const switchViewNew = `function switchAppView(viewId, isBack = false) {
    if (!viewId) return;
    if (viewId === 'viewDashboard' && document.body && document.body.classList.contains('consumer-mode')) {
        viewId = 'viewReliefNow';
    }`;

if (appJs.includes(switchViewOld)) {
    appJs = appJs.replace(switchViewOld, switchViewNew);
    console.log('✓ Prevented blank screen in switchAppView');
}

// In resumePlaybackAfterPitchMatch, ensure targetView never defaults to viewDashboard in consumer mode
appJs = appJs.replace(
    `targetView = (state && state.originView && state.originView !== 'viewPitchMatch' && state.originView !== 'viewFindMySound')
            ? state.originView
            : 'viewReliefNow';`,
    `targetView = (state && state.originView && state.originView !== 'viewPitchMatch' && state.originView !== 'viewFindMySound' && state.originView !== 'viewDashboard')
            ? state.originView
            : 'viewReliefNow';`
);

// In btnDetailedApplyRelief, ensure it explicitly goes to viewReliefNow and cleans up all state
const oldBtnDetailed = `            closeDetailedPsychoacousticWizard();

            if (typeof switchAppView === 'function') {
                switchAppView('viewReliefNow');
            }`;

const newBtnDetailed = `            closeDetailedPsychoacousticWizard();
            playbackStateBeforePitchMatch = null;

            if (typeof switchAppView === 'function') {
                switchAppView('viewReliefNow', false);
            }`;

appJs = appJs.replace(oldBtnDetailed, newBtnDetailed);

// 3b. Results fine slider extended down to 100 Hz
appJs = appJs.replace(
    `var microMin = Math.max(20, primary - 300);
    var microMax = Math.min(20000, primary + 300);`,
    `var microMin = 100;
    var microMax = Math.min(18000, Math.max(12000, primary + 2000));`
);

// 3c. In syncQuickWizardRangeUI, ensure 'high' range allows low slider adjustments down to 250 Hz
appJs = appJs.replace(
    `high: { min: 5500, max: 14000, step: 50, def: 7500 }`,
    `high: { min: 250, max: 16000, step: 25, def: 7500 }`
);

// 3d. Update bottom Now Playing island on favorite/journey clicks
// Inside applyInstantTherapyPreset:
const oldPresetEnd = `    updateTherapyMix();
    addLogEntry('🧘 Preset Activated', \`Instant Journey: \${journeyName} started\`, 'therapy');`;

const newPresetEnd = `    updateTherapyMix();
    addLogEntry('🧘 Preset Activated', \`Instant Journey: \${journeyName} started\`, 'therapy');

    const meta = (typeof JOURNEY_METADATA_MAP !== 'undefined') ? JOURNEY_METADATA_MAP[presetKey] : null;
    const subText = meta ? meta.sub : 'Acoustic Relief Protocol';
    const displayName = journeyName || (meta ? meta.title : 'Relief Journey');

    if (typeof updateConsumerNowPlaying === 'function') {
        updateConsumerNowPlaying(displayName, '⭐', [subText], true);
    }`;

if (appJs.includes(oldPresetEnd)) {
    appJs = appJs.replace(oldPresetEnd, newPresetEnd);
    console.log('✓ Added Now Playing update to applyInstantTherapyPreset');
}

// Inside loadAndPlayPresetInHearth:
const oldHearthPreset = `    updateQuickFavPillHighlight(presetKey);
    startActiveHearthTrack();`;

const newHearthPreset = `    updateQuickFavPillHighlight(presetKey);
    if (typeof updateConsumerNowPlaying === 'function') {
        updateConsumerNowPlaying(title, '⭐', [sub], true);
    }
    startActiveHearthTrack();`;

if (appJs.includes(oldHearthPreset)) {
    appJs = appJs.replace(oldHearthPreset, newHearthPreset);
    console.log('✓ Added Now Playing update to loadAndPlayPresetInHearth');
}

// Inside loadAndPlayMixInHearth:
const oldHearthMix = `    startActiveHearthTrack();`;
const newHearthMix = `    if (typeof updateConsumerNowPlaying === 'function') {
        updateConsumerNowPlaying(cleanName, '🛠', layers, true);
    }
    startActiveHearthTrack();`;

if (appJs.includes(oldHearthMix)) {
    appJs = appJs.replace(oldHearthMix, newHearthMix);
    console.log('✓ Added Now Playing update to loadAndPlayMixInHearth');
}

// 3e. In updateTherapyMix, ensure volume 0 immediately mutes
const oldNoiseMute = `audio.startNoise(
            noiseType,
            noiseVol,
            notchOn,`;

const newNoiseMute = `if (noiseVol <= 0.001 && audio.noiseGain && audio.noiseGain.gain && audio.ctx) {
            audio.noiseGain.gain.cancelScheduledValues(audio.ctx.currentTime);
            audio.noiseGain.gain.setValueAtTime(0, audio.ctx.currentTime);
            if (audio.standaloneMediaAudio) audio.standaloneMediaAudio.volume = 0;
            if (audio.standaloneDeckA) audio.standaloneDeckA.volume = 0;
            if (audio.standaloneDeckB) audio.standaloneDeckB.volume = 0;
        }
        audio.startNoise(
            noiseType,
            noiseVol,
            notchOn,`;

if (appJs.includes(oldNoiseMute)) {
    appJs = appJs.replace(oldNoiseMute, newNoiseMute);
    console.log('✓ Added instant 0 mute for Noise in updateTherapyMix');
}

fs.writeFileSync('js/app.js', appJs, 'utf8');
console.log('✓ Updated js/app.js');

// =========================================================================
// 4. UPDATE js/audio-engine.js: Absolute zero volume handling
// =========================================================================
let engineJs = fs.readFileSync('js/audio-engine.js', 'utf8');

// In startNoise:
engineJs = engineJs.replace(
    `const calibratedVol = rawVol <= 0.001 ? 0 : Math.max(0, Math.min(1.0, rawVol * soundscapeGainFactor));
        this.noiseGain.gain.setTargetAtTime(calibratedVol, this.ctx.currentTime, 0.04);`,
    `const calibratedVol = rawVol <= 0.001 ? 0 : Math.max(0, Math.min(1.0, rawVol * soundscapeGainFactor));
        if (calibratedVol === 0) {
            this.noiseGain.gain.cancelScheduledValues(this.ctx.currentTime);
            this.noiseGain.gain.setValueAtTime(0, this.ctx.currentTime);
        } else {
            this.noiseGain.gain.setTargetAtTime(calibratedVol, this.ctx.currentTime, 0.04);
        }`
);

// In startCRTherapy:
engineJs = engineJs.replace(
    `const liveVoiceLevel = this.crVolume <= 0.001 ? 0 : Math.max(0.02, (this.crVolume * 0.35) / Math.sqrt(Math.max(1, this.crVoiceCount || 1)));
            this.crOscs.forEach(({ gain }) => {
                try {
                    gain.gain.cancelScheduledValues(now);
                    gain.gain.setTargetAtTime(liveVoiceLevel, now, 0.02);
                } catch (_) {}
            });`,
    `const liveVoiceLevel = this.crVolume <= 0.001 ? 0 : Math.max(0.02, (this.crVolume * 0.35) / Math.sqrt(Math.max(1, this.crVoiceCount || 1)));
            this.crOscs.forEach(({ gain }) => {
                try {
                    gain.gain.cancelScheduledValues(now);
                    if (liveVoiceLevel === 0) {
                        gain.gain.setValueAtTime(0, now);
                    } else {
                        gain.gain.setTargetAtTime(liveVoiceLevel, now, 0.02);
                    }
                } catch (_) {}
            });`
);

fs.writeFileSync('js/audio-engine.js', engineJs, 'utf8');
console.log('✓ Updated js/audio-engine.js');
