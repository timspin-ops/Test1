const fs = require('fs');

let code = fs.readFileSync('js/app.js', 'utf8');

// 1. Update renderToneDeckTabs
const oldRenderStart = code.indexOf('function renderToneDeckTabs() {');
const oldRenderEnd = code.indexOf('function showMatchButton(text) {');

if (oldRenderStart === -1 || oldRenderEnd === -1) {
    console.error('Could not find renderToneDeckTabs');
    process.exit(1);
}

const newRender = `function renderToneDeckTabs() {
    const isOvertonesMode = (typeof getToneComponentMode === 'function' && getToneComponentMode() === 'overtones');

    // Tab 0: Tone 1 (Primary)
    const tab0 = document.getElementById('tabTone0');
    const badge0 = document.getElementById('tabToneBadge0');
    const title0 = document.getElementById('tabToneTitle0');
    const sub0 = document.getElementById('tabToneSub0');
    const status0 = document.getElementById('tabToneStatus0');
    if (tab0) {
        tab0.classList.toggle('active', activeToneIndex === 0);
        tab0.classList.toggle('matched', toneSlots[0].matched);
        tab0.setAttribute('aria-selected', String(activeToneIndex === 0));
        if (title0) title0.textContent = 'Tone 1';
        if (sub0) {
            sub0.textContent = toneSlots[0].matched
                ? \`\${Math.round(toneSlots[0].frequency).toLocaleString()} Hz\`
                : 'Not matched yet';
        }
        if (status0) status0.textContent = toneSlots[0].matched ? '✓' : '';
        if (badge0) badge0.textContent = '1';
    }

    // Tab 1: Tone 2
    const tab1 = document.getElementById('tabTone1');
    const badge1 = document.getElementById('tabToneBadge1');
    const title1 = document.getElementById('tabToneTitle1');
    const sub1 = document.getElementById('tabToneSub1');
    const status1 = document.getElementById('tabToneStatus1');
    const removeX1 = tab1 ? tab1.querySelector('.tab-tone-remove-x') : null;
    if (tab1) {
        if (isOvertonesMode) {
            tab1.style.display = 'none';
        } else {
            tab1.style.display = '';
            const isMatched = toneSlots[1].matched;
            const isActive = toneSlots[1].active;
            tab1.classList.toggle('active', activeToneIndex === 1);
            tab1.classList.toggle('matched', isMatched);
            tab1.classList.toggle('is-add', !isMatched && !isActive);
            tab1.classList.remove('is-disabled');
            tab1.disabled = false;
            tab1.setAttribute('aria-selected', String(activeToneIndex === 1));
            if (badge1) badge1.textContent = '2';
            if (title1) title1.textContent = isMatched ? 'Tone 2' : (isActive ? 'Tone 2' : '+ Tone 2');
            if (sub1) {
                sub1.textContent = isMatched
                    ? \`\${Math.round(toneSlots[1].frequency).toLocaleString()} Hz\`
                    : (isActive ? \`\${Math.round(toneSlots[1].frequency).toLocaleString()} Hz\` : '+ Add');
            }
            if (status1) status1.textContent = isMatched ? '✓' : '';
            if (removeX1) removeX1.style.display = (isMatched || isActive) ? 'inline-flex' : 'none';
        }
    }

    // Tab 2: Tone 3
    const tab2 = document.getElementById('tabTone2');
    const badge2 = document.getElementById('tabToneBadge2');
    const title2 = document.getElementById('tabToneTitle2');
    const sub2 = document.getElementById('tabToneSub2');
    const status2 = document.getElementById('tabToneStatus2');
    const removeX2 = tab2 ? tab2.querySelector('.tab-tone-remove-x') : null;
    if (tab2) {
        if (isOvertonesMode) {
            tab2.style.display = 'none';
        } else {
            tab2.style.display = '';
            const isMatched = toneSlots[2].matched;
            const isActive = toneSlots[2].active;
            tab2.classList.toggle('active', activeToneIndex === 2);
            tab2.classList.toggle('matched', isMatched);
            tab2.classList.toggle('is-add', !isMatched && !isActive);
            tab2.classList.remove('is-disabled');
            tab2.disabled = false;
            tab2.setAttribute('aria-selected', String(activeToneIndex === 2));
            if (badge2) badge2.textContent = '3';
            if (title2) title2.textContent = isMatched ? 'Tone 3' : (isActive ? 'Tone 3' : '+ Tone 3');
            if (sub2) {
                sub2.textContent = isMatched
                    ? \`\${Math.round(toneSlots[2].frequency).toLocaleString()} Hz\`
                    : (isActive ? \`\${Math.round(toneSlots[2].frequency).toLocaleString()} Hz\` : '+ Add');
            }
            if (status2) status2.textContent = isMatched ? '✓' : '';
            if (removeX2) removeX2.style.display = (isMatched || isActive) ? 'inline-flex' : 'none';
        }
    }

    // Header Remove Tone Pill is hidden/removed
    const removeSlotBtn = document.getElementById('removeSlotBtn');
    if (removeSlotBtn) {
        removeSlotBtn.style.display = 'none';
    }
}

`;

code = code.slice(0, oldRenderStart) + newRender + code.slice(oldRenderEnd);

// 2. Update getSelectedToneTargets
const oldTargetsStart = code.indexOf('function getSelectedToneTargets() {');
const oldTargetsEnd = code.indexOf('function getTinnitusNotchFrequencies() {');

if (oldTargetsStart === -1 || oldTargetsEnd === -1) {
    console.error('Could not find getSelectedToneTargets');
    process.exit(1);
}

const newTargets = `function getSelectedToneTargets() {
    const baseFreq = toneSlots[0].frequency;
    const targets = [{ label: "TONE 1", frequency: baseFreq, color: "#00f0ff", pan: toneSlots[0].pan }];
    const seenFreqs = new Set([Math.round(baseFreq)]);
    const mode = getToneComponentMode();
    const overtonesCheck = document.getElementById('overtonesEnabled');
    const isOvertonesMode = (mode === "overtones" || (overtonesCheck && overtonesCheck.checked));

    if (isOvertonesMode) {
        // Strictly Harmonic Overtones derived from Tone 1 ONLY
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
    } else {
        // Independent Tones: include matched multi-tones Tone 2 & Tone 3
        if (toneSlots[1] && (toneSlots[1].matched || (toneSlots[1].active && toneSlots[1].volume > 0))) {
            const rounded = Math.round(toneSlots[1].frequency);
            if (!seenFreqs.has(rounded)) {
                targets.push({
                    label: "TONE 2",
                    frequency: toneSlots[1].frequency,
                    color: "#fbbf24",
                    pan: toneSlots[1].pan
                });
                seenFreqs.add(rounded);
            }
        }
        if (toneSlots[2] && (toneSlots[2].matched || (toneSlots[2].active && toneSlots[2].volume > 0))) {
            const rounded = Math.round(toneSlots[2].frequency);
            if (!seenFreqs.has(rounded)) {
                targets.push({
                    label: "TONE 3",
                    frequency: toneSlots[2].frequency,
                    color: "#a78bfa",
                    pan: toneSlots[2].pan
                });
                seenFreqs.add(rounded);
            }
        }
    }

    return targets;
}

`;

code = code.slice(0, oldTargetsStart) + newTargets + code.slice(oldTargetsEnd);

// 3. Update getTinnitusNotchFrequencies
const oldNotchStart = code.indexOf('function getTinnitusNotchFrequencies() {');
const oldNotchEnd = code.indexOf('function syncNotchFrequenciesAcrossApp() {');

if (oldNotchStart === -1 || oldNotchEnd === -1) {
    console.error('Could not find getTinnitusNotchFrequencies');
    process.exit(1);
}

const newNotch = `function getTinnitusNotchFrequencies() {
    const freqs = [];
    if (!toneSlots[0].matched) {
        // Zero tones matched: return empty list so audio engine does not notch any ghost/unmatched tone
        return [];
    }

    if (Number.isFinite(toneSlots[0].frequency) && toneSlots[0].frequency >= 20) {
        freqs.push(Math.round(toneSlots[0].frequency));
    }

    const mode = getToneComponentMode();
    const overtonesCheck = document.getElementById('overtonesEnabled');
    const isOvertonesMode = (mode === "overtones" || (overtonesCheck && overtonesCheck.checked));

    if (isOvertonesMode) {
        const baseFreq = toneSlots[0].frequency;
        document.querySelectorAll('.otSlider').forEach(slider => {
            if (parseFloat(slider.value) > 0) {
                const idx = slider.dataset.index;
                const ratio = parseFloat(document.querySelector(\`.otRatioInput[data-index="\${idx}"]\`)?.value);
                if (Number.isFinite(ratio) && ratio > 0) {
                    freqs.push(Math.round(baseFreq * ratio));
                }
            }
        });
    } else {
        if (toneSlots[1] && toneSlots[1].matched && Number.isFinite(toneSlots[1].frequency) && toneSlots[1].frequency >= 20) {
            freqs.push(Math.round(toneSlots[1].frequency));
        }
        if (toneSlots[2] && toneSlots[2].matched && Number.isFinite(toneSlots[2].frequency) && toneSlots[2].frequency >= 20) {
            freqs.push(Math.round(toneSlots[2].frequency));
        }
    }

    return Array.from(new Set(freqs));
}

`;

code = code.slice(0, oldNotchStart) + newNotch + code.slice(oldNotchEnd);

// 4. Update syncToneMode toggle button label
code = code.replace(
    `toggleHarmonicLabel.textContent = isOvertones ? 'Choose Independent Tones' : 'Harmonic Tones';`,
    `toggleHarmonicLabel.textContent = isOvertones ? 'Overtones (ON)' : 'Overtones';`
);

// 5. Update matchToneBtn event listener
const matchClickStart = code.indexOf("document.getElementById('matchToneBtn')?.addEventListener('click'");
const matchClickEnd = code.indexOf("// Remove Tone Pill in Fine-Tuner Deck Header");

if (matchClickStart === -1 || matchClickEnd === -1) {
    console.error('Could not find matchToneBtn listener');
    process.exit(1);
}

const newMatchClick = `document.getElementById('matchToneBtn')?.addEventListener('click', () => {
    updateActiveToneFromEditor();
    const tone = toneSlots[activeToneIndex];
    const wasAlreadyMatched = tone.matched;
    tone.matched = true;
    tone.active = true;
    primaryToneMatched = toneSlots[0].matched;
    primaryToneState = toneSlots[0];
    additionalToneState = toneSlots.slice(1).filter(t => t.active);

    audio.init();
    const panStr = tone.pan === -1 ? 'Left' : tone.pan === 1 ? 'Right' : 'Center';
    addLogEntry(\`🎯 \${wasAlreadyMatched ? 'Updated' : 'Matched'} \${tone.label}\`, \`\${Math.round(tone.frequency)} Hz (\${tone.waveform}, \${panStr})\`, 'tone');

    if (typeof saveToneSlotsToStorage === 'function') {
        saveToneSlotsToStorage();
    }
    renderMatchedTonesBox();
    renderToneDeckTabs();
    updateTherapyMix();
    if (typeof syncNotchFrequenciesAcrossApp === 'function') {
        syncNotchFrequenciesAcrossApp();
    }

    setPitchMatchingComplete(true);

    const isOvertones = (typeof getToneComponentMode === 'function' && getToneComponentMode() === 'overtones');

    if (isOvertones) {
        showQuickFavToast(\`✓ \${tone.label} Matched!\`, \`\${Math.round(tone.frequency).toLocaleString()} Hz saved · Harmonic Overtones Active\`);
        showMatchButton(\`✓ Update \${tone.label}\`);
    } else if (activeToneIndex === 0) {
        // Matched Tone 1: advance to Tone 2
        showQuickFavToast(\`✓ Tone 1 Matched!\`, \`\${Math.round(tone.frequency).toLocaleString()} Hz saved · Ready for Tone 2\`);
        loadToneIntoEditor(1);
        showMatchButton("🎯 Match Tone 2");
    } else if (activeToneIndex === 1) {
        // Matched Tone 2: advance to Tone 3
        showQuickFavToast(\`✓ Tone 2 Matched!\`, \`\${Math.round(tone.frequency).toLocaleString()} Hz saved · Ready for Tone 3\`);
        loadToneIntoEditor(2);
        showMatchButton("🎯 Match Tone 3");
    } else {
        // Matched Tone 3
        showQuickFavToast(\`✓ All 3 Tones Matched!\`, \`Tones 1, 2, 3 locked into therapy profile\`);
        showMatchButton(\`✓ All 3 Tones Matched\`);
    }

    const doneBtn = document.getElementById('btnDonePitchMatch');
    if (doneBtn) doneBtn.style.display = 'inline-flex';
});

`;

code = code.slice(0, matchClickStart) + newMatchClick + code.slice(matchClickEnd);

// 6. Update syncNotchFrequenciesAcrossApp Now Playing pill for multiple tones
code = code.replace(
    `notchPill.textContent = '🎯 ' + Math.round(targets[0]).toLocaleString() + ' Hz Notched';`,
    `notchPill.textContent = targets.length === 1
                    ? '🎯 ' + Math.round(targets[0]).toLocaleString() + ' Hz Notched'
                    : '🎯 ' + targets.map(function(f) { return Math.round(f).toLocaleString() + ' Hz'; }).join(' + ') + ' Notched';`
);

fs.writeFileSync('js/app.js', code, 'utf8');
console.log('Successfully updated js/app.js!');
