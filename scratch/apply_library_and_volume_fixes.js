const fs = require('fs');
const path = require('path');

// =========================================================================
// 1. UPDATE index.html
// =========================================================================
let html = fs.readFileSync('index.html', 'utf8');

// Insert Babbling Brook card into the journeys grid if not present
if (!html.includes('data-preset="babbling-brook"')) {
    const insertAfterMarker = `<div class="sleep-journey-card instant-therapy-btn" data-preset="total-reset" id="btnPresetTotalReset" role="button" tabindex="0">`;
    const babblingCard = `<!-- Babbling Brook Stream (Natural Recording Default Favorite) -->
                    <div class="sleep-journey-card instant-therapy-btn" data-preset="babbling-brook" id="btnPresetBabblingBrook" role="button" tabindex="0">
                        <span class="btn-card-fav" data-fav-id="babbling-brook" role="button" tabindex="0" title="Toggle Quick Favorite" aria-label="Favorite Babbling Brook">☆</span>
                        <div class="sleep-card-icon"><span style="font-size: 26px;">💧</span></div>
                        <div class="sleep-card-info">
                            <div style="display: flex; align-items: center; justify-content: space-between; gap: 4px;">
                                <strong>Babbling Brook Stream</strong>
                                <span class="pitch-req-pill" data-pitch-req-badge="true">🔒 Match Pitch First</span>
                            </div>
                            <span>Real Mountain Stream Recording + Gentle Alpha Flow (8 Hz)</span>
                        </div>
                        <span class="sleep-card-badge">&#9654; Start Stream</span>
                    </div>

                    ${insertAfterMarker}`;

    html = html.replace(insertAfterMarker, babblingCard);
    console.log('Inserted Babbling Brook journey card in index.html');
}

fs.writeFileSync('index.html', html);

// =========================================================================
// 2. UPDATE js/audio-engine.js (Perceptual Loudness Normalization & Rain-Thunder Compressor)
// =========================================================================
let audioEngine = fs.readFileSync('js/audio-engine.js', 'utf8');

// Add SOUNDSCAPE_GAIN_FACTORS lookup table
const gainTable = `// Perceptual Loudness Normalization Factors:
// Ensures all authentic recordings start with consistent perceived loudness across environments
const SOUNDSCAPE_GAIN_FACTORS = {
    "media-rain-thunder": 2.25,        // Rain bed boosted so gentle rain matches other tracks
    "media-ocean-shoreline": 1.95,     // Real Gentle Coastline Wash boosted for clear presence
    "media-windstorm": 1.70,           // Windstorm atmospheric bed boost
    "media-howling-wind": 1.65,        // Howling windstorm boost
    "media-forest-breeze": 1.25,       // Forest breeze balanced
    "media-forest-wind": 1.25,         // Forest wind balanced
    "media-wind-birds": 1.30,          // Open windfield & birds
    "media-pretty-windy": 1.35,        // Windy field
    "media-wind-field": 1.35,          // Wind field
    "media-babbling-brook": 1.25,      // Babbling brook balanced
    "media-waterfall": 1.0,            // Waterfall is naturally loud
    "media-waterfall-brook": 1.05,     // Waterfall & brook
    "media-forest-rain": 1.05,         // Forest rain canopy
    "media-rain-roof": 1.05,           // Rain on roof
    "media-relaxing-rain": 1.10,       // Relaxing rain
    "media-forest-night": 1.20,        // Forest night crickets
    "media-ocean-swell": 1.0,          // Baseline ocean swell reference
    "media-ocean-waves": 1.15          // Crashing waves
};
`;

if (!audioEngine.includes('SOUNDSCAPE_GAIN_FACTORS')) {
    audioEngine = gainTable + '\n' + audioEngine;
    console.log('Added SOUNDSCAPE_GAIN_FACTORS table to audio-engine.js');
}

// Update volume calculation in startNoise
const oldVolLine = `        this.noiseFallbackSettings = null;
        this.noiseGain.gain.setTargetAtTime(vol, this.ctx.currentTime, 0.04);
        if (this.standaloneMediaAudio && !this.standaloneMediaAudio.paused) {
            this.standaloneMediaAudio.volume = Math.max(0, Math.min(1, Number(vol) || 0.5));
        }`;

const newVolLine = `        this.noiseFallbackSettings = null;
        const soundscapeGainFactor = (typeof SOUNDSCAPE_GAIN_FACTORS !== 'undefined' && SOUNDSCAPE_GAIN_FACTORS[type]) ? SOUNDSCAPE_GAIN_FACTORS[type] : 1.0;
        const calibratedVol = Math.max(0, Math.min(1.0, (Number(vol) || 0.5) * soundscapeGainFactor));
        this.noiseGain.gain.setTargetAtTime(calibratedVol, this.ctx.currentTime, 0.04);
        if (this.standaloneMediaAudio && !this.standaloneMediaAudio.paused) {
            this.standaloneMediaAudio.volume = Math.max(0, Math.min(1, Number(calibratedVol) || 0.5));
        }`;

if (audioEngine.includes(oldVolLine)) {
    audioEngine = audioEngine.replace(oldVolLine, newVolLine);
    console.log('Updated startNoise with calibrated loudness in audio-engine.js');
} else {
    console.warn('Could not find oldVolLine in audio-engine.js');
}

// Add DynamicsCompressor for media-rain-thunder in startSeamlessAudioLoop
const oldSrcConnect = `        // Voice A
        const gainA = ctx.createGain();
        gainA.gain.setValueAtTime(1.0, now);
        gainA.connect(targetGainNode);

        const srcA = ctx.createBufferSource();
        srcA.buffer = buffer;
        srcA.connect(gainA);
        srcA.start(now);`;

const newSrcConnect = `        // Voice A
        const gainA = ctx.createGain();
        gainA.gain.setValueAtTime(1.0, now);

        // Thunder-limiter: tame sudden thunder transients so rain bed can play loud & rich without clipping
        let intermediateNode = targetGainNode;
        if (this.activeNoiseType === "media-rain-thunder" && ctx.createDynamicsCompressor) {
            const thunderComp = ctx.createDynamicsCompressor();
            thunderComp.threshold.setValueAtTime(-14, now);
            thunderComp.knee.setValueAtTime(8, now);
            thunderComp.ratio.setValueAtTime(5, now);
            thunderComp.attack.setValueAtTime(0.003, now);
            thunderComp.release.setValueAtTime(0.18, now);
            gainA.connect(thunderComp);
            thunderComp.connect(targetGainNode);
        } else {
            gainA.connect(targetGainNode);
        }

        const srcA = ctx.createBufferSource();
        srcA.buffer = buffer;
        srcA.connect(gainA);
        srcA.start(now);`;

if (audioEngine.includes(oldSrcConnect)) {
    audioEngine = audioEngine.replace(oldSrcConnect, newSrcConnect);
    console.log('Added thunder peak limiter to startSeamlessAudioLoop in audio-engine.js');
} else {
    console.warn('Could not find oldSrcConnect in audio-engine.js');
}

fs.writeFileSync('js/audio-engine.js', audioEngine);

// =========================================================================
// 3. UPDATE js/app.js (Library Auto-Populate, Babbling Brook, Predefined Real Samples)
// =========================================================================
let appCode = fs.readFileSync('js/app.js', 'utf8');

// A. Update switchAppView to auto-populate Library with 'all'
const oldSwitchMarker = `        if (viewId === 'viewCustomBinaural') {
            viewId = 'viewBinaural';
            const adv = document.getElementById('binauralAdvancedDrawer');
            if (adv) adv.open = true;
        }`;

const newSwitchMarker = `        if (viewId === 'viewCustomBinaural') {
            viewId = 'viewBinaural';
            const adv = document.getElementById('binauralAdvancedDrawer');
            if (adv) adv.open = true;
        }
        if (viewId === 'viewLibrary') {
            // Auto-populate Library screen with ALL journeys and mixes on navigation
            if (typeof renderLibraryView === 'function') {
                var libPills = document.querySelectorAll('.library-pill-btn');
                libPills.forEach(function(b) {
                    b.classList.toggle('active', b.getAttribute('data-lib-filter') === 'all');
                });
                var sInput = document.getElementById('inputLibrarySearch');
                if (sInput) sInput.value = '';
                renderLibraryView('all', '');
            }
        }`;

if (appCode.includes(oldSwitchMarker)) {
    appCode = appCode.replace(oldSwitchMarker, newSwitchMarker);
    console.log('Added automatic Library population on view switch in app.js');
} else {
    console.warn('Could not find oldSwitchMarker in app.js');
}

// B. Update detectAtmosphereFromJourney to support brook / waterfall / stream
const oldAtmoDetectRain = `    if (text.includes('rain') || text.includes('thunder') || text.includes('storm') || text.includes('drizzle') || text.includes('water') || text.includes('shower') || text.includes('stress')) {`;
const newAtmoDetectRain = `    if (text.includes('rain') || text.includes('thunder') || text.includes('storm') || text.includes('drizzle') || text.includes('water') || text.includes('shower') || text.includes('stress') || text.includes('brook') || text.includes('stream') || text.includes('waterfall')) {`;

if (appCode.includes(oldAtmoDetectRain)) {
    appCode = appCode.replace(oldAtmoDetectRain, newAtmoDetectRain);
    console.log('Updated detectAtmosphereFromJourney for water/brook/stream');
} else {
    console.warn('Could not find oldAtmoDetectRain');
}

// C. Update JOURNEY_METADATA_MAP with Babbling Brook
const oldJourneyMapMarker = `    'total-reset': { title: 'Total Multi-Modal Reset', sub: 'All 3 Modules (Notch + CR Neuromodulation + Theta)' },`;
const newJourneyMapMarker = `    'total-reset': { title: 'Total Multi-Modal Reset', sub: 'All 3 Modules (Notch + CR Neuromodulation + Theta)' },
    'babbling-brook': { title: 'Babbling Brook Stream', sub: 'Mountain Stream & Gentle Alpha Flow (8 Hz)' },`;

if (!appCode.includes(`'babbling-brook':`)) {
    appCode = appCode.replace(oldJourneyMapMarker, newJourneyMapMarker);
    console.log('Added babbling-brook to JOURNEY_METADATA_MAP in app.js');
}

// D. Update getDefaultFavoritesList to include Babbling Brook by default
const oldDefaultFavs = `function getDefaultFavoritesList() {
    return [
        'total-reset',        // All 3 modules (Notch + CR Neuromodulation + Binaurals)
        'oceanic-breath',     // All 3 modules + Breathing Swell
        'focus',              // Multi-modal calm focus
        'gamma40-sensory'     // Gamma 40 as LAST favorite!
    ];
}`;

const newDefaultFavs = `function getDefaultFavoritesList() {
    return [
        'total-reset',        // All 3 modules (Notch + CR Neuromodulation + Binaurals)
        'babbling-brook',     // Babbling Brook Stream (New Default Favorite)
        'oceanic-breath',     // All 3 modules + Breathing Swell
        'focus',              // Multi-modal calm focus
        'gamma40-sensory'     // Gamma 40 as LAST favorite!
    ];
}`;

if (appCode.includes(oldDefaultFavs)) {
    appCode = appCode.replace(oldDefaultFavs, newDefaultFavs);
    console.log('Updated getDefaultFavoritesList with babbling-brook in app.js');
} else {
    console.warn('Could not find oldDefaultFavs');
}

// E. Add babbling-brook preset handler and upgrade predefined journeys to real samples in applyInstantTherapyPreset
const oldOceanicBlock = `        if (presetKey === 'oceanic-breath') {
        journeyName = 'Oceanic Breathing Reset';
        if (noiseTypeEl) noiseTypeEl.value = 'media-ocean-swell';
        if (noiseVolEl) noiseVolEl.value = '0.45';
        if (reverbSlider) reverbSlider.value = '0.25';
        if (swellCheck) swellCheck.checked = true;
        if (duskCheck) duskCheck.checked = true;
        if (binauralCarrierEl) binauralCarrierEl.value = 'pink';
        if (binauralProgramEl) binauralProgramEl.value = 'calm-focus';
        if (binauralDurationEl) binauralDurationEl.value = '30';
        if (binauralVolEl) binauralVolEl.value = '0.35';
        const crRange = document.getElementById('therapyRange');
        if (crRange) crRange.value = '0.1667';
        activePresetModules = { noise: true, therapy: true, binaural: true };
    } else if (presetKey === 'total-reset') {
        journeyName = 'Total Multi-Modal Reset';
        if (noiseTypeEl) noiseTypeEl.value = 'brown';`;

const newOceanicBlock = `        if (presetKey === 'babbling-brook') {
        journeyName = 'Babbling Brook Stream';
        if (noiseTypeEl) noiseTypeEl.value = 'media-babbling-brook';
        if (noiseVolEl) noiseVolEl.value = '0.52';
        if (reverbSlider) reverbSlider.value = '0.22';
        if (swellCheck) swellCheck.checked = false;
        if (duskCheck) duskCheck.checked = false;
        if (orbitCheck) orbitCheck.checked = true;

        if (binauralCarrierEl) binauralCarrierEl.value = 'sine';
        if (binauralProgramEl) binauralProgramEl.value = 'calm-focus';
        if (binauralDurationEl) binauralDurationEl.value = '30';
        if (binauralVolEl) binauralVolEl.value = '0.28';

        if (noiseToggle) noiseToggle.checked = true;
        if (binauralToggle) binauralToggle.checked = true;
        if (crToggle) crToggle.checked = false;

    } else if (presetKey === 'oceanic-breath') {
        journeyName = 'Oceanic Breathing Reset';
        if (noiseTypeEl) noiseTypeEl.value = 'media-ocean-swell';
        if (noiseVolEl) noiseVolEl.value = '0.45';
        if (reverbSlider) reverbSlider.value = '0.25';
        if (swellCheck) swellCheck.checked = true;
        if (duskCheck) duskCheck.checked = true;
        if (binauralCarrierEl) binauralCarrierEl.value = 'pink';
        if (binauralProgramEl) binauralProgramEl.value = 'calm-focus';
        if (binauralDurationEl) binauralDurationEl.value = '30';
        if (binauralVolEl) binauralVolEl.value = '0.35';
        const crRange = document.getElementById('therapyRange');
        if (crRange) crRange.value = '0.1667';
        activePresetModules = { noise: true, therapy: true, binaural: true };
    } else if (presetKey === 'total-reset') {
        journeyName = 'Total Multi-Modal Reset';
        if (noiseTypeEl) noiseTypeEl.value = 'media-ocean-swell';`;

if (appCode.includes(oldOceanicBlock)) {
    appCode = appCode.replace(oldOceanicBlock, newOceanicBlock);
    console.log('Added babbling-brook handler and updated total-reset to media-ocean-swell');
} else {
    console.warn('Could not find oldOceanicBlock');
}

// Update other journeys to real samples
// sleep -> media-ocean-waves
appCode = appCode.replace(
    `if (presetKey === 'sleep') {\n        journeyName = 'Deep Sleep Sanctuary';\n        if (noiseTypeEl) noiseTypeEl.value = 'ocean';`,
    `if (presetKey === 'sleep') {\n        journeyName = 'Deep Sleep Sanctuary';\n        if (noiseTypeEl) noiseTypeEl.value = 'media-ocean-waves';`
);

// focus -> media-wind-birds
appCode = appCode.replace(
    `if (presetKey === 'focus') {\n        journeyName = 'Calm Focus & Flow';\n        if (noiseTypeEl) noiseTypeEl.value = 'green';`,
    `if (presetKey === 'focus') {\n        journeyName = 'Calm Focus & Flow';\n        if (noiseTypeEl) noiseTypeEl.value = 'media-wind-birds';`
);

// stress -> media-forest-rain
appCode = appCode.replace(
    `if (presetKey === 'stress') {\n        journeyName = 'Anxiety & Stress Reset';\n        if (noiseTypeEl) noiseTypeEl.value = 'media-relaxing-rain';`,
    `if (presetKey === 'stress') {\n        journeyName = 'Anxiety & Stress Reset';\n        if (noiseTypeEl) noiseTypeEl.value = 'media-forest-rain';`
);

// theta-sweep -> media-rain-roof
appCode = appCode.replace(
    `if (presetKey === 'theta-sweep') {\n        journeyName = 'S-Curve Deep Theta Sweep';\n        if (noiseTypeEl) noiseTypeEl.value = 'brown';`,
    `if (presetKey === 'theta-sweep') {\n        journeyName = 'S-Curve Deep Theta Sweep';\n        if (noiseTypeEl) noiseTypeEl.value = 'media-rain-roof';`
);

// sanctuary-8d -> media-forest-wind
appCode = appCode.replace(
    `if (presetKey === 'sanctuary-8d') {\n        journeyName = 'Sanctuary 8D Spatial Diffusion';\n        if (noiseTypeEl) noiseTypeEl.value = 'pink';`,
    `if (presetKey === 'sanctuary-8d') {\n        journeyName = 'Sanctuary 8D Spatial Diffusion';\n        if (noiseTypeEl) noiseTypeEl.value = 'media-forest-wind';`
);

// wind-whiteout -> media-howling-wind
appCode = appCode.replace(
    `if (presetKey === 'wind-whiteout') {\n        journeyName = 'Windstorm Sensory Shield';\n        if (noiseTypeEl) noiseTypeEl.value = 'media-windstorm';`,
    `if (presetKey === 'wind-whiteout') {\n        journeyName = 'Windstorm Sensory Shield';\n        if (noiseTypeEl) noiseTypeEl.value = 'media-howling-wind';`
);

// F. Ensure initLibraryView calls renderLibraryView('all', '')
const oldInitLibEnd = `    var btnNew = document.getElementById('btnLibraryCreateNewMix');
    if (btnNew) {
        btnNew.addEventListener('click', function() {
            if (typeof switchAppView === 'function') {
                switchAppView('viewTherapySuite');
            }
        });
    }
}`;

const newInitLibEnd = `    var btnNew = document.getElementById('btnLibraryCreateNewMix');
    if (btnNew) {
        btnNew.addEventListener('click', function() {
            if (typeof switchAppView === 'function') {
                switchAppView('viewTherapySuite');
            }
        });
    }

    // Auto-populate with 'all' immediately on initial startup
    renderLibraryView('all', '');
}`;

if (appCode.includes(oldInitLibEnd)) {
    appCode = appCode.replace(oldInitLibEnd, newInitLibEnd);
    console.log('Updated initLibraryView to auto-populate immediately in app.js');
} else {
    console.warn('Could not find oldInitLibEnd in app.js');
}

fs.writeFileSync('js/app.js', appCode);

// =========================================================================
// 4. SYNC TO www AND ios
// =========================================================================
const filesToSync = ['index.html', 'js/app.js', 'js/audio-engine.js'];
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

console.log('ALL UPDATES APPLIED SUCCESSFULLY.');
