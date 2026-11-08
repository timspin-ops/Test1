const fs = require('fs');

console.log('=== Applying Prompt 15 Fixes ===');

// =========================================================================
// 1. UPDATE index.html
// =========================================================================
let indexHtml = fs.readFileSync('index.html', 'utf8');

// 1A. Make Tone A and Tone B clickable decision boxes in detailedMatchWizardModal
const oldABPlayerTarget = `<div class="detailed-ab-player">
                    <div class="ab-sequence-card" id="cardToneA">
                        <span class="ab-seq-badge">TONE A</span>
                        <div class="ab-seq-soundbar">
                            <span class="ab-bar-wave"></span><span class="ab-bar-wave"></span><span class="ab-bar-wave"></span>
                        </div>
                        <span class="ab-seq-label" id="labelToneA">Playing 1st...</span>
                    </div>

                    <div class="ab-vs-indicator">VS</div>

                    <div class="ab-sequence-card" id="cardToneB">
                        <span class="ab-seq-badge">TONE B</span>
                        <div class="ab-seq-soundbar">
                            <span class="ab-bar-wave"></span><span class="ab-bar-wave"></span><span class="ab-bar-wave"></span>
                        </div>
                        <span class="ab-seq-label" id="labelToneB">Playing 2nd...</span>
                    </div>
                </div>

                <button type="button" id="btnDetailedReplaySeq" class="detailed-replay-btn">
                    <span>&#9654; Replay Sequence (Tone A &rarr; Tone B)</span>
                </button>

                <div class="detailed-decision-title">Which tone is closer to your tinnitus?</div>

                <!-- 5 Large Touch Decision Buttons (Accessible Mobile-First) -->
                <div class="detailed-choice-grid">
                    <button type="button" class="detailed-choice-btn btn-choice-a" data-choice="A">
                        <strong>Tone A is Closer</strong>
                        <span>Pitch feels nearer to internal sound</span>
                    </button>

                    <button type="button" class="detailed-choice-btn btn-choice-b" data-choice="B">
                        <strong>Tone B is Closer</strong>
                        <span>Pitch feels nearer to internal sound</span>
                    </button>

                    <button type="button" class="detailed-choice-btn btn-choice-same" data-choice="same">
                        <strong>Both Sound Identical / Equal</strong>
                        <span>Both tones feel equally close</span>
                    </button>

                    <button type="button" class="detailed-choice-btn btn-choice-unsure" data-choice="cant_tell">
                        <strong>Can't Tell / Unsure</strong>
                        <span>Hard to distinguish difference</span>
                    </button>

                    <button type="button" class="detailed-choice-btn btn-choice-silent" data-choice="cant_hear">
                        <strong>Can't Hear Either Tone</strong>
                        <span>Boost volume or test different range</span>
                    </button>
                </div>`;

const newABPlayerReplacement = `<div class="detailed-decision-prompt">Tap the box that feels closer to your tinnitus sound:</div>

                <!-- Interactive Clickable Tone A & Tone B Choice Boxes -->
                <div class="detailed-ab-player">
                    <button type="button" class="ab-sequence-card detailed-tone-box btn-choice-a" id="cardToneA" data-choice="A" aria-label="Choose Tone A">
                        <div class="ab-box-top-row">
                            <span class="ab-seq-badge">TONE A</span>
                            <span class="ab-tap-hint">Tap if Closer</span>
                        </div>
                        <div class="ab-seq-soundbar">
                            <span class="ab-bar-wave"></span><span class="ab-bar-wave"></span><span class="ab-bar-wave"></span>
                        </div>
                        <strong class="ab-tone-title">Tone A is Closer</strong>
                        <span class="ab-seq-label" id="labelToneA">Playing 1st...</span>
                    </button>

                    <div class="ab-vs-indicator">VS</div>

                    <button type="button" class="ab-sequence-card detailed-tone-box btn-choice-b" id="cardToneB" data-choice="B" aria-label="Choose Tone B">
                        <div class="ab-box-top-row">
                            <span class="ab-seq-badge">TONE B</span>
                            <span class="ab-tap-hint">Tap if Closer</span>
                        </div>
                        <div class="ab-seq-soundbar">
                            <span class="ab-bar-wave"></span><span class="ab-bar-wave"></span><span class="ab-bar-wave"></span>
                        </div>
                        <strong class="ab-tone-title">Tone B is Closer</strong>
                        <span class="ab-seq-label" id="labelToneB">Playing 2nd...</span>
                    </button>
                </div>

                <!-- Secondary Alternative Options (Grouped Beneath Main A/B Boxes) -->
                <div class="detailed-other-options-wrap">
                    <span class="detailed-other-label">Other Options:</span>
                    <div class="detailed-other-buttons-row">
                        <button type="button" class="detailed-secondary-choice-btn" data-choice="same" title="Both tones feel equally close">
                            <span>= Sound Same</span>
                        </button>
                        <button type="button" class="detailed-secondary-choice-btn" data-choice="cant_tell" title="Cannot tell a difference">
                            <span>? Can't Tell</span>
                        </button>
                        <button type="button" class="detailed-secondary-choice-btn" data-choice="cant_hear" title="Cannot hear either tone">
                            <span>🔇 Can't Hear</span>
                        </button>
                        <button type="button" id="btnDetailedReplaySeq" class="detailed-secondary-choice-btn detailed-replay-chip" title="Listen to Tone A and Tone B again">
                            <span>&#9654; Replay A &rarr; B</span>
                        </button>
                    </div>
                </div>`;

if (indexHtml.includes(oldABPlayerTarget)) {
    indexHtml = indexHtml.replace(oldABPlayerTarget, newABPlayerReplacement);
    console.log('✓ Updated detailedMatchWizardModal: Tone A & Tone B are directly clickable boxes');
} else {
    console.log('⚠ Could not match oldABPlayerTarget in index.html');
}

// 1B. Upgrade Results Section to include Multiple Tone Discovery & True Micro-Adjustment UI
const oldResultsSliderTarget = `<div class="results-slider-box">
                        <label for="resultsFineSlider" style="display: flex; justify-content: space-between; font-size: 11px; font-weight: 700; color: var(--text-secondary); margin-bottom: 4px;">
                            <span>Optional Micro-Adjustment:</span>
                            <span id="resultsFineDisplay">8,000 Hz</span>
                        </label>
                        <input type="range" id="resultsFineSlider" min="250" max="16000" step="25" value="8000" class="quick-slider" aria-label="Micro adjustment frequency">
                    </div>`;

const newResultsSliderReplacement = `<!-- Multi-Tone Discovery Card (Identify up to 3 Tinnitus Prequencies) -->
                    <div class="wizard-multi-tone-panel">
                        <div class="multi-tone-header">
                            <span class="multi-tone-badge">MULTI-TONE MATCHING</span>
                            <span class="multi-tone-subtitle" id="multiToneStatusLabel">Primary Tone Matched (1 of 3)</span>
                        </div>
                        <div class="multi-tone-slots-row" id="wizardMatchedTonesList">
                            <div class="multi-tone-slot active" id="slotBadgeTone1">
                                <span class="slot-idx">Tone 1:</span>
                                <strong class="slot-freq" id="slotFreqVal1">8,000 Hz</strong>
                            </div>
                            <div class="multi-tone-slot empty" id="slotBadgeTone2">
                                <span class="slot-idx">Tone 2:</span>
                                <span class="slot-freq" id="slotFreqVal2">None</span>
                            </div>
                            <div class="multi-tone-slot empty" id="slotBadgeTone3">
                                <span class="slot-idx">Tone 3:</span>
                                <span class="slot-freq" id="slotFreqVal3">None</span>
                            </div>
                        </div>
                        <button type="button" id="btnAddSecondaryTone" class="btn-add-secondary-tone">
                            <span>+ Match Secondary Tinnitus Tone (Tone 2)</span>
                        </button>
                    </div>

                    <!-- True Micro-Adjustment Slider & 1 Hz / 5 Hz Nudge Buttons -->
                    <div class="results-slider-box">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                            <label for="resultsFineSlider" style="font-size: 11.5px; font-weight: 700; color: #fff;">
                                Micro-Adjustment (&plusmn;300 Hz Fine Tuning):
                            </label>
                            <span id="resultsFineDisplay" style="font-size: 13px; font-weight: 800; color: var(--primary-cyan);">8,000 Hz</span>
                        </div>
                        <div class="micro-adjust-controls-row">
                            <button type="button" class="micro-nudge-btn" id="btnNudgeMinus5" title="Step down 5 Hz">&minus;5 Hz</button>
                            <button type="button" class="micro-nudge-btn" id="btnNudgeMinus1" title="Step down 1 Hz">&minus;1 Hz</button>
                            <input type="range" id="resultsFineSlider" min="7700" max="8300" step="1" value="8000" class="quick-slider" style="flex: 1;" aria-label="Micro adjustment frequency">
                            <button type="button" class="micro-nudge-btn" id="btnNudgePlus1" title="Step up 1 Hz">+1 Hz</button>
                            <button type="button" class="micro-nudge-btn" id="btnNudgePlus5" title="Step up 5 Hz">+5 Hz</button>
                        </div>
                        <div style="display: flex; justify-content: space-between; font-size: 9.5px; color: var(--text-muted); margin-top: 4px;">
                            <span id="microMinDisplay">7,700 Hz</span>
                            <span style="color: var(--accent-cyan);">1 Hz &bull; 5 Hz Micro-Steps</span>
                            <span id="microMaxDisplay">8,300 Hz</span>
                        </div>
                    </div>`;

if (indexHtml.includes(oldResultsSliderTarget)) {
    indexHtml = indexHtml.replace(oldResultsSliderTarget, newResultsSliderReplacement);
    console.log('✓ Updated detailedResultsSection: True Micro-Adjustments with 1Hz step & Multi-Tone matching support');
} else {
    console.log('⚠ Could not match oldResultsSliderTarget in index.html');
}

// 1C. In Settings: Ensure toggleAtmoCRSetting defaults to unchecked (not ON by default)
indexHtml = indexHtml.replace(
    '<input type="checkbox" id="toggleAtmoCRSetting" checked>',
    '<input type="checkbox" id="toggleAtmoCRSetting">'
);

fs.writeFileSync('index.html', indexHtml, 'utf8');
console.log('=== Saved index.html ===');

// =========================================================================
// 2. UPDATE style.css
// =========================================================================
let styleCss = fs.readFileSync('style.css', 'utf8');

const prompt15Styles = `
/* ==========================================================================
   Prompt 15: Clickable A/B Boxes, Multi-Tone Wizard & Micro-Adjustment Styles
   ========================================================================== */
.detailed-decision-prompt {
    font-size: 13.5px;
    font-weight: 700;
    color: #e2e8f0;
    text-align: center;
    margin-bottom: 12px;
}

.ab-sequence-card.detailed-tone-box {
    display: flex !important;
    flex-direction: column !important;
    align-items: center !important;
    justify-content: center !important;
    padding: 18px 14px !important;
    border-radius: 14px !important;
    background: rgba(15, 23, 42, 0.85) !important;
    border: 2px solid rgba(0, 240, 255, 0.28) !important;
    cursor: pointer !important;
    transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1) !important;
    touch-action: manipulation !important;
    text-align: center !important;
    width: 100% !important;
}

.ab-sequence-card.detailed-tone-box:hover,
.ab-sequence-card.detailed-tone-box:focus-visible {
    border-color: #38bdf8 !important;
    background: rgba(0, 240, 255, 0.12) !important;
    transform: translateY(-2px) !important;
    box-shadow: 0 6px 20px rgba(0, 240, 255, 0.22) !important;
}

.ab-sequence-card.detailed-tone-box:active {
    transform: scale(0.97) !important;
}

.ab-sequence-card.detailed-tone-box.is-playing {
    border-color: #f59e0b !important;
    box-shadow: 0 0 24px rgba(245, 158, 11, 0.4) !important;
    background: rgba(245, 158, 11, 0.08) !important;
}

.ab-box-top-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    margin-bottom: 6px;
}

.ab-tap-hint {
    font-size: 10px;
    font-weight: 800;
    color: var(--accent-cyan);
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.ab-tone-title {
    font-size: 15px;
    font-weight: 800;
    color: #ffffff;
    margin: 6px 0 2px 0;
}

.detailed-other-options-wrap {
    margin-top: 14px;
    padding-top: 12px;
    border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.detailed-other-label {
    font-size: 11px;
    font-weight: 700;
    color: var(--text-muted);
    text-transform: uppercase;
    letter-spacing: 0.6px;
    display: block;
    margin-bottom: 8px;
    text-align: center;
}

.detailed-other-buttons-row {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    justify-content: center;
}

.detailed-secondary-choice-btn {
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.16);
    color: var(--text-secondary);
    border-radius: 8px;
    padding: 7px 11px;
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s ease;
}

.detailed-secondary-choice-btn:hover {
    background: rgba(255, 255, 255, 0.12);
    color: #ffffff;
    border-color: rgba(255, 255, 255, 0.3);
}

.detailed-secondary-choice-btn.detailed-replay-chip {
    border-color: rgba(0, 240, 255, 0.35);
    color: var(--primary-cyan);
}

/* Micro-adjustment controls */
.micro-adjust-controls-row {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 6px 0;
}

.micro-nudge-btn {
    background: rgba(0, 240, 255, 0.1);
    border: 1px solid rgba(0, 240, 255, 0.3);
    color: #38bdf8;
    font-size: 11px;
    font-weight: 700;
    padding: 4px 8px;
    border-radius: 6px;
    cursor: pointer;
    touch-action: manipulation;
    white-space: nowrap;
    transition: background 0.15s ease, color 0.15s ease;
}

.micro-nudge-btn:hover {
    background: rgba(0, 240, 255, 0.22);
    color: #ffffff;
}

/* Multi-Tone Discovery Card */
.wizard-multi-tone-panel {
    background: rgba(0, 0, 0, 0.35);
    border: 1px solid rgba(0, 240, 255, 0.2);
    border-radius: 10px;
    padding: 10px 12px;
    margin: 12px 0;
}

.multi-tone-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
}

.multi-tone-badge {
    font-size: 10px;
    font-weight: 800;
    color: #f59e0b;
    letter-spacing: 0.6px;
}

.multi-tone-subtitle {
    font-size: 10.5px;
    color: var(--text-muted);
}

.multi-tone-slots-row {
    display: flex;
    gap: 8px;
    margin-bottom: 8px;
}

.multi-tone-slot {
    flex: 1;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 6px;
    padding: 6px 8px;
    font-size: 11px;
    display: flex;
    flex-direction: column;
    gap: 2px;
}

.multi-tone-slot.active {
    border-color: rgba(0, 240, 255, 0.4);
    background: rgba(0, 240, 255, 0.08);
}

.multi-tone-slot .slot-idx {
    font-size: 9px;
    color: var(--text-muted);
    font-weight: 700;
}

.multi-tone-slot .slot-freq {
    font-size: 12px;
    color: #ffffff;
}

.btn-add-secondary-tone {
    width: 100%;
    padding: 7px 10px;
    background: rgba(245, 158, 11, 0.12);
    border: 1px dashed rgba(245, 158, 11, 0.4);
    color: #f59e0b;
    font-size: 11px;
    font-weight: 700;
    border-radius: 6px;
    cursor: pointer;
    transition: background 0.15s ease, color 0.15s ease;
}

.btn-add-secondary-tone:hover {
    background: rgba(245, 158, 11, 0.22);
    color: #ffffff;
}
`;

styleCss += '\n' + prompt15Styles;
fs.writeFileSync('style.css', styleCss, 'utf8');
console.log('=== Saved style.css ===');

// =========================================================================
// 3. UPDATE js/app.js
// =========================================================================
let appJs = fs.readFileSync('js/app.js', 'utf8');

// 3A. Remove Gamma from Focus Flow atmosphere; use Alpha 10Hz Binaural Beats + Pink noise
const focusFlowTarget = `    } else if (atmosphere === 'focus') {
        // Focus flow: Gamma 40Hz + notched ambient
        if (window.gamma40 && typeof window.gamma40.start === 'function') {
            window.gamma40.start();
        }
        playConsumerNoiseWithNotch('pink', 0.35);
    }`;

const focusFlowReplacement = `    } else if (atmosphere === 'focus') {
        // Focus flow: Pink noise + 10 Hz Alpha Binaural Beats (Relaxed Focus & Flow, NOT Gamma)
        if (window.gamma40) {
            if (typeof window.gamma40.stopSession === 'function') window.gamma40.stopSession();
            if (typeof window.gamma40.stop === 'function') window.gamma40.stop();
        }
        playConsumerNoiseWithNotch('pink', 0.35);
        if (window.audio && typeof window.audio.startBinaural === 'function') {
            window.audio.startBinaural(432, 10, 0.28, 'sine', false);
        }
    }`;

appJs = appJs.replace(focusFlowTarget, focusFlowReplacement);
console.log('✓ Removed Gamma from Focus Flow atmosphere; layered 10 Hz Alpha Binaural Beats');

// Also update Focus tags in Now Playing
appJs = appJs.replace(
    `focus: ['Focus Flow', '⚡', ['⚡ 40 Hz Waves', '📻 Pink Clarity']]`,
    `focus: ['Focus Flow', '⚡', ['🎧 Alpha Binaural (10 Hz)', '📻 Pink Focus Noise']]`
);

// 3B. Fix Sanctuary return so CR Therapy NEVER automatically kicks in on return!
const atmoCRTarget = `        var atmoCRCheck = document.getElementById('toggleAtmoCRSetting');
        var crPref = (typeof localStorage !== 'undefined') ? localStorage.getItem('tinie_atmo_cr_enabled') : null;
        var crEnabled = (atmoCRCheck ? atmoCRCheck.checked : (crPref === null ? true : crPref === 'true'));
        if (crEnabled) {
            window.audio.startCRTherapy(targets, 0.1667, 0.35, { mode: 'fixed', fixed: 2 }, { voiceCount: 1, sweepDirection: 'straight', tonePans: [0], notchOctaves: 0.1667 });
        }`;

const atmoCRReplacement = `        var atmoCRCheck = document.getElementById('toggleAtmoCRSetting');
        var crPref = (typeof localStorage !== 'undefined') ? localStorage.getItem('tinie_atmo_cr_enabled') : null;
        var crEnabled = (atmoCRCheck ? atmoCRCheck.checked : (crPref === 'true')); // Default FALSE: never auto-start CR in nature atmospheres!
        if (crEnabled) {
            window.audio.startCRTherapy(targets, 0.1667, 0.35, { mode: 'fixed', fixed: 2 }, { voiceCount: 1, sweepDirection: 'straight', tonePans: [0], notchOctaves: 0.1667 });
        } else if (window.audio && typeof window.audio.stopCRTherapy === 'function') {
            window.audio.stopCRTherapy();
        }`;

appJs = appJs.replace(atmoCRTarget, atmoCRReplacement);
console.log('✓ Fixed atmosphere CR logic: CR Therapy never automatically kicks in when returning to Sanctuary');

// 3C. Update Detailed Wizard: Multi-tone tracking & True micro-adjustment handling
const detailed2AFCObjTarget = `var detailed2AFC = {
    step: 1,
    maxSteps: 14,
    lowBound: 250,
    highBound: 16000,
    freqA: 3500,
    freqB: 8500,
    candidateFreq: 8000,
    octaveTested: false,
    octaveConfusionDetected: false,
    harmonicTested: false,
    harmonicProfile: 'fundamental_only',
    secondaryDetected: false,
    secondaryFreq: null,
    confidencePrimary: 85,
    responseHistory: [],
    isPlayingSeq: false,
    playSeqTimer: null
};`;

const detailed2AFCObjReplacement = `var detailed2AFC = {
    step: 1,
    maxSteps: 14,
    currentToneIndex: 0, // 0 = Tone 1 (Primary), 1 = Tone 2 (Secondary), 2 = Tone 3 (Tertiary)
    matchedTones: [],
    lowBound: 250,
    highBound: 16000,
    freqA: 3500,
    freqB: 8500,
    candidateFreq: 8000,
    octaveTested: false,
    octaveConfusionDetected: false,
    harmonicTested: false,
    harmonicProfile: 'fundamental_only',
    secondaryDetected: false,
    secondaryFreq: null,
    confidencePrimary: 85,
    responseHistory: [],
    isPlayingSeq: false,
    playSeqTimer: null
};`;

appJs = appJs.replace(detailed2AFCObjTarget, detailed2AFCObjReplacement);

// 3D. Update showDetailed2AFCResults to configure true micro-slider (±300 Hz range with 1 Hz step)
const showResultsTarget = `    var primary = Math.round(detailed2AFC.candidateFreq);
    var lowRange = Math.round(primary * 0.94);
    var highRange = Math.round(primary * 1.06);

    var primaryDisplay = document.getElementById('resultsPrimaryFreqDisplay');
    var rangeDisplay = document.getElementById('resultsRangeDisplay');
    var confValEl = document.getElementById('resultsConfidenceVal');
    var octaveValEl = document.getElementById('resultsOctaveVal');
    var harmonicValEl = document.getElementById('resultsHarmonicVal');
    var fineSlider = document.getElementById('resultsFineSlider');
    var fineDisplay = document.getElementById('resultsFineDisplay');

    if (primaryDisplay) primaryDisplay.textContent = primary.toLocaleString() + ' Hz';
    if (rangeDisplay) rangeDisplay.textContent = 'Target Comfort Zone: ' + lowRange.toLocaleString() + ' – ' + highRange.toLocaleString() + ' Hz';
    if (confValEl) confValEl.textContent = detailed2AFC.confidencePrimary + '% (Very High)';
    if (octaveValEl) octaveValEl.textContent = detailed2AFC.octaveConfusionDetected ? 'Corrected Octave' : 'Clean / Verified';
    if (harmonicValEl) harmonicValEl.textContent = detailed2AFC.octaveConfusionDetected ? 'Harmonic Layer' : 'Pure Fundamental';

    if (fineSlider) {
        fineSlider.value = primary;
        if (fineDisplay) fineDisplay.textContent = primary.toLocaleString() + ' Hz';
    }`;

const showResultsReplacement = `    var primary = Math.round(detailed2AFC.candidateFreq);
    var lowRange = Math.round(primary * 0.94);
    var highRange = Math.round(primary * 1.06);

    // Save matched tone to current slot
    if (!detailed2AFC.matchedTones) detailed2AFC.matchedTones = [];
    detailed2AFC.matchedTones[detailed2AFC.currentToneIndex] = primary;

    var primaryDisplay = document.getElementById('resultsPrimaryFreqDisplay');
    var rangeDisplay = document.getElementById('resultsRangeDisplay');
    var confValEl = document.getElementById('resultsConfidenceVal');
    var octaveValEl = document.getElementById('resultsOctaveVal');
    var harmonicValEl = document.getElementById('resultsHarmonicVal');
    var fineSlider = document.getElementById('resultsFineSlider');
    var fineDisplay = document.getElementById('resultsFineDisplay');
    var microMinDisplay = document.getElementById('microMinDisplay');
    var microMaxDisplay = document.getElementById('microMaxDisplay');

    if (primaryDisplay) primaryDisplay.textContent = primary.toLocaleString() + ' Hz';
    if (rangeDisplay) rangeDisplay.textContent = 'Target Comfort Zone: ' + lowRange.toLocaleString() + ' – ' + highRange.toLocaleString() + ' Hz';
    if (confValEl) confValEl.textContent = detailed2AFC.confidencePrimary + '% (Very High)';
    if (octaveValEl) octaveValEl.textContent = detailed2AFC.octaveConfusionDetected ? 'Corrected Octave' : 'Clean / Verified';
    if (harmonicValEl) harmonicValEl.textContent = detailed2AFC.octaveConfusionDetected ? 'Harmonic Layer' : 'Pure Fundamental';

    // Configure TRUE Micro-Adjustment bounds (±300 Hz range with 1 Hz step size)
    var microMin = Math.max(20, primary - 300);
    var microMax = Math.min(20000, primary + 300);
    if (fineSlider) {
        fineSlider.min = microMin;
        fineSlider.max = microMax;
        fineSlider.step = 1;
        fineSlider.value = primary;
        if (fineDisplay) fineDisplay.textContent = primary.toLocaleString() + ' Hz';
    }
    if (microMinDisplay) microMinDisplay.textContent = microMin.toLocaleString() + ' Hz';
    if (microMaxDisplay) microMaxDisplay.textContent = microMax.toLocaleString() + ' Hz';

    // Update Multi-Tone badges in Results UI
    updateWizardMultiToneUI();`;

appJs = appJs.replace(showResultsTarget, showResultsReplacement);

// 3E. Wire Multi-Tone Discovery and 1 Hz / 5 Hz Nudge Buttons in initDetailedPsychoacousticWizard
const initDetailedWizardTarget = `    // Results Fine Slider
    var fineSlider = document.getElementById('resultsFineSlider');
    var fineDisplay = document.getElementById('resultsFineDisplay');
    var primaryDisplay = document.getElementById('resultsPrimaryFreqDisplay');
    if (fineSlider) {
        fineSlider.addEventListener('input', function() {
            var val = parseInt(fineSlider.value, 10);
            detailed2AFC.candidateFreq = val;
            if (fineDisplay) fineDisplay.textContent = val.toLocaleString() + ' Hz';
            if (primaryDisplay) primaryDisplay.textContent = val.toLocaleString() + ' Hz';
            if (window.audio && typeof window.audio.startPitchTone === 'function') {
                window.audio.startPitchTone(val, 0.45);
            }
        });
    }`;

const initDetailedWizardReplacement = `    // Results Fine Slider (1 Hz Micro-Adjustment)
    var fineSlider = document.getElementById('resultsFineSlider');
    var fineDisplay = document.getElementById('resultsFineDisplay');
    var primaryDisplay = document.getElementById('resultsPrimaryFreqDisplay');

    function applyMicroAdjustValue(val) {
        val = Math.max(20, Math.min(20000, Math.round(val)));
        detailed2AFC.candidateFreq = val;
        if (detailed2AFC.matchedTones) detailed2AFC.matchedTones[detailed2AFC.currentToneIndex] = val;
        if (fineSlider) fineSlider.value = val;
        if (fineDisplay) fineDisplay.textContent = val.toLocaleString() + ' Hz';
        if (primaryDisplay) primaryDisplay.textContent = val.toLocaleString() + ' Hz';
        if (window.audio && typeof window.audio.startPitchTone === 'function') {
            window.audio.startPitchTone(val, 0.45);
        }
    }

    if (fineSlider) {
        fineSlider.addEventListener('input', function() {
            applyMicroAdjustValue(parseInt(fineSlider.value, 10));
        });
    }

    // Micro Nudge Buttons (-5 Hz, -1 Hz, +1 Hz, +5 Hz)
    var nudgeM5 = document.getElementById('btnNudgeMinus5');
    var nudgeM1 = document.getElementById('btnNudgeMinus1');
    var nudgeP1 = document.getElementById('btnNudgePlus1');
    var nudgeP5 = document.getElementById('btnNudgePlus5');

    if (nudgeM5) nudgeM5.addEventListener('click', function() { applyMicroAdjustValue(detailed2AFC.candidateFreq - 5); });
    if (nudgeM1) nudgeM1.addEventListener('click', function() { applyMicroAdjustValue(detailed2AFC.candidateFreq - 1); });
    if (nudgeP1) nudgeP1.addEventListener('click', function() { applyMicroAdjustValue(detailed2AFC.candidateFreq + 1); });
    if (nudgeP5) nudgeP5.addEventListener('click', function() { applyMicroAdjustValue(detailed2AFC.candidateFreq + 5); });

    // Multi-Tone Matching: + Match Secondary Tinnitus Tone
    var btnAddSecondary = document.getElementById('btnAddSecondaryTone');
    if (btnAddSecondary) {
        btnAddSecondary.addEventListener('click', function() {
            if (detailed2AFC.currentToneIndex < 2) {
                detailed2AFC.currentToneIndex++;
                // Reset search bounds for next tone
                detailed2AFC.step = 1;
                detailed2AFC.lowBound = 250;
                detailed2AFC.highBound = 16000;
                detailed2AFC.octaveTested = false;
                detailed2AFC.harmonicTested = false;
                detailed2AFC.freqA = (detailed2AFC.currentToneIndex === 1) ? 9500 : 4000;
                detailed2AFC.freqB = (detailed2AFC.currentToneIndex === 1) ? 12500 : 6000;

                var testSec = document.getElementById('detailedTestSection');
                var resSec = document.getElementById('detailedResultsSection');
                if (testSec) testSec.removeAttribute('hidden');
                if (resSec) resSec.setAttribute('hidden', '');

                var subtitle = document.getElementById('detailedWizardSubtitle');
                if (subtitle) subtitle.textContent = 'Matching Tone ' + (detailed2AFC.currentToneIndex + 1) + ' of 3 &bull; Adaptive 2AFC comparison.';

                updateDetailed2AFCUI();
                playDetailed2AFCSequence();
            }
        });
    }`;

appJs = appJs.replace(initDetailedWizardTarget, initDetailedWizardReplacement);

// 3F. Add helper function updateWizardMultiToneUI
const multiToneUIHelper = `
function updateWizardMultiToneUI() {
    var tones = (detailed2AFC && detailed2AFC.matchedTones) ? detailed2AFC.matchedTones : [];
    var btnAdd = document.getElementById('btnAddSecondaryTone');
    var statusLabel = document.getElementById('multiToneStatusLabel');

    tones.forEach(function(f, idx) {
        var badge = document.getElementById('slotBadgeTone' + (idx + 1));
        var valEl = document.getElementById('slotFreqVal' + (idx + 1));
        if (badge) {
            badge.classList.remove('empty');
            badge.classList.add('active');
        }
        if (valEl) valEl.textContent = f.toLocaleString() + ' Hz';
    });

    if (statusLabel) {
        statusLabel.textContent = tones.length + ' of 3 Tones Matched';
    }

    if (btnAdd) {
        if (tones.length >= 3) {
            btnAdd.style.display = 'none';
        } else {
            btnAdd.style.display = 'block';
            btnAdd.querySelector('span').textContent = '+ Match ' + (tones.length === 1 ? 'Secondary Tone (Tone 2)' : 'Tertiary Tone (Tone 3)');
        }
    }
}
`;

if (!appJs.includes('function updateWizardMultiToneUI()')) {
    appJs = appJs.replace('function showDetailed2AFCResults(', multiToneUIHelper + '\nfunction showDetailed2AFCResults(');
}

// 3G. When committing profile in btnDetailedApplyRelief: save ALL matched tones to toneSlots[0], [1], [2]
const applyProfileTarget = `            if (typeof setTinnitusNotchFrequencies === 'function') {
                setTinnitusNotchFrequencies([freq]);
            }`;

const applyProfileReplacement = `            var allMatched = (detailed2AFC.matchedTones && detailed2AFC.matchedTones.length > 0) ? detailed2AFC.matchedTones : [freq];
            allMatched.forEach(function(f, idx) {
                if (typeof toneSlots !== 'undefined' && toneSlots[idx]) {
                    toneSlots[idx].frequency = f;
                    toneSlots[idx].waveform = 'sine';
                    toneSlots[idx].matched = true;
                    toneSlots[idx].active = true;
                }
            });

            if (typeof setTinnitusNotchFrequencies === 'function') {
                setTinnitusNotchFrequencies(allMatched);
            }`;

appJs = appJs.replace(applyProfileTarget, applyProfileReplacement);

// 3H. When returning to Sanctuary, ensure CR Therapy is stopped and only quiet comfort atmosphere is ready
const sanctuaryReturnTarget = `            if (typeof switchAppView === 'function') {
                switchAppView('viewReliefNow');
            }

            if (typeof playConsumerAtmosphere === 'function') {
                var activeAtmo = (consumerState && consumerState.activeAtmosphere) ? consumerState.activeAtmosphere : 'forest';
                playConsumerAtmosphere(activeAtmo);
            }`;

const sanctuaryReturnReplacement = `            if (window.audio && typeof window.audio.stopCRTherapy === 'function') {
                window.audio.stopCRTherapy();
            }

            if (typeof switchAppView === 'function') {
                switchAppView('viewReliefNow');
            }

            // Start pure notched nature comfort (never auto-play CR Therapy)
            if (typeof playConsumerAtmosphere === 'function') {
                var activeAtmo = (consumerState && consumerState.activeAtmosphere) ? consumerState.activeAtmosphere : 'forest';
                playConsumerAtmosphere(activeAtmo);
            }`;

appJs = appJs.replace(sanctuaryReturnTarget, sanctuaryReturnReplacement);

fs.writeFileSync('js/app.js', appJs, 'utf8');
console.log('=== Saved js/app.js ===');
