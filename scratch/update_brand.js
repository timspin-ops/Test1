const fs = require('fs');

// 1. capacitor.config.json
let cap = JSON.parse(fs.readFileSync('capacitor.config.json', 'utf8'));
cap.appName = 'CortexWave';
fs.writeFileSync('capacitor.config.json', JSON.stringify(cap, null, 2), 'utf8');

// 2. package.json
let pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
pkg.name = 'cortexwave';
fs.writeFileSync('package.json', JSON.stringify(pkg, null, 2), 'utf8');

// 3. Info.plist
let plist = fs.readFileSync('ios/App/App/Info.plist', 'utf8');
plist = plist.replace('<string>AcuTone</string>', '<string>CortexWave</string>');
plist = plist.replace('<string>Tinie</string>', '<string>CortexWave</string>');
fs.writeFileSync('ios/App/App/Info.plist', plist, 'utf8');

// 4. AppDelegate.swift
let appDelegate = fs.readFileSync('ios/App/App/AppDelegate.swift', 'utf8');
appDelegate = appDelegate.replace(/\[AcuTone\]/g, '[CortexWave]');
appDelegate = appDelegate.replace(/acutone_/g, 'cortexwave_');
fs.writeFileSync('ios/App/App/AppDelegate.swift', appDelegate, 'utf8');

// 5. index.html
let html = fs.readFileSync('index.html', 'utf8');
html = html.split('AcuTone').join('CortexWave');
html = html.split('data-brand="acutone"').join('data-brand="cortexwave"');
fs.writeFileSync('index.html', html, 'utf8');

// 6. js/audio-engine.js
let audio = fs.readFileSync('js/audio-engine.js', 'utf8');
audio = audio.split('AcuTone').join('CortexWave');
audio = audio.split('window.acutone').join('window.cortexwave');
fs.writeFileSync('js/audio-engine.js', audio, 'utf8');

// 7. js/app.js
let app = fs.readFileSync('js/app.js', 'utf8');
app = app.split('AcuTone').join('CortexWave');
app = app.split('window.acutone').join('window.cortexwave');
app = app.split("'acutone:").join("'cortexwave:");
fs.writeFileSync('js/app.js', app, 'utf8');

console.log('Successfully updated brand to CortexWave across all files.');
