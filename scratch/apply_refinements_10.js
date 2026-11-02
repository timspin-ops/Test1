const fs = require('fs');

let app = fs.readFileSync('js/app.js', 'utf8');

// 1. In applyInstantTherapyPreset: Play Gamma 40 in-place without view jump
const targetGamma1 = `    // Direct 1-click Gamma 40 Sensory Protocol (No pitch matching gate required)
    if (presetKey === 'gamma-sensory' || presetKey === 'gamma40-sensory') {
        if (typeof switchAppView === 'function') switchAppView('viewGamma40');
        else if (typeof showView === 'function') showView('viewGamma40');
        if (window.gamma40 && typeof window.gamma40.requestSessionStart === 'function') {
            window.gamma40.requestSessionStart();
        }
        return;
    }`;

const replGamma1 = `    // Direct 1-click Gamma 40 Sensory Protocol (Play in place on Sanctuary screen)
    if (presetKey === 'gamma-sensory' || presetKey === 'gamma40-sensory') {
        window.activeOneClickPreset = presetKey;
        if (window.audio && typeof window.audio.stopAll === 'function') window.audio.stopAll();
        else if (window.audio && typeof window.audio.stopNoise === 'function') window.audio.stopNoise();
        if (window.gamma40 && typeof window.gamma40.requestSessionStart === 'function') {
            window.gamma40.requestSessionStart();
        }
        if (typeof updateHearthButtonUI === 'function') {
            updateHearthButtonUI(true);
        }
        var hearthLabel = document.getElementById('hearthLabel');
        if (hearthLabel) hearthLabel.textContent = 'Playing 40 Hz Clarity';
        if (typeof updateConsumerNowPlaying === 'function') {
            updateConsumerNowPlaying('40 Hz Clarity', '⚡', ['40 Hz Modulation', 'Sensory Clarity'], true);
        }
        if (typeof consumerState !== 'undefined' && consumerState) {
            consumerState.isPlayingHearth = true;
            consumerState.currentTrack = {
                type: 'preset',
                presetKey: presetKey,
                name: '40 Hz Clarity',
                sub: '40 Hz Modulation · Sensory Clarity',
                icon: '⚡',
                atmoAttr: 'focus'
            };
        }
        if (document.body && document.body.setAttribute) {
            document.body.setAttribute('data-atmo', 'focus');
        }
        if (typeof updateQuickFavPillHighlight === 'function') {
            updateQuickFavPillHighlight(presetKey);
        }
        return;
    }`;

if (!app.includes(targetGamma1)) {
    throw new Error('targetGamma1 not found in js/app.js');
}
app = app.replace(targetGamma1, replGamma1);

// 2. In quick-fav click handler: don't view jump for gamma
const targetGammaFav = `    if (favId === 'gamma40-sensory' || favId === 'gamma-sensory') {
        if (typeof switchAppView === 'function') switchAppView('viewGamma40');
        else if (typeof showView === 'function') showView('viewGamma40');
        if (window.gamma40 && typeof window.gamma40.requestSessionStart === 'function') {
            window.gamma40.requestSessionStart();
        }
        return;
    }`;

const replGammaFav = `    if (favId === 'gamma40-sensory' || favId === 'gamma-sensory') {
        if (typeof applyInstantTherapyPreset === 'function') {
            applyInstantTherapyPreset(favId);
        }
        return;
    }`;

if (!app.includes(targetGammaFav)) {
    throw new Error('targetGammaFav not found in js/app.js');
}
app = app.replace(targetGammaFav, replGammaFav);

// 3. In saveCurrentMixAsUserPreset: Save CR flags and Gamma flags
const targetSaveSettings = `            masterCR: Boolean(document.getElementById('masterTherapyToggle')?.checked),
            therapyVolume: document.getElementById('therapyVolumeSlider')?.value || '0.5'`;

const replSaveSettings = `            masterCR: Boolean(document.getElementById('masterTherapyToggle')?.checked),
            masterTherapy: Boolean(document.getElementById('masterTherapyToggle')?.checked),
            crOn: Boolean(document.getElementById('masterTherapyToggle')?.checked),
            crVolume: document.getElementById('therapyVolumeSlider')?.value || '0.5',
            therapyVolume: document.getElementById('therapyVolumeSlider')?.value || '0.5',
            gammaOn: Boolean(document.getElementById('toggleSuiteGamma')?.checked),
            gammaVolume: document.getElementById('suiteGammaVolumeSlider')?.value || '0.5'`;

if (!app.includes(targetSaveSettings)) {
    throw new Error('targetSaveSettings not found in js/app.js');
}
app = app.replace(targetSaveSettings, replSaveSettings);

// 4. In getAllSavedMixes: properly parse crOn and gammaOn
const targetSavedMixesProps = `                            noiseType: p.settings?.noiseType || 'brown',
                            noiseOn: p.settings?.masterNoise !== false,
                            crOn: !!p.settings?.masterTherapy,
                            binOn: !!p.settings?.masterBinaural,
                            gammaOn: false`;

const replSavedMixesProps = `                            noiseType: p.settings?.noiseType || 'brown',
                            noiseOn: p.settings?.masterNoise !== false,
                            crOn: !!(p.settings?.masterTherapy || p.settings?.masterCR || p.settings?.crOn),
                            binOn: !!(p.settings?.masterBinaural || p.settings?.binOn),
                            gammaOn: !!(p.settings?.gammaOn || p.settings?.masterGamma)`;

if (!app.includes(targetSavedMixesProps)) {
    throw new Error('targetSavedMixesProps not found in js/app.js');
}
app = app.replace(targetSavedMixesProps, replSavedMixesProps);

// 5. In stopAllComfortAudio: Stop Gamma 40 via both stopSession and stop
const targetStopComfort = `    if (window.gamma40 && typeof window.gamma40.stop === 'function') {
        window.gamma40.stop();
    }`;

const replStopComfort = `    if (window.gamma40) {
        if (typeof window.gamma40.stopSession === 'function') window.gamma40.stopSession();
        if (typeof window.gamma40.stop === 'function') window.gamma40.stop();
    }`;

if (!app.includes(targetStopComfort)) {
    throw new Error('targetStopComfort not found in js/app.js');
}
app = app.replace(targetStopComfort, replStopComfort);

// 6. In playRawMixLayers: Start Gamma 40 if gammaOn
const targetPlayRawGamma = `    if (f.gammaOn && window.gamma40 && typeof window.gamma40.start === 'function') {
        window.gamma40.start();
        layers.push('40 Hz Waves');
    }`;

const replPlayRawGamma = `    if (f.gammaOn && window.gamma40) {
        if (typeof window.gamma40.requestSessionStart === 'function') window.gamma40.requestSessionStart();
        else if (typeof window.gamma40.start === 'function') window.gamma40.start();
        layers.push('40 Hz Waves');
    }`;

if (!app.includes(targetPlayRawGamma)) {
    throw new Error('targetPlayRawGamma not found in js/app.js');
}
app = app.replace(targetPlayRawGamma, replPlayRawGamma);

// 7. In updateVisualizerVisibility: Never show visualizer when in Sleep Better
const targetVizRules = `    if (isLabOrModule) {
        // Rule: Always open visualizer when user is in the audio lab or any of the three modules
        shouldShow = true;
    } else {`;

const replVizRules = `    if (activeView === 'viewSleepBetter') {
        // Bedtime sanctuary view is strictly visualizer-free for sleep relaxation
        shouldShow = false;
    } else if (isLabOrModule) {
        // Rule: Always open visualizer when user is in the audio lab or any of the three modules
        shouldShow = true;
    } else {`;

if (!app.includes(targetVizRules)) {
    throw new Error('targetVizRules not found in js/app.js');
}
app = app.replace(targetVizRules, replVizRules);

// 8. In renderManageMixesModal: Add Section 3 (Explore Sanctuary Journeys Library)
const targetEndOfManageModal = `                createdList.appendChild(item);
            });
        }
    }
}`;

const replEndOfManageModal = `                createdList.appendChild(item);
            });
        }
    }

    // 3. Curated Sanctuary Journeys Library (Shop & Browse Presets)
    var presetsList = document.getElementById('managePresetsList');
    var presetsCount = document.getElementById('managePresetsCount');
    if (presetsList && typeof JOURNEY_METADATA_MAP !== 'undefined') {
        presetsList.innerHTML = '';
        var presetKeys = Object.keys(JOURNEY_METADATA_MAP);
        if (presetsCount) presetsCount.textContent = presetKeys.length + ' journeys';

        presetKeys.forEach(function(pkey) {
            var pmeta = JOURNEY_METADATA_MAP[pkey];
            var isStarred = quickFavIds.includes(pkey);

            var item = document.createElement('div');
            item.className = 'manage-list-item';
            item.innerHTML = '<div class="manage-item-info">' +
                '<strong class="manage-item-title">' + escapeHTML(pmeta.title) + '</strong>' +
                '<span class="manage-item-sub">' + escapeHTML(pmeta.sub || 'Curated Journey') + '</span>' +
                '</div>' +
                '<div class="manage-item-actions">' +
                '<button type="button" class="btn-manage-preview" title="Preview in Hearth">▶ Preview</button>' +
                '<button type="button" class="btn-manage-fav-toggle" title="' + (isStarred ? 'Remove from Quick Bar' : 'Pin to Quick Bar') + '">' + (isStarred ? '★' : '☆') + '</button>' +
                '</div>';

            var previewBtn = item.querySelector('.btn-manage-preview');
            var starBtn = item.querySelector('.btn-manage-fav-toggle');

            if (previewBtn) {
                previewBtn.addEventListener('click', function() {
                    if (typeof loadAndPlayPresetInHearth === 'function') {
                        loadAndPlayPresetInHearth(pkey);
                    } else if (typeof applyInstantTherapyPreset === 'function') {
                        applyInstantTherapyPreset(pkey);
                    }
                    var modal = document.getElementById('manageMixesModal');
                    if (modal) {
                        modal.setAttribute('hidden', '');
                        modal.style.display = 'none';
                    }
                });
            }

            if (starBtn) {
                starBtn.addEventListener('click', function() {
                    if (typeof toggleQuickFavorite === 'function') {
                        toggleQuickFavorite(pkey);
                        renderManageMixesModal();
                        renderConsumerFavorites();
                    }
                });
            }

            presetsList.appendChild(item);
        });
    }
}`;

if (!app.includes(targetEndOfManageModal)) {
    throw new Error('targetEndOfManageModal not found in js/app.js');
}
app = app.replace(targetEndOfManageModal, replEndOfManageModal);

// 9. Initialize Gamma 40 Companion Card in Sound Therapy Suite
const companionInitCode = `
// =========================================================================
// SUITE COMPANION GAMMA 40 SENSORY CONTROLLER
// =========================================================================
function initSuiteCompanionGamma() {
    var toggleGamma = document.getElementById('toggleSuiteGamma');
    var statusPill = document.getElementById('gammaStatusPill');
    var card = document.getElementById('gammaCompanionCard');
    var header = document.getElementById('gammaCardHeader');
    var body = document.getElementById('gammaControlsBody');
    var volSlider = document.getElementById('suiteGammaVolumeSlider');
    var volLabel = document.getElementById('suiteGammaVolumeLabel');

    if (header && body) {
        header.addEventListener('click', function(e) {
            if (e.target.closest('.switch-control') || e.target.closest('input')) return;
            var isHidden = body.hasAttribute('hidden') || body.style.display === 'none';
            if (isHidden) {
                body.removeAttribute('hidden');
                body.style.display = 'block';
            } else {
                body.setAttribute('hidden', '');
                body.style.display = 'none';
            }
        });
    }

    if (toggleGamma) {
        toggleGamma.addEventListener('change', function() {
            var isOn = toggleGamma.checked;
            if (statusPill) {
                statusPill.textContent = isOn ? 'ON' : 'OFF';
                statusPill.classList.toggle('active', isOn);
            }
            if (card) {
                card.classList.toggle('is-active', isOn);
            }
            if (isOn) {
                if (body) {
                    body.removeAttribute('hidden');
                    body.style.display = 'block';
                }
                if (window.gamma40 && typeof window.gamma40.requestSessionStart === 'function') {
                    window.gamma40.requestSessionStart();
                }
            } else {
                if (window.gamma40) {
                    if (typeof window.gamma40.stopSession === 'function') window.gamma40.stopSession();
                    if (typeof window.gamma40.stop === 'function') window.gamma40.stop();
                }
            }
        });
    }

    if (volSlider) {
        volSlider.addEventListener('input', function() {
            var v = parseFloat(volSlider.value) || 0.5;
            if (volLabel) volLabel.textContent = Math.round(v * 100) + '%';
            if (window.gamma40 && window.gamma40.modulator && typeof window.gamma40.modulator.setVolume === 'function') {
                window.gamma40.modulator.setVolume(v);
            }
        });
    }
}
`;

// Insert companionInitCode right before DOMContentLoaded or exports
if (!app.includes('initSuiteCompanionGamma();')) {
    const hookTarget = `    // 10. Manage Favorites & Mixes Bar Modal`;
    const hookRepl = `    // Suite Companion Gamma 40 Sensory
    initSuiteCompanionGamma();

    // 10. Manage Favorites & Mixes Bar Modal`;
    if (app.includes(hookTarget)) {
        app = app.replace(hookTarget, hookRepl);
    }
    app += companionInitCode;
}

// 10. Ensure global click delegation handles .btn-return-sanctuary and data-back-to="viewReliefNow"
const delegationTarget = `    // 8. Return to Sanctuary buttons in all advanced views
    var returnBtns = document.querySelectorAll('.btn-return-sanctuary');
    returnBtns.forEach(function(btn) {
        btn.addEventListener('click', closeAcousticStudio);
    });`;

const delegationRepl = `    // 8. Return to Sanctuary buttons in all views (Studio, Sleep Better, Find My Sound)
    var returnBtns = document.querySelectorAll('.btn-return-sanctuary, [data-back-to="viewReliefNow"]');
    returnBtns.forEach(function(btn) {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            closeAcousticStudio();
            if (typeof switchAppView === 'function') {
                switchAppView('viewReliefNow');
            }
        });
    });

    document.addEventListener('click', function(e) {
        var ret = e.target.closest && e.target.closest('.btn-return-sanctuary, [data-back-to="viewReliefNow"]');
        if (ret) {
            e.preventDefault();
            closeAcousticStudio();
            if (typeof switchAppView === 'function') {
                switchAppView('viewReliefNow');
            }
        }
    });`;

if (app.includes(delegationTarget)) {
    app = app.replace(delegationTarget, delegationRepl);
}

fs.writeFileSync('js/app.js', app, 'utf8');
console.log('Successfully updated js/app.js with all 9 user refinements!');
