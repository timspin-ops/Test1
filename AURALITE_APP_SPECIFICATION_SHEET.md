# Auralite Acoustic Comfort Platform — Comprehensive Technical Specification Sheet

---

## 1. Executive Summary & System Overview

**Auralite** (formerly Acutone / Tinie) is a clinical-grade psychoacoustic web application and digital therapeutic platform designed for tinnitus distress relief, auditory desynchronization, personalized sound masking, and neural entrainment.

The platform operates entirely client-side using the **Web Audio API** ($44.1\text{ kHz} / 48\text{ kHz}$ floating-point DSP), executing complex digital signal processing (DSP) chains, filter cascades, procedural synthesis, and spatialized multi-track soundscapes without server-side audio rendering.

```mermaid
graph TD
    A["Audio Engine Core (Web Audio Context)"] --> B["Pitch Calibration Engine"]
    A --> C["Therapy Stack Engine"]
    A --> D["Soundscape & Noise Engine"]
    A --> E["Spatial & Brainwave Engine"]

    B --> B1["Fine Pitch Match (500–14,000 Hz)"]
    B --> B2["Multi-Pitch Slot Matrix"]
    B --> B3["A/B Verification Deck"]

    C --> C1["Tailored Notch Cascades (3-Stage Biquads)"]
    C --> C2["Intelligent Flanking Infill (4-Stage ERB)"]
    C --> C3["Acoustic CR Neuromodulation (Peter Tass Protocol)"]

    D --> D1["Procedural Colored Noise (Pink, Brown, Violet)"]
    D --> D2["Natural Soundscape Engine (Multi-Track)"]
    D --> D3["Sound Studio Multi-Layer Mixer"]

    E --> E1["Binaural Beats & Isochronic Pulses"]
    E --> E2["Polysomnography Staircase Sleep Staging"]
    E --> E3["40 Hz Gamma Sensory Stimulation"]
```

---

## 2. Psychoacoustic Mathematics & DSP Formulas

### 2.1 Rotary Dial Frequency Mapping
The frequency dial converts angular rotation $\theta \in [\theta_{\min}, \theta_{\max}]$ to frequency $f \in [f_{\min}, f_{\max}]$ using logarithmic psychoacoustic scaling matching the human cochlear tonotopic map (Greenwood function):

$$f(\theta) = f_{\min} \cdot \left(\frac{f_{\max}}{f_{\min}}\right)^{\frac{\theta - \theta_{\min}}{\theta_{\max} - \theta_{\min}}}$$

- **Standard Limits**: $f_{\min} = 500\text{ Hz}$, $f_{\max} = 12,000\text{ Hz}$ (extended to $14,000\text{ Hz}$ in precision calibration mode).
- **Angular Range**: $\theta_{\min} = -140^\circ$, $\theta_{\max} = +140^\circ$ (total span $280^\circ$).
- **Fine-Tuning Cushion**: Micro-step angular sensitivity provides down to $\pm 1\text{ Hz}$ resolution when dragging close to target pitch.

---

### 2.2 Tailored Notch Filter (TNF) Mathematics
To create an auditory notch that silences acoustic energy at the patient's tinnitus frequency $f_0$, the system cascades **3 second-order biquad notch filters** per target frequency to achieve deep rejection ($>60\text{ dB}$ attenuation):

$$H(s) = \prod_{k=0}^{2} \frac{s^2 + \omega_0^2}{s^2 + \frac{\omega_0}{Q_k}s + \omega_0^2}, \quad \omega_0 = 2\pi f_0$$

#### Filter Quality Factor ($Q$) from Octave Bandwidth ($BW_{\text{oct}}$)
For any desired octave fractional bandwidth $BW_{\text{oct}}$ (e.g., $1/2$, $1/4$, $1/6$, $1/8$, $1/12$, $1/24$ octave):

$$Q = \frac{1}{2^{BW_{\text{oct}} / 2} - 2^{-BW_{\text{oct}} / 2}} = \frac{\sqrt{2^{BW_{\text{oct}}}}}{2^{BW_{\text{oct}}} - 1}$$

#### Band Edge Frequencies
The lower cutoff frequency $f_1$ and upper cutoff frequency $f_2$ satisfy:

$$f_1 = f_0 \cdot 2^{-BW_{\text{oct}} / 2}, \qquad f_2 = f_0 \cdot 2^{+BW_{\text{oct}} / 2}, \qquad f_0 = \sqrt{f_1 \cdot f_2}$$

#### Staggered Multi-Stage Q Alignment
To eliminate ripple and broaden the deep floor rejection:
- **Stage 1**: $Q_0 = Q \times 0.90$
- **Stage 2**: $Q_1 = Q \times 1.00$
- **Stage 3**: $Q_2 = Q \times 1.15$

| Fractional Bandwidth | Octaves ($BW_{\text{oct}}$) | Base Q-Factor | Lower Cutoff ($f_1$ @ 6,000 Hz) | Upper Cutoff ($f_2$ @ 6,000 Hz) |
|---|---|---|---|---|
| **1/2 Octave** | $0.5000$ | $2.871$ | $5,045\text{ Hz}$ | $7,135\text{ Hz}$ |
| **1/4 Octave** | $0.2500$ | $5.764$ | $5,502\text{ Hz}$ | $6,543\text{ Hz}$ |
| **1/6 Octave** (Standard) | $0.1667$ | $8.651$ | $5,660\text{ Hz}$ | $6,360\text{ Hz}$ |
| **1/8 Octave** | $0.1250$ | $11.538$ | $5,744\text{ Hz}$ | $6,268\text{ Hz}$ |
| **1/12 Octave** | $0.0833$ | $17.313$ | $5,828\text{ Hz}$ | $6,177\text{ Hz}$ |
| **1/24 Octave** (Narrow) | $0.0417$ | $34.631$ | $5,914\text{ Hz}$ | $6,088\text{ Hz}$ |

---

### 2.3 Intelligent Flanking Infill & Lateral Inhibition ERB Formulation
To counteract auditory cortex hyperactivity and induce lateral inhibition without exciting the damaged tonotopic zone, flanking infill bands are positioned outside the notch using the **Glasberg & Moore Equivalent Rectangular Bandwidth (ERB)** model:

$$\text{ERB}_N(f) = 24.7 \cdot \left(4.37 \cdot \frac{f}{1000} + 1\right)\text{ Hz}$$

#### Guard-Band Equation
To prevent excitation spill into the cochlear lesion, the minimum separation distance between the center frequency $f_0$ and the inner boundary of the infill filter is defined as:

$$\Delta_{\text{guard}} = \max\left(\frac{BW_{\text{oct}}}{2}, \ 0.75 \cdot \frac{\text{ERB}_N(f_0)}{f_0 \cdot \ln(2)}\right)\text{ octaves}$$

#### Flank Center Frequencies
With an infill spread parameter $\sigma_{\text{infill}} \in [0.05, 0.50]$ octaves:

$$f_{\text{low}} = f_0 \cdot 2^{-\left(\Delta_{\text{guard}} + \frac{\sigma_{\text{infill}}}{2}\right)}, \qquad f_{\text{high}} = f_0 \cdot 2^{+\left(\Delta_{\text{guard}} + \frac{\sigma_{\text{infill}}}{2}\right)}$$

$$Q_{\text{flank}} = \frac{1}{2^{\sigma_{\text{infill}} / 2} - 2^{-\sigma_{\text{infill}} / 2}}$$

Each flank is driven through a **4th-order filter bank** (2 cascaded biquad bandpass filters per flank, 4 total per matched frequency) with dynamic spectral power matching $E(f_0 \pm \Delta f)$.

---

### 2.4 Acoustic Coordinated Reset (CR) Neuromodulation
Based on the synchronized neural cluster desynchronization protocol developed by Prof. Peter Tass, Acoustic CR delivers non-monotonic sequences of brief acoustic tones around the tinnitus focus $f_t$:

```
Cycle (667 ms = 1.5 Hz):
[ Tone A: 100ms ] [ 67ms ] [ Tone B: 100ms ] [ 67ms ] [ Tone C: 100ms ] [ 67ms ] [ Tone D: 100ms ] [ 67ms ]
Pattern (3:2 Ratio):
|--- Active Cycle 1 ---|--- Active Cycle 2 ---|--- Active Cycle 3 ---|--- Silent Pause 1 ---|--- Silent Pause 2 ---|
```

#### Clinical Frequency Ratios (Peter Tass Protocol)
The four therapeutic flank frequencies are placed in two pairs below and above $f_t$:

$$f_1 = 0.766 \cdot f_t, \qquad f_2 = 0.900 \cdot f_t, \qquad f_3 = 1.100 \cdot f_t, \qquad f_4 = 1.400 \cdot f_t$$

#### Logarithmic Custom Range Mode
In variable octave range mode ($\Delta_{\text{range}} \in [0.0625, 0.5]$ octaves):

$$f_1 = f_{\text{low,min}} \cdot \left(\frac{f_{\text{low,max}}}{f_{\text{low,min}}}\right)^{0.15}, \quad f_2 = f_{\text{low,min}} \cdot \left(\frac{f_{\text{low,max}}}{f_{\text{low,min}}}\right)^{0.78}$$

$$f_3 = f_{\text{up,min}} \cdot \left(\frac{f_{\text{up,max}}}{f_{\text{up,min}}}\right)^{0.22}, \quad f_4 = f_{\text{up,min}} \cdot \left(\frac{f_{\text{up,max}}}{f_{\text{up,min}}}\right)^{0.85}$$

#### Temporal & Envelope Dynamics
- **Burst Repetition Rate**: $1.5\text{ Hz}$ ($T_{\text{cycle}} = 667\text{ ms}$). Configurable to $0.25\text{ Hz}$, $0.5\text{ Hz}$, $1.0\text{ Hz}$, $2.0\text{ Hz}$, or stochastic.
- **Burst Duration**: $100\text{ ms}$ active tone followed by $67\text{ ms}$ inter-stimulus silence.
- **Envelope Smoothing**: Hann window / Raised-Cosine ramps ($t_{\text{rise}} = 10\text{ ms}$, $t_{\text{decay}} = 10\text{ ms}$):

$$A(t) = \begin{cases} 
\frac{1}{2}\left[1 - \cos\left(\frac{\pi t}{t_{\text{rise}}}\right)\right] & 0 \le t < t_{\text{rise}} \\
1 & t_{\text{rise}} \le t < T - t_{\text{decay}} \\
\frac{1}{2}\left[1 + \cos\left(\frac{\pi (t - (T - t_{\text{decay}}))}{t_{\text{decay}}}\right)\right] & T - t_{\text{decay}} \le t \le T
\end{cases}$$

- **3:2 ON/OFF Cycle Ratio**: 3 stimulation cycles (12 tone bursts total, shuffled pseudorandom permutation of $f_1 \dots f_4$ with zero back-to-back boundary repetitions), followed by 2 pause cycles (silent recovery baseline).

---

### 2.5 Binaural Beats, Isochronic Pulses & Brainwave Staging

#### Binaural Frequency Separation
With carrier fundamental frequency $f_c \in [60, 440]\text{ Hz}$ and target beat frequency $f_b \in [0.5, 40]\text{ Hz}$:

$$f_L(t) = f_c, \qquad f_R(t) = f_c + f_b(t)$$

#### Isochronic Pulse Amplitude Modulation
For monaural or speaker delivery, isochronic pulses modulate carrier amplitude with pulse sharpness $S \ge 1$:

$$A_{\text{iso}}(t) = \left[\frac{1 + \cos(2\pi f_b t)}{2}\right]^S$$

#### Polysomnography Staircase Sleep Staging Math
For the Deep Sleep Journey ($T_{\text{total}}$ session duration):

$$\text{Phase 1 (Alpha): } 0 \le t \le 0.15 T_{\text{total}} \implies f_b(t) = 10.0\text{ Hz}$$

$$\text{Transition 1: } 0.15 T_{\text{total}} < t \le 0.22 T_{\text{total}}, \quad u = \frac{t - 0.15 T}{0.07 T}$$
$$f_b(t) = 10.0 - 4.5 \cdot \frac{1 - \cos(\pi u)}{2}\text{ Hz}$$

$$\text{Phase 2 (Theta N1/N2): } 0.22 T_{\text{total}} < t \le 0.45 T_{\text{total}} \implies f_b(t) = 5.5\text{ Hz}$$

$$\text{Transition 2: } 0.45 T_{\text{total}} < t \le 0.55 T_{\text{total}}, \quad v = \frac{t - 0.45 T}{0.10 T}$$
$$f_b(t) = 5.5 - 3.7 \cdot \frac{1 - \cos(\pi v)}{2}\text{ Hz}$$

$$\text{Phase 3 (Delta N3 Slow-Wave): } 0.55 T_{\text{total}} < t \le 1.00 T_{\text{total}} \implies f_b(t) = 1.8\text{ Hz}$$

#### Sigmoidal S-Curve Sweep Transitions
For non-linear relaxed focus or meditation journeys:

$$f_b(t) = f_{\text{start}} + (f_{\text{end}} - f_{\text{start}}) \cdot \frac{1}{1 + e^{-k(t/T - t_{\text{mid}})}}, \quad k = 9.0, \quad t_{\text{mid}} = 0.42$$

---

### 2.6 40 Hz Gamma Sensory Stimulation
Implements sensory gamma entrainment targeting $40\text{ Hz}$ thalamocortical oscillations:
- **Audio Modulation**: $100\text{ ms}$ click-free $40\text{ Hz}$ sine amplitude modulation on carrier or selected nature soundscape:

$$v_{\text{gamma}}(t) = v_{\text{in}}(t) \cdot \left[(1 - m) + m \cdot \frac{1 + \cos(2\pi \cdot 40 \cdot t)}{2}\right], \quad m \in [0.1, 1.0]$$

- **Visual Stimulation**: Synchronized frame luminance modulation:
  - Detects $120\text{ Hz}$ ProMotion displays: exactly 3 refresh frames per cycle ($\frac{120\text{ Hz}}{40\text{ Hz}} = 3.00$).
  - Fallback frame throttling for $60\text{ Hz}$ displays with epilepsy safety interlocks and `prefers-reduced-motion` compliance.

---

### 2.7 8D Spatial Audio Orbit & Waypoints
Simulates moving 3D acoustic waypoints using dual sinusoids with head-shadow filtering:

$$\theta_{\text{orbit}}(t) = 2\pi f_{\text{orbit}} t, \quad f_{\text{orbit}} \in [0.02, 0.10]\text{ Hz}$$

$$\text{Gain}_L(t) = \cos(\theta_{\text{orbit}}(t)), \quad \text{Gain}_R(t) = \sin(\theta_{\text{orbit}}(t))$$

---

## 3. Web Audio Engine Architecture & Routing

```
[ Natural Soundscape Buffer / Colored Noise Source ]
                       │
                       ▼
             [ Soundscape Master Gain ]
                       │
                       ▼
           [ 3-Stage Cascaded Notch Filters ]
           │ (Stage 1: Q*0.9 | Stage 2: Q*1.0 | Stage 3: Q*1.15)
           ├────────────────────────────┬────────────────────────────┐
           │ Notch Bypass (Notch OFF)   │ Notch Active (Notch ON)    │
           │                            ▼                            ▼
           │             [ 4-Stage ERB Infill Bank ]    [ Primary Notch Out ]
           │             │ (Flank L1, L2, H1, H2)                    │
           │             ▼                                           │
           │   [ Infill Gain Controller ]                            │
           │                            │                            │
           └────────────────────────────┴────────────────────────────┤
                                                                     ▼
                                                         [ Noise/Soundscape Bus ]
                                                                     │
[ Acoustic CR 4-Tone Bank ] ───► [ CR Envelope Ramps ] ──► [ CR Submaster Bus ]
                                                                     │
[ Binaural Osc L/R ] ──────────► [ Spatial Panner ] ─────► [ Binaural Submaster Bus ]
                                                                     │
                                                                     ▼
                                                         [ Master Summing Junction ]
                                                                     │
                                                                     ▼
                                                         [ Master Volume Controller ]
                                                                     │
                                                                     ▼
                                                         [ Real-time FFT Analyser ]
                                                                     │
                                                                     ▼
                                                         [ Hardware AudioContext.destination ]
```

---

## 4. Feature Matrix by Functional Grouping

### Group A: Home & Relief Now UI (Playback Hub)
| Feature | Function / Behavior | Technical Implementation |
|---|---|---|
| **Sunlight Forest Backdrop** | Immersive photo backdrop that stays 100% fixed during scrolling with multi-stop radial and linear vignette dimming. | `position: fixed` direct body child, dual-gradient CSS vignette (`radial-gradient` + `linear-gradient`). |
| **Hero Radial Dial** | 280px circular dial with rotary knob, 360° watch-face increments, 4 distinct cardinal points, and luminous cyan-teal rim glow. | SVG coordinate mapping, polar-to-cartesian tick generation, Gaussian glow filters (`feGaussianBlur`). |
| **Hz Readout & Subtext** | Real-time tabular frequency display (`6,782 Hz`) and `Your Frequency` title sitting snugly above the play button. | Dynamic text updates, tabular-nums typography, tight vertical flexbox layout. |
| **Hearth Play/Pause Button** | Frameless, borderless 60px dark-cyan glass circular button centered in lower dial with glowing cyan-teal icon. | `border: none;` radial gradient glass fill, single-controller debounced tap handler (320ms guard). |
| **Track Info & Pills** | Displays active track name, tagline, and compact dark-glass pills (`Notch 6,782 Hz`, `Active`). | Auto-syncing status badges with live frequency readout and green status beacon. |
| **Master Volume Row** | Single compact row containing title, speaker icon, slider with highlighted filled track line up to thumb, and Sleep Timer pill. | Linear gradient progress tracking (`--master-vol-pct`), WebKit/Moz range thumb overrides. |
| **Sleep Timer Shortcut** | One-tap timer cycling through Off $\to$ 15m $\to$ 30m $\to$ 45m $\to$ 60m $\to$ Off with exponential audio fade-out. | Timestamp-based interval countdown, MediaSession action integration. |

---

### Group B: Therapy Stack (Modular Treatment Engine)
| Module | Features & Controls | Mathematical / Acoustic Base |
|---|---|---|
| **Sound & Notch** | iOS-style toggle, volume slider, chevron link to deep settings, auto-notch frequency synchronization. | 3 cascaded second-order biquad notch filters with staggered Q-factors and real-time coefficient glide. |
| **Acoustic CR Neuromodulation** | iOS-style toggle, volume slider, Tass 4-flank protocol, customizable cycle rate (1.5 Hz), 3:2 duty ratio. | Peter Tass desynchronization equations, Hann-windowed tone bursts, shuffle permutation algorithm. |
| **Binaural Beats** | iOS-style toggle, volume slider, carrier frequency selector, beat state selector (Delta, Theta, Alpha, Beta, Gamma). | Stereo channel merger, independent Left/Right oscillator synthesis, sigmoidal frequency curve sweeps. |
| **Gamma 40 Stimulation** | 40 Hz audio amplitude modulation, visual light strobe with epilepsy consent gating and display rate auto-detection. | 40 Hz periodic carrier modulation, 120 Hz ProMotion cadence detection (3 frames/cycle). |

---

### Group C: Background Soundscape Engine & Library
| Category | Included Soundscapes | Synthesis / Playback Mode |
|---|---|---|
| **Rain & Shelter** | Gentle Cabin Rain, Cabin Eaves Drip, Rainfall Bed, Window Downpour. | Lossless continuous audio loops with perceptual loudness gain normalization factors. |
| **Ocean & Coast** | Calm Ocean Swells, Distant Surf, Coastal Tidepools, Deep Sea Current. | Multi-channel Web Audio buffer loops with cross-fade loop buffering (80–120ms). |
| **Streams & Forest** | Sunlight Through Trees, Mountain Creek, Quiet Forest Birds, Winter Birds. | Ambient nature recordings pre-equalized for tinnitus masking. |
| **Colored Noise** | Pure White Noise, Pink Noise, Brown/Red Noise, Blue Noise, Violet Noise. | Procedural generator using white Gaussian noise and Voss-McCartney $1/f$ filter algorithms. |
| **Ambient Mixes** | Kailash Path, Coyotes in Distance, Sanctuary Ambient, Night Crickets. | Complex layered multi-source ambient recordings. |

---

### Group D: Journeys (Goal-Oriented Presets)
| Journey Preset | Therapeutic Protocol | Target Outcome |
|---|---|---|
| **Sleep Recovery** | Gentle Cabin Rain + Staircase Sleep Staging (Alpha $10\text{ Hz} \to$ Theta $5.5\text{ Hz} \to$ Delta $1.8\text{ Hz}$) + Tailored Notch. | Accelerate sleep onset and sustain deep stage N3 slow-wave sleep. |
| **Focus Flow** | Sunlight Forest + Alpha Binaural Beat ($10.2\text{ Hz}$) + Tailored Notch Filter. | Boost cognitive stamina and suppress intrusive tinnitus during work/study. |
| **Acute Relief** | High-intensity Pink Noise + Tailored Notch + Flanking Infill + Acoustic CR. | Fast reduction of acute tinnitus spikes via maximum lateral inhibition. |
| **Deep Unwind** | Ocean Swells + Theta Isochronic Pulse ($6.0\text{ Hz}$) + Soft Notch. | Alleviate somatic tension and autonomic nervous system over-arousal. |

---

### Group E: Precision Pitch Center (Audiometric Calibration Deck)
| Tool | Functions & Operations | Acoustic Purpose |
|---|---|---|
| **Pitch Match Deck** | Rotary frequency tuner ($500\text{ Hz} - 14,000\text{ Hz}$) with fine-adjust steppers ($\pm 1\text{ Hz}$, $\pm 10\text{ Hz}$, $\pm 100\text{ Hz}$). | Pinpoint exact subjective tinnitus tone frequency. |
| **Octave Confusion Check** | One-tap $0.5\times$ Down (sub-harmonic) and $2.0\times$ Up (octave harmonic) audition buttons. | Eliminates octave confusion (a common psychoacoustic error in tinnitus matching). |
| **Multi-Pitch Matrix** | Slot 1 (Primary), Slot 2, Slot 3. Toggles allow users to activate 1, 2, or all 3 pitches simultaneously. | Supports tonal, multi-frequency, or polyphonic tinnitus percepts. |
| **A/B Comparison Box** | Fast toggle between Tone A and Tone B with instant smooth cross-fade. | Allows patients to compare and isolate multiple tinnitus components. |
| **Timbre Matcher** | Sine Wave, Filtered Narrowband Noise, Pulsed Sine, Buzzing Overtones, Ringing static. | Matches subjective timbre for improved frequency identification accuracy. |

---

## 5. Data Persistence & Local Storage Schemas

All settings, calibrated frequencies, and session logs are persisted strictly in local browser storage (`localStorage`):

| Key | Type | Example Value | Description |
|---|---|---|---|
| `tinie_master_volume` | `float` | `0.80` | Master audio volume (0.0 to 1.0). |
| `acutone_matched_tones` | `JSON array` | `[{"freq":6782,"active":true,"label":"Primary"}]` | Calibrated tinnitus frequency profiles. |
| `tinie_notch_octaves` | `float` | `0.1667` | Tailored Notch filter width ($1/6$ octave default). |
| `tinie_intelligent_infill_enabled` | `boolean` | `true` | Lateral inhibition flanking infill toggle. |
| `tinie_intelligent_infill_spread` | `float` | `0.25` | Infill filter bandwidth in octaves. |
| `acutone_cr_pitch_protocol` | `string` | `"tass-exact"` | Acoustic CR frequency calculation mode. |
| `acutone_cr_hz_rate` | `string` | `"1.5hz"` | CR cycle frequency. |
| `acutone_cr_3_2_enabled` | `boolean` | `true` | 3:2 active-to-pause cycle pattern toggle. |
| `acutone_binaural_state` | `JSON object` | `{"carrier":216,"beat":5.5,"mode":"binaural"}` | Brainwave entrainment engine configuration. |
| `acutone_gamma40_disclaimer_accepted` | `boolean` | `true` | Compliance and legal safety acknowledgement. |

---

## 6. Hardware & Platform Interoperability

- **Cross-Platform Responsive Viewport**: Fluidly scales from iPhone SE ($375\text{px}$) and Dynamic Island devices ($430\text{px}$) up to Desktop 4K monitors.
- **MediaSession API Integration**: Exposes platform lock-screen controls (Play, Pause, Skip, Track Artwork, Live Hz metadata) across iOS Safari, Android Chrome, Windows, and macOS.
- **Silent Background Audio Sustain**: AudioContext uses looping background nodes to maintain continuous execution when the screen sleeps or the user switches apps.
- **Zero External Telemetry**: 100% HIPAA/GDPR private by design; zero patient acoustic matches or audio streams leave the client hardware.
