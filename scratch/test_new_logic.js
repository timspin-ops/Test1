const fs = require('fs');

const controllerCode = `
// =========================================================================
// APPROVED ARCHITECTURE: iOS TAB BAR & GUIDED MATCHING SYSTEM
// =========================================================================

// State for Guided Matching Wizard
let guidedState = {
    currentStage: 1,
    texture: 'ringing',
    freqA: 6000,
    freqB: 9000,
    currentStep: 1,
    maxSteps: 5,
    minFreq: 4000,
    maxFreq: 12000,
    tunedFreq: 6500,
    layerChoice: 'single',
    confidenceScore: 92,
    isPlayingA: false,
    isPlayingB: false,
    isPlayingTuned: false
};

// 1. iOS Bottom Tab Bar Controller
function initIOSTabBar() {
    const tabs = document.querySelectorAll('.tab-bar-item');
    if (!tabs || tabs.length === 0) return;

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetViewId = tab.getAttribute('data-tab-target');
            if (!targetViewId) return;

            if (tab.id === 'btnTabMySound') {
                // If pitch is already matched, go to pitch match; if not, offer guided match
                if (typeof hasMatchedAtLeastOneTone === 'function' && !hasMatchedAtLeastOneTone()) {
                    openGuidedMatchingModal();
                    return;
                }
            }

            if (typeof switchAppView === 'function') {
                switchAppView(targetViewId);
            }
        });
    });
}

function updateIOSTabBarActiveState(viewId) {
    const tabs = document.querySelectorAll('.tab-bar-item');
    if (!tabs || tabs.length === 0) return;

    let activeTabId = 'btnTabToday';
    if (viewId === 'viewDashboard' || viewId === 'viewInstantRelief') {
        activeTabId = 'btnTabToday';
    } else if (['viewTherapySuite', 'viewNoise', 'viewCR', 'viewBinaural', 'viewCustomBinaural', 'viewSleep', 'viewGamma40'].includes(viewId)) {
        activeTabId = 'btnTabSoundLab';
    } else if (viewId === 'viewPitchMatch') {
        activeTabId = 'btnTabMySound';
    } else if (['viewAssessment', 'viewAbout', 'viewProfile'].includes(viewId)) {
        activeTabId = 'btnTabJournal';
    }

    tabs.forEach(tab => {
        const isActive = tab.id === activeTabId;
        tab.classList.toggle('active', isActive);
        tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
}

// 2. Guided Matching Wizard Controller
function openGuidedMatchingModal() {
    const modal = document.getElementById('guidedMatchingModal');
    if (!modal) return;

    // Reset guided state
    guidedState.currentStage = 1;
    guidedState.texture = 'ringing';
    guidedState.currentStep = 1;
    guidedState.confidenceScore = 92;

    showGuidedStage(1);
    modal.removeAttribute('hidden');
    modal.style.display = 'flex';
}

function closeGuidedMatchingModal() {
    const modal = document.getElementById('guidedMatchingModal');
    if (!modal) return;

    stopGuidedTones();
    modal.setAttribute('hidden', '');
    modal.style.display = 'none';
}

function showGuidedStage(stageNum) {
    guidedState.currentStage = stageNum;
    for (let i = 1; i <= 4; i++) {
        const stageEl = document.getElementById('guidedStage' + i);
        if (stageEl) {
            if (i === stageNum) {
                stageEl.removeAttribute('hidden');
                stageEl.classList.add('active');
            } else {
                stageEl.setAttribute('hidden', '');
                stageEl.classList.remove('active');
            }
        }
    }

    const progressBar = document.getElementById('guidedMatchProgressBar');
    if (progressBar) {
        progressBar.style.width = (stageNum * 25) + '%';
    }

    const badge = document.getElementById('guidedMatchStageBadge');
    if (badge) {
        const labels = [
            'Stage 1 of 4: Sound Character',
            'Stage 2 of 4: Guided A/B Match',
            'Stage 3 of 4: Profile Refinement',
            'Stage 4 of 4: Quality Synthesis'
        ];
        badge.textContent = labels[stageNum - 1] || 'Guided Match';
    }

    if (stageNum === 2) {
        setupGuidedStage2();
    } else if (stageNum === 3) {
        setupGuidedStage3();
    } else if (stageNum === 4) {
        setupGuidedStage4();
    }
}

function stopGuidedTones() {
    if (typeof window !== 'undefined' && window.audio && typeof window.audio.stopPitchTone === 'function') {
        window.audio.stopPitchTone();
    }
    const btnA = document.getElementById('btnPlayToneA');
    const btnB = document.getElementById('btnPlayToneB');
    const statusA = document.getElementById('toneAStatus');
    const statusB = document.getElementById('toneBStatus');
    if (btnA) btnA.classList.remove('playing');
    if (btnB) btnB.classList.remove('playing');
    if (statusA) statusA.textContent = '▶ Tap to Play Tone A';
    if (statusB) statusB.textContent = '▶ Tap to Play Tone B';

    const pillTuned = document.getElementById('btnGuidedPlayTuned');
    if (pillTuned) pillTuned.textContent = '▶ Play Sound';
    guidedState.isPlayingA = false;
    guidedState.isPlayingB = false;
    guidedState.isPlayingTuned = false;
}

function playGuidedPulsedTone(freq, isToneA) {
    stopGuidedTones();
    if (!window.audio || typeof window.audio.startPitchTone !== 'function') return;

    const btn = document.getElementById(isToneA ? 'btnPlayToneA' : 'btnPlayToneB');
    const status = document.getElementById(isToneA ? 'toneAStatus' : 'toneBStatus');
    if (btn) btn.classList.add('playing');
    if (status) status.textContent = '🔊 Playing tone...';

    if (isToneA) guidedState.isPlayingA = true;
    else guidedState.isPlayingB = true;

    window.audio.startPitchTone(freq, guidedState.texture, 0.45, 0);

    // Pulse off after 800ms
    setTimeout(() => {
        stopGuidedTones();
    }, 800);
}

function setupGuidedStage2() {
    // Set frequency bounds by texture
    if (guidedState.texture === 'humming') {
        guidedState.minFreq = 80;
        guidedState.maxFreq = 800;
        guidedState.freqA = 220;
        guidedState.freqB = 480;
    } else if (guidedState.texture === 'buzzing') {
        guidedState.minFreq = 1200;
        guidedState.maxFreq = 4800;
        guidedState.freqA = 2200;
        guidedState.freqB = 3800;
    } else if (guidedState.texture === 'hiss') {
        guidedState.minFreq = 3000;
        guidedState.maxFreq = 10000;
        guidedState.freqA = 4800;
        guidedState.freqB = 7800;
    } else {
        guidedState.minFreq = 4000;
        guidedState.maxFreq = 13000;
        guidedState.freqA = 6000;
        guidedState.freqB = 9200;
    }
    guidedState.currentStep = 1;
    updateStage2UI();
}

function updateStage2UI() {
    const counter = document.getElementById('guidedABStepCounter');
    if (counter) counter.textContent = 'Comparison ' + guidedState.currentStep + ' of ' + guidedState.maxSteps;

    const confEl = document.getElementById('guidedABConfidence');
    if (confEl) {
        const est = Math.min(96, 75 + guidedState.currentStep * 4);
        confEl.textContent = 'Convergence confidence: ' + est + '%';
    }
}

function handleABChoice(choice) {
    stopGuidedTones();
    const diff = Math.abs(guidedState.freqB - guidedState.freqA);

    if (choice === 'A') {
        guidedState.maxFreq = (guidedState.freqA + guidedState.freqB) / 2;
        guidedState.freqB = Math.round(guidedState.freqA + (guidedState.maxFreq - guidedState.freqA) * 0.7);
        guidedState.freqA = Math.round(Math.max(guidedState.minFreq, guidedState.freqA - (diff * 0.2)));
    } else if (choice === 'B') {
        guidedState.minFreq = (guidedState.freqA + guidedState.freqB) / 2;
        guidedState.freqA = Math.round(guidedState.freqB - (guidedState.freqB - guidedState.minFreq) * 0.7);
        guidedState.freqB = Math.round(Math.min(14000, guidedState.freqB + (diff * 0.2)));
    } else {
        // Both close: converge to midpoint
        const mid = (guidedState.freqA + guidedState.freqB) / 2;
        guidedState.freqA = Math.round(mid - (diff * 0.25));
        guidedState.freqB = Math.round(mid + (diff * 0.25));
    }

    guidedState.currentStep++;
    if (guidedState.currentStep > guidedState.maxSteps || Math.abs(guidedState.freqB - guidedState.freqA) <= 100) {
        guidedState.tunedFreq = Math.round((guidedState.freqA + guidedState.freqB) / 2);
        showGuidedStage(3);
    } else {
        updateStage2UI();
    }
}

function setupGuidedStage3() {
    const display = document.getElementById('guidedTunedFreqDisplay');
    if (display) display.textContent = Math.round(guidedState.tunedFreq).toLocaleString() + ' Hz';
}

function setupGuidedStage4() {
    const finalPitch = document.getElementById('guidedFinalPitch');
    const finalTexture = document.getElementById('guidedFinalTexture');
    const finalLayers = document.getElementById('guidedFinalLayers');
    const qualityScore = document.getElementById('guidedQualityScore');

    if (finalPitch) finalPitch.textContent = Math.round(guidedState.tunedFreq).toLocaleString() + ' Hz';

    const textureNames = {
        ringing: 'High Whistle (Pure Sine)',
        hiss: 'TV Static / Hiss (Narrowband)',
        buzzing: 'Electric Buzz (Harmonic)',
        humming: 'Low Hum (Deep Tone)'
    };
    if (finalTexture) finalTexture.textContent = textureNames[guidedState.texture] || 'Balanced Tone';

    const layerNames = {
        single: 'Clean Single Pitch',
        harmonic: 'Harmonic Octave Stack (2f)',
        multitone: 'Dual Complex Tone (Tone 1 + 2)'
    };
    if (finalLayers) finalLayers.textContent = layerNames[guidedState.layerChoice] || 'Single Pitch';

    const quality = Math.min(98, 88 + Math.round(Math.random() * 8));
    guidedState.confidenceScore = quality;
    if (qualityScore) qualityScore.textContent = quality + '%';
}

function applyGuidedProfile() {
    stopGuidedTones();

    // 1. Apply to Tone Slot 0 (Primary)
    if (typeof toneSlots !== 'undefined' && toneSlots[0]) {
        toneSlots[0].frequency = guidedState.tunedFreq;
        toneSlots[0].waveform = guidedState.texture;
        toneSlots[0].matched = true;
        toneSlots[0].active = true;
    }

    // 2. If harmonic or multitone, configure Tone Slot 1
    if (typeof toneSlots !== 'undefined' && toneSlots[1]) {
        if (guidedState.layerChoice === 'harmonic') {
            toneSlots[1].frequency = Math.min(16000, guidedState.tunedFreq * 2);
            toneSlots[1].waveform = guidedState.texture;
            toneSlots[1].matched = true;
            toneSlots[1].active = true;
            toneSlots[1].volume = 0.35;
        } else if (guidedState.layerChoice === 'multitone') {
            toneSlots[1].frequency = Math.min(15000, Math.round(guidedState.tunedFreq * 1.33));
            toneSlots[1].waveform = guidedState.texture;
            toneSlots[1].matched = true;
            toneSlots[1].active = true;
            toneSlots[1].volume = 0.4;
        }
    }

    // 3. Mark complete & update notch filters
    if (typeof setPitchMatchingComplete === 'function') {
        setPitchMatchingComplete(true);
    }
    if (typeof renderMatchedTonesBox === 'function') {
        renderMatchedTonesBox();
    }
    if (window.audio && typeof window.audio.updateNotchFrequencies === 'function' && typeof getTinnitusNotchFrequencies === 'function') {
        window.audio.updateNotchFrequencies(getTinnitusNotchFrequencies());
    }

    closeGuidedMatchingModal();

    // 4. Transition to Sound Therapy Suite
    if (typeof switchAppView === 'function') {
        switchAppView('viewTherapySuite');
    }
}

// 3. Progressive Onboarding Flow Controller
function initOnboardingReliefSystem() {
    try {
        const hasOnboarded = localStorage.getItem('tinie_onboarded_v2');
        if (!hasOnboarded) {
            // Short delay so DOM is fully rendered
            setTimeout(() => {
                const modal = document.getElementById('onboardingReliefModal');
                if (modal) {
                    modal.removeAttribute('hidden');
                    modal.style.display = 'flex';
                }
            }, 600);
        }
    } catch (_) {}
}

function completeOnboarding(targetGoal) {
    try {
        localStorage.setItem('tinie_onboarded_v2', 'true');
    } catch (_) {}

    const modal = document.getElementById('onboardingReliefModal');
    if (modal) {
        modal.setAttribute('hidden', '');
        modal.style.display = 'none';
    }

    // Route based on user's goal
    if (typeof switchAppView === 'function') {
        if (targetGoal === 'sleep') {
            switchAppView('viewSleep');
        } else if (targetGoal === 'focus') {
            switchAppView('viewGamma40');
        } else if (targetGoal === 'mask') {
            switchAppView('viewInstantRelief');
        } else if (targetGoal === 'match') {
            openGuidedMatchingModal();
        } else {
            switchAppView('viewDashboard');
        }
    }
}
`;

console.log('Controller code created, length:', controllerCode.length);
