/**
 * AuraLite — Living Hearth Button Controller v4.0 (Optical Lens Worlds Edition)
 * Integrates photorealistic looping Lens Worlds (Ocean, Stream, City, Waterfall,
 * Misty Morning, Sunbeams, Golden Burst, Dark Path, Evening Light, Windy Grove),
 * unified teardrop water-droplet refraction & rain levels, and Sound Waves for mixes.
 */
(function(window, document) {
    'use strict';

    const LENS_ASSET_BASE = 'assets/lens/';

    const LENS_WORLDS = {
        // From Ocean, Stream, City, Waterfall
        tropic: { name: 'Gentle Waves', video: true },
        crash:  { name: 'Crashing Waves', video: true },
        jungle: { name: 'Jungle Falls', video: true },
        street: { name: 'Rain on Street', video: true },
        stream: { name: 'Woodland Stream', video: true },
        // From Photo Worlds (using Ocean/City teardrop drops & rain)
        misty:  { name: 'Misty Morning', sun: [100, 129], rays: 0.5, glow: 0.5, motes: 14, fog: 4 },
        beams:  { name: 'Sunbeams', sun: [94, 81], rays: 1, glow: 0.7, motes: 26, fog: 2 },
        burst:  { name: 'Golden Burst', sun: [97, 104], rays: 0.6, glow: 1, motes: 18, fog: 1 },
        path:   { name: 'Dark Path', motes: 0, fog: 3 },
        eve:    { name: 'Evening Light', sun: [90, 125], rays: 0.4, glow: 0.6, motes: 12, fog: 2 },
        wind:   { name: 'Windy Grove', video: true, motes: 0, fog: 0 }
    };

    const GRADE_FILTERS = [
        '',
        'saturate(.85) brightness(.88)',
        'saturate(.62) brightness(.72) contrast(1.06)'
    ];

    const AURORA_WAVES_SVG = `
<svg class="scene scene--aurora" viewBox="0 0 220 220" aria-hidden="true"><defs>
 <radialGradient id="fBg" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#1e296e"/><stop offset=".55" stop-color="#0e1745"/><stop offset="1" stop-color="#04081c"/></radialGradient>
 <radialGradient id="fV"><stop offset="0" stop-color="#9a74ff" stop-opacity=".48"/><stop offset="1" stop-color="#9a74ff" stop-opacity="0"/></radialGradient>
 <radialGradient id="fT"><stop offset="0" stop-color="#26ecd0" stop-opacity=".42"/><stop offset="1" stop-color="#26ecd0" stop-opacity="0"/></radialGradient>
 <linearGradient id="fS" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="220" y2="0"><stop offset="0" stop-color="#b08cff"/><stop offset=".5" stop-color="#5ff0ff"/><stop offset="1" stop-color="#6dffc2"/></linearGradient>
 <linearGradient id="fWaveFill1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5ff0ff" stop-opacity=".22"/><stop offset="1" stop-color="#5ff0ff" stop-opacity="0"/></linearGradient>
 <linearGradient id="fWaveFill2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b08cff" stop-opacity=".20"/><stop offset="1" stop-color="#b08cff" stop-opacity="0"/></linearGradient>
 <linearGradient id="fWaveFill3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6dffc2" stop-opacity=".16"/><stop offset="1" stop-color="#6dffc2" stop-opacity="0"/></linearGradient>
</defs>
 <rect width="220" height="220" fill="url(#fBg)"/>
 <circle class="bloom" cx="55" cy="60" r="95" fill="url(#fV)"/>
 <circle class="bloom b2" cx="170" cy="165" r="95" fill="url(#fT)"/>
 <g opacity=".65">
  <animateTransform attributeName="transform" type="translate" from="0 0" to="-220 0" dur="14s" repeatCount="indefinite"/>
  <path d="M-220,122 Q-165,94 -110,122 T0,122 T110,122 T220,122 T330,122 T440,122 L440,220 L-220,220 Z" fill="url(#fWaveFill2)"/>
  <path d="M-220,122 Q-165,94 -110,122 T0,122 T110,122 T220,122 T330,122 T440,122" fill="none" stroke="#b08cff" stroke-width="1.3" stroke-opacity=".65"/>
 </g>
 <g opacity=".85">
  <animateTransform attributeName="transform" type="translate" from="-220 0" to="0 0" dur="10.5s" repeatCount="indefinite"/>
  <path d="M-220,112 Q-165,82 -110,112 T0,112 T110,112 T220,112 T330,112 T440,112 L440,220 L-220,220 Z" fill="url(#fWaveFill1)"/>
  <path d="M-220,112 Q-165,82 -110,112 T0,112 T110,112 T220,112 T330,112 T440,112" fill="none" stroke="url(#fS)" stroke-width="1.8" stroke-linecap="round"/>
 </g>
 <g opacity=".75">
  <animateTransform attributeName="transform" type="translate" from="0 0" to="-220 0" dur="7.5s" repeatCount="indefinite"/>
  <path d="M-220,130 Q-165,110 -110,130 T0,130 T110,130 T220,130 T330,130 T440,130 L440,220 L-220,220 Z" fill="url(#fWaveFill3)"/>
  <path d="M-220,130 Q-165,110 -110,130 T0,130 T110,130 T220,130 T330,130 T440,130" fill="none" stroke="#6dffc2" stroke-width="1.4" stroke-opacity=".8"/>
 </g>
 <g opacity=".5">
  <animateTransform attributeName="transform" type="translate" from="-220 0" to="0 0" dur="17s" repeatCount="indefinite"/>
  <path d="M-220,96 Q-165,78 -110,96 T0,96 T110,96 T220,96 T330,96 T440,96" fill="none" stroke="#8ceeff" stroke-width="1" stroke-opacity=".55"/>
 </g>
 <g fill="#e0f7ff">
  <circle cx="42" cy="72" r=".9"><animate attributeName="opacity" dur="3.4s" values=".15;.75;.15" repeatCount="indefinite"/></circle>
  <circle cx="172" cy="64" r=".8"><animate attributeName="opacity" dur="4.1s" values=".15;.7;.15" repeatCount="indefinite" begin="0.8s"/></circle>
  <circle cx="128" cy="46" r=".85"><animate attributeName="opacity" dur="3.8s" values=".15;.65;.15" repeatCount="indefinite" begin="1.6s"/></circle>
  <circle cx="72" cy="174" r=".8"><animate attributeName="opacity" dur="4.4s" values=".15;.6;.15" repeatCount="indefinite" begin="1.1s"/></circle>
  <circle cx="164" cy="166" r=".9"><animate attributeName="opacity" dur="3.6s" values=".15;.7;.15" repeatCount="indefinite" begin="2.1s"/></circle>
 </g>
</svg>`.trim();

    function ensureLensDisplacementFilter() {
        if (document.getElementById('lensfx')) return;
        const gradStop = (ax) => {
            let s = '';
            for (let i = 0; i <= 20; i++) {
                const t = i / 20;
                const u = (t - 0.5) * 2;
                const c = Math.round((0.5 + 0.5 * Math.sign(u) * Math.pow(Math.abs(u), 2.2)) * 255);
                s += `<stop offset="${t}" stop-color="${ax ? `rgb(${c},0,0)` : `rgb(0,${c},0)`}"/>`;
            }
            return s;
        };
        const mapUri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
            `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256"><defs><linearGradient id="x">${gradStop(1)}</linearGradient><linearGradient id="y" x2="0" y2="1">${gradStop(0)}</linearGradient></defs><rect width="256" height="256" fill="url(#x)"/><rect width="256" height="256" fill="url(#y)" style="mix-blend-mode:screen"/></svg>`
        );
        const svgNS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="lensfx" x="0" y="0" width="1" height="1" primitiveUnits="objectBoundingBox" color-interpolation-filters="sRGB"><feImage id="lensfxMap" x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="0.225" xChannelSelector="R" yChannelSelector="G" result="dr"/><feColorMatrix in="dr" type="matrix" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="R"/><feDisplacementMap in="SourceGraphic" in2="m" scale="0.2" xChannelSelector="R" yChannelSelector="G" result="dg"/><feColorMatrix in="dg" type="matrix" values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" result="G"/><feDisplacementMap in="SourceGraphic" in2="m" scale="0.175" xChannelSelector="R" yChannelSelector="G" result="db"/><feColorMatrix in="db" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" result="B"/><feBlend in="R" in2="G" mode="screen" result="RG"/><feBlend in="RG" in2="B" mode="screen"/></filter></svg>`;
        document.body.insertAdjacentHTML('afterbegin', svgNS);
        const m = document.getElementById('lensfxMap');
        if (m) {
            m.setAttribute('href', mapUri);
            m.setAttributeNS('http://www.w3.org/1999/xlink', 'href', mapUri);
        }
    }

    function seedRng(s) {
        return function() {
            s = (s * 16807) % 2147483647;
            return s / 2147483647;
        };
    }

    function animStyle(name, dur, del = 0, timing = 'linear', extra = '') {
        return `style="animation:${name} ${dur}s ${timing} ${-del}s infinite;${extra}"`;
    }

    /* Teardrop water drop path from Ocean, Stream, City, Waterfall */
    function tearPath(x, y, r, k) {
        return `M${x} ${y - r * k}C${x + r * 0.15} ${y - r * k * 0.55} ${x + r} ${y - r * 0.55} ${x + r} ${y}A${r} ${r} 0 0 1 ${x - r} ${y}C${x - r} ${y - r * 0.55} ${x - r * 0.15} ${y - r * k * 0.55} ${x} ${y - r * k}Z`;
    }

    function buildLensBaseSvg(key, rl) {
        return `<image id="lensPh" href="${LENS_ASSET_BASE}${key}.jpg" width="200" height="200" preserveAspectRatio="xMidYMid slice" style="filter:${GRADE_FILTERS[rl] || ''}"/>`;
    }

    function buildLensFxSvg(key, rl) {
        const cfg = LENS_WORLDS[key] || {};
        const r = seedRng(17);
        const H = rl === 2;
        const bl = (id, d) => `<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${d}"/></filter>`;

        let defs = `<defs>
            <radialGradient id="dr2" cx=".38" cy=".35" r=".6"><stop offset="0" stop-color="#ffffff" stop-opacity=".75"/><stop offset=".35" stop-color="#d0f8ff" stop-opacity=".55"/><stop offset=".8" stop-color="#0284c7" stop-opacity=".4"/><stop offset="1" stop-color="#031b2e" stop-opacity=".8"/></radialGradient>
            <radialGradient id="fg"><stop offset="0" stop-color="#e8fff8" stop-opacity=".5"/><stop offset="1" stop-color="#e8fff8" stop-opacity="0"/></radialGradient>
            <radialGradient id="sg"><stop offset="0" stop-color="#fff6d6" stop-opacity=".95"/><stop offset=".3" stop-color="#ffe3a6" stop-opacity=".45"/><stop offset="1" stop-color="#ffd58a" stop-opacity="0"/></radialGradient>
            ${bl('b2', 1.8)}
            <filter id="gr"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
        </defs>`;

        /* Dynamic teardrop water droplets running down across the lens face */
        let drops = '';
        const N = H ? 14 : rl ? 8 : 0;
        for (let i = 0; i < N; i++) {
            const x = 16 + r() * 168;
            const y = 10 + r() * 55; // start near upper rim
            const rr = 3.0 + r() * 2.8; // clearly visible teardrop radius
            const kk = 1.9 + r() * 0.9;
            const d = tearPath(x, y, rr, kk);
            const dist = (220 - y + 10).toFixed(0);
            const dur = (4.5 + r() * 3.5).toFixed(2);
            const del = (r() * 6.5).toFixed(2);

            drops += `<g>
                <animateTransform attributeName="transform" type="translate"
                    values="0 0; 0 2; 0 8; 0 ${dist}; 0 ${(Number(dist) + 25)}"
                    keyTimes="0; 0.18; 0.32; 0.88; 1"
                    dur="${dur}s" begin="-${del}s" repeatCount="indefinite"/>
                <animate attributeName="opacity"
                    values="0; 0.95; 0.95; 0.9; 0"
                    keyTimes="0; 0.08; 0.35; 0.88; 1"
                    dur="${dur}s" begin="-${del}s" repeatCount="indefinite"/>
                <!-- Wet trickle streak line behind the descending droplet -->
                <line x1="${x}" y1="${y - rr * kk}" x2="${x}" y2="${y - rr * kk - 20}" stroke="#e0f8ff" stroke-width="1.2" stroke-linecap="round" opacity="0.4"/>
                <!-- Glassy refractive teardrop droplet -->
                <path d="${d}" fill="url(#dr2)" stroke="#e4ffff" stroke-opacity="0.8" stroke-width="0.75"/>
                <!-- Specular sunlight / ambient glare highlights on droplet body -->
                <ellipse cx="${x - rr * 0.38}" cy="${y - rr * 0.2}" rx="${rr * 0.22}" ry="${rr * 0.4}" fill="#ffffff" opacity="0.95" transform="rotate(12 ${x - rr * 0.38} ${y - rr * 0.2})"/>
                <circle cx="${x + rr * 0.36}" cy="${y + rr * 0.45}" r="${rr * 0.18}" fill="#ffffff" opacity="0.75"/>
            </g>`;
        }

        /* Tiny resting moisture beads scattered on the glass */
        const M = rl ? (H ? 22 : 12) : 0;
        for (let i = 0; i < M; i++) {
            const x = 6 + r() * 188;
            const y = 15 + r() * 170;
            const rr = 0.9 + r() * 1.3;
            drops += `<path d="${tearPath(x, y, rr, 1.4 + r() * 0.6)}" fill="#cfeee8" fill-opacity=".2" stroke="#eafff9" stroke-opacity=".65" stroke-width=".4"/>
                <circle cx="${x - rr * 0.35}" cy="${y - rr * 0.1}" r="${rr * 0.22}" fill="#fff" opacity=".85"/>`;
        }

        let layers = '';
        if (rl) {
            layers += `<rect width="200" height="200" fill="#0a3a40" opacity="${H ? .26 : .12}" style="mix-blend-mode:soft-light"/>`;
        }

        // Photo Worlds atmospheric elements (fog, sun rays, sun glow, floating motes)
        if (cfg.fog) {
            for (let i = 0; i < cfg.fog; i++) {
                layers += `<circle cx="${r() * 200}" cy="${60 + r() * 110}" r="${28 + r() * 26}" fill="url(#fg)" opacity="${rl ? .7 : .55}" ${animStyle('lensDrift', 30 + r() * 30, r() * 40, 'linear', `--L:${(r() < 0.5 ? -1 : 1) * (30 + r() * 50)}px`)}/>`;
            }
        }
        if (cfg.sun) {
            const [sx, sy] = cfg.sun;
            for (let i = 0; i < 9; i++) {
                const a = (25 + r() * 130) * Math.PI / 180;
                const w = 0.03 + r() * 0.05;
                const L = 280;
                layers += `<polygon points="${sx},${sy} ${sx + L * Math.cos(a - w)},${sy + L * Math.sin(a - w)} ${sx + L * Math.cos(a + w)},${sy + L * Math.sin(a + w)}" fill="#fff3c8" opacity="${0.13 * cfg.rays * (rl ? .5 : 1)}" filter="url(#b2)" style="mix-blend-mode:screen;animation:lensGlow ${5 + r() * 5}s ease-in-out ${-r() * 6}s infinite"/>`;
            }
            layers += `<circle cx="${sx}" cy="${sy}" r="40" fill="url(#sg)" opacity="${cfg.glow * (rl ? .5 : 1)}" style="mix-blend-mode:screen;animation:lensGlow 7s ease-in-out infinite"/>`;
        }
        if (cfg.motes) {
            for (let i = 0; i < cfg.motes; i++) {
                layers += `<circle cx="${r() * 200}" cy="${40 + r() * 140}" r="${0.5 + r() * 1.1}" fill="#fff7d2" ${animStyle('lensMote', 6 + r() * 7, r() * 10, 'ease-in-out', `--dx:${(r() - 0.5) * 24}px;--dy:${-16 + r() * 26}px`)}/>`;
            }
        }

        const rainStreaks = (n, w, o, len, d0, d1) => {
            let t = '';
            for (let i = 0; i < n; i++) {
                const sx = r() * 230 - 10;
                const dur = (d0 + r() * d1).toFixed(2);
                const del = (r() * 1.6).toFixed(2);
                t += `<g>
                    <animateTransform attributeName="transform" type="translate" from="8 -35" to="-16 235" dur="${dur}s" begin="-${del}s" repeatCount="indefinite"/>
                    <line x1="${sx}" y1="0" x2="${sx - len * 0.09}" y2="${len}" stroke="#e4fff8" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>
                </g>`;
            }
            return t;
        };

        if (rl) {
            layers += rainStreaks(H ? 55 : 18, 0.5, 0.26, 9, 0.8, 0.4) +
                      rainStreaks(H ? 34 : 10, 1, 0.46, 15, 0.7, 0.4) +
                      (H ? `<g filter="url(#b2)">${rainStreaks(8, 3, 0.3, 32, 0.8, 0.4)}</g>` : '');
        }

        return defs + layers + drops + `<rect width="200" height="200" filter="url(#gr)" opacity=".1" style="mix-blend-mode:overlay"/>`;
    }

    class HearthButtonEffect {
        constructor(btn) {
            this.btn = typeof btn === 'string' ? document.querySelector(btn) : btn;
            if (!this.btn) return;

            this.rainLevel = 0;
            this.userOverrodeRain = false;
            this.currentScene = null;
            this.currentTrack = null;

            ensureLensDisplacementFilter();
            this.mount();
            this.bindEvents();
            this.observe();
            this.syncState();
        }

        mount() {
            window._hearthButtonInstance = this;

            const oldShell = this.btn.querySelector('.hb-shell, .hb-atmos');
            if (oldShell) oldShell.remove();
            const oldGlass = this.btn.querySelector('.hb-glass');
            if (oldGlass) oldGlass.remove();

            if (this.btn.classList.contains('hero-dial-play-btn') || this.btn.id === 'btnHearthRelief') {
                this.btn.classList.remove('hb-pulsing', 'hearth');
                return;
            }

            this.btn.classList.add('hearth');
            this.btn.insertAdjacentHTML('afterbegin', `
                <div class="hb-atmos" data-scene="lens">
                    <div class="hb-lens-world lens-scene" id="lensSceneWrap" data-r="0">
                        <svg id="lensBaseSvg" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"></svg>
                        <video id="lensVideo" muted loop playsinline preload="auto" aria-hidden="true"></video>
                        <svg id="lensFxSvg" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"></svg>
                    </div>
                    ${AURORA_WAVES_SVG}
                </div>
                <div class="hb-glass"></div>
            `);

            this.atmos = this.btn.querySelector('.hb-atmos');
            this.lensWrap = this.btn.querySelector('#lensSceneWrap');
            this.lensBaseSvg = this.btn.querySelector('#lensBaseSvg');
            this.lensFxSvg = this.btn.querySelector('#lensFxSvg');
            this.lensVideo = this.btn.querySelector('#lensVideo');

            if (this.lensVideo) {
                this.lensVideo.addEventListener('playing', () => {
                    this.lensVideo.style.opacity = '1';
                });
            }
        }

        resolveSceneForTrack(trackVal, atmo) {
            const val = String(trackVal || '').toLowerCase();

            // Exact track mappings
            if (val === 'media-ocean-deep-waves') return { scene: 'crash', defaultRain: 0 };
            if (val === 'media-beach-sloping-rocks') return { scene: 'tropic', defaultRain: 0 };
            if (val === 'media-rain-vegetation-island') return { scene: 'tropic', defaultRain: 1 };
            if (val === 'media-waterfall-medium' || val === 'media-waterfall-loud') return { scene: 'jungle', defaultRain: 0 };
            if (val === 'media-urban-rain-city') return { scene: 'street', defaultRain: 1 };
            if (val === 'media-gentle-forest-stream' || val === 'media-forest-stream-medium') return { scene: 'stream', defaultRain: 0 };

            // Photo Worlds mapped across Ambient Mixes, Forest, Wind & Rain tracks
            if (val === 'media-sunlight-leaves' || val === 'media-quiet-forest-birds') return { scene: 'beams', defaultRain: 0 };
            if (val === 'media-neon-sunrise') return { scene: 'burst', defaultRain: 0 };
            if (val === 'media-kailash-path' || val === 'media-coyotes-distance' || val === 'media-winter-forest-birds') return { scene: 'path', defaultRain: 0 };
            if (val === 'media-gentle-wind' || val === 'media-kids-playing') return { scene: 'wind', defaultRain: 0 };

            // Rain & Shelter tracks -> Misty Morning or Evening Light with teardrop rain
            if (val === 'media-mid-hard-rainfall' || val === 'media-rain-thunder') return { scene: 'misty', defaultRain: 2 };
            if (val === 'media-medium-rain') return { scene: 'eve', defaultRain: 2 };
            if (val === 'media-rain-cabin-gentle' || val === 'media-very-gentle-rain' || val === 'media-gentle-rain-1') return { scene: 'misty', defaultRain: 1 };
            if (val === 'media-rain-dripping-cabin' || val === 'media-raining-cabin-1' || val === 'media-gentle-rain-2') return { scene: 'eve', defaultRain: 1 };

            // Colored Noises, Gamma, or generic Saved Mixes -> Flowing Sound Waves
            if (/^(pink|brown|green|blue|violet|white|gamma-40)$/i.test(val)) {
                return { scene: 'aurora', defaultRain: 0 };
            }

            // Fallback based on data-atmo
            const a = String(atmo || '').toLowerCase();
            if (a.includes('surf') || a.includes('ocean') || a.includes('sleep')) return { scene: 'tropic', defaultRain: 0 };
            if (a.includes('rain')) return { scene: 'street', defaultRain: 1 };
            if (a.includes('forest')) return { scene: 'beams', defaultRain: 0 };
            if (a.includes('aurora') || a.includes('focus') || a.includes('mix')) return { scene: 'aurora', defaultRain: 0 };
            return { scene: 'tropic', defaultRain: 0 };
        }

        renderLensWorld(scene, rl) {
            if (!this.atmos || !this.lensWrap) return;
            const isAurora = scene === 'aurora';
            this.atmos.dataset.scene = isAurora ? 'aurora' : 'lens';
            this.lensWrap.dataset.r = String(rl);

            const auroraSvg = this.atmos.querySelector('.scene--aurora');
            if (auroraSvg) {
                const on = isAurora && !document.hidden;
                if (typeof auroraSvg.unpauseAnimations === 'function') {
                    on ? auroraSvg.unpauseAnimations() : auroraSvg.pauseAnimations();
                }
            }

            if (isAurora) {
                if (this.lensVideo) {
                    this.lensVideo.pause();
                    this.lensVideo.style.opacity = '0';
                }
                this.updateRainControlUI(rl, false);
                return;
            }

            const cfg = LENS_WORLDS[scene] || LENS_WORLDS.tropic;
            if (this.lensBaseSvg) this.lensBaseSvg.innerHTML = buildLensBaseSvg(scene, rl);
            if (this.lensFxSvg) this.lensFxSvg.innerHTML = buildLensFxSvg(scene, rl);

            if (this.lensVideo) {
                if (cfg.video) {
                    const targetSrc = LENS_ASSET_BASE + scene + '.mp4';
                    if (this.lensVideo.getAttribute('data-src') !== targetSrc) {
                        this.lensVideo.style.opacity = '0';
                        this.lensVideo.setAttribute('data-src', targetSrc);
                        this.lensVideo.src = targetSrc;
                        this.lensVideo.load();
                    }
                    if (!document.hidden) {
                        this.lensVideo.play().catch(() => {});
                    }
                } else {
                    this.lensVideo.pause();
                    this.lensVideo.removeAttribute('data-src');
                    this.lensVideo.style.opacity = '0';
                }
            }
            this.updateRainControlUI(rl, true);
        }

        updateRainControlUI(rl, visible) {
            const btn = document.getElementById('btnLensRainCycle');
            const icon = document.getElementById('lensRainIcon');
            const label = document.getElementById('lensRainLabel');
            if (!btn) return;
            btn.style.display = visible ? 'inline-flex' : 'none';
            const states = [
                { icon: '💧', text: 'Clear' },
                { icon: '🌦️', text: 'Light Rain' },
                { icon: '🌧️', text: 'Heavy Rain' }
            ];
            const st = states[rl] || states[0];
            if (icon) icon.textContent = st.icon;
            if (label) label.textContent = st.text;
            btn.classList.toggle('is-rain-active', rl > 0);
        }

        cycleRainLevel() {
            this.userOverrodeRain = true;
            this.rainLevel = (this.rainLevel + 1) % 3;
            if (this.currentScene && this.currentScene !== 'aurora') {
                this.renderLensWorld(this.currentScene, this.rainLevel);
            }
        }

        syncState() {
            if (this.btn.classList.contains('hero-dial-play-btn') || this.btn.id === 'btnHearthRelief') {
                return;
            }
            const noiseSelect = document.getElementById('noiseType');
            const trackVal = (window.audio && window.audio.activeNoiseType) ||
                             (noiseSelect ? noiseSelect.value : '') ||
                             (window.consumerState && window.consumerState.currentTrack && window.consumerState.currentTrack.trackVal) ||
                             '';
            const atmo = this.btn.getAttribute('data-atmo') ||
                         document.body.getAttribute('data-atmo') ||
                         (window.consumerState && window.consumerState.activeAtmosphere) ||
                         'rain';

            const resolved = this.resolveSceneForTrack(trackVal, atmo);
            const trackChanged = trackVal !== this.currentTrack;

            if (trackChanged) {
                this.currentTrack = trackVal;
                this.userOverrodeRain = false;
                this.rainLevel = resolved.defaultRain;
            }

            if (resolved.scene !== this.currentScene || trackChanged) {
                this.currentScene = resolved.scene;
                this.renderLensWorld(this.currentScene, this.rainLevel);
            }

            // Sync video playback with playing state or ambient preview
            if (this.lensVideo && LENS_WORLDS[this.currentScene]?.video) {
                if (document.hidden) {
                    this.lensVideo.pause();
                } else {
                    this.lensVideo.play().catch(() => {});
                }
            }
        }

        bindEvents() {
            document.addEventListener('visibilitychange', () => {
                if (this.currentScene) {
                    this.syncState();
                }
            });

            const rainBtn = document.getElementById('btnLensRainCycle');
            if (rainBtn) {
                rainBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this.cycleRainLevel();
                });
            }

            // Instant resonant wave on tap/click
            let lastTrigger = 0;
            const handleTrigger = () => {
                const now = Date.now();
                if (now - lastTrigger < 250) return;
                lastTrigger = now;
                this.triggerResonance();
            };
            this.btn.addEventListener('pointerdown', handleTrigger, { passive: true });

            // Sync when track or atmosphere changes
            const noiseSelect = document.getElementById('noiseType');
            if (noiseSelect) {
                noiseSelect.addEventListener('change', () => setTimeout(() => this.syncState(), 20));
            }
            document.addEventListener('click', (e) => {
                if (e.target.closest('.home-track-card, .atmosphere-card, [data-atmosphere], .quick-fav-pill, .library-card')) {
                    setTimeout(() => this.syncState(), 25);
                    setTimeout(() => this.syncState(), 120);
                }
            }, { passive: true });
        }

        triggerResonance() {
            const btn = this.btn;
            if (!btn) return;
            const wrap = btn.closest('.hero-radial-dial-wrap') || btn.parentElement || btn.closest('.hearth-btn-wrap') || btn.closest('.hearth-container') || btn;
            if (!wrap) return;

            btn.classList.remove('hb-pulsing');
            void btn.offsetWidth;
            btn.classList.add('hb-pulsing');

            // Center the resonant ping ring exactly on the button center
            const btnRect = btn.getBoundingClientRect();
            const wrapRect = wrap.getBoundingClientRect();
            const btnCenterX = Math.round(btnRect.left + btnRect.width / 2 - wrapRect.left);
            const btnCenterY = Math.round(btnRect.top + btnRect.height / 2 - wrapRect.top);
            const btnW = Math.round(btnRect.width || 58);
            const btnH = Math.round(btnRect.height || 58);

            const w1 = document.createElement('div');
            w1.className = 'hearth-resonance-ring';
            w1.style.left = btnCenterX + 'px';
            w1.style.top = btnCenterY + 'px';
            w1.style.width = btnW + 'px';
            w1.style.height = btnH + 'px';
            wrap.appendChild(w1);
            w1.addEventListener('animationend', () => w1.remove(), { once: true });

            setTimeout(() => {
                if (!wrap.isConnected) return;
                const w2 = document.createElement('div');
                w2.className = 'hearth-resonance-ring hearth-resonance-ring--echo';
                w2.style.left = btnCenterX + 'px';
                w2.style.top = btnCenterY + 'px';
                w2.style.width = btnW + 'px';
                w2.style.height = btnH + 'px';
                wrap.appendChild(w2);
                w2.addEventListener('animationend', () => w2.remove(), { once: true });
            }, 120);
        }

        observe() {
            const observer = new MutationObserver(() => this.syncState());
            observer.observe(this.btn, { attributes: true, attributeFilter: ['class', 'data-atmo'] });
            observer.observe(document.body, { attributes: true, attributeFilter: ['data-atmo', 'class'] });
        }
    }

    function init() {
        const btn = document.getElementById('btnHearthRelief') || document.getElementById('btnStartInstantRelief');
        if (btn && !btn._hbInstance) {
            btn._hbInstance = new HearthButtonEffect(btn);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    window.HearthButtonEffect = HearthButtonEffect;
    window.initHearthButton = init;
})(window, document);
