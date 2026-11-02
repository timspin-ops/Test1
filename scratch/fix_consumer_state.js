const fs = require('fs');

let app = fs.readFileSync('js/app.js', 'utf8');

// Fix consumerState initialization
const oldInit = `function initConsumerWellnessSystem() {
    if (typeof document === 'undefined') return;

    // Ensure body starts in clean consumer mode
    if (document.body && document.body.classList) {
        document.body.classList.add('consumer-mode');
    }`;

const newInit = `function initConsumerWellnessSystem() {
    if (typeof document === 'undefined') return;

    if (!window.consumerState) {
        window.consumerState = {
            activeAtmosphere: 'forest',
            isPlayingHearth: false,
            sleepTimerMinutes: 45,
            sleepDimmer: 'indigo',
            tuningChar: 'ringing',
            tuningFreq: 7500,
            isPlayingTuning: false
        };
    }
    consumerState = window.consumerState;

    // Ensure body starts in clean consumer mode
    if (document.body && document.body.classList) {
        document.body.classList.add('consumer-mode');
    }`;

app = app.replace(oldInit, newInit);

const oldCalc = `function calculateTuningFrequency() {
    var slider = document.getElementById('analogToneSlider');
    var pct = slider ? (parseFloat(slider.value) / 100) : 0.65;

    var bounds = {
        ringing: [4000, 12000],
        hiss: [3000, 10000],
        buzzing: [1200, 5000],
        humming: [80, 800]
    };
    var range = bounds[consumerState.tuningChar] || [4000, 12000];
    consumerState.tuningFreq = Math.round(range[0] + (range[1] - range[0]) * pct);
}`;

const newCalc = `function calculateTuningFrequency() {
    var state = (typeof consumerState !== 'undefined' && consumerState) ? consumerState : (window.consumerState || { tuningChar: 'ringing' });
    var slider = document.getElementById('analogToneSlider');
    var pct = slider ? (parseFloat(slider.value) / 100) : 0.65;

    var bounds = {
        ringing: [4000, 12000],
        hiss: [3000, 10000],
        buzzing: [1200, 5000],
        humming: [80, 800]
    };
    var cChar = state.tuningChar || 'ringing';
    var range = bounds[cChar] || [4000, 12000];
    state.tuningFreq = Math.round(range[0] + (range[1] - range[0]) * pct);
    consumerState = state;
    window.consumerState = state;
}`;

app = app.replace(oldCalc, newCalc);

fs.writeFileSync('js/app.js', app, 'utf8');
console.log('Fixed consumerState ordering in js/app.js');
