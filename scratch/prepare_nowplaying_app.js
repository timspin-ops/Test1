const fs = require('fs');

const nowPlayingAppJS = `
// =========================================================================
// NOW PLAYING FLOATING ISLAND & SETTINGS ENHANCEMENTS CONTROLLER
// =========================================================================

var currentNowPlayingState = {
    title: 'Forest Air',
    icon: '🌊',
    isPlaying: false,
    layers: []
};

function updateConsumerNowPlaying(title, icon, layers, isPlaying) {
    if (typeof document === 'undefined') return;

    var bar = document.getElementById('consumerNowPlayingBar');
    if (!bar) return;

    currentNowPlayingState.title = title || currentNowPlayingState.title;
    currentNowPlayingState.icon = icon || currentNowPlayingState.icon;
    currentNowPlayingState.isPlaying = (isPlaying !== undefined) ? isPlaying : currentNowPlayingState.isPlaying;
    currentNowPlayingState.layers = layers || currentNowPlayingState.layers;

    if (!currentNowPlayingState.isPlaying) {
        bar.setAttribute('hidden', '');
        bar.style.display = 'none';
        return;
    }

    bar.removeAttribute('hidden');
    bar.style.display = 'flex';

    var titleEl = document.getElementById('nowPlayingTitle');
    var iconEl = document.getElementById('nowPlayingIcon');
    var layersEl = document.getElementById('nowPlayingLayers');
    var pauseBtn = document.getElementById('btnNowPlayingPause');

    if (titleEl) titleEl.textContent = currentNowPlayingState.title;
    if (iconEl) iconEl.textContent = currentNowPlayingState.icon;
    if (pauseBtn) pauseBtn.textContent = '⏸';

    if (layersEl) {
        layersEl.innerHTML = '';
        var targets = (typeof getTinnitusNotchFrequencies === 'function') ? getTinnitusNotchFrequencies() : [];
        if (targets.length > 0) {
            var notchPill = document.createElement('span');
            notchPill.className = 'layer-pill layer-notch';
            notchPill.textContent = '🎯 ' + Math.round(targets[0]) + ' Hz Notched';
            layersEl.appendChild(notchPill);
        }

        if (Array.isArray(currentNowPlayingState.layers)) {
            currentNowPlayingState.layers.forEach(function(l) {
                var pill = document.createElement('span');
                pill.className = 'layer-pill layer-sound';
                pill.textContent = l;
                layersEl.appendChild(pill);
            });
        }
    }
}

function initNowPlayingIslandController() {
    if (typeof document === 'undefined') return;

    var pauseBtn = document.getElementById('btnNowPlayingPause');
    var stopBtn = document.getElementById('btnNowPlayingStop');

    if (pauseBtn) {
        pauseBtn.addEventListener('click', function() {
            if (currentNowPlayingState.isPlaying) {
                // Pause audio
                stopAllComfortAudio();
                currentNowPlayingState.isPlaying = false;
                pauseBtn.textContent = '▶';
                var titleEl = document.getElementById('nowPlayingTitle');
                if (titleEl) titleEl.textContent = currentNowPlayingState.title + ' (Paused)';
                var hearthBtn = document.getElementById('btnHearthRelief');
                if (hearthBtn) hearthBtn.classList.remove('playing');
            } else {
                // Resume
                currentNowPlayingState.isPlaying = true;
                pauseBtn.textContent = '⏸';
                playAtmosphereWithNotch(consumerState.activeAtmosphere || 'forest');
            }
        });
    }

    if (stopBtn) {
        stopBtn.addEventListener('click', function() {
            stopAllComfortAudio();
            updateConsumerNowPlaying('', '', [], false);
            var hearthBtn = document.getElementById('btnHearthRelief');
            if (hearthBtn) hearthBtn.classList.remove('playing');
        });
    }

    // Universal Document Click Delegation for "Create Mix" button
    document.addEventListener('click', function(e) {
        if (e.target.closest('#btnOpenQuickMix') || e.target.closest('.btn-create-mix-trigger')) {
            e.preventDefault();
            e.stopPropagation();
            var modal = document.getElementById('quickMixModal');
            if (modal) {
                modal.removeAttribute('hidden');
                modal.style.display = 'flex';
            }
        }
    });

    // Wire About and Disclaimers in Settings Modal
    var btnOpenAbout = document.getElementById('btnSettingsOpenAbout');
    if (btnOpenAbout) {
        btnOpenAbout.addEventListener('click', function() {
            var settingsModal = document.getElementById('consumerSettingsModal');
            if (settingsModal) {
                settingsModal.setAttribute('hidden', '');
                settingsModal.style.display = 'none';
            }
            if (typeof switchAppView === 'function') {
                switchAppView('viewAbout');
            }
        });
    }

    var btnDisclaimers = document.getElementById('btnSettingsDisclaimers');
    if (btnDisclaimers) {
        btnDisclaimers.addEventListener('click', function() {
            alert('Tinie is an acoustic wellness companion for sound habituation and relaxation. It is not a medical device and does not diagnose or treat medical conditions. Always consult an audiologist or physician for persistent hearing symptoms.');
        });
    }

    // Sync Membership status in Settings modal
    var tierBadge = document.getElementById('settingsTierStatusBadge');
    var tierTitle = document.getElementById('settingsMembershipTierTitle');
    var tierDesc = document.getElementById('settingsMembershipTierDesc');
    var isPro = (typeof isProUnlocked === 'function') ? isProUnlocked() : false;
    if (tierBadge) tierBadge.textContent = isPro ? '⭐ Pro Active' : 'Free Tier';
    if (tierTitle) tierTitle.textContent = isPro ? 'Tinie Pro™ Full Access' : 'Free Acoustic Suite';
    if (tierDesc) tierDesc.textContent = isPro ? 'Personalized sound carving, rhythmic cycles, focus waves & infinite soundscapes.' : 'Standard soothing ambient soundscapes and basic habituation check-ins.';
}

// Hook into playAtmosphereWithNotch to show Now Playing
var _origPlayAtmosphere = playAtmosphereWithNotch;
playAtmosphereWithNotch = function(atmosphere) {
    _origPlayAtmosphere(atmosphere);
    var names = {
        forest: ['Forest Air', '🌿', ['🌧️ Rain', '📻 Warm Noise']],
        rain: ['Warm Rain', '🌧️', ['🌧️ Rain Blanket']],
        surf: ['Distant Surf', '🌊', ['🌊 Ocean Swells']],
        focus: ['Focus Flow', '☕', ['⚡ 40 Hz Waves', '🎧 Clarity']]
    };
    var info = names[atmosphere] || ['Acoustic Relief', '🌊', ['Ambient Sound']];
    updateConsumerNowPlaying(info[0], info[1], info[2], true);
};

// Hook into toggleSleepPlaybackWithNotch
var _origToggleSleep = toggleSleepPlaybackWithNotch;
toggleSleepPlaybackWithNotch = function() {
    _origToggleSleep();
    var btn = document.getElementById('btnStartSleepBetter');
    if (btn && btn.classList.contains('playing')) {
        updateConsumerNowPlaying('Bedtime Sleep Staging', '🌙', ['🌧️ Night Rain', '⏱️ Auto Fade'], true);
    } else {
        updateConsumerNowPlaying('', '', [], false);
    }
};

// Hook into stopAllComfortAudio
var _origStopAllComfort = stopAllComfortAudio;
stopAllComfortAudio = function() {
    _origStopAllComfort();
    updateConsumerNowPlaying('', '', [], false);
};
`;

console.log('nowPlayingAppJS length:', nowPlayingAppJS.length);
module.exports = { nowPlayingAppJS };
