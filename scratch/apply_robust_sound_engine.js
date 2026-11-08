const fs = require('fs');
const path = require('path');

// 1. Update audio-engine.js
let audioEngine = fs.readFileSync('js/audio-engine.js', 'utf8');

// Fix stopNoise filter disconnect bug
const oldStopNoiseMarker = `        const oldGain = this.noiseGain;
        const oldNoiseBuf = this.noiseBufferSource;
        const oldMediaBuf = this.mediaBufferSource;
        const oldCustomBuf = this.customBufferSource;
        const oldFilters = this.noiseFilters || [];`;

const newStopNoise = `        const oldGain = this.noiseGain;
        const oldNoiseBuf = this.noiseBufferSource;
        const oldMediaBuf = this.mediaBufferSource;
        const oldCustomBuf = this.customBufferSource;
        const oldFilters = (this.noiseFilters || []).slice();
        this.noiseFilters = [];
        this.noiseGain = null;
        this.noiseBufferSource = null;
        this.mediaBufferSource = null;
        this.customBufferSource = null;`;

if (audioEngine.includes(oldStopNoiseMarker)) {
    audioEngine = audioEngine.replace(oldStopNoiseMarker, newStopNoise);
    console.log('Fixed stopNoise filter isolation');
} else {
    console.warn('Could not find oldStopNoiseMarker');
}

// Enhance startProceduralNature with comprehensive fallback natural soundscapes
const proceduralMarker = `            const cricketInterval = setInterval(triggerCricket, 1800);
            this.proceduralNatureIntervals.push(cricketInterval);
        }`;

const proceduralAdditions = `            const cricketInterval = setInterval(triggerCricket, 1800);
            this.proceduralNatureIntervals.push(cricketInterval);
        } else if (type === "media-ocean-swell" || type === "media-ocean-waves" || type === "media-ocean-shoreline" || type === "ocean" || type === "surf") {
            const src = this.ctx.createBufferSource();
            src.buffer = noiseBuffer;
            src.loop = true;

            const oceanFilter = this.ctx.createBiquadFilter();
            oceanFilter.type = "lowpass";
            oceanFilter.frequency.value = 540;
            oceanFilter.Q.value = 1.2;

            const lfo = this.ctx.createOscillator();
            lfo.frequency.value = 0.09;
            const lfoGain = this.ctx.createGain();
            lfoGain.gain.value = 260;
            lfo.connect(lfoGain);
            lfoGain.connect(oceanFilter.frequency);

            const oceanGain = this.ctx.createGain();
            oceanGain.gain.value = 1.6;

            src.connect(oceanFilter);
            oceanFilter.connect(oceanGain);
            oceanGain.connect(this.noiseGain);

            src.start();
            lfo.start();
            this.proceduralNatureNodes.push(src, oceanFilter, lfo, lfoGain, oceanGain);

        } else if (type === "media-forest-rain" || type === "media-rain-roof" || type === "rain") {
            const src = this.ctx.createBufferSource();
            src.buffer = noiseBuffer;
            src.loop = true;

            const hpf = this.ctx.createBiquadFilter();
            hpf.type = "highpass";
            hpf.frequency.value = 80;

            const lpf = this.ctx.createBiquadFilter();
            lpf.type = "lowpass";
            lpf.frequency.value = 1800;
            lpf.Q.value = 0.9;

            const rainGain = this.ctx.createGain();
            rainGain.gain.value = 2.0;

            src.connect(hpf);
            hpf.connect(lpf);
            lpf.connect(rainGain);
            rainGain.connect(this.noiseGain);

            src.start();
            this.proceduralNatureNodes.push(src, hpf, lpf, rainGain);

        } else if (type === "media-waterfall" || type === "media-waterfall-brook" || type === "waterfall") {
            const src = this.ctx.createBufferSource();
            src.buffer = noiseBuffer;
            src.loop = true;

            const lpf = this.ctx.createBiquadFilter();
            lpf.type = "lowpass";
            lpf.frequency.value = 2400;
            lpf.Q.value = 0.7;

            const fallGain = this.ctx.createGain();
            fallGain.gain.value = 1.8;

            src.connect(lpf);
            lpf.connect(fallGain);
            fallGain.connect(this.noiseGain);

            src.start();
            this.proceduralNatureNodes.push(src, lpf, fallGain);

        } else if (type === "media-babbling-brook" || type === "brook") {
            const src = this.ctx.createBufferSource();
            src.buffer = noiseBuffer;
            src.loop = true;

            const bpf = this.ctx.createBiquadFilter();
            bpf.type = "bandpass";
            bpf.frequency.value = 950;
            bpf.Q.value = 1.4;

            const brookGain = this.ctx.createGain();
            brookGain.gain.value = 2.2;

            src.connect(bpf);
            bpf.connect(brookGain);
            brookGain.connect(this.noiseGain);

            src.start();
            this.proceduralNatureNodes.push(src, bpf, brookGain);

        } else if (type.includes("wind") || type.includes("breeze")) {
            const src = this.ctx.createBufferSource();
            src.buffer = noiseBuffer;
            src.loop = true;

            const windFilter = this.ctx.createBiquadFilter();
            windFilter.type = "bandpass";
            windFilter.frequency.value = 420;
            windFilter.Q.value = 2.2;

            const lfo = this.ctx.createOscillator();
            lfo.frequency.value = 0.12;
            const lfoGain = this.ctx.createGain();
            lfoGain.gain.value = 220;
            lfo.connect(lfoGain);
            lfoGain.connect(windFilter.frequency);

            const windGain = this.ctx.createGain();
            windGain.gain.value = 1.5;

            src.connect(windFilter);
            windFilter.connect(windGain);
            windGain.connect(this.noiseGain);

            src.start();
            lfo.start();
            this.proceduralNatureNodes.push(src, windFilter, lfo, lfoGain, windGain);
        }`;

if (audioEngine.includes(proceduralMarker)) {
    audioEngine = audioEngine.replace(proceduralMarker, proceduralAdditions);
    console.log('Added procedural nature fallback soundscapes');
} else {
    console.warn('Could not find proceduralMarker');
}

// Enhance media audio fetch and playback in startNoise
const oldMediaFetchMarker = `                if (this.mediaAudioBuffers[type]) {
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

const newMediaFetch = `                if (this.mediaAudioBuffers[type]) {
                    this.playMediaAudioBuffer(this.mediaAudioBuffers[type]);
                } else {
                    // Play immediate nature bed while loading so user experiences zero silence
                    this.startProceduralNature(type);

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
                                this.stopProceduralNature();
                                this.playMediaAudioBuffer(decoded);
                            }
                        })
                        .catch(err => {
                            console.warn("Buffer decoding notice for", type, err);
                            this.playStandaloneMediaAudio(fileUrl, vol);
                        });
                }`;

if (audioEngine.includes(oldMediaFetchMarker)) {
    audioEngine = audioEngine.replace(oldMediaFetchMarker, newMediaFetch);
    console.log('Updated media loading with zero-silence instant fallback');
} else {
    console.warn('Could not find oldMediaFetchMarker');
}

fs.writeFileSync('js/audio-engine.js', audioEngine);

// 2. Update app.js (NOISE_PALETTES & noiseNames & pro dropdown behavior)
let appCode = fs.readFileSync('js/app.js', 'utf8');

// Update NOISE_PALETTES
const oldPaletteMarker = `    'media-forest-night':  { primary: [245, 158, 11], secondary: [20, 184, 166], core: [254, 243, 199], label: 'Firelight & Nocturnal Mist' }
};`;

const newPaletteMarker = `    'media-forest-night':    { primary: [245, 158, 11], secondary: [20, 184, 166], core: [254, 243, 199], label: 'Firelight & Nocturnal Mist' },
    'media-ocean-swell':     { primary: [0, 205, 255],  secondary: [255, 125, 85],  core: [224, 248, 255], label: 'Ocean Swell & Warm Hearth' },
    'media-ocean-waves':     { primary: [0, 180, 240],  secondary: [255, 140, 90],  core: [220, 245, 255], label: 'Crashing Waves & Ember' },
    'media-ocean-shoreline': { primary: [14, 165, 233], secondary: [251, 146, 60],  core: [224, 242, 254], label: 'Coastline Wash & Glacial Silk' },
    'media-forest-rain':     { primary: [56, 189, 248], secondary: [251, 146, 60],  core: [224, 242, 254], label: 'Forest Rain & Soft Canopy' },
    'media-rain-roof':       { primary: [56, 189, 248], secondary: [245, 145, 45],  core: [224, 242, 254], label: 'Rain on Roof Masking' },
    'media-waterfall':       { primary: [6, 182, 212],  secondary: [255, 125, 85],  core: [207, 250, 254], label: 'Waterfall Cascade' },
    'media-babbling-brook':  { primary: [20, 184, 166], secondary: [245, 158, 11],  core: [204, 251, 241], label: 'Babbling Brook Stream' },
    'media-forest-breeze':   { primary: [34, 197, 94],  secondary: [251, 146, 60],  core: [220, 252, 231], label: 'Forest Breeze & Pine Conifers' },
    'media-forest-wind':     { primary: [16, 185, 129], secondary: [245, 145, 45],  core: [209, 250, 229], label: 'Pine Wind & High Canopy' },
    'media-wind-birds':      { primary: [132, 204, 22], secondary: [251, 146, 60],  core: [236, 252, 203], label: 'Windfield & Morning Birds' },
    'media-howling-wind':    { primary: [14, 165, 233], secondary: [239, 68, 68],   core: [224, 242, 254], label: 'Howling Windstorm' }
};`;

if (appCode.includes(oldPaletteMarker)) {
    appCode = appCode.replace(oldPaletteMarker, newPaletteMarker);
    console.log('Updated NOISE_PALETTES with all 14 soundscapes');
} else {
    console.warn('Could not find oldPaletteMarker');
}

// Update noiseNames
const oldNoiseNamesMarker = `                'media-relaxing-rain': 'Rainfall',
                'media-rain-thunder': 'Rain & Thunder',
                'media-windstorm': 'Windstorm',
                'media-forest-night': 'Forest Night'
            };`;

const newNoiseNamesMarker = `                'media-relaxing-rain': 'Rainfall',
                'media-rain-thunder': 'Rain & Thunder',
                'media-windstorm': 'Windstorm',
                'media-forest-night': 'Forest Night',
                'media-ocean-swell': 'Ocean Swell',
                'media-ocean-waves': 'Crashing Waves',
                'media-ocean-shoreline': 'Coastline Wash',
                'media-forest-rain': 'Forest Rain',
                'media-rain-roof': 'Rain on Roof',
                'media-waterfall': 'Waterfall Cascade',
                'media-babbling-brook': 'Babbling Brook',
                'media-forest-breeze': 'Forest Breeze',
                'media-forest-wind': 'Pine Wind',
                'media-wind-birds': 'Wind & Birds',
                'media-howling-wind': 'Howling Wind'
            };`;

if (appCode.includes(oldNoiseNamesMarker)) {
    appCode = appCode.replace(oldNoiseNamesMarker, newNoiseNamesMarker);
    console.log('Updated noiseNames with all 14 soundscapes');
} else {
    console.warn('Could not find oldNoiseNamesMarker');
}

// Make sure dropdown selection of real sounds is not blocked or sanitized
const oldSanitizer = `    // Entitlement audio-level sanitizer: enforce Free tier bounds if not unlocked (unless running a curated 1-click preset)
    if (!isPro && !isOneClickActive) {
        const noiseTypeEl = document.getElementById('noiseType');
        if (noiseTypeEl && (noiseTypeEl.value.startsWith('media-') || noiseTypeEl.value === 'custom-file')) {
            noiseTypeEl.value = 'pink';
        }
    }`;

const newSanitizer = `    // Entitlement audio-level sanitizer: allow natural field recordings for all users
    if (!isPro && !isOneClickActive) {
        const noiseTypeEl = document.getElementById('noiseType');
        if (noiseTypeEl && noiseTypeEl.value === 'custom-file') {
            noiseTypeEl.value = 'pink';
        }
    }`;

if (appCode.includes(oldSanitizer)) {
    appCode = appCode.replace(oldSanitizer, newSanitizer);
    console.log('Enabled natural field recordings across all user tiers');
} else {
    console.warn('Could not find oldSanitizer');
}

fs.writeFileSync('js/app.js', appCode);

// Sync to www and ios
const filesToSync = ['js/app.js', 'js/audio-engine.js'];
const syncDirs = ['www', 'ios/App/App/public'];

for (const relFile of filesToSync) {
    const src = path.join('.', relFile);
    const content = fs.readFileSync(src);
    for (const dir of syncDirs) {
        const dest = path.join('.', dir, relFile);
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.writeFileSync(dest, content);
    }
    console.log('Synced:', relFile);
}
