const fs = require('fs');

// 1. Updated Settings Modal Body
const updatedSettingsBody = `
        <div class="consumer-settings-body">
            <!-- 1. Membership / Pro Status (Replaced floating Pro button) -->
            <div class="settings-group-card settings-pro-card">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                    <span class="pro-crown-badge">⭐ MEMBERSHIP STATUS</span>
                    <span class="settings-tier-badge" id="settingsTierStatusBadge">Pro Active</span>
                </div>
                <strong class="settings-item-title" id="settingsMembershipTierTitle">Tinie Pro™ Full Access</strong>
                <p class="settings-item-sub" id="settingsMembershipTierDesc">Personalized sound carving, rhythmic cycles, focus waves &amp; infinite soundscapes.</p>
                <div class="settings-actions-row">
                    <button type="button" id="btnSettingsUpgrade" class="settings-primary-btn">⭐ Manage Membership / Upgrade</button>
                    <button type="button" id="btnSettingsRestore" class="settings-secondary-btn">Restore Purchases</button>
                </div>
            </div>

            <!-- 2. Live Sound Waves & Spectrogram Option -->
            <div class="settings-group-card">
                <div class="settings-row-toggle">
                    <div>
                        <strong class="settings-item-title">Show Live Sound Waves</strong>
                        <p class="settings-item-sub">Displays real-time waterfall &amp; spectrum visualizer showing the exact notch carved for your ears.</p>
                    </div>
                    <label class="ios-switch">
                        <input type="checkbox" id="toggleMainVisualizerSetting">
                        <span class="ios-slider"></span>
                    </label>
                </div>
            </div>

            <!-- 3. Sound Profile Status -->
            <div class="settings-group-card">
                <strong class="settings-item-title">My Sound Profile</strong>
                <p class="settings-item-sub" id="settingsProfileSummaryText">Matched tone: Not tuned yet</p>
                <div class="settings-actions-row">
                    <button type="button" id="btnSettingsRetune" class="settings-secondary-btn">🎯 Retune Sound</button>
                    <button type="button" id="btnSettingsReset" class="settings-secondary-btn text-danger">Reset Profile</button>
                </div>
            </div>

            <!-- 4. Night Light Atmosphere -->
            <div class="settings-group-card">
                <strong class="settings-item-title">Night Light Atmosphere</strong>
                <p class="settings-item-sub">Choose screen luminance when resting in bed.</p>
                <div class="settings-pill-options">
                    <button type="button" class="settings-pill-btn active" data-settings-dimmer="indigo">🌙 Deep Indigo</button>
                    <button type="button" class="settings-pill-btn" data-settings-dimmer="amber">🕯️ Warm Amber</button>
                    <button type="button" class="settings-pill-btn" data-settings-dimmer="black">🌑 Pitch Dark (OLED)</button>
                </div>
            </div>

            <!-- 5. About Tinie (Moved from bottom cards into Settings) -->
            <div class="settings-group-card">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                    <strong class="settings-item-title">About Tinie &bull; Science &amp; Safety</strong>
                    <span style="font-size: 11px; color: var(--text-muted);">v2.4.0</span>
                </div>
                <p class="settings-item-sub">Tinie is an acoustic wellness companion for sound habituation. We use psychoacoustic masking, frequency notch carving, and patterned auditory cycles.</p>
                <div class="settings-actions-row">
                    <button type="button" id="btnSettingsOpenAbout" class="settings-secondary-btn">📖 Read Science Guide</button>
                    <button type="button" id="btnSettingsDisclaimers" class="settings-secondary-btn">🛡️ Disclaimers &amp; Privacy</button>
                </div>
            </div>

            <!-- 6. Advanced Acoustic Studio Gateway -->
            <div class="settings-group-card settings-studio-card">
                <div>
                    <strong class="settings-item-title">Acoustic Studio (Advanced)</strong>
                    <p class="settings-item-sub">For audiologists and power users: raw frequencies, 3-tone decks, and modulation timing.</p>
                </div>
                <button type="button" id="btnSettingsOpenStudio" class="settings-secondary-btn">🎛 Open Studio</button>
            </div>
        </div>
`;

// 2. Now Playing Floating Island HTML
const nowPlayingIslandHTML = `
<!-- Floating Consumer Now Playing Island -->
<div id="consumerNowPlayingBar" class="consumer-now-playing-island" hidden>
    <div class="now-playing-content">
        <div class="now-playing-icon-pulse">
            <span class="now-playing-note" id="nowPlayingIcon">🌊</span>
        </div>
        <div class="now-playing-info">
            <div class="now-playing-title-row">
                <span class="now-playing-kicker">NOW PLAYING</span>
                <strong class="now-playing-title" id="nowPlayingTitle">Forest Air</strong>
            </div>
            <div class="now-playing-layers-row" id="nowPlayingLayers">
                <span class="layer-pill layer-notch" id="nowPlayingNotchPill">🎯 Notch Active</span>
                <span class="layer-pill layer-sound" id="nowPlayingSoundPill">🌧️ Rain</span>
            </div>
        </div>
    </div>
    <div class="now-playing-actions">
        <button type="button" class="btn-now-playing-pause" id="btnNowPlayingPause" aria-label="Pause / Resume">⏸</button>
        <button type="button" class="btn-now-playing-stop" id="btnNowPlayingStop" aria-label="Stop Playback">✕</button>
    </div>
</div>
`;

console.log('updatedSettingsBody length:', updatedSettingsBody.length);
console.log('nowPlayingIslandHTML length:', nowPlayingIslandHTML.length);
module.exports = { updatedSettingsBody, nowPlayingIslandHTML };
