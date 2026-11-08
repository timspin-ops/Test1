const fs = require('fs');

let app = fs.readFileSync('js/app.js', 'utf8');

// =========================================================================
// 1. DEFINE initQuickMatchWizard and SAFEGUARD INIT SEQUENCE
// =========================================================================
const quickMatchDef = `
function initQuickMatchWizard() {
    var btnLaunchQuick = document.getElementById('btnLaunchQuickWizard');
    if (btnLaunchQuick) {
        btnLaunchQuick.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            openQuickMatchWizard();
        });
    }

    var btnLaunchDetailed = document.getElementById('btnLaunchDetailedWizard');
    if (btnLaunchDetailed) {
        btnLaunchDetailed.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            openDetailedPsychoacousticWizard();
        });
    }

    var cardFindSoundWiz = document.getElementById('cardFindSoundWizard');
    if (cardFindSoundWiz) {
        cardFindSoundWiz.addEventListener('click', function(e) {
            if (e.target.closest('#btnLaunchDetailedWizard')) {
                e.preventDefault();
                e.stopPropagation();
                openDetailedPsychoacousticWizard();
            } else if (e.target.closest('#btnLaunchQuickWizard')) {
                e.preventDefault();
                e.stopPropagation();
                openQuickMatchWizard();
            }
        });
    }
}
`;

// Insert initQuickMatchWizard before initDetailedPsychoacousticWizard
if (!app.includes('function initQuickMatchWizard()')) {
    const detailedDefIdx = app.indexOf('function initDetailedPsychoacousticWizard()');
    if (detailedDefIdx !== -1) {
        app = app.substring(0, detailedDefIdx) + quickMatchDef + '\n' + app.substring(detailedDefIdx);
        console.log('Added initQuickMatchWizard function definition');
    }
}

// Ensure init block has independent try-catch blocks
const oldInitBlock = `    try { initConsumerSettings();
        initQuickMatchWizard();
    initDetailedPsychoacousticWizard();
    initSettingsDirectNavigation(); } catch(e) { console.error("initConsumerSettings:", e); }`;

const newInitBlock = `    try { initConsumerSettings(); } catch(e) { console.error("initConsumerSettings:", e); }
    try { initQuickMatchWizard(); } catch(e) { console.error("initQuickMatchWizard:", e); }
    try { initDetailedPsychoacousticWizard(); } catch(e) { console.error("initDetailedPsychoacousticWizard:", e); }
    try { initSettingsDirectNavigation(); } catch(e) { console.error("initSettingsDirectNavigation:", e); }`;

if (app.includes(oldInitBlock)) {
    app = app.replace(oldInitBlock, newInitBlock);
    console.log('Replaced combined init block with independent try-catch blocks');
} else {
    // Try regex replacement
    app = app.replace(/try\s*\{\s*initConsumerSettings\(\);\s*initQuickMatchWizard\(\);\s*initDetailedPsychoacousticWizard\(\);\s*initSettingsDirectNavigation\(\);\s*\}\s*catch\(e\)\s*\{\s*console\.error\("initConsumerSettings:",\s*e\);\s*\}/, newInitBlock);
    console.log('Replaced init block via regex');
}

// =========================================================================
// 2. ENHANCE openQuickMatchWizard TO HIGHLIGHT AND FOCUS TUNING CONTROLS
// =========================================================================
const oldOpenQuick = /function openQuickMatchWizard\(\)\s*\{[\s\S]*?setTimeout\(function\(\)\s*\{[\s\S]*?\}, 200\);\s*\}/;
const newOpenQuick = `function openQuickMatchWizard() {
    // Quick Match: Direct interactive slider + 1-tap lock-in on Find My Sound screen
    stopAllComfortAudio();
    if (typeof switchAppView === 'function') {
        switchAppView('viewFindMySound');
    }
    setTimeout(function() {
        var tuningCard = document.querySelector('.analog-tuning-card');
        if (tuningCard) {
            tuningCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
            tuningCard.classList.add('highlight-focus-pulse');
            setTimeout(function() {
                tuningCard.classList.remove('highlight-focus-pulse');
            }, 2500);
        }
        var slider = document.getElementById('analogToneSlider');
        if (slider) {
            slider.focus();
        }
    }, 150);
}`;
app = app.replace(oldOpenQuick, newOpenQuick);
console.log('Updated openQuickMatchWizard');

// =========================================================================
// 3. FIX saveConsumerSoundProfile SO IT NEVER RESETS TO 2,200 Hz
// =========================================================================
const saveConsumerProfileIdx = app.indexOf('function saveConsumerSoundProfile()');
if (saveConsumerProfileIdx !== -1) {
    const endSaveIdx = app.indexOf('function openAudioLab()', saveConsumerProfileIdx);
    if (endSaveIdx !== -1) {
        const newSaveConsumerCode = `function saveConsumerSoundProfile() {
    stopTuningAudition();

    const matchedFreq = Math.round(consumerState.tuningFreq || 6000);
    const matchedChar = consumerState.tuningChar || 'ringing';

    // 1. Mirror matched frequency into toneSlots and all features
    if (typeof applyMatchedTonesToAllFeatures === 'function') {
        applyMatchedTonesToAllFeatures([matchedFreq], matchedChar);
    } else if (typeof toneSlots !== 'undefined' && toneSlots[0]) {
        toneSlots[0].frequency = matchedFreq;
        toneSlots[0].waveform = matchedChar;
        toneSlots[0].matched = true;
        toneSlots[0].active = true;
    }

    // 2. Permanently persist into localStorage
    if (typeof saveToneSlotsToStorage === 'function') {
        saveToneSlotsToStorage();
    }
    try {
        localStorage.setItem('tinie_primary_freq', String(matchedFreq));
        localStorage.setItem('tinie_profile_matched', 'true');
        localStorage.setItem('tinie_pitch_matched_complete', 'true');
    } catch (_) {}

    if (typeof setPitchMatchingComplete === 'function') {
        setPitchMatchingComplete(true);
    }
    if (typeof renderMatchedTonesBox === 'function') {
        renderMatchedTonesBox();
    }
    if (typeof syncNotchFrequenciesAcrossApp === 'function') {
        syncNotchFrequenciesAcrossApp();
    } else if (typeof window !== 'undefined' && window.audio && typeof window.audio.updateNotchFrequencies === 'function' && typeof getTinnitusNotchFrequencies === 'function') {
        window.audio.updateNotchFrequencies(getTinnitusNotchFrequencies());
    }

    var headline = document.getElementById('consumerProfileHeadline');
    if (headline) headline.textContent = 'Profile Active • Sound Tailored';

    if (typeof showQuickFavToast === 'function') {
        showQuickFavToast('🎯 Sound Profile Locked In!', 'Notch calibrated to ' + matchedFreq.toLocaleString() + ' Hz. The hard part is over!');
    }

    // If user arrived here from a gated journey, immediately proceed to play it!
    if (typeof pendingPitchAction === 'function') {
        var act = pendingPitchAction;
        pendingPitchAction = null;
        try { act(); } catch (e) { console.warn("Failed to resume pendingPitchAction:", e); }
    } else if (typeof resumePlaybackAfterPitchMatch === 'function') {
        resumePlaybackAfterPitchMatch();
    } else if (typeof switchAppView === 'function') {
        switchAppView('viewReliefNow');
    }
}

`;
        app = app.substring(0, saveConsumerProfileIdx) + newSaveConsumerCode + app.substring(endSaveIdx);
        console.log('Fixed saveConsumerSoundProfile with permanent persistence');
    }
}

// =========================================================================
// 4. ELIMINATE PHANTOM CR TONES IN VISUALIZER NOTCH CARVING
// =========================================================================
// In waterfall rendering:
const oldWaterfallNotch = `if (frequency >= targetF / halfW && frequency <= targetF * halfW) {
                            const isTonePeak = targetFrequencies.some(f => Math.abs(frequency - f) / f < 0.018);
                            if (!isTonePeak || level < 70) {
                                level = 0;
                            }
                            break;
                        }`;

const newWaterfallNotch = `if (frequency >= targetF / halfW && frequency <= targetF * halfW) {
                            const isToneAuditioning = Boolean(isAuditionPlaying || isContinuousPlaying);
                            const isCRPlaying = Boolean(crActive && hasMatchedUserPitch && audio && audio.crOscs && audio.crOscs.length > 0);
                            const isRealTonePlaying = isToneAuditioning || isCRPlaying || Boolean(audio && audio.isTonePlaying);
                            const isTonePeak = targetFrequencies.some(f => Math.abs(frequency - f) / f < 0.018);
                            if (!isRealTonePlaying || !isTonePeak || level < 70) {
                                level = 0;
                            }
                            break;
                        }`;

if (app.includes(oldWaterfallNotch)) {
    app = app.replace(oldWaterfallNotch, newWaterfallNotch);
    console.log('Fixed waterfall notch carving: eliminated phantom dots when no tone is playing');
}

// In spectrum line rendering:
const oldSpectrumNotch = `if (frequency >= targetF / halfW && frequency <= targetF * halfW) {
                        const isTonePeak = targetFrequencies.some(f => Math.abs(frequency - f) / f < 0.018);
                        if (!isTonePeak || levelL < 70) levelL = 0;
                        if (!isTonePeak || levelR < 70) levelR = 0;
                        break;
                    }`;

const newSpectrumNotch = `if (frequency >= targetF / halfW && frequency <= targetF * halfW) {
                        const isToneAuditioning = Boolean(isAuditionPlaying || isContinuousPlaying);
                        const isCRPlaying = Boolean(crActive && hasMatchedUserPitch && audio && audio.crOscs && audio.crOscs.length > 0);
                        const isRealTonePlaying = isToneAuditioning || isCRPlaying || Boolean(audio && audio.isTonePlaying);
                        const isTonePeak = targetFrequencies.some(f => Math.abs(frequency - f) / f < 0.018);
                        if (!isRealTonePlaying || !isTonePeak || levelL < 70) levelL = 0;
                        if (!isRealTonePlaying || !isTonePeak || levelR < 70) levelR = 0;
                        break;
                    }`;

if (app.includes(oldSpectrumNotch)) {
    app = app.replace(oldSpectrumNotch, newSpectrumNotch);
    console.log('Fixed spectrum notch carving: eliminated phantom dots when no tone is playing');
}

// =========================================================================
// 5. GLOBAL DELEGATED CLICK LISTENER FOR ALL WIZARD ENTRY POINTS
// =========================================================================
const wizardDelegationCode = `
// Universal Delegated Click Watchdog for Wizard Entry Points
document.addEventListener('click', function(e) {
    var quickBtn = e.target.closest('#btnLaunchQuickWizard, #btnSettingsQuickWizard, #btnHomeLaunchQuick, #btnPitchPromptQuick, #btnCrPromptWizard');
    if (quickBtn) {
        e.preventDefault();
        e.stopPropagation();
        var settModal = document.getElementById('consumerSettingsModal');
        if (settModal) {
            settModal.setAttribute('hidden', '');
            settModal.style.display = 'none';
        }
        var promptModal = document.getElementById('pitchMatchPromptModal');
        if (promptModal) {
            promptModal.setAttribute('hidden', '');
            promptModal.style.display = 'none';
        }
        openQuickMatchWizard();
        return;
    }

    var detailedBtn = e.target.closest('#btnLaunchDetailedWizard, #btnSettingsDetailedWizard, #btnHomeLaunchDetailed, #btnPitchPromptDetailed, #btnCrPromptManual');
    if (detailedBtn) {
        e.preventDefault();
        e.stopPropagation();
        var settModal = document.getElementById('consumerSettingsModal');
        if (settModal) {
            settModal.setAttribute('hidden', '');
            settModal.style.display = 'none';
        }
        var promptModal = document.getElementById('pitchMatchPromptModal');
        if (promptModal) {
            promptModal.setAttribute('hidden', '');
            promptModal.style.display = 'none';
        }
        openDetailedPsychoacousticWizard();
        return;
    }
}, true);
`;

if (!app.includes('Universal Delegated Click Watchdog for Wizard Entry Points')) {
    app += '\n' + wizardDelegationCode;
    console.log('Added Universal Delegated Click Watchdog for Wizard Entry Points');
}

fs.writeFileSync('js/app.js', app, 'utf8');
console.log('Wrote updated js/app.js successfully');
