const fs = require('fs');

const filePath = 'js/app.js';
let content = fs.readFileSync(filePath, 'utf8');

// 1. In initSuiteModuleButtons, add noiseToggleInput change listener
const suiteButtonsTarget = `    const crToggleInput = document.getElementById('masterTherapyToggle');
    if (crToggleInput) {`;

const suiteButtonsReplacement = `    const noiseToggleInput = document.getElementById('masterNoiseToggle');
    if (noiseToggleInput) {
        noiseToggleInput.addEventListener('change', () => {
            if (noiseToggleInput.checked) {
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
        });
    }

    const crToggleInput = document.getElementById('masterTherapyToggle');
    if (crToggleInput) {`;

if (!content.includes(suiteButtonsTarget)) {
    console.error('Could not find suiteButtonsTarget in app.js');
    process.exit(1);
}
content = content.replace(suiteButtonsTarget, suiteButtonsReplacement);

// 2. In selectHomeTrack, ensure infill is on
const selectTrackTarget = `    // Ensure Tailored Notch is ON
    const notchCheck = document.getElementById('notchEnabled');
    if (notchCheck && !notchCheck.checked) {
        notchCheck.checked = true;
    }
    syncNotchSwitchUI();`;

const selectTrackReplacement = `    // Ensure Tailored Notch is ON (if pitch matched)
    const notchCheck = document.getElementById('notchEnabled');
    if (notchCheck && !notchCheck.checked && (typeof hasMatchedAtLeastOneTone === 'function' && hasMatchedAtLeastOneTone())) {
        notchCheck.checked = true;
    }
    syncNotchSwitchUI();

    // Ensure Intelligent Infill is ON
    const infillSetting = document.getElementById('toggleIntelligentInfillSetting');
    if (infillSetting) infillSetting.checked = true;
    if (window.audio && typeof window.audio.setIntelligentInfill === 'function') {
        window.audio.setIntelligentInfill(true);
    }
    try {
        localStorage.setItem('acutone_intelligent_infill', 'true');
        localStorage.setItem('tinie_intelligent_infill', 'true');
    } catch (_) {}`;

if (!content.includes(selectTrackTarget)) {
    console.error('Could not find selectTrackTarget in app.js');
    process.exit(1);
}
content = content.replace(selectTrackTarget, selectTrackReplacement);

fs.writeFileSync(filePath, content, 'utf8');
console.log('Noise defaults (Notch on, Infill on) updated successfully.');
