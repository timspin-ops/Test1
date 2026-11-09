const fs = require('fs');
const path = require('path');

const srcDir = path.join(process.cwd(), 'Sound Samples', 'New Samples');
const targetDirs = [
    path.join(process.cwd(), 'js', 'media'),
    path.join(process.cwd(), 'www', 'js', 'media'),
    path.join(process.cwd(), 'ios', 'App', 'App', 'public', 'js', 'media')
];

const fileMapping = [
    { src: 'Tim - kids playing.mp3', dest: 'kids-playing.mp3' },
    { src: 'Tim - Loud Waterfall.mp3', dest: 'waterfall-loud.mp3' },
    { src: 'Tim - Rain , Vegetation, Baratang Island.mp3', dest: 'rain-vegetation-island.mp3' },
    { src: 'Tim - Urban City occasional car, raining.mp3', dest: 'urban-rain-city.mp3' },
    { src: 'Tim - Waterfall Medium Flow.mp3', dest: 'waterfall-medium.mp3' },
    { src: 'Tim Cayotes in distance.mp3', dest: 'coyotes-distance.mp3' },
    { src: 'Tim Gentle Forest Stream .mp3', dest: 'gentle-forest-stream.mp3' },
    { src: 'Tim Gentle Rain 1.mp3', dest: 'gentle-rain-1.mp3' },
    { src: 'Tim Gentle Rain 2.mp3', dest: 'gentle-rain-2.mp3' },
    { src: 'Tim Gentle Wind 2.mp3', dest: 'gentle-wind.mp3' },
    { src: 'Tim Medium Rain .mp3', dest: 'medium-rain.mp3' },
    { src: 'Tim Mid To Hard Rainfall.mp3', dest: 'mid-hard-rainfall.mp3' },
    { src: 'Tim Ocean deep waves .mp3', dest: 'ocean-deep-waves.mp3' },
    { src: 'Tim Quiet forest, some birds.mp3', dest: 'quiet-forest-birds.mp3' },
    { src: 'Tim Rain Cabin Gentle.mp3', dest: 'rain-cabin-gentle.mp3' },
    { src: 'Tim Rain Driping Cabin Normalized.mp3', dest: 'rain-dripping-cabin.mp3' },
    { src: 'Tim Raining Cabin 1.mp3', dest: 'raining-cabin-1.mp3' },
    { src: 'Tim Slightly bigger foreest stream, still small.mp3', dest: 'forest-stream-medium.mp3' },
    { src: 'Tim Very Gentle Rain Normlaized.mp3', dest: 'very-gentle-rain.mp3' },
    { src: 'Tim Winter Forest Biird Sounds.mp3', dest: 'winter-forest-birds.mp3' },
    { src: 'Tim Wtare sloping on rocks at beach - Level 1.mp3', dest: 'beach-sloping-rocks.mp3' }
];

const preservedFiles = new Set([
    'kailash-path.mp3',
    'calystheranylen-rain-with-thunderstorm-370981.mp3'
]);

for (const destDir of targetDirs) {
    if (!fs.existsSync(destDir)) {
        fs.mkdirSync(destDir, { recursive: true });
    }

    // 1. Copy new samples
    for (const item of fileMapping) {
        const srcPath = path.join(srcDir, item.src);
        const destPath = path.join(destDir, item.dest);
        if (fs.existsSync(srcPath)) {
            fs.copyFileSync(srcPath, destPath);
            console.log(`Copied ${item.src} -> ${destPath}`);
        } else {
            console.error(`MISSING SOURCE: ${srcPath}`);
        }
    }

    // 2. Remove old samples that are neither new nor preserved
    const allowed = new Set([...preservedFiles, ...fileMapping.map(m => m.dest)]);
    const existing = fs.readdirSync(destDir);
    for (const file of existing) {
        if (!allowed.has(file)) {
            const removePath = path.join(destDir, file);
            fs.unlinkSync(removePath);
            console.log(`Deleted obsolete audio: ${removePath}`);
        }
    }

    console.log(`\nDir ${destDir} now contains ${fs.readdirSync(destDir).length} files.`);
}
console.log('Audio file deployment complete!');
