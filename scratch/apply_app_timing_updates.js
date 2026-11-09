const fs = require('fs');

let src = fs.readFileSync('js/app.js', 'utf8');

// 1. getCRDurationSettings
const targetGetCR = `function getCRDurationSettings() {
    const preset = document.getElementById('crDurationPreset')?.value;
    if (preset === 'clinical-tass') {
        return {
            mode: 'clinical-tass',
            preset: 'clinical-tass',
            fixed: 0.15,
            min: 0.15,
            max: 0.15
        };
    }
    const mode = document.querySelector('input[name="durationMode"]:checked')?.value ||
                 document.querySelector('.cr-dur-mode-btn.active')?.dataset.mode || "fixed";
    return {
        mode,
        preset: preset || 'fixed-2.0',
        fixed: parseFloat(document.getElementById('fixedDuration')?.value || 2),
        min: parseFloat(document.getElementById('randomDurationMin')?.value || 0.5),
        max: parseFloat(document.getElementById('randomDurationMax')?.value || 2.5)
    };
}`;

const replGetCR = `function getCRDurationSettings() {
    let preset = document.getElementById('crDurationPreset')?.value || '1.5hz';
    if (preset === 'clinical-tass' || preset === 'fixed-2.0') preset = '1.5hz';
    else if (preset === 'fixed-0.12') preset = '2.0hz';
    else if (preset === 'fixed-0.5') preset = '0.5hz';
    else if (preset === 'fixed-1.0') preset = '1.0hz';
    else if (preset === 'fixed-3.0') preset = '0.25hz';
    else if (preset.startsWith('random-')) preset = 'random';

    const threeTwoBtn = document.getElementById('btnToggleCRThreeTwo');
    const threeTwoEnabled = threeTwoBtn ? threeTwoBtn.classList.contains('active') : true;
    const mode = preset === 'random' ? 'random' : 'fixed';

    return {
        mode,
        preset,
        hz: preset,
        threeTwoEnabled,
        fixed: parseFloat(document.getElementById('fixedDuration')?.value || 0.15),
        min: parseFloat(document.getElementById('randomDurationMin')?.value || 0.5),
        max: parseFloat(document.getElementById('randomDurationMax')?.value || 2.5)
    };
}`;

if (!src.includes(targetGetCR)) throw new Error('targetGetCR not found');
src = src.replace(targetGetCR, replGetCR);

// 2. Wire dropdown and 3:2 toggle button in suite listener setup
const targetListeners = `    // Modern Dropdown Preset Selector
    const presetSelect = document.getElementById('crDurationPreset');
    if (presetSelect) {
        presetSelect.addEventListener('change', () => {
            const val = presetSelect.value;
            if (val === 'clinical-tass') {
                if (fixedRadio) fixedRadio.checked = true;
                const fixedInput = document.getElementById('fixedDuration');
                if (fixedInput) fixedInput.value = 0.15;
            } else if (val.startsWith('fixed-')) {
                const sec = parseFloat(val.replace('fixed-', ''));
                if (fixedRadio) fixedRadio.checked = true;
                const fixedInput = document.getElementById('fixedDuration');
                if (fixedInput) fixedInput.value = sec;
            } else if (val.startsWith('random-')) {
                const parts = val.replace('random-', '').split('-');
                if (randRadio) randRadio.checked = true;
                const minInput = document.getElementById('randomDurationMin');
                const maxInput = document.getElementById('randomDurationMax');
                if (minInput && parts[0]) minInput.value = parts[0];
                if (maxInput && parts[1]) maxInput.value = parts[1];
            } else if (val === 'custom') {
                const customPanel = document.getElementById('crCustomTimingPanel');
                if (customPanel) {
                    customPanel.style.display = 'block';
                    customPanel.hidden = false;
                }
            }
            syncDurationControls();
            updateTherapyMix();
        });
    }`;

const replListeners = `    // Modern Dropdown Preset Selector
    const presetSelect = document.getElementById('crDurationPreset');
    if (presetSelect) {
        presetSelect.addEventListener('change', () => {
            const val = presetSelect.value;
            const customPanel = document.getElementById('crCustomTimingPanel');
            if (val === 'custom') {
                if (customPanel) {
                    customPanel.style.display = 'block';
                    customPanel.hidden = false;
                }
            } else {
                if (customPanel) {
                    customPanel.style.display = 'none';
                    customPanel.hidden = true;
                }
            }
            if (typeof syncDurationControls === 'function') syncDurationControls();
            if (typeof updateTherapyMix === 'function') updateTherapyMix();
        });
    }

    // Acoustic CR 3:2 Ratio Toggle Button
    const threeTwoBtn = document.getElementById('btnToggleCRThreeTwo');
    const threeTwoText = document.getElementById('btnToggleCRThreeTwoText');
    if (threeTwoBtn) {
        threeTwoBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const willBeActive = !threeTwoBtn.classList.contains('active');
            threeTwoBtn.classList.toggle('active', willBeActive);
            if (threeTwoText) {
                threeTwoText.textContent = willBeActive
                    ? '3:2 Ratio: ON (3 ON : 2 Pause)'
                    : '3:2 Ratio: OFF (Continuous)';
            }
            if (typeof updateTherapyMix === 'function') {
                updateTherapyMix();
            }
        });
    }`;

if (!src.includes(targetListeners)) throw new Error('targetListeners not found');
src = src.replace(targetListeners, replListeners);

// 3. syncDurationControls
const targetSync = `    // Sync dropdown preset selection
    const presetSelect = document.getElementById('crDurationPreset');
    if (presetSelect) {
        if (presetSelect.value === 'clinical-tass') {
            // Keep clinical-tass preset selected
        } else if (!isRandom) {
            const fixedVal = parseFloat(document.getElementById('fixedDuration')?.value || 2);
            if (Math.abs(fixedVal - 2.0) < 0.01) presetSelect.value = 'fixed-2.0';
            else if (Math.abs(fixedVal - 0.12) < 0.01) presetSelect.value = 'fixed-0.12';
            else if (Math.abs(fixedVal - 0.5) < 0.01) presetSelect.value = 'fixed-0.5';
            else if (Math.abs(fixedVal - 1.0) < 0.01) presetSelect.value = 'fixed-1.0';
            else if (Math.abs(fixedVal - 3.0) < 0.01) presetSelect.value = 'fixed-3.0';
            else presetSelect.value = 'custom';
        } else {
            const randMin = parseFloat(document.getElementById('randomDurationMin')?.value || 0.5);
            const randMax = parseFloat(document.getElementById('randomDurationMax')?.value || 2.5);
            if (Math.abs(randMin - 0.5) < 0.01 && Math.abs(randMax - 2.5) < 0.01) presetSelect.value = 'random-0.5-2.5';
            else if (Math.abs(randMin - 0.12) < 0.01 && Math.abs(randMax - 0.5) < 0.01) presetSelect.value = 'random-0.12-0.5';
            else if (Math.abs(randMin - 1.0) < 0.01 && Math.abs(randMax - 4.0) < 0.01) presetSelect.value = 'random-1.0-4.0';
            else presetSelect.value = 'custom';
        }
        const customPanel = document.getElementById('crCustomTimingPanel');
        if (customPanel) {
            customPanel.style.display = presetSelect.value === 'custom' ? 'block' : 'none';
            customPanel.hidden = presetSelect.value !== 'custom';
        }
    }`;

const replSync = `    // Sync dropdown preset selection
    const presetSelect = document.getElementById('crDurationPreset');
    if (presetSelect) {
        const customPanel = document.getElementById('crCustomTimingPanel');
        if (customPanel) {
            customPanel.style.display = presetSelect.value === 'custom' ? 'block' : 'none';
            customPanel.hidden = presetSelect.value !== 'custom';
        }
    }`;

if (!src.includes(targetSync)) throw new Error('targetSync not found');
src = src.replace(targetSync, replSync);

// 4. In playRawMixLayers, support standardized Hz timing and 3:2 ratio
const targetPlayRaw = `        var durationSettings = {
            mode: durMode,
            fixed: Number.isFinite(fixedVal) ? fixedVal : 2.0,
            min: Number.isFinite(minVal) ? minVal : 0.5,
            max: Number.isFinite(maxVal) ? maxVal : 2.5
        };`;

const replPlayRaw = `        var crPreset = settings.crDurationPreset || settings.crHzRate || '1.5hz';
        if (crPreset === 'clinical-tass' || crPreset === 'fixed-2.0') crPreset = '1.5hz';
        var isThreeTwo = (settings.crThreeTwo !== undefined) ? !!settings.crThreeTwo : ((settings.threeTwoEnabled !== undefined) ? !!settings.threeTwoEnabled : true);

        var durationSettings = {
            mode: durMode,
            preset: crPreset,
            hz: crPreset,
            threeTwoEnabled: isThreeTwo,
            fixed: Number.isFinite(fixedVal) ? fixedVal : 0.15,
            min: Number.isFinite(minVal) ? minVal : 0.5,
            max: Number.isFinite(maxVal) ? maxVal : 2.5
        };`;

if (!src.includes(targetPlayRaw)) throw new Error('targetPlayRaw not found');
src = src.replace(targetPlayRaw, replPlayRaw);

fs.writeFileSync('js/app.js', src, 'utf8');
console.log('Successfully updated js/app.js with 3:2 ratio button and standardized Hz timing!');
