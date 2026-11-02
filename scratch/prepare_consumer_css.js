const fs = require('fs');

const consumerCSS = `
/* =========================================================================
   CONSUMER WELLNESS UX SYSTEM (4 PRIMARY DESTINATIONS)
   ========================================================================= */

/* Hide complex analyzer and dock in consumer mode */
body.consumer-mode #stickyAnalyzer {
    display: none !important;
}

body.consumer-mode .master-audio-dock {
    display: none !important;
}

body.in-acoustic-studio #stickyAnalyzer {
    display: block !important;
}

body.in-acoustic-studio .master-audio-dock {
    display: block !important;
}

/* Consumer Header Bar */
.consumer-header-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 4px 18px 4px;
    margin-bottom: 8px;
}

.consumer-brand-group {
    display: flex;
    flex-direction: column;
}

.consumer-logo {
    font-size: 26px;
    font-weight: 800;
    letter-spacing: -0.5px;
    margin: 0;
    color: #fff;
    line-height: 1.1;
    background: linear-gradient(135deg, #ffffff 0%, #94a3b8 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
}

.consumer-tagline {
    font-size: 11px;
    font-weight: 600;
    color: var(--accent-cyan, #00f0ff);
    text-transform: uppercase;
    letter-spacing: 0.6px;
    margin-top: 2px;
}

.consumer-icon-btn {
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.12);
    color: var(--text-secondary, #cbd5e1);
    width: 40px;
    height: 40px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s ease;
}

.consumer-icon-btn:hover {
    background: rgba(255, 255, 255, 0.15);
    color: #fff;
}

/* Greeting Card */
.consumer-greeting-card {
    margin-bottom: 24px;
}

.greeting-time {
    font-size: 12px;
    font-weight: 700;
    color: var(--text-muted, #94a3b8);
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.greeting-quote {
    font-size: 20px;
    font-weight: 700;
    color: #fff;
    margin: 4px 0 0 0;
    line-height: 1.35;
    letter-spacing: -0.3px;
}

/* The Breathing Hearth */
.hearth-container {
    display: flex;
    justify-content: center;
    align-items: center;
    margin: 20px 0 32px 0;
}

.hearth-circle-btn {
    position: relative;
    width: 220px;
    height: 220px;
    border-radius: 50%;
    background: radial-gradient(circle at 40% 30%, rgba(0, 240, 255, 0.25) 0%, rgba(15, 23, 42, 0.95) 75%);
    border: 2px solid rgba(0, 240, 255, 0.4);
    box-shadow: 0 0 35px rgba(0, 240, 255, 0.25), inset 0 0 20px rgba(0, 240, 255, 0.15);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    color: #fff;
    touch-action: manipulation;
}

.hearth-circle-btn:active {
    transform: scale(0.96);
}

.hearth-circle-btn.playing {
    border-color: #10b981;
    background: radial-gradient(circle at 40% 30%, rgba(16, 185, 129, 0.28) 0%, rgba(15, 23, 42, 0.95) 75%);
    box-shadow: 0 0 45px rgba(16, 185, 129, 0.35), inset 0 0 25px rgba(16, 185, 129, 0.2);
}

.hearth-ring-pulse {
    position: absolute;
    inset: -12px;
    border-radius: 50%;
    border: 1px solid rgba(0, 240, 255, 0.25);
    animation: hearthPulseAnim 3.2s infinite cubic-bezier(0.4, 0, 0.6, 1);
    pointer-events: none;
}

.hearth-circle-btn.playing .hearth-ring-pulse {
    border-color: rgba(16, 185, 129, 0.35);
}

@keyframes hearthPulseAnim {
    0% { transform: scale(0.96); opacity: 0.8; }
    50% { transform: scale(1.08); opacity: 0.2; }
    100% { transform: scale(0.96); opacity: 0.8; }
}

.hearth-icon-wrap {
    font-size: 42px;
    line-height: 1;
    margin-bottom: 8px;
}

.hearth-label {
    font-size: 17px;
    font-weight: 800;
    letter-spacing: -0.2px;
    margin-bottom: 3px;
}

.hearth-sublabel {
    font-size: 11px;
    color: var(--text-secondary, #cbd5e1);
    font-weight: 500;
}

/* Sleep Hearth */
.sleep-circle-btn {
    background: radial-gradient(circle at 40% 30%, rgba(99, 102, 241, 0.25) 0%, rgba(15, 23, 42, 0.95) 75%);
    border-color: rgba(99, 102, 241, 0.4);
    box-shadow: 0 0 35px rgba(99, 102, 241, 0.25);
}

.sleep-circle-btn.playing {
    border-color: #a855f7;
    box-shadow: 0 0 45px rgba(168, 85, 247, 0.35);
}

/* Consumer Section Headers */
.consumer-section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin: 22px 0 12px 0;
}

.section-title {
    font-size: 13px;
    font-weight: 700;
    color: var(--text-secondary, #cbd5e1);
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.section-badge {
    font-size: 10px;
    font-weight: 700;
    color: var(--accent-cyan, #00f0ff);
    background: rgba(0, 240, 255, 0.1);
    padding: 3px 8px;
    border-radius: 10px;
}

/* Atmosphere Carousel */
.atmosphere-carousel {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 10px;
    margin-bottom: 20px;
}

.atmosphere-card {
    background: rgba(15, 23, 42, 0.7);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 14px;
    padding: 14px 12px;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
    color: #fff;
    cursor: pointer;
    transition: all 0.2s ease;
    text-align: left;
}

.atmosphere-card:hover {
    background: rgba(30, 41, 59, 0.85);
    border-color: rgba(0, 240, 255, 0.3);
}

.atmosphere-card.active {
    background: linear-gradient(135deg, rgba(0, 240, 255, 0.15) 0%, rgba(99, 102, 241, 0.12) 100%);
    border-color: var(--accent-cyan, #00f0ff);
    box-shadow: 0 0 16px rgba(0, 240, 255, 0.2);
}

.atmosphere-icon {
    font-size: 24px;
    line-height: 1;
}

.atmosphere-details strong {
    display: block;
    font-size: 14px;
    font-weight: 700;
    margin-bottom: 2px;
}

.atmosphere-details span {
    display: block;
    font-size: 11px;
    color: var(--text-muted, #94a3b8);
    line-height: 1.3;
}

/* Sound Profile Status Card */
.sound-profile-status-card {
    background: linear-gradient(135deg, rgba(15, 23, 42, 0.85) 0%, rgba(6, 12, 22, 0.95) 100%);
    border: 1px solid rgba(0, 240, 255, 0.25);
    border-radius: 14px;
    padding: 14px 16px;
    display: flex;
    align-items: center;
    gap: 14px;
    cursor: pointer;
    transition: all 0.2s ease;
    margin-top: 10px;
}

.sound-profile-status-card:hover {
    border-color: var(--accent-cyan, #00f0ff);
    transform: translateY(-1px);
}

.status-icon-bubble {
    width: 38px;
    height: 38px;
    border-radius: 50%;
    background: rgba(0, 240, 255, 0.12);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
    flex-shrink: 0;
}

.status-text-group {
    flex: 1;
    min-width: 0;
}

.status-kicker {
    display: block;
    font-size: 9px;
    font-weight: 800;
    color: var(--accent-cyan, #00f0ff);
    letter-spacing: 0.6px;
}

.status-headline {
    display: block;
    font-size: 14px;
    color: #fff;
    margin-top: 1px;
}

.status-subline {
    display: block;
    font-size: 11px;
    color: var(--text-muted, #94a3b8);
    margin-top: 2px;
}

.status-action-arrow {
    font-size: 18px;
    color: var(--accent-cyan, #00f0ff);
    font-weight: 700;
}

/* Sleep Better Screen Styles */
.sleep-fade-selector, .sleep-dimmer-options {
    display: flex;
    gap: 8px;
    margin-bottom: 18px;
}

.sleep-fade-btn, .sleep-dimmer-btn {
    flex: 1;
    background: rgba(15, 23, 42, 0.7);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 10px;
    color: var(--text-secondary, #cbd5e1);
    padding: 12px 8px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
    text-align: center;
    min-height: 44px;
}

.sleep-fade-btn.active, .sleep-dimmer-btn.active {
    background: rgba(99, 102, 241, 0.25);
    border-color: #818cf8;
    color: #fff;
    box-shadow: 0 0 14px rgba(99, 102, 241, 0.25);
}

.sleep-staging-card {
    display: flex;
    align-items: center;
    gap: 12px;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 12px;
    padding: 14px;
    margin-top: 10px;
}

.sleep-staging-icon {
    font-size: 24px;
    flex-shrink: 0;
}

.sleep-staging-text {
    font-size: 12px;
    color: var(--text-secondary, #cbd5e1);
    margin: 0;
    line-height: 1.45;
}

/* OLED Dark Mode Activation */
body.oled-pitch-black {
    background: #000000 !important;
    background-image: none !important;
}

body.oled-pitch-black .app-view {
    background: #000000 !important;
}

body.oled-amber-mode {
    filter: sepia(0.6) hue-rotate(-20deg) brightness(0.85);
}

/* Find My Sound Screen Styles */
.tuning-intro-text {
    font-size: 13px;
    color: var(--text-secondary, #cbd5e1);
    margin-bottom: 18px;
}

.tuning-character-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 10px;
    margin-bottom: 22px;
}

.tuning-char-card {
    background: rgba(15, 23, 42, 0.7);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 12px;
    padding: 12px;
    display: flex;
    align-items: center;
    gap: 10px;
    text-align: left;
    cursor: pointer;
    transition: all 0.2s ease;
    color: #fff;
}

.tuning-char-card.active {
    background: linear-gradient(135deg, rgba(0, 240, 255, 0.18) 0%, rgba(99, 102, 241, 0.14) 100%);
    border-color: var(--accent-cyan, #00f0ff);
    box-shadow: 0 0 16px rgba(0, 240, 255, 0.2);
}

.char-emoji {
    font-size: 24px;
    flex-shrink: 0;
}

.char-meta strong {
    display: block;
    font-size: 13px;
    margin-bottom: 2px;
}

.char-meta span {
    display: block;
    font-size: 10px;
    color: var(--text-muted, #94a3b8);
    line-height: 1.25;
}

/* Analog Rotary Tuning Card */
.analog-tuning-card {
    background: rgba(15, 23, 42, 0.85);
    border: 1px solid rgba(0, 240, 255, 0.25);
    border-radius: 16px;
    padding: 20px 16px;
    margin-bottom: 22px;
    text-align: center;
}

.analog-tuning-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
}

.tuning-guide-label {
    font-size: 12px;
    font-weight: 700;
    color: var(--accent-cyan, #00f0ff);
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.tuning-listen-pill {
    background: var(--accent-cyan, #00f0ff);
    color: #000;
    border: none;
    border-radius: 14px;
    padding: 5px 14px;
    font-size: 11px;
    font-weight: 700;
    cursor: pointer;
}

.tuning-listen-pill.playing {
    background: #ef4444;
    color: #fff;
}

.analog-slider-wrap {
    display: flex;
    align-items: center;
    gap: 14px;
    margin: 16px 0;
}

.analog-end-label {
    font-size: 12px;
    font-weight: 700;
    color: var(--text-muted, #94a3b8);
    text-transform: uppercase;
}

.analog-range-slider {
    flex: 1;
    -webkit-appearance: none;
    height: 8px;
    border-radius: 4px;
    background: rgba(255, 255, 255, 0.15);
    outline: none;
    cursor: pointer;
}

.analog-range-slider::-webkit-slider-thumb {
    -webkit-appearance: none;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: var(--accent-cyan, #00f0ff);
    box-shadow: 0 0 16px rgba(0, 240, 255, 0.6);
    cursor: pointer;
    border: 2px solid #fff;
}

.analog-helper-hint {
    font-size: 11px;
    color: var(--text-muted, #94a3b8);
    margin-bottom: 18px;
}

.consumer-cta-btn {
    width: 100%;
    background: linear-gradient(135deg, var(--accent-cyan, #00f0ff) 0%, #38bdf8 100%);
    color: #000;
    border: none;
    border-radius: 12px;
    padding: 14px;
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
    box-shadow: 0 0 20px rgba(0, 240, 255, 0.35);
    transition: all 0.2s ease;
}

.consumer-cta-btn:active {
    transform: scale(0.98);
}

/* Acoustic Studio Gateway Card */
.acoustic-studio-gateway-card {
    background: rgba(255, 255, 255, 0.03);
    border: 1px dashed rgba(255, 255, 255, 0.15);
    border-radius: 14px;
    padding: 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 14px;
}

.gateway-text strong {
    display: block;
    font-size: 13px;
    color: #fff;
    margin-bottom: 2px;
}

.gateway-text span {
    display: block;
    font-size: 11px;
    color: var(--text-muted, #94a3b8);
}

.gateway-btn {
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.15);
    color: var(--text-secondary, #cbd5e1);
    border-radius: 10px;
    padding: 8px 14px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
}

.gateway-btn:hover {
    background: rgba(255, 255, 255, 0.15);
    color: #fff;
}

/* Return to Sanctuary Banner in Advanced Screens */
.acoustic-studio-top-strip {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 14px;
    background: rgba(0, 240, 255, 0.08);
    border: 1px solid rgba(0, 240, 255, 0.25);
    border-radius: 10px;
    margin-bottom: 14px;
}

.btn-return-sanctuary {
    background: var(--accent-cyan, #00f0ff);
    color: #000;
    border: none;
    border-radius: 8px;
    padding: 6px 14px;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
}

.studio-badge {
    font-size: 10px;
    font-weight: 800;
    color: var(--accent-cyan, #00f0ff);
    letter-spacing: 0.6px;
}

/* My Progress Screen Styles */
.peace-time-card {
    background: linear-gradient(145deg, rgba(15, 23, 42, 0.95) 0%, rgba(6, 12, 22, 0.98) 100%);
    border: 1px solid rgba(0, 240, 255, 0.3);
    border-radius: 16px;
    padding: 24px 16px;
    text-align: center;
    margin-bottom: 20px;
}

.peace-badge {
    font-size: 10px;
    font-weight: 800;
    color: var(--accent-cyan, #00f0ff);
    letter-spacing: 0.8px;
    margin-bottom: 6px;
}

.peace-hours-number {
    font-size: 48px;
    font-weight: 800;
    color: #fff;
    line-height: 1;
    margin-bottom: 4px;
}

.peace-hours-unit {
    font-size: 14px;
    font-weight: 600;
    color: var(--text-secondary, #cbd5e1);
    margin-bottom: 8px;
}

.peace-hours-comparison {
    font-size: 11px;
    color: #10b981;
    font-weight: 600;
}

.attention-checkin-card {
    background: rgba(15, 23, 42, 0.7);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 14px;
    padding: 16px;
    margin-bottom: 20px;
}

.checkin-kicker {
    font-size: 10px;
    font-weight: 800;
    color: var(--text-muted, #94a3b8);
    letter-spacing: 0.6px;
}

.checkin-question {
    font-size: 15px;
    font-weight: 700;
    color: #fff;
    margin: 4px 0 14px 0;
}

.checkin-options-grid {
    display: flex;
    gap: 8px;
}

.checkin-btn {
    flex: 1;
    background: rgba(30, 41, 59, 0.7);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 12px;
    padding: 12px 6px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    color: #fff;
    cursor: pointer;
    transition: all 0.2s ease;
}

.checkin-btn.active {
    background: rgba(16, 185, 129, 0.15);
    border-color: #10b981;
}

.checkin-btn strong {
    font-size: 12px;
}

.checkin-btn small {
    font-size: 9px;
    color: var(--text-muted, #94a3b8);
    text-align: center;
}

.checkin-saved-msg {
    margin-top: 10px;
    font-size: 11px;
    color: #10b981;
    font-weight: 600;
    text-align: center;
}

.habituation-trend-card {
    background: rgba(15, 23, 42, 0.7);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 14px;
    padding: 16px;
    margin-bottom: 20px;
}

.trend-title {
    display: block;
    font-size: 12px;
    font-weight: 700;
    color: var(--text-secondary, #cbd5e1);
    margin-bottom: 12px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.trend-dots-row {
    display: flex;
    justify-content: space-around;
    align-items: center;
}

.trend-day {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    font-size: 11px;
    color: var(--text-muted, #94a3b8);
}

.dot-green {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: #10b981;
    box-shadow: 0 0 8px rgba(16, 185, 129, 0.4);
}

.dot-yellow {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: #eab308;
    box-shadow: 0 0 8px rgba(234, 179, 8, 0.4);
}

.doctor-export-card {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 14px;
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 14px;
    padding: 16px;
}

.doctor-export-card strong {
    display: block;
    font-size: 13px;
    color: #fff;
    margin-bottom: 2px;
}

.doctor-export-card p {
    font-size: 11px;
    color: var(--text-muted, #94a3b8);
    margin: 0;
}

.doctor-export-btn {
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.15);
    color: #fff;
    border-radius: 10px;
    padding: 8px 14px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
}
`;

console.log('consumerCSS defined, length:', consumerCSS.length);
module.exports = { consumerCSS };
