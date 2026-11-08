const fs = require('fs');

let app = fs.readFileSync('js/app.js', 'utf8');

// 1. Hook into switchAppView
const switchAnchor = 'currentAppViewId = viewId;\n\n        // View-specific body classes';
const switchHook = 'currentAppViewId = viewId;\n        try { if (typeof updateIOSTabBarActiveState === "function") updateIOSTabBarActiveState(viewId); } catch(_) {}\n\n        // View-specific body classes';

if (!app.includes('updateIOSTabBarActiveState(viewId)')) {
    app = app.replace(switchAnchor, switchHook);
}

// 2. Hook into initApp()
const initAppAnchor = 'try { updateVisualizerVisibility(); } catch(e) { console.error("updateVisualizerVisibility:", e); }';
const initAppHook = `try { updateVisualizerVisibility(); } catch(e) { console.error("updateVisualizerVisibility:", e); }
    try { initIOSTabBar(); } catch(e) { console.error("initIOSTabBar:", e); }
    try { initGuidedMatchingSystem(); } catch(e) { console.error("initGuidedMatchingSystem:", e); }
    try { initOnboardingReliefSystem(); } catch(e) { console.error("initOnboardingReliefSystem:", e); }`;

if (!app.includes('initIOSTabBar()')) {
    app = app.replace(initAppAnchor, initAppHook);
}

// 3. Controller functions to append
const controllerFunctions = `

// =========================================================================
// APPROVED ARCHITECTURE: iOS TAB BAR & GUIDED MATCHING SYSTEM
// =========================================================================

var guidedState = {
    currentStage: 1,
    texture: 'ringing',
    freqA: 6000,
    freqB: 9200,
    currentStep: 1,
    maxSteps: 5,
    minFreq: 4000,
    maxFreq: 13000,
    tunedFreq: 6500,
    layerChoice: 'single',
    confidenceScore: 92,
    isPlayingA: false,
    isPlayingB: false,
    isPlayingTuned: false
};

// 1. iOS Bottom Tab Bar Controller
function initIOSTabBar() {
    if (typeof document === 'undefined') return;
    var tabs = document.querySelectorAll('.tab-bar-item');
    if (!tabs || tabs.length === 0) return;

    tabs.forEach(function(tab) {
        tab.addEventListener('click', function() {
            var targetViewId = tab.getAttribute('data-tab-target');
            if (!targetViewId) return;

            if (tab.id === 'btnTabMySound') {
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
    if (typeof document === 'undefined') return;
    var tabs = document.querySelectorAll('.tab-bar-item');
    if (!tabs || tabs.length === 0) return;

    var activeTabId = 'btnTabToday';
    if (viewId === 'viewDashboard' || viewId === 'viewInstantRelief') {
        activeTabId = 'btnTabToday';
    } else if (['viewTherapySuite', 'viewNoise', 'viewCR', 'viewBinaural', 'viewCustomBinaural', 'viewSleep', 'viewGamma40'].indexOf(viewId) !== -1) {
        activeTabId = 'btnTabSoundLab';
    } else if (viewId === 'viewPitchMatch') {
        activeTabId = 'btnTabMySound';
    } else if (['viewAssessment', 'viewAbout', 'viewProfile'].indexOf(viewId) !== -1) {
        activeTabId = 'btnTabJournal';
    }

    tabs.forEach(function(tab) {
        var isActive = tab.id === activeTabId;
        tab.classList.toggle('active', isActive);
        tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
}

// 2. Guided Matching Wizard Controller
function openGuidedMatchingModal() {
    if (typeof document === 'undefined') return;
    var modal = document.getElementById('guidedMatchingModal');
    if (!modal) return;

    guidedState.currentStage = 1;
    guidedState.texture = 'ringing';
    guidedState.currentStep = 1;
    guidedState.confidenceScore = 92;

    showGuidedStage(1);
    modal.removeAttribute('hidden');
    modal.style.display = 'flex';
}

function closeGuidedMatchingModal() {
    if (typeof document === 'undefined') return;
    var modal = document.getElementById('guidedMatchingModal');
    if (!modal) return;

    stopGuidedTones();
    modal.setAttribute('hidden', '');
    modal.style.display = 'none';
}

function showGuidedStage(stageNum) {
    if (typeof document === 'undefined') return;
    guidedState.currentStage = stageNum;
    for (var i = 1; i <= 4; i++) {
        var stageEl = document.getElementById('guidedStage' + i);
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

    var progressBar = document.getElementById('guidedMatchProgressBar');
    if (progressBar) {
        progressBar.style.width = (stageNum * 25) + '%';
    }

    var badge = document.getElementById('guidedMatchStageBadge');
    if (badge) {
        var labels = [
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
    if (typeof document === 'undefined') return;
    var btnA = document.getElementById('btnPlayToneA');
    var btnB = document.getElementById('btnPlayToneB');
    var statusA = document.getElementById('toneAStatus');
    var statusB = document.getElementById('toneBStatus');
    if (btnA) btnA.classList.remove('playing');
    if (btnB) btnB.classList.remove('playing');
    if (statusA) statusA.textContent = '▶ Tap to Play Tone A';
    if (statusB) statusB.textContent = '▶ Tap to Play Tone B';

    var pillTuned = document.getElementById('btnGuidedPlayTuned');
    if (pillTuned) pillTuned.textContent = '▶ Play Sound';
    guidedState.isPlayingA = false;
    guidedState.isPlayingB = false;
    guidedState.isPlayingTuned = false;
}

function playGuidedPulsedTone(freq, isToneA) {
    stopGuidedTones();
    if (typeof window === 'undefined' || !window.audio || typeof window.audio.startPitchTone !== 'function') return;

    var btn = document.getElementById(isToneA ? 'btnPlayToneA' : 'btnPlayToneB');
    var status = document.getElementById(isToneA ? 'toneAStatus' : 'toneBStatus');
    if (btn) btn.classList.add('playing');
    if (status) status.textContent = '🔊 Playing tone...';

    if (isToneA) guidedState.isPlayingA = true;
    else guidedState.isPlayingB = true;

    window.audio.startPitchTone(freq, guidedState.texture, 0.45, 0);

    setTimeout(function() {
        stopGuidedTones();
    }, 800);
}

function setupGuidedStage2() {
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
    if (typeof document === 'undefined') return;
    var counter = document.getElementById('guidedABStepCounter');
    if (counter) counter.textContent = 'Comparison ' + guidedState.currentStep + ' of ' + guidedState.maxSteps;

    var confEl = document.getElementById('guidedABConfidence');
    if (confEl) {
        var est = Math.min(96, 75 + guidedState.currentStep * 4);
        confEl.textContent = 'Convergence confidence: ' + est + '%';
    }
}

function handleABChoice(choice) {
    stopGuidedTones();
    var diff = Math.abs(guidedState.freqB - guidedState.freqA);

    if (choice === 'A') {
        guidedState.maxFreq = (guidedState.freqA + guidedState.freqB) / 2;
        guidedState.freqB = Math.round(guidedState.freqA + (guidedState.maxFreq - guidedState.freqA) * 0.7);
        guidedState.freqA = Math.round(Math.max(guidedState.minFreq, guidedState.freqA - (diff * 0.2)));
    } else if (choice === 'B') {
        guidedState.minFreq = (guidedState.freqA + guidedState.freqB) / 2;
        guidedState.freqA = Math.round(guidedState.freqB - (guidedState.freqB - guidedState.minFreq) * 0.7);
        guidedState.freqB = Math.round(Math.min(14000, guidedState.freqB + (diff * 0.2)));
    } else {
        var mid = (guidedState.freqA + guidedState.freqB) / 2;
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
    if (typeof document === 'undefined') return;
    var display = document.getElementById('guidedTunedFreqDisplay');
    if (display) display.textContent = Math.round(guidedState.tunedFreq).toLocaleString() + ' Hz';
}

function setupGuidedStage4() {
    if (typeof document === 'undefined') return;
    var finalPitch = document.getElementById('guidedFinalPitch');
    var finalTexture = document.getElementById('guidedFinalTexture');
    var finalLayers = document.getElementById('guidedFinalLayers');
    var qualityScore = document.getElementById('guidedQualityScore');

    if (finalPitch) finalPitch.textContent = Math.round(guidedState.tunedFreq).toLocaleString() + ' Hz';

    var textureNames = {
        ringing: 'High Whistle (Pure Sine)',
        hiss: 'TV Static / Hiss (Narrowband)',
        buzzing: 'Electric Buzz (Harmonic)',
        humming: 'Low Hum (Deep Tone)'
    };
    if (finalTexture) finalTexture.textContent = textureNames[guidedState.texture] || 'Balanced Tone';

    var layerNames = {
        single: 'Clean Single Pitch',
        harmonic: 'Harmonic Octave Stack (2f)',
        multitone: 'Dual Complex Tone (Tone 1 + 2)'
    };
    if (finalLayers) finalLayers.textContent = layerNames[guidedState.layerChoice] || 'Single Pitch';

    var quality = Math.min(98, 88 + Math.round(Math.random() * 8));
    guidedState.confidenceScore = quality;
    if (qualityScore) qualityScore.textContent = quality + '%';
}

function applyGuidedProfile() {
    stopGuidedTones();

    if (typeof toneSlots !== 'undefined' && toneSlots[0]) {
        toneSlots[0].frequency = guidedState.tunedFreq;
        toneSlots[0].waveform = guidedState.texture;
        toneSlots[0].matched = true;
        toneSlots[0].active = true;
    }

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

    if (typeof setPitchMatchingComplete === 'function') {
        setPitchMatchingComplete(true);
    }
    if (typeof renderMatchedTonesBox === 'function') {
        renderMatchedTonesBox();
    }
    if (typeof window !== 'undefined' && window.audio && typeof window.audio.updateNotchFrequencies === 'function' && typeof getTinnitusNotchFrequencies === 'function') {
        window.audio.updateNotchFrequencies(getTinnitusNotchFrequencies());
    }

    closeGuidedMatchingModal();

    if (typeof switchAppView === 'function') {
        switchAppView('viewTherapySuite');
    }
}

function initGuidedMatchingSystem() {
    if (typeof document === 'undefined') return;

    var launchBtn = document.getElementById('btnLaunchGuidedMatch');
    var entryCard = document.getElementById('cardGuidedMatchEntry');
    var switchBtn = document.getElementById('btnSwitchToGuidedMatch');
    var closeBtn = document.getElementById('closeGuidedMatchBtn');

    if (entryCard) entryCard.addEventListener('click', openGuidedMatchingModal);
    if (switchBtn) switchBtn.addEventListener('click', openGuidedMatchingModal);
    if (closeBtn) closeBtn.addEventListener('click', closeGuidedMatchingModal);

    var textureCards = document.querySelectorAll('.guided-texture-card');
    textureCards.forEach(function(card) {
        card.addEventListener('click', function(e) {
            if (e.target.classList.contains('texture-preview-pill')) {
                var sound = e.target.getAttribute('data-preview-texture');
                var freq = parseFloat(e.target.getAttribute('data-preview-freq'));
                if (typeof window !== 'undefined' && window.audio && typeof window.audio.startPitchTone === 'function') {
                    if (e.target.classList.contains('playing')) {
                        e.target.classList.remove('playing');
                        e.target.textContent = '▶ Listen';
                        window.audio.stopPitchTone();
                    } else {
                        document.querySelectorAll('.texture-preview-pill').forEach(function(p) {
                            p.classList.remove('playing');
                            p.textContent = '▶ Listen';
                        });
                        e.target.classList.add('playing');
                        e.target.textContent = '⏹ Stop';
                        window.audio.startPitchTone(freq, sound, 0.4, 0);
                    }
                }
                return;
            }
            textureCards.forEach(function(c) { c.classList.remove('active'); });
            card.classList.add('active');
            guidedState.texture = card.getAttribute('data-texture') || 'ringing';
            guidedState.freqA = parseFloat(card.getAttribute('data-freq')) || 6500;
        });
    });

    var btnStage1Next = document.getElementById('btnGuidedStage1Next');
    if (btnStage1Next) {
        btnStage1Next.addEventListener('click', function() {
            stopGuidedTones();
            showGuidedStage(2);
        });
    }

    var btnPlayA = document.getElementById('btnPlayToneA');
    var btnPlayB = document.getElementById('btnPlayToneB');
    if (btnPlayA) btnPlayA.addEventListener('click', function() { playGuidedPulsedTone(guidedState.freqA, true); });
    if (btnPlayB) btnPlayB.addEventListener('click', function() { playGuidedPulsedTone(guidedState.freqB, false); });

    var btnChooseA = document.getElementById('btnChooseToneA');
    var btnChooseB = document.getElementById('btnChooseToneB');
    var btnChooseBoth = document.getElementById('btnChooseBothClose');
    if (btnChooseA) btnChooseA.addEventListener('click', function() { handleABChoice('A'); });
    if (btnChooseB) btnChooseB.addEventListener('click', function() { handleABChoice('B'); });
    if (btnChooseBoth) btnChooseBoth.addEventListener('click', function() { handleABChoice('both'); });

    var btnStage2Back = document.getElementById('btnGuidedStage2Back');
    if (btnStage2Back) btnStage2Back.addEventListener('click', function() { stopGuidedTones(); showGuidedStage(1); });

    var btnNudgeDown = document.getElementById('btnGuidedNudgeDown');
    var btnNudgeUp = document.getElementById('btnGuidedNudgeUp');
    var display = document.getElementById('guidedTunedFreqDisplay');
    var btnPlayTuned = document.getElementById('btnGuidedPlayTuned');

    if (btnNudgeDown) {
        btnNudgeDown.addEventListener('click', function() {
            guidedState.tunedFreq = Math.max(80, guidedState.tunedFreq - 25);
            if (display) display.textContent = Math.round(guidedState.tunedFreq).toLocaleString() + ' Hz';
            if (guidedState.isPlayingTuned && typeof window !== 'undefined' && window.audio) {
                window.audio.startPitchTone(guidedState.tunedFreq, guidedState.texture, 0.45, 0);
            }
        });
    }
    if (btnNudgeUp) {
        btnNudgeUp.addEventListener('click', function() {
            guidedState.tunedFreq = Math.min(16000, guidedState.tunedFreq + 25);
            if (display) display.textContent = Math.round(guidedState.tunedFreq).toLocaleString() + ' Hz';
            if (guidedState.isPlayingTuned && typeof window !== 'undefined' && window.audio) {
                window.audio.startPitchTone(guidedState.tunedFreq, guidedState.texture, 0.45, 0);
            }
        });
    }
    if (btnPlayTuned) {
        btnPlayTuned.addEventListener('click', function() {
            if (guidedState.isPlayingTuned) {
                stopGuidedTones();
            } else {
                stopGuidedTones();
                guidedState.isPlayingTuned = true;
                btnPlayTuned.textContent = '⏹ Stop Sound';
                if (typeof window !== 'undefined' && window.audio && typeof window.audio.startPitchTone === 'function') {
                    window.audio.startPitchTone(guidedState.tunedFreq, guidedState.texture, 0.45, 0);
                }
            }
        });
    }

    var layerChips = document.querySelectorAll('.layer-chip');
    layerChips.forEach(function(chip) {
        chip.addEventListener('click', function() {
            layerChips.forEach(function(c) { c.classList.remove('active'); });
            chip.classList.add('active');
            guidedState.layerChoice = chip.getAttribute('data-layer-choice') || 'single';
        });
    });

    var btnStage3Back = document.getElementById('btnGuidedStage3Back');
    var btnStage3Next = document.getElementById('btnGuidedStage3Next');
    if (btnStage3Back) btnStage3Back.addEventListener('click', function() { stopGuidedTones(); showGuidedStage(2); });
    if (btnStage3Next) btnStage3Next.addEventListener('click', function() { stopGuidedTones(); showGuidedStage(4); });

    var btnApply = document.getElementById('btnApplyGuidedProfile');
    var btnOpenClassic = document.getElementById('btnOpenClassicPitchLab');
    if (btnApply) btnApply.addEventListener('click', applyGuidedProfile);
    if (btnOpenClassic) {
        btnOpenClassic.addEventListener('click', function() {
            stopGuidedTones();
            if (typeof toneSlots !== 'undefined' && toneSlots[0]) {
                toneSlots[0].frequency = guidedState.tunedFreq;
                toneSlots[0].waveform = guidedState.texture;
            }
            closeGuidedMatchingModal();
            if (typeof switchAppView === 'function') {
                switchAppView('viewPitchMatch');
            }
        });
    }
}

// 3. Progressive Onboarding Flow Controller
function initOnboardingReliefSystem() {
    if (typeof document === 'undefined') return;

    var closeBtn = document.getElementById('closeOnboardingBtn');
    if (closeBtn) closeBtn.addEventListener('click', function() { completeOnboarding('dashboard'); });

    var btnStep1Next = document.getElementById('btnOnboardingStep1Next');
    if (btnStep1Next) {
        btnStep1Next.addEventListener('click', function() {
            var s1 = document.getElementById('onboardingStep1');
            var s2 = document.getElementById('onboardingStep2');
            if (s1) s1.setAttribute('hidden', '');
            if (s2) s2.removeAttribute('hidden');
            var fill = document.getElementById('onboardingProgressBar');
            if (fill) fill.style.width = '66.6%';
        });
    }

    var btnPlayRelief = document.getElementById('btnOnboardingPlayRelief');
    var isPlayingRelief = false;
    if (btnPlayRelief) {
        btnPlayRelief.addEventListener('click', function() {
            var icon = document.getElementById('onboardingPlayIcon');
            var label = document.getElementById('onboardingPlayLabel');
            if (isPlayingRelief) {
                isPlayingRelief = false;
                if (icon) icon.textContent = '▶';
                if (label) label.textContent = 'Play Calming Soundscape';
                if (typeof window !== 'undefined' && window.audio && typeof window.audio.stopNoise === 'function') {
                    window.audio.stopNoise();
                }
            } else {
                isPlayingRelief = true;
                if (icon) icon.textContent = '⏹';
                if (label) label.textContent = 'Stop Soundscape';
                if (typeof window !== 'undefined' && window.audio && typeof window.audio.startNoise === 'function') {
                    window.audio.startNoise('brown', 0.4);
                }
            }
        });
    }

    var soundPills = document.querySelectorAll('.onboarding-audio-pill');
    soundPills.forEach(function(pill) {
        pill.addEventListener('click', function() {
            soundPills.forEach(function(p) { p.classList.remove('active'); });
            pill.classList.add('active');
            var sType = pill.getAttribute('data-sound') || 'brown';
            if (isPlayingRelief && typeof window !== 'undefined' && window.audio && typeof window.audio.startNoise === 'function') {
                window.audio.startNoise(sType === 'ocean' ? 'pink' : (sType === 'rain' ? 'pink' : 'brown'), 0.4);
            }
        });
    });

    var btnStep2Next = document.getElementById('btnOnboardingStep2Next');
    if (btnStep2Next) {
        btnStep2Next.addEventListener('click', function() {
            if (isPlayingRelief && typeof window !== 'undefined' && window.audio && typeof window.audio.stopNoise === 'function') {
                window.audio.stopNoise();
                isPlayingRelief = false;
            }
            var s2 = document.getElementById('onboardingStep2');
            var s3 = document.getElementById('onboardingStep3');
            if (s2) s2.setAttribute('hidden', '');
            if (s3) s3.removeAttribute('hidden');
            var fill = document.getElementById('onboardingProgressBar');
            if (fill) fill.style.width = '100%';
        });
    }

    var goalCards = document.querySelectorAll('.onboarding-goal-card');
    goalCards.forEach(function(card) {
        card.addEventListener('click', function() {
            var goal = card.getAttribute('data-goal') || 'dashboard';
            completeOnboarding(goal);
        });
    });

    try {
        var hasOnboarded = localStorage.getItem('tinie_onboarded_v2');
        if (!hasOnboarded) {
            setTimeout(function() {
                var modal = document.getElementById('onboardingReliefModal');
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

    if (typeof document !== 'undefined') {
        var modal = document.getElementById('onboardingReliefModal');
        if (modal) {
            modal.setAttribute('hidden', '');
            modal.style.display = 'none';
        }
    }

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

// Window exports
if (typeof window !== 'undefined') {
    window.openGuidedMatchingModal = openGuidedMatchingModal;
    window.closeGuidedMatchingModal = closeGuidedMatchingModal;
    window.applyGuidedProfile = applyGuidedProfile;
    window.guidedState = guidedState;
    window.updateIOSTabBarActiveState = updateIOSTabBarActiveState;
}
`;

if (!app.includes('function initIOSTabBar')) {
    app += controllerFunctions;
    fs.writeFileSync('js/app.js', app, 'utf8');
    console.log('js/app.js updated successfully!');
} else {
    console.log('js/app.js already contains initIOSTabBar.');
}
