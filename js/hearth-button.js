/**
 * Tinie Sound Relief — Living Hearth Button Controller v3.1 (Apple Lens Edition)
 * Living botanical forest, fluid ocean barrel wave, living rainstorm, and inward focus flow.
 * High-performance SVG SMIL + CSS compositor-accelerated rendering.
 */
(function(window, document) {
    'use strict';

    const ARTWORK_HTML = `
<!-- shared defs (zero-size, NOT display:none, or Safari drops the gradients) -->
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
 <!-- one asymmetric drooping branch tier; long left bough, short right, serrated needle edge -->
 <path id="tier" d="M0,-3C-8,-3-19,1-32,10L-28,8-30,13-22,8-23,12-16,7-15,10-9,5-5,6 0,3 5,5 8,3 14,8 15,5 21,10 21,7 24,11C16,3 8,-3 0,-3Z"/>
 <!-- static tree: slender tapering trunk + 8 tiers (base y=0, height 100) -->
 <g id="pineS"><path d="M-1.4,0C-1,-35-.5,-70 0,-100 .5,-70 1,-35 1.4,0Z"/>
  <use href="#tier" transform="translate(0 -92) scale(.18 .7)"/><use href="#tier" transform="translate(1 -82) scale(-.3 .8)"/>
  <use href="#tier" transform="translate(-1 -72) scale(.42 .85)"/><use href="#tier" transform="translate(1 -61) scale(-.55 .9)"/>
  <use href="#tier" transform="translate(-1 -50) scale(.68 .95)"/><use href="#tier" transform="translate(1 -39) scale(-.8 1)"/>
  <use href="#tier" transform="translate(-1 -28) scale(.92 1)"/><use href="#tier" transform="translate(0 -17) scale(-1 1.05)"/></g>
 <filter id="fBlur" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.3"/></filter>
 <linearGradient id="fSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#04141a"/><stop offset=".5" stop-color="#0d4a47"/><stop offset="1" stop-color="#4c9a72"/></linearGradient>
 <radialGradient id="fSun"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".85"/><stop offset=".4" stop-color="#ffd27a" stop-opacity=".25"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
 <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4" stop-opacity=".5"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></linearGradient>
 <linearGradient id="mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8f5e2" stop-opacity="0"/><stop offset=".5" stop-color="#c8f5e2" stop-opacity=".32"/><stop offset="1" stop-color="#c8f5e2" stop-opacity="0"/></linearGradient>
 <linearGradient id="gMid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f9a73"/><stop offset="1" stop-color="#0a4a3a"/></linearGradient>
 <linearGradient id="gFg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#58e8b0"/><stop offset=".45" stop-color="#14a173"/><stop offset="1" stop-color="#073d31"/></linearGradient>
</defs></svg>

<!-- ============ 1 · FOREST ============ -->
<svg class="scene scene--forest" viewBox="0 0 220 220" aria-hidden="true">
 <rect width="220" height="220" fill="url(#fSky)"/>
 <circle cx="42" cy="34" r="84" fill="url(#fSun)"/>
 <!-- depth plane 1: misty ridge, blurred once (static layer, cached by the compositor) -->
 <g filter="url(#fBlur)" opacity=".8"><path d="M0,152C30,130 56,142 86,128S140,122 170,136 210,128 220,134V220H0Z" fill="#1a5252"/>
  <g fill="#1d5a58"><use href="#pineS" transform="translate(10 144) scale(.42)"/><use href="#pineS" transform="translate(34 138) scale(.5)"/><use href="#pineS" transform="translate(60 142) scale(.38)"/>
  <use href="#pineS" transform="translate(88 132) scale(.55)"/><use href="#pineS" transform="translate(121 130) scale(.46)"/><use href="#pineS" transform="translate(150 138) scale(.52)"/>
  <use href="#pineS" transform="translate(178 134) scale(.44)"/><use href="#pineS" transform="translate(206 138) scale(.5)"/></g></g>
 <!-- god-rays -->
 <g class="beams"><polygon points="30,-10 58,-10 150,230 70,230" fill="url(#beam)" opacity=".5"/><polygon points="44,-10 56,-10 200,230 160,230" fill="url(#beam)" opacity=".4"/>
  <polygon points="20,-10 30,-10 90,230 55,230" fill="url(#beam)" opacity=".35"/></g>
 <rect class="mist" x="-60" y="140" width="340" height="38" fill="url(#mist)"/>
 <!-- depth plane 2: mature emerald conifers, each sways on its own phase -->
 <g fill="url(#gMid)">
  <g transform="translate(34 196)"><g class="sway s2"><use href="#pineS" transform="scale(1.15)"/></g></g>
  <g transform="translate(78 200)"><g class="sway s3"><use href="#pineS" transform="scale(.9)"/></g></g>
  <g transform="translate(150 199)"><g class="sway s4"><use href="#pineS" transform="scale(1)"/></g></g>
  <g transform="translate(190 196)"><g class="sway"><use href="#pineS" transform="scale(1.25)"/></g></g></g>
 <rect class="mist m2" x="-60" y="172" width="340" height="34" fill="url(#mist)"/>
 <path d="M0,206C50,197 92,208 132,201S200,198 220,204V220H0Z" fill="#04120f"/>
 <!-- depth plane 3: hero pine — trunk flexes (skew), every tier flutters on a lagged phase -->
 <g transform="translate(112 214) scale(1.72)"><g class="sway" style="animation-duration:6s" fill="url(#gFg)">
  <path d="M-1.6,0C-1.2,-35-.6,-70 0,-100 .6,-70 1.2,-35 1.6,0Z" fill="#0b3d30"/>
  <g class="tier" style="--y:-92px;--i:0"><use href="#tier" transform="translate(0 -92) scale(.18 .7)"/></g>
  <g class="tier" style="--y:-82px;--i:1"><use href="#tier" transform="translate(1 -82) scale(-.3 .8)"/></g>
  <g class="tier" style="--y:-72px;--i:2"><use href="#tier" transform="translate(-1 -72) scale(.42 .85)"/></g>
  <g class="tier" style="--y:-61px;--i:3"><use href="#tier" transform="translate(1 -61) scale(-.55 .9)"/></g>
  <g class="tier" style="--y:-50px;--i:4"><use href="#tier" transform="translate(-1 -50) scale(.68 .95)"/></g>
  <g class="tier" style="--y:-39px;--i:5"><use href="#tier" transform="translate(1 -39) scale(-.8 1)"/></g>
  <g class="tier" style="--y:-28px;--i:6"><use href="#tier" transform="translate(-1 -28) scale(.92 1)"/></g>
  <g class="tier" style="--y:-17px;--i:7"><use href="#tier" transform="translate(0 -17) scale(-1 1.05)"/></g></g></g>
 <g fill="#ffe6a0"><circle class="mote" style="--d:0s" cx="70" cy="150" r="1"/><circle class="mote" style="--d:-3s" cx="150" cy="140" r=".9"/>
  <circle class="mote" style="--d:-5s" cx="96" cy="120" r="1.1"/><circle class="mote" style="--d:-7s" cx="168" cy="165" r=".8"/><circle class="mote" style="--d:-2s" cx="48" cy="170" r=".9"/></g>
</svg>

<!-- ============ 2 · ROLLING OCEAN SWELL ============ -->
<svg class="scene scene--surf" viewBox="0 0 220 220" aria-hidden="true"><defs>
 <linearGradient id="sSky" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#050e20"/>
  <stop offset=".42" stop-color="#143e5c"/>
  <stop offset=".68" stop-color="#2a738c"/>
  <stop offset="1" stop-color="#72b5ad"/>
 </linearGradient>
 <radialGradient id="sSun" cx="62%" cy="38%" r="65%">
  <stop offset="0" stop-color="#ffe4b8" stop-opacity=".9"/>
  <stop offset=".3" stop-color="#f8ba76" stop-opacity=".4"/>
  <stop offset="1" stop-color="#2a738c" stop-opacity="0"/>
 </radialGradient>
 <linearGradient id="sSeaDeep" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#1b5a74"/>
  <stop offset="1" stop-color="#062238"/>
 </linearGradient>
 <linearGradient id="sSwellMid" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#3ed2b8"/>
  <stop offset=".25" stop-color="#158da2"/>
  <stop offset=".7" stop-color="#0b4868"/>
  <stop offset="1" stop-color="#031a2c"/>
 </linearGradient>
 <linearGradient id="sSwellFg" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#6df5d4"/>
  <stop offset=".18" stop-color="#1dbcc0"/>
  <stop offset=".55" stop-color="#0a6288"/>
  <stop offset="1" stop-color="#021528"/>
 </linearGradient>
 <radialGradient id="sWashGlow">
  <stop offset="0" stop-color="#e2fffa" stop-opacity=".8"/>
  <stop offset=".45" stop-color="#62ecd2" stop-opacity=".3"/>
  <stop offset="1" stop-color="#62ecd2" stop-opacity="0"/>
 </radialGradient>
</defs>
 <rect width="220" height="220" fill="url(#sSky)"/>
 <circle class="sun" cx="136" cy="98" r="65" fill="url(#sSun)"/>
 <rect y="112" width="220" height="110" fill="url(#sSeaDeep)"/>

 <!-- Distant rolling wave horizon -->
 <path fill="#164d66" opacity=".85">
  <animate attributeName="d" dur="11s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1"
   values="M-10,122 C35,116 80,126 130,118 S195,122 230,117 L230,230 -10,230 Z;
           M-10,118 C35,124 80,116 130,122 S195,116 230,120 L230,230 -10,230 Z;
           M-10,122 C35,116 80,126 130,118 S195,122 230,117 L230,230 -10,230 Z"/>
 </path>

 <!-- Mid-ground ocean swell (wide, gentle sinusoidal roll across full width) -->
 <path fill="url(#sSwellMid)" opacity=".95">
  <animate attributeName="d" dur="9.5s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1"
   values="M-10,146 C40,138 90,152 140,140 S205,145 230,139 L230,230 -10,230 Z;
           M-10,140 C40,150 90,138 140,148 S205,138 230,144 L230,230 -10,230 Z;
           M-10,146 C40,138 90,152 140,140 S205,145 230,139 L230,230 -10,230 Z"/>
 </path>
 <path fill="none" stroke="#9ff7e4" stroke-width="1.2" stroke-opacity=".65">
  <animate attributeName="d" dur="9.5s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1"
   values="M-10,146 C40,138 90,152 140,140 S205,145 230,139;
           M-10,140 C40,150 90,138 140,148 S205,138 230,144;
           M-10,146 C40,138 90,152 140,140 S205,145 230,139"/>
 </path>

 <!-- Foreground grand swell: wide majestic rising and breathing tidal swell -->
 <path fill="url(#sSwellFg)">
  <animate attributeName="d" dur="8s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".42 0 .58 1;.42 0 .58 1"
   values="M-10,174 C35,160 85,178 140,162 S200,172 230,165 L230,230 -10,230 Z;
           M-10,164 C35,176 85,162 140,174 S200,162 230,170 L230,230 -10,230 Z;
           M-10,174 C35,160 85,178 140,162 S200,172 230,165 L230,230 -10,230 Z"/>
 </path>

 <!-- Luminous crest foam edge along the foreground swell -->
 <path fill="none" stroke="#e6fffa" stroke-width="2" stroke-linecap="round" stroke-opacity=".85">
  <animate attributeName="d" dur="8s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".42 0 .58 1;.42 0 .58 1"
   values="M-10,174 C35,160 85,178 140,162 S200,172 230,165;
           M-10,164 C35,176 85,162 140,174 S200,162 230,170;
           M-10,174 C35,160 85,178 140,162 S200,172 230,165"/>
 </path>
 <path fill="none" stroke="#fff" stroke-width="0.8" stroke-linecap="round">
  <animate attributeName="d" dur="8s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".42 0 .58 1;.42 0 .58 1"
   values="M-10,174 C35,160 85,178 140,162 S200,172 230,165;
           M-10,164 C35,176 85,162 140,174 S200,162 230,170;
           M-10,174 C35,160 85,178 140,162 S200,172 230,165"/>
 </path>

 <!-- Soft ambient swell foam wash glow -->
 <ellipse cx="110" cy="188" rx="80" ry="12" fill="url(#sWashGlow)">
  <animate attributeName="opacity" dur="8s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".4 0 .6 1;.4 0 .6 1" values=".25;.85;.25"/>
 </ellipse>

 <!-- Shimmering surface sea glimmers -->
 <g fill="url(#sGl)">
  <rect class="sg" style="--d:0s" x="25" y="160" width="30" height=".9"/>
  <rect class="sg" style="--d:-1.5s" x="90" y="152" width="36" height=".9"/>
  <rect class="sg" style="--d:-3s" x="160" y="158" width="32" height=".9"/>
  <rect class="sg" style="--d:-2.2s" x="50" y="186" width="38" height=".8"/>
  <rect class="sg" style="--d:-0.8s" x="135" y="192" width="42" height=".8"/>
  <rect class="sg" style="--d:-3.6s" x="15" y="202" width="28" height=".7"/>
  <rect class="sg" style="--d:-1.8s" x="175" y="198" width="30" height=".7"/>
 </g>
</svg>

<!-- ============ 3 · FOCUS FLOW ============ -->
<svg class="scene scene--aurora" viewBox="0 0 220 220" aria-hidden="true"><defs>
 <radialGradient id="fBg" cx=".5" cy=".5" r=".75"><stop offset="0" stop-color="#3b34b8"/><stop offset=".55" stop-color="#17206e"/><stop offset="1" stop-color="#060a2a"/></radialGradient>
 <radialGradient id="fV"><stop offset="0" stop-color="#9a74ff" stop-opacity=".7"/><stop offset="1" stop-color="#9a74ff" stop-opacity="0"/></radialGradient>
 <radialGradient id="fT"><stop offset="0" stop-color="#26ecd0" stop-opacity=".6"/><stop offset="1" stop-color="#26ecd0" stop-opacity="0"/></radialGradient>
 <radialGradient id="fCore"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#bff8ff" stop-opacity=".85"/><stop offset=".7" stop-color="#6a8cff" stop-opacity=".25"/><stop offset="1" stop-color="#6a8cff" stop-opacity="0"/></radialGradient>
 <linearGradient id="fS" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="220" y2="0"><stop offset="0" stop-color="#b08cff"/><stop offset=".5" stop-color="#5ff0ff"/><stop offset="1" stop-color="#6dffc2"/></linearGradient>
</defs>
 <rect width="220" height="220" fill="url(#fBg)"/>
 <circle class="bloom" cx="40" cy="48" r="96" fill="url(#fV)"/><circle class="bloom b2" cx="186" cy="178" r="96" fill="url(#fT)"/>
 <!-- streamlines spiral inward: attention being gathered to one point -->
 <g class="spin" fill="none" stroke="url(#fS)" stroke-width="1.1" stroke-linecap="round">
  <path class="arm" style="--d:-0.0s" transform="rotate(0 110 110)" d="M218,110C204,46 134,30 114,90C108,108 110,110 110,110"/>
  <path class="arm" style="--d:-0.9s" transform="rotate(45 110 110)" d="M218,110C204,46 134,30 114,90C108,108 110,110 110,110"/>
  <path class="arm" style="--d:-1.8s" transform="rotate(90 110 110)" d="M218,110C204,46 134,30 114,90C108,108 110,110 110,110"/>
  <path class="arm" style="--d:-2.7s" transform="rotate(135 110 110)" d="M218,110C204,46 134,30 114,90C108,108 110,110 110,110"/>
  <path class="arm" style="--d:-3.6s" transform="rotate(180 110 110)" d="M218,110C204,46 134,30 114,90C108,108 110,110 110,110"/>
  <path class="arm" style="--d:-4.5s" transform="rotate(225 110 110)" d="M218,110C204,46 134,30 114,90C108,108 110,110 110,110"/>
  <path class="arm" style="--d:-5.4s" transform="rotate(270 110 110)" d="M218,110C204,46 134,30 114,90C108,108 110,110 110,110"/>
  <path class="arm" style="--d:-6.3s" transform="rotate(315 110 110)" d="M218,110C204,46 134,30 114,90C108,108 110,110 110,110"/>
 </g>
 <!-- rings tighten toward the focal point -->
 <g fill="none" stroke="#c6f4ff" stroke-width=".8"><circle class="conv" style="--d:0s" cx="110" cy="110" r="62"/><circle class="conv" style="--d:-3s" cx="110" cy="110" r="62"/><circle class="conv" style="--d:-6s" cx="110" cy="110" r="62"/></g>
 <!-- lens iris -->
 <g fill="none" stroke="#eaf6ff" stroke-width=".7" stroke-linejoin="round"><polygon class="spin" opacity=".55" points="156,110 133,149.8 87,149.8 64,110 87,70.2 133,70.2"/>
  <polygon class="spin r" opacity=".4" points="144,110 127,139.4 93,139.4 76,110 93,80.6 127,80.6"/>
  <circle class="spin r" cx="110" cy="110" r="70" stroke-dasharray="1.2 8.2" opacity=".5"/></g>
 <circle class="core" cx="110" cy="110" r="38" fill="url(#fCore)"/>
 <g fill="#fff"><circle class="sg" style="--d:0s" cx="28" cy="110" r=".8"/><circle class="sg" style="--d:-1s" cx="190" cy="70" r=".7"/><circle class="sg" style="--d:-2s" cx="150" cy="30" r=".8"/>
  <circle class="sg" style="--d:-3s" cx="60" cy="186" r=".7"/><circle class="sg" style="--d:-4s" cx="176" cy="160" r=".8"/><circle class="sg" style="--d:-2.5s" cx="82" cy="34" r=".6"/></g>
</svg>

<!-- ============ 4 · LIVING RAIN ============ -->
<svg class="scene scene--rain" viewBox="0 0 220 220" aria-hidden="true"><defs>
 <linearGradient id="rSky" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#040b15"/>
  <stop offset=".4" stop-color="#091b2e"/>
  <stop offset=".75" stop-color="#113047"/>
  <stop offset="1" stop-color="#06121f"/>
 </linearGradient>
 <radialGradient id="rMoon" cx="68%" cy="28%" r="65%">
  <stop offset="0" stop-color="#8ce4ff" stop-opacity=".42"/>
  <stop offset=".4" stop-color="#2c6d8c" stop-opacity=".18"/>
  <stop offset="1" stop-color="#091b2e" stop-opacity="0"/>
 </radialGradient>
 <linearGradient id="rMistGrad" x1="0" y1="0" x2="1" y2="0">
  <stop offset="0" stop-color="#8ae0ff" stop-opacity="0"/>
  <stop offset=".5" stop-color="#8ae0ff" stop-opacity=".22"/>
  <stop offset="1" stop-color="#8ae0ff" stop-opacity="0"/>
 </linearGradient>
 <linearGradient id="rPuddle" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#0e2a3c"/>
  <stop offset=".35" stop-color="#071824"/>
  <stop offset="1" stop-color="#020910"/>
 </linearGradient>
 <linearGradient id="rDrop" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#eaf8ff" stop-opacity="0"/>
  <stop offset=".6" stop-color="#c0eaff" stop-opacity=".6"/>
  <stop offset="1" stop-color="#ffffff" stop-opacity=".95"/>
 </linearGradient>
 <linearGradient id="rDropBack" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#70bada" stop-opacity="0"/>
  <stop offset="1" stop-color="#a8e4fc" stop-opacity=".45"/>
 </linearGradient>
 <radialGradient id="rGlint">
  <stop offset="0" stop-color="#ffffff"/>
  <stop offset=".4" stop-color="#a0e0ff" stop-opacity=".8"/>
  <stop offset="1" stop-color="#a0e0ff" stop-opacity="0"/>
 </radialGradient>
</defs>
 <rect width="220" height="220" fill="url(#rSky)"/>
 <circle class="sun" cx="150" cy="62" r="75" fill="url(#rMoon)"/>
 
 <!-- Atmospheric misty cloud layers -->
 <rect class="mist" x="-60" y="75" width="340" height="48" fill="url(#rMistGrad)"/>
 <rect class="mist m2" x="-60" y="110" width="340" height="40" fill="url(#rMistGrad)" opacity=".65"/>

 <!-- Background subtle drizzle (layer 1 - fine, angled ~12deg) -->
 <g stroke="url(#rDropBack)" stroke-width="0.85" stroke-linecap="round" opacity=".7">
  <line class="rain-streak r-d1" x1="25" y1="-20" x2="19" y2="20"/>
  <line class="rain-streak r-d2" x1="55" y1="-20" x2="49" y2="20"/>
  <line class="rain-streak r-d3" x1="85" y1="-20" x2="79" y2="20"/>
  <line class="rain-streak r-d4" x1="115" y1="-20" x2="109" y2="20"/>
  <line class="rain-streak r-d5" x1="145" y1="-20" x2="139" y2="20"/>
  <line class="rain-streak r-d6" x1="175" y1="-20" x2="169" y2="20"/>
  <line class="rain-streak r-d7" x1="205" y1="-20" x2="199" y2="20"/>
  
  <line class="rain-streak r-d3" x1="40" y1="35" x2="34" y2="75"/>
  <line class="rain-streak r-d5" x1="70" y1="35" x2="64" y2="75"/>
  <line class="rain-streak r-d1" x1="100" y1="35" x2="94" y2="75"/>
  <line class="rain-streak r-d7" x1="130" y1="35" x2="124" y2="75"/>
  <line class="rain-streak r-d2" x1="160" y1="35" x2="154" y2="75"/>
  <line class="rain-streak r-d4" x1="190" y1="35" x2="184" y2="75"/>

  <line class="rain-streak r-d6" x1="30" y1="95" x2="24" y2="135"/>
  <line class="rain-streak r-d2" x1="60" y1="95" x2="54" y2="135"/>
  <line class="rain-streak r-d4" x1="90" y1="95" x2="84" y2="135"/>
  <line class="rain-streak r-d7" x1="120" y1="95" x2="114" y2="135"/>
  <line class="rain-streak r-d1" x1="150" y1="95" x2="144" y2="135"/>
  <line class="rain-streak r-d5" x1="180" y1="95" x2="174" y2="135"/>
 </g>

 <!-- Foreground luminous rain needles (layer 2 - fast, bright streaks cutting through) -->
 <g stroke="url(#rDrop)" stroke-width="1.35" stroke-linecap="round">
  <line class="rain-streak-fg r-f1" x1="36" y1="-30" x2="29" y2="28"/>
  <line class="rain-streak-fg r-f2" x1="78" y1="-30" x2="71" y2="28"/>
  <line class="rain-streak-fg r-f3" x1="112" y1="-30" x2="105" y2="28"/>
  <line class="rain-streak-fg r-f4" x1="156" y1="-30" x2="149" y2="28"/>
  <line class="rain-streak-fg r-f5" x1="194" y1="-30" x2="187" y2="28"/>
  <line class="rain-streak-fg r-f6" x1="48" y1="60" x2="41" y2="118"/>
  <line class="rain-streak-fg r-f7" x1="94" y1="60" x2="87" y2="118"/>
  <line class="rain-streak-fg r-f1" x1="138" y1="60" x2="131" y2="118"/>
  <line class="rain-streak-fg r-f3" x1="178" y1="60" x2="171" y2="118"/>
  <line class="rain-streak-fg r-f5" x1="68" y1="120" x2="61" y2="178"/>
  <line class="rain-streak-fg r-f2" x1="122" y1="120" x2="115" y2="178"/>
  <line class="rain-streak-fg r-f4" x1="164" y1="120" x2="157" y2="178"/>
 </g>

 <!-- Reflective dark water puddle base -->
 <path d="M-10,166 C35,160 85,170 135,162 S195,165 230,162 V230 H-10 Z" fill="url(#rPuddle)"/>
 <path d="M-10,166 C35,160 85,170 135,162 S195,165 230,162" fill="none" stroke="#5bb0d6" stroke-width="0.9" opacity=".55"/>

 <!-- Concentric water ripples expanding on puddle surface -->
 <g fill="none" stroke="#84dbfa">
  <ellipse class="r-rip r-rip-1" cx="64" cy="180" rx="1" ry="0.4"/>
  <ellipse class="r-rip r-rip-2" cx="132" cy="174" rx="1" ry="0.4"/>
  <ellipse class="r-rip r-rip-3" cx="174" cy="190" rx="1" ry="0.4"/>
  <ellipse class="r-rip r-rip-4" cx="96" cy="200" rx="1" ry="0.4"/>
  <ellipse class="r-rip r-rip-5" cx="152" cy="204" rx="1" ry="0.4"/>
 </g>

 <!-- Droplet splash motes bouncing off the water -->
 <g fill="#e0f6ff">
  <circle class="r-splash r-sp1" cx="64" cy="179" r="1.1"/>
  <circle class="r-splash r-sp2" cx="132" cy="173" r="1.0"/>
  <circle class="r-splash r-sp3" cx="174" cy="189" r="1.2"/>
  <circle class="r-splash r-sp4" cx="96" cy="199" r="0.9"/>
 </g>

 <!-- Condensation / droplets resting on glass lens face with soft glints -->
 <g fill="url(#rGlint)">
  <circle class="r-bead" style="--d:0s" cx="44" cy="88" r="2.2"/>
  <circle class="r-bead" style="--d:-1.8s" cx="172" cy="74" r="1.8"/>
  <circle class="r-bead" style="--d:-3.2s" cx="82" cy="142" r="2.5"/>
  <circle class="r-bead" style="--d:-0.9s" cx="156" cy="136" r="1.7"/>
  <circle class="r-bead" style="--d:-2.4s" cx="120" cy="52" r="2.0"/>
 </g>
</svg>
`.trim();

    class HearthButtonEffect {
        constructor(btn) {
            this.btn = typeof btn === 'string' ? document.querySelector(btn) : btn;
            if (!this.btn) return;

            this.mount();
            this.bindEvents();
            this.observe();
            this.syncState();
        }

        mount() {
            this.btn.classList.add('hearth');
            window._hearthButtonInstance = this;
            
            // Remove any legacy shells
            const oldShell = this.btn.querySelector('.hb-shell, .hb-atmos');
            if (oldShell) oldShell.remove();
            const oldGlass = this.btn.querySelector('.hb-glass');
            if (oldGlass) oldGlass.remove();

            // Insert drop-in markup with Forest, Surf, Aurora, and Rain
            this.btn.insertAdjacentHTML('afterbegin', `
                <div class="hb-atmos" data-scene="forest">
                    ${ARTWORK_HTML}
                </div>
                <div class="hb-glass"></div>
            `);

            this.atmos = this.btn.querySelector('.hb-atmos');
            this.currentScene = 'forest';
        }

        setScene(name) {
            if (!this.atmos) return;
            this.currentScene = name;
            this.atmos.dataset.scene = name;
            this.atmos.querySelectorAll('svg.scene').forEach(s => {
                const on = s.classList.contains('scene--' + name) && !document.hidden;
                if (typeof s.unpauseAnimations === 'function') {
                    on ? s.unpauseAnimations() : s.pauseAnimations();
                }
            });
        }

        mapAtmoToScene(atmo) {
            if (!atmo) return 'forest';
            const a = String(atmo).toLowerCase();
            if (a.includes('rain') || a.includes('thunder') || a.includes('storm') || a.includes('drizzle')) return 'rain';
            if (a.includes('surf') || a.includes('ocean') || a.includes('sleep') || a.includes('sea') || a.includes('swell') || a.includes('tide') || a.includes('water')) return 'surf';
            if (a.includes('forest') || a.includes('wind') || a.includes('tree') || a.includes('nature') || a.includes('air') || a.includes('breeze') || a.includes('cricket')) return 'forest';
            if (a.includes('focus') || a.includes('aurora') || a.includes('gamma') || a.includes('flow') || a.includes('clarity')) return 'aurora';
            return 'forest';
        }

        syncState() {
            let atmo = this.btn.getAttribute('data-atmo') ||
                       document.body.getAttribute('data-atmo') ||
                       (window.consumerState && window.consumerState.activeAtmosphere) ||
                       'forest';

            const scene = this.mapAtmoToScene(atmo);
            if (scene !== this.currentScene) {
                this.setScene(scene);
            }
        }

        bindEvents() {
            document.addEventListener('visibilitychange', () => {
                this.setScene(this.currentScene);
            });

            // Instant resonant wave on tap/click with zero latency
            let lastTrigger = 0;
            const handleTrigger = () => {
                const now = Date.now();
                if (now - lastTrigger < 250) return;
                lastTrigger = now;
                this.triggerResonance();
            };
            this.btn.addEventListener('pointerdown', handleTrigger, { passive: true });

            // Immediate sync when any atmosphere card or tab is tapped
            document.addEventListener('click', (e) => {
                const card = e.target.closest('.atmosphere-card, [data-atmosphere]');
                if (card) {
                    const atmo = card.getAttribute('data-atmosphere');
                    if (atmo) {
                        setTimeout(() => this.syncState(), 10);
                        setTimeout(() => this.syncState(), 100);
                    }
                }
            }, { passive: true });
        }

        triggerResonance() {
            const container = this.btn.closest('.hearth-container') || this.btn.parentElement;
            if (!container) return;

            // Tactile elastic button bounce
            this.btn.classList.remove('hb-pulsing');
            void this.btn.offsetWidth; // force reflow
            this.btn.classList.add('hb-pulsing');

            // Emit resonant wave 1 (primary)
            const w1 = document.createElement('div');
            w1.className = 'hearth-resonance-ring';
            container.appendChild(w1);
            w1.addEventListener('animationend', () => w1.remove(), { once: true });

            // Emit harmonic echo wave 2 (lagged)
            setTimeout(() => {
                if (!container.isConnected) return;
                const w2 = document.createElement('div');
                w2.className = 'hearth-resonance-ring hearth-resonance-ring--echo';
                container.appendChild(w2);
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
