const fs = require('fs');
const path = require('path');

console.log('=== Applying All User Requested Updates ===');

// 1. UPDATE index.html
let html = fs.readFileSync('index.html', 'utf8');

// A. Remove hearth icon wrap inside btnHearthRelief
const hearthIconWrapRegex = /<button type="button" class="hearth-circle-btn" id="btnHearthRelief" aria-label="Tap for Relief">\s*<div class="hearth-ring-pulse"><\/div>\s*<div class="hearth-icon-wrap">\s*<span class="hearth-emoji" id="hearthEmoji">.*?<\/span>\s*<\/div>/s;
if (hearthIconWrapRegex.test(html)) {
    html = html.replace(hearthIconWrapRegex, `<button type="button" class="hearth-circle-btn" id="btnHearthRelief" aria-label="Tap for Relief">
            <div class="hearth-ring-pulse"></div>`);
    console.log('✓ Removed hearth-icon-wrap from btnHearthRelief');
} else {
    console.log('! hearth-icon-wrap in btnHearthRelief already removed or modified');
}

// B. Remove hearth icon wrap inside btnStartSleepBetter
const sleepHearthIconRegex = /<button type="button" class="hearth-circle-btn sleep-circle-btn" id="btnStartSleepBetter" aria-label="Start Bedtime">\s*<div class="hearth-ring-pulse sleep-ring-pulse"><\/div>\s*<div class="hearth-icon-wrap">\s*<span class="hearth-emoji">.*?<\/span>\s*<\/div>/s;
if (sleepHearthIconRegex.test(html)) {
    html = html.replace(sleepHearthIconRegex, `<button type="button" class="hearth-circle-btn sleep-circle-btn" id="btnStartSleepBetter" aria-label="Start Bedtime">
            <div class="hearth-ring-pulse sleep-ring-pulse"></div>`);
    console.log('✓ Removed hearth-icon-wrap from btnStartSleepBetter');
} else {
    console.log('! hearth-icon-wrap in btnStartSleepBetter already removed or modified');
}

// C. Remove analyzerResizeGrip from stickyAnalyzer
const resizeGripRegex = /\s*<!-- Overall Sticky Panel Resize Grip -->\s*<div id="analyzerResizeGrip".*?<\/div>\s*<\/div>/s;
if (resizeGripRegex.test(html)) {
    html = html.replace(resizeGripRegex, `\n</div>`);
    console.log('✓ Removed analyzerResizeGrip from stickyAnalyzer');
} else {
    console.log('! analyzerResizeGrip already removed');
}

// D. Add navigation to Audio Lab and Create Mix in consumerSettingsModal
// Look for Advanced Acoustic Studio Gateway or Sound Profile Status to place direct destinations
const settingsNavSection = `            <!-- Direct Navigation: Sound Therapy Suite (Create Mix) & Audio Lab -->
            <div class="settings-group-card settings-nav-card">
                <span class="settings-group-badge">DIRECT DESTINATIONS</span>
                <strong class="settings-item-title" style="display: block; margin-top: 4px;">Therapy Suites &amp; Advanced Lab</strong>
                <p class="settings-item-sub">Access full multi-module layering or clinical frequency matching tools.</p>
                <div class="settings-nav-btn-stack">
                    <button type="button" id="btnSettingsOpenCreateMix" class="settings-nav-tile">
                        <div class="nav-tile-icon">&#127929;</div>
                        <div class="nav-tile-text">
                            <strong>Sound Therapy Suite (Create Mix)</strong>
                            <span>Layer noise textures, acoustic CR reset, and binaural beats</span>
                        </div>
                        <span class="nav-tile-arrow">&rarr;</span>
                    </button>
                    <button type="button" id="btnSettingsOpenAudioLab" class="settings-nav-tile">
                        <div class="nav-tile-icon">&#128300;</div>
                        <div class="nav-tile-text">
                            <strong>Audio Lab (Advanced Pitch Matching)</strong>
                            <span>Multi-tone decks, precise frequency sliders, and audiometry tools</span>
                        </div>
                        <span class="nav-tile-arrow">&rarr;</span>
                    </button>
                </div>
            </div>`;

if (!html.includes('id="btnSettingsOpenCreateMix"')) {
    const profileCardAnchor = '<!-- 3. Sound Profile Status -->';
    if (html.includes(profileCardAnchor)) {
        html = html.replace(profileCardAnchor, `${settingsNavSection}\n\n            ${profileCardAnchor}`);
        console.log('✓ Added Create Mix and Audio Lab navigation to consumerSettingsModal');
    }
}

// E. Add Wizard triggers in Settings Profile card
const settingsProfileActionsRegex = /<button type="button" id="btnSettingsRetune" class="settings-secondary-btn">.*?<\/button>\s*<button type="button" id="btnSettingsReset"/;
if (settingsProfileActionsRegex.test(html) && !html.includes('id="btnSettingsQuickWizard"')) {
    html = html.replace(settingsProfileActionsRegex, `<button type="button" id="btnSettingsQuickWizard" class="settings-secondary-btn">&#9889; 30s Quick Match</button>
                    <button type="button" id="btnSettingsDetailedWizard" class="settings-secondary-btn">&#128300; Detailed A/B Wizard</button>
                    <button type="button" id="btnSettingsReset"`);
    console.log('✓ Added Quick & Detailed Wizard triggers to Settings Profile card');
}

// F. In Destination 3 (viewFindMySound), add dual wizard launcher cards
const viewFindMySoundAnchor = '<div class="app-view" id="viewFindMySound">';
if (html.includes(viewFindMySoundAnchor) && !html.includes('id="btnLaunchQuickWizard"')) {
    const dualWizardLaunchers = `
    <!-- Dual Wizard Selector (30-Second Quick Match vs Detailed 60s Psychoacoustic A/B) -->
    <div class="wizard-selector-grid">
        <div class="wizard-selector-card wizard-quick-card" id="cardLaunchQuickWizard">
            <div class="wizard-card-header">
                <span class="wizard-mode-badge badge-quick">&#9889; 30-SECOND MATCH</span>
                <span class="wizard-est-time">~30 sec</span>
            </div>
            <strong class="wizard-card-title">Instant Relief Wizard</strong>
            <p class="wizard-card-desc">Rapid 3-bracket sound selection with a smooth blending dial. Ideal for quick, effortless relief.</p>
            <button type="button" id="btnLaunchQuickWizard" class="wizard-launch-btn btn-quick-launch">
                <span>Start 30s Quick Match &rarr;</span>
            </button>
        </div>

        <div class="wizard-selector-card wizard-detailed-card" id="cardLaunchDetailedWizard">
            <div class="wizard-card-header">
                <span class="wizard-mode-badge badge-detailed">&#128300; CLINICAL 2AFC</span>
                <span class="wizard-est-time">~60 sec</span>
            </div>
            <strong class="wizard-card-title">Detailed Psychoacoustic Wizard</strong>
            <p class="wizard-card-desc">Forced-choice Tone A vs Tone B comparisons. Detects octave confusion, harmonic overtones &amp; multiple tones.</p>
            <button type="button" id="btnLaunchDetailedWizard" class="wizard-launch-btn btn-detailed-launch">
                <span>Start Detailed Wizard &rarr;</span>
            </button>
        </div>
    </div>
`;
    html = html.replace(
        '<p class="tuning-intro-text">Select the sound that feels closest to your ears, then turn the dial until it blends.</p>',
        `${dualWizardLaunchers}\n    <p class="tuning-intro-text" style="margin-top: 18px;"><b>Or use manual tuning below:</b> Select the closest texture and adjust the slider.</p>`
    );
    console.log('✓ Added Dual Wizard Selector cards to viewFindMySound');
}

// G. Add Modal Markup for 30-Second Quick Match Wizard (#quickMatchWizardModal)
const quickWizardModalHtml = `
<!-- 30-Second Quick Match Wizard Modal -->
<div id="quickMatchWizardModal" class="wizard-modal-overlay" hidden>
    <div class="wizard-modal-card quick-wizard-card" role="dialog" aria-modal="true" aria-labelledby="quickWizardTitle">
        <div class="wizard-header">
            <div class="wizard-title-group">
                <span class="wizard-badge">&#9889; 30-Second Fast Match</span>
                <h2 id="quickWizardTitle" class="wizard-title">Quick Relief Match</h2>
                <p class="wizard-subtitle">Find your comfort frequency in under 30 seconds for immediate relief.</p>
            </div>
            <button type="button" class="wizard-close-btn" id="btnCloseQuickWizard" aria-label="Close Quick Wizard">&times;</button>
        </div>

        <div class="quick-wizard-body">
            <!-- Step 1: 3 Broad Frequency Brackets -->
            <div class="quick-step-section">
                <span class="quick-step-label">STEP 1: CHOOSE GENERAL SOUND RANGE</span>
                <div class="quick-range-grid">
                    <button type="button" class="quick-range-card" data-quick-range="low" data-center-freq="450">
                        <span class="quick-range-icon">&#128373;</span>
                        <div class="quick-range-text">
                            <strong>Low Range</strong>
                            <span>Deep hum, rumble, motor (250 &ndash; 1,200 Hz)</span>
                        </div>
                    </button>
                    <button type="button" class="quick-range-card" data-quick-range="mid" data-center-freq="3500">
                        <span class="quick-range-icon">&#9874;</span>
                        <div class="quick-range-text">
                            <strong>Mid Range</strong>
                            <span>Whistle, tea kettle, buzzing (1,200 &ndash; 5,500 Hz)</span>
                        </div>
                    </button>
                    <button type="button" class="quick-range-card active" data-quick-range="high" data-center-freq="7500">
                        <span class="quick-range-icon">&#9889;</span>
                        <div class="quick-range-text">
                            <strong>High Range</strong>
                            <span>Hiss, static, electrical squeal (5,500 &ndash; 14,000 Hz)</span>
                        </div>
                    </button>
                </div>
            </div>

            <!-- Step 2: Continuous Interactive Blend Dial -->
            <div class="quick-step-section" style="margin-top: 18px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                    <span class="quick-step-label">STEP 2: SLIDE UNTIL IT BLENDS</span>
                    <button type="button" id="btnQuickAuditionTone" class="quick-audition-btn">&#9654; Listen Tone</button>
                </div>

                <div class="quick-dial-box">
                    <div class="quick-freq-indicator">
                        <span id="quickFreqNumber">7,500</span>
                        <span class="quick-freq-unit">Hz</span>
                    </div>
                    <input type="range" id="quickFreqSlider" min="5500" max="14000" step="50" value="7500" class="quick-slider" aria-label="Quick frequency slider">
                    <div class="quick-slider-ticks">
                        <span id="quickSliderMinLabel">5,500 Hz</span>
                        <span style="color: var(--text-muted);">Adjust until tone matches or blends</span>
                        <span id="quickSliderMaxLabel">14,000 Hz</span>
                    </div>
                </div>
            </div>

            <div class="quick-reassurance-note">
                &#10003; Approximate matching is completely effective for soothing notch filters and rhythmic reset tones.
            </div>

            <!-- Commit & Start Relief -->
            <div class="quick-wizard-actions">
                <button type="button" id="btnQuickApplyRelief" class="consumer-cta-btn quick-apply-btn">
                    <span>&#10024; Apply &amp; Start Immediate Relief</span>
                </button>
            </div>
        </div>
    </div>
</div>
`;

if (!html.includes('id="quickMatchWizardModal"')) {
    html = html.replace('<!-- Guided Tinnitus Matching Wizard Modal', `${quickWizardModalHtml}\n\n<!-- Guided Tinnitus Matching Wizard Modal`);
    console.log('✓ Added quickMatchWizardModal markup');
}

// H. Add Detailed Psychoacoustic Forced-Choice A/B Wizard Modal (#detailedMatchWizardModal)
const detailedWizardModalHtml = `
<!-- Detailed Psychoacoustic Forced-Choice 2AFC Matching Wizard Modal -->
<div id="detailedMatchWizardModal" class="wizard-modal-overlay" hidden>
    <div class="wizard-modal-card detailed-wizard-card" role="dialog" aria-modal="true" aria-labelledby="detailedWizardTitle">
        <!-- Header -->
        <div class="wizard-header">
            <div class="wizard-title-group">
                <span class="wizard-badge" id="detailedStageBadge">&#128300; Clinical Psychoacoustics &bull; 2AFC</span>
                <h2 id="detailedWizardTitle" class="wizard-title">Detailed Sound Matching</h2>
                <p class="wizard-subtitle" id="detailedWizardSubtitle">Adaptive 2-alternative forced choice with octave confusion &amp; harmonic overtone analysis.</p>
            </div>
            <button type="button" class="wizard-close-btn" id="btnCloseDetailedWizard" aria-label="Close Detailed Wizard">&times;</button>
        </div>

        <!-- Progress Indicator -->
        <div class="detailed-progress-wrap">
            <div class="detailed-progress-bar">
                <div id="detailedProgressBarFill" class="detailed-progress-fill" style="width: 15%;"></div>
            </div>
            <div class="detailed-progress-meta">
                <span id="detailedStepCounterText">Comparison 1 of ~14</span>
                <span id="detailedConfidenceIndicator" class="detailed-confidence-pill">Confidence: Initializing</span>
            </div>
        </div>

        <div class="detailed-wizard-body">
            <!-- REASSURANCE BANNER -->
            <div class="detailed-reassurance-banner">
                <span class="reassurance-icon">&#128161;</span>
                <span>There are no wrong answers. Tinnitus often fluctuates slightly. We are discovering your central auditory comfort zone.</span>
            </div>

            <!-- VIEW 1: ACTIVE COMPARISON TEST (Tone A -> Silence -> Tone B) -->
            <div id="detailedTestSection" class="detailed-test-section">
                <!-- Visual Sound Sequence Player -->
                <div class="detailed-ab-player">
                    <div class="ab-sequence-card" id="cardToneA">
                        <span class="ab-seq-badge">TONE A</span>
                        <div class="ab-seq-soundwave" id="waveToneA">
                            <span></span><span></span><span></span><span></span>
                        </div>
                        <span class="ab-seq-status" id="statusToneA">Ready</span>
                    </div>

                    <div class="ab-sequence-gap">
                        <span class="gap-text">250ms silence</span>
                    </div>

                    <div class="ab-sequence-card" id="cardToneB">
                        <span class="ab-seq-badge">TONE B</span>
                        <div class="ab-seq-soundwave" id="waveToneB">
                            <span></span><span></span><span></span><span></span>
                        </div>
                        <span class="ab-seq-status" id="statusToneB">Ready</span>
                    </div>
                </div>

                <!-- Sequence Replay Button -->
                <div style="text-align: center; margin: 12px 0 16px 0;">
                    <button type="button" id="btnDetailedReplaySeq" class="detailed-replay-btn">
                        <span>&#9654; Replay Sequence (Tone A &rarr; Tone B)</span>
                    </button>
                </div>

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
                </div>
            </div>

            <!-- VIEW 2: FINAL PSYCHOACOUSTIC RESULTS SCREEN -->
            <div id="detailedResultsSection" class="detailed-results-section" hidden>
                <div class="detailed-results-card">
                    <span class="results-badge">&#10003; AUDIOMETRIC MATCH COMPLETE</span>
                    <h3 class="results-primary-freq" id="resultsPrimaryFreqDisplay">8,000 Hz</h3>
                    <span class="results-range-text" id="resultsRangeDisplay">Target Zone: 7,650 &ndash; 8,350 Hz</span>

                    <div class="results-grid">
                        <div class="result-tile">
                            <span class="result-tile-label">Confidence Score</span>
                            <strong class="result-tile-val" id="resultsConfidenceVal">94% (High)</strong>
                        </div>
                        <div class="result-tile">
                            <span class="result-tile-label">Octave Confusion</span>
                            <strong class="result-tile-val" id="resultsOctaveVal">Checked &amp; Clean</strong>
                        </div>
                        <div class="result-tile">
                            <span class="result-tile-label">Harmonic Profile</span>
                            <strong class="result-tile-val" id="resultsHarmonicVal">Pure Fundamental</strong>
                        </div>
                        <div class="result-tile">
                            <span class="result-tile-label">Secondary Tones</span>
                            <strong class="result-tile-val" id="resultsSecondaryVal">None Detected</strong>
                        </div>
                    </div>

                    <!-- Tone Audition & Optional Fine-Tuning Slider -->
                    <div class="results-audition-row">
                        <button type="button" id="btnResultsAudition" class="quick-audition-btn">&#9654; Audition Matched Tone</button>
                        <span style="font-size: 11px; color: var(--text-muted);">Equal-loudness compensated</span>
                    </div>

                    <div class="results-slider-box">
                        <label for="resultsFineSlider" style="display: flex; justify-content: space-between; font-size: 11px; font-weight: 700; color: var(--text-secondary); margin-bottom: 4px;">
                            <span>Optional Micro-Adjustment:</span>
                            <span id="resultsFineDisplay">8,000 Hz</span>
                        </label>
                        <input type="range" id="resultsFineSlider" min="250" max="16000" step="25" value="8000" class="quick-slider" aria-label="Micro adjustment frequency">
                    </div>

                    <!-- Commit Button -->
                    <button type="button" id="btnDetailedApplyRelief" class="consumer-cta-btn" style="margin-top: 18px;">
                        <span>&#10024; Apply Profile &amp; Return to Sanctuary</span>
                    </button>
                </div>
            </div>
        </div>
    </div>
</div>
`;

if (!html.includes('id="detailedMatchWizardModal"')) {
    html = html.replace('<!-- Guided Tinnitus Matching Wizard Modal', `${detailedWizardModalHtml}\n\n<!-- Guided Tinnitus Matching Wizard Modal`);
    console.log('✓ Added detailedMatchWizardModal markup');
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('=== Saved index.html successfully ===');
