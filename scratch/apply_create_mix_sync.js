const fs = require('fs');
let code = fs.readFileSync('js/app.js', 'utf8');

// 1. Define syncStudioWithCurrentPlayback function
const syncStudioFunc = `
function syncStudioWithCurrentPlayback() {
    const audio = window.audio;
    const consumer = window.consumerState;
    const currentTrack = consumer ? consumer.currentTrack : null;

    let noiseTypeToSelect = null;
    let isNoiseActive = false;
    let isCRActive = false;
    let isBinActive = false;
    let isGammaActive = false;

    // Check what is currently playing in audio engine
    if (audio) {
        if (typeof audio.isCRTherapyRunning === 'boolean') {
            isCRActive = audio.isCRTherapyRunning;
        } else if (audio.crOscs && audio.crOscs.length > 0) {
            isCRActive = true;
        }

        if (typeof audio.isBinauralRunning === 'boolean') {
            isBinActive = audio.isBinauralRunning;
        }

        const isMediaPlaying = Boolean((audio.standaloneMediaAudio && !audio.standaloneMediaAudio.paused) ||
                                       (audio.standaloneDeckA && !audio.standaloneDeckA.paused) ||
                                       (audio.mediaBufferSource));
        const isNoiseGainActive = Boolean(audio.noiseGain && audio.noiseGain.gain && audio.noiseGain.gain.value > 0.001);
        const isHearthPlaying = Boolean(consumer && consumer.isPlayingHearth);

        if (audio.activeNoiseType) {
            noiseTypeToSelect = audio.activeNoiseType;
            isNoiseActive = isMediaPlaying || isNoiseGainActive || isHearthPlaying;
        }
    }

    if (window.gamma40 && ((window.gamma40.session && window.gamma40.session.isRunning) || (window.gamma40.modulator && window.gamma40.modulator.active))) {
        isGammaActive = true;
    }

    // Inspect consumerState atmosphere
    if (!noiseTypeToSelect && consumer && consumer.activeAtmosphere) {
        const atmo = consumer.activeAtmosphere;
        if (atmo === 'rain') noiseTypeToSelect = 'media-forest-rain';
        else if (atmo === 'surf') noiseTypeToSelect = 'media-ocean-swell';
        else if (atmo === 'forest') noiseTypeToSelect = 'media-forest-breeze';
        else if (atmo === 'focus') {
            noiseTypeToSelect = 'pink';
            isBinActive = true;
        }
        if (consumer.isPlayingHearth) isNoiseActive = true;
    }

    // Inspect currentTrack metadata for presets / custom mixes
    if (currentTrack) {
        if (currentTrack.type === 'atmosphere' && currentTrack.atmosphere) {
            const atmo = currentTrack.atmosphere;
            if (atmo === 'rain') noiseTypeToSelect = 'media-forest-rain';
            else if (atmo === 'surf') noiseTypeToSelect = 'media-ocean-swell';
            else if (atmo === 'forest') noiseTypeToSelect = 'media-forest-breeze';
            else if (atmo === 'focus') { noiseTypeToSelect = 'pink'; isBinActive = true; }
            isNoiseActive = true;
        } else if (currentTrack.type === 'preset' && currentTrack.presetKey) {
            const pKey = currentTrack.presetKey;
            if (pKey === 'babbling-brook') noiseTypeToSelect = 'media-babbling-brook';
            else if (pKey === 'oceanic-breath') { noiseTypeToSelect = 'media-ocean-waves'; isBinActive = true; }
            else if (pKey === 'sleep') { noiseTypeToSelect = 'media-relaxing-rain'; isBinActive = true; }
            else if (pKey === 'forest-twilight') { noiseTypeToSelect = 'media-forest-night'; isBinActive = true; }
            else if (pKey === 'thunder-serenity') noiseTypeToSelect = 'media-rain-thunder';
            else if (pKey === 'wind-whiteout') noiseTypeToSelect = 'media-howling-wind';
            else if (pKey === 'gamma-sensory' || pKey === 'gamma40-sensory') { noiseTypeToSelect = 'gamma-40'; isGammaActive = true; }
            isNoiseActive = true;
        } else if (currentTrack.type === 'mix' && currentTrack.data) {
            const m = currentTrack.data.settings || currentTrack.data;
            if (m.noiseType) noiseTypeToSelect = m.noiseType;
            if (m.noiseOn !== undefined) isNoiseActive = Boolean(m.noiseOn);
            if (m.crOn !== undefined) isCRActive = Boolean(m.crOn);
            if (m.binOn !== undefined) isBinActive = Boolean(m.binOn);
            if (m.gammaOn !== undefined) isGammaActive = Boolean(m.gammaOn);
        }
    }

    // Synchronize Suite Module toggles
    const noiseToggle = document.getElementById('masterNoiseToggle');
    const crToggle = document.getElementById('masterTherapyToggle');
    const binToggle = document.getElementById('masterBinauralToggle');
    const noiseSelect = document.getElementById('noiseType');
    const noiseVolSlider = document.getElementById('noiseVolumeSlider');
    const noiseVolLabel = document.getElementById('noiseVolLabel');

    if (noiseToggle) {
        noiseToggle.checked = Boolean(isNoiseActive);
    }
    if (crToggle) {
        crToggle.checked = Boolean(isCRActive);
    }
    if (binToggle) {
        binToggle.checked = Boolean(isBinActive);
    }

    if (noiseTypeToSelect && noiseSelect) {
        const exists = Array.from(noiseSelect.options).some(o => o.value === noiseTypeToSelect);
        if (exists) {
            noiseSelect.value = noiseTypeToSelect;
        }
    }

    if (audio && audio.noiseGain && audio.noiseGain.gain) {
        const curVol = audio.noiseGain.gain.value;
        if (curVol > 0.01 && noiseVolSlider) {
            noiseVolSlider.value = curVol;
            if (noiseVolLabel) noiseVolLabel.textContent = Math.round(curVol * 100) + '%';
        }
    }

    // Refresh visual cards, glowing LEDs, and output meters
    if (typeof updateSuiteButtonsUI === 'function') {
        updateSuiteButtonsUI();
    }
    if (typeof syncModuleVisibility === 'function') {
        syncModuleVisibility();
    }
    if (typeof updateModuleOutputMeters === 'function') {
        updateModuleOutputMeters();
    }

    // Keep active audio stream uninterrupted
    if (audio && typeof audio.ensureRunning === 'function') {
        audio.ensureRunning();
    }
}
window.syncStudioWithCurrentPlayback = syncStudioWithCurrentPlayback;
`;

// Insert syncStudioWithCurrentPlayback before switchAppView
const switchIdx = code.indexOf('function switchAppView(viewId, isBack = false) {');
code = code.slice(0, switchIdx) + syncStudioFunc + '\n' + code.slice(switchIdx);

// 2. In switchAppView, when navigating to viewTherapySuite, sync the studio
const viewCheckOld = `        if (document.body && document.body.classList) {
            document.body.classList.toggle('in-relief-journeys', viewId === 'viewInstantRelief');
            document.body.classList.toggle('in-therapy-suite', viewId === 'viewTherapySuite' || viewId === 'viewNoise' || viewId === 'viewCR' || viewId === 'viewBinaural');
            document.body.classList.toggle('in-pitch-match', viewId === 'viewPitchMatch');
        }`;

const viewCheckNew = `        if (document.body && document.body.classList) {
            document.body.classList.toggle('in-relief-journeys', viewId === 'viewInstantRelief');
            document.body.classList.toggle('in-therapy-suite', viewId === 'viewTherapySuite' || viewId === 'viewNoise' || viewId === 'viewCR' || viewId === 'viewBinaural');
            document.body.classList.toggle('in-pitch-match', viewId === 'viewPitchMatch');
        }

        if (viewId === 'viewTherapySuite') {
            if (typeof syncStudioWithCurrentPlayback === 'function') {
                syncStudioWithCurrentPlayback();
            }
        }`;

code = code.replace(viewCheckOld, viewCheckNew);

// 3. Remove the aggressive audio.stopCRTherapy() on viewReliefNow navigation so custom mixes keep playing
const crBleedOld = `        // Ensure CR therapy does not bleed into relief/library unless explicitly enabled in settings
        if (viewId === 'viewReliefNow' || viewId === 'viewDashboard' || viewId === 'viewLibrary') {
            if (typeof isAtmoCRResetEnabled === 'function' && !isAtmoCRResetEnabled()) {
                if (typeof audio !== 'undefined' && typeof audio.stopCRTherapy === 'function') {
                    audio.stopCRTherapy();
                }
            }
        }`;

const crBleedNew = `        // In Relief/Library, let custom user studio mixes continue playing smoothly`;

code = code.replace(crBleedOld, crBleedNew);

// 4. Update the "+ Create Mix" button click handler on the Home favorites shelf
const createBtnOld = `        createBtn.addEventListener('click', function(e) {
            e.preventDefault();
            resetTherapySuiteToAllOff();
            if (typeof switchAppView === 'function') {
                switchAppView('viewTherapySuite');
            }
        });`;

const createBtnNew = `        createBtn.addEventListener('click', function(e) {
            e.preventDefault();
            if (typeof syncStudioWithCurrentPlayback === 'function') {
                syncStudioWithCurrentPlayback();
            }
            if (typeof switchAppView === 'function') {
                switchAppView('viewTherapySuite');
            }
        });`;

code = code.replace(createBtnOld, createBtnNew);

// 5. Update document click delegation for #btnOpenQuickMix
const delegOld = `    document.addEventListener('click', function(e) {
        if (e.target.closest('#btnOpenQuickMix') || e.target.closest('.btn-create-mix-trigger')) {
            e.preventDefault();
            e.stopPropagation();
            resetTherapySuiteToAllOff();
            if (typeof switchAppView === 'function') {
                switchAppView('viewTherapySuite');
            }
        }
    });`;

const delegNew = `    document.addEventListener('click', function(e) {
        if (e.target.closest('#btnOpenQuickMix') || e.target.closest('.btn-create-mix-trigger')) {
            e.preventDefault();
            e.stopPropagation();
            if (typeof syncStudioWithCurrentPlayback === 'function') {
                syncStudioWithCurrentPlayback();
            }
            if (typeof switchAppView === 'function') {
                switchAppView('viewTherapySuite');
            }
        }
    });`;

code = code.replace(delegOld, delegNew);

// 6. Update Settings "Create Mix" button
const settingsCreateOld = `            if (modal) {
                modal.setAttribute('hidden', '');
                modal.style.display = 'none';
            }
            if (typeof switchAppView === 'function') {
                switchAppView('viewTherapySuite');
            }`;

const settingsCreateNew = `            if (modal) {
                modal.setAttribute('hidden', '');
                modal.style.display = 'none';
            }
            if (typeof syncStudioWithCurrentPlayback === 'function') {
                syncStudioWithCurrentPlayback();
            }
            if (typeof switchAppView === 'function') {
                switchAppView('viewTherapySuite');
            }`;

code = code.replace(settingsCreateOld, settingsCreateNew);

fs.writeFileSync('js/app.js', code, 'utf8');
console.log('✓ Successfully updated js/app.js for live studio sync!');
