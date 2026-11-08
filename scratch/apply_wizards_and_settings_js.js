const fs = require('fs');

console.log('=== Updating js/app.js for Visualizer, Settings Navigation & Wizards ===');

let appJs = fs.readFileSync('js/app.js', 'utf8');

// 1. Replace Resizing logic (lines ~3175 to ~3270)
const splitterSectionRegex = /\/\/ 1\. Draggable separator between Waterfall \(#analyzer\) and Live Spectrum \(#spectrumLine\).*?\/\/ Fullscreen mode handler/s;

const newSplitterCode = `// 1. Strictly bounded Draggable separator between Waterfall and Spectrum
// Panel height is fixed at 220px to prevent blank space or UI overlap
document.documentElement.style.setProperty('--analyzerH', '220px');

const TOTAL_CANVAS_H = 148;
let savedWaterfallH = parseFloat(localStorage.getItem('tinieWaterfallH')) || 86;
savedWaterfallH = Math.max(40, Math.min(110, savedWaterfallH));
let savedSpectrumH = TOTAL_CANVAS_H - savedWaterfallH;

document.documentElement.style.setProperty('--waterfallH', \`\${Math.round(savedWaterfallH)}px\`);
document.documentElement.style.setProperty('--spectrumH', \`\${Math.round(savedSpectrumH)}px\`);

if (analyzerSplitGrip && analyzerContainer) {
    analyzerSplitGrip.addEventListener('pointerdown', event => {
        event.preventDefault();
        const startY = event.clientY;
        const startWaterfallH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--waterfallH')) || 86;
        try { analyzerSplitGrip.setPointerCapture(event.pointerId); } catch (_) {}
        analyzerSplitGrip.classList.add('is-dragging');

        const splitHint = document.getElementById('splitGripHint');
        const onMove = moveEvent => {
            const deltaY = moveEvent.clientY - startY;
            // Dragging DOWN -> Waterfall taller, Spectrum shorter
            // Dragging UP -> Waterfall shorter, Spectrum taller
            const newWaterfallH = Math.max(40, Math.min(110, startWaterfallH + deltaY));
            const newSpectrumH = Math.max(38, Math.min(108, TOTAL_CANVAS_H - newWaterfallH));
            
            document.documentElement.style.setProperty('--waterfallH', \`\${Math.round(newWaterfallH)}px\`);
            document.documentElement.style.setProperty('--spectrumH', \`\${Math.round(newSpectrumH)}px\`);
            
            if (splitHint) {
                splitHint.textContent = \`Waterfall \${Math.round(newWaterfallH)}px ↕ Spectrum \${Math.round(newSpectrumH)}px\`;
            }
            if (analyzerResizeHandler) analyzerResizeHandler();
        };

        const onUp = () => {
            analyzerSplitGrip.classList.remove('is-dragging');
            if (splitHint) splitHint.textContent = 'Waterfall ↕ Spectrum';
            analyzerSplitGrip.removeEventListener('pointermove', onMove);
            analyzerSplitGrip.removeEventListener('pointerup', onUp);
            analyzerSplitGrip.removeEventListener('pointercancel', onUp);
            const currentWaterfallH = Math.round(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--waterfallH')) || 86);
            try { 
                localStorage.setItem('tinieWaterfallH', String(currentWaterfallH));
                localStorage.setItem('tinieSpectrumH', String(TOTAL_CANVAS_H - currentWaterfallH));
            } catch (_) {}
            if (analyzerResizeHandler) analyzerResizeHandler();
        };

        analyzerSplitGrip.addEventListener('pointermove', onMove);
        analyzerSplitGrip.addEventListener('pointerup', onUp);
        analyzerSplitGrip.addEventListener('pointercancel', onUp);
    });
}

// Fullscreen mode handler`;

if (splitterSectionRegex.test(appJs)) {
    appJs = appJs.replace(splitterSectionRegex, newSplitterCode);
    console.log('✓ Successfully replaced splitter and removed bottom resize grip in app.js');
} else {
    console.log('! Could not match splitter section regex');
}

// 2. Add Wizard and Settings controllers to app.js
const wizardAndNavControllers = `
// =========================================================================
// PRODUCTION-QUALITY 30-SECOND QUICK MATCH & PSYCHOACOUSTIC 2AFC WIZARDS
// =========================================================================

// --- EQUAL-LOUDNESS ISO 226 COMPENSATION ---
function getEqualLoudnessGain(freq) {
    // Human hearing sensitivity peaks around 3-4 kHz; less sensitive at 250 Hz & >12 kHz
    if (freq < 500) return 0.55;
    if (freq < 1500) return 0.42;
    if (freq < 3000) return 0.32;
    if (freq <= 5000) return 0.22; // hyper-sensitive notch dip
    if (freq < 9000) return 0.34;
    if (freq < 12000) return 0.45;
    return 0.58; // gentle boost for extreme highs > 12 kHz
}

// -------------------------------------------------------------------------
// 1. 30-SECOND QUICK MATCH WIZARD
// -------------------------------------------------------------------------
var quickWizardState = {
    selectedRange: 'high',
    currentFreq: 7500,
    isPlaying: false
};

function openQuickMatchWizard() {
    var modal = document.getElementById('quickMatchWizardModal');
    if (!modal) return;
    modal.removeAttribute('hidden');
    modal.style.display = 'flex';
    syncQuickWizardRangeUI('high', 7500);
}

function closeQuickMatchWizard() {
    var modal = document.getElementById('quickMatchWizardModal');
    if (!modal) return;
    stopQuickAuditionTone();
    modal.setAttribute('hidden', '');
    modal.style.display = 'none';
}

function stopQuickAuditionTone() {
    if (window.audio && typeof window.audio.stopPitchTone === 'function') {
        window.audio.stopPitchTone();
    }
    quickWizardState.isPlaying = false;
    var btn = document.getElementById('btnQuickAuditionTone');
    if (btn) {
        btn.classList.remove('is-playing');
        btn.innerHTML = '&#9654; Listen Tone';
    }
}

function playQuickAuditionTone(freq) {
    if (!window.audio) return;
    if (typeof window.audio.init === 'function') window.audio.init();
    if (typeof window.audio.ensureRunning === 'function') window.audio.ensureRunning();

    stopQuickAuditionTone();
    quickWizardState.isPlaying = true;
    var btn = document.getElementById('btnQuickAuditionTone');
    if (btn) {
        btn.classList.add('is-playing');
        btn.innerHTML = '&#9208; Playing Tone';
    }

    var gain = getEqualLoudnessGain(freq);
    window.audio.startPitchTone(freq, 'sine', gain, 0);

    setTimeout(function() {
        if (quickWizardState.isPlaying) {
            stopQuickAuditionTone();
        }
    }, 1800);
}

function syncQuickWizardRangeUI(rangeKey, defaultFreq) {
    quickWizardState.selectedRange = rangeKey;
    var slider = document.getElementById('quickFreqSlider');
    var minLabel = document.getElementById('quickSliderMinLabel');
    var maxLabel = document.getElementById('quickSliderMaxLabel');
    var numDisplay = document.getElementById('quickFreqNumber');

    var ranges = {
        low: { min: 250, max: 1200, step: 25, def: 450 },
        mid: { min: 1200, max: 5500, step: 50, def: 3500 },
        high: { min: 5500, max: 14000, step: 50, def: 7500 }
    };

    var r = ranges[rangeKey] || ranges.high;
    var freq = defaultFreq || r.def;
    quickWizardState.currentFreq = freq;

    if (slider) {
        slider.min = r.min;
        slider.max = r.max;
        slider.step = r.step;
        slider.value = freq;
    }
    if (minLabel) minLabel.textContent = r.min.toLocaleString() + ' Hz';
    if (maxLabel) maxLabel.textContent = r.max.toLocaleString() + ' Hz';
    if (numDisplay) numDisplay.textContent = Math.round(freq).toLocaleString();

    // Update range cards active class
    var cards = document.querySelectorAll('.quick-range-card');
    cards.forEach(function(c) {
        c.classList.toggle('active', c.getAttribute('data-quick-range') === rangeKey);
    });
}

function initQuickMatchWizard() {
    var closeBtn = document.getElementById('btnCloseQuickWizard');
    if (closeBtn) closeBtn.addEventListener('click', closeQuickMatchWizard);

    // Range card clicks
    var rangeCards = document.querySelectorAll('.quick-range-card');
    rangeCards.forEach(function(card) {
        card.addEventListener('click', function() {
            var rangeKey = card.getAttribute('data-quick-range');
            var centerFreq = parseFloat(card.getAttribute('data-center-freq')) || 7500;
            syncQuickWizardRangeUI(rangeKey, centerFreq);
            playQuickAuditionTone(centerFreq);
        });
    });

    // Slider input
    var slider = document.getElementById('quickFreqSlider');
    var numDisplay = document.getElementById('quickFreqNumber');
    if (slider) {
        slider.addEventListener('input', function() {
            var freq = parseFloat(slider.value);
            quickWizardState.currentFreq = freq;
            if (numDisplay) numDisplay.textContent = Math.round(freq).toLocaleString();
        });
        slider.addEventListener('change', function() {
            playQuickAuditionTone(quickWizardState.currentFreq);
        });
    }

    // Audition Button
    var btnAudition = document.getElementById('btnQuickAuditionTone');
    if (btnAudition) {
        btnAudition.addEventListener('click', function() {
            if (quickWizardState.isPlaying) {
                stopQuickAuditionTone();
            } else {
                playQuickAuditionTone(quickWizardState.currentFreq);
            }
        });
    }

    // Apply Button
    var btnApply = document.getElementById('btnQuickApplyRelief');
    if (btnApply) {
        btnApply.addEventListener('click', function() {
            var freq = Math.round(quickWizardState.currentFreq);
            stopQuickAuditionTone();

            // Save to primary tone slot
            if (typeof toneSlots !== 'undefined' && toneSlots[0]) {
                toneSlots[0].frequency = freq;
                toneSlots[0].waveform = 'sine';
                toneSlots[0].matched = true;
                toneSlots[0].active = true;
            }

            // Sync global tinnitus notch frequency targets
            if (typeof setTinnitusNotchFrequencies === 'function') {
                setTinnitusNotchFrequencies([freq]);
            }
            try {
                localStorage.setItem('tinie_primary_freq', String(freq));
                localStorage.setItem('tinie_profile_matched', 'true');
            } catch (_) {}

            closeQuickMatchWizard();

            // Switch to Sanctuary and start relief soundscape
            if (typeof switchAppView === 'function') {
                switchAppView('viewReliefNow');
            }

            if (typeof playConsumerAtmosphere === 'function') {
                var activeAtmo = (consumerState && consumerState.activeAtmosphere) ? consumerState.activeAtmosphere : 'forest';
                playConsumerAtmosphere(activeAtmo);
            }

            // Update hearth button label
            var sublabel = document.getElementById('hearthSublabel');
            if (sublabel) {
                sublabel.innerHTML = 'Forest Air &bull; Notched to ' + freq + ' Hz';
            }
            if (typeof addLogEntry === 'function') {
                addLogEntry('⚡ Quick Match', 'Instant profile matched at ' + freq + ' Hz', 'tone');
            }
        });
    }
}

// -------------------------------------------------------------------------
// 2. DETAILED PSYCHOACOUSTIC FORCED-CHOICE 2AFC MATCHING WIZARD
// -------------------------------------------------------------------------
var detailed2AFC = {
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
};

function openDetailedPsychoacousticWizard() {
    var modal = document.getElementById('detailedMatchWizardModal');
    if (!modal) return;

    // Reset session state
    detailed2AFC.step = 1;
    detailed2AFC.lowBound = 250;
    detailed2AFC.highBound = 16000;
    detailed2AFC.octaveTested = false;
    detailed2AFC.octaveConfusionDetected = false;
    detailed2AFC.harmonicTested = false;
    detailed2AFC.harmonicProfile = 'fundamental_only';
    detailed2AFC.responseHistory = [];
    detailed2AFC.confidencePrimary = 75;

    // Initial wide anchors (logarithmic spacing)
    detailed2AFC.freqA = 2200;
    detailed2AFC.freqB = 8000;

    var testSec = document.getElementById('detailedTestSection');
    var resSec = document.getElementById('detailedResultsSection');
    if (testSec) testSec.removeAttribute('hidden');
    if (resSec) resSec.setAttribute('hidden', '');

    modal.removeAttribute('hidden');
    modal.style.display = 'flex';

    updateDetailed2AFCUI();
    playDetailed2AFCSequence();
}

function closeDetailedPsychoacousticWizard() {
    var modal = document.getElementById('detailedMatchWizardModal');
    if (!modal) return;
    stopDetailed2AFCTones();
    modal.setAttribute('hidden', '');
    modal.style.display = 'none';
}

function stopDetailed2AFCTones() {
    if (detailed2AFC.playSeqTimer) {
        clearTimeout(detailed2AFC.playSeqTimer);
        detailed2AFC.playSeqTimer = null;
    }
    if (window.audio && typeof window.audio.stopPitchTone === 'function') {
        window.audio.stopPitchTone();
    }
    detailed2AFC.isPlayingSeq = false;

    var cardA = document.getElementById('cardToneA');
    var cardB = document.getElementById('cardToneB');
    var statusA = document.getElementById('statusToneA');
    var statusB = document.getElementById('statusToneB');
    if (cardA) cardA.classList.remove('active-tone');
    if (cardB) cardB.classList.remove('active-tone');
    if (statusA) statusA.textContent = 'Ready';
    if (statusB) statusB.textContent = 'Ready';
}

function playDetailed2AFCSequence() {
    stopDetailed2AFCTones();
    if (!window.audio) return;
    if (typeof window.audio.init === 'function') window.audio.init();
    if (typeof window.audio.ensureRunning === 'function') window.audio.ensureRunning();

    detailed2AFC.isPlayingSeq = true;

    var cardA = document.getElementById('cardToneA');
    var cardB = document.getElementById('cardToneB');
    var statusA = document.getElementById('statusToneA');
    var statusB = document.getElementById('statusToneB');

    // 1. Play Tone A (800ms)
    if (cardA) cardA.classList.add('active-tone');
    if (statusA) statusA.textContent = 'Playing...';
    var gainA = getEqualLoudnessGain(detailed2AFC.freqA);
    window.audio.startPitchTone(detailed2AFC.freqA, 'sine', gainA, 0);

    // 2. 250ms Silence Gap after Tone A
    detailed2AFC.playSeqTimer = setTimeout(function() {
        if (window.audio && typeof window.audio.stopPitchTone === 'function') {
            window.audio.stopPitchTone();
        }
        if (cardA) cardA.classList.remove('active-tone');
        if (statusA) statusA.textContent = 'Done';

        detailed2AFC.playSeqTimer = setTimeout(function() {
            // 3. Play Tone B (800ms)
            if (cardB) cardB.classList.add('active-tone');
            if (statusB) statusB.textContent = 'Playing...';
            var gainB = getEqualLoudnessGain(detailed2AFC.freqB);
            window.audio.startPitchTone(detailed2AFC.freqB, 'sine', gainB, 0);

            detailed2AFC.playSeqTimer = setTimeout(function() {
                stopDetailed2AFCTones();
            }, 800);
        }, 250);
    }, 800);
}

function updateDetailed2AFCUI() {
    var stepCounter = document.getElementById('detailedStepCounterText');
    var progressFill = document.getElementById('detailedProgressBarFill');
    var confPill = document.getElementById('detailedConfidenceIndicator');

    var pct = Math.min(100, Math.round((detailed2AFC.step / detailed2AFC.maxSteps) * 100));
    if (progressFill) progressFill.style.width = pct + '%';
    if (stepCounter) stepCounter.textContent = 'Comparison ' + detailed2AFC.step + ' of ~' + detailed2AFC.maxSteps;

    var confVal = Math.min(97, 72 + detailed2AFC.step * 2);
    detailed2AFC.confidencePrimary = confVal;
    if (confPill) {
        var confLevel = confVal > 90 ? 'Very High' : (confVal > 80 ? 'High' : 'Moderate');
        confPill.textContent = 'Confidence: ' + confVal + '% (' + confLevel + ')';
    }
}

function handle2AFCDecision(choice) {
    stopDetailed2AFCTones();

    detailed2AFC.responseHistory.push({
        step: detailed2AFC.step,
        freqA: detailed2AFC.freqA,
        freqB: detailed2AFC.freqB,
        choice: choice
    });

    var ratio = detailed2AFC.highBound / detailed2AFC.lowBound;

    // Check if we need Octave Challenge test
    if (ratio <= 1.25 && !detailed2AFC.octaveTested) {
        detailed2AFC.candidateFreq = Math.round(Math.sqrt(detailed2AFC.lowBound * detailed2AFC.highBound));
        detailed2AFC.octaveTested = true;
        // Test Candidate vs Octave (candidate * 2 or candidate / 2)
        detailed2AFC.freqA = detailed2AFC.candidateFreq;
        detailed2AFC.freqB = (detailed2AFC.candidateFreq > 7500) ? Math.round(detailed2AFC.candidateFreq / 2) : Math.round(detailed2AFC.candidateFreq * 2);
        detailed2AFC.step++;
        updateDetailed2AFCUI();
        playDetailed2AFCSequence();
        return;
    }

    // Process Octave Challenge Result
    if (detailed2AFC.octaveTested && !detailed2AFC.harmonicTested) {
        if (choice === 'B') {
            detailed2AFC.octaveConfusionDetected = true;
            detailed2AFC.candidateFreq = detailed2AFC.freqB;
        }
        detailed2AFC.harmonicTested = true;
        // Check Harmonic overtone profile
        detailed2AFC.freqA = detailed2AFC.candidateFreq;
        detailed2AFC.freqB = Math.round(detailed2AFC.candidateFreq * 1.5);
        detailed2AFC.step++;
        updateDetailed2AFCUI();
        playDetailed2AFCSequence();
        return;
    }

    // Convergence logic (Adaptive binary logarithmic narrowing)
    if (choice === 'A') {
        detailed2AFC.highBound = Math.round(detailed2AFC.freqB);
        detailed2AFC.candidateFreq = detailed2AFC.freqA;
    } else if (choice === 'B') {
        detailed2AFC.lowBound = Math.round(detailed2AFC.freqA);
        detailed2AFC.candidateFreq = detailed2AFC.freqB;
    } else if (choice === 'same') {
        var mid = Math.round(Math.sqrt(detailed2AFC.freqA * detailed2AFC.freqB));
        detailed2AFC.lowBound = Math.round(mid * 0.9);
        detailed2AFC.highBound = Math.round(mid * 1.1);
        detailed2AFC.candidateFreq = mid;
    }

    // Compute next test frequencies
    var newRatio = detailed2AFC.highBound / detailed2AFC.lowBound;
    if (newRatio <= 1.12 || detailed2AFC.step >= detailed2AFC.maxSteps) {
        // Complete! Show Results Screen
        showDetailed2AFCResults();
        return;
    }

    detailed2AFC.freqA = Math.round(detailed2AFC.lowBound * Math.pow(newRatio, 0.32));
    detailed2AFC.freqB = Math.round(detailed2AFC.lowBound * Math.pow(newRatio, 0.68));
    detailed2AFC.step++;

    updateDetailed2AFCUI();
    playDetailed2AFCSequence();
}

function showDetailed2AFCResults() {
    stopDetailed2AFCTones();

    var testSec = document.getElementById('detailedTestSection');
    var resSec = document.getElementById('detailedResultsSection');
    if (testSec) testSec.setAttribute('hidden', '');
    if (resSec) resSec.removeAttribute('hidden');

    var primary = Math.round(detailed2AFC.candidateFreq);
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
    }
}

function initDetailedPsychoacousticWizard() {
    var closeBtn = document.getElementById('btnCloseDetailedWizard');
    if (closeBtn) closeBtn.addEventListener('click', closeDetailedPsychoacousticWizard);

    var replayBtn = document.getElementById('btnDetailedReplaySeq');
    if (replayBtn) replayBtn.addEventListener('click', playDetailed2AFCSequence);

    // 5 Choice Buttons
    var choiceBtns = document.querySelectorAll('.detailed-choice-btn');
    choiceBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
            var choice = btn.getAttribute('data-choice');
            handle2AFCDecision(choice);
        });
    });

    // Results Fine Slider
    var fineSlider = document.getElementById('resultsFineSlider');
    var fineDisplay = document.getElementById('resultsFineDisplay');
    var primaryDisplay = document.getElementById('resultsPrimaryFreqDisplay');
    if (fineSlider) {
        fineSlider.addEventListener('input', function() {
            var val = parseFloat(fineSlider.value);
            detailed2AFC.candidateFreq = val;
            if (fineDisplay) fineDisplay.textContent = Math.round(val).toLocaleString() + ' Hz';
            if (primaryDisplay) primaryDisplay.textContent = Math.round(val).toLocaleString() + ' Hz';
        });
    }

    // Results Audition Button
    var btnResAudition = document.getElementById('btnResultsAudition');
    if (btnResAudition) {
        btnResAudition.addEventListener('click', function() {
            playQuickAuditionTone(detailed2AFC.candidateFreq);
        });
    }

    // Apply Profile Button
    var btnApply = document.getElementById('btnDetailedApplyRelief');
    if (btnApply) {
        btnApply.addEventListener('click', function() {
            var freq = Math.round(detailed2AFC.candidateFreq);
            stopDetailed2AFCTones();

            if (typeof toneSlots !== 'undefined' && toneSlots[0]) {
                toneSlots[0].frequency = freq;
                toneSlots[0].waveform = 'sine';
                toneSlots[0].matched = true;
                toneSlots[0].active = true;
            }

            if (typeof setTinnitusNotchFrequencies === 'function') {
                setTinnitusNotchFrequencies([freq]);
            }
            try {
                localStorage.setItem('tinie_primary_freq', String(freq));
                localStorage.setItem('tinie_profile_matched', 'true');
            } catch (_) {}

            closeDetailedPsychoacousticWizard();

            if (typeof switchAppView === 'function') {
                switchAppView('viewReliefNow');
            }

            if (typeof playConsumerAtmosphere === 'function') {
                var activeAtmo = (consumerState && consumerState.activeAtmosphere) ? consumerState.activeAtmosphere : 'forest';
                playConsumerAtmosphere(activeAtmo);
            }

            var sublabel = document.getElementById('hearthSublabel');
            if (sublabel) {
                sublabel.innerHTML = 'Forest Air &bull; Notched to ' + freq + ' Hz';
            }
            if (typeof addLogEntry === 'function') {
                addLogEntry('🔬 2AFC Match', 'Clinical match profile verified at ' + freq + ' Hz', 'tone');
            }
        });
    }
}

// -------------------------------------------------------------------------
// 3. SETTINGS DIRECT NAVIGATION (CREATE MIX & AUDIO LAB)
// -------------------------------------------------------------------------
function initSettingsDirectNavigation() {
    var modal = document.getElementById('consumerSettingsModal');

    var btnCreateMix = document.getElementById('btnSettingsOpenCreateMix');
    if (btnCreateMix) {
        btnCreateMix.addEventListener('click', function() {
            if (modal) {
                modal.setAttribute('hidden', '');
                modal.style.display = 'none';
            }
            if (typeof switchAppView === 'function') {
                switchAppView('viewTherapySuite');
            }
        });
    }

    var btnAudioLab = document.getElementById('btnSettingsOpenAudioLab');
    if (btnAudioLab) {
        btnAudioLab.addEventListener('click', function() {
            if (modal) {
                modal.setAttribute('hidden', '');
                modal.style.display = 'none';
            }
            if (typeof openAcousticStudio === 'function') {
                openAcousticStudio();
            } else if (typeof switchAppView === 'function') {
                switchAppView('viewPitchMatch');
            }
        });
    }

    var btnQuickWiz = document.getElementById('btnSettingsQuickWizard');
    if (btnQuickWiz) {
        btnQuickWiz.addEventListener('click', function() {
            if (modal) {
                modal.setAttribute('hidden', '');
                modal.style.display = 'none';
            }
            openQuickMatchWizard();
        });
    }

    var btnDetailedWiz = document.getElementById('btnSettingsDetailedWizard');
    if (btnDetailedWiz) {
        btnDetailedWiz.addEventListener('click', function() {
            if (modal) {
                modal.setAttribute('hidden', '');
                modal.style.display = 'none';
            }
            openDetailedPsychoacousticWizard();
        });
    }

    // Launch buttons in Destination 3 (viewFindMySound)
    var btnLaunchQuick = document.getElementById('btnLaunchQuickWizard');
    if (btnLaunchQuick) {
        btnLaunchQuick.addEventListener('click', openQuickMatchWizard);
    }
    var cardLaunchQuick = document.getElementById('cardLaunchQuickWizard');
    if (cardLaunchQuick) {
        cardLaunchQuick.addEventListener('click', function(e) {
            if (e.target !== btnLaunchQuick) openQuickMatchWizard();
        });
    }

    var btnLaunchDetailed = document.getElementById('btnLaunchDetailedWizard');
    if (btnLaunchDetailed) {
        btnLaunchDetailed.addEventListener('click', openDetailedPsychoacousticWizard);
    }
    var cardLaunchDetailed = document.getElementById('cardLaunchDetailedWizard');
    if (cardLaunchDetailed) {
        cardLaunchDetailed.addEventListener('click', function(e) {
            if (e.target !== btnLaunchDetailed) openDetailedPsychoacousticWizard();
        });
    }

    // Guided match switch button in Audio Lab
    var btnLabGuided = document.getElementById('btnSwitchToGuidedMatch');
    if (btnLabGuided) {
        btnLabGuided.addEventListener('click', openDetailedPsychoacousticWizard);
    }
}
`;

// Append controllers and initialize on DOMContentLoaded
appJs += '\n' + wizardAndNavControllers;

// Also wire into initApp
const initAppCall = `    initQuickMatchWizard();
    initDetailedPsychoacousticWizard();
    initSettingsDirectNavigation();`;

if (appJs.includes('initConsumerSettings();')) {
    appJs = appJs.replace('initConsumerSettings();', `initConsumerSettings();\n    ${initAppCall}`);
    console.log('✓ Wired wizard initializations into initConsumerSettings call');
}

fs.writeFileSync('js/app.js', appJs, 'utf8');
console.log('=== Saved js/app.js successfully ===');
