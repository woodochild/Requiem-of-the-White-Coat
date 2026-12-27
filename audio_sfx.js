// =============================================================================
// 《白袍鎮魂曲：抗菌譜探險》 模組五：Ender Lilies 電影級 Web Audio 戰鬥音效引擎 (audio_sfx.js)
// 透過教堂脈衝殘響 (Convolver Reverb)、濾波白噪音斬擊風聲、金屬共鳴泛音、重低音震波、
// 多段高壓電弧爆裂與豎琴／聖詠和弦，全面升級全 15 位抗生素精靈與戰鬥互動音效
// =============================================================================
(function (global) {
  'use strict';

  let reverbNode = null;
  let noiseBuffer = null;
  let boundCtx = null;

  function ensureBuffers(ctx) {
    if (boundCtx === ctx && reverbNode && noiseBuffer) return;
    boundCtx = ctx;

    // 1) Shared 2-second white/pink noise buffer for blade whooshes, impact debris, thunder crackle, water mist
    const sr = ctx.sampleRate || 44100;
    const nLen = Math.floor(sr * 2.0);
    noiseBuffer = ctx.createBuffer(1, nLen, sr);
    const nd = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < nLen; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      nd[i] = (white * 0.55 + (b0 + b1 + b2) * 1.4) * 0.5;
    }

    // 2) Cathedral Impulse Response (1.45s lush gothic hall decay, stereo!)
    const irLen = Math.floor(sr * 1.45);
    const irBuf = ctx.createBuffer(2, irLen, sr);
    for (let ch = 0; ch < 2; ch++) {
      const data = irBuf.getChannelData(ch);
      for (let i = 0; i < irLen; i++) {
        const t = i / irLen;
        const env = Math.pow(1 - t, 2.75);
        // Subtle early reflections + smooth diffuse tail
        const early = (i === Math.floor(sr * 0.028) || i === Math.floor(sr * 0.062)) ? 0.45 : 0;
        data[i] = ((Math.random() * 2 - 1) * env * 0.38) + early;
      }
    }
    reverbNode = ctx.createConvolver();
    reverbNode.buffer = irBuf;
  }

  function playEnhancedSFX(ctx, destGain, key, theme = 'gothic') {
    if (!ctx || !destGain) return false;
    ensureBuffers(ctx);

    const now = ctx.currentTime;
    const pitchMul = theme === 'cute' ? 1.18 : (theme === 'retro' ? 1.0 : 0.96);

    // Route helper: mixes dry punch + lush gothic cathedral wet tail
    const route = (node, wetAmt = 0.28) => {
      node.connect(destGain);
      if (wetAmt > 0 && reverbNode) {
        const send = ctx.createGain();
        send.gain.value = wetAmt;
        node.connect(send);
        send.connect(reverbNode);
        reverbNode.connect(destGain);
      }
    };

    // Primitive 1: Shaped Tone with optional FM/detune & lowpass filter
    const tone = (type, f1, f2, dur, vol, del = 0, opts = {}) => {
      const t0 = now + del;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = theme === 'retro' ? (type === 'sine' ? 'triangle' : 'square') : type;
      o.frequency.setValueAtTime(Math.max(24, f1 * pitchMul), t0);
      if (f2 !== f1) {
        o.frequency.exponentialRampToValueAtTime(Math.max(24, f2 * pitchMul), t0 + dur);
      }
      if (opts.detune) o.detune.value = opts.detune;
      const atk = opts.atk != null ? opts.atk : 0.008;
      g.gain.setValueAtTime(0.0008, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + atk);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
      if (opts.lp) {
        const flt = ctx.createBiquadFilter();
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(opts.lp, t0);
        if (opts.lpEnd) flt.frequency.exponentialRampToValueAtTime(opts.lpEnd, t0 + dur);
        o.connect(flt); flt.connect(g);
      } else {
        o.connect(g);
      }
      route(g, opts.wet != null ? opts.wet : 0.22);
      o.start(t0);
      o.stop(t0 + dur + 0.04);
    };

    // Primitive 2: Swept Filtered Noise (Whoosh, Slash Air, Thunder Crackle, Stone Debris, Water Spray)
    const noise = (filterType, f1, f2, Q, dur, vol, del = 0, wet = 0.22) => {
      const t0 = now + del;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      const flt = ctx.createBiquadFilter();
      flt.type = filterType;
      flt.Q.value = Q;
      flt.frequency.setValueAtTime(Math.max(60, f1), t0);
      if (f2 !== f1) flt.frequency.exponentialRampToValueAtTime(Math.max(60, f2), t0 + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.015, dur * 0.25));
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      src.connect(flt); flt.connect(g);
      route(g, wet);
      src.start(t0, Math.random() * 0.4, dur + 0.04);
    };

    // Primitive 3: Metallic Inharmonic Ring (Swords, Cathedral Bells, Shield Clangs, Chains)
    const metal = (baseFreq, dur, vol, del = 0, wet = 0.35) => {
      const ratios = [1.0, 2.756, 4.07, 5.404];
      ratios.forEach((r, idx) => {
        tone('sine', baseFreq * r, baseFreq * r * 0.992, dur * (1 - idx * 0.16), vol / (idx + 1.15), del, { atk: 0.003, wet });
      });
    };

    // Primitive 4: Sub-Bass Impact Thump (Hammer Slam, Meteor Explosion, Boss Roar)
    const subDrop = (f1, f2, dur, vol, del = 0) => {
      tone('sine', f1, f2, dur, vol, del, { atk: 0.004, wet: 0.12 });
      tone('triangle', f1 * 1.5, f2 * 1.1, dur * 0.7, vol * 0.55, del, { atk: 0.004, lp: 420, wet: 0.1 });
    };

    // =========================================================================
    // 15 ANTIBIOTIC SPIRIT ATTACKS — SIGNATURE ENDER LILIES SOUND DESIGN
    // =========================================================================
    switch (key) {
      case 'atk_cefazolin':
        // 1. Silver Greatsword Knight: Crisp steel air-cleave + resonant silver blade shing!
        noise('bandpass', 2600, 520, 2.2, 0.17, 0.32, 0, 0.28);
        noise('highpass', 3800, 1400, 1.0, 0.11, 0.18, 0.01, 0.2);
        metal(980, 0.28, 0.14, 0.01, 0.42);
        tone('triangle', 460, 150, 0.13, 0.16, 0, { lp: 900, wet: 0.2 });
        return true;

      case 'atk_augmentin':
        // 2. Twin-Aegis Shield Knight: Heavy gilded shield bash + dual chime blade slice
        subDrop(185, 58, 0.18, 0.28, 0);
        metal(660, 0.34, 0.16, 0, 0.38);
        noise('bandpass', 1800, 480, 1.8, 0.15, 0.24, 0.02, 0.25);
        // Second-stage twin crossing chime + clavulanate crystal shards
        metal(1240, 0.26, 0.12, 0.12, 0.42);
        noise('bandpass', 3400, 900, 2.6, 0.14, 0.22, 0.12, 0.3);
        return true;

      case 'atk_azithromycin':
        // 3. Stardust Spectral Archer: Taught bowstring snap + 3 shimmering whistling stardust arrows
        tone('triangle', 260, 95, 0.09, 0.22, 0, { atk: 0.003, wet: 0.15 });
        noise('bandpass', 4200, 1800, 4.5, 0.12, 0.18, 0, 0.3);
        [1318.5, 1760, 2349.3].forEach((f, i) => {
          tone('sine', f, f * 1.18, 0.24, 0.11, 0.02 + i * 0.035, { wet: 0.48 });
          noise('bandpass', 3200 + i * 500, 5200, 6.0, 0.14, 0.09, 0.02 + i * 0.035, 0.35);
        });
        return true;

      case 'atk_doxycycline':
        // 4. Amber Hunter: Mechanical crossbow lock-on tick + high-velocity piercing bolt crack + vine snare hiss
        metal(1850, 0.09, 0.11, 0, 0.2);
        noise('highpass', 2400, 900, 1.4, 0.14, 0.30, 0.03, 0.25);
        tone('sawtooth', 920, 240, 0.16, 0.16, 0.03, { lp: 2400, lpEnd: 500, wet: 0.28 });
        subDrop(150, 55, 0.16, 0.22, 0.04);
        return true;

      case 'atk_ceftriaxone':
        // 5. Celestial Rail Lancer: Harmonic accelerator charge-up + thunderous piercing rail-lance boom!
        [440, 660, 880].forEach((f, i) => tone('sine', f, f * 1.5, 0.12, 0.10, i * 0.02, { wet: 0.35 }));
        noise('bandpass', 4800, 650, 1.6, 0.28, 0.34, 0.04, 0.38);
        tone('sawtooth', 1480, 320, 0.26, 0.16, 0.04, { lp: 3800, lpEnd: 600, wet: 0.42 });
        subDrop(195, 48, 0.26, 0.28, 0.04);
        metal(1560, 0.38, 0.13, 0.05, 0.5);
        return true;

      case 'atk_levofloxacin':
        // 6. Gale Twin-Blade Assassin: Rapid triple wind-blade flurry + delayed razor X-cut snap!
        [0, 0.085, 0.17].forEach((d, idx) => {
          noise('bandpass', 3600 + idx * 450, 800, 2.8, 0.11, 0.26, d, 0.28);
          metal(1180 + idx * 240, 0.16, 0.11, d, 0.34);
        });
        noise('highpass', 4600, 1200, 1.5, 0.14, 0.24, 0.27, 0.35);
        metal(1980, 0.28, 0.12, 0.27, 0.48);
        return true;

      case 'atk_metronidazole':
        // 7. Violet Lantern Sage: Haunting cathedral thurible bell + eerie dark-violet ghostly hum
        metal(587.33, 0.65, 0.15, 0, 0.6);
        tone('sine', 293.66, 291, 0.55, 0.14, 0.02, { wet: 0.55 });
        tone('triangle', 440, 434, 0.48, 0.10, 0.04, { detune: 8, wet: 0.55 });
        noise('bandpass', 950, 380, 3.5, 0.45, 0.14, 0.02, 0.5);
        return true;

      case 'atk_vancomycin':
        // 8. Golden Warhammer Colossus: Massive air drop + earth-shattering sub-bass slam + crumbling stone debris!
        noise('lowpass', 1100, 240, 1.2, 0.16, 0.22, 0, 0.2);
        subDrop(135, 28, 0.46, 0.42, 0.05);
        noise('lowpass', 1600, 180, 0.9, 0.38, 0.38, 0.05, 0.36);
        metal(310, 0.45, 0.16, 0.06, 0.42);
        // Scattered falling rock clatter
        [0.14, 0.21, 0.29].forEach((d, i) => noise('bandpass', 900 - i * 180, 300, 2.5, 0.09, 0.14, d, 0.25));
        return true;

      case 'atk_cefepime':
        // 9. Azure Drill Lancer: High-speed spiral vortex turbine + whistling comet lance pierce
        noise('bandpass', 1400, 3800, 3.5, 0.32, 0.28, 0, 0.34);
        tone('sawtooth', 320, 960, 0.24, 0.14, 0, { lp: 2200, wet: 0.32 });
        tone('triangle', 640, 1420, 0.26, 0.12, 0.04, { detune: -12, wet: 0.35 });
        metal(1320, 0.32, 0.11, 0.08, 0.42);
        return true;

      case 'atk_tazocin':
        // 10. Silver-Winged Blade Dancer: Swirling feathered sword cyclone + shimmering twin wing arcs
        [0, 0.12, 0.24].forEach((d, idx) => {
          noise('bandpass', 2400 + idx * 500, 900, 3.0, 0.14, 0.22, d, 0.35);
          metal(1046 + idx * 220, 0.22, 0.11, d, 0.45);
        });
        tone('sine', 784, 1568, 0.24, 0.11, 0.31, { wet: 0.48 });
        noise('highpass', 3200, 1100, 1.5, 0.18, 0.24, 0.32, 0.38);
        return true;

      case 'atk_meropenem':
        // 11. Platinum Judgment Seraph: Ethereal cathedral choir/bell chord + triple heavenly thunder-pillar drops!
        [261.63, 329.63, 392.0, 523.25, 659.25, 783.99].forEach((f, i) => {
          tone('triangle', f, f * 1.003, 0.95, 0.09, i * 0.025, { atk: 0.03, lp: 2600, wet: 0.65 });
          tone('sine', f * 2, f * 2, 0.75, 0.055, i * 0.025, { atk: 0.02, wet: 0.65 });
        });
        [0.06, 0.20, 0.34].forEach((d) => {
          subDrop(145, 34, 0.32, 0.32, d);
          noise('bandpass', 2200, 420, 1.4, 0.28, 0.28, d, 0.48);
          metal(1046.5, 0.42, 0.12, d, 0.58);
        });
        return true;

      case 'atk_daptomycin':
        // 12. Thunder Whip Arbiter: Razor bullwhip crack + multi-burst high-voltage electric arc snaps!
        noise('highpass', 4200, 1200, 1.2, 0.09, 0.36, 0, 0.22);
        tone('sawtooth', 2200, 180, 0.13, 0.20, 0, { lp: 4200, lpEnd: 500, wet: 0.26 });
        // Second overhead thunderbolt + chain lightning crackles
        [0.14, 0.19, 0.24].forEach((d, idx) => {
          noise('bandpass', 5200 - idx * 600, 1200, 2.2, 0.08, 0.30, d, 0.32);
          tone('square', 1650 - idx * 240, 190, 0.11, 0.11, d, { lp: 3200, wet: 0.28 });
        });
        subDrop(160, 42, 0.24, 0.28, 0.14);
        return true;

      case 'atk_linezolid':
        // 13. Crimson Starfire Mage: Arcane seal hum + 3 whistling fire-meteors bursting into fiery novas!
        tone('sine', 440, 880, 0.22, 0.11, 0, { wet: 0.45 });
        [0.08, 0.21, 0.34].forEach((d, idx) => {
          noise('bandpass', 2800, 520, 2.2, 0.14, 0.20, d, 0.3);
          subDrop(150 - idx * 12, 36, 0.28, 0.28, d + 0.12);
          noise('lowpass', 2200, 280, 1.0, 0.26, 0.32, d + 0.12, 0.38);
          metal(880 + idx * 120, 0.22, 0.08, d + 0.12, 0.4);
        });
        return true;

      case 'atk_colistin':
        // 14. Forbidden Black-Thorn Witch: Deep abyssal seal + 5 cascading thorny earth-eruption rips!
        tone('sawtooth', 110, 62, 0.42, 0.18, 0, { lp: 480, wet: 0.42 });
        [0, 0.085, 0.17, 0.255, 0.34].forEach((d, idx) => {
          const fin = idx === 4;
          subDrop(fin ? 130 : 165, fin ? 28 : 48, fin ? 0.38 : 0.18, fin ? 0.38 : 0.22, d);
          noise('bandpass', fin ? 2400 : 1900, 320, 1.6, fin ? 0.32 : 0.14, fin ? 0.34 : 0.22, d, 0.34);
          if (fin) metal(440, 0.46, 0.14, d, 0.52);
        });
        return true;

      case 'atk_fluconazole':
        // 15. Emerald Chalice Nun: Crystalline gothic harp arpeggio + shimmering sacred dewdrop rain!
        [523.25, 659.25, 783.99, 987.77, 1318.5, 1567.98].forEach((f, i) => {
          tone('sine', f, f * 1.005, 0.62, 0.11, i * 0.048, { atk: 0.006, wet: 0.65 });
          tone('triangle', f * 2, f * 2, 0.36, 0.045, i * 0.048 + 0.01, { wet: 0.6 });
        });
        noise('highpass', 4200, 2600, 1.8, 0.38, 0.11, 0.05, 0.52);
        return true;

      // =======================================================================
      // CORE COMBAT & INTERACTION FOLEY (Parry, Impact, Shield Break, Bell, etc.)
      // =======================================================================
      case 'parry_start':
        noise('bandpass', 2200, 3600, 3.0, 0.09, 0.18, 0, 0.25);
        metal(880, 0.14, 0.11, 0, 0.32);
        return true;

      case 'parry_success':
        // Iconic Sekiro / Ender Lilies resonant cathedral steel parry bell + shock drop!
        subDrop(175, 42, 0.24, 0.34, 0);
        metal(1318.5, 0.72, 0.26, 0, 0.62);
        metal(1975.5, 0.52, 0.16, 0.01, 0.55);
        noise('highpass', 3600, 1400, 1.4, 0.14, 0.22, 0, 0.32);
        return true;

      case 'shield_break':
        // Shattering ruby crystal cascade + heavy bass crack
        subDrop(150, 34, 0.32, 0.34, 0);
        [2400, 3100, 1950, 2750, 1600].forEach((f, i) => {
          metal(f, 0.22, 0.13, i * 0.025, 0.48);
        });
        noise('highpass', 3400, 900, 1.2, 0.26, 0.30, 0.01, 0.38);
        return true;

      case 'clang_immune':
        // Dull deflected metallic clink (immediately tells player the antibiotic is ineffective!)
        metal(540, 0.16, 0.16, 0, 0.22);
        tone('triangle', 390, 260, 0.11, 0.14, 0.02, { wet: 0.15 });
        return true;

      case 'hit_enemy':
        // Crisp fleshy-armor impact crunch + subtle low thud
        subDrop(165, 52, 0.13, 0.26, 0);
        noise('bandpass', 1850, 420, 1.5, 0.11, 0.26, 0, 0.18);
        return true;

      case 'jump_dash':
        // Soft fluttering white-coat cloth whoosh
        noise('bandpass', 900, 2400, 2.0, 0.14, 0.20, 0, 0.25);
        tone('sine', 280, 540, 0.11, 0.08, 0, { wet: 0.2 });
        return true;

      case 'pill_toss':
        tone('sine', 520, 1180, 0.15, 0.14, 0, { wet: 0.32 });
        metal(1560, 0.14, 0.06, 0.02, 0.35);
        return true;

      case 'pill_gulp':
        tone('sine', 340, 680, 0.10, 0.15, 0, { wet: 0.25 });
        [587.33, 880, 1174.66, 1760].forEach((f, i) => tone('sine', f, f, 0.35, 0.11, 0.05 + i * 0.05, { wet: 0.55 }));
        return true;

      case 'rest_chime':
        // Melancholic Ender Lilies sanctuary harp & music-box chord
        [392.0, 493.88, 587.33, 783.99, 987.77, 1174.66].forEach((f, i) => {
          tone('sine', f, f, 1.05, 0.11, i * 0.085, { atk: 0.01, wet: 0.72 });
          tone('triangle', f * 0.5, f * 0.5, 0.9, 0.05, i * 0.085, { lp: 1200, wet: 0.65 });
        });
        return true;

      case 'lymph_warp':
        noise('bandpass', 600, 2800, 2.5, 0.55, 0.22, 0, 0.55);
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone('sine', f, f * 1.04, 0.55, 0.11, i * 0.06, { wet: 0.62 }));
        return true;

      case 'death_bell':
        // Deep mournful gothic cathedral funeral toll
        metal(110, 2.8, 0.28, 0, 0.78);
        subDrop(98, 55, 1.8, 0.32, 0);
        return true;

      case 'boss_roar':
        subDrop(140, 32, 0.75, 0.38, 0);
        tone('sawtooth', 165, 48, 0.68, 0.20, 0, { lp: 650, lpEnd: 180, wet: 0.55 });
        noise('bandpass', 720, 210, 2.0, 0.65, 0.28, 0.02, 0.52);
        return true;

      case 'pickup':
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone('sine', f, f, 0.35, 0.12, i * 0.06, { wet: 0.58 }));
        return true;

      case 'level_up':
        [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) => {
          tone('triangle', f, f, 0.55, 0.14, i * 0.06, { lp: 3000, wet: 0.62 });
          metal(f * 2, 0.38, 0.05, i * 0.06, 0.6);
        });
        return true;

      case 'coin_buy':
        metal(1318.5, 0.18, 0.11, 0, 0.35);
        metal(1760.0, 0.24, 0.12, 0.07, 0.42);
        return true;

      default:
        return false;
    }
  }

  global.REQUIEM_SFX = { playEnhancedSFX };
})(typeof window !== 'undefined' ? window : globalThis);
