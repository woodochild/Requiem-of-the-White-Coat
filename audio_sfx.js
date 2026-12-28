// =============================================================================
// 《白袍鎮魂曲：抗菌譜探險》 模組五 v4：立體聲物理建模擬音引擎＋原聲帶無縫交叉淡入 (audio_sfx.js)
// ・一般探索配樂：assets/audio/bgm_explore.mp3 (Stone Hall Ostinato)
// ・Boss 戰配樂： assets/audio/bgm_boss.mp3    (The Iron Lich's Final Stand)
// ・27 組 44.1kHz 立體聲物理建模擬音 .wav（Karplus-Strong 弓弦／豎琴、16 模鍛鋼彈反、
//   多層次氣流揮劍、碎石巨錘、晶盾碎裂、3 共振峰魔獸低吼與哥德大教堂立體殘響），
//   頁面載入即預抓 ArrayBuffer、零延遲解碼，並經由母帶壓縮與立體聲微幅動態聲像處理，徹底告別罐頭音！
// =============================================================================
(function (global) {
  'use strict';

  const SFX_VER = '?v=20261228a';
  const SFX_FILES = {
    slash_light:   './assets/sfx/sfx_slash_light.wav' + SFX_VER,
    slash_heavy:   './assets/sfx/sfx_slash_heavy.wav' + SFX_VER,
    slash_twin:    './assets/sfx/sfx_slash_twin.wav' + SFX_VER,
    rapier_thrust: './assets/sfx/sfx_rapier_thrust.wav' + SFX_VER,
    scythe_reap:   './assets/sfx/sfx_scythe_reap.wav' + SFX_VER,
    bow_release:   './assets/sfx/sfx_bow_release.wav' + SFX_VER,
    crossbow_shot: './assets/sfx/sfx_crossbow_shot.wav' + SFX_VER,
    hammer_slam:   './assets/sfx/sfx_hammer_slam.wav' + SFX_VER,
    whip_crack:    './assets/sfx/sfx_whip_crack.wav' + SFX_VER,
    censer_cast:   './assets/sfx/sfx_censer_cast.wav' + SFX_VER,
    staff_flare:   './assets/sfx/sfx_staff_flare.wav' + SFX_VER,
    chalice_chime: './assets/sfx/sfx_chalice_chime.wav' + SFX_VER,
    hit_slash:     './assets/sfx/sfx_hit_slash.wav' + SFX_VER,
    hit_heavy:     './assets/sfx/sfx_hit_heavy.wav' + SFX_VER,
    hit_crit:      './assets/sfx/sfx_hit_crit.wav' + SFX_VER,
    player_hurt:   './assets/sfx/sfx_player_hurt.wav' + SFX_VER,
    parry_start:   './assets/sfx/sfx_parry_start.wav' + SFX_VER,
    parry_clang:   './assets/sfx/sfx_parry_clang.wav' + SFX_VER,
    immune_clang:  './assets/sfx/sfx_immune_clang.wav' + SFX_VER,
    shield_break:  './assets/sfx/sfx_shield_break.wav' + SFX_VER,
    wall_break:    './assets/sfx/sfx_wall_break.wav' + SFX_VER,
    dash_whoosh:   './assets/sfx/sfx_dash_whoosh.wav' + SFX_VER,
    splash:        './assets/sfx/sfx_splash.wav' + SFX_VER,
    boss_roar:     './assets/sfx/sfx_boss_roar.wav' + SFX_VER,
    sacred_bell:    './assets/sfx/sfx_sacred_bell.wav' + SFX_VER,
    rest_chime:     './assets/sfx/sfx_rest_chime.wav' + SFX_VER,
    pickup:         './assets/sfx/sfx_pickup.wav' + SFX_VER,
    ultimate_cutin: './assets/sfx/sfx_ultimate_cutin.wav' + SFX_VER,
    ultimate_burst: './assets/sfx/sfx_ultimate_burst.wav' + SFX_VER
  };

  // Every antibiotic spirit & combat action maps to distinct, acoustic, non-canned stereo Foley recipes!
  const SFX_RECIPES = {
    // 15 Distinct Weapon-Class Spirit Attacks
    atk_cefazolin:     [{ f: 'slash_light',   g: 0.96, r: 1.00 }],
    atk_augmentin:     [{ f: 'slash_heavy',   g: 0.92, r: 1.04 }, { f: 'immune_clang',  g: 0.28, r: 1.32, d: 0.025 }],
    atk_azithromycin:  [{ f: 'bow_release',   g: 0.98, r: 1.02 }],
    atk_doxycycline:   [{ f: 'crossbow_shot', g: 0.98, r: 1.00 }],
    atk_cefepime:      [{ f: 'rapier_thrust', g: 0.96, r: 0.96 }, { f: 'slash_light',   g: 0.36, r: 1.18, d: 0.02 }],
    atk_levofloxacin:  [{ f: 'slash_twin',    g: 0.98, r: 1.08 }],
    atk_metronidazole: [{ f: 'censer_cast',   g: 0.98, r: 1.00 }],
    atk_vancomycin:    [{ f: 'hammer_slam',   g: 1.00, r: 0.98 }],
    atk_ceftriaxone:   [{ f: 'rapier_thrust', g: 0.98, r: 1.14 }, { f: 'chalice_chime', g: 0.24, r: 1.35, d: 0.02 }],
    atk_tazocin:       [{ f: 'slash_twin',    g: 0.96, r: 0.96 }, { f: 'slash_light',   g: 0.45, r: 1.15, d: 0.09 }],
    atk_meropenem:     [{ f: 'sacred_bell',   g: 0.94, r: 1.02 }, { f: 'hammer_slam',   g: 0.62, r: 1.08, d: 0.06 }],
    atk_daptomycin:    [{ f: 'whip_crack',    g: 1.00, r: 1.00 }],
    atk_linezolid:     [{ f: 'staff_flare',   g: 0.98, r: 1.00 }],
    atk_colistin:      [{ f: 'scythe_reap',   g: 1.00, r: 0.98 }],
    atk_fluconazole:   [{ f: 'chalice_chime', g: 0.96, r: 1.00 }],

    // Direct weapon / Boss choreography cues
    slash_light:       [{ f: 'slash_light',   g: 0.90, r: 1.00 }],
    slash_heavy:       [{ f: 'slash_heavy',   g: 0.92, r: 0.92 }],
    slash_twin:        [{ f: 'slash_twin',    g: 0.92, r: 0.94 }],
    bow_release:       [{ f: 'bow_release',   g: 0.85, r: 0.94 }],

    // Combat Impacts, Parry, Shield Break & Movement
    hit_eff:           [{ f: 'hit_slash',     g: 0.96, r: 1.00 }],
    hit_slash:         [{ f: 'hit_slash',     g: 0.96, r: 1.00 }],
    hit_crit:          [{ f: 'hit_crit',      g: 1.00, r: 1.00 }],
    hit_heavy:         [{ f: 'hit_heavy',     g: 0.98, r: 0.96 }],
    clang_immune:      [{ f: 'immune_clang',  g: 0.92, r: 1.00 }],
    shield_break:      [{ f: 'shield_break',  g: 1.00, r: 1.00 }],
    parry_start:       [{ f: 'parry_start',   g: 0.88, r: 1.00 }],
    parry_success:     [{ f: 'parry_clang',   g: 1.00, r: 1.00 }],
    player_hurt:       [{ f: 'player_hurt',   g: 0.98, r: 1.00 }],
    jump_dash:         [{ f: 'dash_whoosh',   g: 0.78, r: 1.04 }],
    splash:            [{ f: 'splash',        g: 0.90, r: 1.00 }],
    wall_break:        [{ f: 'wall_break',    g: 1.00, r: 0.98 }],
    heal_pill:         [{ f: 'pickup',        g: 0.80, r: 1.05 }],
    rest_chime:        [{ f: 'rest_chime',    g: 0.94, r: 1.00 }],
    pickup:            [{ f: 'pickup',        g: 0.92, r: 1.00 }],
    level_up:          [{ f: 'rest_chime',    g: 0.92, r: 1.18 }, { f: 'sacred_bell',   g: 0.44, r: 1.32, d: 0.08 }],
    lymph_warp:        [{ f: 'splash',        g: 0.65, r: 1.16 }, { f: 'chalice_chime', g: 0.72, r: 1.06, d: 0.05 }],
    boss_roar:         [{ f: 'boss_roar',      g: 1.00, r: 0.98 }],
    boss_slam:         [{ f: 'hammer_slam',    g: 0.92, r: 0.86 }],
    player_death:      [{ f: 'sacred_bell',    g: 0.94, r: 0.66 }, { f: 'boss_roar',      g: 0.36, r: 0.70, d: 0.08 }],
    ultimate_cutin:    [{ f: 'ultimate_cutin', g: 1.00, r: 1.00 }],
    ultimate_burst:    [{ f: 'ultimate_burst', g: 1.00, r: 1.00 }],
    sp_ready:          [{ f: 'chalice_chime',  g: 0.82, r: 1.18 }, { f: 'parry_start',    g: 0.45, r: 1.15 }]
  };

  const state = {
    rawCache: new Map(),      // Pre-fetched ArrayBuffers ready BEFORE AudioContext unlock!
    buffers: new Map(),       // Decoded AudioBuffers
    prefetchStarted: false,
    decodeStarted: false,
    ctx: null,
    masterComp: null,
    bgmTracks: { explore: null, boss: null },
    currentTrack: null,
    bgmEnabled: true,
    bgmVol: 0.48,
    fadeTimer: null
  };

  // Start prefetching all 27 stereo WAVs over HTTP immediately so decode is instant on first user gesture!
  function prefetchRawWAVs() {
    if (state.prefetchStarted || typeof fetch !== 'function') return;
    state.prefetchStarted = true;
    Object.entries(SFX_FILES).forEach(([id, url]) => {
      fetch(url)
        .then(r => (r.ok ? r.arrayBuffer() : null))
        .then(ab => {
          if (!ab) return;
          state.rawCache.set(id, ab);
          if (state.ctx && !state.buffers.has(id)) {
            state.ctx.decodeAudioData(ab.slice(0))
              .then(buf => { if (buf) state.buffers.set(id, buf); })
              .catch(() => {});
          }
        })
        .catch(() => {});
    });
  }

  function preloadBuffers(ctx) {
    if (!ctx) return;
    state.ctx = ctx;
    if (!state.masterComp) {
      try {
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -10;
        comp.knee.value = 14;
        comp.ratio.value = 4.5;
        comp.attack.value = 0.004;
        comp.release.value = 0.14;
        state.masterComp = comp;
      } catch (e) {}
    }
    prefetchRawWAVs();
    if (state.decodeStarted) return;
    state.decodeStarted = true;
    // Decode any already-prefetched ArrayBuffers immediately!
    state.rawCache.forEach((ab, id) => {
      if (!state.buffers.has(id)) {
        ctx.decodeAudioData(ab.slice(0))
          .then(buf => { if (buf) state.buffers.set(id, buf); })
          .catch(() => {});
      }
    });
  }

  function playStudioSFX(ctx, destNode, key) {
    if (!ctx || !destNode) return false;
    if (!state.decodeStarted) preloadBuffers(ctx);
    const recipe = SFX_RECIPES[key];
    if (!recipe) return false;

    // Route through warm mastering compressor to prevent digital clipping on rapid multi-hits
    let bus = destNode;
    if (state.masterComp) {
      try {
        if (!state.masterComp.__connectedTo || state.masterComp.__connectedTo !== destNode) {
          try { state.masterComp.disconnect(); } catch (e) {}
          state.masterComp.connect(destNode);
          state.masterComp.__connectedTo = destNode;
        }
        bus = state.masterComp;
      } catch (e) { bus = destNode; }
    }

    const now = ctx.currentTime;
    let played = false;
    for (let i = 0; i < recipe.length; i++) {
      const layer = recipe[i];
      const buf = state.buffers.get(layer.f);
      if (!buf) continue;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      // Organic micro-pitch variation (±4.5%) so consecutive slashes feel genuinely performed, never canned!
      const jitter = 0.955 + Math.random() * 0.09;
      src.playbackRate.value = (layer.r || 1.0) * jitter;

      const gain = ctx.createGain();
      gain.gain.value = (layer.g || 0.90) * (0.94 + Math.random() * 0.12);

      // Subtle stereo micro-pan spread on multi-hit combos
      if (typeof ctx.createStereoPanner === 'function') {
        const pan = ctx.createStereoPanner();
        pan.pan.value = (Math.random() - 0.5) * 0.18;
        src.connect(gain);
        gain.connect(pan);
        pan.connect(bus);
      } else {
        src.connect(gain);
        gain.connect(bus);
      }
      src.start(now + (layer.d || 0));
      played = true;
    }
    return played;
  }

  // ---------------------------------------------------------------------------
  // ORIGINAL MP3 SOUNDTRACK CROSSFADE ENGINE (Stone Hall Ostinato & Iron Lich's Final Stand)
  // ---------------------------------------------------------------------------
  function ensureBgmElements() {
    if (!state.bgmTracks.explore) {
      const a1 = new Audio('./assets/audio/bgm_explore.mp3?v=20261227');
      a1.loop = true;
      a1.preload = 'auto';
      a1.volume = 0;
      state.bgmTracks.explore = a1;
    }
    if (!state.bgmTracks.boss) {
      const a2 = new Audio('./assets/audio/bgm_boss.mp3?v=20261227');
      a2.loop = true;
      a2.preload = 'auto';
      a2.volume = 0;
      state.bgmTracks.boss = a2;
    }
  }

  function syncOriginalBGM(mode, enabled, vol) {
    ensureBgmElements();
    state.bgmEnabled = !!enabled;
    state.bgmVol = Math.max(0, Math.min(1, vol != null ? vol : state.bgmVol));
    const desired = (!state.bgmEnabled || mode === 'muted') ? null : (mode === 'boss' ? 'boss' : 'explore');
    state.currentTrack = desired;

    const trExp = state.bgmTracks.explore;
    const trBoss = state.bgmTracks.boss;
    const targetExp = desired === 'explore' ? state.bgmVol : 0;
    const targetBoss = desired === 'boss' ? state.bgmVol : 0;

    if (desired === 'explore' && trExp.paused) trExp.play().catch(() => {});
    if (desired === 'boss' && trBoss.paused) trBoss.play().catch(() => {});

    if (state.fadeTimer) clearInterval(state.fadeTimer);
    state.fadeTimer = setInterval(() => {
      let done = true;
      [[trExp, targetExp], [trBoss, targetBoss]].forEach(([el, tgt]) => {
        if (!el) return;
        const diff = tgt - el.volume;
        if (Math.abs(diff) <= 0.03) {
          el.volume = tgt;
          if (tgt === 0 && !el.paused) el.pause();
        } else {
          el.volume = Math.max(0, Math.min(1, el.volume + Math.sign(diff) * 0.04));
          done = false;
        }
      });
      if (done) {
        clearInterval(state.fadeTimer);
        state.fadeTimer = null;
      }
    }, 45);
    return true;
  }

  function unlockAudioOnGesture() {
    ensureBgmElements();
    prefetchRawWAVs();
    if (state.bgmEnabled && state.currentTrack) {
      const el = state.bgmTracks[state.currentTrack];
      if (el && el.paused) {
        el.volume = state.bgmVol;
        el.play().catch(() => {});
      }
    }
  }

  // Kick off HTTP prefetch immediately upon script load!
  if (typeof window !== 'undefined') {
    setTimeout(() => prefetchRawWAVs(), 120);
  }

  global.REQUIEM_SFX = {
    preloadBuffers,
    playStudioSFX,
    syncOriginalBGM,
    unlockAudioOnGesture
  };
})(typeof window !== 'undefined' ? window : globalThis);
