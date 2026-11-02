const fs = require('fs');

const feedbackAppJS = `
// =========================================================================
// USER FEEDBACK CONTROLLER: NOTCHING, LIVE WAVES, SETTINGS & QUICK MIX
// =========================================================================

function playConsumerNoiseWithNotch(type, vol) {
    if (!window.audio) return;
    var targets = (typeof getTinnitusNotchFrequencies === 'function') ? getTinnitusNotchFrequencies() : [];
    var hasMatched = (typeof hasMatchedAtLeastOneTone === 'function') ? hasMatchedAtLeastOneTone() : (targets.length > 0);
    var baseFreq = (typeof toneSlots !== 'undefined' && toneSlots[0] && toneSlots[0].matched) ? toneSlots[0].frequency : (targets[0] || 6000);
    var notchWidth = (typeof currentNotchBandwidthOctaves !== 'undefined') ? currentNotchBandwidthOctaves : 0.1667;

    // Pass all parameters so the engine activates notch carving
    window.audio.startNoise(type, vol, targets.length > 0, hasMatched ? baseFreq : null, notchWidth, targets);

    // Sync visualizer targets & notch indicator badge
    updateMainNotchBadge();
}

function updateMainNotchBadge() {
    var targets = (typeof getTinnitusNotchFrequencies === 'function') ? getTinnitusNotchFrequencies() : [];
    var badge = document.getElementById('mainNotchIndicatorTag');
    if (badge) {
        if (targets.length > 0) {
            badge.style.display = 'inline-block';
            badge.textContent = '🎯 Notch: ' + Math.round(targets[0]) + ' Hz Carved';
        } else {
            badge.style.display = 'none';
        }
    }
}

// Override playAtmosphere to enforce notch filtering and color shifts
function playAtmosphereWithNotch(atmosphere) {
    stopAllComfortAudio();
    if (typeof window === 'undefined' || !window.audio) return;

    // Set body attribute for smooth Hearth color shift
    if (document.body) {
        document.body.setAttribute('data-atmo', atmosphere);
    }

    if (atmosphere === 'forest') {
        playConsumerNoiseWithNotch('brown', 0.42);
    } else if (atmosphere === 'rain') {
        playConsumerNoiseWithNotch('pink', 0.45);
    } else if (atmosphere === 'surf') {
        playConsumerNoiseWithNotch('brown', 0.38);
    } else if (atmosphere === 'focus') {
        // Focus flow: Gamma 40Hz + notched ambient
        if (window.gamma40 && typeof window.gamma40.start === 'function') {
            window.gamma40.start();
        }
        playConsumerNoiseWithNotch('pink', 0.35);
    }
}

// Override toggleSleepPlayback to enforce notch filtering in Sleep Better
function toggleSleepPlaybackWithNotch() {
    var btn = document.getElementById('btnStartSleepBetter');
    var label = document.getElementById('sleepHearthLabel');

    if (btn && btn.classList.contains('playing')) {
        btn.classList.remove('playing');
        if (label) label.textContent = 'Start Bedtime';
        stopAllComfortAudio();
    } else {
        if (btn) btn.classList.add('playing');
        if (label) label.textContent = 'Resting in Peace';
        playConsumerNoiseWithNotch('brown', 0.35);

        // Handle auto-fade timer if set
        if (consumerState.sleepTimerMinutes > 0) {
            clearTimeout(window._sleepFadeTimer);
            window._sleepFadeTimer = setTimeout(function() {
                toggleSleepPlaybackWithNotch();
            }, consumerState.sleepTimerMinutes * 60 * 1000);
        }
    }
}

// Live Sound Waves Toggle on Main Screen
function initMainVisualizerToggle() {
    var toggleBtn = document.getElementById('btnToggleMainVisualizer');
    var settingToggle = document.getElementById('toggleMainVisualizerSetting');

    function syncVisualizerDisplay(show) {
        var analyzer = document.getElementById('stickyAnalyzer');
        if (analyzer) {
            if (show) {
                analyzer.style.setProperty('display', 'block', 'important');
                document.body.classList.remove('visualizer-hidden');
            } else {
                analyzer.style.setProperty('display', 'none', 'important');
                document.body.classList.add('visualizer-hidden');
            }
        }
        if (toggleBtn) {
            toggleBtn.classList.toggle('active', show);
            var text = document.getElementById('wavesToggleText');
            if (text) text.textContent = show ? 'Hide Sound Waves' : 'Show Live Sound Waves';
        }
        if (settingToggle) {
            settingToggle.checked = show;
        }
        updateMainNotchBadge();
        try {
            localStorage.setItem('tinie_show_main_visualizer', show ? 'true' : 'false');
        } catch (_) {}
    }

    if (toggleBtn) {
        toggleBtn.addEventListener('click', function() {
            var currentlyActive = toggleBtn.classList.contains('active');
            syncVisualizerDisplay(!currentlyActive);
        });
    }

    if (settingToggle) {
        settingToggle.addEventListener('change', function() {
            syncVisualizerDisplay(settingToggle.checked);
        });
    }

    // Load initial preference
    try {
        var savedPref = localStorage.getItem('tinie_show_main_visualizer') === 'true';
        if (savedPref) {
            syncVisualizerDisplay(true);
        }
    } catch (_) {}
}

// Consumer Settings Controller
function initConsumerSettings() {
    var gearBtn = document.getElementById('btnConsumerSettings');
    var modal = document.getElementById('consumerSettingsModal');
    var closeBtn = document.getElementById('btnCloseConsumerSettings');

    if (gearBtn && modal) {
        gearBtn.addEventListener('click', function() {
            // Update profile summary text
            var targets = (typeof getTinnitusNotchFrequencies === 'function') ? getTinnitusNotchFrequencies() : [];
            var summaryText = document.getElementById('settingsProfileSummaryText');
            if (summaryText) {
                if (targets.length > 0) {
                    summaryText.textContent = 'Matched tone: ' + Math.round(targets[0]) + ' Hz (Notch active)';
                } else {
                    summaryText.textContent = 'Matched tone: Not tuned yet';
                }
            }

            modal.removeAttribute('hidden');
            modal.style.display = 'flex';
        });
    }

    if (closeBtn && modal) {
        closeBtn.addEventListener('click', function() {
            modal.setAttribute('hidden', '');
            modal.style.display = 'none';
        });
    }

    var btnRetune = document.getElementById('btnSettingsRetune');
    if (btnRetune && modal) {
        btnRetune.addEventListener('click', function() {
            modal.setAttribute('hidden', '');
            modal.style.display = 'none';
            if (typeof switchAppView === 'function') switchAppView('viewFindMySound');
        });
    }

    var btnReset = document.getElementById('btnSettingsReset');
    if (btnReset) {
        btnReset.addEventListener('click', function() {
            if (confirm('Reset your tuned sound profile?')) {
                if (typeof toneSlots !== 'undefined' && toneSlots[0]) {
                    toneSlots[0].matched = false;
                }
                if (typeof setPitchMatchingComplete === 'function') {
                    setPitchMatchingComplete(false);
                }
                if (window.audio && typeof window.audio.updateNotchFrequencies === 'function') {
                    window.audio.updateNotchFrequencies([]);
                }
                updateMainNotchBadge();
                alert('Sound profile reset.');
            }
        });
    }

    var btnUpgrade = document.getElementById('btnSettingsUpgrade');
    if (btnUpgrade) {
        btnUpgrade.addEventListener('click', function() {
            var proModal = document.getElementById('tinieProModal');
            if (proModal) {
                proModal.removeAttribute('hidden');
                proModal.style.display = 'flex';
            }
        });
    }

    var btnRestore = document.getElementById('btnSettingsRestore');
    if (btnRestore) {
        btnRestore.addEventListener('click', function() {
            alert('App Store purchases restored.');
        });
    }

    var btnStudio = document.getElementById('btnSettingsOpenStudio');
    if (btnStudio && modal) {
        btnStudio.addEventListener('click', function() {
            modal.setAttribute('hidden', '');
            modal.style.display = 'none';
            openAcousticStudio();
        });
    }

    var dimmerPills = document.querySelectorAll('.settings-pill-btn');
    dimmerPills.forEach(function(btn) {
        btn.addEventListener('click', function() {
            dimmerPills.forEach(function(b) { b.classList.remove('active'); });
            btn.classList.add('active');
            var mode = btn.getAttribute('data-settings-dimmer') || 'indigo';
            if (document.body && document.body.classList) {
                document.body.classList.toggle('oled-pitch-black', mode === 'black');
                document.body.classList.toggle('oled-amber-mode', mode === 'amber');
            }
        });
    });
}

// Quick Mix & Favorites Controller
function initQuickMixSystem() {
    var triggerBtn = document.getElementById('btnOpenQuickMix');
    var modal = document.getElementById('quickMixModal');
    var closeBtn = document.getElementById('btnCloseQuickMix');

    if (triggerBtn && modal) {
        triggerBtn.addEventListener('click', function() {
            modal.removeAttribute('hidden');
            modal.style.display = 'flex';
        });
    }

    if (closeBtn && modal) {
        closeBtn.addEventListener('click', function() {
            modal.setAttribute('hidden', '');
            modal.style.display = 'none';
        });
    }

    var chips = document.querySelectorAll('.mix-chip');
    chips.forEach(function(chip) {
        chip.addEventListener('click', function() {
            chips.forEach(function(c) { c.classList.remove('active'); });
            chip.classList.add('active');
        });
    });

    var btnPlayNow = document.getElementById('btnPlayCustomMixNow');
    if (btnPlayNow) {
        btnPlayNow.addEventListener('click', function() {
            var noiseOn = document.getElementById('mixToggleNoise')?.checked;
            var crOn = document.getElementById('mixToggleCR')?.checked;
            var binOn = document.getElementById('mixToggleBinaural')?.checked;

            var activeNoiseChip = document.querySelector('.mix-chip.active');
            var noiseType = activeNoiseChip ? (activeNoiseChip.getAttribute('data-mix-noise') || 'brown') : 'brown';

            stopAllComfortAudio();

            if (noiseOn) {
                playConsumerNoiseWithNotch(noiseType, 0.45);
            }
            if (crOn && window.audio && typeof window.audio.startCRTherapy === 'function') {
                var targets = (typeof getTinnitusNotchFrequencies === 'function') ? getTinnitusNotchFrequencies() : [6000];
                window.audio.startCRTherapy(targets, 0.5, 0.45, { mode: 'fixed', fixed: 2 }, { voiceCount: 1, sweepDirection: 'straight', tonePans: [0], notchOctaves: 0.1667 });
            }
            if (binOn && window.audio && typeof window.audio.startBinaural === 'function') {
                window.audio.startBinaural(220, 4, 0.35);
            }

            if (modal) {
                modal.setAttribute('hidden', '');
                modal.style.display = 'none';
            }
            if (typeof switchAppView === 'function') {
                switchAppView('viewReliefNow');
            }
        });
    }

    var btnSaveFav = document.getElementById('btnSaveMixFavorite');
    if (btnSaveFav) {
        btnSaveFav.addEventListener('click', function() {
            var input = document.getElementById('inputMixName');
            var name = (input && input.value.trim()) ? input.value.trim() : 'My Custom Mix';
            saveCustomMixToFavorites(name);
            if (modal) {
                modal.setAttribute('hidden', '');
                modal.style.display = 'none';
            }
        });
    }

    renderConsumerFavorites();
}

function saveCustomMixToFavorites(name) {
    try {
        var raw = localStorage.getItem('tinie_consumer_favs');
        var favs = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(favs)) favs = [];
        var activeNoiseChip = document.querySelector('.mix-chip.active');
        var noiseType = activeNoiseChip ? (activeNoiseChip.getAttribute('data-mix-noise') || 'brown') : 'brown';
        var newFav = {
            id: 'fav_' + Date.now(),
            name: name,
            noiseType: noiseType,
            noiseOn: !!document.getElementById('mixToggleNoise')?.checked,
            crOn: !!document.getElementById('mixToggleCR')?.checked,
            binOn: !!document.getElementById('mixToggleBinaural')?.checked
        };
        favs.unshift(newFav);
        if (favs.length > 5) favs = favs.slice(0, 5);
        localStorage.setItem('tinie_consumer_favs', JSON.stringify(favs));
        renderConsumerFavorites();
        alert('✓ "' + name + '" saved to your Quick Favorites!');
    } catch (_) {}
}

function renderConsumerFavorites() {
    var container = document.getElementById('consumerQuickFavsRow');
    if (!container) return;

    try {
        var raw = localStorage.getItem('tinie_consumer_favs');
        var favs = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(favs) || favs.length === 0) {
            favs = [
                { id: 'def_1', name: '⭐ Bedtime Rain', noiseType: 'brown', noiseOn: true, crOn: false, binOn: false },
                { id: 'def_2', name: '⭐ Focus Ocean', noiseType: 'pink', noiseOn: true, crOn: false, binOn: true }
            ];
        }

        container.innerHTML = '';
        favs.forEach(function(f) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'quick-fav-pill-btn';
            btn.innerHTML = '<span>' + escapeHTML(f.name) + '</span>';
            btn.addEventListener('click', function() {
                stopAllComfortAudio();
                if (f.noiseOn) playConsumerNoiseWithNotch(f.noiseType || 'brown', 0.45);
                if (f.crOn && window.audio && typeof window.audio.startCRTherapy === 'function') {
                    var targets = (typeof getTinnitusNotchFrequencies === 'function') ? getTinnitusNotchFrequencies() : [6000];
                    window.audio.startCRTherapy(targets, 0.5, 0.45, { mode: 'fixed', fixed: 2 }, { voiceCount: 1, sweepDirection: 'straight', tonePans: [0], notchOctaves: 0.1667 });
                }
                if (f.binOn && window.audio && typeof window.audio.startBinaural === 'function') {
                    window.audio.startBinaural(220, 4, 0.35);
                }
                var hearthBtn = document.getElementById('btnHearthRelief');
                var hearthLabel = document.getElementById('hearthLabel');
                if (hearthBtn) hearthBtn.classList.add('playing');
                if (hearthLabel) hearthLabel.textContent = 'Playing ' + f.name.replace('⭐', '').trim();
            });
            container.appendChild(btn);
        });

        // Add the create mix trigger button at the end
        var createBtn = document.createElement('button');
        createBtn.type = 'button';
        createBtn.className = 'btn-create-mix-trigger';
        createBtn.id = 'btnOpenQuickMix';
        createBtn.innerHTML = '<span>+ Create Mix</span>';
        createBtn.addEventListener('click', function() {
            var modal = document.getElementById('quickMixModal');
            if (modal) {
                modal.removeAttribute('hidden');
                modal.style.display = 'flex';
            }
        });
        container.appendChild(createBtn);
    } catch (_) {}
}
`;

console.log('feedbackAppJS defined, length:', feedbackAppJS.length);
module.exports = { feedbackAppJS };
