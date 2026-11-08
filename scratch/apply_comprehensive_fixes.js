const fs = require('fs');

let app = fs.readFileSync('js/app.js', 'utf8');

// 1. Fix getSelectedToneTargets: remove viewAudioLab
const oldTargetsTarget = "const isPitchView = typeof currentAppView !== 'undefined' && (currentAppView === 'viewFindMySound' || currentAppView === 'viewAudioLab');";
const newTargetsReplacement = "const isPitchView = typeof currentAppView !== 'undefined' && (currentAppView === 'viewFindMySound' || currentAppView === 'viewTonePitchMatch');";

if (app.includes(oldTargetsTarget)) {
    app = app.replace(oldTargetsTarget, newTargetsReplacement);
    console.log('Fixed getSelectedToneTargets');
} else {
    console.log('oldTargetsTarget not found directly, checking regex...');
    app = app.replace(/const isPitchView = typeof currentAppView !== 'undefined' && \(currentAppView === 'viewFindMySound' \|\| currentAppView === 'viewAudioLab'\);/, newTargetsReplacement);
}

// 2. OpenQuickMatchWizard: route to viewFindMySound
const quickMatchIdx = app.indexOf('function openQuickMatchWizard()');
if (quickMatchIdx !== -1) {
    const endQuickMatchIdx = app.indexOf('function openDetailedPsychoacousticWizard()', quickMatchIdx);
    if (endQuickMatchIdx !== -1) {
        const newQuickMatchCode = `function openQuickMatchWizard() {
    // Quick Match: Direct interactive slider + 1-tap lock-in on Find My Sound screen
    stopAllComfortAudio();
    if (typeof switchAppView === 'function') {
        switchAppView('viewFindMySound');
    }
    setTimeout(function() {
        var slider = document.getElementById('primaryToneFreq') || document.getElementById('freqSlider');
        if (slider) {
            slider.scrollIntoView({ behavior: 'smooth', block: 'center' });
            slider.focus();
        }
    }, 200);
}

`;
        app = app.substring(0, quickMatchIdx) + newQuickMatchCode + app.substring(endQuickMatchIdx);
        console.log('Replaced openQuickMatchWizard');
    }
}

// 3. Ensure startActiveHearthTrack stops CR therapy for any non-CR track
const hearthTrackIdx = app.indexOf('function startActiveHearthTrack()');
if (hearthTrackIdx !== -1) {
    const binCheckStr = "if (!isNewTrackBinaural && window.audio && typeof window.audio.stopBinaural === 'function') {";
    const binCheckIdx = app.indexOf(binCheckStr, hearthTrackIdx);
    if (binCheckIdx !== -1) {
        const closeBinBrace = app.indexOf('}', binCheckIdx + binCheckStr.length);
        const crGuardCode = `
    // If switching track away from Acoustic CR or preset, stop CR therapy
    var isNewTrackCR = false;
    if (track.type === 'preset' && track.presetKey === 'cr-neuromod') {
        isNewTrackCR = true;
    } else if (track.type === 'mix' && track.data) {
        var ms = track.data.settings || track.data;
        isNewTrackCR = !!(ms.masterCR || ms.masterTherapy || ms.crOn);
    }
    if ((!isNewTrackCR || !hasMatchedAtLeastOneTone()) && window.audio && typeof window.audio.stopCRTherapy === 'function') {
        try { window.audio.stopCRTherapy(); } catch (_) {}
        var crToggle = document.getElementById('masterTherapyToggle');
        if (crToggle) crToggle.checked = false;
    }`;
        app = app.substring(0, closeBinBrace + 1) + crGuardCode + app.substring(closeBinBrace + 1);
        console.log('Added CR guard to startActiveHearthTrack');
    }
}

// 4. In playAtmosphereWithNotch, ensure masterTherapyToggle.checked = false
const atmoIdx = app.indexOf('function playAtmosphereWithNotch(atmosphere) {');
if (atmoIdx !== -1) {
    const crStopStr = "if (window.audio && typeof window.audio.stopCRTherapy === 'function') {\n        window.audio.stopCRTherapy();\n    }";
    const crStopAlt = "if (window.audio && typeof window.audio.stopCRTherapy === 'function') {\r\n        window.audio.stopCRTherapy();\r\n    }";
    const repl = `if (window.audio && typeof window.audio.stopCRTherapy === 'function') {
        window.audio.stopCRTherapy();
    }
    var crToggle = document.getElementById('masterTherapyToggle');
    if (crToggle) crToggle.checked = false;`;
    if (app.includes(crStopStr)) {
        app = app.replace(crStopStr, repl);
        console.log('Updated playAtmosphereWithNotch with crToggle uncheck (LF)');
    } else if (app.includes(crStopAlt)) {
        app = app.replace(crStopAlt, repl);
        console.log('Updated playAtmosphereWithNotch with crToggle uncheck (CRLF)');
    }
}

// 5. In updateTherapyMix, ensure CR requires matched tone
const masterTherapyCheckStr = 'if (masterTherapyChecked) {';
let therapyMixIdx = app.indexOf('function updateTherapyMix()');
if (therapyMixIdx !== -1) {
    let checkIdx = app.indexOf(masterTherapyCheckStr, therapyMixIdx);
    if (checkIdx !== -1 && checkIdx < therapyMixIdx + 20000) {
        app = app.substring(0, checkIdx) + 'const hasMatchedToneForCR = hasMatchedAtLeastOneTone();\n        if (masterTherapyChecked && hasMatchedToneForCR) {' + app.substring(checkIdx + masterTherapyCheckStr.length);
        console.log('Added hasMatchedToneForCR guard to updateTherapyMix');
    }
}

// 6. In initMainVisualizerToggle, wire up quick collapse and header toggle buttons
const initVizToggleIdx = app.indexOf('function initMainVisualizerToggle() {');
if (initVizToggleIdx !== -1) {
    const closingBrace = app.indexOf('// Consumer Settings Controller', initVizToggleIdx);
    if (closingBrace !== -1) {
        const newInitVizCode = `function initMainVisualizerToggle() {
    var settingToggle = document.getElementById('toggleMainVisualizerSetting');

    if (settingToggle) {
        try {
            var savedPref = (
                localStorage.getItem('acutone_show_main_visualizer') === 'true' ||
                localStorage.getItem('tinie_show_main_visualizer') === 'true'
            );
            settingToggle.checked = savedPref;
        } catch (_) {
            settingToggle.checked = false;
        }

        settingToggle.addEventListener('change', function() {
            var isChecked = settingToggle.checked;
            try {
                localStorage.setItem('acutone_show_main_visualizer', isChecked ? 'true' : 'false');
                localStorage.setItem('tinie_show_main_visualizer', isChecked ? 'true' : 'false');
            } catch (_) {}
            updateVisualizerVisibility();
        });
    }

    // Quick Collapse button right on visualizer top bar: [✕ Hide]
    var btnCollapse = document.getElementById('btnQuickCollapseVisualizer');
    if (btnCollapse) {
        btnCollapse.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            try {
                localStorage.setItem('acutone_show_main_visualizer', 'false');
                localStorage.setItem('tinie_show_main_visualizer', 'false');
            } catch (_) {}
            if (settingToggle) settingToggle.checked = false;
            updateVisualizerVisibility();
        });
    }

    // 1-Click Header Toggle Button: [👁️ Visualizer]
    var btnHeaderToggle = document.getElementById('btnHeaderToggleVisualizer');
    if (btnHeaderToggle) {
        btnHeaderToggle.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            var currentlyOn = false;
            try {
                currentlyOn = (
                    localStorage.getItem('acutone_show_main_visualizer') === 'true' ||
                    localStorage.getItem('tinie_show_main_visualizer') === 'true'
                );
            } catch (_) {}
            var newState = !currentlyOn;
            try {
                localStorage.setItem('acutone_show_main_visualizer', newState ? 'true' : 'false');
                localStorage.setItem('tinie_show_main_visualizer', newState ? 'true' : 'false');
            } catch (_) {}
            if (settingToggle) settingToggle.checked = newState;
            updateVisualizerVisibility();
        });
    }

    // Apply visibility immediately based on active view and user settings (Default: OFF)
    updateVisualizerVisibility();
}

`;
        app = app.substring(0, initVizToggleIdx) + newInitVizCode + app.substring(closingBrace);
        console.log('Replaced initMainVisualizerToggle with quick collapse & header toggle');
    }
}

// 7. In btnDetailedApplyRelief, show reassuring toast
const applyReliefIdx = app.indexOf('btnDetailedApplyRelief');
if (applyReliefIdx !== -1) {
    const playAtmoStr = 'playConsumerAtmosphere(activeAtmo, true);';
    const atmoCallIdx = app.indexOf(playAtmoStr, applyReliefIdx);
    if (atmoCallIdx !== -1) {
        const toastCode = `\n            if (typeof showQuickFavToast === 'function') {
                showQuickFavToast('✨ Tuning Complete — Relief Active!', 'The hard part is over! Your custom notched soundscape is now running.');
            }`;
        app = app.substring(0, atmoCallIdx + playAtmoStr.length) + toastCode + app.substring(atmoCallIdx + playAtmoStr.length);
        console.log('Added reassuring completion toast to btnDetailedApplyRelief');
    }
}

fs.writeFileSync('js/app.js', app, 'utf8');
console.log('Wrote updated js/app.js successfully');
