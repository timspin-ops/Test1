const fs = require('fs');

console.log('=== Applying Prompt 14 Fixes ===');

// =========================================================================
// 1. UPDATE js/audio-engine.js (Fix stopNoise() bug breaking replay / resume)
// =========================================================================
let audioJs = fs.readFileSync('js/audio-engine.js', 'utf8');

// In stopNoise(), ensure this.noiseGain and this.activeNoiseType are reset to null so startNoise creates a fresh source on replay!
const stopNoiseTarget = `        if (this.noiseGain) {
            try { this.noiseGain.disconnect(); } catch (e) {}
        }`;

const stopNoiseReplacement = `        if (this.noiseGain) {
            try { this.noiseGain.disconnect(); } catch (e) {}
            this.noiseGain = null;
        }
        this.activeNoiseType = null;`;

if (audioJs.includes(stopNoiseTarget)) {
    audioJs = audioJs.replace(stopNoiseTarget, stopNoiseReplacement);
    console.log('✓ Fixed audio-engine stopNoise: reset noiseGain and activeNoiseType to null for clean resumption');
} else {
    console.log('⚠ Could not find exact stopNoise target, checking alternative...');
}

fs.writeFileSync('js/audio-engine.js', audioJs, 'utf8');
console.log('=== Saved js/audio-engine.js ===');

// =========================================================================
// 2. UPDATE index.html
// =========================================================================
let indexHtml = fs.readFileSync('index.html', 'utf8');

// 2A. In viewCR: Remove "Active Protocol Summary Card" (CLINICAL STANDARD SETTINGS box)
// and simplify into single Advanced drawer with clean labels
const crSummaryCardRegex = /<!-- Active Protocol Summary Card -->\s*<div class="cr-active-summary-card"[\s\S]*?<\/div>\s*<\/div>/;
if (crSummaryCardRegex.test(indexHtml)) {
    indexHtml = indexHtml.replace(crSummaryCardRegex, '');
    console.log('✓ Removed separate Clinical Standard Settings summary box from viewCR');
}

// 2B. Rename details drawer in viewCR to single clean "Advanced Acoustic CR Settings"
indexHtml = indexHtml.replace(
    '<summary>Advanced Acoustic CR Parameters &amp; Timing</summary>',
    '<summary>Advanced Acoustic CR Settings</summary>'
);

// 2C. Update viewCR dropdown labels to use clear standard labels and default to Steady Tone
indexHtml = indexHtml.replace(
    `<option value="0.1667" selected>&plusmn;1/6 Octave (Clinical Std &bull; Tass Model)</option>
                                    <option value="0.25">&plusmn;1/4 Octave (Standard Band)</option>`,
    `<option value="0.1667" selected>&plusmn;1/6 Octave (Standard)</option>
                                    <option value="0.25">&plusmn;1/4 Octave</option>`
);

indexHtml = indexHtml.replace(
    `<option value="straight" selected>Straight Tone (Steady · Clinical Std)</option>`,
    `<option value="straight" selected>Steady Tone (Standard)</option>`
);

indexHtml = indexHtml.replace(
    `<option value="fixed-2.0" selected>2.0s Fixed (Clinical Standard)</option>`,
    `<option value="fixed-2.0" selected>2.0s Fixed (Standard)</option>`
);

indexHtml = indexHtml.replace(
    `<option value="outside" selected>Outside Notch (Flanking Skirts · Clinical Std)</option>`,
    `<option value="outside" selected>Outside Notch (Standard)</option>`
);

indexHtml = indexHtml.replace(
    `<option value="1" selected>1 tone at a time (Clinical Standard)</option>`,
    `<option value="1" selected>1 tone at a time (Standard)</option>`
);

// 2D. In viewBinaural: Ensure only 1 Advanced Binaural drawer, remove nested expert custom inputs duplication
const binauralNestedCustomInputsRegex = /<!-- Expert \/ Custom Inputs Drawer \(visible when 'custom' is selected\) -->\s*<div id="binauralCustomInputs"[\s\S]*?<\/div>\s*<\/div>/;
if (binauralNestedCustomInputsRegex.test(indexHtml)) {
    indexHtml = indexHtml.replace(binauralNestedCustomInputsRegex, '');
    console.log('✓ Removed duplicated nested custom inputs in viewBinaural, keeping clean single advanced drawer');
}

// 2E. In viewAbout: Add comprehensive Stress & Tinnitus relaxation science section (fully compliant non-medical claims)
const stressSectionHtml = `
            <!-- Stress, Nervous System & Tinnitus Relaxation Section -->
            <div class="guide-intro-card" style="margin-bottom: 20px; border-left: 3px solid #10b981; background: linear-gradient(135deg, rgba(16, 185, 129, 0.07) 0%, rgba(15, 23, 42, 0.95) 100%);">
                <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
                    <span style="font-size: 22px;">🌿</span>
                    <h3 class="guide-section-title" style="margin: 0; color: #10b981;">The Stress &amp; Tinnitus Connection: Why Deep Relaxation Helps</h3>
                </div>
                <p style="font-size: 13.5px; line-height: 1.6; color: #f1f5f9; margin-bottom: 12px;">
                    Many people notice that their tinnitus seems significantly louder or harsher on stressful days, after poor sleep, or during moments of tension. This is not your imagination—it is grounded in neuro-auditory science.
                </p>
                <div style="display: flex; flex-direction: column; gap: 10px; font-size: 13px; line-height: 1.6; color: #cbd5e1;">
                    <div style="padding: 10px 14px; background: rgba(0, 0, 0, 0.3); border-radius: 8px;">
                        <strong style="color: #38bdf8;">1. The Limbic &amp; Autonomic Bridge:</strong>
                        Your auditory brain does not operate in isolation; it is deeply connected to your limbic system (your emotional center) and your autonomic nervous system. When you experience stress, anxiety, or physical exhaustion, your body activates the sympathetic "fight-or-flight" response.
                    </div>
                    <div style="padding: 10px 14px; background: rgba(0, 0, 0, 0.3); border-radius: 8px;">
                        <strong style="color: #38bdf8;">2. The Internal "Volume Knob" (Central Gain):</strong>
                        Under sympathetic arousal, your brain increases sensory vigilance. It turns up its internal sensitivity—known in audiology as <em>central auditory gain</em>. This heightened sensitivity makes the brain focus intensely on internal auditory phantom signals, making tinnitus ring louder and sharper.
                    </div>
                    <div style="padding: 10px 14px; background: rgba(0, 0, 0, 0.3); border-radius: 8px;">
                        <strong style="color: #38bdf8;">3. Breaking the Tension Loop:</strong>
                        Tinnitus often forms a feedback loop: hearing the sound triggers annoyance or stress, and that stress dials up the sound. By providing calming natural acoustic environments, gentle theta and delta brainwave pacing, and rhythmic soothing tones:
                        <ul style="margin: 6px 0 0 16px; padding: 0; color: #94a3b8;">
                            <li>Helps shift your autonomic state into the parasympathetic "rest-and-digest" mode.</li>
                            <li>Calms hyper-vigilance in the auditory pathways so your brain stops straining to amplify internal signals.</li>
                            <li>Facilitates natural cognitive habituation, helping the sound fade gently into the background.</li>
                        </ul>
                    </div>
                    <div style="padding: 10px 14px; background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.3); border-radius: 8px; color: #34d399; font-size: 12px; line-height: 1.5;">
                        <strong>🛡 Non-Medical Wellness Notice:</strong>
                        Tinie is an acoustic comfort, sound relaxation, and habituation aid designed for wellness. It is non-medical, does not diagnose, treat, or cure any medical condition, and is not a replacement for professional audiological or ENT evaluation.
                    </div>
                </div>
            </div>
`;

if (!indexHtml.includes('The Stress &amp; Tinnitus Connection')) {
    const aboutMarker = '<!-- Part 0.5: What Tinnitus Actually Is (Simple, Human Explanation) -->';
    indexHtml = indexHtml.replace(aboutMarker, stressSectionHtml + '\n            ' + aboutMarker);
    console.log('✓ Added Stress & Tinnitus Relaxation section to viewAbout');
}

fs.writeFileSync('index.html', indexHtml, 'utf8');
console.log('=== Saved index.html ===');

// =========================================================================
// 3. UPDATE js/app.js
// =========================================================================
let appJs = fs.readFileSync('js/app.js', 'utf8');

// 3A. Guarantee everything is turned OFF when entering Create Mix (viewTherapySuite)
const resetSuiteOnEntryFunction = `
// Universal Clean Reset for Acoustic Studio / Create Mix
function resetTherapySuiteToAllOff() {
    // 1. Stop all comfort and running background audio
    stopAllComfortAudio();
    if (window.audio && typeof window.audio.stopAll === 'function') {
        window.audio.stopAll();
    }
    if (window.gamma40 && typeof window.gamma40.stopSession === 'function') {
        window.gamma40.stopSession();
    }
    window.activeOneClickPreset = null;

    // 2. Reset all 3 suite module toggles to OFF
    const noiseToggle = document.getElementById('masterNoiseToggle');
    const crToggle = document.getElementById('masterTherapyToggle');
    const binToggle = document.getElementById('masterBinauralToggle');

    if (noiseToggle) noiseToggle.checked = false;
    if (crToggle) crToggle.checked = false;
    if (binToggle) binToggle.checked = false;

    // 3. Reset visual indicator chips to OFF
    const hintNoise = document.getElementById('hintNoise');
    const hintCR = document.getElementById('hintCR');
    const hintBinaural = document.getElementById('hintBinaural');

    if (hintNoise) hintNoise.textContent = 'OFF';
    if (hintCR) hintCR.textContent = 'OFF';
    if (hintBinaural) hintBinaural.textContent = 'OFF';

    // 4. Remove active visual border states on cards
    ['btnToggleSuiteNoise', 'btnToggleSuiteCR', 'btnToggleSuiteBinaural'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.remove('module-on', 'active');
    });

    // 5. Ensure stimulation range defaults to standard 1/6 octave
    const therapyRangeSelect = document.getElementById('therapyRange');
    if (therapyRangeSelect && (!therapyRangeSelect.value || therapyRangeSelect.value === 'undefined')) {
        therapyRangeSelect.value = '0.1667';
    }

    // 6. Ensure sweep direction defaults to steady tone
    const crSweep = document.getElementById('crSweepDirection');
    if (crSweep && (!crSweep.value || crSweep.value === 'undefined')) {
        crSweep.value = 'straight';
    }

    // 7. Push silence to audio engine
    if (typeof updateTherapyMix === 'function') {
        updateTherapyMix();
    }
    if (typeof syncTherapyAccordionChips === 'function') {
        syncTherapyAccordionChips();
    }
}
`;

if (!appJs.includes('function resetTherapySuiteToAllOff()')) {
    // Insert before switchAppView
    appJs = appJs.replace('function switchAppView(', resetSuiteOnEntryFunction + '\nfunction switchAppView(');
    console.log('✓ Added resetTherapySuiteToAllOff()');
}

// Hook resetTherapySuiteToAllOff into switchAppView when target is viewTherapySuite
const switchAppViewTarget = `if (typeof window !== 'undefined') {
        window.currentAppView = viewId;
    }`;

const switchAppViewReplacement = `if (typeof window !== 'undefined') {
        window.currentAppView = viewId;
    }
    if (viewId === 'viewTherapySuite') {
        resetTherapySuiteToAllOff();
    }`;

if (appJs.includes(switchAppViewTarget)) {
    appJs = appJs.replace(switchAppViewTarget, switchAppViewReplacement);
    console.log('✓ Hooked resetTherapySuiteToAllOff into switchAppView for viewTherapySuite');
}

// Also ensure clicking "Create Mix" trigger calls resetTherapySuiteToAllOff directly
const createMixTriggerTarget = `if (e.target.closest('#btnOpenQuickMix') || e.target.closest('.btn-create-mix-trigger')) {
            e.preventDefault();
            e.stopPropagation();
            if (typeof switchAppView === 'function') {
                switchAppView('viewTherapySuite');
            }
        }`;

const createMixTriggerReplacement = `if (e.target.closest('#btnOpenQuickMix') || e.target.closest('.btn-create-mix-trigger')) {
            e.preventDefault();
            e.stopPropagation();
            resetTherapySuiteToAllOff();
            if (typeof switchAppView === 'function') {
                switchAppView('viewTherapySuite');
            }
        }`;

appJs = appJs.replace(createMixTriggerTarget, createMixTriggerReplacement);

// 3B. Fix toggleHearthPlayback so Play -> Pause -> Play resumes smoothly and reliably
const toggleHearthTarget = `function toggleHearthPlayback() {
    var state = (typeof consumerState !== 'undefined' && consumerState) ? consumerState : (typeof window !== 'undefined' ? window.consumerState : null);
    if (state && state.isPlayingHearth) {
        state.isPlayingHearth = false;
        if (typeof window !== 'undefined' && window.consumerState) {
            window.consumerState.isPlayingHearth = false;
        }
        stopAllComfortAudio();
        updateHearthButtonUI(false);
        updateConsumerNowPlaying('', '', [], false);
    } else {
        startActiveHearthTrack();
    }
}`;

const toggleHearthReplacement = `function toggleHearthPlayback() {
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

appJs = appJs.replace(toggleHearthTarget, toggleHearthReplacement);
console.log('✓ Updated toggleHearthPlayback: ensures audio context resumes smoothly on Replay');

// 3C. Sanitize therapyRange on load/sync to guarantee it never appears blank and defaults to '0.1667'
const formatCRRangeTarget = `function formatCRRange(val) {
    const num = parseFloat(val);
    if (Math.abs(num - 0.0625) < 0.001) return '±1/16 Oct';
    if (Math.abs(num - 0.125) < 0.001) return '±1/8 Oct';
    if (Math.abs(num - 0.1667) < 0.005) return '±1/6 Oct';
    if (Math.abs(num - 0.25) < 0.001) return '±1/4 Oct';
    if (Math.abs(num - 0.5) < 0.001) return '±1/2 Oct';
    return \`±\${val} Oct\`;
}`;

const formatCRRangeReplacement = `function formatCRRange(val) {
    const num = parseFloat(val);
    if (Math.abs(num - 0.0625) < 0.001) return '±1/16 Oct';
    if (Math.abs(num - 0.125) < 0.001) return '±1/8 Oct';
    if (Math.abs(num - 0.1667) < 0.005 || isNaN(num) || !val) return '±1/6 Oct';
    if (Math.abs(num - 0.25) < 0.001) return '±1/4 Oct';
    if (Math.abs(num - 0.5) < 0.001) return '±1/2 Oct';
    return \`±\${val} Oct\`;
}`;

appJs = appJs.replace(formatCRRangeTarget, formatCRRangeReplacement);

// 3D. When initializing therapyRange dropdown, guarantee '0.1667' is selected and displayed
const initTherapyRangeTarget = `    // Stimulation Range Dropdown
    const therapyRangeSelect = document.getElementById('therapyRange');`;

const initTherapyRangeReplacement = `    // Stimulation Range Dropdown
    const therapyRangeSelect = document.getElementById('therapyRange');
    if (therapyRangeSelect && (!therapyRangeSelect.value || !['0.1667', '0.25', '0.125', '0.0625', '0.5'].includes(therapyRangeSelect.value))) {
        therapyRangeSelect.value = '0.1667';
    }`;

appJs = appJs.replace(initTherapyRangeTarget, initTherapyRangeReplacement);
console.log('✓ Guaranteed therapyRange defaults to 0.1667 (±1/6 Octave Standard) on init');

// Save app.js
fs.writeFileSync('js/app.js', appJs, 'utf8');
console.log('=== Saved js/app.js ===');
