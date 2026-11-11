const fs = require('fs');

const filePath = 'js/app.js';
let content = fs.readFileSync(filePath, 'utf8');

// =========================================================================
// 1. FIX hasMatchedAtLeastOneTone to strictly check toneSlots in memory
// =========================================================================
const hasMatchedIdx = content.indexOf('function hasMatchedAtLeastOneTone()');
if (hasMatchedIdx === -1) {
    console.error('Could not find function hasMatchedAtLeastOneTone in app.js');
    process.exit(1);
}
const endHasMatchedIdx = content.indexOf('let pendingPitchAction = null;', hasMatchedIdx);
if (endHasMatchedIdx === -1) {
    console.error('Could not find let pendingPitchAction = null; in app.js');
    process.exit(1);
}

const newHasMatched = `function hasMatchedAtLeastOneTone() {
    if (typeof toneSlots !== 'undefined' && Array.isArray(toneSlots)) {
        return toneSlots.some(function(t) {
            return t && t.matched === true && Number.isFinite(Number(t.frequency)) && Number(t.frequency) >= 20;
        });
    }
    return false;
}
`;

content = content.substring(0, hasMatchedIdx) + newHasMatched + '\n' + content.substring(endHasMatchedIdx);
console.log('1. hasMatchedAtLeastOneTone fixed.');

// =========================================================================
// 2. FIX removeMatchedTone
// =========================================================================
const removeMatchedIdx = content.indexOf('function removeMatchedTone(slotIndex)');
if (removeMatchedIdx === -1) {
    console.error('Could not find function removeMatchedTone in app.js');
    process.exit(1);
}
// Find the end of removeMatchedTone
const nextFuncIdx = content.indexOf('function getToneComponentMode()', removeMatchedIdx);
if (nextFuncIdx === -1) {
    console.error('Could not find function getToneComponentMode after removeMatchedTone');
    process.exit(1);
}

const newRemoveMatchedTone = `function removeMatchedTone(slotIndex) {
    if (slotIndex < 0 || slotIndex > 2) return;
    const tone = toneSlots[slotIndex];
    if (!tone) return;

    // 1. Strictly unmatch and deactivate this slot
    tone.matched = false;
    tone.active = false;

    // 2. Stop audio synthesis for this tone if playing
    if (window.audio) {
        if (slotIndex > 0 && typeof window.audio.stopHarmonic === 'function') {
            window.audio.stopHarmonic(\`manual-\${slotIndex + 1}\`);
        } else if (slotIndex === 0 && typeof window.audio.stopHarmonic === 'function') {
            window.audio.stopHarmonic('manual-1');
        }
    }

    // 3. Immediately hide the tab in UI
    const tabEl = document.getElementById(\`tabTone\${slotIndex}\`);
    if (tabEl) {
        tabEl.classList.remove('matched', 'active');
        tabEl.classList.add('is-hidden');
        tabEl.setAttribute('hidden', '');
        tabEl.style.setProperty('display', 'none', 'important');
        tabEl.setAttribute('aria-selected', 'false');
    }

    // 4. Check remaining matched tones
    const remainingMatched = toneSlots.filter(t => t && t.matched === true && Number.isFinite(Number(t.frequency)) && Number(t.frequency) >= 20);

    if (remainingMatched.length === 0) {
        // All tones deleted! Clean reset of profile
        primaryToneMatched = false;
        primaryToneState = toneSlots[0];
        additionalToneState = [];
        activeToneIndex = 0;

        if (typeof setPitchMatchingComplete === 'function') {
            setPitchMatchingComplete(false);
        }
        try {
            localStorage.removeItem('tinie_pitch_matched_complete');
            localStorage.removeItem('tinie_saved_pitch_matched');
            localStorage.removeItem('tinie_profile_matched');
            localStorage.removeItem('tinie_primary_freq');
            localStorage.removeItem('tinie_matched_tones');
            localStorage.setItem('tinie_tone_slots', JSON.stringify(toneSlots));
        } catch (_) {}

        // Drop audio engine notches immediately
        if (window.audio) {
            if (typeof window.audio.updateNotchFrequencies === 'function') {
                window.audio.updateNotchFrequencies([], 0.1667);
            }
            if (typeof window.audio.stopCRTherapy === 'function') {
                window.audio.stopCRTherapy();
            }
        }
    } else {
        // Some tones remain matched
        primaryToneMatched = true;
        primaryToneState = remainingMatched[0];
        additionalToneState = remainingMatched.slice(1);

        try {
            localStorage.setItem('tinie_primary_freq', String(Math.round(remainingMatched[0].frequency)));
            localStorage.setItem('tinie_matched_tones', JSON.stringify(remainingMatched.map(t => Math.round(t.frequency))));
            localStorage.setItem('tinie_profile_matched', 'true');
            localStorage.setItem('tinie_pitch_matched_complete', 'true');
            localStorage.setItem('tinie_tone_slots', JSON.stringify(toneSlots));
        } catch (_) {}

        // Update audio engine notches with only remaining matched frequencies
        if (window.audio && typeof window.audio.updateNotchFrequencies === 'function') {
            window.audio.updateNotchFrequencies(remainingMatched.map(t => Math.round(t.frequency)));
        }
    }

    addLogEntry(\`Removed \${tone.label}\`, \`\${Math.round(tone.frequency)} Hz removed from matched list\`, 'tone');

    // 5. Update next matching button state and editor
    syncNextToneMatchingState();

    // 6. Refresh UI components across pitch deck and home screen
    renderToneDeckTabs();
    renderMatchedTonesBox();
    syncPitchMatchedSummaryUI();
    syncNotchSwitchUI();
    if (typeof updateDashboardMetrics === 'function') updateDashboardMetrics();
    if (typeof updateProfileSummary === 'function') updateProfileSummary();
    if (typeof updateTherapyMix === 'function') updateTherapyMix();
    if (typeof updateHomeHeroStatus === 'function') updateHomeHeroStatus();

    if (typeof showQuickFavToast === 'function') {
        showQuickFavToast(\`Removed \${tone.label}\`, \`\${Math.round(tone.frequency)} Hz removed from therapy profile\`);
    }
}
`;

content = content.substring(0, removeMatchedIdx) + newRemoveMatchedTone + '\n' + content.substring(nextFuncIdx);
console.log('2. removeMatchedTone replaced successfully.');

// =========================================================================
// 3. FIX getSelectedToneTargets to NEVER include unmatched tones
// =========================================================================
const oldTargetsIdx = content.indexOf('function getSelectedToneTargets()');
if (oldTargetsIdx === -1) {
    console.error('Could not find function getSelectedToneTargets in app.js');
    process.exit(1);
}
const nextAfterTargets = content.indexOf('function getTinnitusNotchFrequencies()', oldTargetsIdx);
if (nextAfterTargets === -1) {
    console.error('Could not find function getTinnitusNotchFrequencies after getSelectedToneTargets');
    process.exit(1);
}

const newGetSelectedToneTargets = `function getSelectedToneTargets() {
    const isPitchView = typeof currentAppViewId !== 'undefined' && (currentAppViewId === 'viewFindMySound' || currentAppViewId === 'viewTonePitchMatch');
    const isAuditioning = Boolean(isAuditionPlaying || isContinuousPlaying);
    const allowPreview = isPitchView && isAuditioning;

    const matchedSlots = (Array.isArray(toneSlots) ? toneSlots : []).filter(t => t && t.matched === true && Number.isFinite(Number(t.frequency)) && Number(t.frequency) >= 20);

    if (matchedSlots.length === 0 && !allowPreview) {
        return [];
    }

    const targets = [];
    const seenFreqs = new Set();
    const mode = getToneComponentMode();
    const overtonesCheck = document.getElementById('overtonesEnabled');
    const isOvertonesMode = (mode === "overtones" || (overtonesCheck && overtonesCheck.checked));

    if (isOvertonesMode) {
        const baseSlot = toneSlots[0];
        if (baseSlot && (baseSlot.matched || allowPreview)) {
            const baseFreq = baseSlot.frequency;
            targets.push({ label: "TONE 1", frequency: baseFreq, color: "#00f0ff", pan: baseSlot.pan });
            seenFreqs.add(Math.round(baseFreq));
            [1, 2].forEach(index => {
                const ratioInput = document.querySelector(\`.otRatioInput[data-index="\${index}"]\`);
                const ratio = ratioInput ? parseFloat(ratioInput.value) : (index === 1 ? 1.25 : 1.5);
                const pan = parseFloat(document.querySelector(\`.otPan[data-index="\${index}"]\`)?.value) || 0;
                if (Number.isFinite(ratio) && ratio > 0) {
                    const otFreq = baseFreq * ratio;
                    const rounded = Math.round(otFreq);
                    if (!seenFreqs.has(rounded)) {
                        targets.push({
                            label: getHarmonicIntervalLabel(ratio, String(index)),
                            frequency: otFreq,
                            color: index === 1 ? "#fbbf24" : "#34d399",
                            pan
                        });
                        seenFreqs.add(rounded);
                    }
                }
            });
        }
    } else {
        // Independent Tones: ONLY include tones where matched === true
        toneSlots.forEach((slot, idx) => {
            if (!slot) return;
            const isMatch = Boolean(slot.matched && Number.isFinite(Number(slot.frequency)) && Number(slot.frequency) >= 20);
            const isAuditionCurrent = allowPreview && (activeToneIndex === idx);
            if (isMatch || isAuditionCurrent) {
                const rounded = Math.round(slot.frequency);
                if (!seenFreqs.has(rounded)) {
                    targets.push({
                        label: \`TONE \${idx + 1}\`,
                        frequency: slot.frequency,
                        color: idx === 0 ? "#00f0ff" : (idx === 1 ? "#fbbf24" : "#a78bfa"),
                        pan: slot.pan
                    });
                    seenFreqs.add(rounded);
                }
            }
        });
    }

    return targets;
}
`;

content = content.substring(0, oldTargetsIdx) + newGetSelectedToneTargets + '\n' + content.substring(nextAfterTargets);
console.log('3. getSelectedToneTargets replaced successfully.');

// =========================================================================
// 4. FIX getTinnitusNotchFrequencies
// =========================================================================
const notchFuncIdx = content.indexOf('function getTinnitusNotchFrequencies()');
if (notchFuncIdx === -1) {
    console.error('Could not find function getTinnitusNotchFrequencies in app.js');
    process.exit(1);
}
const nextAfterNotch = content.indexOf('function syncNotchFrequenciesAcrossApp()', notchFuncIdx);
if (nextAfterNotch === -1) {
    console.error('Could not find function syncNotchFrequenciesAcrossApp after getTinnitusNotchFrequencies');
    process.exit(1);
}

const newGetTinnitusNotchFrequencies = `function getTinnitusNotchFrequencies() {
    const isNotchOn = Boolean(document.getElementById('notchEnabled')?.checked);
    if (!isNotchOn) {
        return [];
    }

    const mode = getToneComponentMode();
    const overtonesCheck = document.getElementById('overtonesEnabled');
    const isOvertonesMode = (mode === "overtones" || (overtonesCheck && overtonesCheck.checked));

    const freqs = [];
    if (isOvertonesMode) {
        if (toneSlots[0] && toneSlots[0].matched && Number.isFinite(toneSlots[0].frequency) && toneSlots[0].frequency >= 20) {
            const baseFreq = toneSlots[0].frequency;
            freqs.push(Math.round(baseFreq));
            document.querySelectorAll('.otSlider').forEach(slider => {
                if (parseFloat(slider.value) > 0) {
                    const idx = slider.dataset.index;
                    const ratio = parseFloat(document.querySelector(\`.otRatioInput[data-index="\${idx}"]\`)?.value);
                    if (Number.isFinite(ratio) && ratio > 0) {
                        freqs.push(Math.round(baseFreq * ratio));
                    }
                }
            });
        }
    } else {
        (Array.isArray(toneSlots) ? toneSlots : []).forEach(slot => {
            if (slot && slot.matched && Number.isFinite(Number(slot.frequency)) && Number(slot.frequency) >= 20) {
                freqs.push(Math.round(Number(slot.frequency)));
            }
        });
    }

    return Array.from(new Set(freqs));
}
`;

content = content.substring(0, notchFuncIdx) + newGetTinnitusNotchFrequencies + '\n' + content.substring(nextAfterNotch);
console.log('4. getTinnitusNotchFrequencies replaced successfully.');

// =========================================================================
// 5. UPDATE updateHomeHeroStatus to show all matched pitches or overtone pitches
// =========================================================================
const updateHeroTarget = `function updateHomeHeroStatus(isPlayingExplicit) {`;
const updateHeroIdx = content.indexOf(updateHeroTarget);
if (updateHeroIdx === -1) {
    console.error('Could not find function updateHomeHeroStatus in app.js');
    process.exit(1);
}
const endHeroIdx = content.indexOf('window.updateHomeHeroStatus = updateHomeHeroStatus;', updateHeroIdx);
if (endHeroIdx === -1) {
    console.error('Could not find window.updateHomeHeroStatus assignment in app.js');
    process.exit(1);
}

const newUpdateHomeHeroStatus = `function updateHomeHeroStatus(isPlayingExplicit) {
    var titleEl = document.getElementById('homeActiveTrackTitle');
    var subtitleEl = document.getElementById('homeActiveTrackSubtitle');
    var dotEl = document.getElementById('homeStatusDot');
    var pillEl = document.getElementById('hearthPlayPill');
    var sleepLabel = document.getElementById('homeSleepTimerLabel');
    var sleepPill = document.getElementById('homeSleepTimerPill');
    var favCountEl = document.getElementById('homeFavsCount');

    // 1. Resolve playback state
    var isPlaying = (typeof isPlayingExplicit === 'boolean') ? isPlayingExplicit : Boolean(
        (typeof consumerState !== 'undefined' && consumerState && consumerState.isPlayingHearth) ||
        (document.getElementById('btnHearthRelief')?.classList.contains('playing')) ||
        (window.audio && (window.audio.isPlaying || window.audio.isTonePlaying || (window.audio.noiseGain && window.audio.noiseGain.gain.value > 0.001)))
    );

    // 2. Resolve Active Track Title
    var trackName = '';
    if (typeof consumerState !== 'undefined' && consumerState && consumerState.currentTrack && consumerState.currentTrack.name) {
        trackName = consumerState.currentTrack.name;
    } else {
        var noiseSelect = document.getElementById('noiseType');
        var opt = noiseSelect ? noiseSelect.options[noiseSelect.selectedIndex] : null;
        if (opt) {
            trackName = opt.textContent.replace(/^[^\\w\\s\\(\\)]+/, '').trim();
        }
    }
    if (!trackName) trackName = 'Cabin Rainfall Bed';
    if (titleEl) titleEl.textContent = trackName;

    // 3. Resolve Notch filter & matched pitches info (Support multiple matched pitches & overtones)
    var hasMatched = (typeof hasMatchedAtLeastOneTone === 'function') ? hasMatchedAtLeastOneTone() : false;
    var notchCheckbox = document.getElementById('notchEnabled');
    var isNotchOn = notchCheckbox ? Boolean(notchCheckbox.checked) : false;

    var notchText = '';
    if (hasMatched) {
        var mode = typeof getToneComponentMode === 'function' ? getToneComponentMode() : 'manual';
        var overtonesCheck = document.getElementById('overtonesEnabled');
        var isOvertones = (mode === 'overtones' || (overtonesCheck && overtonesCheck.checked));
        var matchedFreqs = [];

        if (isOvertones) {
            if (toneSlots[0] && toneSlots[0].matched && Number(toneSlots[0].frequency) >= 20) {
                matchedFreqs.push(Math.round(Number(toneSlots[0].frequency)));
                document.querySelectorAll('.otSlider').forEach(function(slider) {
                    if (parseFloat(slider.value) > 0) {
                        var idx = slider.dataset.index;
                        var ratio = parseFloat(document.querySelector('.otRatioInput[data-index="' + idx + '"]')?.value);
                        if (Number.isFinite(ratio) && ratio > 0) {
                            matchedFreqs.push(Math.round(toneSlots[0].frequency * ratio));
                        }
                    }
                });
            }
        } else {
            (Array.isArray(toneSlots) ? toneSlots : []).forEach(function(t) {
                if (t && t.matched === true && Number.isFinite(Number(t.frequency)) && Number(t.frequency) >= 20) {
                    matchedFreqs.push(Math.round(Number(t.frequency)));
                }
            });
        }

        if (matchedFreqs.length === 0) {
            var storedFreq = parseFloat(localStorage.getItem('tinie_primary_freq'));
            if (storedFreq > 0) matchedFreqs.push(Math.round(storedFreq));
        }

        var freqListStr = matchedFreqs.map(function(f) { return Math.round(f).toLocaleString() + ' Hz'; }).join(', ');
        if (!freqListStr) freqListStr = '950 Hz';

        if (isNotchOn) {
            notchText = freqListStr + ' notch active';
        } else {
            notchText = freqListStr + ' (notch off)';
        }
    } else {
        notchText = 'Match pitch to activate notch';
    }

    // 4. Resolve Sleep timer info
    var timerMins = (typeof consumerState !== 'undefined' && consumerState && consumerState.sleepTimerMinutes) ? consumerState.sleepTimerMinutes : 0;
    if (!timerMins) {
        var sleepSelect = document.getElementById('sleepTimerSelect');
        if (sleepSelect && sleepSelect.value && sleepSelect.value !== 'off') {
            timerMins = parseInt(sleepSelect.value, 10) || 0;
        }
    }

    var timerText = '';
    if (timerMins > 0) {
        timerText = 'stops in ' + timerMins + ' min';
    }

    // 5. Assemble Subtitle: "Playing • 950 Hz, 4,000 Hz notch active • stops in 45 min"
    var playStatus = isPlaying ? 'Playing' : 'Ready';
    var subParts = [playStatus, notchText];
    if (timerText) subParts.push(timerText);
    if (subtitleEl) subtitleEl.textContent = subParts.join(' • ');

    // 6. Dot status
    if (dotEl) dotEl.classList.toggle('active', isPlaying);

    // 7. Play/Pause Pill on Lens
    if (pillEl) {
        pillEl.textContent = isPlaying ? '⏸ PAUSE' : '▶ PLAY';
    }

    // 8. Sleep Shortcut Pill
    if (sleepLabel) {
        sleepLabel.textContent = (timerMins > 0 ? (timerMins + ' min') : '45 min');
    }
    if (sleepPill) {
        sleepPill.classList.toggle('timer-active', timerMins > 0);
    }

    // 9. Favs count
    if (favCountEl && typeof getAllSavedMixes === 'function') {
        var count = getAllSavedMixes().length;
        favCountEl.textContent = count + ' saved ▾';
    }
}
`;

content = content.substring(0, updateHeroIdx) + newUpdateHomeHeroStatus + '\n' + content.substring(endHeroIdx);
console.log('5. updateHomeHeroStatus updated with multi-tone & overtone support.');

// =========================================================================
// 6. Noise default when turned on: Notch ON, Infill ON
// =========================================================================
const applyModuleTarget = `    // Ensure CR Therapy defaults to Single Tone, 3:2, 1.5Hz, Steady Tone (STD) when turned on freshly
    if (toggle.id === 'masterTherapyToggle') {`;

const applyModuleReplacement = `    // Noise default when turned on: Notch ON, Infill ON
    if (toggle.id === 'masterNoiseToggle') {
        const hasMatched = typeof hasMatchedAtLeastOneTone === 'function' ? hasMatchedAtLeastOneTone() : false;
        const notchCheck = document.getElementById('notchEnabled');
        if (notchCheck && hasMatched) {
            notchCheck.checked = true;
            if (typeof syncNotchSwitchUI === 'function') syncNotchSwitchUI();
        }
        const infillSetting = document.getElementById('toggleIntelligentInfillSetting');
        if (infillSetting) infillSetting.checked = true;
        if (window.audio && typeof window.audio.setIntelligentInfill === 'function') {
            window.audio.setIntelligentInfill(true);
        }
        try {
            localStorage.setItem('acutone_intelligent_infill', 'true');
            localStorage.setItem('tinie_intelligent_infill', 'true');
        } catch (_) {}
    }

    // Ensure CR Therapy defaults to Single Tone, 3:2, 1.5Hz, Steady Tone (STD) when turned on freshly
    if (toggle.id === 'masterTherapyToggle') {`;

if (!content.includes(applyModuleTarget)) {
    console.error('Could not find applyModuleTarget in app.js');
    process.exit(1);
}
content = content.replace(applyModuleTarget, applyModuleReplacement);
console.log('6. applyModuleTurnOn updated for Notch & Infill default ON.');

fs.writeFileSync(filePath, content, 'utf8');
console.log('js/app.js updated successfully.');
