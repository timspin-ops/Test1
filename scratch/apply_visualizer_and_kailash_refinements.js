const fs = require('fs');

let app = fs.readFileSync('js/app.js', 'utf8');

// 1. Only run synthetic standalone simulation IF Web Audio analyser data is completely silent (all zeros)
const oldCheck = 'const isStandaloneActive = Boolean(audio.standaloneMediaAudio && !audio.standaloneMediaAudio.paused);\n        const isSoundscapeActive = isStandaloneActive;\n\n        if (isSoundscapeActive) {';

const newCheck = `const isStandaloneActive = Boolean(audio.standaloneMediaAudio && !audio.standaloneMediaAudio.paused);
        // Only synthesize if analyser has no active Web Audio signal (e.g. unrouted iOS audio element)
        let hasRealAudioSignal = false;
        for (let sIdx = 0; sIdx < 128; sIdx++) {
            if (dataArray[sIdx] > 10) { hasRealAudioSignal = true; break; }
        }
        const isSoundscapeActive = isStandaloneActive && !hasRealAudioSignal;

        if (isSoundscapeActive) {`;

if (app.includes(oldCheck)) {
    app = app.replace(oldCheck, newCheck);
    console.log('Fixed: visualizer only synthesizes fallback when Web Audio analyser has no real signal');
} else {
    console.log('Checking variation of isStandaloneActive...');
    app = app.replace(/const isStandaloneActive = Boolean\(audio\.standaloneMediaAudio && !audio\.standaloneMediaAudio\.paused\);\s*const isSoundscapeActive = isStandaloneActive;\s*if\s*\(isSoundscapeActive\)\s*\{/, newCheck);
    console.log('Replaced via regex');
}

// 2. Add Kailash Path profile to the fallback simulator so it matches Audacity's mountain ambient texture
const rainBlock = "if (activeType === 'media-relaxing-rain' || activeType === 'media-forest-rain' || activeType === 'rain') {";
const kailashBlock = `if (activeType === 'media-kailash-path' || activeType === 'kailash-path') {
                    // The Kailash Path: Himalayan ambient soundscape by Chris Rose (BinaryAudio)
                    // Deep singing bowl fundamental (216 Hz), harmonic drone (432 Hz), gentle mountain breeze & singing bells
                    const bowlDrone = Math.exp(-Math.pow((freq - 216) / 85, 2)) * (0.88 + 0.22 * Math.sin(timeSec * 0.38));
                    const bowlSecond = Math.exp(-Math.pow((freq - 432) / 130, 2)) * 0.62;
                    const mountainAir = Math.exp(-Math.pow((freq - 950) / 750, 2)) * 0.50 * (0.8 + 0.3 * Math.sin(timeSec * 0.22));
                    const bellOvertones = Math.exp(-Math.pow((freq - 2100) / 1100, 2)) * 0.32;
                    const rollOff = 1 / (1 + Math.pow(freq / 3800, 3));
                    profile = (bowlDrone + bowlSecond + mountainAir + bellOvertones) * rollOff;
                } else ` + rainBlock;

if (app.includes(rainBlock) && !app.includes("activeType === 'media-kailash-path'")) {
    app = app.replace(rainBlock, kailashBlock);
    console.log('Added media-kailash-path acoustic profile to visualizer fallback');
}

fs.writeFileSync('js/app.js', app, 'utf8');
console.log('Wrote updated js/app.js');
