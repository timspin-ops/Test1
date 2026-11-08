const fs = require('fs');

let content = fs.readFileSync('js/app.js', 'utf8');

// 1. Top of file migration block
if (!content.includes('migrateLegacyTinieKeys')) {
  const topBlock = `// js/app.js - Sonora Clinical Acoustic Suite Controller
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
})();
`;
  content = content.replace(/^\/\/ js\/app\.js - Clinical Tinnitus Suite Controller\r?\nvar TiniePro = null;\r?\n/, topBlock);
}

// 2. Update TiniePro definition and aliases
content = content.replace(
  /TiniePro = window\.tiniePro = window\.TiniePro = \{/g,
  "SonoraPro = TiniePro = window.sonoraPro = window.SonoraPro = window.tiniePro = window.TiniePro = {"
);

// 3. Update TiniePro storage keys
content = content.replace(
  "_storageKey: 'tinie_pro_unlocked',",
  "_storageKey: 'sonora_pro_unlocked',\n    _legacyStorageKey: 'tinie_pro_unlocked',"
);

// 4. Update isUnlocked
content = content.replace(
  "this._unlocked = localStorage.getItem(this._storageKey) === 'true';",
  "this._unlocked = (localStorage.getItem(this._storageKey) === 'true' || localStorage.getItem(this._legacyStorageKey) === 'true');"
);

// 5. Update unlock
content = content.replace(
  "localStorage.setItem(this._storageKey, 'true');",
  "localStorage.setItem(this._storageKey, 'true'); try { localStorage.setItem(this._legacyStorageKey, 'true'); } catch(_) {}"
);

// 6. Update lock
content = content.replace(
  "localStorage.removeItem(this._storageKey);",
  "localStorage.removeItem(this._storageKey); try { localStorage.removeItem(this._legacyStorageKey); } catch(_) {}"
);

// 7. Update dispatch and user-facing logs in TiniePro
content = content.replace(
  "window.dispatchEvent(new CustomEvent('tinie:pro-unlocked', { detail: { source } }));\n        addLogEntry('⭐ Tinie Pro™ Unlocked', `Full clinical suite activated (${source})`, 'system');",
  "window.dispatchEvent(new CustomEvent('sonora:pro-unlocked', { detail: { source } }));\n        window.dispatchEvent(new CustomEvent('tinie:pro-unlocked', { detail: { source } }));\n        addLogEntry('⭐ Sonora Pro™ Unlocked', `Full clinical suite activated (${source})`, 'system');"
);

content = content.replace(
  "window.dispatchEvent(new CustomEvent('tinie:pro-locked', { detail: { source } }));",
  "window.dispatchEvent(new CustomEvent('sonora:pro-locked', { detail: { source } }));\n        window.dispatchEvent(new CustomEvent('tinie:pro-locked', { detail: { source } }));"
);

content = content.replace(
  "contextEl.textContent = `Unlock ${featureName} and all advanced acoustic tools with Tinie Pro™.\`;",
  "contextEl.textContent = `Unlock ${featureName} and all advanced acoustic tools with Sonora Pro™.\`;"
);

content = content.replace(
  "const planLabel = productId === 'tinie_pro_lifetime' ? 'Tinie Pro Lifetime ($39.99 one-time)' : 'Tinie Pro Annual Membership ($19.99/yr · 7-Day Free Trial)';",
  "const planLabel = productId === 'tinie_pro_lifetime' ? 'Sonora Pro Lifetime ($39.99 one-time)' : 'Sonora Pro Annual Membership ($19.99/yr · 7-Day Free Trial)';"
);

content = content.replace(
  '"⚡ Tinie Pro™ In-App Purchase\\n\\n" +',
  '"⚡ Sonora Pro™ In-App Purchase\\n\\n" +'
);

content = content.replace(
  'alert("🎉 Purchase Successful! All Tinie Pro features, calibrated MP3 soundscapes, Acoustic CR neuromodulation, and waypoints are now fully unlocked.");',
  'alert("🎉 Purchase Successful! All Sonora Pro features, calibrated MP3 soundscapes, Acoustic CR neuromodulation, and waypoints are now fully unlocked.");'
);

content = content.replace(
  'alert("✓ Tinie Pro Lifetime is already active on this device.");',
  'alert("✓ Sonora Pro Lifetime is already active on this device.");'
);

content = content.replace(
  'alert("🎉 Code validated! Tinie Pro Lifetime unlocked.");',
  'alert("🎉 Code validated! Sonora Pro Lifetime unlocked.");'
);

content = content.replace(
  "const validCodes = ['PRO', 'CLINICAL', 'TEST', 'VIP', 'TINIE2026', 'DEMO', 'AUDIOLOGY', 'LIFETIME'];",
  "const validCodes = ['PRO', 'CLINICAL', 'TEST', 'VIP', 'SONORA2026', 'TINIE2026', 'DEMO', 'AUDIOLOGY', 'LIFETIME'];"
);

content = content.replace(
  "titleEl.textContent = unlocked ? '⭐ Tinie Pro™ (Lifetime)' : 'Free Simple Tier';",
  "titleEl.textContent = unlocked ? '⭐ Sonora Pro™ (Lifetime)' : 'Free Simple Tier';"
);

content = content.replace(
  "this.showPaywall('Tinie Pro Lifetime');",
  "this.showPaywall('Sonora Pro Lifetime');"
);

content = content.replace(
  "'Tinie Sound Relief provides calibrated Acoustic Coordinated Reset (CR) neuromodulation soundscapes, notched broadband noise, ' +",
  "'Sonora Sound Relief provides calibrated Acoustic Coordinated Reset (CR) neuromodulation soundscapes, notched broadband noise, ' +"
);

content = content.replace(
  "'<strong>Health Notice:</strong> Tinie Sound Relief is an acoustic wellness and sound habituation companion. ' +",
  "'<strong>Health Notice:</strong> Sonora Sound Relief is an acoustic wellness and sound habituation companion. ' +"
);

content = content.replace(
  "var plainText = 'TINIE SOUND RELIEF — ACOUSTIC WELLNESS & HABITUATION SUMMARY\\n' +",
  "var plainText = 'SONORA SOUND RELIEF — ACOUSTIC WELLNESS & HABITUATION SUMMARY\\n' +"
);

content = content.replace(
  "if (tierTitle) tierTitle.textContent = isPro ? 'Tinie Pro™ Full Access' : 'Free Acoustic Suite';",
  "if (tierTitle) tierTitle.textContent = isPro ? 'Sonora Pro™ Full Access' : 'Free Acoustic Suite';"
);

// Alias window resume/pause handlers
if (content.includes('window.tinieResumeTherapy =') && !content.includes('window.sonoraResumeTherapy =')) {
  content = content.replace(
    /window\.tinieResumeTherapy\s*=/g,
    'window.sonoraResumeTherapy = window.tinieResumeTherapy ='
  );
  content = content.replace(
    /window\.tiniePauseTherapy\s*=/g,
    'window.sonoraPauseTherapy = window.tiniePauseTherapy ='
  );
}

fs.writeFileSync('js/app.js', content, 'utf8');
console.log('Updated js/app.js successfully!');
