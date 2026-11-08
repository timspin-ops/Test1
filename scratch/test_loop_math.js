// Test startSeamlessAudioLoop logic
function testLoop(dur, silenceAtEnd, silenceAtStart) {
    let effectiveDur = dur;
    let trailingSilence = silenceAtEnd;
    
    // Silence threshold detection
    const audibleDur = dur - silenceAtEnd;
    if (audibleDur < dur - 1.0) {
        effectiveDur = Math.max(6.0, audibleDur);
    }
    
    const isLongTrack = effectiveDur >= 60;
    const xfade = isLongTrack
        ? Math.max(6.0, Math.min(10.0, effectiveDur * 0.05))
        : Math.max(2.5, Math.min(6.0, effectiveDur * 0.10));
    const activeSegment = Math.max(1.0, effectiveDur - xfade);
    
    console.log({
        originalDuration: dur,
        silenceAtEnd,
        audibleDur,
        effectiveDur,
        xfade,
        activeSegment,
        voice1FadeStart: activeSegment,
        voice1Stop: effectiveDur + 0.2,
        voice2Start: activeSegment,
        gapBetweenAudibleAndVoice2: activeSegment - audibleDur
    });
}

testLoop(368, 12, 5);
