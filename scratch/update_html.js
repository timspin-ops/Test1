const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

// Replacements
html = html.replace(/<title>Tinie: Acoustic Soundscape & Wellness Companion<\/title>/g, '<title>Sonora: Acoustic Soundscape & Wellness Companion</title>');
html = html.replace(/<h1 class="consumer-logo">Tinie<\/h1>/g, '<h1 class="consumer-logo">Sonora</h1>');
html = html.replace(/<strong>Intelligent Sleep Staging:<\/strong> Tinie starts with/g, '<strong>Intelligent Sleep Staging:</strong> Sonora starts with');
html = html.replace(/total time Tinie sound was playing/g, 'total time Sonora sound was playing');
html = html.replace(/Why Tinie Was Built: A Personal Journey/g, 'Why Sonora Was Built: A Personal Journey');
html = html.replace(/"I built Tinie out of personal necessity/g, '"I built Sonora out of personal necessity');
html = html.replace(/Tinie is an acoustic comfort, sound relaxation/g, 'Sonora is an acoustic comfort, sound relaxation');
html = html.replace(/✓ How Tinie Helps:/g, '✓ How Sonora Helps:');
html = html.replace(/📘 How to Use Tinie \(Simple Step-by-Step Guide\)/g, '📘 How to Use Sonora (Simple Step-by-Step Guide)');
html = html.replace(/Tinie gives you both independent tone matching/g, 'Sonora gives you both independent tone matching');
html = html.replace(/Tinie incorporates five established clinical acoustic mechanisms/g, 'Sonora incorporates five established clinical acoustic mechanisms');
html = html.replace(/Tinie uses S-curve frequency trajectories/g, 'Sonora uses S-curve frequency trajectories');
html = html.replace(/Tinie is engineered from the ground up to be/g, 'Sonora is engineered from the ground up to be');
html = html.replace(/Tinie functions completely without internet access/g, 'Sonora functions completely without internet access');
html = html.replace(/Important Health Notice:<\/strong> Tinie is an acoustic/g, 'Important Health Notice:</strong> Sonora is an acoustic');
html = html.replace(/<strong>Wellness Safety Notice:<\/strong> Tinie is a non-medical/g, '<strong>Wellness Safety Notice:</strong> Sonora is a non-medical');
html = html.replace(/TINIE CLINICAL PRO™ IN-APP PURCHASE & UPGRADE PAYWALL MODAL/g, 'SONORA CLINICAL PRO™ IN-APP PURCHASE & UPGRADE PAYWALL MODAL');
html = html.replace(/Unlock Tinie Pro™/g, 'Unlock Sonora Pro™');
html = html.replace(/<!-- Tinie Membership & License Status Card/g, '<!-- Sonora Membership & License Status Card');
html = html.replace(/These frequencies \(Hz\) are what Tinie uses/g, 'These frequencies (Hz) are what Sonora uses');
html = html.replace(/so Tinie can automatically restore balance/g, 'so Sonora can automatically restore balance');
html = html.replace(/Tinie has generated a personalized compensation EQ curve/g, 'Sonora has generated a personalized compensation EQ curve');
html = html.replace(/<h2 id="onboardingTitle" class="wizard-title">Welcome to Tinie<\/h2>/g, '<h2 id="onboardingTitle" class="wizard-title">Welcome to Sonora</h2>');
html = html.replace(/Tinie is a personalized acoustic comfort and habituation aid/g, 'Sonora is a personalized acoustic comfort and habituation aid');
html = html.replace(/<strong>Non-Medical Tool:<\/strong> Tinie is an acoustic/g, '<strong>Non-Medical Tool:</strong> Sonora is an acoustic');
html = html.replace(/<h2 id="settingsModalTitle" class="wizard-title">Tinie Settings<\/h2>/g, '<h2 id="settingsModalTitle" class="wizard-title">Sonora Settings</h2>');
html = html.replace(/id="settingsMembershipTierTitle">Tinie Pro™ Full Access<\/strong>/g, 'id="settingsMembershipTierTitle">Sonora Pro™ Full Access</strong>');
html = html.replace(/Tinie uses acoustic habituation/g, 'Sonora uses acoustic habituation');
html = html.replace(/id="tinieProModal"/g, 'id="tinieProModal" data-brand="sonora"');

fs.writeFileSync('index.html', html, 'utf8');
console.log('index.html updated successfully');
