const fs = require('fs');

// 1. Copy MP3 file to js/media/sunlight-leaves.mp3 and www/js/media/sunlight-leaves.mp3
const srcMp3 = 'Sound Samples/New Samples/Sunlight Through Leaves Mix 01.mp3';
if (!fs.existsSync(srcMp3)) {
    console.error('Source MP3 not found:', srcMp3);
    process.exit(1);
}
fs.copyFileSync(srcMp3, 'js/media/sunlight-leaves.mp3');
fs.copyFileSync(srcMp3, 'www/js/media/sunlight-leaves.mp3');
if (fs.existsSync('ios/App/App/public/js/media')) {
    fs.copyFileSync(srcMp3, 'ios/App/App/public/js/media/sunlight-leaves.mp3');
}
console.log('1. Copied Sunlight Through Leaves Mix 01.mp3 -> js/media/sunlight-leaves.mp3 (& www/ & ios/).');

// 2. Update js/audio-engine.js
let ae = fs.readFileSync('js/audio-engine.js', 'utf8');
if (!ae.includes('"media-sunlight-leaves"')) {
    ae = ae.replace(
        '"media-neon-sunrise": 1.15,',
        '"media-neon-sunrise": 1.15,\n    "media-sunlight-leaves": 1.15,'
    );
    ae = ae.replace(
        '"media-neon-sunrise": "neon-sunrise.mp3",',
        '"media-neon-sunrise": "neon-sunrise.mp3",\n                    "media-sunlight-leaves": "sunlight-leaves.mp3",'
    );
    fs.writeFileSync('js/audio-engine.js', ae, 'utf8');
    console.log('2. Updated js/audio-engine.js.');
}

// 3. Update index.html
let html = fs.readFileSync('index.html', 'utf8');

// 3a. Add Library Card after Neon Sunrise
const neonCardTarget = `                    <!-- 4. Neon Sunrise (Atmospheric Dawn Ambient Mix by Chris Rose) -->
                    <div class="sleep-journey-card instant-therapy-btn" data-preset="neon-sunrise" id="btnPresetNeonSunrise" role="button" tabindex="0">
                        <span class="btn-card-fav" data-fav-id="neon-sunrise" role="button" tabindex="0" title="Toggle Quick Favorite" aria-label="Favorite Neon Sunrise">☆</span>
                        <div class="sleep-card-icon"><span style="font-size: 26px;">🌅</span></div>
                        <div class="sleep-card-info">
                            <div style="display: flex; align-items: center; justify-content: space-between; gap: 4px;">
                                <strong>Neon Sunrise</strong>
                                <span class="pitch-req-pill" data-pitch-req-badge="true">🔒 Match Pitch First</span>
                            </div>
                            <span>Atmospheric Dawn Sanctuary by Chris Rose · STD Notch + Warm Ember + 8D Spatial</span>
                        </div>
                        <span class="sleep-card-badge">&#9654; Play Ambient Mix</span>
                    </div>`;

const sunlightCardAddition = neonCardTarget + `

                    <!-- 5. Sunlight Through Leaves (Woodland Canopy Ambient Mix by Chris Rose) -->
                    <div class="sleep-journey-card instant-therapy-btn" data-preset="sunlight-leaves" id="btnPresetSunlightLeaves" role="button" tabindex="0">
                        <span class="btn-card-fav" data-fav-id="sunlight-leaves" role="button" tabindex="0" title="Toggle Quick Favorite" aria-label="Favorite Sunlight Through Leaves">☆</span>
                        <div class="sleep-card-icon"><span style="font-size: 26px;">🍃</span></div>
                        <div class="sleep-card-info">
                            <div style="display: flex; align-items: center; justify-content: space-between; gap: 4px;">
                                <strong>Sunlight Through Leaves</strong>
                                <span class="pitch-req-pill" data-pitch-req-badge="true">🔒 Match Pitch First</span>
                            </div>
                            <span>Woodland Canopy Sanctuary by Chris Rose · STD Notch + Dappled Light + 8D Spatial</span>
                        </div>
                        <span class="sleep-card-badge">&#9654; Play Ambient Mix</span>
                    </div>`;

if (!html.includes('data-preset="sunlight-leaves"')) {
    if (!html.includes(neonCardTarget)) {
        console.error('Could not find neonCardTarget in index.html');
        process.exit(1);
    }
    html = html.replace(neonCardTarget, sunlightCardAddition);
}

// 3b. Add Option in #noiseType under ✨ Ambient Mixes
const neonOptionTarget = '<option value="media-neon-sunrise">🌅 Neon Sunrise</option>';
const sunlightOptionAddition = neonOptionTarget + '\n                                    <option value="media-sunlight-leaves">🍃 Sunlight Through Leaves</option>';
if (!html.includes('value="media-sunlight-leaves"')) {
    html = html.replace(neonOptionTarget, sunlightOptionAddition);
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('3. Updated index.html.');

// 4. Update js/app.js
let app = fs.readFileSync('js/app.js', 'utf8');

if (!app.includes('media-sunlight-leaves')) {
    // Visualizer profile
    app = app.replace(
        "if (activeType === 'media-kailash-path' || activeType === 'kailash-path' || activeType === 'media-neon-sunrise' || activeType === 'neon-sunrise') {",
        "if (activeType === 'media-kailash-path' || activeType === 'kailash-path' || activeType === 'media-neon-sunrise' || activeType === 'neon-sunrise' || activeType === 'media-sunlight-leaves' || activeType === 'sunlight-leaves') {"
    );

    // Palette
    app = app.replace(
        "'media-neon-sunrise':    { primary: [251, 146, 60], secondary: [168, 85, 247], core: [255, 243, 210], label: 'Neon Sunrise' },",
        "'media-neon-sunrise':    { primary: [251, 146, 60], secondary: [168, 85, 247], core: [255, 243, 210], label: 'Neon Sunrise' },\n    'media-sunlight-leaves': { primary: [52, 211, 153], secondary: [250, 204, 21], core: [220, 252, 231], label: 'Sunlight Through Leaves' },"
    );

    // Short label
    app = app.replace(
        "'media-neon-sunrise': 'Neon Sunrise',",
        "'media-neon-sunrise': 'Neon Sunrise',\n            'media-sunlight-leaves': 'Sunlight Through Leaves',"
    );

    // Preset list
    app = app.replace(
        "'kailash-path', 'neon-sunrise',",
        "'kailash-path', 'neon-sunrise', 'sunlight-leaves',"
    );

    // Preset handler
    const neonPresetBlock = `    } else if (presetKey === 'neon-sunrise') {
        journeyName = 'Neon Sunrise (Wake Up)';
        if (noiseTypeEl) noiseTypeEl.value = 'media-neon-sunrise';
        if (noiseVolEl) noiseVolEl.value = '0.50';
        if (reverbSlider) reverbSlider.value = '0.18';
        if (notchCheck) notchCheck.checked = true;
        if (notchWidthEl) notchWidthEl.value = '0.1667';

        // Stimulating Wake-Up Binaural Entrainment (Theta 6 Hz -> Beta 18 Hz)
        if (binauralCarrierEl) binauralCarrierEl.value = 'pink';
        if (binauralProgramEl) binauralProgramEl.value = 'wake-up';
        if (binauralDurationEl) binauralDurationEl.value = '30';
        if (binauralVolEl) binauralVolEl.value = '0.14';

        if (noiseToggle) noiseToggle.checked = true;
        if (binauralToggle) binauralToggle.checked = true;
        if (crToggle) crToggle.checked = false;`;

    const sunlightPresetBlock = neonPresetBlock + `

    } else if (presetKey === 'sunlight-leaves') {
        journeyName = 'Sunlight Through Leaves';
        if (noiseTypeEl) noiseTypeEl.value = 'media-sunlight-leaves';
        if (noiseVolEl) noiseVolEl.value = '0.50';
        if (reverbSlider) reverbSlider.value = '0.18';
        if (orbitCheck) orbitCheck.checked = true;
        if (notchCheck) notchCheck.checked = true;
        if (notchWidthEl) notchWidthEl.value = '0.1667';

        if (binauralCarrierEl) binauralCarrierEl.value = 'sine';
        if (binauralProgramEl) binauralProgramEl.value = 'calm-focus';
        if (binauralDurationEl) binauralDurationEl.value = '30';
        if (binauralVolEl) binauralVolEl.value = '0.14';

        if (noiseToggle) noiseToggle.checked = true;
        if (binauralToggle) binauralToggle.checked = false;
        if (crToggle) crToggle.checked = false;`;

    app = app.replace(neonPresetBlock, sunlightPresetBlock);

    // Favorite metadata
    app = app.replace(
        "'neon-sunrise': { title: 'Neon Sunrise (Wake Up)', sub: 'Atmospheric dawn by Chris Rose · Beta (6 → 18 Hz) Binaural Stimulation' },",
        "'neon-sunrise': { title: 'Neon Sunrise (Wake Up)', sub: 'Atmospheric dawn by Chris Rose · Beta (6 → 18 Hz) Binaural Stimulation' },\n    'sunlight-leaves': { title: 'Sunlight Through Leaves', sub: 'Woodland canopy sanctuary by Chris Rose · STD Notch + 8D Spatial' },"
    );

    // Preload mapping
    app = app.replace(
        "else if (pKey === 'kailash-path') noiseTypeToPreload = 'media-kailash-path';",
        "else if (pKey === 'kailash-path') noiseTypeToPreload = 'media-kailash-path';\n            else if (pKey === 'sunlight-leaves') noiseTypeToPreload = 'media-sunlight-leaves';"
    );

    // Descriptions
    app = app.replace(
        "'media-neon-sunrise': 'Atmospheric dawn tapestry by Chris Rose to gently dissolve tinnitus into warmth.',",
        "'media-neon-sunrise': 'Atmospheric dawn tapestry by Chris Rose to gently dissolve tinnitus into warmth.',\n    'sunlight-leaves': 'Warm woodland canopy tapestry by Chris Rose for serene acoustic comfort and habituation.',\n    'media-sunlight-leaves': 'Warm woodland canopy tapestry by Chris Rose for serene acoustic comfort and habituation.',"
    );

    app = app.replace(
        "if (normTitle.includes('kailash') || normKey.includes('kailash')) {\n        return JOURNEY_DESCRIPTIONS['kailash-path'];\n    }",
        "if (normTitle.includes('kailash') || normKey.includes('kailash')) {\n        return JOURNEY_DESCRIPTIONS['kailash-path'];\n    }\n    if (normTitle.includes('sunlight') || normKey.includes('sunlight') || normTitle.includes('leaves')) {\n        return JOURNEY_DESCRIPTIONS['sunlight-leaves'];\n    }"
    );

    // Icon helper
    app = app.replace(
        "if (cat === 'sanctuary' || val.includes('sanctuary') || val.includes('kailash') || val.includes('sunrise') || val.includes('neon')) {",
        "if (cat === 'sanctuary' || val.includes('sanctuary') || val.includes('kailash') || val.includes('sunrise') || val.includes('neon') || val.includes('sunlight')) {"
    );

    fs.writeFileSync('js/app.js', app, 'utf8');
    console.log('4. Updated js/app.js.');
}

// 5. Sync to www/
['index.html', 'js/app.js', 'js/audio-engine.js'].forEach(file => {
    fs.copyFileSync(file, 'www/' + file);
    console.log('Synced ' + file + ' -> www/' + file);
});
