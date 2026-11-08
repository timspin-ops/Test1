const fs = require('fs');
const path = require('path');

const ROOT = 'c:/Users/timsp/OneDrive/Desktop/Test1';

// ==========================================================================
// 1. UPDATE js/app.js (Route sound atmospheres to authentic recordings)
// ==========================================================================
const appJsPath = path.join(ROOT, 'js/app.js');
let appJs = fs.readFileSync(appJsPath, 'utf8');

// 1A. In playAtmosphereWithNotch
const oldAtmoNotch = `    if (atmosphere === 'forest') {
        playConsumerNoiseWithNotch('brown', 0.42);
    } else if (atmosphere === 'rain') {
        playConsumerNoiseWithNotch('pink', 0.45);
    } else if (atmosphere === 'surf') {
        playConsumerNoiseWithNotch('brown', 0.38);
    }`;

const newAtmoNotch = `    if (atmosphere === 'forest') {
        playConsumerNoiseWithNotch('media-forest-breeze', 0.48);
    } else if (atmosphere === 'rain') {
        playConsumerNoiseWithNotch('media-forest-rain', 0.48);
    } else if (atmosphere === 'surf') {
        playConsumerNoiseWithNotch('media-ocean-swell', 0.48);
    }`;

if (appJs.includes(oldAtmoNotch)) {
    appJs = appJs.replace(oldAtmoNotch, newAtmoNotch);
    console.log('Updated playAtmosphereWithNotch in js/app.js to real recordings');
}

// 1B. In legacy playAtmosphere
const oldLegacyAtmo = `    if (atmosphere === 'forest') {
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
    }`;

const newLegacyAtmo = `    if (atmosphere === 'forest') {
        if (typeof window.audio.startNoise === 'function') {
            window.audio.startNoise('media-forest-breeze', 0.48);
        }
    } else if (atmosphere === 'rain') {
        if (typeof window.audio.startNoise === 'function') {
            window.audio.startNoise('media-forest-rain', 0.48);
        }
    } else if (atmosphere === 'surf') {
        if (typeof window.audio.startNoise === 'function') {
            window.audio.startNoise('media-ocean-swell', 0.48);
        }
    }`;

if (appJs.includes(oldLegacyAtmo)) {
    appJs = appJs.replace(oldLegacyAtmo, newLegacyAtmo);
    console.log('Updated playAtmosphere in js/app.js to real recordings');
}

// 1C. In startActiveHearthTrack for sleep
appJs = appJs.replace(
    "playConsumerNoiseWithNotch('brown', 0.35);",
    "playConsumerNoiseWithNotch('media-ocean-swell', 0.45);"
);

// 1D. In applyInstantTherapyPreset for presets
appJs = appJs.replace(
    "if (noiseTypeEl) noiseTypeEl.value = 'ocean';",
    "if (noiseTypeEl) noiseTypeEl.value = 'media-ocean-swell';"
);

fs.writeFileSync(appJsPath, appJs, 'utf8');

// ==========================================================================
// 2. UPDATE js/audio-engine.js (Universal real sound mapping & resilient fetch)
// ==========================================================================
const enginePath = path.join(ROOT, 'js/audio-engine.js');
let engineJs = fs.readFileSync(enginePath, 'utf8');

// 2A. Insert mapping at the very beginning of startNoise
const startNoiseHeader = `    startNoise(type, vol, notchEnabled, matchedFreq, notchWidth, notchFrequencies = [], effects = {}) {
        if (!this.isStarted) this.init();
        this.ensureRunning();`;

const startNoiseHeaderWithMapping = `    startNoise(type, vol, notchEnabled, matchedFreq, notchWidth, notchFrequencies = [], effects = {}) {
        if (!this.isStarted) this.init();
        this.ensureRunning();

        // High-Fidelity Universal Real Soundscape Mapping:
        // Automatically route nature atmospheres to authentic field recordings
        if (type === 'ocean' || type === 'surf') type = 'media-ocean-swell';
        else if (type === 'rain') type = 'media-forest-rain';
        else if (type === 'forest' || type === 'wind') type = 'media-forest-breeze';
        else if (type === 'waterfall') type = 'media-waterfall';
        else if (type === 'brook') type = 'media-babbling-brook';`;

if (engineJs.includes(startNoiseHeader) && !engineJs.includes('// High-Fidelity Universal Real Soundscape Mapping:')) {
    engineJs = engineJs.replace(startNoiseHeader, startNoiseHeaderWithMapping);
    console.log('Added universal real soundscape mapping to startNoise in audio-engine.js');
}

// 2B. Remove the location.protocol !== 'file:' barrier and fallback to real standalone audio
const oldFetchBlock = `                if (this.mediaAudioBuffers[type]) {
                    this.playMediaAudioBuffer(this.mediaAudioBuffers[type]);
                } else {
                    let fetchAttempted = false;
                    if (location.protocol !== 'file:') {
                        fetchAttempted = true;
                        fetch(fileUrl)
                            .then(res => {
                                if (!res.ok) throw new Error("HTTP error " + res.status);
                                return res.arrayBuffer();
                            })
                            .then(buf => this.ctx.decodeAudioData(buf))
                            .then(decoded => {
                                this.mediaAudioBuffers[type] = decoded;
                                if (this.activeNoiseType === type && this.noiseGain) {
                                    if (this.standaloneMediaAudio) {
                                        try { this.standaloneMediaAudio.pause(); } catch(e){}
                                    }
                                    this.playMediaAudioBuffer(decoded);
                                }
                            })
                            .catch(() => {
                                this.startProceduralNature(type);
                            });
                    }
                    if (!fetchAttempted) {
                        this.startProceduralNature(type);
                    }
                }`;

const newFetchBlock = `                if (this.mediaAudioBuffers[type]) {
                    this.playMediaAudioBuffer(this.mediaAudioBuffers[type]);
                } else {
                    fetch(fileUrl)
                        .then(res => {
                            if (!res.ok) throw new Error("HTTP error " + res.status);
                            return res.arrayBuffer();
                        })
                        .then(buf => this.ctx.decodeAudioData(buf))
                        .then(decoded => {
                            this.mediaAudioBuffers[type] = decoded;
                            if (this.activeNoiseType === type && this.noiseGain) {
                                if (this.standaloneMediaAudio) {
                                    try { this.standaloneMediaAudio.pause(); } catch(e){}
                                }
                                this.playMediaAudioBuffer(decoded);
                            }
                        })
                        .catch(err => {
                            console.warn("Buffer decoding fallback to real audio element for", type, err);
                            // Fallback directly to real standalone audio element - NEVER synthetic noise!
                            this.playStandaloneMediaAudio(fileUrl, vol);
                        });
                }`;

if (engineJs.includes(oldFetchBlock)) {
    engineJs = engineJs.replace(oldFetchBlock, newFetchBlock);
    console.log('Made media audio fetch resilient with real audio fallback in audio-engine.js');
}

fs.writeFileSync(enginePath, engineJs, 'utf8');

// ==========================================================================
// 3. SYNC TO www/ AND ios/App/App/public/
// ==========================================================================
const targets = [
    'js/app.js',
    'js/audio-engine.js'
];

targets.forEach(rel => {
    const src = path.join(ROOT, rel);
    const wDest = path.join(ROOT, 'www', rel);
    const iDest = path.join(ROOT, 'ios/App/App/public', rel);

    fs.copyFileSync(src, wDest);
    fs.copyFileSync(src, iDest);
    console.log('Synced:', rel);
});
