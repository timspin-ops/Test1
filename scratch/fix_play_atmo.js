const fs = require('fs');

let app = fs.readFileSync('js/app.js', 'utf8');

// 1. Update playAtmosphereWithNotch to directly call updateConsumerNowPlaying
const oldPlayAtmo = `function playAtmosphereWithNotch(atmosphere) {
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
}`;

const newPlayAtmo = `function playAtmosphereWithNotch(atmosphere) {
    stopAllComfortAudio();
    if (typeof window === 'undefined' || !window.audio) return;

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
        if (window.gamma40 && typeof window.gamma40.start === 'function') {
            window.gamma40.start();
        }
        playConsumerNoiseWithNotch('pink', 0.35);
    }

    var names = {
        forest: ['Forest Air', '🌿', ['🌧️ Rain', '📻 Warm Noise']],
        rain: ['Warm Rain', '🌧️', ['🌧️ Rain Blanket']],
        surf: ['Distant Surf', '🌊', ['🌊 Ocean Swells']],
        focus: ['Focus Flow', '☕', ['⚡ 40 Hz Waves', '🎧 Clarity']]
    };
    var info = names[atmosphere] || ['Acoustic Relief', '🌊', ['Ambient Sound']];
    if (typeof updateConsumerNowPlaying === 'function') {
        updateConsumerNowPlaying(info[0], info[1], info[2], true);
    }
}`;

app = app.replace(oldPlayAtmo, newPlayAtmo);

// 2. Update stopAllComfortAudio to call updateConsumerNowPlaying('', '', [], false)
const oldStopComfort = `function stopAllComfortAudio() {
    if (typeof window === 'undefined') return;
    if (window.audio && typeof window.audio.stopAll === 'function') {
        window.audio.stopAll();
    } else if (window.audio && typeof window.audio.stopNoise === 'function') {
        window.audio.stopNoise();
    }
    if (window.gamma40 && typeof window.gamma40.stop === 'function') {
        window.gamma40.stop();
    }
}`;

const newStopComfort = `function stopAllComfortAudio() {
    if (typeof window === 'undefined') return;
    if (window.audio && typeof window.audio.stopAll === 'function') {
        window.audio.stopAll();
    } else if (window.audio && typeof window.audio.stopNoise === 'function') {
        window.audio.stopNoise();
    }
    if (window.gamma40 && typeof window.gamma40.stop === 'function') {
        window.gamma40.stop();
    }
    if (typeof updateConsumerNowPlaying === 'function') {
        updateConsumerNowPlaying('', '', [], false);
    }
}`;

app = app.replace(oldStopComfort, newStopComfort);

// 3. Remove monkey-patching wrapper at bottom of app.js
const monkeyPatch = `// Hook into playAtmosphereWithNotch to show Now Playing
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
};`;

if (app.includes(monkeyPatch)) {
    app = app.replace(monkeyPatch, '');
}

// 4. Update window exports
const windowExportSnippet = `
if (typeof window !== 'undefined') {
    window.updateConsumerNowPlaying = updateConsumerNowPlaying;
    window.currentNowPlayingState = currentNowPlayingState;
    window.initNowPlayingIslandController = initNowPlayingIslandController;
}
`;

if (!app.includes('window.updateConsumerNowPlaying = updateConsumerNowPlaying;')) {
    app += '\n' + windowExportSnippet;
}

fs.writeFileSync('js/app.js', app, 'utf8');
console.log('Cleaned up and updated js/app.js');
