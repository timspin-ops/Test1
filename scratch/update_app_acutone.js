const fs = require('fs');

let content = fs.readFileSync('js/app.js', 'utf8');

// 1. Top of file migration block
const oldMigration = `// js/app.js - Sonora Clinical Acoustic Suite Controller
var SonoraPro = null;
var TiniePro = null;

// Transparent Backward Compatibility & Key Migration for existing users
(function migrateLegacyTinieKeys() {
    try {
        if (typeof localStorage === 'undefined') return;
        for (var i = 0; i < localStorage.length; i++) {
            var key = localStorage.key(i);
            if (key && key.startsWith('tinie_')) {
                var sonoraKey = 'sonora_' + key.substring(6);
                if (localStorage.getItem(sonoraKey) === null) {
                    localStorage.setItem(sonoraKey, localStorage.getItem(key));
                }
            }
        }
    } catch (_) {}
})();`;

const newMigration = `// js/app.js - AcuTone Clinical Acoustic Suite Controller
var AcuTonePro = null;
var SonoraPro = null;
var TiniePro = null;

// Transparent Backward Compatibility & Key Migration for existing users
(function migrateLegacyAcuToneKeys() {
    try {
        if (typeof localStorage === 'undefined') return;
        for (var i = 0; i < localStorage.length; i++) {
            var key = localStorage.key(i);
            if (key && (key.startsWith('tinie_') || key.startsWith('sonora_'))) {
                var suffix = key.startsWith('tinie_') ? key.substring(6) : key.substring(7);
                var acutoneKey = 'acutone_' + suffix;
                if (localStorage.getItem(acutoneKey) === null) {
                    localStorage.setItem(acutoneKey, localStorage.getItem(key));
                }
            }
        }
    } catch (_) {}
})();`;

content = content.replace(oldMigration, newMigration);

// 2. Add 'kailash-path' at top of JOURNEY_METADATA_MAP
if (!content.includes("'kailash-path':")) {
  content = content.replace(
    'JOURNEY_METADATA_MAP = {',
    "JOURNEY_METADATA_MAP = {\n    'kailash-path': { title: 'The Kailash Path', sub: 'Drawn out notes & spacey wisps · Tibetan mountain ambient journey' },"
  );
}

// 3. Add preset handler for 'kailash-path' in applyInstantTherapyPreset
if (!content.includes("presetKey === 'kailash-path'")) {
  const kailashBranch = `if (presetKey === 'kailash-path') {
        journeyName = 'The Kailash Path';
        if (noiseTypeEl) noiseTypeEl.value = 'media-kailash-path';
        if (noiseVolEl) noiseVolEl.value = '0.50';
        if (reverbSlider) reverbSlider.value = '0.15';
        if (swellCheck) swellCheck.checked = false;
        if (duskCheck) duskCheck.checked = false;
        if (orbitCheck) orbitCheck.checked = false;

        if (binauralCarrierEl) binauralCarrierEl.value = 'sine';
        if (binauralProgramEl) binauralProgramEl.value = 'calm-focus';
        if (binauralDurationEl) binauralDurationEl.value = '30';
        if (binauralVolEl) binauralVolEl.value = '0.15';

        if (noiseToggle) noiseToggle.checked = true;
        if (binauralToggle) binauralToggle.checked = false;
        if (crToggle) crToggle.checked = false;

    } else if (presetKey === 'babbling-brook') {`;

  content = content.replace("if (presetKey === 'babbling-brook') {", kailashBranch);
}

// 4. Update detectAtmosphereFromJourney for 'kailash'
if (!content.includes("text.includes('kailash')")) {
  content = content.replace(
    "if (text.includes('rain') ||",
    "if (text.includes('kailash') || text.includes('rain') ||"
  );
}

// 5. Update TiniePro / SonoraPro definitions to AcuTonePro
content = content.replace(
  "SonoraPro = TiniePro = window.sonoraPro = window.SonoraPro = window.tiniePro = window.TiniePro = {",
  "AcuTonePro = SonoraPro = TiniePro = window.acutonePro = window.AcuTonePro = window.sonoraPro = window.SonoraPro = window.tiniePro = window.TiniePro = {"
);

content = content.replace(
  "_storageKey: 'sonora_pro_unlocked',",
  "_storageKey: 'acutone_pro_unlocked',\n    _sonoraStorageKey: 'sonora_pro_unlocked',"
);

content = content.replace(
  "this._unlocked = (localStorage.getItem(this._storageKey) === 'true' || localStorage.getItem(this._legacyStorageKey) === 'true');",
  "this._unlocked = (localStorage.getItem(this._storageKey) === 'true' || localStorage.getItem(this._sonoraStorageKey) === 'true' || localStorage.getItem(this._legacyStorageKey) === 'true');"
);

content = content.replace(
  "localStorage.setItem(this._storageKey, 'true'); try { localStorage.setItem(this._legacyStorageKey, 'true'); } catch(_) {}",
  "localStorage.setItem(this._storageKey, 'true'); try { localStorage.setItem(this._sonoraStorageKey, 'true'); localStorage.setItem(this._legacyStorageKey, 'true'); } catch(_) {}"
);

content = content.replace(
  "localStorage.removeItem(this._storageKey); try { localStorage.removeItem(this._legacyStorageKey); } catch(_) {}",
  "localStorage.removeItem(this._storageKey); try { localStorage.removeItem(this._sonoraStorageKey); localStorage.removeItem(this._legacyStorageKey); } catch(_) {}"
);

content = content.replace(
  "window.dispatchEvent(new CustomEvent('sonora:pro-unlocked', { detail: { source } }));",
  "window.dispatchEvent(new CustomEvent('acutone:pro-unlocked', { detail: { source } }));\n        window.dispatchEvent(new CustomEvent('sonora:pro-unlocked', { detail: { source } }));"
);

content = content.replace(
  "window.dispatchEvent(new CustomEvent('sonora:pro-locked', { detail: { source } }));",
  "window.dispatchEvent(new CustomEvent('acutone:pro-locked', { detail: { source } }));\n        window.dispatchEvent(new CustomEvent('sonora:pro-locked', { detail: { source } }));"
);

content = content.replace(/Sonora Pro™/g, 'AcuTone Pro™');
content = content.replace(/Sonora Pro Lifetime/g, 'AcuTone Pro Lifetime');
content = content.replace(/Sonora Pro Annual/g, 'AcuTone Pro Annual');
content = content.replace(/Sonora Pro/g, 'AcuTone Pro');
content = content.replace(/Sonora Sound Relief/g, 'AcuTone Sound Relief');
content = content.replace(/SONORA SOUND RELIEF/g, 'ACUTONE SOUND RELIEF');

// Valid promo codes
content = content.replace(
  "['PRO', 'CLINICAL', 'TEST', 'VIP', 'SONORA2026', 'TINIE2026', 'DEMO', 'AUDIOLOGY', 'LIFETIME']",
  "['PRO', 'CLINICAL', 'TEST', 'VIP', 'ACUTONE', 'ACUTONE2026', 'SONORA2026', 'TINIE2026', 'DEMO', 'AUDIOLOGY', 'LIFETIME']"
);

// Window resume / pause aliases
content = content.replace(
  /window\.sonoraResumeTherapy = window\.tinieResumeTherapy =/g,
  'window.acutoneResumeTherapy = window.sonoraResumeTherapy = window.tinieResumeTherapy ='
);
content = content.replace(
  /window\.sonoraPauseTherapy = window\.tiniePauseTherapy =/g,
  'window.acutonePauseTherapy = window.sonoraPauseTherapy = window.tiniePauseTherapy ='
);

fs.writeFileSync('js/app.js', content, 'utf8');
console.log('Updated js/app.js successfully for AcuTone and The Kailash Path!');
