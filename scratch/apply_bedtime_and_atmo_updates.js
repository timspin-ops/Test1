const fs = require('fs');

// 1. Update style.css: add body[data-atmo="sleep"] and tune pulse animation to 5.6s coherent breathing
let css = fs.readFileSync('style.css', 'utf8');

const targetCssAtmo = `body[data-atmo="mix"] .hearth-circle-btn.playing {
    border-color: #f59e0b;
    box-shadow: 0 0 50px rgba(245, 158, 11, 0.45);
}`;

const replCssAtmo = `body[data-atmo="mix"] .hearth-circle-btn.playing {
    border-color: #f59e0b;
    box-shadow: 0 0 50px rgba(245, 158, 11, 0.45);
}

body[data-atmo="sleep"] .hearth-circle-btn {
    background: radial-gradient(circle at 40% 30%, rgba(99, 102, 241, 0.32) 0%, rgba(15, 23, 42, 0.98) 75%);
    border-color: rgba(99, 102, 241, 0.48);
    box-shadow: 0 0 38px rgba(99, 102, 241, 0.28);
}
body[data-atmo="sleep"] .hearth-ring-pulse {
    border-color: rgba(129, 140, 248, 0.38);
}
body[data-atmo="sleep"] .hearth-circle-btn.playing {
    border-color: #818cf8;
    box-shadow: 0 0 55px rgba(99, 102, 241, 0.5);
}`;

if (css.includes(targetCssAtmo)) {
    css = css.replace(targetCssAtmo, replCssAtmo);
}

// Update pulse animation duration to 5.6s (parasympathetic coherent breathing rhythm)
css = css.replace(/animation:\s*hearthPulseAnim\s*3\.2s/g, 'animation: hearthPulseAnim 5.6s');

fs.writeFileSync('style.css', css, 'utf8');
console.log('style.css updated with sleep atmo palette and coherent breathing pulse!');

// 2. Update js/app.js:
let app = fs.readFileSync('js/app.js', 'utf8');

// Ensure getQuickFavorites defaults to total-reset, focus, gamma40-sensory
const targetGetQuickFavs = `function getQuickFavorites() {
    try {
        const raw = localStorage.getItem('tinie_quick_favs');
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) return parsed.slice(0, 3);
        }
        return [];
    } catch {
        return [];
    }
}`;

const replGetQuickFavs = `function getQuickFavorites() {
    try {
        const raw = localStorage.getItem('tinie_quick_favs');
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed) && parsed.length > 0) return parsed.slice(0, 4);
        }
    } catch {}
    // Standard defaults: #1 is Total Multi-Modal Reset (Notch + CR Neuromodulation + Binaurals)
    return ['total-reset', 'focus', 'gamma40-sensory'];
}`;

if (app.includes(targetGetQuickFavs)) {
    app = app.replace(targetGetQuickFavs, replGetQuickFavs);
}

// In toggleSleepPlaybackWithNotch: bind bedtime to Hearth and Sanctuary button
const targetToggleSleep = `function toggleSleepPlaybackWithNotch() {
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
}`;

const replToggleSleep = `function toggleSleepPlaybackWithNotch() {
    var btn = document.getElementById('btnStartSleepBetter');
    var label = document.getElementById('sleepHearthLabel');

    if (btn && btn.classList.contains('playing')) {
        btn.classList.remove('playing');
        if (label) label.textContent = 'Start Bedtime';
        stopAllComfortAudio();
        if (typeof consumerState !== 'undefined' && consumerState) {
            consumerState.isPlayingHearth = false;
        }
        if (typeof updateHearthButtonUI === 'function') {
            updateHearthButtonUI(false);
        }
        updateConsumerNowPlaying('', '', [], false);
    } else {
        if (btn) btn.classList.add('playing');
        if (label) label.textContent = 'Resting in Peace';
        playConsumerNoiseWithNotch('brown', 0.35);

        var mins = (consumerState && consumerState.sleepTimerMinutes !== undefined) ? consumerState.sleepTimerMinutes : 45;
        var fadeSub = (mins === 0) ? 'All Night' : (mins + 'm Fade');

        if (mins > 0) {
            clearTimeout(window._sleepFadeTimer);
            window._sleepFadeTimer = setTimeout(function() {
                toggleSleepPlaybackWithNotch();
            }, mins * 60 * 1000);
        }

        if (typeof consumerState !== 'undefined' && consumerState) {
            consumerState.isPlayingHearth = true;
            consumerState.currentTrack = {
                type: 'sleep',
                name: 'Bedtime Rest',
                sub: 'Gentle Rain · ' + fadeSub,
                icon: '🌙',
                atmoAttr: 'sleep'
            };
        }

        if (document.body && document.body.setAttribute) {
            document.body.setAttribute('data-atmo', 'sleep');
        }

        if (typeof updateHearthButtonUI === 'function') {
            updateHearthButtonUI(true);
        }

        updateConsumerNowPlaying('Bedtime Sleep Staging', '🌙', ['🌧️ Night Rain', '⏱️ ' + fadeSub], true);
    }
}`;

if (app.includes(targetToggleSleep)) {
    app = app.replace(targetToggleSleep, replToggleSleep);
}

// In startActiveHearthTrack: handle track.type === 'sleep'
const targetStartActive = `    if (track.type === 'atmosphere') {
        playAtmosphereWithNotch(track.atmosphere);
    } else if (track.type === 'preset') {
        if (typeof applyInstantTherapyPreset === 'function') {
            applyInstantTherapyPreset(track.presetKey);
        }
    } else if (track.type === 'mix') {
        var layers = playRawMixLayers(track.data);
        updateConsumerNowPlaying(track.name, '🎵', layers, true);
    }`;

const replStartActive = `    if (track.type === 'atmosphere') {
        playAtmosphereWithNotch(track.atmosphere);
    } else if (track.type === 'sleep') {
        playConsumerNoiseWithNotch('brown', 0.35);
        var mins = (consumerState && consumerState.sleepTimerMinutes !== undefined) ? consumerState.sleepTimerMinutes : 45;
        if (mins > 0) {
            clearTimeout(window._sleepFadeTimer);
            window._sleepFadeTimer = setTimeout(function() {
                toggleSleepPlaybackWithNotch();
            }, mins * 60 * 1000);
        }
        var fadeSub = (mins === 0) ? 'All Night' : (mins + 'm Fade');
        updateConsumerNowPlaying('Bedtime Sleep Staging', '🌙', ['🌧️ Night Rain', '⏱️ ' + fadeSub], true);
        var sleepBtn = document.getElementById('btnStartSleepBetter');
        var sleepLabel = document.getElementById('sleepHearthLabel');
        if (sleepBtn) sleepBtn.classList.add('playing');
        if (sleepLabel) sleepLabel.textContent = 'Resting in Peace';
    } else if (track.type === 'preset') {
        if (typeof applyInstantTherapyPreset === 'function') {
            applyInstantTherapyPreset(track.presetKey);
        }
    } else if (track.type === 'mix') {
        var layers = playRawMixLayers(track.data);
        updateConsumerNowPlaying(track.name, '🎵', layers, true);
    }`;

if (app.includes(targetStartActive)) {
    app = app.replace(targetStartActive, replStartActive);
}

fs.writeFileSync('js/app.js', app, 'utf8');
console.log('js/app.js updated with bedtime hearth binding and standard favorites!');
