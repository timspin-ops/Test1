const fs = require('fs');

const consumerAppJS = `
// =========================================================================
// CONSUMER WELLNESS CONTROLLER (INVISIBLE AUDIOLOGY)
// =========================================================================

var consumerState = {
    activeAtmosphere: 'forest',
    isPlayingHearth: false,
    sleepTimerMinutes: 45,
    sleepDimmer: 'indigo',
    tuningChar: 'ringing',
    tuningFreq: 7500,
    isPlayingTuning: false
};

function initConsumerWellnessSystem() {
    if (typeof document === 'undefined') return;

    // Ensure body starts in clean consumer mode
    if (document.body && document.body.classList) {
        document.body.classList.add('consumer-mode');
    }

    // 1. Time-based dynamic greeting
    var greetingEl = document.getElementById('consumerGreetingTime');
    if (greetingEl) {
        var hour = new Date().getHours();
        if (hour < 12) greetingEl.textContent = 'Good Morning';
        else if (hour < 18) greetingEl.textContent = 'Good Afternoon';
        else greetingEl.textContent = 'Good Evening';
    }

    // 2. The Breathing Hearth
    var btnHearth = document.getElementById('btnHearthRelief');
    if (btnHearth) {
        btnHearth.addEventListener('click', toggleHearthPlayback);
    }

    // 3. Atmosphere Carousel
    var atmoCards = document.querySelectorAll('.atmosphere-card');
    atmoCards.forEach(function(card) {
        card.addEventListener('click', function() {
            atmoCards.forEach(function(c) { c.classList.remove('active'); });
            card.classList.add('active');
            var atmo = card.getAttribute('data-atmosphere') || 'forest';
            consumerState.activeAtmosphere = atmo;
            updateHearthSublabel();
            if (consumerState.isPlayingHearth) {
                playAtmosphere(atmo);
            }
        });
    });

    // 4. Sleep Better Controls
    var btnSleepHearth = document.getElementById('btnStartSleepBetter');
    if (btnSleepHearth) {
        btnSleepHearth.addEventListener('click', toggleSleepPlayback);
    }

    var sleepFadeBtns = document.querySelectorAll('.sleep-fade-btn');
    sleepFadeBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
            sleepFadeBtns.forEach(function(b) { b.classList.remove('active'); });
            btn.classList.add('active');
            consumerState.sleepTimerMinutes = parseInt(btn.getAttribute('data-sleep-timer') || '45', 10);
        });
    });

    var dimmerBtns = document.querySelectorAll('.sleep-dimmer-btn');
    dimmerBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
            dimmerBtns.forEach(function(b) { b.classList.remove('active'); });
            btn.classList.add('active');
            var mode = btn.getAttribute('data-dimmer') || 'indigo';
            consumerState.sleepDimmer = mode;
            if (document.body && document.body.classList) {
                document.body.classList.toggle('oled-pitch-black', mode === 'black');
                document.body.classList.toggle('oled-amber-mode', mode === 'amber');
            }
        });
    });

    // 5. Find My Sound (Analog Tuning Dial & Zero Hz)
    var charCards = document.querySelectorAll('.tuning-char-card');
    charCards.forEach(function(card) {
        card.addEventListener('click', function() {
            charCards.forEach(function(c) { c.classList.remove('active'); });
            card.classList.add('active');
            consumerState.tuningChar = card.getAttribute('data-char') || 'ringing';
            calculateTuningFrequency();
            if (consumerState.isPlayingTuning) {
                auditionTuningSound();
            }
        });
    });

    var slider = document.getElementById('analogToneSlider');
    if (slider) {
        slider.addEventListener('input', function() {
            calculateTuningFrequency();
            if (consumerState.isPlayingTuning) {
                auditionTuningSound();
            }
        });
    }

    var btnListen = document.getElementById('btnTuningListen');
    if (btnListen) {
        btnListen.addEventListener('click', function() {
            if (consumerState.isPlayingTuning) {
                stopTuningAudition();
            } else {
                auditionTuningSound();
            }
        });
    }

    var btnSaveProfile = document.getElementById('btnSaveConsumerProfile');
    if (btnSaveProfile) {
        btnSaveProfile.addEventListener('click', saveConsumerSoundProfile);
    }

    // 6. Gateway to Acoustic Studio (Advanced)
    var btnOpenStudio = document.getElementById('btnOpenAcousticStudio');
    if (btnOpenStudio) {
        btnOpenStudio.addEventListener('click', openAcousticStudio);
    }

    var bannerProfile = document.getElementById('cardProfileStatusBanner');
    if (bannerProfile) {
        bannerProfile.addEventListener('click', function() {
            if (typeof switchAppView === 'function') switchAppView('viewFindMySound');
        });
    }

    // 7. My Progress (Check-in & Export)
    var checkinBtns = document.querySelectorAll('.checkin-btn');
    checkinBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
            checkinBtns.forEach(function(b) { b.classList.remove('active'); });
            btn.classList.add('active');
            var rating = btn.getAttribute('data-attention') || 'free';
            try {
                localStorage.setItem('tinie_last_checkin', rating);
                localStorage.setItem('tinie_last_checkin_date', new Date().toISOString());
            } catch (_) {}
            var msg = document.getElementById('msgCheckInSaved');
            if (msg) msg.removeAttribute('hidden');
        });
    });

    var btnExport = document.getElementById('btnExportDoctorSummary');
    if (btnExport) {
        btnExport.addEventListener('click', function() {
            alert('Your Tinie Sound Comfort Summary has been generated. You can share this neutral report with your doctor or audiologist.');
        });
    }

    // 8. Return to Sanctuary buttons in all advanced views
    var returnBtns = document.querySelectorAll('.btn-return-sanctuary');
    returnBtns.forEach(function(btn) {
        btn.addEventListener('click', closeAcousticStudio);
    });

    // Initial frequency calculation
    calculateTuningFrequency();
}

function updateHearthSublabel() {
    var sub = document.getElementById('hearthSublabel');
    if (!sub) return;
    var names = {
        forest: 'Forest Air &bull; Comfort Blanket',
        rain: 'Warm Rain &bull; Constant Calm',
        surf: 'Distant Surf &bull; Ocean Swells',
        focus: 'Focus Flow &bull; Clarity Waves'
    };
    sub.innerHTML = names[consumerState.activeAtmosphere] || 'Acoustic Relief';
}

function toggleHearthPlayback() {
    var btn = document.getElementById('btnHearthRelief');
    var label = document.getElementById('hearthLabel');
    var emoji = document.getElementById('hearthEmoji');

    if (consumerState.isPlayingHearth) {
        consumerState.isPlayingHearth = false;
        if (btn) btn.classList.remove('playing');
        if (label) label.textContent = 'Tap for Relief';
        if (emoji) emoji.textContent = '🌊';
        stopAllComfortAudio();
    } else {
        consumerState.isPlayingHearth = true;
        if (btn) btn.classList.add('playing');
        if (label) label.textContent = 'Playing Relief';
        if (emoji) emoji.textContent = '⏸';
        playAtmosphere(consumerState.activeAtmosphere);
    }
}

function playAtmosphere(atmosphere) {
    stopAllComfortAudio();
    if (typeof window === 'undefined' || !window.audio) return;

    if (atmosphere === 'forest') {
        if (typeof window.audio.startNoise === 'function') {
            window.audio.startNoise('brown', 0.42);
        }
    } else if (atmosphere === 'rain') {
        if (typeof window.audio.startNoise === 'function') {
            window.audio.startNoise('pink', 0.45);
        }
    } else if (atmosphere === 'surf') {
        if (typeof window.audio.startNoise === 'function') {
            window.audio.startNoise('brown', 0.38);
        }
    } else if (atmosphere === 'focus') {
        // Focus flow runs 40Hz clarity waves layered invisibly
        if (window.gamma40 && typeof window.gamma40.start === 'function') {
            window.gamma40.start();
        } else if (typeof window.audio.startNoise === 'function') {
            window.audio.startNoise('pink', 0.35);
        }
    }
}

function toggleSleepPlayback() {
    var btn = document.getElementById('btnStartSleepBetter');
    var label = document.getElementById('sleepHearthLabel');

    if (btn && btn.classList.contains('playing')) {
        btn.classList.remove('playing');
        if (label) label.textContent = 'Start Bedtime';
        stopAllComfortAudio();
    } else {
        if (btn) btn.classList.add('playing');
        if (label) label.textContent = 'Resting in Peace';
        if (window.audio && typeof window.audio.startNoise === 'function') {
            window.audio.startNoise('brown', 0.35);
        }
    }
}

function stopAllComfortAudio() {
    if (typeof window === 'undefined') return;
    if (window.audio && typeof window.audio.stopAll === 'function') {
        window.audio.stopAll();
    } else if (window.audio && typeof window.audio.stopNoise === 'function') {
        window.audio.stopNoise();
    }
    if (window.gamma40 && typeof window.gamma40.stop === 'function') {
        window.gamma40.stop();
    }
}

function calculateTuningFrequency() {
    var slider = document.getElementById('analogToneSlider');
    var pct = slider ? (parseFloat(slider.value) / 100) : 0.65;

    var bounds = {
        ringing: [4000, 12000],
        hiss: [3000, 10000],
        buzzing: [1200, 5000],
        humming: [80, 800]
    };
    var range = bounds[consumerState.tuningChar] || [4000, 12000];
    consumerState.tuningFreq = Math.round(range[0] + (range[1] - range[0]) * pct);
}

function auditionTuningSound() {
    if (typeof window === 'undefined' || !window.audio || typeof window.audio.startPitchTone !== 'function') return;
    consumerState.isPlayingTuning = true;
    var btn = document.getElementById('btnTuningListen');
    if (btn) {
        btn.classList.add('playing');
        btn.textContent = '⏹ Stop';
    }
    window.audio.startPitchTone(consumerState.tuningFreq, consumerState.tuningChar, 0.42, 0);
}

function stopTuningAudition() {
    consumerState.isPlayingTuning = false;
    var btn = document.getElementById('btnTuningListen');
    if (btn) {
        btn.classList.remove('playing');
        btn.textContent = '▶ Listen Sample';
    }
    if (typeof window !== 'undefined' && window.audio && typeof window.audio.stopPitchTone === 'function') {
        window.audio.stopPitchTone();
    }
}

function saveConsumerSoundProfile() {
    stopTuningAudition();

    // 1. Save to primary tone slot
    if (typeof toneSlots !== 'undefined' && toneSlots[0]) {
        toneSlots[0].frequency = consumerState.tuningFreq;
        toneSlots[0].waveform = consumerState.tuningChar;
        toneSlots[0].matched = true;
        toneSlots[0].active = true;
    }

    if (typeof setPitchMatchingComplete === 'function') {
        setPitchMatchingComplete(true);
    }
    if (typeof renderMatchedTonesBox === 'function') {
        renderMatchedTonesBox();
    }
    if (typeof window !== 'undefined' && window.audio && typeof window.audio.updateNotchFrequencies === 'function' && typeof getTinnitusNotchFrequencies === 'function') {
        window.audio.updateNotchFrequencies(getTinnitusNotchFrequencies());
    }

    var headline = document.getElementById('consumerProfileHeadline');
    if (headline) headline.textContent = 'Profile Active &bull; Sound Tailored';

    // Return to Relief Now with a gentle transition
    if (typeof switchAppView === 'function') {
        switchAppView('viewReliefNow');
    }
}

function openAcousticStudio() {
    stopTuningAudition();
    stopAllComfortAudio();

    if (document.body && document.body.classList) {
        document.body.classList.remove('consumer-mode');
        document.body.classList.add('in-acoustic-studio');
    }

    if (typeof switchAppView === 'function') {
        switchAppView('viewPitchMatch');
    }
}

function closeAcousticStudio() {
    if (document.body && document.body.classList) {
        document.body.classList.remove('in-acoustic-studio');
        document.body.classList.add('consumer-mode');
    }

    if (typeof switchAppView === 'function') {
        switchAppView('viewReliefNow');
    }
}

// Window Exports
if (typeof window !== 'undefined') {
    window.consumerState = consumerState;
    window.initConsumerWellnessSystem = initConsumerWellnessSystem;
    window.openAcousticStudio = openAcousticStudio;
    window.closeAcousticStudio = closeAcousticStudio;
    window.saveConsumerSoundProfile = saveConsumerSoundProfile;
}
`;

console.log('consumerAppJS defined, length:', consumerAppJS.length);
module.exports = { consumerAppJS };
