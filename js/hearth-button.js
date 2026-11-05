/**
 * Tinie Sound Relief — Hearth Button "Ethereal Lens" Controller v1.0
 * Lightweight GPU particle canvas + lens ripple + atmosphere synchronizer.
 * Zero external dependencies. Apple-grade 60 FPS performance.
 */
(function(window, document) {
    'use strict';

    // Atmosphere color definitions (RGB triples)
    const PALETTES = {
        rain:   { c1: '56 160 220', c2: '120 200 240', c3: '210 235 255' }, // Cool misty rain & drizzle
        surf:   { c1: '14 165 233', c2: '45 212 191',  c3: '186 245 240' }, // Bioluminescent coastal tide
        forest: { c1: '16 185 129', c2: '245 158 11',  c3: '209 250 229' }, // Emerald canopy & sunbeams
        focus:  { c1: '168 85 247', c2: '56 189 248',  c3: '232 226 255' }, // Deep violet clarity aurora
        mix:    { c1: '99 102 241', c2: '236 72 153',  c3: '245 208 254' }  // Cosmic harmonic blend
    };

    const AMBER_PALETTE = { c1: '245 158 11', c2: '217 119 6', c3: '254 243 199' };

    const INNER_HTML = `
<span class="hb-shell" aria-hidden="true">
    <span class="hb-aura"></span>
    <span class="hb-glass">
        <span class="hb-atmos">
            <span class="hb-fx hb-fx--fog"></span>
            <span class="hb-fx hb-fx--aurora"><i></i><i></i></span>
            <span class="hb-fx hb-fx--shafts"></span>
            <span class="hb-fx hb-fx--canopy">
                <svg viewBox="0 0 200 100" preserveAspectRatio="xMidYMax meet">
                    <g transform="translate(60 35) scale(.65)" opacity=".5"><g class="hb-tree" style="--d:-2.1s"><path d="M40 28L50 48H45L56 66H50L62 86H44V100H36V86H18L30 66H24L35 48H30Z"/></g></g>
                    <g transform="translate(110 25) scale(.75)" opacity=".6"><g class="hb-tree" style="--d:-4.3s"><path d="M40 28L50 48H45L56 66H50L62 86H44V100H36V86H18L30 66H24L35 48H30Z"/></g></g>
                    <g transform="translate(-14 0)"><g class="hb-tree" style="--d:-.8s"><path d="M40 28L50 48H45L56 66H50L62 86H44V100H36V86H18L30 66H24L35 48H30Z"/></g></g>
                    <g transform="translate(150 -5) scale(1.05)"><g class="hb-tree" style="--d:-3.4s"><path d="M40 28L50 48H45L56 66H50L62 86H44V100H36V86H18L30 66H24L35 48H30Z"/></g></g>
                </svg>
            </span>
            <span class="hb-fx hb-fx--tide">
                <svg class="hb-wave hb-wave--back" viewBox="0 0 800 100" preserveAspectRatio="none">
                    <path class="hb-wave-body" d="M0 55Q100 38 200 55T400 55T600 55T800 55V100H0Z"/>
                    <path class="hb-wave-crest" d="M0 55Q100 38 200 55T400 55T600 55T800 55"/>
                </svg>
                <svg class="hb-wave hb-wave--front" viewBox="0 0 800 100" preserveAspectRatio="none">
                    <path class="hb-wave-body" d="M0 50Q50 34 100 50T200 50T300 50T400 50T500 50T600 50T700 50T800 50V100H0Z"/>
                    <path class="hb-wave-crest" d="M0 50Q50 34 100 50T200 50T300 50T400 50T500 50T600 50T700 50T800 50"/>
                </svg>
            </span>
            <canvas class="hb-canvas"></canvas>
        </span>
        <span class="hb-caustic"></span>
        <span class="hb-lensflash"></span>
        <span class="hb-specular"></span>
        <span class="hb-vignette"></span>
    </span>
    <span class="hb-rim"></span>
    <span class="hb-flare"></span>
    <span class="hb-icon">
        <svg class="hb-ico hb-ico-play" viewBox="0 0 24 24"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.2-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>
        <svg class="hb-ico hb-ico-pause" viewBox="0 0 24 24"><rect x="6.5" y="5" width="4" height="14" rx="1.4"/><rect x="13.5" y="5" width="4" height="14" rx="1.4"/></svg>
    </span>
</span>
`.trim();

    class HearthButtonEffect {
        constructor(btn) {
            this.btn = typeof btn === 'string' ? document.querySelector(btn) : btn;
            if (!this.btn) return;

            this.mount();
            this.initParticles();
            this.bindEvents();
            this.observe();
            this.syncState();
            this.startLoop();
        }

        mount() {
            this.btn.classList.add('hb');
            if (!this.btn.querySelector('.hb-shell')) {
                this.btn.insertAdjacentHTML('afterbegin', INNER_HTML);
            }

            this.shell = this.btn.querySelector('.hb-shell');
            this.glass = this.btn.querySelector('.hb-glass');
            this.canvas = this.btn.querySelector('.hb-canvas');
            this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
            this.currentAtmo = 'forest';
            this.isPlaying = false;
        }

        initParticles() {
            this.particles = [];
            this.particleCount = 28;
            this.width = this.btn.clientWidth || 220;
            this.height = this.btn.clientHeight || 220;
            this.dpr = Math.min(window.devicePixelRatio || 1, 2);

            this.resizeCanvas();
            this.seedParticles();
        }

        resizeCanvas() {
            if (!this.canvas) return;
            const rect = this.btn.getBoundingClientRect();
            this.width = rect.width || this.btn.clientWidth || 220;
            this.height = rect.height || this.btn.clientHeight || 220;

            this.canvas.width = this.width * this.dpr;
            this.canvas.height = this.height * this.dpr;
            if (this.ctx) {
                this.ctx.setTransform(1, 0, 0, 1, 0, 0);
                this.ctx.scale(this.dpr, this.dpr);
            }
        }

        seedParticles() {
            this.particles = [];
            for (let i = 0; i < this.particleCount; i++) {
                this.particles.push(this.createParticle(true));
            }
        }

        createParticle(randomY = false) {
            const atmo = this.currentAtmo;
            const p = {
                x: Math.random() * this.width,
                y: randomY ? Math.random() * this.height : (atmo === 'surf' ? this.height + 5 : -5),
                alpha: 0.15 + Math.random() * 0.55,
                size: 1 + Math.random() * 2,
                vx: 0,
                vy: 0,
                life: 0,
                maxLife: 80 + Math.random() * 120
            };

            if (atmo === 'rain') {
                p.vx = 0.4 + Math.random() * 0.5;
                p.vy = 2.8 + Math.random() * 2.2;
                p.size = 1.2 + Math.random() * 1.4;
            } else if (atmo === 'surf') {
                p.vx = (Math.random() - 0.5) * 0.4;
                p.vy = -(0.5 + Math.random() * 0.9);
                p.size = 1.5 + Math.random() * 2.2;
            } else if (atmo === 'forest') {
                p.vx = (Math.random() - 0.5) * 0.6;
                p.vy = -(0.3 + Math.random() * 0.5);
                p.size = 1.2 + Math.random() * 2;
            } else {
                // Focus / Mix (aurora motes)
                p.vx = (Math.random() - 0.5) * 0.8;
                p.vy = (Math.random() - 0.5) * 0.8;
                p.size = 1.0 + Math.random() * 2.5;
            }

            return p;
        }

        bindEvents() {
            const onDown = () => this.shell && this.shell.classList.add('hb-press');
            const onUp = () => this.shell && this.shell.classList.remove('hb-press');

            this.btn.addEventListener('touchstart', onDown, { passive: true });
            this.btn.addEventListener('touchend', onUp, { passive: true });
            this.btn.addEventListener('touchcancel', onUp, { passive: true });
            this.btn.addEventListener('mousedown', onDown);
            this.btn.addEventListener('mouseup', onUp);
            this.btn.addEventListener('mouseleave', onUp);

            this.btn.addEventListener('click', (e) => {
                this.spawnRipple(e);
            });

            window.addEventListener('resize', () => this.resizeCanvas(), { passive: true });
        }

        spawnRipple(e) {
            if (!this.glass) return;
            const rect = this.glass.getBoundingClientRect();
            const x = (e && e.clientX ? e.clientX - rect.left : rect.width / 2);
            const y = (e && e.clientY ? e.clientY - rect.top : rect.height / 2);

            const rip = document.createElement('span');
            rip.className = 'hb-ripple';
            rip.style.setProperty('--x', `${(x / rect.width) * 100}%`);
            rip.style.setProperty('--y', `${(y / rect.height) * 100}%`);
            this.glass.appendChild(rip);

            setTimeout(() => {
                if (rip.parentNode) rip.parentNode.removeChild(rip);
            }, 1000);
        }

        triggerWakeFlare() {
            this.btn.classList.remove('hb-wake');
            void this.btn.offsetWidth; // Force reflow
            this.btn.classList.add('hb-wake');
            setTimeout(() => this.btn.classList.remove('hb-wake'), 1400);
        }

        syncState() {
            const isPlaying = this.btn.classList.contains('playing');
            if (isPlaying && !this.isPlaying) {
                this.triggerWakeFlare();
            }
            this.isPlaying = isPlaying;

            // Determine atmosphere from button or document body
            let atmo = this.btn.getAttribute('data-atmo') ||
                       document.body.getAttribute('data-atmo') ||
                       (window.consumerState && window.consumerState.activeAtmosphere) ||
                       'forest';

            if (!PALETTES[atmo]) atmo = 'forest';
            if (atmo !== this.currentAtmo) {
                this.currentAtmo = atmo;
                this.seedParticles();
            }

            this.btn.setAttribute('data-hb-atmo', atmo);

            // Palette application (amber-aware)
            const isAmber = document.body.classList.contains('oled-amber-mode');
            const pal = isAmber ? AMBER_PALETTE : (PALETTES[atmo] || PALETTES.forest);
            this.btn.style.setProperty('--hb-c1-rgb', pal.c1);
            this.btn.style.setProperty('--hb-c2-rgb', pal.c2);
            this.btn.style.setProperty('--hb-c3-rgb', pal.c3);
        }

        observe() {
            const observer = new MutationObserver(() => this.syncState());
            observer.observe(this.btn, { attributes: true, attributeFilter: ['class', 'data-atmo'] });
            observer.observe(document.body, { attributes: true, attributeFilter: ['data-atmo', 'class'] });
        }

        startLoop() {
            const render = () => {
                if (!document.hidden && this.ctx) {
                    this.drawParticles();
                }
                requestAnimationFrame(render);
            };
            requestAnimationFrame(render);
        }

        drawParticles() {
            const ctx = this.ctx;
            const w = this.width;
            const h = this.height;
            const atmo = this.currentAtmo;
            const isPlaying = this.isPlaying;
            const speedMod = isPlaying ? 1.0 : 0.45;

            ctx.clearRect(0, 0, w, h);

            ctx.save();
            // Circular lens clip
            ctx.beginPath();
            ctx.arc(w / 2, h / 2, w / 2 - 1, 0, Math.PI * 2);
            ctx.clip();

            for (let i = 0; i < this.particles.length; i++) {
                const p = this.particles[i];
                p.x += p.vx * speedMod;
                p.y += p.vy * speedMod;
                p.life++;

                // Reset on boundary
                if (p.x < -10 || p.x > w + 10 || p.y < -10 || p.y > h + 10 || p.life > p.maxLife) {
                    this.particles[i] = this.createParticle(false);
                    continue;
                }

                const fade = Math.sin((p.life / p.maxLife) * Math.PI);
                const alpha = p.alpha * fade * (isPlaying ? 1 : 0.6);

                if (atmo === 'rain') {
                    // Streaking misty drizzle line
                    ctx.strokeStyle = `rgba(210, 235, 255, ${alpha})`;
                    ctx.lineWidth = p.size * 0.7;
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(p.x + p.vx * 3.5, p.y + p.vy * 3.5);
                    ctx.stroke();
                } else if (atmo === 'surf') {
                    // Bioluminescent soft seafoam ember
                    const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2);
                    grad.addColorStop(0, `rgba(186, 245, 240, ${alpha * 1.2})`);
                    grad.addColorStop(0.5, `rgba(45, 212, 191, ${alpha * 0.6})`);
                    grad.addColorStop(1, 'rgba(14, 165, 233, 0)');
                    ctx.fillStyle = grad;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.size * 2, 0, Math.PI * 2);
                    ctx.fill();
                } else if (atmo === 'forest') {
                    // Floating ethereal golden/green spore
                    const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2.2);
                    grad.addColorStop(0, `rgba(245, 240, 200, ${alpha * 1.3})`);
                    grad.addColorStop(0.6, `rgba(16, 185, 129, ${alpha * 0.5})`);
                    grad.addColorStop(1, 'rgba(16, 185, 129, 0)');
                    ctx.fillStyle = grad;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.size * 2.2, 0, Math.PI * 2);
                    ctx.fill();
                } else {
                    // Focus / Mix (aurora sparkle)
                    const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2);
                    grad.addColorStop(0, `rgba(255, 255, 255, ${alpha * 1.4})`);
                    grad.addColorStop(0.4, `rgba(168, 85, 247, ${alpha * 0.7})`);
                    grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
                    ctx.fillStyle = grad;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.size * 2, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            ctx.restore();
        }
    }

    // Auto-initialize when DOM is ready
    function init() {
        const btn = document.getElementById('btnHearthRelief') || document.getElementById('btnStartInstantRelief');
        if (btn && !btn._hbInstance) {
            btn.setAttribute('data-hb-icon', 'off');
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
