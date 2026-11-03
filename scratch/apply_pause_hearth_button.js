const fs = require('fs');

console.log('=== Updating Hearth Button to Toggle Play / Pause ===');

// 1. Update js/app.js
let appJs = fs.readFileSync('js/app.js', 'utf8');

// A. Update updateHearthButtonUI
const oldHearthUI = `    if (isPlaying) {
        if (btn) btn.classList.add('playing');
        if (label) label.textContent = 'Playing ' + track.name;
        if (sublabel) sublabel.textContent = track.sub || 'Acoustic Relief';
        if (emoji) emoji.textContent = '?';
    } else {
        if (btn) btn.classList.remove('playing');
        if (label) label.textContent = (track.name && track.name !== 'Forest Air') ? ('Play ' + track.name) : 'Tap for Relief';
        if (sublabel) sublabel.textContent = track.sub || 'Forest Air   Comfort Blanket';
        if (emoji) emoji.textContent = track.icon || '?';
    }`;

const newHearthUI = `    if (isPlaying) {
        if (btn) {
            btn.classList.add('playing');
            btn.setAttribute('aria-label', 'Pause Relief');
        }
        if (label) label.textContent = 'Pause';
        if (sublabel) sublabel.textContent = (track.name ? (track.name + ' • Active') : 'Sound Therapy Active');
        if (emoji) emoji.textContent = '⏸';
    } else {
        if (btn) {
            btn.classList.remove('playing');
            btn.setAttribute('aria-label', 'Tap for Relief');
        }
        if (label) label.textContent = (track.name && track.name !== 'Forest Air') ? ('Play ' + track.name) : 'Tap for Relief';
        if (sublabel) sublabel.textContent = track.sub || 'Forest Air • Comfort Blanket';
        if (emoji) emoji.textContent = track.icon || '🌿';
    }`;

if (appJs.includes(oldHearthUI)) {
    appJs = appJs.replace(oldHearthUI, newHearthUI);
    console.log('✓ Updated updateHearthButtonUI to set label to "Pause" when playing');
} else {
    // Try regex replacement for updateHearthButtonUI
    const hearthUIRegex = /function updateHearthButtonUI\(isPlaying\)\s*\{.*?if \(isPlaying\)\s*\{.*?\}\s*else\s*\{.*?\}\s*\}/s;
    const replacementFn = `function updateHearthButtonUI(isPlaying) {
    var btn = document.getElementById('btnHearthRelief');
    var label = document.getElementById('hearthLabel');
    var sublabel = document.getElementById('hearthSublabel');
    var emoji = document.getElementById('hearthEmoji');

    var track = (consumerState && consumerState.currentTrack) ? consumerState.currentTrack : {
        name: 'Forest Air',
        sub: 'Forest Air • Comfort Blanket',
        icon: '🌿'
    };

    if (isPlaying) {
        if (btn) {
            btn.classList.add('playing');
            btn.setAttribute('aria-label', 'Pause Relief');
        }
        if (label) label.textContent = 'Pause';
        if (sublabel) sublabel.textContent = (track.name ? (track.name + ' • Active') : 'Sound Therapy Active');
        if (emoji) emoji.textContent = '⏸';
    } else {
        if (btn) {
            btn.classList.remove('playing');
            btn.setAttribute('aria-label', 'Tap for Relief');
        }
        if (label) label.textContent = (track.name && track.name !== 'Forest Air') ? ('Play ' + track.name) : 'Tap for Relief';
        if (sublabel) sublabel.textContent = track.sub || 'Forest Air • Comfort Blanket';
        if (emoji) emoji.textContent = track.icon || '🌿';
    }
}`;
    if (hearthUIRegex.test(appJs)) {
        appJs = appJs.replace(hearthUIRegex, replacementFn);
        console.log('✓ Updated updateHearthButtonUI via regex');
    } else {
        console.log('! Could not find updateHearthButtonUI');
    }
}

// B. Update Gamma 40 in-place play label
appJs = appJs.replace("if (hearthLabel) hearthLabel.textContent = 'Playing 40 Hz Clarity';", "if (hearthLabel) hearthLabel.textContent = 'Pause';\n        var hearthSub = document.getElementById('hearthSublabel'); if (hearthSub) hearthSub.textContent = '40 Hz Clarity • Active';");

// C. Update Custom Mix load label
appJs = appJs.replace("if (hearthLabel) hearthLabel.textContent = 'Playing ' + cleanName;", "if (hearthLabel) hearthLabel.textContent = 'Pause';\n        var hearthSub = document.getElementById('hearthSublabel'); if (hearthSub) hearthSub.textContent = cleanName + ' • Active';");

// D. Update Sleep Better button labels: "Pause Bedtime" when playing, "Start Bedtime" when paused
appJs = appJs.replace("if (sleepLabel) sleepLabel.textContent = 'Resting in Peace';", "if (sleepLabel) sleepLabel.textContent = 'Pause Bedtime';");
appJs = appJs.replace("label.textContent = 'Resting in Peace';", "label.textContent = 'Pause Bedtime';");

fs.writeFileSync('js/app.js', appJs, 'utf8');
console.log('=== Saved js/app.js ===');

// 2. Update style.css to provide distinct visual cues when playing / paused
let css = fs.readFileSync('style.css', 'utf8');

const playPauseCss = `
/* =========================================================================
   HEARTH BUTTON PLAY / PAUSE DYNAMICS
   ========================================================================= */
.hearth-circle-btn.playing {
    border-color: #10b981 !important;
}

.hearth-circle-btn.playing .hearth-label::before {
    content: '⏸ ';
    font-size: 16px;
    vertical-align: middle;
    margin-right: 4px;
    opacity: 0.95;
}

.sleep-circle-btn.playing #sleepHearthLabel::before {
    content: '⏸ ';
    font-size: 16px;
    vertical-align: middle;
    margin-right: 4px;
    opacity: 0.95;
}
`;

if (!css.includes('.hearth-circle-btn.playing .hearth-label::before')) {
    css += '\n' + playPauseCss;
    fs.writeFileSync('style.css', css, 'utf8');
    console.log('✓ Appended play/pause dynamics in style.css');
}
