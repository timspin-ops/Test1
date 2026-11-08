const fs = require('fs');

console.log('=== Applying Prompt 16 Fixes ===');

// =========================================================================
// 1. UPDATE index.html
// =========================================================================
let indexHtml = fs.readFileSync('index.html', 'utf8');

// 1A. Add Stage Explainer & "That's It! That's My Match" CTA in detailedMatchWizardModal
const oldPromptTarget = `<div class="detailed-decision-prompt">Tap the tone box that feels closer to your tinnitus:</div>`;

const newPromptReplacement = `<!-- Dynamic Stage Explainer Banner (Octave, Overtones & Multi-Tone Exploration) -->
                <div class="detailed-stage-explainer-card" id="detailedStageExplainerCard">
                    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px;">
                        <span class="stage-explainer-badge" id="detailedStageExplainerBadge">&#128300; STAGE 1: PITCH ZONE NARROWING</span>
                        <span style="font-size: 10px; color: var(--text-muted);" id="detailedStageStepIndicator">Step 1</span>
                    </div>
                    <div class="stage-explainer-title" id="detailedStageExplainerTitle">Which tone is closer in pitch to your tinnitus?</div>
                    <p class="stage-explainer-desc" id="detailedStageExplainerDesc">We test binary frequency intervals across the audible spectrum (250 Hz – 16 kHz) to narrow in on your core ringing frequency.</p>
                </div>

                <!-- 1-Tap Direct Match CTA ("That's It! That's My Match") -->
                <div class="direct-match-cta-wrap">
                    <button type="button" id="btnMatchFoundNow" class="btn-direct-match-found" title="I hear my tinnitus pitch right now! Lock in this frequency as my match">
                        <span>&#127919; That's It! That's My Match (Lock In Now) &rarr;</span>
                    </button>
                </div>`;

if (indexHtml.includes(oldPromptTarget)) {
    indexHtml = indexHtml.replace(oldPromptTarget, newPromptReplacement);
    console.log('✓ Added Stage Explainer & "That\'s It! That\'s My Match" CTA in detailedMatchWizardModal');
}

// 1B. Add "🎯 Exact Match" shortcuts inside Tone A and Tone B boxes
const cardToneAReplaceTarget = `<strong class="ab-tone-title">Tone A is Closer</strong>
                        <span class="ab-seq-status" id="statusToneA">Playing 1st...</span>`;
const cardToneAReplaceNew = `<strong class="ab-tone-title">Tone A is Closer</strong>
                        <span class="ab-seq-status" id="statusToneA">Playing 1st...</span>
                        <button type="button" class="btn-card-exact-shortcut" id="btnExactToneA" title="Tone A matches my sound exactly">&#127919; Tone A is Exact Match</button>`;

const cardToneBReplaceTarget = `<strong class="ab-tone-title">Tone B is Closer</strong>
                        <span class="ab-seq-status" id="statusToneB">Playing 2nd...</span>`;
const cardToneBReplaceNew = `<strong class="ab-tone-title">Tone B is Closer</strong>
                        <span class="ab-seq-status" id="statusToneB">Playing 2nd...</span>
                        <button type="button" class="btn-card-exact-shortcut" id="btnExactToneB" title="Tone B matches my sound exactly">&#127919; Tone B is Exact Match</button>`;

if (indexHtml.includes(cardToneAReplaceTarget)) {
    indexHtml = indexHtml.replace(cardToneAReplaceTarget, cardToneAReplaceNew);
}
if (indexHtml.includes(cardToneBReplaceTarget)) {
    indexHtml = indexHtml.replace(cardToneBReplaceTarget, cardToneBReplaceNew);
}

// 1C. In Results Section: Add clear explanation about Multiple Tones and Overtones
const multiTonePanelTarget = `<div class="wizard-multi-tone-panel">
                        <div class="multi-tone-header">
                            <span class="multi-tone-badge">MULTI-TONE MATCHING</span>
                            <span class="multi-tone-subtitle" id="multiToneStatusLabel">Primary Tone Matched (1 of 3)</span>
                        </div>`;

const multiTonePanelReplacement = `<div class="wizard-multi-tone-panel">
                        <div class="multi-tone-header">
                            <span class="multi-tone-badge">MULTI-TONE MATCHING (UP TO 3 PITCHES)</span>
                            <span class="multi-tone-subtitle" id="multiToneStatusLabel">Primary Tone Matched (1 of 3)</span>
                        </div>
                        <p style="font-size: 11px; line-height: 1.45; color: var(--text-secondary); margin: 0 0 8px 0;">
                            Over 40% of people with tinnitus experience multiple tones simultaneously (e.g., a high piercing ring plus a secondary hiss or lower hum). You can identify and notch up to 3 separate tinnitus frequencies.
                        </p>`;

if (indexHtml.includes(multiTonePanelTarget)) {
    indexHtml = indexHtml.replace(multiTonePanelTarget, multiTonePanelReplacement);
    console.log('✓ Added Multi-Tone educational explainer to results screen in index.html');
}

fs.writeFileSync('index.html', indexHtml, 'utf8');
console.log('=== Saved index.html ===');

// =========================================================================
// 2. UPDATE style.css
// =========================================================================
let styleCss = fs.readFileSync('style.css', 'utf8');

const prompt16Styles = `
/* ==========================================================================
   Prompt 16: That's It! That's My Match & Stage Explainer Styling
   ========================================================================== */
.detailed-stage-explainer-card {
    background: rgba(0, 240, 255, 0.06);
    border: 1px solid rgba(0, 240, 255, 0.25);
    border-radius: 10px;
    padding: 10px 14px;
    margin-bottom: 12px;
}

.stage-explainer-badge {
    font-size: 10px;
    font-weight: 800;
    color: var(--primary-cyan);
    letter-spacing: 0.6px;
    text-transform: uppercase;
}

.stage-explainer-title {
    font-size: 14px;
    font-weight: 800;
    color: #ffffff;
    margin-bottom: 4px;
}

.stage-explainer-desc {
    font-size: 11.5px;
    line-height: 1.45;
    color: var(--text-secondary);
    margin: 0;
}

.direct-match-cta-wrap {
    text-align: center;
    margin: 4px 0 14px 0;
}

.btn-direct-match-found {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    width: 100%;
    padding: 10px 16px;
    background: linear-gradient(135deg, rgba(16, 185, 129, 0.25) 0%, rgba(6, 182, 212, 0.25) 100%);
    border: 1.5px solid #10b981;
    color: #ffffff;
    font-size: 13px;
    font-weight: 800;
    border-radius: 10px;
    cursor: pointer;
    box-shadow: 0 4px 15px rgba(16, 185, 129, 0.25);
    transition: all 0.2s ease;
    touch-action: manipulation;
}

.btn-direct-match-found:hover {
    background: linear-gradient(135deg, rgba(16, 185, 129, 0.4) 0%, rgba(6, 182, 212, 0.4) 100%);
    border-color: #34d399;
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(16, 185, 129, 0.35);
}

.btn-card-exact-shortcut {
    margin-top: 8px;
    padding: 4px 8px;
    background: rgba(16, 185, 129, 0.15);
    border: 1px solid rgba(16, 185, 129, 0.4);
    color: #34d399;
    font-size: 10px;
    font-weight: 700;
    border-radius: 6px;
    cursor: pointer;
    transition: background 0.15s ease, color 0.15s ease;
}

.btn-card-exact-shortcut:hover {
    background: rgba(16, 185, 129, 0.3);
    color: #ffffff;
}
`;

styleCss += '\n' + prompt16Styles;
fs.writeFileSync('style.css', styleCss, 'utf8');
console.log('=== Saved style.css ===');

// =========================================================================
// 3. UPDATE js/app.js
// =========================================================================
let appJs = fs.readFileSync('js/app.js', 'utf8');

// 3A. Bullet-proof toggleHearthPlayback: Guaranteed pause when playing, guaranteed play when paused
const toggleHearthOldTarget = `function toggleHearthPlayback() {
    var state = (typeof consumerState !== 'undefined' && consumerState) ? consumerState : (typeof window !== 'undefined' ? window.consumerState : null);
    if (state && state.isPlayingHearth) {
        // PAUSE
        state.isPlayingHearth = false;
        if (typeof window !== 'undefined' && window.consumerState) {
            window.consumerState.isPlayingHearth = false;
        }
        stopAllComfortAudio();
        updateHearthButtonUI(false);
        updateConsumerNowPlaying('', '', [], false);
    } else {
        // RESUME / PLAY
        if (window.audio && typeof window.audio.init === 'function') {
            window.audio.init();
        }
        if (window.audio && typeof window.audio.ensureRunning === 'function') {
            window.audio.ensureRunning();
        }
        startActiveHearthTrack();
    }
}`;

const toggleHearthBulletproofReplacement = `function toggleHearthPlayback() {
    var state = (typeof window !== 'undefined' && window.consumerState) ? window.consumerState : (typeof consumerState !== 'undefined' ? consumerState : {});
    if (typeof consumerState !== 'undefined') consumerState = state;
    if (typeof window !== 'undefined') window.consumerState = state;

    var btn = document.getElementById('btnHearthRelief');
    var label = document.getElementById('hearthLabel');
    var isCurrentlyPlaying = Boolean(
        state.isPlayingHearth || 
        (btn && btn.classList.contains('playing')) || 
        (label && label.textContent.trim().toLowerCase() === 'pause')
    );

    if (isCurrentlyPlaying) {
        // 100% RELIABLE PAUSE
        state.isPlayingHearth = false;
        if (window.consumerState) window.consumerState.isPlayingHearth = false;
        if (typeof consumerState !== 'undefined') consumerState.isPlayingHearth = false;

        stopAllComfortAudio();
        if (window.audio) {
            if (typeof window.audio.stopAll === 'function') window.audio.stopAll();
            if (typeof window.audio.stopNoise === 'function') window.audio.stopNoise();
            if (typeof window.audio.stopBinaural === 'function') window.audio.stopBinaural();
            if (typeof window.audio.stopCRTherapy === 'function') window.audio.stopCRTherapy();
            if (typeof window.audio.stopPitchTone === 'function') window.audio.stopPitchTone();
        }
        if (window.gamma40 && typeof window.gamma40.stopSession === 'function') {
            window.gamma40.stopSession();
        }

        updateHearthButtonUI(false);
        updateConsumerNowPlaying('', '', [], false);
    } else {
        // RESUME / PLAY
        state.isPlayingHearth = true;
        if (window.consumerState) window.consumerState.isPlayingHearth = true;
        if (typeof consumerState !== 'undefined') consumerState.isPlayingHearth = true;

        if (window.audio && typeof window.audio.init === 'function') {
            window.audio.init();
        }
        if (window.audio && typeof window.audio.ensureRunning === 'function') {
            window.audio.ensureRunning();
        }
        startActiveHearthTrack();
    }
}`;

appJs = appJs.replace(toggleHearthOldTarget, toggleHearthBulletproofReplacement);
console.log('✓ Installed bullet-proof toggleHearthPlayback: Guaranteed pause and play synchronization');

// 3B. In playAtmosphereWithNotch: Remove CR Therapy injection completely! Sound atmospheres NEVER play CR therapy!
const atmoCRBlockTarget = `    // Acoustic CR Neuromodulation with Nature Soundscapes (Default: ON when pitch matched)
    var targets = (typeof getTinnitusNotchFrequencies === 'function') ? getTinnitusNotchFrequencies() : [];
    if (targets.length > 0 && window.audio && typeof window.audio.startCRTherapy === 'function') {
        var atmoCRCheck = document.getElementById('toggleAtmoCRSetting');
        var crPref = (typeof localStorage !== 'undefined') ? localStorage.getItem('tinie_atmo_cr_enabled') : null;
        var crEnabled = (crPref !== null) ? (crPref === 'true') : (atmoCRCheck ? atmoCRCheck.checked : false); // Default FALSE: never auto-start CR in nature atmospheres!
        if (crEnabled) {
            window.audio.startCRTherapy(targets, 0.1667, 0.35, { mode: 'fixed', fixed: 2 }, { voiceCount: 1, sweepDirection: 'straight', tonePans: [0], notchOctaves: 0.1667 });
        } else if (window.audio && typeof window.audio.stopCRTherapy === 'function') {
            window.audio.stopCRTherapy();
        }
    }`;

const atmoCRBlockReplacement = `    // Pure Sound Atmospheres NEVER auto-play CR therapy (CR belongs in Acoustic Studio & CR Presets)
    if (window.audio && typeof window.audio.stopCRTherapy === 'function') {
        window.audio.stopCRTherapy();
    }`;

if (appJs.includes(atmoCRBlockTarget)) {
    appJs = appJs.replace(atmoCRBlockTarget, atmoCRBlockReplacement);
    console.log('✓ Removed CR Therapy from Sound Atmospheres: nature sounds are pure comfort without CR reset tones');
}

// 3C. In openDetailedPsychoacousticWizard & openQuickMatchWizard: Turn EVERYTHING OFF on wizard start!
const openDetailedWizardTarget = `function openDetailedPsychoacousticWizard() {
    var modal = document.getElementById('detailedMatchWizardModal');
    if (!modal) return;`;

const openDetailedWizardReplacement = `function openDetailedPsychoacousticWizard() {
    // Stop all running audio completely when entering wizard
    stopAllComfortAudio();
    if (window.audio) {
        if (typeof window.audio.stopAll === 'function') window.audio.stopAll();
        if (typeof window.audio.stopNoise === 'function') window.audio.stopNoise();
        if (typeof window.audio.stopBinaural === 'function') window.audio.stopBinaural();
        if (typeof window.audio.stopCRTherapy === 'function') window.audio.stopCRTherapy();
        if (typeof window.audio.stopPitchTone === 'function') window.audio.stopPitchTone();
    }
    if (window.gamma40 && typeof window.gamma40.stopSession === 'function') {
        window.gamma40.stopSession();
    }
    updateHearthButtonUI(false);

    var modal = document.getElementById('detailedMatchWizardModal');
    if (!modal) return;`;

appJs = appJs.replace(openDetailedWizardTarget, openDetailedWizardReplacement);

const openQuickWizardTarget = `function openQuickMatchWizard() {
    var modal = document.getElementById('quickMatchWizardModal');
    if (!modal) return;`;

const openQuickWizardReplacement = `function openQuickMatchWizard() {
    // Stop all running audio completely when entering wizard
    stopAllComfortAudio();
    if (window.audio) {
        if (typeof window.audio.stopAll === 'function') window.audio.stopAll();
        if (typeof window.audio.stopNoise === 'function') window.audio.stopNoise();
        if (typeof window.audio.stopBinaural === 'function') window.audio.stopBinaural();
        if (typeof window.audio.stopCRTherapy === 'function') window.audio.stopCRTherapy();
        if (typeof window.audio.stopPitchTone === 'function') window.audio.stopPitchTone();
    }
    if (window.gamma40 && typeof window.gamma40.stopSession === 'function') {
        window.gamma40.stopSession();
    }
    updateHearthButtonUI(false);

    var modal = document.getElementById('quickMatchWizardModal');
    if (!modal) return;`;

appJs = appJs.replace(openQuickWizardTarget, openQuickWizardReplacement);
console.log('✓ Guaranteed all audio is stopped when entering any wizard');

// 3D. Update updateDetailed2AFCUI to dynamically update Stage Explainer for Pitch Search, Octave Exploration, and Overtones
const updateDetailedUITarget = `    var counterEl = document.getElementById('detailedStepCounterText');
    if (counterEl) {
        counterEl.textContent = 'Comparison ' + detailed2AFC.step + ' of ~' + detailed2AFC.maxSteps;
    }`;

const updateDetailedUIReplacement = `    var counterEl = document.getElementById('detailedStepCounterText');
    if (counterEl) {
        counterEl.textContent = 'Comparison ' + detailed2AFC.step + ' of ~' + detailed2AFC.maxSteps;
    }

    // Dynamic Stage Explainer Updates
    var stageBadge = document.getElementById('detailedStageExplainerBadge');
    var stageStep = document.getElementById('detailedStageStepIndicator');
    var stageTitle = document.getElementById('detailedStageExplainerTitle');
    var stageDesc = document.getElementById('detailedStageExplainerDesc');

    if (stageBadge && stageTitle && stageDesc) {
        if (detailed2AFC.octaveTested && !detailed2AFC.harmonicTested) {
            stageBadge.textContent = '🔬 STAGE 2: OCTAVE CONFUSION EXPLORATION';
            stageBadge.style.color = '#f59e0b';
            if (stageStep) stageStep.textContent = 'Octave Verification';
            stageTitle.textContent = 'Is your tinnitus pitch here, or an octave apart?';
            stageDesc.textContent = 'Tinnitus is frequently confused across octaves (' + detailed2AFC.freqA.toLocaleString() + ' Hz vs ' + detailed2AFC.freqB.toLocaleString() + ' Hz). Tap which box matches your true ringing pitch.';
        } else if (detailed2AFC.harmonicTested) {
            stageBadge.textContent = '🎻 STAGE 3: TIMBRE & OVERTONES EXPLORATION';
            stageBadge.style.color = '#a855f7';
            if (stageStep) stageStep.textContent = 'Overtones & Harmonics';
            stageTitle.textContent = 'Pure electronic tone vs rich overtone sound?';
            stageDesc.textContent = 'Does your tinnitus sound like a simple pure sine whistle (Tone A), or does it have complex harmonic overtones/buzzing (Tone B)?';
        } else {
            stageBadge.textContent = '🎯 STAGE 1: PITCH ZONE NARROWING';
            stageBadge.style.color = 'var(--primary-cyan)';
            if (stageStep) stageStep.textContent = 'Tone ' + (detailed2AFC.currentToneIndex + 1) + ' · Comparison ' + detailed2AFC.step;
            stageTitle.textContent = 'Which tone is closer in pitch to your tinnitus?';
            stageDesc.textContent = 'We test forced-choice frequency intervals (' + detailed2AFC.freqA.toLocaleString() + ' Hz vs ' + detailed2AFC.freqB.toLocaleString() + ' Hz) to narrow in on your core frequency.';
        }
    }`;

appJs = appJs.replace(updateDetailedUITarget, updateDetailedUIReplacement);

// 3E. Wire "That's It! That's My Match" CTA in initDetailedPsychoacousticWizard
const wireDirectMatchTarget = `    // Multi-Tone Matching: + Match Secondary / Tertiary Tinnitus Tone`;

const wireDirectMatchReplacement = `    // Direct "That's It! That's My Match" Button
    var btnMatchFound = document.getElementById('btnMatchFoundNow');
    if (btnMatchFound) {
        btnMatchFound.addEventListener('click', function() {
            stopDetailed2AFCTones();
            detailed2AFC.confidencePrimary = Math.max(88, detailed2AFC.confidencePrimary);
            showDetailed2AFCResults();
        });
    }

    // Direct Exact Match Shortcut on Tone A & Tone B
    var btnExactA = document.getElementById('btnExactToneA');
    if (btnExactA) {
        btnExactA.addEventListener('click', function(e) {
            e.stopPropagation();
            detailed2AFC.candidateFreq = detailed2AFC.freqA;
            detailed2AFC.confidencePrimary = 95;
            stopDetailed2AFCTones();
            showDetailed2AFCResults();
        });
    }

    var btnExactB = document.getElementById('btnExactToneB');
    if (btnExactB) {
        btnExactB.addEventListener('click', function(e) {
            e.stopPropagation();
            detailed2AFC.candidateFreq = detailed2AFC.freqB;
            detailed2AFC.confidencePrimary = 95;
            stopDetailed2AFCTones();
            showDetailed2AFCResults();
        });
    }

    // Multi-Tone Matching: + Match Secondary / Tertiary Tinnitus Tone`;

appJs = appJs.replace(wireDirectMatchTarget, wireDirectMatchReplacement);
console.log('✓ Wired "That\'s It! That\'s My Match" direct match button and A/B exact match shortcuts');

fs.writeFileSync('js/app.js', appJs, 'utf8');
console.log('=== Saved js/app.js ===');
