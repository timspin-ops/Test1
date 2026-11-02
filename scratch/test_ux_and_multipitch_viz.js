const fs = require('fs');

console.log('=== TEST: UX RECOMMENDATIONS, FREE/PRO TIERS & MULTI-PITCH 3D CORTICAL VISUALIZER ===');

const html = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('style.css', 'utf8');
const appCode = fs.readFileSync('js/app.js', 'utf8');

function assert(cond, msg) {
    if (!cond) {
        console.error('FAIL:', msg);
        process.exit(1);
    }
    console.log('PASS:', msg);
}

// 1. Static HTML & CSS Verification for All 4 UX Recommendations
assert(html.includes('id="btnHeaderLearn"') && html.includes('data-nav="viewAbout"'), 'Header includes quick "How It Works" Science button');
assert(html.includes('id="onboardingStep1Badge"'), 'Pitch Matching card includes STEP 1 START HERE onboarding badge');
assert(html.includes('data-pitch-req-badge="true"'), 'Pitch-dependent cards include Match Pitch First indicator');
assert(html.includes('id="dockQuickTimerBtn"') && html.includes('id="dockQuickTimerLabel"'), 'Master Audio Dock includes 1-tap quick Sleep Timer button');
assert(html.includes('id="btnSelectWakey"') && html.includes('id="btnSelectBedtime"'), 'Relief Journeys includes Wakey and Bedtime selector');
assert(html.includes('id="journeyTabWakey"') && html.includes('id="journeyTabBedtime"'), 'Relief Journeys includes Wakey and Bedtime tab panels');
assert(html.includes('id="postSessionCheckInToast"') && html.includes('id="habituationCheckInSummaryBar"'), 'Post-session relief check-in toast and Assessment summary bar exist');
assert(css.includes('.dashboard-unmatched-state') && css.includes('.post-session-checkin-toast') && css.includes('.dock-quick-timer-btn'), 'style.css includes styles for all 4 UX recommendations');

// 2. Runtime Verification
const domElements = {};
const textPlacements = [];

function createMockElement(id, tag = 'div') {
    const classes = new Set();
    return {
        id,
        tagName: tag.toUpperCase(),
        clientWidth: 1000,
        clientHeight: 160,
        width: 1000,
        height: 160,
        style: { setProperty: () => {}, getPropertyValue: () => '', display: '' },
        attributes: {},
        dataset: {},
        classList: {
            add: (c) => classes.add(c),
            remove: (c) => classes.delete(c),
            toggle: (c, force) => {
                if (force === undefined) {
                    if (classes.has(c)) classes.delete(c);
                    else classes.add(c);
                } else if (force) classes.add(c);
                else classes.delete(c);
            },
            contains: (c) => classes.has(c)
        },
        setAttribute: function(k, v) { this.attributes[k] = v; },
        getAttribute: function(k) { return this.attributes[k] || null; },
        removeAttribute: function(k) { delete this.attributes[k]; },
        hidden: false,
        open: false,
        textContent: '',
        innerText: '',
        innerHTML: '',
        value: id === 'sleepTimerSelect' ? 'off' : '6000',
        checked: false,
        selectedIndex: 0,
        options: [{ text: 'Pink Noise' }],
        children: [],
        listeners: {},
        appendChild: () => {},
        addEventListener: function(ev, fn) {
            if (!this.listeners[ev]) this.listeners[ev] = [];
            this.listeners[ev].push(fn);
        },
        removeEventListener: () => {},
        click: function() {
            (this.listeners['click'] || []).forEach(fn => fn({ currentTarget: this, target: this, preventDefault: () => {}, stopPropagation: () => {} }));
        },
        dispatchEvent: function(ev) {
            const type = ev.type || ev;
            (this.listeners[type] || []).forEach(fn => fn({ target: this, currentTarget: this, preventDefault: () => {} }));
        },
        querySelector: () => createMockElement('sub_' + Math.random()),
        querySelectorAll: () => [],
        getContext: function() {
            return {
                fillRect: () => {},
                clearRect: () => {},
                beginPath: () => {},
                closePath: () => {},
                save: () => {},
                restore: () => {},
                fillText: (t, x, y) => { textPlacements.push({ text: t, x, y }); },
                strokeText: () => {},
                setLineDash: () => {},
                measureText: () => ({ width: 40 }),
                strokeRect: () => {},
                moveTo: () => {},
                lineTo: () => {},
                quadraticCurveTo: () => {},
                stroke: () => {},
                fill: () => {},
                arc: () => {},
                ellipse: () => {},
                createLinearGradient: () => ({ addColorStop: () => {} }),
                createRadialGradient: () => ({ addColorStop: () => {} }),
                getImageData: () => ({ data: new Uint8ClampedArray(4) }),
                createImageData: () => ({ data: new Uint8ClampedArray(4) }),
                putImageData: () => {},
                drawImage: () => {}
            };
        },
        closest: () => null
    };
}

global.Event = class { constructor(type) { this.type = type; } };
global.CustomEvent = class { constructor(type, detail) { this.type = type; this.detail = detail; } };
global.localStorage = {
    storage: {},
    getItem: function(k) { return this.storage[k] || null; },
    setItem: function(k, v) { this.storage[k] = String(v); },
    removeItem: function(k) { delete this.storage[k]; }
};
const bodyClasses = new Set();
global.document = {
    getElementById: (id) => {
        if (!domElements[id]) domElements[id] = createMockElement(id);
        return domElements[id];
    },
    querySelectorAll: () => [],
    querySelector: () => null,
    createElement: (tag) => createMockElement('dyn_' + Math.random(), tag),
    addEventListener: () => {},
    documentElement: {
        style: { setProperty: () => {}, getPropertyValue: () => '' },
        classList: { add: () => {}, remove: () => {}, toggle: () => {}, contains: () => false }
    },
    body: {
        style: { setProperty: () => {}, getPropertyValue: () => '' },
        classList: {
            add: (...cls) => cls.forEach(c => bodyClasses.add(c)),
            remove: (...cls) => cls.forEach(c => bodyClasses.delete(c)),
            toggle: (c, force) => {
                const shouldAdd = force === undefined ? !bodyClasses.has(c) : Boolean(force);
                if (shouldAdd) bodyClasses.add(c); else bodyClasses.delete(c);
            },
            contains: (c) => bodyClasses.has(c)
        }
    }
};
global.window = global;
global.window.addEventListener = () => {};
global.window.removeEventListener = () => {};
global.window.dispatchEvent = () => {};
global.window.scrollTo = () => {};
global.requestAnimationFrame = () => 1;
global.cancelAnimationFrame = () => {};
global.AudioContext = class {};
global.webkitAudioContext = class {};
global.navigator = { userAgent: 'test', vibrate: () => {} };
const playedPitchCalls = [];
const playedHarmonicCalls = {};
global.audio = {
    isStarted: true,
    updateNotchFrequencies: () => {},
    startNoise: () => {},
    stopNoise: () => {},
    startPitchTone: (freq, wave, vol, pan) => { playedPitchCalls.push({ freq, wave, vol, pan }); },
    stopPitchTone: () => { playedPitchCalls.push({ stopped: true }); },
    stopHarmonic: () => {},
    updateHarmonicParams: (key, freq, ratio, vol, pan) => { playedHarmonicCalls[key] = { freq, ratio, vol, pan }; },
    stopBinaural: () => {},
    stopCR: () => {},
    stopCRTherapy: () => {},
    stopAll: () => {},
    init: () => {}
};

eval(appCode);

// Test A: First-time Onboarding Unmatched vs Matched State
resetPitchMatchCalibration();
syncPitchMatchedSummaryUI();
assert(document.getElementById('viewDashboard').classList.contains('dashboard-unmatched-state'), 'Dashboard has .dashboard-unmatched-state when no tone is matched');
assert(document.getElementById('onboardingStep1Badge').style.display === 'inline-flex', 'Onboarding Step 1 badge is visible when unmatched');

toneSlots[0].frequency = 5000;
toneSlots[0].matched = true;
primaryToneMatched = true;
syncPitchMatchedSummaryUI();
assert(!document.getElementById('viewDashboard').classList.contains('dashboard-unmatched-state'), 'Dashboard removes .dashboard-unmatched-state once Tone 1 is matched');
assert(document.getElementById('onboardingStep1Badge').style.display === 'none', 'Onboarding Step 1 badge hides once Tone 1 is matched');

// Test B: Unified Relief Journeys Wakey & Bedtime Switching
switchReliefJourneyTab('bedtime');
assert(document.getElementById('journeyTabBedtime').hidden === false && document.getElementById('journeyTabWakey').hidden === true, 'Bedtime tab activates and hides Wakey tab');
switchReliefJourneyTab('wakey');
assert(document.getElementById('journeyTabWakey').hidden === false && document.getElementById('journeyTabBedtime').hidden === true, 'Wakey tab activates and hides Bedtime tab');

// Test C: 1-Tap Dock Sleep Timer Cycle (Works in Free & Pro)
TiniePro.lock(); // Free mode
const dockTimerBtn = document.getElementById('dockQuickTimerBtn');
const sleepSelect = document.getElementById('sleepTimerSelect');
assert(sleepSelect.value === 'off', 'Initial sleep timer is off');
dockTimerBtn.click();
assert(sleepSelect.value === '15', '1st click on dock timer cycles to 15m in Free tier');
dockTimerBtn.click();
assert(sleepSelect.value === '30', '2nd click on dock timer cycles to 30m in Free tier');
clearInterval(audio.sleepTimerInterval);

// Test D: Post-Session Relief Check-In Logging (Requires >= 5 Minutes of Active Therapy)
document.getElementById('postSessionCheckInToast').hidden = true;
// Case 1: Only 2 minutes of therapy (< 5 minutes) -> should NOT open popup
window.setActiveTherapyStartTime(Date.now() - (2 * 60 * 1000));
const shownShort = showPostSessionCheckInToast();
assert(shownShort === false && document.getElementById('postSessionCheckInToast').hidden === true, 'Post-session check-in toast does NOT open when treatment was < 5 minutes (2 min)');

// Case 2: 5 minutes 10 seconds of therapy (>= 5 minutes) -> SHOULD open popup
window.setActiveTherapyStartTime(Date.now() - (5 * 60 * 1000 + 10000));
const shownLong = showPostSessionCheckInToast();
assert(shownLong === true && document.getElementById('postSessionCheckInToast').hidden === false, 'Post-session check-in toast opens when treatment has been going for >= 5 minutes');
recordPostSessionCheckIn('quieter');
assert(document.getElementById('countVoteQuieter').textContent === '1', 'Post-session quieter vote increments counter');
assert(document.getElementById('checkInSummaryStatsText').textContent.includes('100% felt quieter'), 'Post-session check-in summary calculates percentage');

// Test E: Multi-Pitch & Overtone Harmonic 1:1 Horizontal Notch Alignment in 3D Cortical Visualizer (Code Preserved)
assert(neuralVizState.vizMode === 'waterfall', 'Default visualizer mode is waterfall (3D Neural off by default)');
neuralVizState.vizMode = 'neural';
textPlacements.length = 0;
document.getElementById('notchEnabled').checked = true;
document.getElementById('masterNoiseToggle').checked = true;

// Render with 3 targets: 4000 Hz (Primary), 6500 Hz (Tone 2), 9000 Hz (Harmonic/Tone 3) across [2000, 12000] Hz (span = 10000 Hz, width = 1000px)
// Expected exact X coordinates:
// 4000 Hz -> ((4000 - 2000) / 10000) * 1000 = 200 px
// 6500 Hz -> ((6500 - 2000) / 10000) * 1000 = 450 px
// 9000 Hz -> ((9000 - 2000) / 10000) * 1000 = 700 px
renderNeuralTendrilsVisualizer(1000, {
    spectrumPoints: new Float32Array(512).fill(0.4),
    spectrumPointsR: new Float32Array(512).fill(0.4),
    spectrumPeak: 0.5,
    targets: [
        { frequency: 4000, label: 'MATCH', color: '#00f0ff' },
        { frequency: 6500, label: 'TONE 2', color: '#a855f7' },
        { frequency: 9000, label: '2f HARMONIC', color: '#34d399' }
    ],
    targetFrequencies: [4000, 6500, 9000],
    minFreq: 2000,
    maxFreq: 12000,
    frequencySpan: 10000,
    noiseActive: true,
    notchActive: true,
    crActive: true,
    gammaActive: false
});

const badge4k = textPlacements.find(t => t.text.includes('4.00 kHz NOTCH VOID'));
const badge65k = textPlacements.find(t => t.text.includes('6.50 kHz NOTCH VOID'));
const badge9k = textPlacements.find(t => t.text.includes('9.00 kHz NOTCH VOID'));

assert(badge4k && Math.abs(badge4k.x - 200) < 1, `Tone 1 (4.00 kHz) Notch Void aligned at exact X=${badge4k && badge4k.x}px (expected 200px)`);
assert(badge65k && Math.abs(badge65k.x - 450) < 1, `Tone 2 (6.50 kHz) Notch Void aligned at exact X=${badge65k && badge65k.x}px (expected 450px)`);
assert(badge9k && Math.abs(badge9k.x - 700) < 1, `Harmonic 3 (9.00 kHz) Notch Void aligned at exact X=${badge9k && badge9k.x}px (expected 700px)`);
assert(document.getElementById('neuralHudTelemetry').textContent.includes('Notch: 4000Hz (+2)'), 'HUD Telemetry shows multi-tone notch count (+2)');
neuralVizState.vizMode = 'waterfall';

// Test F: Phone Haptics (1-Row, Default OFF, No Tick Mark) & Save Your Journey (1-Row)
const cssCode = fs.readFileSync('style.css', 'utf8');
assert(html.includes('class="suite-companion-card haptic-companion-card companion-card-single-row" id="hapticCompanionCard"'), 'Phone Haptics card uses 1-row .companion-card-single-row layout');
assert(html.includes('id="toggleBimodalHaptics" class="sr-only"'), 'Phone Haptics checkbox has .sr-only class (no browser tick mark)');
assert(cssCode.includes('.switch-control input[type="checkbox"]') && cssCode.includes('appearance: none'), 'CSS explicitly hides native checkbox tick mark inside .switch-control');
assert(html.includes('class="suite-companion-card save-companion-card companion-card-single-row pro-only" id="suiteSavePresetBar"'), 'Save Your Journey card uses 1-row .companion-card-single-row layout');
assert(html.includes('Save Your Journey') && !html.includes('class="save-companion-body"'), 'Save Your Journey is 1 single row without multi-line body');

// Verify initBimodalHaptics always defaults to OFF even if localStorage previously had 'true'
localStorage.setItem('tinie_bimodal_haptics', 'true');
initBimodalHaptics();
assert(document.getElementById('toggleBimodalHaptics').checked === false, 'Phone Haptics always defaults to OFF (checked = false) on init');
assert(document.getElementById('hapticStatusPill').textContent === 'OFF', 'Phone Haptics status pill displays OFF by default');
assert(document.getElementById('hapticControlsBody').hidden === true && document.getElementById('hapticControlsBody').style.display === 'none', 'Phone Haptics controls body is collapsed by default');

// Test G: Visualizer Gently Slides Out on Back Home / Swipe Back When Idle, and Slides In When Playing
document.getElementById('masterNoiseToggle').checked = false;
document.getElementById('masterTherapyToggle').checked = false;
document.getElementById('masterBinauralToggle').checked = false;
stopContinuousTone();
switchAppView('viewDashboard', true);
updateVisualizerVisibility();
assert(document.body.classList.contains('visualizer-hidden'), 'Visualizers gently slide out of sight (.visualizer-hidden) when back home and nothing is playing');

document.getElementById('masterNoiseToggle').checked = true;
updateVisualizerVisibility();
assert(!document.body.classList.contains('visualizer-hidden'), 'Visualizers gently slide back in when audio starts playing');

document.getElementById('masterNoiseToggle').checked = false;
goBackAppView();
updateVisualizerVisibility();
assert(document.body.classList.contains('visualizer-hidden'), 'Visualizers gently slide out of sight on swipe-back (goBackAppView) when nothing is playing');

// Test H: Play All Selected Tones Together While Matching Tone 2 & Tone 3
TiniePro.unlock('test');
toneSlots[0].frequency = 4200;
toneSlots[0].volume = 0.4;
toneSlots[0].pan = 0;
toneSlots[0].matched = true;
toneSlots[0].active = true;

toneSlots[1].frequency = 6800;
toneSlots[1].volume = 0.35;
toneSlots[1].pan = 0;
toneSlots[1].matched = true;
toneSlots[1].active = true;

toneSlots[2].frequency = 9400;
toneSlots[2].volume = 0.3;
toneSlots[2].pan = 0;
toneSlots[2].active = true;

document.getElementById('freqSlider').value = '4200';
document.getElementById('pitchVolumeSlider').value = '0.4';
document.getElementById('pitchPanSlider').value = '0';
loadToneIntoEditor(2); // Switch editor to Tone 3

playedPitchCalls.length = 0;
startContinuousTone();
const lastPrimaryCall = playedPitchCalls[playedPitchCalls.length - 1];
assert(lastPrimaryCall && lastPrimaryCall.freq === 4200 && lastPrimaryCall.vol === 0.4, 'Tone 1 (4200 Hz) plays continuously while user is matching Tone 3');
assert(playedHarmonicCalls['manual-2'] && playedHarmonicCalls['manual-2'].freq === 6800 && playedHarmonicCalls['manual-2'].vol === 0.35, 'Tone 2 (6800 Hz) plays continuously alongside Tone 1 while matching Tone 3');
assert(playedHarmonicCalls['manual-3'] && playedHarmonicCalls['manual-3'].freq === 9400 && playedHarmonicCalls['manual-3'].vol === 0.3, 'Tone 3 (9400 Hz) plays continuously together with Tones 1 & 2');
stopContinuousTone();

// Test I: Cochlear & Neural Harmonic Overtones (Minor 3rd 6:5, 4th 4:3, 5th 3:2, Maj 6th 5:3, Harm 7th 7:4, Sub-8ve 1:2, 8ve 2:1, 12th 3:1)
assert(html.includes('data-ratio-value="1.2"') && html.includes('6:5 Min 3rd'), 'Overtones panel includes Minor 3rd (6:5 = 1.20× Cochlear DPOAE ratio)');
assert(html.includes('data-ratio-value="0.5"') && html.includes('1:2 Sub-8ve'), 'Overtones panel includes Sub-Octave (1:2 = 0.50×)');
assert(html.includes('data-ratio-value="1.666667"') && html.includes('5:3 Maj 6th'), 'Overtones panel includes Major 6th (5:3 = 1.67×)');
assert(html.includes('data-ratio-value="1.75"') && html.includes('7:4 Harm 7th'), 'Overtones panel includes Harmonic 7th (7:4 = 1.75×)');
assert(html.includes('data-ratio-value="3"') && html.includes('3:1 12th'), 'Overtones panel includes Twelfth / 3rd Harmonic (3:1 = 3.00×)');
assert(getHarmonicIntervalLabel(1.2) === 'MIN 3RD (6:5)', 'getHarmonicIntervalLabel identifies 1.2 as MIN 3RD (6:5)');
assert(getHarmonicIntervalLabel(1.333333) === '4TH (4:3)', 'getHarmonicIntervalLabel identifies 1.333333 as 4TH (4:3)');
assert(getHarmonicIntervalLabel(1.5) === '5TH (3:2)', 'getHarmonicIntervalLabel identifies 1.5 as 5TH (3:2)');
assert(SETTING_INFO_DICTIONARY.harmonicOvertones && SETTING_INFO_DICTIONARY.harmonicOvertones.why.includes('1.20'), 'SETTING_INFO_DICTIONARY includes harmonicOvertones scientific explanation');

// Test J: Gamma 40 Button at Bottom of Advanced & Always-Visible Gamma 40 Multi-Tone Notch Option
const advDrawerIdx = html.indexOf('id="soundscapeAdvancedDrawer"');
const breathSweepIdx = html.indexOf('id="breathSweepConfigRow"');
const gammaCalloutIdx = html.indexOf('class="noise-gamma-callout"');
const advDrawerCloseIdx = html.indexOf('</details>', advDrawerIdx);
assert(gammaCalloutIdx > breathSweepIdx && gammaCalloutIdx < advDrawerCloseIdx, 'Gamma 40 callout button is placed at the bottom of #soundscapeAdvancedDrawer');

const gammaNotchBarIdx = html.indexOf('id="gamma40NotchBar"');
const gammaOptionsBodyIdx = html.indexOf('id="gamma40AudioOptionsBody"');
assert(gammaNotchBarIdx > 0 && gammaNotchBarIdx < gammaOptionsBodyIdx, 'Gamma 40 Notch Filter bar (#gamma40NotchBar) is always visible above collapsed #gamma40AudioOptionsBody');
assert(html.includes('id="gamma40NotchWidth"') && html.includes('data-setting-info="gamma40Notch"'), 'Gamma 40 Notch bar includes Notch Width selector and (i) info button');
assert(SETTING_INFO_DICTIONARY.gamma40Notch && SETTING_INFO_DICTIONARY.gamma40Notch.why.includes('lateral inhibition'), 'SETTING_INFO_DICTIONARY includes gamma40Notch clinical explanation');

// Test K: 3D Neural Visualizer Off by Default (Code Preserved) & Independent Resizing of Waterfall + Freq Analyzer
assert(neuralVizState.vizMode === 'waterfall', 'Default visualizer mode is waterfall (3D Neural off by default)');
assert(typeof renderNeuralTendrilsVisualizer === 'function', '3D Neural Visualizer code is preserved for future use');
assert(!html.includes('class="analyzer-split-grip pro-only"') && !html.includes('id="analyzerResizeGrip" class="pro-only"'), 'Both analyzerSplitGrip and analyzerResizeGrip are unlocked for all users');
assert(!css.includes('body.mode-simple {\n    --analyzerH: 255px !important;\n}'), 'style.css does not lock --analyzerH with !important in mode-simple');

// Test L: Tier Membership Box Moved Out of Hearing Check (#viewProfile) into Membership Modal (#tinieProModal)
const viewProfileStart = html.indexOf('id="viewProfile"');
const viewProfileEnd = html.indexOf('id="viewAbout"');
const viewProfileHtml = html.slice(viewProfileStart, viewProfileEnd);
assert(!viewProfileHtml.includes('id="profileTierBox"'), 'Membership Tier box (#profileTierBox) is no longer inside Hearing Check (#viewProfile)');
assert(html.includes('id="btnHeaderMembership"') && html.indexOf('id="profileTierBox"') > html.indexOf('id="tinieProModal"'), 'Membership Tier box is inside #tinieProModal and accessible from Header Membership button');

// Test M: Combined Earphone Volume Check & Boundary Calibration with Skip Option
assert(html.includes('id="continueToBoundaryCalBtn"') && html.includes('Step 2: Boundary Calibration'), 'Volume Check modal includes Step 2: Boundary Calibration button');
assert(html.includes('id="doneCalibrationBtn"') && html.includes('Skip Boundary (Volume Check Only)'), 'Volume Check modal includes Skip Boundary (Volume Check Only) option');
assert(html.includes('id="btnSkipHeadphoneBoundary"'), 'Headphone Boundary modal includes Skip Boundary Calibration button');

// Test N: "Daytime & Focus" Naming & Daytime Session Timer
assert(!html.includes('Wakey (Daytime)') && html.includes('Daytime &amp; Focus'), 'Wakey is renamed to Daytime & Focus');
assert(html.includes('id="wakeySessionTimerCard"') && html.includes('id="wakeyViewTimerBadge"') && html.includes('id="wakeyTimerQuickRow"'), 'Daytime & Focus journeys tab includes Daytime Session Timer card');
sleepSelect.value = '45';
sleepSelect.dispatchEvent(new Event('change'));
assert(document.getElementById('wakeyViewTimerBadge').innerText === '45:00' && document.getElementById('sleepViewTimerBadge').innerText === '45:00', 'Daytime Session Timer badge and Bedtime Sleep Timer badge sync to 45:00');
clearInterval(audio.sleepTimerInterval);

console.log('\n✓ ALL UX RECOMMENDATIONS, FREE/PRO, 1-ROW HAPTICS/SAVE, VISUALIZER SLIDE, ENSEMBLE PLAY, OVERTONES & NEW UPDATES PASSED!');
process.exit(0);
