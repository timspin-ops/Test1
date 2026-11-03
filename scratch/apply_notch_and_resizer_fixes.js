const fs = require('fs');

let app = fs.readFileSync('js/app.js', 'utf8');

// 1. Resizing Live Feedback for analyzerSplitGrip and analyzerResizeGrip
const targetSplitGrip = `        const onMove = moveEvent => {
            const deltaY = moveEvent.clientY - startY;
            const containerH = analyzerContainer.getBoundingClientRect().height || parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--analyzerH')) || 255;
            const minSpectrumH = 36;
            const maxSpectrumH = Math.max(minSpectrumH, containerH - 85);
            const nextSpectrumH = Math.max(minSpectrumH, Math.min(maxSpectrumH, startSpectrumH - deltaY));
            document.documentElement.style.setProperty('--spectrumH', \`\${Math.round(nextSpectrumH)}px\`);
            if (analyzerResizeHandler) analyzerResizeHandler();
        };

        const onUp = () => {
            analyzerSplitGrip.classList.remove('is-dragging');
            analyzerSplitGrip.removeEventListener('pointermove', onMove);
            analyzerSplitGrip.removeEventListener('pointerup', onUp);
            analyzerSplitGrip.removeEventListener('pointercancel', onUp);
            const currentH = Math.round(spectrumCanvas.getBoundingClientRect().height || parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--spectrumH')) || 76);
            try { localStorage.setItem('tinieSpectrumH', String(currentH)); } catch (_) {}
            if (analyzerResizeHandler) analyzerResizeHandler();
        };`;

const replSplitGrip = `        const splitHint = document.getElementById('splitGripHint');
        const onMove = moveEvent => {
            const deltaY = moveEvent.clientY - startY;
            const containerH = analyzerContainer.getBoundingClientRect().height || parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--analyzerH')) || 255;
            const minSpectrumH = 36;
            const maxSpectrumH = Math.max(minSpectrumH, containerH - 85);
            const nextSpectrumH = Math.max(minSpectrumH, Math.min(maxSpectrumH, startSpectrumH - deltaY));
            const waterfallH = Math.max(40, containerH - nextSpectrumH - 30);
            document.documentElement.style.setProperty('--spectrumH', \`\${Math.round(nextSpectrumH)}px\`);
            if (splitHint) splitHint.textContent = \`Waterfall \${Math.round(waterfallH)}px ⇕ Spectrum \${Math.round(nextSpectrumH)}px\`;
            if (analyzerResizeHandler) analyzerResizeHandler();
        };

        const onUp = () => {
            analyzerSplitGrip.classList.remove('is-dragging');
            if (splitHint) splitHint.textContent = 'Waterfall ⇕ Spectrum';
            analyzerSplitGrip.removeEventListener('pointermove', onMove);
            analyzerSplitGrip.removeEventListener('pointerup', onUp);
            analyzerSplitGrip.removeEventListener('pointercancel', onUp);
            const currentH = Math.round(spectrumCanvas.getBoundingClientRect().height || parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--spectrumH')) || 76);
            try { localStorage.setItem('tinieSpectrumH', String(currentH)); } catch (_) {}
            if (analyzerResizeHandler) analyzerResizeHandler();
        };`;

if (!app.includes(targetSplitGrip)) {
    throw new Error('targetSplitGrip not found');
}
app = app.replace(targetSplitGrip, replSplitGrip);

const targetResizeGrip = `        const onMove = moveEvent => {
            const maxH = (typeof window !== 'undefined' && window.innerHeight) ? Math.max(300, window.innerHeight * 0.85) : 680;
            const next = Math.max(170, Math.min(maxH, startHeight + moveEvent.clientY - startY));
            document.documentElement.style.setProperty('--analyzerH', \`\${Math.round(next)}px\`);
            if (analyzerResizeHandler) analyzerResizeHandler();
        };

        const onUp = () => {
            analyzerResizeGrip.classList.remove('is-dragging');
            analyzerResizeGrip.removeEventListener('pointermove', onMove);
            analyzerResizeGrip.removeEventListener('pointerup', onUp);
            analyzerResizeGrip.removeEventListener('pointercancel', onUp);
            const finalH = Math.round(analyzerContainer.getBoundingClientRect().height || parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--analyzerH')) || 255);
            try { localStorage.setItem('tinieAnalyzerH', String(finalH)); } catch (_) {}
            if (analyzerResizeHandler) analyzerResizeHandler();
        };`;

const replResizeGrip = `        const resizeHint = document.getElementById('resizePanelHint');
        const onMove = moveEvent => {
            const maxH = (typeof window !== 'undefined' && window.innerHeight) ? Math.max(300, window.innerHeight * 0.85) : 680;
            const next = Math.max(170, Math.min(maxH, startHeight + moveEvent.clientY - startY));
            document.documentElement.style.setProperty('--analyzerH', \`\${Math.round(next)}px\`);
            if (resizeHint) resizeHint.textContent = \`⇕ Total Panel Height: \${Math.round(next)}px\`;
            if (analyzerResizeHandler) analyzerResizeHandler();
        };

        const onUp = () => {
            analyzerResizeGrip.classList.remove('is-dragging');
            if (resizeHint) resizeHint.textContent = '⇕ DRAG BOTTOM TO RESIZE TOTAL PANEL';
            analyzerResizeGrip.removeEventListener('pointermove', onMove);
            analyzerResizeGrip.removeEventListener('pointerup', onUp);
            analyzerResizeGrip.removeEventListener('pointercancel', onUp);
            const finalH = Math.round(analyzerContainer.getBoundingClientRect().height || parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--analyzerH')) || 255);
            try { localStorage.setItem('tinieAnalyzerH', String(finalH)); } catch (_) {}
            if (analyzerResizeHandler) analyzerResizeHandler();
        };`;

if (!app.includes(targetResizeGrip)) {
    throw new Error('targetResizeGrip not found');
}
app = app.replace(targetResizeGrip, replResizeGrip);

// 2. Visualizer notch detection and complete carving
const targetVizNotch = `        const noiseActive = Boolean(document.getElementById('masterNoiseToggle')?.checked);
        const gammaActive = typeof window !== 'undefined' && window.gamma40 && window.gamma40.session && window.gamma40.session.isRunning;
        const gammaNotchActive = gammaActive && Boolean(window.gamma40.modulator && window.gamma40.modulator.notchEnabled);
        const notchActive = (noiseActive && Boolean(document.getElementById('notchEnabled')?.checked)) || gammaNotchActive;
        const crActive = Boolean(document.getElementById('masterTherapyToggle')?.checked);
        const shouldVisualCarveNotch = notchActive && !crActive;`;

const replVizNotch = `        const isEngineNotched = Boolean(audio && audio.noiseFilter) || (Boolean(audio && audio.noiseGain) && targetFrequencies.length > 0);
        const noiseActive = Boolean(document.getElementById('masterNoiseToggle')?.checked) || Boolean(audio && audio.noiseGain);
        const gammaActive = typeof window !== 'undefined' && window.gamma40 && window.gamma40.session && window.gamma40.session.isRunning;
        const gammaNotchActive = gammaActive && Boolean(window.gamma40.modulator && window.gamma40.modulator.notchEnabled);
        const notchActive = isEngineNotched || (noiseActive && Boolean(document.getElementById('notchEnabled')?.checked)) || gammaNotchActive;
        const crActive = Boolean(document.getElementById('masterTherapyToggle')?.checked) || Boolean(audio && audio.crIntervalId);
        const shouldVisualCarveNotch = (notchActive || isEngineNotched) && !crActive;`;

if (!app.includes(targetVizNotch)) {
    throw new Error('targetVizNotch not found');
}
app = app.replace(targetVizNotch, replVizNotch);

// In waterfall: complete notch carving down to 0
const targetWaterfallCarve = `                if (shouldVisualCarveNotch && targetFrequencies.length > 0) {
                    const notchOctaves = parseFloat(document.getElementById('notchWidth')?.value || 0.1667);
                    const halfW = Math.pow(2, notchOctaves / 2);
                    for (let t = 0; t < targetFrequencies.length; t++) {
                        const targetF = targetFrequencies[t];
                        if (frequency >= targetF / halfW && frequency <= targetF * halfW) {
                            if (level < 55) level = 0;
                            break;
                        }
                    }
                }`;

const replWaterfallCarve = `                if (shouldVisualCarveNotch && targetFrequencies.length > 0) {
                    const notchOctaves = parseFloat(document.getElementById('notchWidth')?.value || 0.1667);
                    const halfW = Math.pow(2, notchOctaves / 2);
                    for (let t = 0; t < targetFrequencies.length; t++) {
                        const targetF = targetFrequencies[t];
                        if (frequency >= targetF / halfW && frequency <= targetF * halfW) {
                            level = 0;
                            break;
                        }
                    }
                }`;

if (!app.includes(targetWaterfallCarve)) {
    throw new Error('targetWaterfallCarve not found');
}
app = app.replace(targetWaterfallCarve, replWaterfallCarve);

// In spectrum line: complete notch carving down to 0
const targetSpectrumCarve = `            if (shouldVisualCarveNotch && targetFrequencies.length > 0) {
                const notchOctaves = parseFloat(document.getElementById('notchWidth')?.value || 0.1667);
                const halfW = Math.pow(2, notchOctaves / 2);
                for (let t = 0; t < targetFrequencies.length; t++) {
                    const targetF = targetFrequencies[t];
                    if (frequency >= targetF / halfW && frequency <= targetF * halfW) {
                        if (levelL < 55) levelL = 0;
                        if (levelR < 55) levelR = 0;
                        break;
                    }
                }
            }`;

const replSpectrumCarve = `            if (shouldVisualCarveNotch && targetFrequencies.length > 0) {
                const notchOctaves = parseFloat(document.getElementById('notchWidth')?.value || 0.1667);
                const halfW = Math.pow(2, notchOctaves / 2);
                for (let t = 0; t < targetFrequencies.length; t++) {
                    const targetF = targetFrequencies[t];
                    if (frequency >= targetF / halfW && frequency <= targetF * halfW) {
                        levelL = 0;
                        levelR = 0;
                        break;
                    }
                }
            }`;

if (!app.includes(targetSpectrumCarve)) {
    throw new Error('targetSpectrumCarve not found');
}
app = app.replace(targetSpectrumCarve, replSpectrumCarve);

// 3. In playAtmosphereWithNotch: notch audio & support CR reset tones with nature
const targetPlayAtmoWithNotch = `    if (atmosphere === 'forest') {
        playConsumerNoiseWithNotch('brown', 0.42);
    } else if (atmosphere === 'rain') {
        playConsumerNoiseWithNotch('pink', 0.45);
    } else if (atmosphere === 'surf') {
        playConsumerNoiseWithNotch('brown', 0.38);
    } else if (atmosphere === 'focus') {
        // Focus flow: Gamma 40Hz + notched ambient
        if (window.gamma40 && typeof window.gamma40.start === 'function') {
            window.gamma40.start();
        }
        playConsumerNoiseWithNotch('pink', 0.35);
    }`;

const replPlayAtmoWithNotch = `    if (atmosphere === 'forest') {
        playConsumerNoiseWithNotch('brown', 0.42);
    } else if (atmosphere === 'rain') {
        playConsumerNoiseWithNotch('pink', 0.45);
    } else if (atmosphere === 'surf') {
        playConsumerNoiseWithNotch('brown', 0.38);
    } else if (atmosphere === 'focus') {
        // Focus flow: Gamma 40Hz + notched ambient
        if (window.gamma40 && typeof window.gamma40.start === 'function') {
            window.gamma40.start();
        }
        playConsumerNoiseWithNotch('pink', 0.35);
    }

    // Acoustic CR Neuromodulation with Nature Soundscapes (Default: ON when pitch matched)
    var targets = (typeof getTinnitusNotchFrequencies === 'function') ? getTinnitusNotchFrequencies() : [];
    if (targets.length > 0 && window.audio && typeof window.audio.startCRTherapy === 'function') {
        var atmoCRCheck = document.getElementById('toggleAtmoCRSetting');
        var crEnabled = atmoCRCheck ? atmoCRCheck.checked : (localStorage.getItem('tinie_atmo_cr_enabled') !== 'false');
        if (crEnabled) {
            window.audio.startCRTherapy(targets, 0.1667, 0.35, { mode: 'fixed', fixed: 2 }, { voiceCount: 1, sweepDirection: 'straight', tonePans: [0], notchOctaves: 0.1667 });
        }
    }`;

if (!app.includes(targetPlayAtmoWithNotch)) {
    throw new Error('targetPlayAtmoWithNotch not found');
}
app = app.replace(targetPlayAtmoWithNotch, replPlayAtmoWithNotch);

// Ensure playAtmosphere delegates to playAtmosphereWithNotch
const targetPlayAtmoLegacy = `function playAtmosphere(atmosphere) {
    stopAllComfortAudio();
    if (typeof window === 'undefined' || !window.audio) return;

    if (atmosphere === 'forest') {
        if (typeof window.audio.startNoise === 'function') {
            window.audio.startNoise('brown', 0.42);
        }
    } else if (atmosphere === 'rain') {
        if (typeof window.audio.startNoise === 'function') {
            window.audio.startNoise('pink', 0.45);
        }
    } else if (atmosphere === 'surf') {
        if (typeof window.audio.startNoise === 'function') {
            window.audio.startNoise('brown', 0.38);
        }
    } else if (atmosphere === 'focus') {
        if (typeof window.audio.startNoise === 'function') {
            window.audio.startNoise('pink', 0.35);
        }
    }
}`;

const replPlayAtmoLegacy = `function playAtmosphere(atmosphere) {
    playAtmosphereWithNotch(atmosphere);
}`;

if (app.includes(targetPlayAtmoLegacy)) {
    app = app.replace(targetPlayAtmoLegacy, replPlayAtmoLegacy);
}

// 4. Hook up toggleAtmoCRSetting in initConsumerSettings
const targetSettingsHook = `    // Sound Wave Visualizer Setting
    initMainVisualizerToggle();`;

const replSettingsHook = `    // Sound Wave Visualizer Setting
    initMainVisualizerToggle();

    // Acoustic CR Reset Tones with Nature Setting
    var atmoCRSetting = document.getElementById('toggleAtmoCRSetting');
    if (atmoCRSetting) {
        try {
            var savedCR = localStorage.getItem('tinie_atmo_cr_enabled');
            if (savedCR !== null) {
                atmoCRSetting.checked = savedCR === 'true';
            } else {
                atmoCRSetting.checked = true; // default enabled
            }
        } catch (_) {}
        atmoCRSetting.addEventListener('change', function() {
            try {
                localStorage.setItem('tinie_atmo_cr_enabled', atmoCRSetting.checked ? 'true' : 'false');
            } catch (_) {}
            if (consumerState && consumerState.isPlayingHearth && consumerState.currentTrack && consumerState.currentTrack.type === 'atmosphere') {
                playAtmosphereWithNotch(consumerState.currentTrack.atmosphere);
            }
        });
    }`;

if (app.includes(targetSettingsHook)) {
    app = app.replace(targetSettingsHook, replSettingsHook);
}

fs.writeFileSync('js/app.js', app, 'utf8');
console.log('Successfully updated js/app.js with notch, CR with atmospheres, and visualizer resizing fixes!');
