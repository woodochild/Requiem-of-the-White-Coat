// =============================================================================
// 《白袍鎮魂曲：抗菌譜探險》 模組三：Blender 3D 資產與 Ender Lilies HD-2D 渲染引擎 (visuals_3d.js)
// 包含：GLB 載入快取、哥德 PMREM 環境光、PCFSoftShadow、UnrealBloom + 電影色調後製、
//      體積月光 Shader、8 大器官環境粒子、主角骨架程序動畫、23 病原體/Boss 3D 動畫、
//      15 位抗生素精靈幽魂顯現與 3D 武器斬擊特效
// =============================================================================
(function (global) {
  'use strict';

  const MODEL_MANIFEST = {
    // Gothic Environment
    gothic_pillar:   './models/env/gothic_pillar.glb',
    gothic_arch:     './models/env/gothic_arch.glb',
    bridge_tile:     './models/env/bridge_tile.glb',
    platform_stone:  './models/env/platform_stone.glb',
    rose_window:     './models/env/rose_window.glb',
    fg_silhouette:   './models/env/fg_silhouette.glb',
    // Hero Interactive Props
    apothecary_bench:'./models/props/apothecary_bench.glb',
    shop_stall:      './models/props/shop_stall.glb',
    lymph_portal:    './models/props/lymph_portal.glb',
    spirit_vial:     './models/props/spirit_vial.glb',
    dropped_lantern: './models/props/dropped_lantern.glb',
    capsule_pill:    './models/props/capsule_pill.glb',
    // 8 Organ Setpieces
    organ_skin:      './models/organs/organ_skin.glb',
    organ_uri:       './models/organs/organ_uri.glb',
    organ_lung:      './models/organs/organ_lung.glb',
    organ_cns:       './models/organs/organ_cns.glb',
    organ_heart:     './models/organs/organ_heart.glb',
    organ_gi:        './models/organs/organ_gi.glb',
    organ_renal:     './models/organs/organ_renal.glb',
    organ_icu:       './models/organs/organ_icu.glb',
    // Protagonist
    player:          './models/chars/player.glb?v=2',
    // 15 Antibiotic Spirits
    spirit_cefazolin:'./models/spirits/spirit_cefazolin.glb',
    spirit_augmentin:'./models/spirits/spirit_augmentin.glb',
    spirit_azithro:  './models/spirits/spirit_azithro.glb',
    spirit_doxy:     './models/spirits/spirit_doxy.glb',
    spirit_ceftri:   './models/spirits/spirit_ceftri.glb',
    spirit_levo:     './models/spirits/spirit_levo.glb',
    spirit_metro:    './models/spirits/spirit_metro.glb',
    spirit_vanco:    './models/spirits/spirit_vanco.glb',
    spirit_cefepime: './models/spirits/spirit_cefepime.glb',
    spirit_tazocin:  './models/spirits/spirit_tazocin.glb',
    spirit_mero:     './models/spirits/spirit_mero.glb',
    spirit_dapto:    './models/spirits/spirit_dapto.glb',
    spirit_linezolid:'./models/spirits/spirit_linezolid.glb',
    spirit_colistin: './models/spirits/spirit_colistin.glb',
    spirit_fluco:    './models/spirits/spirit_fluco.glb',
    // 10 Sculpted 3D Attack Weapon & Relic VFX
    vfx_greatsword:  './models/vfx/vfx_greatsword.glb',
    vfx_aegis_shield:'./models/vfx/vfx_aegis_shield.glb',
    vfx_warhammer:   './models/vfx/vfx_warhammer.glb',
    vfx_rail_lance:  './models/vfx/vfx_rail_lance.glb',
    vfx_drill_lance: './models/vfx/vfx_drill_lance.glb',
    vfx_seraph_sword:'./models/vfx/vfx_seraph_sword.glb',
    vfx_abyss_thorn: './models/vfx/vfx_abyss_thorn.glb',
    vfx_emerald_chalice: './models/vfx/vfx_emerald_chalice.glb',
    vfx_star_arrow:  './models/vfx/vfx_star_arrow.glb',
    vfx_crimson_star:'./models/vfx/vfx_crimson_star.glb',
    // 23 Pathogens (14 Mobs + 9 Bosses)
    strep:        './models/enemies/strep.glb',
    pyogenes:     './models/enemies/pyogenes.glb',
    haemo:        './models/enemies/haemo.glb',
    ecoli:        './models/enemies/ecoli.glb',
    myco:         './models/enemies/myco.glb',
    legion:       './models/enemies/legion.glb',
    kleb:         './models/enemies/kleb.glb',
    meningo:      './models/enemies/meningo.glb',
    entero:       './models/enemies/entero.glb',
    bact:         './models/enemies/bact.glb',
    esbl:         './models/enemies/esbl.glb',
    candida:      './models/enemies/candida.glb',
    acineto:      './models/enemies/acineto.glb',
    tb:           './models/enemies/tb.glb',
    ca_mrsa:      './models/enemies/ca_mrsa.glb',
    hib_boss:     './models/enemies/hib_boss.glb',
    pseudo:       './models/enemies/pseudo.glb',
    meningo_boss: './models/enemies/meningo_boss.glb',
    mrsa:         './models/enemies/mrsa.glb',
    cdiff:        './models/enemies/cdiff.glb',
    esbl_boss:    './models/enemies/esbl_boss.glb',
    vre:          './models/enemies/vre.glb',
    crab:         './models/enemies/crab.glb',
  };

  const CORE_KEYS = [
    'gothic_pillar', 'gothic_arch', 'bridge_tile', 'platform_stone', 'rose_window', 'fg_silhouette',
    'apothecary_bench', 'shop_stall', 'lymph_portal', 'spirit_vial', 'dropped_lantern', 'capsule_pill',
    'organ_skin', 'player', 'spirit_cefazolin', 'strep', 'pyogenes',
    'vfx_greatsword', 'vfx_aegis_shield', 'vfx_warhammer', 'vfx_rail_lance', 'vfx_drill_lance',
    'vfx_seraph_sword', 'vfx_abyss_thorn', 'vfx_emerald_chalice', 'vfx_star_arrow', 'vfx_crimson_star'
  ];

  // Organ region visual mood configurations (True Ender Lilies melancholic dark-gothic twilight palettes)
  const ORGAN_MOODS = {
    1: { key: 'skin',  organModel: 'organ_skin',  bg: 0x0b1220, fog: 0x0d1626, fogDens: 0.017, stoneTint: 0x3b485e, moonCol: 0xbcd8f5, rimCol: 0x7dd3fc, roseCol: 0x38bdf8, rayCol: 0x7dd3fc, sconceCol: 0xffb85c, pColor: 0xdbeeff, pMode: 'rain_petals' },
    2: { key: 'uri',   organModel: 'organ_uri',   bg: 0x091622, fog: 0x0b1b29, fogDens: 0.018, stoneTint: 0x324b5c, moonCol: 0xaee8f5, rimCol: 0x67e8f9, roseCol: 0x22d3ee, rayCol: 0x67e8f9, sconceCol: 0x67e8f9, pColor: 0x67e8f9, pMode: 'mist_drift' },
    3: { key: 'lung',  organModel: 'organ_lung',  bg: 0x07181f, fog: 0x091e26, fogDens: 0.019, stoneTint: 0x2b4a54, moonCol: 0x99e6da, rimCol: 0x2dd4bf, roseCol: 0x14b8a6, rayCol: 0x5eead4, sconceCol: 0x2dd4bf, pColor: 0x99f6e4, pMode: 'bubbles' },
    4: { key: 'cns',   organModel: 'organ_cns',   bg: 0x0d1026, fog: 0x10142e, fogDens: 0.017, stoneTint: 0x3c406b, moonCol: 0xc2ccff, rimCol: 0xa5b4fc, roseCol: 0x818cf8, rayCol: 0xa5b4fc, sconceCol: 0xa5b4fc, pColor: 0xc7d2fe, pMode: 'starlight' },
    5: { key: 'heart', organModel: 'organ_heart', bg: 0x1a0914, fog: 0x1f0b18, fogDens: 0.018, stoneTint: 0x522a3a, moonCol: 0xf5bccb, rimCol: 0xfb7185, roseCol: 0xe11d48, rayCol: 0xfb7185, sconceCol: 0xfb923c, pColor: 0xfb7185, pMode: 'embers' },
    6: { key: 'gi',    organModel: 'organ_gi',    bg: 0x120b21, fog: 0x160e28, fogDens: 0.018, stoneTint: 0x423359, moonCol: 0xdcc4f7, rimCol: 0xc084fc, roseCol: 0x9333ea, rayCol: 0xc084fc, sconceCol: 0xc084fc, pColor: 0xd8b4fe, pMode: 'spores' },
    7: { key: 'renal', organModel: 'organ_renal', bg: 0x0a1822, fog: 0x0c1d29, fogDens: 0.017, stoneTint: 0x344d5c, moonCol: 0xf5e5a4, rimCol: 0xfbbf24, roseCol: 0xf59e0b, rayCol: 0xfde68a, sconceCol: 0xfbbf24, pColor: 0xfef08a, pMode: 'water_spray' },
    8: { key: 'icu',   organModel: 'organ_icu',   bg: 0x17070f, fog: 0x1c0913, fogDens: 0.019, stoneTint: 0x4a2432, moonCol: 0xf2b3bf, rimCol: 0xfb7185, roseCol: 0xe11d48, rayCol: 0xfb7185, sconceCol: 0xf43f5e, pColor: 0xfda4af, pMode: 'ash_sparks' },
  };

  const state = {
    loader: null,
    cache: new Map(),
    pending: new Map(),
    ready: false,
    hdEnabled: true,
    use3DCharacters: true,
    composer: null,
    bloomPass: null,
    gradePass: null,
    moonLight: null,
    rimLight: null,
    hemiLight: null,
    frontFillLight: null,
    spellLights: [],
    stoneBumpTex: null,
    softParticleTex: null,
    petalTex: null,
    godRayMats: [],
    atmosPoints: null,
    atmosMeta: null,
    petalPoints: null,
    playerRig: null,
    playerFacingAngle: 0.28,
    currentRegionId: 1,
    activeDynamicLights: [],
  };

  // ---------------------------------------------------------------------------
  // 1. PROCEDURAL TEXTURES (Gothic Stone Bump, Soft Glow Sprite, White Lily Petal)
  // ---------------------------------------------------------------------------
  function buildStoneBumpTexture() {
    if (state.stoneBumpTex) return state.stoneBumpTex;
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#808080';
    g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) {
      const ox = (y / 32) % 2 === 0 ? 0 : 32;
      for (let x = -32; x < 256; x += 64) {
        const shade = 118 + ((x * 13 + y * 29) & 31);
        g.fillStyle = `rgb(${shade},${shade},${shade})`;
        g.fillRect(x + ox + 2, y + 2, 60, 28);
        g.strokeStyle = '#383838';
        g.lineWidth = 2;
        g.strokeRect(x + ox + 1, y + 1, 62, 30);
      }
    }
    for (let i = 0; i < 1800; i++) {
      const nx = (i * 73) % 256;
      const ny = (i * 139 + Math.floor(i / 7)) % 256;
      const v = (i % 2 === 0) ? 165 : 75;
      g.fillStyle = `rgba(${v},${v},${v},0.22)`;
      g.fillRect(nx, ny, 2, 2);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 2);
    state.stoneBumpTex = t;
    return t;
  }

  function buildSoftParticleTexture() {
    if (state.softParticleTex) return state.softParticleTex;
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.35, 'rgba(235,248,255,0.75)');
    gr.addColorStop(0.75, 'rgba(180,220,255,0.18)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c);
    state.softParticleTex = t;
    return t;
  }

  function buildPetalTexture() {
    if (state.petalTex) return state.petalTex;
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const g = c.getContext('2d');
    g.clearRect(0, 0, 64, 64);
    g.save();
    g.translate(32, 32);
    g.rotate(-0.4);
    const gr = g.createRadialGradient(0, -4, 2, 0, 0, 24);
    gr.addColorStop(0, 'rgba(255,255,255,0.98)');
    gr.addColorStop(0.6, 'rgba(224,242,254,0.85)');
    gr.addColorStop(1, 'rgba(186,230,253,0)');
    g.fillStyle = gr;
    g.beginPath();
    g.ellipse(0, 0, 11, 22, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
    const t = new THREE.CanvasTexture(c);
    state.petalTex = t;
    return t;
  }

  // ---------------------------------------------------------------------------
  // 2. ENDER LILIES PMREM GOTHIC ENVIRONMENT MAP & POST-PROCESSING
  // ---------------------------------------------------------------------------
  function buildGothicEnvMap(renderer) {
    if (!THREE.PMREMGenerator) return null;
    try {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envScene = new THREE.Scene();
      // Deep nocturnal cathedral ambient so metals & stonework keep moody contrast!
      envScene.background = new THREE.Color(0x0b1220);

      const topPanel = new THREE.Mesh(
        new THREE.PlaneGeometry(18, 18),
        new THREE.MeshBasicMaterial({ color: 0x3b587a, side: THREE.DoubleSide })
      );
      topPanel.position.set(0, 12, 0);
      topPanel.rotation.x = Math.PI / 2;
      envScene.add(topPanel);

      const frontPanel = new THREE.Mesh(
        new THREE.PlaneGeometry(18, 10),
        new THREE.MeshBasicMaterial({ color: 0x263850, side: THREE.DoubleSide })
      );
      frontPanel.position.set(0, 3, 14);
      envScene.add(frontPanel);

      const warmLanternPanel = new THREE.Mesh(
        new THREE.PlaneGeometry(7, 6),
        new THREE.MeshBasicMaterial({ color: 0x7a5724, side: THREE.DoubleSide })
      );
      warmLanternPanel.position.set(8, 2, 10);
      warmLanternPanel.lookAt(0, 0, 0);
      envScene.add(warmLanternPanel);

      const rimPanel = new THREE.Mesh(
        new THREE.PlaneGeometry(18, 10),
        new THREE.MeshBasicMaterial({ color: 0x2e587d, side: THREE.DoubleSide })
      );
      rimPanel.position.set(0, 5, -14);
      envScene.add(rimPanel);

      const rt = pmrem.fromScene(envScene, 0.04);
      pmrem.dispose();
      return rt.texture;
    } catch (e) {
      console.warn('[Requiem3D] PMREM envMap skipped:', e);
      return null;
    }
  }

  // Custom Ender Lilies Atmospheric Post-FX Shader:
  // Applies balanced ACES Filmic Tone Mapping + Linear->sRGB Gamma Correction + moody vignette & subtle tilt-shift.
  const EnderLiliesGradeShader = {
    uniforms: {
      tDiffuse:   { value: null },
      uVignette:  { value: 0.36 },
      uTiltBlur:  { value: 0.0009 },
      uExposure:  { value: 0.96 },
      uTint:      { value: null },
      uTime:      { value: 0.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D tDiffuse;
      uniform float uVignette;
      uniform float uTiltBlur;
      uniform float uExposure;
      uniform vec3 uTint;
      uniform float uTime;
      varying vec2 vUv;

      vec3 acesFilm(vec3 x) {
        const float a = 2.51;
        const float b = 0.03;
        const float c = 2.43;
        const float d = 0.59;
        const float e = 0.14;
        return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
      }

      void main() {
        float band = abs(vUv.y - 0.45);
        float blurAmt = smoothstep(0.28, 0.56, band) * uTiltBlur;
        vec3 col = texture2D(tDiffuse, vUv).rgb;
        if (blurAmt > 0.0001) {
          col = col * 0.52
              + texture2D(tDiffuse, vUv + vec2(blurAmt, 0.0)).rgb * 0.12
              + texture2D(tDiffuse, vUv - vec2(blurAmt, 0.0)).rgb * 0.12
              + texture2D(tDiffuse, vUv + vec2(0.0, blurAmt * 1.2)).rgb * 0.12
              + texture2D(tDiffuse, vUv - vec2(0.0, blurAmt * 1.2)).rgb * 0.12;
        }
        col = acesFilm(col * uExposure);
        col = pow(max(col, vec3(0.0)), vec3(1.0 / 2.2));

        // Subtle Ender Lilies melancholic split-tone (cool slate shadows, pale moonlit highlights)
        float lum = dot(col, vec3(0.299, 0.587, 0.114));
        vec3 shadowTint = mix(vec3(0.88, 0.93, 1.04), uTint, 0.14);
        vec3 highTint   = vec3(1.02, 1.00, 0.97);
        col *= mix(shadowTint, highTint, smoothstep(0.16, 0.78, lum));

        vec2 dv = (vUv - 0.5) * vec2(1.16, 1.06);
        float vig = 1.0 - smoothstep(0.36, 0.90, length(dv)) * uVignette;
        col *= vig;
        gl_FragColor = vec4(col, 1.0);
      }
    `
  };

  function setupLightingAndPostFX(renderer, scene, camera) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;

    const envTex = buildGothicEnvMap(renderer);
    if (envTex) scene.environment = envTex;

    scene.children.slice().forEach(ch => {
      if (ch.isHemisphereLight || ch.isDirectionalLight) scene.remove(ch);
    });

    // Balanced Ender Lilies twilight lighting: dark moody slate stone + crisp moonlit silhouettes
    state.hemiLight = new THREE.HemisphereLight(0x7ca2cc, 0x0c1322, 0.44);
    scene.add(state.hemiLight);

    state.moonLight = new THREE.DirectionalLight(0xc7e0ff, 0.88);
    state.moonLight.position.set(14, 24, 16);
    state.moonLight.castShadow = true;
    state.moonLight.shadow.mapSize.width = 1024;
    state.moonLight.shadow.mapSize.height = 1024;
    state.moonLight.shadow.camera.near = 2;
    state.moonLight.shadow.camera.far = 68;
    const d = 20;
    state.moonLight.shadow.camera.left = -d;
    state.moonLight.shadow.camera.right = d;
    state.moonLight.shadow.camera.top = d;
    state.moonLight.shadow.camera.bottom = -d;
    state.moonLight.shadow.bias = -0.0008;
    scene.add(state.moonLight);
    scene.add(state.moonLight.target);

    // Gentle front fill so the White Coat Pharmacist, bench, stall & bosses read with clear 3D form
    state.frontFillLight = new THREE.DirectionalLight(0x9ab8d8, 0.32);
    state.frontFillLight.position.set(-4, 6, 18);
    scene.add(state.frontFillLight);

    // Pale silver-blue back rim light separating silhouettes from cathedral mist
    state.rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.72);
    state.rimLight.position.set(-6, 13, -14);
    scene.add(state.rimLight);

    // Pooled dynamic impact lights for combat spells (capped so they never white-out the scene)
    state.spellLights = [];
    for (let i = 0; i < 3; i++) {
      const pl = new THREE.PointLight(0x7dd3fc, 0, 12, 2.0);
      pl.visible = false;
      scene.add(pl);
      state.spellLights.push({ light: pl, life: 0, maxLife: 0.3, peak: 1.6 });
    }

    if (THREE.EffectComposer && THREE.RenderPass && THREE.UnrealBloomPass && THREE.ShaderPass) {
      try {
        const w = renderer.domElement.width || window.innerWidth;
        const h = renderer.domElement.height || window.innerHeight;
        const comp = new THREE.EffectComposer(renderer);
        comp.addPass(new THREE.RenderPass(scene, camera));
        // Selective soft bloom: threshold 0.86 & gentle strength 0.28 so ONLY glowing lights/spells/rose window halo!
        const bloom = new THREE.UnrealBloomPass(new THREE.Vector2(w, h), 0.28, 0.45, 0.86);
        comp.addPass(bloom);
        const gradeSpec = {
          uniforms: THREE.UniformsUtils.clone(EnderLiliesGradeShader.uniforms),
          vertexShader: EnderLiliesGradeShader.vertexShader,
          fragmentShader: EnderLiliesGradeShader.fragmentShader
        };
        gradeSpec.uniforms.uTint.value = new THREE.Color(0x7dd3fc);
        const grade = new THREE.ShaderPass(gradeSpec);
        comp.addPass(grade);
        state.composer = comp;
        state.bloomPass = bloom;
        state.gradePass = grade;
      } catch (e) {
        console.warn('[Requiem3D] EffectComposer init fallback:', e);
        state.composer = null;
      }
    }
  }

  function resize(w, h) {
    if (state.composer) {
      state.composer.setSize(w, h);
      if (state.bloomPass && state.bloomPass.setSize) state.bloomPass.setSize(w, h);
    }
  }

  function renderFrame(renderer, scene, camera, camX, dt, ts) {
    // Keep moonlight shadow box centered on camera X so shadows stay crisp across 120 rooms!
    if (state.moonLight) {
      state.moonLight.position.set(camX + 10, 23, 13);
      state.moonLight.target.position.set(camX, 1, 0);
      state.moonLight.target.updateMatrixWorld();
    }
    // Animate volumetric god-rays
    for (let i = 0; i < state.godRayMats.length; i++) {
      state.godRayMats[i].uniforms.uTime.value = ts * 0.001;
    }
    // Update transient spell point lights
    for (let i = 0; i < state.spellLights.length; i++) {
      const sl = state.spellLights[i];
      if (sl.life > 0) {
        sl.life = Math.max(0, sl.life - dt);
        const a = sl.life / Math.max(0.01, sl.maxLife);
        sl.light.intensity = sl.peak * a * a;
        if (sl.life <= 0) sl.light.visible = false;
      }
    }
    // Render via EffectComposer if HD mode enabled, else fast direct render
    if (state.hdEnabled && state.composer) {
      if (state.gradePass) state.gradePass.uniforms.uTime.value = ts * 0.001;
      state.composer.render();
    } else {
      renderer.render(scene, camera);
    }
  }

  function flashSpellLight(x, y, hex, intensity = 2.0, duration = 0.30, dist = 11) {
    let slot = state.spellLights.find(s => s.life <= 0);
    if (!slot) slot = state.spellLights.reduce((a, b) => (a.life < b.life ? a : b));
    if (!slot) return;
    const clampedPeak = Math.min(2.2, intensity * 0.52);
    slot.light.color.setHex(hex);
    slot.light.position.set(x, y, 1.3);
    slot.light.distance = Math.min(13, dist);
    slot.light.intensity = clampedPeak;
    slot.light.visible = true;
    slot.peak = clampedPeak;
    slot.life = duration;
    slot.maxLife = duration;
  }

  // ---------------------------------------------------------------------------
  // 3. GLB MODEL LOADER & CACHE
  // ---------------------------------------------------------------------------
  function ensureLoader() {
    if (!state.loader && THREE.GLTFLoader) {
      state.loader = new THREE.GLTFLoader();
    }
    return state.loader;
  }

  function loadModel(key) {
    if (state.cache.has(key)) return Promise.resolve(state.cache.get(key));
    if (state.pending.has(key)) return state.pending.get(key);
    const url = MODEL_MANIFEST[key];
    const loader = ensureLoader();
    if (!url || !loader) return Promise.resolve(null);
    const p = new Promise(resolve => {
      loader.load(
        url,
        gltf => {
          const root = gltf.scene;
          const bump = buildStoneBumpTexture();
          root.traverse(obj => {
            if (obj.isMesh) {
              obj.castShadow = true;
              obj.receiveShadow = true;
              if (obj.material) {
                const m = obj.material;
                const n = (m.name || '').toLowerCase();
                if (m.envMapIntensity != null) m.envMapIntensity = 0.55;
                if (n.includes('stone') || n.includes('bridge') || n.includes('plat') || n.includes('arch')) {
                  m.bumpMap = bump;
                  m.bumpScale = 0.045;
                  m.roughness = Math.max(0.78, m.roughness || 0.85);
                } else if (n.includes('p_coat') || n.includes('p_hair')) {
                  if (m.emissive) {
                    m.emissive.copy(m.color);
                    m.emissiveIntensity = 0.06;
                  }
                } else if (n.includes('vfxobs')) {
                  m.emissiveIntensity = 1.6;
                }
                // Cap overly bright emissives from Blender so bloom stays selective & dreamy
                if (m.emissiveIntensity != null && m.emissiveIntensity > 1.8 && !n.includes('core') && !n.includes('glow')) {
                  m.emissiveIntensity = 1.6;
                }
              }
            }
          });
          state.cache.set(key, root);
          state.pending.delete(key);
          resolve(root);
        },
        undefined,
        err => {
          console.warn('[Requiem3D] GLB load failed:', key, err?.message || err);
          state.pending.delete(key);
          resolve(null);
        }
      );
    });
    state.pending.set(key, p);
    return p;
  }

  function cloneModel(key, cloneMaterials = false) {
    const base = state.cache.get(key);
    if (!base) return null;
    const cl = base.clone(true);
    if (cloneMaterials) {
      cl.traverse(obj => {
        if (obj.isMesh && obj.material) {
          obj.material = obj.material.clone();
        }
      });
    }
    return cl;
  }

  async function preloadCoreAndStreamRest(onProgress) {
    ensureLoader();
    if (!state.loader) {
      state.ready = false;
      return false;
    }
    let done = 0;
    const total = CORE_KEYS.length;
    const batchSize = 6;
    for (let i = 0; i < CORE_KEYS.length; i += batchSize) {
      const batch = CORE_KEYS.slice(i, i + batchSize);
      await Promise.all(batch.map(async k => {
        await loadModel(k);
        done++;
        if (onProgress) onProgress(done / total, k);
      }));
    }
    state.ready = state.cache.size > 0;
    const remaining = Object.keys(MODEL_MANIFEST).filter(k => !state.cache.has(k));
    (async () => {
      for (let i = 0; i < remaining.length; i += 6) {
        await Promise.all(remaining.slice(i, i + 6).map(loadModel));
      }
    })();
    return state.ready;
  }

  // ---------------------------------------------------------------------------
  // 4. VOLUMETRIC GOD-RAY SHADER & ENDER LILIES GOTHIC ROOM BUILDER
  // ---------------------------------------------------------------------------
  function createGodRayMesh(width, height, hexColor, opacity = 0.16) {
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: {
        uColor: { value: new THREE.Color(hexColor) },
        uOpacity: { value: opacity },
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          float horiz = sin(vUv.x * 3.14159265);
          horiz = pow(max(0.0, horiz), 1.9);
          float vert = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.14, vUv.y);
          float streak = 0.72 + 0.28 * sin(vUv.x * 16.0 + uTime * 0.45) * sin(vUv.y * 5.0 - uTime * 0.3);
          float a = horiz * vert * streak * uOpacity;
          gl_FragColor = vec4(uColor, a);
        }
      `
    });
    state.godRayMats.push(mat);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
    return mesh;
  }

  function buildGothicRoom(roomGroup, room, scene) {
    state.godRayMats = [];
    const regionId = room.regionId || 1;
    state.currentRegionId = regionId;
    const mood = ORGAN_MOODS[regionId] || ORGAN_MOODS[1];

    scene.background = new THREE.Color(mood.bg);
    scene.fog.color.setHex(mood.fog);
    scene.fog.density = mood.fogDens;
    if (state.moonLight) state.moonLight.color.setHex(mood.moonCol);
    if (state.rimLight) state.rimLight.color.setHex(mood.rimCol);
    if (state.gradePass) state.gradePass.uniforms.uTint.value.setHex(mood.rimCol);

    const ext = 24;
    const startX = -ext;
    const endX = room.width + ext;

    // 1) Modular Sculpted Gothic Stone Bridge Floor (tiles of width 8, top at Y=0)
    const hasBridge = state.cache.has('bridge_tile');
    if (hasBridge) {
      for (let x = startX; x <= endX; x += 8) {
        const tile = cloneModel('bridge_tile', false);
        tile.position.set(x + 4, 0, 0);
        roomGroup.add(tile);
      }
    } else {
      const totalW = room.width + ext * 2;
      const bridge = new THREE.Mesh(
        new THREE.BoxGeometry(totalW, 1.4, 4.8),
        new THREE.MeshStandardMaterial({ color: mood.stoneTint, roughness: 0.9, metalness: 0.06 })
      );
      bridge.position.set(room.width / 2, -0.7, 0);
      bridge.receiveShadow = true;
      roomGroup.add(bridge);
    }

    // 2) Background Gothic Cathedral Colonnade (Ribbed Pillars + Pointed Ogive Arches)
    const hasPillar = state.cache.has('gothic_pillar');
    const hasArch = state.cache.has('gothic_arch');
    const hasFg = state.cache.has('fg_silhouette');

    // Deep nocturnal gothic cathedral wall behind arches so stained glass & sconces contrast richly
    const backWall = new THREE.Mesh(
      new THREE.PlaneGeometry(room.width + ext * 2 + 20, 26),
      new THREE.MeshStandardMaterial({
        color: mood.bg, roughness: 0.96, metalness: 0.02,
        bumpMap: buildStoneBumpTexture(), bumpScale: 0.06
      })
    );
    backWall.position.set(room.width / 2, 10.0, -9.8);
    backWall.receiveShadow = true;
    roomGroup.add(backWall);

    let bayIdx = 0;
    let sconceCount = 0;
    for (let x = startX; x <= endX; x += 8, bayIdx++) {
      if (hasPillar) {
        const pil = cloneModel('gothic_pillar', false);
        pil.position.set(x, 0, -4.4);
        roomGroup.add(pil);
      }
      if (hasArch) {
        const arch = cloneModel('gothic_arch', false);
        arch.position.set(x + 4, 4.65, -4.4);
        roomGroup.add(arch);
      }
      // Subtle warm Gothic Wall-Sconce Light Pools (max 3 per room for moody pockets of candlelight)
      if (x >= 2 && x <= room.width - 2 && bayIdx % 3 === 0 && sconceCount < 3) {
        const scLight = new THREE.PointLight(mood.sconceCol || 0xffb85c, 0.72, 12, 2.0);
        scLight.position.set(x, 4.3, -2.9);
        roomGroup.add(scLight);
        sconceCount++;
      }
      // Organ-Specific Architectural Setpiece in alternating bays (away from Rose Window bays)
      if (bayIdx % 2 === 1 && x >= 0 && x <= room.width) {
        const orgKey = mood.organModel;
        const placeOrgan = (src) => {
          if (!src || state.currentRegionId !== regionId) return;
          const piece = src.clone(true);
          piece.position.set(x + 4, 0, -6.4);
          piece.scale.setScalar(1.0);
          roomGroup.add(piece);
        };
        if (state.cache.has(orgKey)) {
          placeOrgan(state.cache.get(orgKey));
        } else {
          loadModel(orgKey).then(placeOrgan);
        }
      }
      // Subtle Foreground Ender Lilies Gothic Framing Silhouettes (spaced wide so playfield stays clean)
      if (hasFg && bayIdx % 4 === 0 && Math.abs(x - 10) > 6) {
        const fg = cloneModel('fg_silhouette', false);
        fg.position.set(x + 1.5, -0.5, 4.5);
        fg.scale.set(bayIdx % 8 === 0 ? 0.85 : -0.85, 0.92, 0.85);
        roomGroup.add(fg);
      }
    }

    // 3) Stained-Glass Gothic Rose Windows + Diagonal Volumetric Moonlight God-Rays across visible bays!
    const rosePositions = [];
    for (let rx = 12; rx < room.width - 4; rx += 24) rosePositions.push(rx);
    if (!rosePositions.length) rosePositions.push(room.width * 0.5);

    const rayCol = room.bbbShield ? 0xa5b4fc : mood.rayCol;
    rosePositions.forEach((rx, idx) => {
      if (state.cache.has('rose_window')) {
        const rw = cloneModel('rose_window', true);
        rw.position.set(rx, 5.4, -7.9);
        rw.scale.setScalar(0.86);
        rw.traverse(o => {
          if (o.isMesh && o.material && o.material.name === 'StainedBlue') {
            const rc = room.bbbShield ? 0xa5b4fc : mood.roseCol;
            o.material.color.setHex(rc);
            o.material.emissive.setHex(rc);
            o.material.emissiveIntensity = 1.25;
          } else if (o.isMesh && o.material && o.material.name === 'StainedGold') {
            o.material.emissiveIntensity = 1.45;
          }
        });
        roomGroup.add(rw);
      }
      const ray1 = createGodRayMesh(5.8, 18, rayCol, idx === 0 ? 0.16 : 0.12);
      ray1.position.set(rx + 2.1, 4.8, -3.2);
      ray1.rotation.z = -0.34;
      roomGroup.add(ray1);
    });

    // 4) Ornate Gothic Floating Stone Platforms
    const hasPlat = state.cache.has('platform_stone');
    room.platforms.forEach(p => {
      if (hasPlat) {
        const pm = cloneModel('platform_stone', false);
        pm.position.set(p.x, p.y, 0);
        pm.scale.set(p.w / 4.0, 1, 1);
        roomGroup.add(pm);
      } else {
        const m = new THREE.Mesh(
          new THREE.BoxGeometry(p.w, 0.55, 2.8),
          new THREE.MeshStandardMaterial({ color: mood.stoneTint, roughness: 0.85 })
        );
        m.position.set(p.x, p.y - 0.27, 0);
        m.castShadow = true; m.receiveShadow = true;
        roomGroup.add(m);
      }
    });

    // Update organ-specific atmospheric particles
    applyAtmosphereForRegion(scene, regionId);
  }

  // ---------------------------------------------------------------------------
  // 5. ORGAN-SPECIFIC ATMOSPHERIC PARTICLES (Rain+Lily Petals, Bubbles, Embers, Spores, Ash)
  // ---------------------------------------------------------------------------
  function initAtmosphere(scene) {
    const softTex = buildSoftParticleTexture();
    const count = 320;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 56;
      pos[i * 3 + 1] = Math.random() * 19;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 14;
      vel[i * 3] = (Math.random() - 0.5) * 0.8;
      vel[i * 3 + 1] = 0.6 + Math.random() * 0.8;
      vel[i * 3 + 2] = Math.random() * Math.PI * 2;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xdbeafe, size: 0.24, map: softTex, transparent: true, opacity: 0.68,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    state.atmosPoints = new THREE.Points(geo, mat);
    state.atmosMeta = { count, vel, mode: 'rain_petals' };
    scene.add(state.atmosPoints);

    // Secondary Ender Lilies drifting pale white lily petals (especially visible in Skin/Sanctuary!)
    const pCount = 48;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 48;
      pPos[i * 3 + 1] = Math.random() * 16;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xffffff, size: 0.36, map: buildPetalTexture(), transparent: true, opacity: 0.72,
      depthWrite: false
    });
    state.petalPoints = new THREE.Points(pGeo, pMat);
    scene.add(state.petalPoints);
  }

  function applyAtmosphereForRegion(scene, regionId) {
    if (!state.atmosPoints) initAtmosphere(scene);
    const mood = ORGAN_MOODS[regionId] || ORGAN_MOODS[1];
    state.atmosMeta.mode = mood.pMode;
    state.atmosPoints.material.color.setHex(mood.pColor);
    state.atmosPoints.material.size = (mood.pMode === 'bubbles' || mood.pMode === 'spores') ? 0.34 : 0.24;
    if (state.petalPoints) {
      state.petalPoints.visible = (regionId === 1 || regionId === 4 || regionId === 7);
      state.petalPoints.material.color.setHex(regionId === 7 ? 0xfef08a : (regionId === 4 ? 0xc7d2fe : 0xffffff));
    }
  }

  function updateAtmosphere(camX, dt, ts) {
    if (!state.atmosPoints || !state.atmosMeta) return;
    const pos = state.atmosPoints.geometry.attributes.position.array;
    const vel = state.atmosMeta.vel;
    const mode = state.atmosMeta.mode;
    const t = ts * 0.001;
    for (let i = 0; i < state.atmosMeta.count; i++) {
      const ix = i * 3, ph = vel[ix + 2], spd = vel[ix + 1];
      if (mode === 'rain_petals' || mode === 'water_spray') {
        pos[ix] -= dt * (mode === 'water_spray' ? 1.1 : 2.2) * spd;
        pos[ix + 1] -= dt * (mode === 'water_spray' ? 6.5 : 10.5) * spd;
        if (pos[ix + 1] < 0) { pos[ix + 1] = 18; pos[ix] = camX + (Math.random() - 0.5) * 48; }
      } else if (mode === 'bubbles' || mode === 'embers' || mode === 'spores') {
        pos[ix] += Math.sin(t * 1.4 + ph) * dt * 0.9;
        pos[ix + 1] += dt * (mode === 'embers' ? 2.4 : 1.1) * spd;
        if (pos[ix + 1] > 18) { pos[ix + 1] = 0.2; pos[ix] = camX + (Math.random() - 0.5) * 48; }
      } else if (mode === 'ash_sparks') {
        pos[ix] += Math.sin(t * 1.8 + ph) * dt * 1.2 - dt * 0.6;
        pos[ix + 1] -= dt * 1.8 * spd;
        if (pos[ix + 1] < 0) { pos[ix + 1] = 18; pos[ix] = camX + (Math.random() - 0.5) * 48; }
      } else {
        // mist_drift / starlight
        pos[ix] += (Math.sin(t * 0.8 + ph) * 0.7 - 0.4) * dt;
        pos[ix + 1] += Math.cos(t * 0.6 + ph) * 0.35 * dt;
        if (Math.abs(pos[ix] - camX) > 28) pos[ix] = camX + (Math.random() - 0.5) * 44;
      }
    }
    state.atmosPoints.geometry.attributes.position.needsUpdate = true;

    if (state.petalPoints && state.petalPoints.visible) {
      const pp = state.petalPoints.geometry.attributes.position.array;
      for (let i = 0; i < 48; i++) {
        pp[i * 3] += (Math.sin(t * 1.3 + i) * 1.1 - 0.75) * dt;
        pp[i * 3 + 1] -= (1.05 + (i % 4) * 0.22) * dt;
        if (pp[i * 3 + 1] < 0) { pp[i * 3 + 1] = 15 + Math.random() * 3; pp[i * 3] = camX + (Math.random() - 0.5) * 42; }
      }
      state.petalPoints.geometry.attributes.position.needsUpdate = true;
    }
  }

  // ---------------------------------------------------------------------------
  // 6. HERO 3D PROPS BUILDERS (Bench, Shop, Lymph Portal, Spirit Vial)
  // ---------------------------------------------------------------------------
  function buildApothecaryBench3D(x) {
    const grp = new THREE.Group();
    const model = cloneModel('apothecary_bench', false);
    if (model) {
      grp.add(model);
      const lamp = new THREE.PointLight(0xfde68a, 1.85, 11.5, 1.7);
      lamp.position.set(1.32, 2.72, 0.45);
      grp.add(lamp);
      grp.userData.lampLight = lamp;
    }
    grp.position.set(x, 0, -0.42);
    return model ? grp : null;
  }

  function buildShopStall3D(x) {
    const grp = new THREE.Group();
    const model = cloneModel('shop_stall', false);
    if (!model) return null;
    grp.add(model);
    const light = new THREE.PointLight(0x34d399, 1.45, 9.5, 1.7);
    light.position.set(0, 2.15, 0.9);
    grp.add(light);
    grp.position.set(x, 0, -1.18);
    return grp;
  }

  function buildLymphPortal3D(nodeMeta, isLit) {
    const model = cloneModel('lymph_portal', true);
    if (!model) return null;
    const grp = new THREE.Group();
    grp.add(model);

    const core = model.getObjectByName('CoreCrystal');
    const ring1 = model.getObjectByName('OrbitRing1');
    const ring2 = model.getObjectByName('OrbitRing2');
    const vesselArch = model.getObjectByName('VesselArch');

    const applyLit = (lit) => {
      model.traverse(o => {
        if (!o.isMesh || !o.material) return;
        const mn = o.material.name || '';
        if (mn === 'LymphVessel') {
          o.material.color.setHex(lit ? 0x14b8a6 : 0x334155);
          o.material.emissive.setHex(lit ? 0x0d9488 : 0x000000);
          o.material.emissiveIntensity = lit ? 1.4 : 0;
        } else if (mn === 'LymphCore') {
          o.material.color.setHex(lit ? 0x5eead4 : 0x475569);
          o.material.emissive.setHex(lit ? 0x2dd4bf : 0x000000);
          o.material.emissiveIntensity = lit ? 3.4 : 0.1;
        } else if (mn === 'LymphRing') {
          o.material.color.setHex(lit ? 0x99f6e4 : 0x334155);
          o.material.emissive.setHex(lit ? 0x2dd4bf : 0x000000);
          o.material.emissiveIntensity = lit ? 2.4 : 0;
        }
      });
    };
    applyLit(isLit);

    const streamPlane = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.25, 3.8, 18, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0x2dd4bf, transparent: true, opacity: isLit ? 0.18 : 0.0,
        side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending
      })
    );
    streamPlane.position.set(0, 2.05, 0);
    grp.add(streamPlane);

    const light = new THREE.PointLight(isLit ? 0x2dd4bf : 0x334155, isLit ? 2.2 : 0.25, 11, 1.7);
    light.position.set(0, 2.25, 0.9);
    grp.add(light);

    grp.position.set(nodeMeta.x, 0, -0.58);
    return { grp, core, ring1, ring2, streamPlane, light, vesselArch, applyLit };
  }

  function buildSpiritVial3D(hexColor) {
    const m = cloneModel('spirit_vial', true);
    if (!m) return null;
    m.traverse(o => {
      if (!o.isMesh || !o.material) return;
      if (o.material.name === 'VialGlass' || o.material.name === 'VialEssence') {
        o.material.color.setHex(hexColor);
        o.material.emissive.setHex(hexColor);
        o.material.emissiveIntensity = o.material.name === 'VialEssence' ? 4.2 : 2.2;
      }
    });
    m.scale.setScalar(1.05);
    return m;
  }

  // ---------------------------------------------------------------------------
  // 7. ARTICULATED 3D PROTAGONIST RIG (White Coat Pharmacist — Zero PNGs Needed!)
  // ---------------------------------------------------------------------------
  function buildPlayerRig3D(scene) {
    const model = cloneModel('player', true);
    if (!model) return null;
    const wrapper = new THREE.Group();
    wrapper.add(model);
    scene.add(wrapper);

    const parts = {
      wrapper,
      model,
      body:   model.getObjectByName('BodyPivot'),
      head:   model.getObjectByName('HeadPivot'),
      hair:   model.getObjectByName('HairPivot'),
      cape:   model.getObjectByName('CapePivot'),
      coat:   model.getObjectByName('CoatPivot'),
      armL:   model.getObjectByName('ArmLPivot'),
      armR:   model.getObjectByName('ArmRPivot'),
      lant:   model.getObjectByName('LanternPivot'),
      legL:   model.getObjectByName('LegLPivot'),
      legR:   model.getObjectByName('LegRPivot'),
      basePos: {}
    };
    ['body', 'head', 'hair', 'cape', 'coat', 'armL', 'armR', 'lant', 'legL', 'legR'].forEach(k => {
      if (parts[k]) parts.basePos[k] = parts[k].position.clone();
    });
    state.playerRig = parts;
    return parts;
  }

  function updatePlayerRig(player, lymphWarp, dt, ts) {
    const rig = state.playerRig;
    if (!rig) return false;
    const t = ts * 0.001;

    // Smooth 3/4 facing toward camera (+Z) so both left & right showcase face, white coat, and lantern!
    const targetYaw = player.facing >= 0 ? 0.26 : (Math.PI - 0.26);
    state.playerFacingAngle += (targetYaw - state.playerFacingAngle) * Math.min(1, dt * 18);
    rig.model.rotation.y = state.playerFacingAngle;

    // Reset base pose offsets
    const { body, head, hair, cape, coat, armL, armR, lant, legL, legR, basePos } = rig;
    if (body && basePos.body) body.position.copy(basePos.body);
    if (body) body.rotation.set(0, 0, 0);
    if (head) head.rotation.set(0, 0, 0);
    if (hair) hair.rotation.set(0, 0, 0);
    if (cape) cape.rotation.set(0, 0, 0);
    if (coat) coat.rotation.set(0, 0, 0);
    if (armL) armL.rotation.set(0, 0, 0);
    if (armR) armR.rotation.set(0, 0, 0);
    if (lant) lant.rotation.set(0, 0, 0);
    if (legL) legL.rotation.set(0, 0, 0);
    if (legR) legR.rotation.set(0, 0, 0);

    rig.wrapper.position.set(player.x, player.y, player.isResting ? -0.18 : 0.2);
    rig.wrapper.rotation.set(0, 0, 0);
    rig.wrapper.scale.set(1.05, 1.05, 1.05);

    if (player.isDead) {
      // Dramatic collapse onto stone floor
      const fallU = Math.min(1, (player.deathTimer || 0) * 3.2);
      rig.wrapper.rotation.z = player.facing * (Math.PI * 0.48) * fallU;
      rig.wrapper.position.y = player.y + 0.28 * fallU;
      if (head) head.rotation.z = -0.35 * fallU;
      if (armR) armR.rotation.z = 0.8 * fallU;
      if (lant) lant.visible = false;
    } else {
      if (lant) lant.visible = true;
      if (player.isResting) {
        // Seated peacefully on gothic oak bench, facing camera slightly, legs swinging gently!
        rig.model.rotation.y = 0.95;
        rig.wrapper.position.y = player.y - 0.14;
        if (body && basePos.body) body.position.y = basePos.body.y - 0.12 + Math.sin(t * 2.1) * 0.015;
        if (legL) legL.rotation.z = 1.32 + Math.sin(t * 1.7) * 0.12;
        if (legR) legR.rotation.z = 1.32 - Math.sin(t * 1.7) * 0.12;
        if (head) { head.rotation.z = Math.sin(t * 1.1) * 0.08 - 0.06; head.rotation.x = Math.sin(t * 0.9) * 0.05; }
        if (armR) armR.rotation.z = -0.25;
        if (lant) lant.rotation.z = Math.sin(t * 1.6) * 0.08;
        if (cape) cape.rotation.z = 0.18;
      } else if (lymphWarp.active) {
        // Carried weightlessly in lymphatic current
        rig.wrapper.rotation.z = -0.26;
        if (cape) cape.rotation.z = 0.55 + Math.sin(t * 14) * 0.12;
        if (hair) hair.rotation.z = 0.5 + Math.sin(t * 16) * 0.14;
        if (legL) legL.rotation.z = -0.4;
        if (legR) legR.rotation.z = -0.2;
      } else if (player.dashTimer > 0) {
        // Aerodynamic Ender Lilies dash lean + streaming silver hair & white cape
        if (body) body.rotation.z = -0.38;
        if (cape) cape.rotation.z = 0.72 + Math.sin(t * 26) * 0.1;
        if (hair) hair.rotation.z = 0.65 + Math.sin(t * 28) * 0.1;
        if (legL) legL.rotation.z = -0.68;
        if (legR) legR.rotation.z = 0.55;
        if (armR) armR.rotation.z = -0.5;
        if (armL) armL.rotation.z = -0.75;
      } else if (!player.grounded) {
        // Jumping / Air-hovering
        const rising = player.vy > 0.5;
        if (body) body.rotation.z = rising ? -0.1 : 0.06;
        if (legL) legL.rotation.z = rising ? 0.45 : -0.22;
        if (legR) legR.rotation.z = rising ? -0.35 : 0.25;
        if (cape) cape.rotation.z = rising ? 0.42 : 0.62 + Math.sin(t * 12) * 0.08;
        if (hair) hair.rotation.z = rising ? 0.35 : 0.55 + Math.sin(t * 14) * 0.08;
        if (armR) armR.rotation.z = 0.25;
      } else if (Math.abs(player.vx) > 0.5) {
        // Brisk running stride
        const cyc = t * 13.5;
        const swing = Math.sin(cyc);
        if (body && basePos.body) {
          body.position.y = basePos.body.y + Math.abs(Math.cos(cyc)) * 0.08;
          body.rotation.z = -0.14;
        }
        if (legL) legL.rotation.z = swing * 0.68;
        if (legR) legR.rotation.z = -swing * 0.68;
        if (armL) armL.rotation.z = -swing * 0.48;
        if (armR) armR.rotation.z = 0.18 + swing * 0.18;
        if (lant) lant.rotation.z = -0.18 - swing * 0.22;
        if (cape) cape.rotation.z = 0.38 + Math.sin(cyc * 1.0) * 0.12;
        if (hair) hair.rotation.z = 0.32 + Math.cos(cyc * 1.0) * 0.10;
      } else {
        // Melancholic gothic idle breathing
        if (body && basePos.body) body.position.y = basePos.body.y + Math.sin(t * 2.6) * 0.025;
        if (cape) cape.rotation.z = 0.06 + Math.sin(t * 2.2) * 0.05;
        if (hair) hair.rotation.z = 0.04 + Math.sin(t * 2.0 + 0.5) * 0.04;
        if (lant) lant.rotation.z = Math.sin(t * 2.4) * 0.09;
      }

      // Overlay summoning/attack gesture (Lily raising lantern hand!) or parry / heal
      if (player.attackAnim > 0 && armR) {
        const u = Math.sin(Math.min(1, player.attackAnim / 0.28) * Math.PI);
        armR.rotation.z += u * 0.85;
        if (body) body.rotation.z -= u * 0.12;
      } else if (player.parryTimer > 0 && armR && armL) {
        armR.rotation.z = 0.95;
        armL.rotation.z = 0.75;
      } else if (player.healTimer > 0 && armL) {
        armL.rotation.z = 1.15;
        if (head) head.rotation.z = 0.22;
      }
    }

    // Invulnerability blink feedback
    const blinkDim = (!player.isDead && !lymphWarp.active && player.invuln > 0 && Math.sin(ts * 0.04) > 0);
    rig.wrapper.visible = !blinkDim;
    return true;
  }

  // ---------------------------------------------------------------------------
  // 8. 3D ENEMIES & BOSSES FACTORY + REAL-TIME ANIMATOR
  // ---------------------------------------------------------------------------
  function createEnemyMesh3D(type, meta) {
    const container = new THREE.Group();
    container.userData.is3DEnemy = true;
    container.userData.enemyType = type;

    const attachModel = (src) => {
      if (!src) return;
      while (container.children.length) container.remove(container.children[0]);
      const model = src.clone(true);
      const mats = [];
      model.traverse(o => {
        if (o.isMesh && o.material) {
          o.material = o.material.clone();
          o.userData._origEmissive = o.material.emissive ? o.material.emissive.getHex() : 0;
          o.userData._origEmissiveInt = o.material.emissiveIntensity != null ? o.material.emissiveIntensity : 0;
          o.userData._origOpacity = o.material.opacity != null ? o.material.opacity : 1;
          mats.push(o);
        }
      });
      // Normalize scale cleanly to meta.h
      const box = new THREE.Box3().setFromObject(model);
      const curH = Math.max(0.5, box.max.y - box.min.y);
      const targetH = meta.isBoss ? meta.h * 1.08 : meta.h * 0.98;
      const sc = targetH / curH;
      model.scale.setScalar(sc);
      model.position.y = -box.min.y * sc;
      container.add(model);
      container.userData.model = model;
      container.userData.meshes = mats;
      container.userData.wingL = model.getObjectByName('WingPivot_-1');
      container.userData.wingR = model.getObjectByName('WingPivot_1');
    };

    if (state.cache.has(type)) {
      attachModel(state.cache.get(type));
    } else {
      loadModel(type).then(attachModel);
    }
    return container;
  }

  function updateEnemyRig(e, dt, ts) {
    if (!e.mesh || !e.mesh.userData || !e.mesh.userData.is3DEnemy) return false;
    const t = ts * 0.001 + (e.x * 0.37);
    const model = e.mesh.userData.model;

    // Position feet on ground e.y
    e.mesh.position.set(e.x, e.y, 0.1);
    // Smooth 3/4 facing toward player
    const targetYaw = e.facing >= 0 ? 0.28 : (Math.PI - 0.28);
    if (e._yaw == null) e._yaw = targetYaw;
    e._yaw += (targetYaw - e._yaw) * Math.min(1, dt * 12);
    e.mesh.rotation.y = e._yaw;

    if (model) {
      // Breathing / hover / attack telegraph squash & lunge
      let bobY = Math.sin(t * (e.isBoss ? 2.6 : 3.6)) * (e.isBoss ? 0.08 : 0.06);
      let tiltZ = 0;
      if (e.state === 'windup') {
        tiltZ = 0.22; // Pull back before striking!
        bobY -= 0.08;
      } else if (e.state === 'acting') {
        tiltZ = -0.26; // Lunge forward!
      } else if (e.stunTimer > 0) {
        tiltZ = 0.32 + Math.sin(t * 28) * 0.08;
      }
      model.rotation.z = tiltZ;
      model.position.y = Math.max(0, bobY);

      // Wing flapping for flying mobs/bosses (haemo, hib_boss)
      if (e.mesh.userData.wingL && e.mesh.userData.wingR) {
        const flap = Math.sin(t * 16) * 0.45;
        e.mesh.userData.wingL.rotation.x = flap;
        e.mesh.userData.wingR.rotation.x = -flap;
      }
    }

    // Hit flash + windup telegraph glow + stealth alpha
    const meshes = e.mesh.userData.meshes || [];
    const flashing = e.flashTimer > 0;
    const winding = e.state === 'windup';
    const teleCol = (e.telegraph && e.telegraph.type === 'red') ? 0xf43f5e : 0x5eead4;
    for (let i = 0; i < meshes.length; i++) {
      const m = meshes[i];
      const mat = m.material;
      if (flashing) {
        mat.emissive.setHex(0xffffff);
        mat.emissiveIntensity = 1.85;
      } else if (winding) {
        mat.emissive.setHex(teleCol);
        mat.emissiveIntensity = 0.65 + Math.sin(ts * 0.03) * 0.35;
      } else {
        mat.emissive.setHex(m.userData._origEmissive);
        mat.emissiveIntensity = m.userData._origEmissiveInt;
      }
      if (e.stealth) {
        mat.transparent = true;
        mat.opacity = e.revealed ? m.userData._origOpacity : 0.22;
      }
    }
    return true;
  }

  // ---------------------------------------------------------------------------
  // 9. ETHEREAL 3D ANTIBIOTIC SPIRIT SUMMON + CUSTOM GLSL SLASH & RUNE SHADERS
  // ---------------------------------------------------------------------------
  function spawnSpirit3D(fxGroup, activeSpirits, spiritKey, opts) {
    const src = state.cache.get(spiritKey);
    if (!src) {
      loadModel(spiritKey);
      return null;
    }
    const model = src.clone(true);
    const meshes = [];
    model.traverse(o => {
      if (o.isMesh && o.material) {
        o.material = o.material.clone();
        o.material.transparent = true;
        o.material.depthWrite = false;
        o.userData._origOp = o.material.opacity != null ? o.material.opacity : 0.88;
        o.castShadow = false;
        meshes.push(o);
      }
    });
    const grp = new THREE.Group();
    grp.add(model);
    const facing = opts.facing || 1;
    const sc = (opts.size || 2.9) / 2.6;
    grp.scale.setScalar(sc);
    grp.rotation.y = facing >= 0 ? 0.26 : (Math.PI - 0.26);
    grp.position.set(opts.x, opts.y - 1.15 * sc, opts.z || 0.36);

    // Subtle Ender Lilies summoning aura ring behind the spirit
    const ringHex = opts.hex || 0x7dd3fc;
    const glyph = new THREE.Mesh(
      new THREE.RingGeometry(0.65, 0.82, 24),
      new THREE.MeshBasicMaterial({
        color: ringHex, transparent: true, opacity: 0.72, side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending, depthWrite: false
      })
    );
    glyph.position.set(0, 1.3, -0.3);
    grp.add(glyph);

    fxGroup.add(grp);
    flashSpellLight(opts.x, opts.y, ringHex, 2.8, Math.min(0.45, opts.life || 0.45), 11);

    const sp = {
      mesh: grp,
      is3DSpirit: true,
      spiritMeshes: meshes,
      glyph,
      life: opts.life || 0.48,
      maxLife: opts.life || 0.48,
      vx: opts.vx || 0,
      vy: opts.vy || 0,
      onUpdate: opts.onUpdate || null,
      data: opts.data || {}
    };
    activeSpirits.push(sp);
    return sp;
  }

  // Custom curved tapered Ender Lilies glowing slash-arc shader (looks 10x sleeker than flat Torus!)
  function createSlashRibbon(radius, thickness, arcAngle, hexCore, hexEdge) {
    const geo = new THREE.RingGeometry(Math.max(0.1, radius - thickness), radius, 32, 1, 0, arcAngle);
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: {
        uCore: { value: new THREE.Color(hexCore) },
        uEdge: { value: new THREE.Color(hexEdge) },
        uAlpha: { value: 1.0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
      `,
      fragmentShader: `
        uniform vec3 uCore;
        uniform vec3 uEdge;
        uniform float uAlpha;
        varying vec2 vUv;
        void main() {
          // Taper cleanly along sweep (vUv.x) and sharpen leading blade edge (vUv.y)
          float sweep = pow(sin(vUv.x * 3.14159265), 0.75);
          float edge = smoothstep(0.0, 0.72, vUv.y) * smoothstep(1.0, 0.86, vUv.y);
          float hotCore = smoothstep(0.62, 0.92, vUv.y) * sweep;
          vec3 col = mix(uEdge, uCore, hotCore) * (1.25 + hotCore * 1.1);
          gl_FragColor = vec4(col, sweep * edge * uAlpha);
        }
      `
    });
    const m = new THREE.Mesh(geo, mat);
    m.userData.isShaderFade = true;
    return m;
  }

  // Custom glowing Gothic Magic Rune Circle (ground or sky halo)
  function createRuneCircle(radius, hexOuter, hexInner) {
    const grp = new THREE.Group();
    const mkMat = (hex, op) => new THREE.MeshBasicMaterial({
      color: hex, transparent: true, opacity: op, side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const r1 = new THREE.Mesh(new THREE.RingGeometry(radius * 0.88, radius, 36), mkMat(hexOuter, 0.9));
    const r2 = new THREE.Mesh(new THREE.RingGeometry(radius * 0.62, radius * 0.68, 6), mkMat(hexInner, 0.82));
    const r3 = new THREE.Mesh(new THREE.RingGeometry(radius * 0.62, radius * 0.68, 6), mkMat(hexInner, 0.82));
    r3.rotation.z = Math.PI / 6;
    const r4 = new THREE.Mesh(new THREE.RingGeometry(radius * 0.25, radius * 0.34, 24), mkMat(0xffffff, 0.75));
    grp.add(r1, r2, r3, r4);
    return grp;
  }

  function cloneVfxWeapon(key, scale = 1.0, tintHex = null) {
    const m = cloneModel(key, tintHex != null);
    if (!m) return null;
    m.scale.setScalar(scale);
    if (tintHex != null) {
      m.traverse(o => {
        if (o.isMesh && o.material && o.material.emissive) {
          o.material.emissive.setHex(tintHex);
        }
      });
    }
    return m;
  }

  function createGlowParticleMesh(hex, size = 0.36) {
    const mat = new THREE.SpriteMaterial({
      map: buildSoftParticleTexture(),
      color: hex,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const s = new THREE.Sprite(mat);
    s.scale.set(size, size, 1);
    return s;
  }

  function toggleHDMode() {
    state.hdEnabled = !state.hdEnabled;
    return state.hdEnabled;
  }

  global.REQUIEM_3D = {
    state,
    ORGAN_MOODS,
    MODEL_MANIFEST,
    setupLightingAndPostFX,
    resize,
    renderFrame,
    flashSpellLight,
    loadModel,
    cloneModel,
    preloadCoreAndStreamRest,
    buildGothicRoom,
    initAtmosphere,
    updateAtmosphere,
    buildApothecaryBench3D,
    buildShopStall3D,
    buildLymphPortal3D,
    buildSpiritVial3D,
    buildPlayerRig3D,
    updatePlayerRig,
    createEnemyMesh3D,
    updateEnemyRig,
    spawnSpirit3D,
    createSlashRibbon,
    createRuneCircle,
    cloneVfxWeapon,
    createGlowParticleMesh,
    toggleHDMode,
  };
})(typeof window !== 'undefined' ? window : globalThis);
