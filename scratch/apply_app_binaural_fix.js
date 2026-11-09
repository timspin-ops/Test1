const fs = require('fs');

let src = fs.readFileSync('js/app.js', 'utf8');

// 1. In switchAppView, capture prevAppViewId and skip prepareStudioFromCurrentPlayback when returning from studio subviews
const target1 = `        if (isBack) {
            if (appViewHistory.length > 1 && appViewHistory[appViewHistory.length - 1] === currentAppViewId) {
                appViewHistory.pop();
            }
        } else {
            if (currentAppViewId !== viewId) {
                appViewHistory.push(viewId);
            }
        }
        currentAppViewId = viewId;
        try { if (typeof updateIOSTabBarActiveState === "function") updateIOSTabBarActiveState(viewId); } catch(_) {}

        // View-specific body classes for dock styling & screen breathing room
        if (document.body && document.body.classList) {
            document.body.classList.toggle('in-relief-journeys', viewId === 'viewInstantRelief');
            document.body.classList.toggle('in-therapy-suite', viewId === 'viewTherapySuite' || viewId === 'viewNoise' || viewId === 'viewCR' || viewId === 'viewBinaural');
            document.body.classList.toggle('in-pitch-match', viewId === 'viewPitchMatch');
        }

        if (viewId === 'viewTherapySuite') {
            if (typeof syncStudioWithCurrentPlayback === 'function') {
                prepareStudioFromCurrentPlayback();
            }
        }`;

const repl1 = `        const prevAppViewId = currentAppViewId;
        if (isBack) {
            if (appViewHistory.length > 1 && appViewHistory[appViewHistory.length - 1] === currentAppViewId) {
                appViewHistory.pop();
            }
        } else {
            if (currentAppViewId !== viewId) {
                appViewHistory.push(viewId);
            }
        }
        currentAppViewId = viewId;
        try { if (typeof updateIOSTabBarActiveState === "function") updateIOSTabBarActiveState(viewId); } catch(_) {}

        // View-specific body classes for dock styling & screen breathing room
        if (document.body && document.body.classList) {
            document.body.classList.toggle('in-relief-journeys', viewId === 'viewInstantRelief');
            document.body.classList.toggle('in-therapy-suite', viewId === 'viewTherapySuite' || viewId === 'viewNoise' || viewId === 'viewCR' || viewId === 'viewBinaural');
            document.body.classList.toggle('in-pitch-match', viewId === 'viewPitchMatch');
        }

        if (viewId === 'viewTherapySuite') {
            const isReturningFromStudioSubView = ['viewNoise', 'viewCR', 'viewBinaural', 'viewCustomBinaural'].includes(prevAppViewId);
            if (!isReturningFromStudioSubView && typeof syncStudioWithCurrentPlayback === 'function') {
                prepareStudioFromCurrentPlayback();
            } else {
                if (typeof updateSuiteButtonsUI === 'function') updateSuiteButtonsUI();
                if (typeof syncModuleVisibility === 'function') syncModuleVisibility();
                if (typeof updateModuleOutputMeters === 'function') updateModuleOutputMeters();
            }
        }`;

if (!src.includes(target1)) {
    throw new Error('Target 1 in switchAppView not found');
}
src = src.replace(target1, repl1);

// 2. In prepareStudioFromCurrentPlayback, detect binaural more reliably
const target2 = `        if (audio.isBinauralRunning) {
            isBinOn = true;
        }`;

const repl2 = `        if (audio.isBinauralRunning || audio.binauralGain || audio.binauralOscL || audio.binauralNoiseSource) {
            isBinOn = true;
        }`;

if (!src.includes(target2)) {
    throw new Error('Target 2 in prepareStudioFromCurrentPlayback not found');
}
src = src.replace(target2, repl2);

// 3. In saveCustomMixToFavorites, fix the nullish coalescing logic
const target3 = `        var newFav = {
            id: 'fav_' + Date.now(),
            name: name,
            noiseType: noiseType,
            noiseOn: !!(document.getElementById('mixToggleNoise')?.checked ?? currentSuite?.masterNoise ?? true),
            crOn: !!(document.getElementById('mixToggleCR')?.checked ?? currentSuite?.masterCR ?? false),
            binOn: !!(document.getElementById('mixToggleBinaural')?.checked ?? currentSuite?.masterBinaural ?? false),
            gammaOn: !!(document.getElementById('mixToggleGamma')?.checked ?? currentSuite?.gammaOn ?? false),
            settings: currentSuite
        };`;

const repl3 = `        var modal = document.getElementById('quickMixModal');
        var isModalVisible = modal && !modal.hasAttribute('hidden') && modal.style.display !== 'none';

        var noiseOn = isModalVisible
            ? Boolean(document.getElementById('mixToggleNoise')?.checked)
            : (currentSuite?.masterNoise ?? Boolean(document.getElementById('masterNoiseToggle')?.checked));
        var crOn = isModalVisible
            ? Boolean(document.getElementById('mixToggleCR')?.checked)
            : (currentSuite?.masterCR ?? Boolean(document.getElementById('masterTherapyToggle')?.checked));
        var binOn = isModalVisible
            ? Boolean(document.getElementById('mixToggleBinaural')?.checked)
            : (currentSuite?.masterBinaural ?? Boolean(document.getElementById('masterBinauralToggle')?.checked));
        var gammaOn = isModalVisible
            ? Boolean(document.getElementById('mixToggleGamma')?.checked)
            : (currentSuite?.gammaOn ?? Boolean(document.getElementById('toggleSuiteGamma')?.checked));

        var newFav = {
            id: 'fav_' + Date.now(),
            name: name,
            noiseType: noiseType,
            noiseOn: noiseOn,
            crOn: crOn,
            binOn: binOn,
            gammaOn: gammaOn,
            settings: currentSuite
        };`;

if (!src.includes(target3)) {
    throw new Error('Target 3 in saveCustomMixToFavorites not found');
}
src = src.replace(target3, repl3);

// 4. In playRawMixLayers, support pure sine & configured parameters for binaural and keep suite toggles in sync
const target4 = `    // 3. Binaural Beats Layer
    var binActive = (settings.masterBinaural !== undefined) ? !!settings.masterBinaural : ((settings.binOn !== undefined) ? !!settings.binOn : !!f.binOn);
    if (binActive && window.audio && typeof window.audio.startBinaural === 'function') {
        var binCarrier = (settings.binauralCarrier && settings.binauralCarrier !== 'sine') ? settings.binauralCarrier : 'pink';
        var binFund = settings.binauralPitchPreset !== undefined ? parseFloat(settings.binauralPitchPreset) : 220;
        var binVol = Math.min(0.12, settings.binauralVolume !== undefined ? parseFloat(settings.binauralVolume) : 0.12);
        var binProg = settings.binauralProgram || 'steady';
        var binDur = parseInt(settings.binauralDuration) || 30;
        var binCurve = settings.binauralCurveType || 'relaxed';

        window.audio.startBinaural(binCarrier, 'alpha', false, 0, binVol, {
            enabled: true,
            fundamental: binFund,
            startBeat: 4,
            endBeat: 4,
            program: binProg,
            duration: binDur,
            curveType: binCurve,
            deliveryMode: 'binaural'
        });
        layers.push('Spatial Beats');
    } else if (window.audio && typeof window.audio.stopBinaural === 'function') {
        window.audio.stopBinaural(80);
        var bToggle = document.getElementById('masterBinauralToggle');
        if (bToggle) bToggle.checked = false;
    }`;

const repl4 = `    // 3. Binaural Beats Layer
    var binActive = (settings.masterBinaural !== undefined) ? !!settings.masterBinaural : ((settings.binOn !== undefined) ? !!settings.binOn : !!f.binOn);
    if (binActive && window.audio && typeof window.audio.startBinaural === 'function') {
        var binCarrier = settings.binauralCarrier || 'sine';
        var binFund = settings.binauralPitchPreset !== undefined ? parseFloat(settings.binauralPitchPreset) : 432;
        var binVol = settings.binauralVolume !== undefined ? parseFloat(settings.binauralVolume) : 0.3;
        var binProg = settings.binauralProgram || 'calm-focus';
        var binDur = parseInt(settings.binauralDuration) || 30;
        var binCurve = settings.binauralCurveType || 'relaxed';
        var deliveryMode = settings.binauralDeliveryMode || 'binaural';

        let startBeat = 10.0;
        let finalBeat = 2.5;
        if (binProg === 'slow-down') { startBeat = 10.0; finalBeat = 2.5; }
        else if (binProg === 'deep-sleep') { startBeat = 6.0; finalBeat = 1.5; }
        else if (binProg === 'wake-up') { startBeat = 6.0; finalBeat = 18.0; }
        else if (binProg === 'calm-focus') { startBeat = 14.0; finalBeat = 10.0; }
        else if (binProg === 'gamma-peak') { startBeat = 10.0; finalBeat = 40.0; }
        else if (binProg === 'steady') { startBeat = 2.5; finalBeat = 2.5; }

        window.audio.startBinaural(binCarrier, binProg, binProg !== 'steady', binDur, binVol, {
            enabled: true,
            fundamental: binFund,
            startBeat: startBeat,
            endBeat: finalBeat,
            program: binProg,
            duration: binDur,
            curveType: binCurve,
            deliveryMode: deliveryMode
        });
        var bToggle = document.getElementById('masterBinauralToggle');
        if (bToggle) bToggle.checked = true;
        layers.push('Spatial Beats');
    } else if (window.audio && typeof window.audio.stopBinaural === 'function') {
        window.audio.stopBinaural(80);
        var bToggle = document.getElementById('masterBinauralToggle');
        if (bToggle) bToggle.checked = false;
    }

    // Keep Studio master toggles in sync with played mix layers
    var nToggle = document.getElementById('masterNoiseToggle');
    if (nToggle) nToggle.checked = noiseActive;
    var cToggle = document.getElementById('masterTherapyToggle');
    if (cToggle) cToggle.checked = crActive;
    if (typeof updateSuiteButtonsUI === 'function') updateSuiteButtonsUI();`;

if (!src.includes(target4)) {
    throw new Error('Target 4 in playRawMixLayers not found');
}
src = src.replace(target4, repl4);

fs.writeFileSync('js/app.js', src, 'utf8');
console.log('Successfully updated js/app.js with binaural state preservation and mix saving fixes!');
