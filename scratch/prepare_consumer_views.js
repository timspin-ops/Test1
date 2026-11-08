const fs = require('fs');

const consumerViewsHTML = `
<!-- =========================================================================
     NEW CONSUMER DESTINATION 1: RELIEF NOW (PRIMARY HOME)
     ========================================================================= -->
<div class="app-view active" id="viewReliefNow">
    <!-- Calm Header -->
    <div class="consumer-header-bar">
        <div class="consumer-brand-group">
            <h1 class="consumer-logo">Tinie</h1>
            <span class="consumer-tagline">Acoustic Comfort</span>
        </div>
        <button type="button" class="consumer-icon-btn" id="btnConsumerSettings" aria-label="Settings">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="3"/>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
            </svg>
        </button>
    </div>

    <!-- Gentle Affirmation Greeting -->
    <div class="consumer-greeting-card">
        <span class="greeting-time" id="consumerGreetingTime">Good Afternoon</span>
        <h2 class="greeting-quote">"Let the sound fade into the background."</h2>
    </div>

    <!-- The Breathing Hearth: One-Tap Primary Relief Button -->
    <div class="hearth-container">
        <button type="button" class="hearth-circle-btn" id="btnHearthRelief" aria-label="Tap for Relief">
            <div class="hearth-ring-pulse"></div>
            <div class="hearth-icon-wrap">
                <span class="hearth-emoji" id="hearthEmoji">🌊</span>
            </div>
            <span class="hearth-label" id="hearthLabel">Tap for Relief</span>
            <span class="hearth-sublabel" id="hearthSublabel">Forest Air &bull; Comfort Blanket</span>
        </button>
    </div>

    <!-- Atmosphere Selector: Sound Environments By Need -->
    <div class="consumer-section-header">
        <span class="section-title">Sound Atmospheres</span>
        <span class="section-badge">Tailored To You</span>
    </div>
    <div class="atmosphere-carousel">
        <button type="button" class="atmosphere-card active" data-atmosphere="forest">
            <span class="atmosphere-icon">🌿</span>
            <div class="atmosphere-details">
                <strong>Forest Air</strong>
                <span>Gentle wind &amp; soothing rain</span>
            </div>
        </button>
        <button type="button" class="atmosphere-card" data-atmosphere="rain">
            <span class="atmosphere-icon">🌧️</span>
            <div class="atmosphere-details">
                <strong>Warm Rain</strong>
                <span>Continuous calming blanket</span>
            </div>
        </button>
        <button type="button" class="atmosphere-card" data-atmosphere="surf">
            <span class="atmosphere-icon">🌊</span>
            <div class="atmosphere-details">
                <strong>Distant Surf</strong>
                <span>Soft rhythmic ocean swells</span>
            </div>
        </button>
        <button type="button" class="atmosphere-card" data-atmosphere="focus">
            <span class="atmosphere-icon">☕</span>
            <div class="atmosphere-details">
                <strong>Focus Flow</strong>
                <span>Clarity waves for work &amp; study</span>
            </div>
        </button>
    </div>

    <!-- Calming Sound Profile Status Banner -->
    <div class="sound-profile-status-card" id="cardProfileStatusBanner" role="button" tabindex="0">
        <div class="status-icon-bubble">✨</div>
        <div class="status-text-group">
            <span class="status-kicker">SOUND COMFORT PROFILE</span>
            <strong class="status-headline" id="consumerProfileHeadline">Profile Active &bull; Sound Tailored</strong>
            <span class="status-subline">All atmospheres are carved to blend seamlessly with your ears.</span>
        </div>
        <span class="status-action-arrow">&rarr;</span>
    </div>
</div>

<!-- =========================================================================
     NEW CONSUMER DESTINATION 2: SLEEP BETTER
     ========================================================================= -->
<div class="app-view" id="viewSleepBetter">
    <div class="consumer-header-bar">
        <div class="consumer-brand-group">
            <h1 class="consumer-logo">Sleep Better</h1>
            <span class="consumer-tagline">Restful Nights</span>
        </div>
    </div>

    <!-- Sleep Hearth Button -->
    <div class="hearth-container sleep-hearth-container">
        <button type="button" class="hearth-circle-btn sleep-circle-btn" id="btnStartSleepBetter" aria-label="Start Bedtime">
            <div class="hearth-ring-pulse sleep-ring-pulse"></div>
            <div class="hearth-icon-wrap">
                <span class="hearth-emoji">🌙</span>
            </div>
            <span class="hearth-label" id="sleepHearthLabel">Start Bedtime</span>
            <span class="hearth-sublabel">Gentle Rain &bull; 45m Fade</span>
        </button>
    </div>

    <!-- Fade Out When I Fall Asleep (Smart Timer) -->
    <div class="consumer-section-header">
        <span class="section-title">Fade Out When I Fall Asleep</span>
    </div>
    <div class="sleep-fade-selector">
        <button type="button" class="sleep-fade-btn" data-sleep-timer="30">30 min</button>
        <button type="button" class="sleep-fade-btn active" data-sleep-timer="45">45 min (Recommended)</button>
        <button type="button" class="sleep-fade-btn" data-sleep-timer="0">All Night</button>
    </div>

    <!-- Night Light Atmosphere: OLED Screen Dimmer -->
    <div class="consumer-section-header">
        <span class="section-title">Night Light Atmosphere</span>
    </div>
    <div class="sleep-dimmer-options">
        <button type="button" class="sleep-dimmer-btn active" data-dimmer="indigo">🌙 Deep Indigo</button>
        <button type="button" class="sleep-dimmer-btn" data-dimmer="amber">🕯️ Warm Amber</button>
        <button type="button" class="sleep-dimmer-btn" data-dimmer="black">🌑 Pitch Dark (OLED)</button>
    </div>

    <!-- Invisible Sleep Staging Note -->
    <div class="sleep-staging-card">
        <span class="sleep-staging-icon">🎧</span>
        <p class="sleep-staging-text"><strong>Intelligent Sleep Staging:</strong> Tinie starts with comforting sound masking, then smoothly transitions to quiet ambient night air as you drift off.</p>
    </div>
</div>

<!-- =========================================================================
     NEW CONSUMER DESTINATION 3: FIND MY SOUND
     ========================================================================= -->
<div class="app-view" id="viewFindMySound">
    <div class="consumer-header-bar">
        <div class="consumer-brand-group">
            <h1 class="consumer-logo">Find My Sound</h1>
            <span class="consumer-tagline">Personal Tuning</span>
        </div>
    </div>

    <p class="tuning-intro-text">Select the sound that feels closest to your ears, then turn the dial until it blends.</p>

    <!-- 4 Metaphorical Character Cards -->
    <div class="tuning-character-grid">
        <button type="button" class="tuning-char-card active" data-char="ringing" data-base-freq="7500">
            <span class="char-emoji">🔔</span>
            <div class="char-meta">
                <strong>Clean Whistle</strong>
                <span>Pure tone or kettle ring</span>
            </div>
        </button>
        <button type="button" class="tuning-char-card" data-char="hiss" data-base-freq="5500">
            <span class="char-emoji">📻</span>
            <div class="char-meta">
                <strong>Soft Static / Hiss</strong>
                <span>Gentle steam or TV static</span>
            </div>
        </button>
        <button type="button" class="tuning-char-card" data-char="buzzing" data-base-freq="3200">
            <span class="char-emoji">⚡</span>
            <div class="char-meta">
                <strong>Electric Ringing</strong>
                <span>Fluorescent or wire hum</span>
            </div>
        </button>
        <button type="button" class="tuning-char-card" data-char="humming" data-base-freq="350">
            <span class="char-emoji">🌊</span>
            <div class="char-meta">
                <strong>Deep Humming Drone</strong>
                <span>Motor or low fan drone</span>
            </div>
        </button>
    </div>

    <!-- Analog Rotary Tuning Canvas (Zero Hz Numbers for Beginners) -->
    <div class="analog-tuning-card">
        <div class="analog-tuning-top">
            <span class="tuning-guide-label">Turn dial until the sound blends</span>
            <button type="button" class="tuning-listen-pill" id="btnTuningListen">▶ Listen Sample</button>
        </div>

        <div class="analog-slider-wrap">
            <span class="analog-end-label">Lower</span>
            <input type="range" id="analogToneSlider" min="1" max="100" value="65" class="analog-range-slider" aria-label="Tune Pitch">
            <span class="analog-end-label">Higher</span>
        </div>

        <div class="analog-helper-hint">
            <span>Left: Deeper tones &bull; Right: Higher whistle</span>
        </div>

        <button type="button" id="btnSaveConsumerProfile" class="consumer-cta-btn">
            <span>✓ Save My Sound Profile</span>
        </button>
    </div>

    <!-- Gateway to Advanced Acoustic Studio -->
    <div class="acoustic-studio-gateway-card">
        <div class="gateway-text">
            <strong>Looking for multi-layer or manual controls?</strong>
            <span>Access numeric frequencies, multi-tone decks, and stimulation cycles.</span>
        </div>
        <button type="button" id="btnOpenAcousticStudio" class="gateway-btn">
            <span>🎛 Open Acoustic Studio</span>
        </button>
    </div>
</div>

<!-- =========================================================================
     NEW CONSUMER DESTINATION 4: MY PROGRESS
     ========================================================================= -->
<div class="app-view" id="viewMyProgress">
    <div class="consumer-header-bar">
        <div class="consumer-brand-group">
            <h1 class="consumer-logo">My Progress</h1>
            <span class="consumer-tagline">Peace &bull; Sleep &bull; Habituation</span>
        </div>
    </div>

    <!-- Peace Time Counter -->
    <div class="peace-time-card">
        <div class="peace-badge">THIS WEEK'S PEACE TIME</div>
        <div class="peace-hours-number" id="consumerPeaceHours">18.5</div>
        <div class="peace-hours-unit">Hours in Soothing Comfort</div>
        <div class="peace-hours-comparison">+3.2 hours of ease compared to last week</div>
    </div>

    <!-- Daily 10-Second Attention Check-In -->
    <div class="attention-checkin-card">
        <span class="checkin-kicker">DAILY 10-SECOND CHECK-IN</span>
        <h3 class="checkin-question">How free was your attention from ringing today?</h3>
        <div class="checkin-options-grid">
            <button type="button" class="checkin-btn" data-attention="free">
                <span>🟢</span>
                <strong>Mostly Free</strong>
                <small>Faded into background</small>
            </button>
            <button type="button" class="checkin-btn" data-attention="some">
                <span>🟡</span>
                <strong>Some Moments</strong>
                <small>Noticeable at times</small>
            </button>
            <button type="button" class="checkin-btn" data-attention="loud">
                <span>🟠</span>
                <strong>Present Often</strong>
                <small>Used sound comfort</small>
            </button>
        </div>
        <div class="checkin-saved-msg" id="msgCheckInSaved" hidden>✓ Saved to your weekly peace journal</div>
    </div>

    <!-- Weekly Habituation Trend -->
    <div class="habituation-trend-card">
        <span class="trend-title">Weekly Habituation Rhythm</span>
        <div class="trend-dots-row">
            <div class="trend-day"><span class="dot-green"></span><span>M</span></div>
            <div class="trend-day"><span class="dot-green"></span><span>T</span></div>
            <div class="trend-day"><span class="dot-green"></span><span>W</span></div>
            <div class="trend-day"><span class="dot-yellow"></span><span>T</span></div>
            <div class="trend-day"><span class="dot-green"></span><span>F</span></div>
            <div class="trend-day"><span class="dot-green"></span><span>S</span></div>
            <div class="trend-day"><span class="dot-green"></span><span>S</span></div>
        </div>
    </div>

    <!-- Export Summary for Doctor / Audiologist -->
    <div class="doctor-export-card">
        <div>
            <strong>Doctor &amp; Audiologist Summary</strong>
            <p>Export a clean, neutral report of your listening habits and comfort hours.</p>
        </div>
        <button type="button" id="btnExportDoctorSummary" class="doctor-export-btn">
            <span>📄 Export PDF</span>
        </button>
    </div>
</div>
`;

console.log('consumerViewsHTML defined, length:', consumerViewsHTML.length);
module.exports = { consumerViewsHTML };
