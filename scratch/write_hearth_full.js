const fs = require('fs');
const path = require('path');

const ROOT = 'c:/Users/timsp/OneDrive/Desktop/Test1';

// --------------------------------------------------------------------------
// Complete new js/hearth-button.js
// --------------------------------------------------------------------------
const HEARTH_JS = `/**
 * Tinie Sound Relief — Living Hearth Button Controller v3.1 (Apple Lens Edition)
 * Living botanical forest, fluid ocean barrel wave, living rainstorm, and inward focus flow.
 * High-performance SVG SMIL + CSS compositor-accelerated rendering.
 */
(function(window, document) {
    'use strict';

    const ARTWORK_HTML = \`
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

<!-- ============ 2 · BREAKING WAVE ============ -->
<svg class="scene scene--surf" viewBox="0 0 220 220" aria-hidden="true"><defs>
 <linearGradient id="sSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1838"/><stop offset=".45" stop-color="#2a6d96"/><stop offset=".62" stop-color="#f0c9a4"/></linearGradient>
 <radialGradient id="sSun"><stop offset="0" stop-color="#fff0c8"/><stop offset=".25" stop-color="#ffd59a" stop-opacity=".7"/><stop offset="1" stop-color="#ffb870" stop-opacity="0"/></radialGradient>
 <linearGradient id="sSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a9bb0"/><stop offset="1" stop-color="#062a52"/></linearGradient>
 <linearGradient id="sBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ff2dc"/><stop offset=".2" stop-color="#18b0c0"/><stop offset=".55" stop-color="#0a5f96"/><stop offset="1" stop-color="#031230"/></linearGradient>
 <radialGradient id="sLight" gradientUnits="userSpaceOnUse" cx="150" cy="116" r="62"><stop offset="0" stop-color="#d8fff0" stop-opacity=".85"/><stop offset=".45" stop-color="#5ff0d0" stop-opacity=".3"/><stop offset="1" stop-color="#5ff0d0" stop-opacity="0"/></radialGradient>
 <radialGradient id="sGlow"><stop offset="0" stop-color="#c8fff0"/><stop offset=".5" stop-color="#4fe8d0" stop-opacity=".5"/><stop offset="1" stop-color="#4fe8d0" stop-opacity="0"/></radialGradient>
 <radialGradient id="sWash"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".6" stop-color="#d8fff8" stop-opacity=".25"/><stop offset="1" stop-color="#d8fff8" stop-opacity="0"/></radialGradient>
 <linearGradient id="sGl"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#e6ffff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
 <linearGradient id="sFg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b5878"/><stop offset="1" stop-color="#02132c"/></linearGradient>
</defs>
 <rect width="220" height="220" fill="url(#sSky)"/>
 <circle class="sun" cx="132" cy="104" r="70" fill="url(#sSun)"/>
 <rect y="112" width="220" height="110" fill="url(#sSea)"/>
 <path fill="#0f6f8e" opacity=".85"><animate attributeName="d" dur="10s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1"
  values="M-10,124C40,116 90,128 140,120S210,122 230,118L230,230 -10,230Z;M-10,120C40,126 90,116 140,124S210,116 230,122L230,230 -10,230Z;M-10,124C40,116 90,128 140,120S210,122 230,118L230,230 -10,230Z"/></path>
 <!-- light pouring through the hollow of the barrel -->
 <ellipse cx="150" cy="122" rx="38" ry="24" fill="url(#sGlow)" class="screen"><animate attributeName="opacity" dur="9s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.3;.6;.82;1" keySplines=".45 0 .55 1;.4 0 .6 1;.4 0 .6 1;.45 0 .55 1" values=".05;.25;1;.35;.05"/></ellipse>
 <g transform="translate(-20 0)">
  <path fill="url(#sBody)"><animate attributeName="d" dur="9s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.3;.6;.82;1" keySplines=".45 0 .55 1;.4 0 .6 1;.4 0 .6 1;.45 0 .55 1" values="M-10,162C30,160 66,150 92,134C108,124 124,116 140,116C156,116 168,124 174,134C178,140 176,146 172,148C168,150 166,152 170,156C186,160 220,158 250,162L250,230 -10,230Z;M-10,162C30,160 64,146 92,124C108,110 130,96 152,96C170,98 182,110 184,124C184,130 180,136 176,138C170,142 168,148 172,154C188,160 220,158 250,162L250,230 -10,230Z;M-10,162C30,160 62,142 92,116C108,100 134,84 162,88C186,92 198,112 190,128C182,114 166,108 152,118C142,128 146,144 160,152C180,160 220,158 250,162L250,230 -10,230Z;M-10,162C30,160 66,152 94,140C112,132 132,128 148,134C160,138 166,146 164,152C162,154 160,156 164,158C170,160 176,160 180,160C196,162 226,160 250,162L250,230 -10,230Z;M-10,162C30,160 66,150 92,134C108,124 124,116 140,116C156,116 168,124 174,134C178,140 176,146 172,148C168,150 166,152 170,156C186,160 220,158 250,162L250,230 -10,230Z"/></path>
  <path fill="url(#sLight)" class="screen"><animate attributeName="d" dur="9s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.3;.6;.82;1" keySplines=".45 0 .55 1;.4 0 .6 1;.4 0 .6 1;.45 0 .55 1" values="M-10,162C30,160 66,150 92,134C108,124 124,116 140,116C156,116 168,124 174,134C178,140 176,146 172,148C168,150 166,152 170,156C186,160 220,158 250,162L250,230 -10,230Z;M-10,162C30,160 64,146 92,124C108,110 130,96 152,96C170,98 182,110 184,124C184,130 180,136 176,138C170,142 168,148 172,154C188,160 220,158 250,162L250,230 -10,230Z;M-10,162C30,160 62,142 92,116C108,100 134,84 162,88C186,92 198,112 190,128C182,114 166,108 152,118C142,128 146,144 160,152C180,160 220,158 250,162L250,230 -10,230Z;M-10,162C30,160 66,152 94,140C112,132 132,128 148,134C160,138 166,146 164,152C162,154 160,156 164,158C170,160 176,160 180,160C196,162 226,160 250,162L250,230 -10,230Z;M-10,162C30,160 66,150 92,134C108,124 124,116 140,116C156,116 168,124 174,134C178,140 176,146 172,148"/></path>
  <!-- translucent lip: thin crest highlight only, no blobs -->
  <path fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><animate attributeName="d" dur="9s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.3;.6;.82;1" keySplines=".45 0 .55 1;.4 0 .6 1;.4 0 .6 1;.45 0 .55 1" values="M92,134C108,124 124,116 140,116C156,116 168,124 174,134C178,140 176,146 172,148;M92,124C108,110 130,96 152,96C170,98 182,110 184,124C184,130 180,136 176,138;M92,116C108,100 134,84 162,88C186,92 198,112 190,128C182,114 166,108 152,118;M94,140C112,132 132,128 148,134C160,138 166,146 164,152C162,154 160,156 164,158;M92,134C108,124 124,116 140,116C156,116 168,124 174,134C178,140 176,146 172,148"/></path>
  <path fill="none" stroke="#f2fffd" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><animate attributeName="d" dur="9s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.3;.6;.82;1" keySplines=".45 0 .55 1;.4 0 .6 1;.4 0 .6 1;.45 0 .55 1" values="M92,134C108,124 124,116 140,116C156,116 168,124 174,134C178,140 176,146 172,148;M92,124C108,110 130,96 152,96C170,98 182,110 184,124C184,130 180,136 176,138;M92,116C108,100 134,84 162,88C186,92 198,112 190,128C182,114 166,108 152,118;M94,140C112,132 132,128 148,134C160,138 166,146 164,152C162,154 160,156 164,158;M92,134C108,124 124,116 140,116C156,116 168,124 174,134C178,140 176,146 172,148"/><animate attributeName="stroke-opacity" dur="9s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.3;.6;.82;1" keySplines=".45 0 .55 1;.4 0 .6 1;.4 0 .6 1;.45 0 .55 1" values=".3;.8;1;.7;.3"/></path>
 </g>
 <!-- collapse: soft feathered white-water + fine spray streaks -->
 <ellipse cx="146" cy="160" rx="52" ry="8" fill="url(#sWash)"><animate attributeName="opacity" dur="9s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.3;.6;.82;1" keySplines=".45 0 .55 1;.4 0 .6 1;.4 0 .6 1;.45 0 .55 1" values="0;0;.25;1;0"/></ellipse>
 <g stroke="#f2fffd" stroke-width=".8" stroke-linecap="round">
  <line class="spk" style="--d:0s;--x:12px;--y:-16px" x1="138" y1="150" x2="140.4" y2="148.6"/><line class="spk" style="--d:.12s;--x:20px;--y:-22px" x1="146" y1="148" x2="149" y2="146.4"/>
  <line class="spk" style="--d:.05s;--x:6px;--y:-20px" x1="132" y1="152" x2="133.6" y2="149.8"/><line class="spk" style="--d:.2s;--x:26px;--y:-12px" x1="152" y1="152" x2="155" y2="150.8"/>
  <line class="spk" style="--d:.1s;--x:-4px;--y:-24px" x1="126" y1="154" x2="127" y2="151.4"/><line class="spk" style="--d:.28s;--x:16px;--y:-28px" x1="142" y1="146" x2="144.4" y2="143.8"/></g>
 <path d="M-10,190C40,182 90,196 140,188S210,184 230,190V230H-10Z" fill="url(#sFg)" opacity=".92"/>
 <g fill="url(#sGl)"><rect class="sg" style="--d:0s" x="30" y="176" width="26" height=".9"/><rect class="sg" style="--d:-1.6s" x="96" y="184" width="34" height=".9"/><rect class="sg" style="--d:-3s" x="160" y="180" width="28" height=".9"/>
  <rect class="sg" style="--d:-2.2s" x="58" y="198" width="30" height=".8"/><rect class="sg" style="--d:-.8s" x="140" y="204" width="36" height=".8"/><rect class="sg" style="--d:-3.8s" x="14" y="210" width="24" height=".7"/></g>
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
\`.trim();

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
            
            // Remove any legacy shells
            const oldShell = this.btn.querySelector('.hb-shell, .hb-atmos');
            if (oldShell) oldShell.remove();
            const oldGlass = this.btn.querySelector('.hb-glass');
            if (oldGlass) oldGlass.remove();

            // Insert drop-in markup with Forest, Surf, Aurora, and Rain
            this.btn.insertAdjacentHTML('afterbegin', \`
                <div class="hb-atmos" data-scene="forest">
                    \${ARTWORK_HTML}
                </div>
                <div class="hb-glass"></div>
            \`);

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
            if (a.includes('rain')) return 'rain';
            if (a.includes('surf') || a.includes('ocean') || a.includes('sleep') || a.includes('sea')) return 'surf';
            if (a.includes('focus') || a.includes('mix') || a.includes('aurora')) return 'aurora';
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
`;

// Write js/hearth-button.js
fs.writeFileSync(path.join(ROOT, 'js/hearth-button.js'), HEARTH_JS, 'utf8');
console.log('Written js/hearth-button.js');

// --------------------------------------------------------------------------
// Update style.css
// --------------------------------------------------------------------------
const styleCssPath = path.join(ROOT, 'style.css');
let css = fs.readFileSync(styleCssPath, 'utf8');

// Replace hearth-circle-btn size at lines ~11771
css = css.replace(
    /\.hearth-circle-btn\s*\{\s*position:\s*relative;\s*width:\s*220px;\s*height:\s*220px;/g,
    '.hearth-circle-btn {\n    position: relative;\n    width: 184px;\n    height: 184px;'
);

// Ensure .hearth-container has position: relative
css = css.replace(
    /\.hearth-container\s*\{\s*display:\s*flex;\s*justify-content:\s*center;\s*align-items:\s*center;\s*margin:\s*20px 0 32px 0;\s*\}/g,
    '.hearth-container {\n    position: relative;\n    display: flex;\n    justify-content: center;\n    align-items: center;\n    margin: 20px 0 32px 0;\n}'
);

const idx = css.indexOf('HEARTH LIVING ARTWORK');
if (idx !== -1) {
    const cut = css.lastIndexOf('/*', idx);
    css = css.substring(0, cut);
}

const NEW_CSS_TAIL = `/* ==========================================================================
   HEARTH LIVING ARTWORK v3.1 (Apple Design Award Lens Edition)
   Convex optical lens, masked peripheral edge blur, 4 live biomes (Forest, Surf, Focus, Rain),
   tactile spring bounce, and dual outward resonant soundwaves.
   ========================================================================== */

.hearth-circle-btn {
    position: relative;
    width: 184px !important;
    height: 184px !important;
    border-radius: 50%;
    overflow: hidden;
    isolation: isolate;
    transform: translateZ(0);
    border: none !important;
    background: #060d16 !important;
    /* Machined optical lens housing & caustics */
    box-shadow: 0 0 0 1.5px rgba(255, 255, 255, 0.14),
                0 0 0 3.5px rgba(10, 20, 32, 0.95),
                0 0 0 5px rgba(255, 255, 255, 0.08),
                0 12px 36px rgba(0, 0, 0, 0.8),
                0 0 50px rgba(0, 240, 255, 0.12) !important;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    transition: transform 0.25s cubic-bezier(0.18, 0.89, 0.32, 1.28), box-shadow 0.6s ease;
}

.hearth-circle-btn.playing {
    box-shadow: 0 0 0 1.5px rgba(255, 255, 255, 0.24),
                0 0 0 3.5px rgba(10, 20, 32, 0.95),
                0 0 0 5px rgba(40, 220, 170, 0.3),
                0 12px 36px rgba(0, 0, 0, 0.8),
                0 0 70px rgba(40, 220, 170, 0.4) !important;
    animation: hearthPlayingBreath 6s ease-in-out infinite !important;
}

@keyframes hearthPlayingBreath {
    0%, 100% {
        transform: scale(1) translateZ(0);
    }
    50% {
        transform: scale(1.025) translateZ(0);
    }
}

.hearth-circle-btn:active {
    transform: scale(0.94) translateZ(0);
    transition: transform 0.12s cubic-bezier(0.2, 0.8, 0.2, 1);
}

/* Tactile elastic button bounce on click */
.hearth-circle-btn.hb-pulsing {
    animation: hbButtonBounce 0.55s cubic-bezier(0.18, 0.89, 0.32, 1.28) !important;
}
@keyframes hbButtonBounce {
    0%   { transform: scale(0.93) translateZ(0); }
    40%  { transform: scale(1.04) translateZ(0); }
    70%  { transform: scale(0.98) translateZ(0); }
    100% { transform: scale(1) translateZ(0); }
}

/* Outward resonant wave emitted on tap */
.hearth-resonance-ring {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 184px;
    height: 184px;
    margin-top: -92px;
    margin-left: -92px;
    border-radius: 50%;
    pointer-events: none;
    z-index: 0;
    border: 2px solid rgba(80, 230, 220, 0.8);
    box-shadow: 0 0 20px rgba(50, 220, 200, 0.55), inset 0 0 12px rgba(50, 220, 200, 0.35);
    animation: hearthResonanceExpand 1.15s cubic-bezier(0.1, 0.85, 0.25, 1) forwards;
}
.hearth-resonance-ring--echo {
    border-width: 1.5px;
    border-color: rgba(120, 200, 255, 0.65);
    box-shadow: 0 0 25px rgba(80, 180, 255, 0.4);
    animation-duration: 1.35s;
}
@keyframes hearthResonanceExpand {
    0% {
        transform: scale(0.95) translateZ(0);
        opacity: 0.95;
    }
    35% {
        opacity: 0.75;
    }
    100% {
        transform: scale(1.75) translateZ(0);
        opacity: 0;
        border-width: 0.5px;
    }
}

.hearth-circle-btn .hearth-ring-pulse {
    display: none !important;
}
.hearth-circle-btn .hearth-action-icon,
.hearth-circle-btn .hearth-label,
.hearth-circle-btn .hearth-sublabel {
    position: relative;
    z-index: 6;
    text-shadow: 0 2px 10px rgba(0, 0, 0, 0.95);
    pointer-events: none;
}

.hb-atmos {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 1;
}
.hb-atmos .scene {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    visibility: hidden;
    transition: opacity .9s ease, visibility 0s .9s;
}
.hb-atmos[data-scene=forest] .scene--forest,
.hb-atmos[data-scene=surf]   .scene--surf,
.hb-atmos[data-scene=aurora] .scene--aurora,
.hb-atmos[data-scene=rain]   .scene--rain {
    opacity: 1;
    visibility: visible;
    transition: opacity .9s ease;
}

/* Paused unless active = 0 battery drain from hidden scenes */
.hb-atmos .scene * { animation-play-state: paused; }
.hb-atmos[data-scene=forest] .scene--forest *,
.hb-atmos[data-scene=surf]   .scene--surf *,
.hb-atmos[data-scene=aurora] .scene--aurora *,
.hb-atmos[data-scene=rain]   .scene--rain * { animation-play-state: running; }

/* Convex Optical Lens Glass & Specular highlights */
.hb-glass {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    pointer-events: none;
    z-index: 3;
    background: 
        /* Top-left optical lens specular crescent */
        radial-gradient(115% 75% at 28% 12%, rgba(255, 255, 255, 0.24) 0%, rgba(255, 255, 255, 0.06) 30%, transparent 58%),
        /* Bottom-right counter-bounce caustic */
        radial-gradient(90% 55% at 74% 88%, rgba(90, 220, 255, 0.14) 0%, transparent 48%),
        /* Center text legibility scrim */
        radial-gradient(circle at 50% 50%, rgba(2, 8, 14, 0.45) 0%, rgba(2, 8, 14, 0) 52%),
        /* Peripheral lens edge shadow / spherical vignette */
        radial-gradient(circle, transparent 55%, rgba(2, 8, 14, 0.25) 75%, rgba(0, 4, 10, 0.75) 94%, rgba(0, 4, 10, 0.95) 100%);
    box-shadow: 
        inset 0 0 0 1.5px rgba(255, 255, 255, 0.22),
        inset 0 0 16px 3px rgba(0, 0, 0, 0.65),
        inset 0 -10px 22px rgba(0, 0, 0, 0.5);
}

/* Optical lens edge blur on WebKit (softens outer perimeter while keeping center crisp) */
.hb-glass::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 50%;
    -webkit-backdrop-filter: blur(2px);
    backdrop-filter: blur(2px);
    -webkit-mask: radial-gradient(circle, transparent 65%, black 92%);
    mask: radial-gradient(circle, transparent 65%, black 92%);
    pointer-events: none;
}

.hb-atmos svg * { transform-box: view-box; }
.sway {
    transform-origin: 0 0;
    animation: sway 7s ease-in-out infinite alternate;
    will-change: transform;
}
.sway.s2 { animation-duration: 9s; animation-delay: -3s; }
.sway.s3 { animation-duration: 8s; animation-delay: -5s; }
.sway.s4 { animation-duration: 10s; animation-delay: -1s; }
@keyframes sway {
    from { transform: skewX(-2.2deg) rotate(.3deg); }
    to   { transform: skewX(2.8deg) rotate(-.4deg); }
}

/* Branch tiers: upper tiers whip more, lagged phase = travelling flex up the trunk */
.tier {
    transform-origin: 0 var(--y);
    animation: flutter 3.6s ease-in-out infinite;
    animation-delay: calc(var(--i) * -.45s);
}
@keyframes flutter {
    0%   { transform: rotate(-2.6deg); }
    35%  { transform: rotate(3.2deg) scaleX(1.03); }
    70%  { transform: rotate(.4deg) scaleX(.98); }
    100% { transform: rotate(-2.6deg); }
}

.beams {
    transform-origin: 30px -10px;
    animation: beams 11s ease-in-out infinite alternate;
    mix-blend-mode: screen;
}
@keyframes beams {
    from { transform: rotate(-3deg); opacity: .55; }
    to   { transform: rotate(3deg); opacity: 1; }
}

.mist {
    animation: mist 20s ease-in-out infinite alternate;
    will-change: transform;
}
.mist.m2 { animation-duration: 26s; animation-direction: alternate-reverse; }
@keyframes mist {
    from { transform: translate3d(-34px, 0, 0); }
    to   { transform: translate3d(34px, -2px, 0); }
}

.mote {
    animation: mote 9s ease-in-out infinite;
    animation-delay: var(--d);
    opacity: 0;
}
@keyframes mote {
    0%   { opacity: 0; transform: translate3d(0, 6px, 0); }
    30%, 70% { opacity: .85; }
    100% { opacity: 0; transform: translate3d(8px, -26px, 0); }
}

.spk {
    animation: spk 9s ease-out infinite;
    animation-delay: var(--d);
    opacity: 0;
}
@keyframes spk {
    0%, 58% { opacity: 0; transform: translate3d(0, 0, 0); }
    64%     { opacity: .9; }
    90%     { opacity: 0; transform: translate3d(var(--x), var(--y), 0); }
    100%    { opacity: 0; }
}

.sg {
    animation: sg 5s ease-in-out infinite;
    animation-delay: var(--d);
    opacity: 0;
}
@keyframes sg {
    0%, 100% { opacity: 0; }
    50%      { opacity: .75; }
}

.sun {
    animation: sun 9s ease-in-out infinite;
    mix-blend-mode: screen;
}
@keyframes sun {
    0%, 100% { opacity: .7; }
    60%      { opacity: 1; }
}
.screen { mix-blend-mode: screen; }

/* Focus */
.spin {
    transform-origin: 110px 110px;
    animation: spin 90s linear infinite;
    will-change: transform;
}
.spin.r { animation-duration: 140s; animation-direction: reverse; }
@keyframes spin { to { transform: rotate(360deg); } }

.arm {
    stroke-dasharray: 26 74;
    animation: flow 7s linear infinite;
    animation-delay: var(--d);
}
@keyframes flow { to { stroke-dashoffset: -100; } }

.conv {
    transform-origin: 110px 110px;
    animation: conv 9s cubic-bezier(.4, 0, .8, .6) infinite;
    animation-delay: var(--d);
    opacity: 0;
}
@keyframes conv {
    0%   { transform: scale(1.6); opacity: 0; }
    30%  { opacity: .75; }
    100% { transform: scale(.3); opacity: 0; }
}

.core {
    transform-origin: 110px 110px;
    animation: breathe 6s ease-in-out infinite;
}
@keyframes breathe {
    0%, 100% { transform: scale(.9); opacity: .8; }
    50%      { transform: scale(1.1); opacity: 1; }
}

.bloom {
    animation: bloom 16s ease-in-out infinite alternate;
    mix-blend-mode: screen;
}
.bloom.b2 { animation-delay: -8s; animation-direction: alternate-reverse; }
@keyframes bloom {
    from { transform: translate3d(-12px, 6px, 0); }
    to   { transform: translate3d(14px, -8px, 0); }
}

/* ============ RAIN SCENE STYLES ============ */
.rain-streak {
    animation: rainStreakFall 0.9s linear infinite;
}
.rain-streak.r-d1 { animation-delay: 0s; }
.rain-streak.r-d2 { animation-delay: -0.15s; }
.rain-streak.r-d3 { animation-delay: -0.3s; }
.rain-streak.r-d4 { animation-delay: -0.45s; }
.rain-streak.r-d5 { animation-delay: -0.6s; }
.rain-streak.r-d6 { animation-delay: -0.75s; }
.rain-streak.r-d7 { animation-delay: -0.85s; }

@keyframes rainStreakFall {
    0% {
        transform: translate3d(0, -60px, 0);
        opacity: 0;
    }
    15% {
        opacity: 0.75;
    }
    85% {
        opacity: 0.75;
    }
    100% {
        transform: translate3d(-18px, 120px, 0);
        opacity: 0;
    }
}

.rain-streak-fg {
    animation: rainFgFall 0.65s linear infinite;
}
.rain-streak-fg.r-f1 { animation-delay: 0s; }
.rain-streak-fg.r-f2 { animation-delay: -0.11s; }
.rain-streak-fg.r-f3 { animation-delay: -0.22s; }
.rain-streak-fg.r-f4 { animation-delay: -0.33s; }
.rain-streak-fg.r-f5 { animation-delay: -0.44s; }
.rain-streak-fg.r-f6 { animation-delay: -0.55s; }
.rain-streak-fg.r-f7 { animation-delay: -0.05s; }

@keyframes rainFgFall {
    0% {
        transform: translate3d(0, -70px, 0);
        opacity: 0;
    }
    10% {
        opacity: 0.95;
    }
    90% {
        opacity: 0.95;
    }
    100% {
        transform: translate3d(-24px, 150px, 0);
        opacity: 0;
    }
}

/* Water ripples on the puddle */
.r-rip {
    transform-origin: center;
    animation: rainRipple 2.2s cubic-bezier(0.1, 0.75, 0.35, 1) infinite;
}
.r-rip-1 { animation-delay: 0s; }
.r-rip-2 { animation-delay: -0.45s; }
.r-rip-3 { animation-delay: -0.9s; }
.r-rip-4 { animation-delay: -1.35s; }
.r-rip-5 { animation-delay: -1.8s; }

@keyframes rainRipple {
    0% {
        transform: scale(0.1);
        opacity: 0.9;
        stroke-width: 1.4;
    }
    45% {
        opacity: 0.55;
    }
    100% {
        transform: scale(22, 10);
        opacity: 0;
        stroke-width: 0.2;
    }
}

/* Droplet splashes */
.r-splash {
    animation: rainSplashBounce 2.2s cubic-bezier(0.2, 0.8, 0.3, 1) infinite;
}
.r-sp1 { animation-delay: 0s; }
.r-sp2 { animation-delay: -0.45s; }
.r-sp3 { animation-delay: -0.9s; }
.r-sp4 { animation-delay: -1.35s; }

@keyframes rainSplashBounce {
    0% {
        transform: translate3d(0, 0, 0) scale(0.4);
        opacity: 0;
    }
    6% {
        transform: translate3d(-1px, -8px, 0) scale(1);
        opacity: 0.9;
    }
    16% {
        transform: translate3d(-2px, 0, 0) scale(0.5);
        opacity: 0;
    }
    100% {
        transform: translate3d(-2px, 0, 0) scale(0);
        opacity: 0;
    }
}

/* Glass lens condensation beads glint */
.r-bead {
    animation: beadBreathe 4.5s ease-in-out infinite;
    animation-delay: var(--d);
}
@keyframes beadBreathe {
    0%, 100% { opacity: 0.45; transform: scale(0.92); }
    50%      { opacity: 0.9;  transform: scale(1.08); }
}

@media (prefers-reduced-motion: reduce) {
    .hb-atmos * { animation: none !important; }
}
`;

fs.writeFileSync(styleCssPath, css + NEW_CSS_TAIL, 'utf8');
console.log('Written style.css');

// --------------------------------------------------------------------------
// Sync to www/ and ios/App/App/public/
// --------------------------------------------------------------------------
const targets = [
    'style.css',
    'js/hearth-button.js'
];

targets.forEach(rel => {
    const src = path.join(ROOT, rel);
    const wDest = path.join(ROOT, 'www', rel);
    const iDest = path.join(ROOT, 'ios/App/App/public', rel);
    
    fs.mkdirSync(path.dirname(wDest), { recursive: true });
    fs.mkdirSync(path.dirname(iDest), { recursive: true });
    
    fs.copyFileSync(src, wDest);
    fs.copyFileSync(src, iDest);
    console.log('Synced:', rel);
});
