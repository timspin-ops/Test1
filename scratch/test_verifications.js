const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

// Check captureCurrentSuiteSettings
console.log('Checking captureCurrentSuiteSettings:');
console.log(src.includes('crFixedDuration: document.getElementById(\'fixedDuration\')?.value'));
console.log(src.includes('crDurationMode: document.querySelector(\'input[name="durationMode"]:checked\')?.value'));

// Check playRawMixLayers
console.log('Checking playRawMixLayers durationSettings:');
console.log(src.includes('var durMode = settings.crDurationMode || settings.durationMode'));
console.log(src.includes('durationSettings,'));

// Check prepareStudioFromCurrentPlayback
console.log('Checking prepareStudioFromCurrentPlayback:');
console.log(src.includes('noiseToggle.checked = Boolean(isNoiseOn)'));
console.log(src.includes('crToggle.checked = Boolean(isCROn)'));
console.log(src.includes('binToggle.checked = Boolean(isBinOn)'));

// Check normalizeSpectrumLevel
console.log('Checking normalizeSpectrumLevel:');
console.log(src.includes('Math.pow(x, 0.78)'));
