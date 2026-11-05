const fs = require('fs');
const path = require('path');

const ROOT = 'c:/Users/timsp/OneDrive/Desktop/Test1';
const SAMPLES_DIR = path.join(ROOT, 'Sound Samples');

const FILE_MAP = {
    'Ocean2 More swell.mp3': 'ocean-swell.mp3',
    'Ocean 3 waves crashing.mp3': 'ocean-waves.mp3',
    'Ocean1.mp3': 'ocean-shoreline.mp3',
    'Forest rain 1.mp3': 'forest-rain.mp3',
    'Rain Outside on roof.mp3': 'rain-roof.mp3',
    'Forest Wind few Birds 1.mp3': 'forest-breeze.mp3',
    'Forest Wind few birds.mp3': 'forest-wind.mp3',
    'Bit of wind, birds.mp3': 'wind-birds.mp3',
    'Howling Wind.mp3': 'howling-wind.mp3',
    'Pretty Windy.mp3': 'pretty-windy.mp3',
    'Wind Field 1.mp3': 'wind-field.mp3',
    'Waterfall 1.mp3': 'waterfall.mp3',
    'Babbling Brook.mp3': 'babbling-brook.mp3',
    'Waterfall Babbling Brook.mp3': 'waterfall-brook.mp3'
};

const DEST_DIRS = [
    path.join(ROOT, 'js/media'),
    path.join(ROOT, 'www/js/media'),
    path.join(ROOT, 'ios/App/App/public/js/media')
];

DEST_DIRS.forEach(d => fs.mkdirSync(d, { recursive: true }));

for (const [sourceName, targetName] of Object.entries(FILE_MAP)) {
    const srcPath = path.join(SAMPLES_DIR, sourceName);
    if (!fs.existsSync(srcPath)) {
        console.warn('Source file not found:', srcPath);
        continue;
    }
    const stat = fs.statSync(srcPath);
    console.log(`Copying ${sourceName} (${(stat.size / (1024*1024)).toFixed(2)} MB) -> ${targetName}`);
    for (const destDir of DEST_DIRS) {
        fs.copyFileSync(srcPath, path.join(destDir, targetName));
    }
}

console.log('All audio files deployed successfully.');
