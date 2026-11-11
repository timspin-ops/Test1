const fs = require('fs');

// =========================================================================
// 1. UPDATE index.html - notchEnabled and toggleIntelligentInfillSetting checked
// =========================================================================
let html = fs.readFileSync('index.html', 'utf8');

html = html.replace(
    '<input type="checkbox" id="notchEnabled" class="sr-only">',
    '<input type="checkbox" id="notchEnabled" class="sr-only" checked>'
);

html = html.replace(
    '<input type="checkbox" id="toggleIntelligentInfillSetting" class="sr-only">',
    '<input type="checkbox" id="toggleIntelligentInfillSetting" class="sr-only" checked>'
);

fs.writeFileSync('index.html', html, 'utf8');
console.log('1. index.html updated: notchEnabled and toggleIntelligentInfillSetting checked by default.');

// =========================================================================
// 2. UPDATE js/app.js
// =========================================================================
let app = fs.readFileSync('js/app.js', 'utf8');

// A. In updateTherapyMix, do not forcibly disable notch if pitch not yet explicitly matched
const mixNotchOld = `        // DEFAULT TO ENABLED NOTCH ONLY if user has matched at least 1 tone
        const hasMatchedTone = hasMatchedAtLeastOneTone();
        const notchCheck = document.getElementById('notchEnabled');
        if (notchCheck) {
            if (!hasMatchedTone) {
                notchCheck.checked = false;
            } else if (!notchCheck.dataset.userExplicitlyUnchecked) {
                notchCheck.checked = true;
            }
        }

        const notchOn = Boolean(notchCheck?.checked) && hasMatchedTone;`;

const mixNotchNew = `        // Default to enabled notch filter when noise is active
        const hasMatchedTone = hasMatchedAtLeastOneTone();
        const notchCheck = document.getElementById('notchEnabled');
        if (notchCheck && !notchCheck.dataset.userExplicitlyUnchecked) {
            notchCheck.checked = true;
        }

        const notchOn = Boolean(notchCheck?.checked);`;

if (!app.includes(mixNotchOld)) {
    console.error('Could not find mixNotchOld in app.js');
    process.exit(1);
}
app = app.replace(mixNotchOld, mixNotchNew);
console.log('2a. updateTherapyMix notch logic updated.');

// B. In syncNotchSwitchUI, do not force notchCheck.checked = false
const syncNotchOld = `    if (!hasMatched && notchCheck) {
        notchCheck.checked = false;
    }
    const isActive = Boolean(notchCheck && notchCheck.checked && hasMatched);`;

const syncNotchNew = `    const isActive = Boolean(notchCheck && notchCheck.checked);`;

if (!app.includes(syncNotchOld)) {
    console.error('Could not find syncNotchOld in app.js');
    process.exit(1);
}
app = app.replace(syncNotchOld, syncNotchNew);
console.log('2b. syncNotchSwitchUI notch logic updated.');

// C. In applyModuleTurnOn, ensure notch and infill are active when Noise turns on
const applyNoiseOld = `    // Noise default when turned on: Notch ON, Infill ON
    if (toggle.id === 'masterNoiseToggle') {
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
    }`;

const applyNoiseNew = `    // Noise default when turned on: Notch ON, Infill ON
    if (toggle.id === 'masterNoiseToggle') {
        const notchCheck = document.getElementById('notchEnabled');
        if (notchCheck) {
            notchCheck.checked = true;
            delete notchCheck.dataset.userExplicitlyUnchecked;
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
    }`;

if (!app.includes(applyNoiseOld)) {
    console.error('Could not find applyNoiseOld in app.js');
    process.exit(1);
}
app = app.replace(applyNoiseOld, applyNoiseNew);
console.log('2c. applyModuleTurnOn noise turn on logic updated.');

// D. In initUnifiedHomeTrackCarousel, remove pitch gate that unchecks notchEnabled
const trackCarouselNotchOld = `            if (notchCheck.checked && !hasMatchedAtLeastOneTone()) {
                notchCheck.checked = false;
                syncNotchSwitchUI();
                requirePitchMatchGate('Tailored Notch Filter', () => {
                    notchCheck.checked = true;
                    syncNotchSwitchUI();
                    if (typeof updateTherapyMix === 'function') updateTherapyMix();
                });
                return;
            }`;

const trackCarouselNotchNew = `            if (!notchCheck.checked) {
                notchCheck.dataset.userExplicitlyUnchecked = 'true';
            } else {
                delete notchCheck.dataset.userExplicitlyUnchecked;
            }`;

if (!app.includes(trackCarouselNotchOld)) {
    console.error('Could not find trackCarouselNotchOld in app.js');
    process.exit(1);
}
app = app.replace(trackCarouselNotchOld, trackCarouselNotchNew);
console.log('2d. initUnifiedHomeTrackCarousel notch listener updated.');

fs.writeFileSync('js/app.js', app, 'utf8');
console.log('js/app.js updated successfully.');
