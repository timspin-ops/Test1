const fs = require('fs');

let code = fs.readFileSync('js/app.js', 'utf8');

// =========================================================================
// 1. UPDATE prepareStudioFromCurrentPlayback
// =========================================================================
const oldPrepareStart = code.indexOf('function prepareStudioFromCurrentPlayback() {');
const oldPrepareEnd = code.indexOf('window.syncStudioWithCurrentPlayback = prepareStudioFromCurrentPlayback;', oldPrepareStart);

if (oldPrepareStart === -1 || oldPrepareEnd === -1) {
    console.error('Could not find prepareStudioFromCurrentPlayback');
    process.exit(1);
}

const newPrepareFunc = `function prepareStudioFromCurrentPlayback() {
    const audio = window.audio;
    const consumer = window.consumerState;
    const currentTrack = consumer ? consumer.currentTrack : null;

    let noiseTypeToPreload = null;
    let noiseVolToPreload = 0.5;
    let crVolToPreload = 0.5;
    let binVolToPreload = 0.3;
    let binProgramToPreload = 'calm-focus';

    let isNoiseOn = false;
    let isCROn = false;
    let isBinOn = false;

    // 1. Detect what was playing on Home / Relief
    if (audio) {
        if (audio.activeNoiseType) {
            noiseTypeToPreload = audio.activeNoiseType;
        }
        if (audio.noiseGain && audio.noiseGain.gain && audio.noiseGain.gain.value > 0.01) {
            noiseVolToPreload = audio.noiseGain.gain.value;
        }
        if (audio.crVolume && audio.crVolume > 0.01) {
            crVolToPreload = audio.crVolume;
        }
        if (audio.binauralVolume && audio.binauralVolume > 0.01) {
            binVolToPreload = audio.binauralVolume;
        }

        const isMediaPlaying = Boolean((audio.standaloneMediaAudio && !audio.standaloneMediaAudio.paused) ||
                                       (audio.standaloneDeckA && !audio.standaloneDeckA.paused) ||
                                       (audio.mediaBufferSource));
        const isNoiseGainActive = Boolean(audio.noiseGain && audio.noiseGain.gain && audio.noiseGain.gain.value > 0.001);
        const isHearthPlaying = Boolean(consumer && consumer.isPlayingHearth);

        if (isMediaPlaying || isNoiseGainActive || isHearthPlaying) {
            isNoiseOn = true;
        }
        if (audio.isCRTherapyRunning || (audio.crOscs && audio.crOscs.length > 0)) {
            isCROn = true;
        }
        if (audio.isBinauralRunning) {
            isBinOn = true;
        }
    }

    // Inspect consumerState atmosphere
    if (!noiseTypeToPreload && consumer && consumer.activeAtmosphere) {
        const atmo = consumer.activeAtmosphere;
        if (atmo === 'rain') noiseTypeToPreload = 'media-forest-rain';
        else if (atmo === 'surf') noiseTypeToPreload = 'media-ocean-swell';
        else if (atmo === 'forest') noiseTypeToPreload = 'media-forest-breeze';
        else if (atmo === 'focus') { noiseTypeToPreload = 'pink'; binProgramToPreload = 'alpha'; isBinOn = true; }
        if (consumer.isPlayingHearth) isNoiseOn = true;
    }

    // Inspect currentTrack for presets and favorites
    if (currentTrack) {
        if (currentTrack.type === 'atmosphere' && currentTrack.atmosphere) {
            const atmo = currentTrack.atmosphere;
            if (atmo === 'rain') noiseTypeToPreload = 'media-forest-rain';
            else if (atmo === 'surf') noiseTypeToPreload = 'media-ocean-swell';
            else if (atmo === 'forest') noiseTypeToPreload = 'media-forest-breeze';
            else if (atmo === 'focus') { noiseTypeToPreload = 'pink'; binProgramToPreload = 'alpha'; isBinOn = true; }
            isNoiseOn = true;
        } else if (currentTrack.type === 'preset' && currentTrack.presetKey) {
            const pKey = currentTrack.presetKey;
            isNoiseOn = true;
            if (pKey === 'babbling-brook') noiseTypeToPreload = 'media-babbling-brook';
            else if (pKey === 'oceanic-breath') { noiseTypeToPreload = 'media-ocean-waves'; isBinOn = true; }
            else if (pKey === 'sleep') { noiseTypeToPreload = 'media-relaxing-rain'; isBinOn = true; }
            else if (pKey === 'forest-twilight') { noiseTypeToPreload = 'media-forest-night'; isBinOn = true; }
            else if (pKey === 'thunder-serenity') noiseTypeToPreload = 'media-rain-thunder';
            else if (pKey === 'wind-whiteout') noiseTypeToPreload = 'media-howling-wind';
            else if (pKey === 'focus') { noiseTypeToPreload = 'pink'; isBinOn = true; }
            else if (pKey === 'stress') { noiseTypeToPreload = 'brown'; isBinOn = true; }
            else if (pKey === 'cr-neuromod') { noiseTypeToPreload = 'pink'; isCROn = true; }
            else if (pKey === 'gamma-sensory' || pKey === 'gamma40-sensory') noiseTypeToPreload = 'gamma-40';
        } else if (currentTrack.type === 'mix' && currentTrack.data) {
            const m = currentTrack.data.settings || currentTrack.data;
            if (m.noiseType) noiseTypeToPreload = m.noiseType;
            if (m.noiseVolume) noiseVolToPreload = parseFloat(m.noiseVolume) || 0.5;
            if (m.crVolume || m.therapyVolume) crVolToPreload = parseFloat(m.crVolume || m.therapyVolume) || 0.5;
            if (m.binauralVolume) binVolToPreload = parseFloat(m.binauralVolume) || 0.3;
            if (m.noiseOn !== undefined) isNoiseOn = Boolean(m.noiseOn);
            if (m.crOn !== undefined) isCROn = Boolean(m.crOn);
            if (m.binOn !== undefined) isBinOn = Boolean(m.binOn);
        }
    }

    if (!noiseTypeToPreload) {
        noiseTypeToPreload = 'media-forest-rain';
    }

    // 2. Preload module parameters
    const noiseSelect = document.getElementById('noiseType');
    const noiseVolSlider = document.getElementById('noiseVolumeSlider');
    const noiseVolLabel = document.getElementById('noiseVolLabel');
    const therapyVolSlider = document.getElementById('therapyVolumeSlider');
    const therapyVolLabel = document.getElementById('therapyVolLabel');
    const binVolSlider = document.getElementById('binauralVolumeSlider');
    const binVolLabel = document.getElementById('binauralVolLabel');
    const binProgSelect = document.getElementById('binauralProgramSelect');

    if (noiseSelect && noiseTypeToPreload) {
        const exists = Array.from(noiseSelect.options).some(o => o.value === noiseTypeToPreload);
        if (exists) noiseSelect.value = noiseTypeToPreload;
    }
    if (noiseVolSlider) {
        noiseVolSlider.value = noiseVolToPreload;
        if (noiseVolLabel) noiseVolLabel.textContent = Math.round(noiseVolToPreload * 100) + '%';
    }
    if (therapyVolSlider) {
        therapyVolSlider.value = crVolToPreload;
        if (therapyVolLabel) therapyVolLabel.textContent = Math.round(crVolToPreload * 100) + '%';
    }
    if (binVolSlider) {
        binVolSlider.value = binVolToPreload;
        if (binVolLabel) binVolLabel.textContent = Math.round(binVolToPreload * 100) + '%';
    }
    if (binProgSelect && binProgramToPreload) {
        binProgSelect.value = binProgramToPreload;
    }

    // 3. User requested: Preload modules AND turn them ON if they were in use on home/favorite
    const noiseToggle = document.getElementById('masterNoiseToggle');
    const crToggle = document.getElementById('masterTherapyToggle');
    const binToggle = document.getElementById('masterBinauralToggle');

    if (noiseToggle) noiseToggle.checked = Boolean(isNoiseOn);
    if (crToggle) crToggle.checked = Boolean(isCROn);
    if (binToggle) binToggle.checked = Boolean(isBinOn);

    // 4. Update UI cards, LEDs, hints, and meters
    if (typeof updateSuiteButtonsUI === 'function') {
        updateSuiteButtonsUI();
    }
    if (typeof syncModuleVisibility === 'function') {
        syncModuleVisibility();
    }
    if (typeof updateModuleOutputMeters === 'function') {
        updateModuleOutputMeters();
    }

    // 5. Seamless audio: keep audio playing smoothly without interruption or reset
    if (audio && typeof audio.ensureRunning === 'function') {
        audio.ensureRunning();
    }
}
window.prepareStudioFromCurrentPlayback = prepareStudioFromCurrentPlayback;
window.syncStudioWithCurrentPlayback = prepareStudioFromCurrentPlayback;`;

code = code.slice(0, oldPrepareStart) + newPrepareFunc + code.slice(oldPrepareEnd + 'window.syncStudioWithCurrentPlayback = prepareStudioFromCurrentPlayback;'.length);

// =========================================================================
// 2. UPDATE captureCurrentSuiteSettings to save ALL CR parameters
// =========================================================================
const oldCaptureCr = `        crRange: document.getElementById('therapyRange')?.value || '0.1667',
        crDurationPreset: document.getElementById('crDurationPreset')?.value || 'fixed-2.0',
        crSweepDirection: document.getElementById('crSweepDirection')?.value || 'straight',
        crVoiceCount: document.getElementById('crVoiceCount')?.value || '1',
        crNotchPlacement: document.getElementById('crNotchPlacement')?.value || 'outside',`;

const newCaptureCr = `        crRange: document.getElementById('therapyRange')?.value || '0.1667',
        crDurationPreset: document.getElementById('crDurationPreset')?.value || 'fixed-2.0',
        crDurationMode: document.querySelector('input[name="durationMode"]:checked')?.value || 'fixed',
        durationMode: document.querySelector('input[name="durationMode"]:checked')?.value || 'fixed',
        fixedDuration: document.getElementById('fixedDuration')?.value || '2',
        crFixedDuration: document.getElementById('fixedDuration')?.value || '2',
        randomDurationMin: document.getElementById('randomDurationMin')?.value || '0.5',
        crRandomDurationMin: document.getElementById('randomDurationMin')?.value || '0.5',
        randomDurationMax: document.getElementById('randomDurationMax')?.value || '2.5',
        crRandomDurationMax: document.getElementById('randomDurationMax')?.value || '2.5',
        crSweepDirection: document.getElementById('crSweepDirection')?.value || 'straight',
        crVoiceCount: document.getElementById('crVoiceCount')?.value || '1',
        crNotchPlacement: document.getElementById('crNotchPlacement')?.value || 'outside',
        crNotchAvoid: Boolean(document.getElementById('crNotchAvoid')?.checked),`;

code = code.replace(oldCaptureCr, newCaptureCr);

// =========================================================================
// 3. UPDATE saveCurrentMixAsUserPreset to save ALL CR parameters
// =========================================================================
const oldSavePresetCr = `            therapyVolume: document.getElementById('therapyVolumeSlider')?.value || '0.5',
            crRange: document.getElementById('therapyRange')?.value || '0.1667',
            crDurationPreset: document.getElementById('crDurationPreset')?.value || 'fixed-2.0',
            crSweepDirection: document.getElementById('crSweepDirection')?.value || 'straight',
            crVoiceCount: document.getElementById('crVoiceCount')?.value || '1',
            crNotchPlacement: document.getElementById('crNotchPlacement')?.value || 'outside',`;

const newSavePresetCr = `            therapyVolume: document.getElementById('therapyVolumeSlider')?.value || '0.5',
            crRange: document.getElementById('therapyRange')?.value || '0.1667',
            crDurationPreset: document.getElementById('crDurationPreset')?.value || 'fixed-2.0',
            crDurationMode: document.querySelector('input[name="durationMode"]:checked')?.value || 'fixed',
            durationMode: document.querySelector('input[name="durationMode"]:checked')?.value || 'fixed',
            fixedDuration: document.getElementById('fixedDuration')?.value || '2',
            crFixedDuration: document.getElementById('fixedDuration')?.value || '2',
            randomDurationMin: document.getElementById('randomDurationMin')?.value || '0.5',
            crRandomDurationMin: document.getElementById('randomDurationMin')?.value || '0.5',
            randomDurationMax: document.getElementById('randomDurationMax')?.value || '2.5',
            crRandomDurationMax: document.getElementById('randomDurationMax')?.value || '2.5',
            crSweepDirection: document.getElementById('crSweepDirection')?.value || 'straight',
            crVoiceCount: document.getElementById('crVoiceCount')?.value || '1',
            crNotchPlacement: document.getElementById('crNotchPlacement')?.value || 'outside',
            crNotchAvoid: Boolean(document.getElementById('crNotchAvoid')?.checked),`;

code = code.replace(oldSavePresetCr, newSavePresetCr);

// =========================================================================
// 4. UPDATE applyMixSettingsToSuite to restore ALL CR parameters
// =========================================================================
const oldApplyMixCr = `    var crPlace = document.getElementById('crNotchPlacement');
    if (crPlace && s.crNotchPlacement !== undefined) crPlace.value = s.crNotchPlacement;`;

const newApplyMixCr = `    var crPlace = document.getElementById('crNotchPlacement');
    if (crPlace && s.crNotchPlacement !== undefined) crPlace.value = s.crNotchPlacement;

    // Restore CR Duration Mode & Timings (preserve 0.1s, random bounds, etc.)
    var durMode = s.crDurationMode || s.durationMode || 'fixed';
    var durRadio = document.querySelector(\`input[name="durationMode"][value="\${durMode}"]\`);
    if (durRadio) {
        durRadio.checked = true;
        durRadio.dispatchEvent(new Event('change', { bubbles: true }));
    }
    var fixedDurEl = document.getElementById('fixedDuration');
    if (fixedDurEl && (s.crFixedDuration !== undefined || s.fixedDuration !== undefined)) {
        fixedDurEl.value = (s.crFixedDuration !== undefined ? s.crFixedDuration : s.fixedDuration);
    }
    var randMinEl = document.getElementById('randomDurationMin');
    if (randMinEl && (s.crRandomDurationMin !== undefined || s.randomDurationMin !== undefined)) {
        randMinEl.value = (s.crRandomDurationMin !== undefined ? s.crRandomDurationMin : s.randomDurationMin);
    }
    var randMaxEl = document.getElementById('randomDurationMax');
    if (randMaxEl && (s.crRandomDurationMax !== undefined || s.randomDurationMax !== undefined)) {
        randMaxEl.value = (s.crRandomDurationMax !== undefined ? s.crRandomDurationMax : s.randomDurationMax);
    }
    var crNotchAvoidEl = document.getElementById('crNotchAvoid');
    if (crNotchAvoidEl && s.crNotchAvoid !== undefined) {
        crNotchAvoidEl.checked = Boolean(s.crNotchAvoid);
    }
    if (typeof syncDurationControls === 'function') {
        syncDurationControls();
    }`;

code = code.replace(oldApplyMixCr, newApplyMixCr);

// =========================================================================
// 5. UPDATE applyUserPresetToSuite to restore ALL CR parameters
// =========================================================================
const oldApplyPresetCr = `    const crNotchEl = document.getElementById('crNotchPlacement');
    if (crNotchEl && s.crNotchPlacement !== undefined) crNotchEl.value = s.crNotchPlacement;`;

const newApplyPresetCr = `    const crNotchEl = document.getElementById('crNotchPlacement');
    if (crNotchEl && s.crNotchPlacement !== undefined) crNotchEl.value = s.crNotchPlacement;

    // Restore CR Duration Mode & Timings (preserve 0.1s, random bounds, etc.)
    const durMode = s.crDurationMode || s.durationMode || 'fixed';
    const durRadio = document.querySelector(\`input[name="durationMode"][value="\${durMode}"]\`);
    if (durRadio) {
        durRadio.checked = true;
        durRadio.dispatchEvent(new Event('change', { bubbles: true }));
    }
    const fixedDurEl = document.getElementById('fixedDuration');
    if (fixedDurEl && (s.crFixedDuration !== undefined || s.fixedDuration !== undefined)) {
        fixedDurEl.value = (s.crFixedDuration !== undefined ? s.crFixedDuration : s.fixedDuration);
    }
    const randMinEl = document.getElementById('randomDurationMin');
    if (randMinEl && (s.crRandomDurationMin !== undefined || s.randomDurationMin !== undefined)) {
        randMinEl.value = (s.crRandomDurationMin !== undefined ? s.crRandomDurationMin : s.randomDurationMin);
    }
    const randMaxEl = document.getElementById('randomDurationMax');
    if (randMaxEl && (s.crRandomDurationMax !== undefined || s.randomDurationMax !== undefined)) {
        randMaxEl.value = (s.crRandomDurationMax !== undefined ? s.crRandomDurationMax : s.randomDurationMax);
    }
    const crNotchAvoidEl = document.getElementById('crNotchAvoid');
    if (crNotchAvoidEl && s.crNotchAvoid !== undefined) {
        crNotchAvoidEl.checked = Boolean(s.crNotchAvoid);
    }
    if (typeof syncDurationControls === 'function') {
        syncDurationControls();
    }`;

code = code.replace(oldApplyPresetCr, newApplyPresetCr);

// =========================================================================
// 6. UPDATE playRawMixLayers to use full user-edited CR duration settings
// =========================================================================
const oldPlayRawCr = `        var crPlacement = settings.crNotchPlacement || 'outside';
        var crDur = (settings.crDurationPreset && parseFloat(settings.crDurationPreset)) || 2.0;

        window.audio.startCRTherapy(
            targets,
            crRange,
            crVol,
            { mode: 'fixed', fixed: crDur },
            {
                voiceCount: crVoices,
                sweepDirection: crSweep,
                tonePans: [0],
                notchOctaves: crRange,
                notchPlacement: crPlacement
            }
        );`;

const newPlayRawCr = `        var crPlacement = settings.crNotchPlacement || 'outside';

        // Extract FULL user-edited duration settings (preserve 0.1s, random bounds, custom modes)
        var durMode = settings.crDurationMode || settings.durationMode || (settings.crDurationSettings && settings.crDurationSettings.mode) || 'fixed';
        var fixedVal = settings.crFixedDuration !== undefined ? parseFloat(settings.crFixedDuration) : (settings.fixedDuration !== undefined ? parseFloat(settings.fixedDuration) : ((settings.crDurationPreset && parseFloat(settings.crDurationPreset)) || 2.0));
        var minVal = settings.crRandomDurationMin !== undefined ? parseFloat(settings.crRandomDurationMin) : (settings.randomDurationMin !== undefined ? parseFloat(settings.randomDurationMin) : 0.5);
        var maxVal = settings.crRandomDurationMax !== undefined ? parseFloat(settings.crRandomDurationMax) : (settings.randomDurationMax !== undefined ? parseFloat(settings.randomDurationMax) : 2.5);

        var durationSettings = {
            mode: durMode,
            fixed: Number.isFinite(fixedVal) ? fixedVal : 2.0,
            min: Number.isFinite(minVal) ? minVal : 0.5,
            max: Number.isFinite(maxVal) ? maxVal : 2.5
        };

        window.audio.startCRTherapy(
            targets,
            crRange,
            crVol,
            durationSettings,
            {
                voiceCount: crVoices,
                sweepDirection: crSweep,
                tonePans: [0],
                notchOctaves: crRange,
                notchPlacement: crPlacement
            }
        );`;

code = code.replace(oldPlayRawCr, newPlayRawCr);

// =========================================================================
// 7. UPDATE normalizeSpectrumLevel for rich high-frequency waveform detail
// =========================================================================
const oldNormCode = `            // High-frequency acoustic air lift for natural field recordings (rain, ocean, forest, waterfall)
            const isNatureRecording = activeType.startsWith('media-') || ['ocean', 'surf', 'rain', 'forest', 'waterfall', 'brook'].includes(activeType);
            const highTilt = (isNatureRecording && !isNearTone && freq > 1500)
                ? (1.0 + Math.min(0.35, ((freq - 1500) / 7000) * 0.35))
                : 1.0;

            const scaled = rawLevel * lowScale * highTilt * noiseScale;
            const x = Math.min(1.0, scaled / 255);
            // Perceptual curve: maps ambient floor gently to oceanic teal / electric cyan,
            // reserving >= 0.75 for strong swells and >= 0.82 strictly for pure matched therapy tones
            const norm = Math.pow(x, 1.15);
            return Math.max(0, Math.min(1, norm));`;

const newNormCode = `            // High-frequency acoustic air & texture boost for natural field recordings and noise
            let tilt = 1.0;
            if (!isNearTone && freq > 1000) {
                // Progressive high-end acoustic lift up to 2.2x at 6kHz - 14kHz so droplet textures and air sizzle are visible
                tilt = 1.0 + Math.min(1.8, Math.pow((freq - 1000) / 6000, 1.2) * 1.8);
            }

            const scaled = rawLevel * lowScale * tilt * noiseScale;
            const x = Math.min(1.0, scaled / 255);
            // Perceptual dynamic range gamma curve: lifts subtle ambient textures into the visible 0.20 - 0.55 range
            const norm = Math.pow(x, 0.78);
            return Math.max(0, Math.min(1, norm));`;

code = code.replace(oldNormCode, newNormCode);

fs.writeFileSync('js/app.js', code, 'utf8');
console.log('✓ Successfully applied all updates to js/app.js!');
