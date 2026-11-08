const fs = require('fs');

let eng = fs.readFileSync('js/audio-engine.js', 'utf8');

// 1. SOUNDSCAPE_GAIN_FACTORS
if (!eng.includes('"media-kailash-path":')) {
  eng = eng.replace(
    'const SOUNDSCAPE_GAIN_FACTORS = {',
    'const SOUNDSCAPE_GAIN_FACTORS = {\n    "media-kailash-path": 1.15,        // The Kailash Path ambient mountain tapestry'
  );
}

// 2. files mapping
if (!eng.includes('"media-kailash-path": "kailash-path.mp3"')) {
  eng = eng.replace(
    'const files = {',
    'const files = {\n                    "media-kailash-path": "kailash-path.mp3",'
  );
}

// 3. startSeamlessAudioLoop silence detection & smooth crossfade
const oldLoopHeader = `        const dur = buffer.duration;
        // Deep equal-power crossfade duration: 5.0 seconds (or 10% for short tracks)
        const xfade = Math.max(2.5, Math.min(6.0, dur * 0.10));
        const activeSegment = Math.max(1.0, dur - xfade);`;

const newLoopHeader = `        let dur = buffer.duration;
        let trailingSilenceSec = 0;

        // Auto-detect trailing silence in the PCM audio buffer (e.g. tracks that end in silence)
        try {
            const channelData = buffer.getChannelData(0);
            const sampleRate = buffer.sampleRate;
            let lastAudibleSample = channelData.length - 1;
            const silenceThreshold = 0.004; // ~ -48 dB silence gate
            while (lastAudibleSample > 0 && Math.abs(channelData[lastAudibleSample]) < silenceThreshold) {
                lastAudibleSample--;
            }
            const audibleDuration = (lastAudibleSample + 1) / sampleRate;
            if (audibleDuration < dur - 1.0) {
                trailingSilenceSec = dur - audibleDuration;
                dur = Math.max(6.0, audibleDuration);
            }
        } catch (_) {}

        // For longer ambient / music soundscapes (like The Kailash Path), use a generous equal-power crossfade (8-10s)
        const isLongTrack = dur >= 60;
        const xfade = isLongTrack
            ? Math.max(6.0, Math.min(10.0, dur * 0.05))
            : Math.max(2.5, Math.min(6.0, dur * 0.10));
        const activeSegment = Math.max(1.0, dur - xfade);`;

eng = eng.replace(oldLoopHeader, newLoopHeader);

// 4. Rebrand Sonora -> AcuTone in audio-engine.js
eng = eng.replace(/Sonora Masking Therapy/g, 'AcuTone Masking Therapy');
eng = eng.replace(/Sonora Sound Relief/g, 'AcuTone Sound Relief');
eng = eng.replace(/Sonora Auditory Care/g, 'AcuTone Auditory Care');
eng = eng.replace(/Sonora Brainwave Entrainment/g, 'AcuTone Brainwave Entrainment');
eng = eng.replace(/Sonora Desynchronization Therapy/g, 'AcuTone Desynchronization Therapy');
eng = eng.replace(/sonora_intelligent_infill/g, 'acutone_intelligent_infill');
eng = eng.replace(/sonora_intelligent_infill_spread/g, 'acutone_intelligent_infill_spread');

eng = eng.replace(
  /if \(typeof window\.sonoraResumeTherapy === 'function'\) window\.sonoraResumeTherapy\(\);/g,
  "if (typeof window.acutoneResumeTherapy === 'function') window.acutoneResumeTherapy();\n                    else if (typeof window.sonoraResumeTherapy === 'function') window.sonoraResumeTherapy();"
);

eng = eng.replace(
  /if \(typeof window\.sonoraPauseTherapy === 'function'\) window\.sonoraPauseTherapy\(\);/g,
  "if (typeof window.acutonePauseTherapy === 'function') window.acutonePauseTherapy();\n                    else if (typeof window.sonoraPauseTherapy === 'function') window.sonoraPauseTherapy();"
);

fs.writeFileSync('js/audio-engine.js', eng, 'utf8');
console.log('Updated js/audio-engine.js successfully!');
