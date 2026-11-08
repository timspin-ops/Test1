const fs = require('fs');

let code = fs.readFileSync('js/app.js', 'utf8');

// Replace syncStudioWithCurrentPlayback with prepareStudioFromCurrentPlayback implementing Option 1 with preloading
const oldSyncFuncStart = code.indexOf('function syncStudioWithCurrentPlayback() {');
const oldSyncFuncEnd = code.indexOf('window.syncStudioWithCurrentPlayback = syncStudioWithCurrentPlayback;', oldSyncFuncStart);

if (oldSyncFuncStart === -1 || oldSyncFuncEnd === -1) {
    console.error('Could not find syncStudioWithCurrentPlayback');
    process.exit(1);
}

const newOption1Func = `function prepareStudioFromCurrentPlayback() {
    const audio = window.audio;
    const consumer = window.consumerState;
    const currentTrack = consumer ? consumer.currentTrack : null;

    let noiseTypeToPreload = null;
    let noiseVolToPreload = 0.5;
    let crVolToPreload = 0.5;
    let binVolToPreload = 0.3;
    let binProgramToPreload = 'calm-focus';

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
    }

    // Inspect consumerState atmosphere
    if (!noiseTypeToPreload && consumer && consumer.activeAtmosphere) {
        const atmo = consumer.activeAtmosphere;
        if (atmo === 'rain') noiseTypeToPreload = 'media-forest-rain';
        else if (atmo === 'surf') noiseTypeToPreload = 'media-ocean-swell';
        else if (atmo === 'forest') noiseTypeToPreload = 'media-forest-breeze';
        else if (atmo === 'focus') { noiseTypeToPreload = 'pink'; binProgramToPreload = 'alpha'; }
    }

    // Inspect currentTrack for presets and favorites
    if (currentTrack) {
        if (currentTrack.type === 'atmosphere' && currentTrack.atmosphere) {
            const atmo = currentTrack.atmosphere;
            if (atmo === 'rain') noiseTypeToPreload = 'media-forest-rain';
            else if (atmo === 'surf') noiseTypeToPreload = 'media-ocean-swell';
            else if (atmo === 'forest') noiseTypeToPreload = 'media-forest-breeze';
            else if (atmo === 'focus') { noiseTypeToPreload = 'pink'; binProgramToPreload = 'alpha'; }
        } else if (currentTrack.type === 'preset' && currentTrack.presetKey) {
            const pKey = currentTrack.presetKey;
            if (pKey === 'babbling-brook') noiseTypeToPreload = 'media-babbling-brook';
            else if (pKey === 'oceanic-breath') noiseTypeToPreload = 'media-ocean-waves';
            else if (pKey === 'sleep') noiseTypeToPreload = 'media-relaxing-rain';
            else if (pKey === 'forest-twilight') noiseTypeToPreload = 'media-forest-night';
            else if (pKey === 'thunder-serenity') noiseTypeToPreload = 'media-rain-thunder';
            else if (pKey === 'wind-whiteout') noiseTypeToPreload = 'media-howling-wind';
            else if (pKey === 'gamma-sensory' || pKey === 'gamma40-sensory') noiseTypeToPreload = 'gamma-40';
        } else if (currentTrack.type === 'mix' && currentTrack.data) {
            const m = currentTrack.data.settings || currentTrack.data;
            if (m.noiseType) noiseTypeToPreload = m.noiseType;
            if (m.noiseVolume) noiseVolToPreload = parseFloat(m.noiseVolume) || 0.5;
            if (m.crVolume || m.therapyVolume) crVolToPreload = parseFloat(m.crVolume || m.therapyVolume) || 0.5;
            if (m.binauralVolume) binVolToPreload = parseFloat(m.binauralVolume) || 0.3;
        }
    }

    if (!noiseTypeToPreload) {
        noiseTypeToPreload = 'media-forest-rain';
    }

    // 2. Stop running audio: Option 1 clean slate (isolated workbench in silence)
    if (typeof stopAllComfortAudio === 'function') {
        stopAllComfortAudio();
    }
    if (audio && typeof audio.stopAll === 'function') {
        audio.stopAll();
    }
    if (window.gamma40 && typeof window.gamma40.stopSession === 'function') {
        window.gamma40.stopSession();
    }

    // 3. Preload all module controls with the captured parameters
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

    // 4. Have all 3 modules turned OFF so the user enters in clean silence
    const noiseToggle = document.getElementById('masterNoiseToggle');
    const crToggle = document.getElementById('masterTherapyToggle');
    const binToggle = document.getElementById('masterBinauralToggle');

    if (noiseToggle) noiseToggle.checked = false;
    if (crToggle) crToggle.checked = false;
    if (binToggle) binToggle.checked = false;

    // 5. Update UI cards, indicators, and meters to reflect OFF state
    if (typeof updateSuiteButtonsUI === 'function') {
        updateSuiteButtonsUI();
    }
    if (typeof syncModuleVisibility === 'function') {
        syncModuleVisibility();
    }
    if (typeof updateModuleOutputMeters === 'function') {
        updateModuleOutputMeters();
    }
}
window.prepareStudioFromCurrentPlayback = prepareStudioFromCurrentPlayback;
window.syncStudioWithCurrentPlayback = prepareStudioFromCurrentPlayback;`;

code = code.slice(0, oldSyncFuncStart) + newOption1Func + code.slice(oldSyncFuncEnd + 'window.syncStudioWithCurrentPlayback = syncStudioWithCurrentPlayback;'.length);

// Update calls to syncStudioWithCurrentPlayback -> prepareStudioFromCurrentPlayback
code = code.replace(/syncStudioWithCurrentPlayback\(\)/g, 'prepareStudioFromCurrentPlayback()');

fs.writeFileSync('js/app.js', code, 'utf8');
console.log('✓ Successfully applied Option 1 preloading & clean slate to js/app.js');
