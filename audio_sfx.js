// =============================================================================
// 《白袍鎮魂曲：抗菌譜探險》 模組五 v3：真實擬音打擊音效庫＋原聲帶無縫交叉淡入引擎 (audio_sfx.js)
// ・一般探索配樂：assets/audio/bgm_explore.mp3 (Stone Hall Ostinato)
// ・Boss 戰配樂： assets/audio/bgm_boss.mp3    (The Iron Lich's Final Stand)
// ・18 組物理建模寫實擬音 .wav（鋼劍破空、肉體斬擊、鍛鋼格擋、弓弦回彈、石壁崩碎、水花潛泳、豎琴休憩），
//   零電子合成嗶嗶聲，支援自然音高微調避免重複感！
// =============================================================================
(function (global) {
  'use strict';

  const SFX_FILES = {
    slash_light:  './assets/sfx/sfx_slash_light.wav',
    slash_heavy:  './assets/sfx/sfx_slash_heavy.wav',
    slash_twin:   './assets/sfx/sfx_slash_twin.wav',
    hit_slash:    './assets/sfx/sfx_hit_slash.wav',
    hit_heavy:    './assets/sfx/sfx_hit_heavy.wav',
    hit_crit:     './assets/sfx/sfx_hit_crit.wav',
    parry_clang:  './assets/sfx/sfx_parry_clang.wav',
    immune_clang: './assets/sfx/sfx_immune_clang.wav',
    bow_release:  './assets/sfx/sfx_bow_release.wav',
    hammer_slam:  './assets/sfx/sfx_hammer_slam.wav',
    wall_break:   './assets/sfx/sfx_wall_break.wav',
    whip_crack:   './assets/sfx/sfx_whip_crack.wav',
    rest_chime:   './assets/sfx/sfx_rest_chime.wav',
    pickup:       './assets/sfx/sfx_pickup.wav',
    dash_whoosh:  './assets/sfx/sfx_dash_whoosh.wav',
    splash:       './assets/sfx/sfx_splash.wav',
    boss_roar:    './assets/sfx/sfx_boss_roar.wav',
    sacred_bell:  './assets/sfx/sfx_sacred_bell.wav'
  };

  // Map every game SFX key to layered real acoustic foley samples (zero electronic beeps!)
  const SFX_RECIPES = {
    atk_cefazolin:     [{ f: 'slash_light', g: 0.92, r: 1.00 }, { f: 'hit_slash',   g: 0.42, r: 1.08, d: 0.04 }],
    atk_augmentin:     [{ f: 'slash_heavy', g: 0.85, r: 1.08 }, { f: 'parry_clang', g: 0.35, r: 1.25, d: 0.03 }],
    atk_azithromycin:  [{ f: 'bow_release', g: 0.95, r: 1.05 }],
    atk_doxycycline:   [{ f: 'bow_release', g: 0.95, r: 0.88 }],
    atk_cefepime:      [{ f: 'slash_light', g: 0.90, r: 1.24 }, { f: 'sacred_bell', g: 0.28, r: 1.45, d: 0.02 }],
    atk_levofloxacin:  [{ f: 'slash_twin',  g: 0.95, r: 1.12 }],
    atk_metronidazole: [{ f: 'sacred_bell', g: 0.72, r: 0.76 }, { f: 'dash_whoosh', g: 0.55, r: 0.82 }],
    atk_vancomycin:    [{ f: 'hammer_slam', g: 1.00, r: 0.96 }, { f: 'parry_clang', g: 0.32, r: 0.72, d: 0.02 }],
    atk_ceftriaxone:   [{ f: 'slash_heavy', g: 0.88, r: 1.22 }, { f: 'sacred_bell', g: 0.44, r: 1.32, d: 0.03 }],
    atk_tazocin:       [{ f: 'slash_twin',  g: 0.95, r: 1.00 }, { f: 'slash_light', g: 0.55, r: 1.18, d: 0.08 }],
    atk_meropenem:     [{ f: 'sacred_bell', g: 0.98, r: 1.00 }, { f: 'hammer_slam', g: 0.55, r: 1.12, d: 0.08 }],
    atk_daptomycin:    [{ f: 'whip_crack',  g: 1.00, r: 1.04 }],
    atk_linezolid:     [{ f: 'slash_heavy', g: 0.82, r: 1.15 }, { f: 'whip_crack',  g: 0.52, r: 0.85, d: 0.05 }],
    atk_colistin:      [{ f: 'wall_break',  g: 0.85, r: 1.12 }, { f: 'slash_heavy', g: 0.62, r: 0.80 }],
    atk_fluconazole:   [{ f: 'rest_chime',  g: 0.78, r: 1.18 }, { f: 'splash',      g: 0.45, r: 1.25 }],

    hit_eff:           [{ f: 'hit_slash',   g: 0.96, r: 1.00 }],
    hit_crit:          [{ f: 'hit_crit',    g: 1.00, r: 1.00 }],
    hit_heavy:         [{ f: 'hit_heavy',   g: 0.98, r: 0.96 }],
    clang_immune:      [{ f: 'immune_clang',g: 0.88, r: 1.00 }],
    parry_start:       [{ f: 'slash_light', g: 0.45, r: 1.45 }],
    parry_success:     [{ f: 'parry_clang', g: 1.00, r: 1.06 }, { f: 'sacred_bell', g: 0.45, r: 1.50, d: 0.02 }],
    player_hurt:       [{ f: 'hit_heavy',   g: 0.92, r: 0.78 }],
    jump_dash:         [{ f: 'dash_whoosh', g: 0.72, r: 1.12 }],
    splash:            [{ f: 'splash',      g: 0.90, r: 1.00 }],
    wall_break:        [{ f: 'wall_break',  g: 1.00, r: 0.96 }],
    heal_pill:         [{ f: 'pickup',      g: 0.78, r: 1.05 }],
    rest_chime:        [{ f: 'rest_chime',  g: 0.92, r: 1.00 }],
    pickup:            [{ f: 'pickup',      g: 0.92, r: 1.00 }],
    level_up:          [{ f: 'rest_chime',  g: 0.95, r: 1.22 }, { f: 'sacred_bell', g: 0.48, r: 1.35, d: 0.10 }],
    lymph_warp:        [{ f: 'splash',      g: 0.68, r: 1.18 }, { f: 'rest_chime',  g: 0.62, r: 1.08, d: 0.06 }],
    boss_roar:         [{ f: 'boss_roar',   g: 1.00, r: 0.96 }],
    boss_slam:         [{ f: 'hammer_slam', g: 0.95, r: 0.84 }],
    player_death:      [{ f: 'sacred_bell', g: 0.85, r: 0.58 }, { f: 'boss_roar',   g: 0.42, r: 0.65 }]
  };

  const state = {
    buffers: new Map(),
    loadingStarted: false,
    ctx: null,
    bgmTracks: {
      explore: null,
      boss: null
    },
    currentTrack: null, // 'explore' | 'boss' | null
    bgmEnabled: true,
    bgmVol: 0.48,
    fadeTimer: null
  };

  function preloadBuffers(ctx) {
    if (!ctx || state.loadingStarted) return;
    state.ctx = ctx;
    state.loadingStarted = true;
    Object.entries(SFX_FILES).forEach(([id, url]) => {
      fetch(url)
        .then(r => (r.ok ? r.arrayBuffer() : null))
        .then(ab => (ab ? ctx.decodeAudioData(ab) : null))
        .then(buf => { if (buf) state.buffers.set(id, buf); })
        .catch(() => {});
    });
  }

  function playStudioSFX(ctx, destNode, key) {
    if (!ctx || !destNode) return false;
    if (!state.loadingStarted) preloadBuffers(ctx);
    const recipe = SFX_RECIPES[key];
    if (!recipe) return false;

    const now = ctx.currentTime;
    let played = false;
    for (let i = 0; i < recipe.length; i++) {
      const layer = recipe[i];
      const buf = state.buffers.get(layer.f);
      if (!buf) continue;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      // Subtle organic pitch variation (±5.5%) so consecutive swings & hits feel alive!
      const jitter = 0.945 + Math.random() * 0.11;
      src.playbackRate.value = (layer.r || 1.0) * jitter;

      const gain = ctx.createGain();
      gain.gain.value = (layer.g || 0.85);
      src.connect(gain);
      gain.connect(destNode);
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
    if (state.bgmEnabled && state.currentTrack) {
      const el = state.bgmTracks[state.currentTrack];
      if (el && el.paused) {
        el.volume = state.bgmVol;
        el.play().catch(() => {});
      }
    }
  }

  global.REQUIEM_SFX = {
    preloadBuffers,
    playStudioSFX,
    syncOriginalBGM,
    unlockAudioOnGesture
  };
})(typeof window !== 'undefined' ? window : globalThis);
