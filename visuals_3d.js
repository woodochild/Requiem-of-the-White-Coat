// =============================================================================
// 《白袍鎮魂曲：抗菌譜探險》 模組三：Ender Lilies 繪本風 HD-2D 視覺引擎 (visuals_3d.js)
// 專為原創手繪水彩 2D PNG 角色設計：
//   • 8 大器官專屬手繪哥德聖殿壁畫（多層 2.5D 視差捲動 + 層次景深迷霧）
//   • 手繪青苔石板橋與浮空平台（自動生成 Sobel 法線貼圖，承接即時提燈與法術火光）
//   • 手繪聖殿互動物件（白百合長椅路燈、藥局攤位、淋巴水晶祭壇）＋ 動態閃爍點光源
//   • 體積月光光束 Shader、8 區專屬環境粒子（雨絲白百合花瓣/氣泡/火星/孢子）
//   • 選擇性 UnrealBloom + ACES 電影色調與 sRGB 色彩還原後製
//   • 精靈召喚幽魂殘影、GLSL 漸層月弧斬擊光帶、哥德六芒星法陣
// =============================================================================
(function (global) {
  'use strict';

  const BG_URLS = {
    1: './assets/bg/bg_skin.jpg',
    2: './assets/bg/bg_uri.jpg',
    3: './assets/bg/bg_lung.jpg',
    4: './assets/bg/bg_cns.jpg',
    5: './assets/bg/bg_heart.jpg',
    6: './assets/bg/bg_gi.jpg',
    7: './assets/bg/bg_renal.jpg',
    8: './assets/bg/bg_icu.jpg',
  };

  const ENV_URLS = {
    cobble: './assets/env/cobble_albedo.jpg',
    bench: './assets/props/bench.png',
    shop: './assets/props/shop.png',
    lymph: './assets/props/lymph_portal.png',
  };

  // Organ region atmospheric moods (balanced for painterly artwork + Ender Lilies atmosphere)
  const ORGAN_MOODS = {
    1: { key: 'skin',  bg: 0x0b1220, fog: 0x0d1628, fogDens: 0.011, muralTint: 0xd0ddef, stoneTint: 0x9aa8bc, moonCol: 0xd6e8ff, rimCol: 0x7dd3fc, rayCol: 0x93c5fd, sconceCol: 0xffc66d, mistCol: 0x16243b, pColor: 0xe0f2fe, pMode: 'rain_petals' },
    2: { key: 'uri',   bg: 0x091622, fog: 0x0c1d2b, fogDens: 0.012, muralTint: 0xcbe5ee, stoneTint: 0x8eaeb8, moonCol: 0xc2effa, rimCol: 0x67e8f9, rayCol: 0x67e8f9, sconceCol: 0x7dd3fc, mistCol: 0x122b3b, pColor: 0x67e8f9, pMode: 'mist_drift' },
    3: { key: 'lung',  bg: 0x07181f, fog: 0x0a2129, fogDens: 0.013, muralTint: 0xc2e6e0, stoneTint: 0x84a8a4, moonCol: 0xbef2e8, rimCol: 0x2dd4bf, rayCol: 0x5eead4, sconceCol: 0x5eead4, mistCol: 0x0f2f35, pColor: 0x99f6e4, pMode: 'bubbles' },
    4: { key: 'cns',   bg: 0x0d1026, fog: 0x121636, fogDens: 0.011, muralTint: 0xcfd4f5, stoneTint: 0x9296bc, moonCol: 0xd5ddff, rimCol: 0xa5b4fc, rayCol: 0xa5b4fc, sconceCol: 0xa5b4fc, mistCol: 0x1a1f45, pColor: 0xc7d2fe, pMode: 'starlight' },
    5: { key: 'heart', bg: 0x1a0914, fog: 0x240c1a, fogDens: 0.012, muralTint: 0xe6c8d2, stoneTint: 0xb28996, moonCol: 0xfad2de, rimCol: 0xfb7185, rayCol: 0xfb7185, sconceCol: 0xfb923c, mistCol: 0x331222, pColor: 0xfb7185, pMode: 'embers' },
    6: { key: 'gi',    bg: 0x120b21, fog: 0x1a102f, fogDens: 0.012, muralTint: 0xd8c8ec, stoneTint: 0x9c8cb4, moonCol: 0xe4d2fb, rimCol: 0xc084fc, rayCol: 0xc084fc, sconceCol: 0xd8b4fe, mistCol: 0x261742, pColor: 0xd8b4fe, pMode: 'spores' },
    7: { key: 'renal', bg: 0x0a1822, fog: 0x0f222e, fogDens: 0.011, muralTint: 0xdbe0d4, stoneTint: 0x98aab2, moonCol: 0xfbf0c4, rimCol: 0xfbbf24, rayCol: 0xfde68a, sconceCol: 0xfbbf24, mistCol: 0x162d38, pColor: 0xfef08a, pMode: 'water_spray' },
    8: { key: 'icu',   bg: 0x17070f, fog: 0x210a15, fogDens: 0.013, muralTint: 0xe2c2ca, stoneTint: 0xa4808a, moonCol: 0xf8c8d2, rimCol: 0xfb7185, rayCol: 0xfb7185, sconceCol: 0xf43f5e, mistCol: 0x2e0f1c, pColor: 0xfda4af, pMode: 'ash_sparks' },
  };

  const state = {
    texLoader: null,
    texCache: new Map(),
    normalCache: new Map(),
    ready: false,
    hdEnabled: true,
    use3DCharacters: false, // Always use the user's gorgeous hand-painted 2D PNGs!
    composer: null,
    bloomPass: null,
    gradePass: null,
    moonLight: null,
    rimLight: null,
    hemiLight: null,
    frontFillLight: null,
    spellLights: [],
    softParticleTex: null,
    petalTex: null,
    mistGradTex: null,
    godRayMats: [],
    parallaxLayers: [],
    flickerLights: [],
    atmosPoints: null,
    atmosMeta: null,
    petalPoints: null,
    playerRig: null,
    currentRegionId: 1,
    currentRoomWidth: 36,
  };

  // ---------------------------------------------------------------------------
  // 1. TEXTURE LOADER + AUTOMATIC SOBEL NORMAL MAP GENERATOR (256x256)
  // ---------------------------------------------------------------------------
  function ensureTexLoader() {
    if (!state.texLoader) {
      state.texLoader = new THREE.TextureLoader();
    }
    return state.texLoader;
  }

  function generateNormalFromImage(img, strength = 2.6, size = 256, repeatX = 1, repeatY = 1) {
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, size, size);
    const sd = ctx.getImageData(0, 0, size, size).data;
    const out = document.createElement('canvas');
    out.width = size; out.height = size;
    const octx = out.getContext('2d');
    const od = octx.createImageData(size, size);

    const lum = (x, y) => {
      const cx = (x + size) % size;
      const cy = (y + size) % size;
      const i = (cy * size + cx) * 4;
      return ((sd[i] * 0.299 + sd[i + 1] * 0.587 + sd[i + 2] * 0.114) / 255) * (sd[i + 3] / 255);
    };

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        // 3x3 Sobel kernel for clean smooth painterly relief
        const tl = lum(x - 1, y - 1), t = lum(x, y - 1), tr = lum(x + 1, y - 1);
        const l  = lum(x - 1, y),                        r  = lum(x + 1, y);
        const bl = lum(x - 1, y + 1), b = lum(x, y + 1), br = lum(x + 1, y + 1);
        const gx = (tr + 2 * r + br) - (tl + 2 * l + bl);
        const gy = (bl + 2 * b + br) - (tl + 2 * t + tr);
        const nx = -gx * strength;
        const ny = gy * strength;
        const nz = 1.0;
        const inv = 1.0 / Math.hypot(nx, ny, nz);
        const i = (y * size + x) * 4;
        od.data[i]     = Math.round((nx * inv * 0.5 + 0.5) * 255);
        od.data[i + 1] = Math.round((ny * inv * 0.5 + 0.5) * 255);
        od.data[i + 2] = Math.round((nz * inv * 0.5 + 0.5) * 255);
        od.data[i + 3] = 255;
      }
    }
    octx.putImageData(od, 0, 0);
    const nt = new THREE.CanvasTexture(out);
    nt.encoding = THREE.LinearEncoding;
    nt.minFilter = THREE.LinearMipmapLinearFilter;
    nt.magFilter = THREE.LinearFilter;
    if (repeatX > 1 || repeatY > 1) {
      nt.wrapS = nt.wrapT = THREE.RepeatWrapping;
      nt.repeat.set(repeatX, repeatY);
    }
    return nt;
  }

  function loadPainterlyTexture(key, url, opts = {}) {
    if (state.texCache.has(key)) return Promise.resolve(state.texCache.get(key));
    const loader = ensureTexLoader();
    return new Promise(resolve => {
      loader.load(
        url,
        tex => {
          tex.encoding = THREE.sRGBEncoding;
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.anisotropy = 4;
          if (opts.wrap) {
            tex.wrapS = opts.wrapS || THREE.RepeatWrapping;
            tex.wrapT = opts.wrapT || THREE.RepeatWrapping;
          } else if (opts.mirrorX) {
            tex.wrapS = THREE.MirroredRepeatWrapping;
            tex.wrapT = THREE.ClampToEdgeWrapping;
          }
          state.texCache.set(key, tex);
          if (opts.buildNormal && tex.image) {
            const nt = generateNormalFromImage(tex.image, opts.normalStrength || 2.2, 256, 1, 1);
            if (opts.wrap) {
              nt.wrapS = opts.wrapS || THREE.RepeatWrapping;
              nt.wrapT = opts.wrapT || THREE.RepeatWrapping;
            }
            state.normalCache.set(key, nt);
          }
          resolve(tex);
        },
        undefined,
        () => resolve(null)
      );
    });
  }

  async function preloadCoreAndStreamRest(onProgress) {
    const core = [
      ['cobble', ENV_URLS.cobble, { wrap: true, buildNormal: true, normalStrength: 3.0 }],
      ['bench',  ENV_URLS.bench,  { buildNormal: true, normalStrength: 1.6 }],
      ['shop',   ENV_URLS.shop,   { buildNormal: true, normalStrength: 1.6 }],
      ['lymph',  ENV_URLS.lymph,  { buildNormal: true, normalStrength: 1.6 }],
      ['bg_1',   BG_URLS[1],      { mirrorX: true }],
    ];
    let done = 0;
    await Promise.all(core.map(async ([k, u, o]) => {
      await loadPainterlyTexture(k, u, o);
      done++;
      if (onProgress) onProgress(done / core.length, k);
    }));
    state.ready = true;

    // Stream remaining 7 organ cathedral backgrounds quietly in the background
    (async () => {
      for (let rid = 2; rid <= 8; rid++) {
        await loadPainterlyTexture('bg_' + rid, BG_URLS[rid], { mirrorX: true });
      }
    })();
    return true;
  }

  // ---------------------------------------------------------------------------
  // 2. PROCEDURAL SOFT GLOW, LILY PETAL & MIST GRADIENT TEXTURES
  // ---------------------------------------------------------------------------
  function buildSoftParticleTexture() {
    if (state.softParticleTex) return state.softParticleTex;
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.32, 'rgba(235,248,255,0.78)');
    gr.addColorStop(0.72, 'rgba(180,220,255,0.20)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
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
    g.rotate(-0.42);
    const gr = g.createRadialGradient(0, -4, 2, 0, 0, 24);
    gr.addColorStop(0, 'rgba(255,255,255,0.98)');
    gr.addColorStop(0.58, 'rgba(226,244,255,0.85)');
    gr.addColorStop(1, 'rgba(186,230,253,0)');
    g.fillStyle = gr;
    g.beginPath();
    g.ellipse(0, 0, 10, 22, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    state.petalTex = t;
    return t;
  }

  function buildMistGradientTexture() {
    if (state.mistGradTex) return state.mistGradTex;
    const c = document.createElement('canvas');
    c.width = 16; c.height = 256;
    const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0.0,  'rgba(255,255,255,0.0)');
    gr.addColorStop(0.42, 'rgba(255,255,255,0.14)');
    gr.addColorStop(0.74, 'rgba(255,255,255,0.52)');
    gr.addColorStop(1.0,  'rgba(255,255,255,0.88)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 16, 256);
    const t = new THREE.CanvasTexture(c);
    state.mistGradTex = t;
    return t;
  }

  // ---------------------------------------------------------------------------
  // 3. LIGHTING & ENDER LILIES POST-PROCESSING (ACES + sRGB + SELECTIVE BLOOM)
  // ---------------------------------------------------------------------------
  const EnderLiliesGradeShader = {
    uniforms: {
      tDiffuse:   { value: null },
      uVignette:  { value: 0.30 },
      uTiltBlur:  { value: 0.00055 },
      uExposure:  { value: 1.04 },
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
        // Very subtle HD-2D tilt-shift blur only at extreme top/bottom edges so characters stay razor sharp
        float band = abs(vUv.y - 0.48);
        float blurAmt = smoothstep(0.35, 0.58, band) * uTiltBlur;
        vec3 col = texture2D(tDiffuse, vUv).rgb;
        if (blurAmt > 0.0001) {
          col = col * 0.56
              + texture2D(tDiffuse, vUv + vec2(blurAmt, 0.0)).rgb * 0.11
              + texture2D(tDiffuse, vUv - vec2(blurAmt, 0.0)).rgb * 0.11
              + texture2D(tDiffuse, vUv + vec2(0.0, blurAmt * 1.2)).rgb * 0.11
              + texture2D(tDiffuse, vUv - vec2(0.0, blurAmt * 1.2)).rgb * 0.11;
        }
        col = acesFilm(col * uExposure);
        col = pow(max(col, vec3(0.0)), vec3(1.0 / 2.2));

        // Gentle Ender Lilies painterly contrast & cool-moon shadow harmony
        float lum = dot(col, vec3(0.299, 0.587, 0.114));
        vec3 shadowTint = mix(vec3(0.92, 0.96, 1.03), uTint, 0.10);
        vec3 highTint   = vec3(1.01, 1.00, 0.98);
        col *= mix(shadowTint, highTint, smoothstep(0.14, 0.78, lum));

        vec2 dv = (vUv - 0.5) * vec2(1.14, 1.06);
        float vig = 1.0 - smoothstep(0.40, 0.92, length(dv)) * uVignette;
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
    renderer.toneMappingExposure = 1.04;

    scene.children.slice().forEach(ch => {
      if (ch.isHemisphereLight || ch.isDirectionalLight) scene.remove(ch);
    });

    // Balanced storybook lighting: preserves rich watercolor shading & dark ink outlines on 2D PNGs!
    state.hemiLight = new THREE.HemisphereLight(0xaac8eb, 0x1a2333, 0.48);
    scene.add(state.hemiLight);

    state.moonLight = new THREE.DirectionalLight(0xdbeafe, 0.56);
    state.moonLight.position.set(12, 22, 16);
    state.moonLight.castShadow = true;
    state.moonLight.shadow.mapSize.width = 1024;
    state.moonLight.shadow.mapSize.height = 1024;
    state.moonLight.shadow.camera.near = 2;
    state.moonLight.shadow.camera.far = 64;
    const d = 20;
    state.moonLight.shadow.camera.left = -d;
    state.moonLight.shadow.camera.right = d;
    state.moonLight.shadow.camera.top = d;
    state.moonLight.shadow.camera.bottom = -d;
    state.moonLight.shadow.bias = -0.0008;
    scene.add(state.moonLight);
    scene.add(state.moonLight.target);

    // Subtle frontal storybook fill so characters read cleanly without blowing out white fabrics
    state.frontFillLight = new THREE.DirectionalLight(0xcbdff5, 0.24);
    state.frontFillLight.position.set(-3, 5, 20);
    scene.add(state.frontFillLight);

    // Subtle cool rim light
    state.rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.30);
    state.rimLight.position.set(-8, 12, -12);
    scene.add(state.rimLight);

    // Pooled dynamic impact lights for spells & lightning
    state.spellLights = [];
    for (let i = 0; i < 3; i++) {
      const pl = new THREE.PointLight(0x7dd3fc, 0, 11, 2.0);
      pl.visible = false;
      scene.add(pl);
      state.spellLights.push({ light: pl, life: 0, maxLife: 0.3, peak: 1.4 });
    }

    if (THREE.EffectComposer && THREE.RenderPass && THREE.UnrealBloomPass && THREE.ShaderPass) {
      try {
        const w = renderer.domElement.width || window.innerWidth;
        const h = renderer.domElement.height || window.innerHeight;
        const comp = new THREE.EffectComposer(renderer);
        comp.addPass(new THREE.RenderPass(scene, camera));
        // Selective soft bloom: only bright magic beams & glowing runes halo softly
        const bloom = new THREE.UnrealBloomPass(new THREE.Vector2(w, h), 0.18, 0.38, 0.90);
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
        console.warn('[RequiemHD2D] EffectComposer fallback:', e);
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

  function applyMuralTextureToMat(mat, tex) {
    if (!mat || !tex) return;
    const t = tex.clone();
    t.needsUpdate = true;
    t.encoding = THREE.sRGBEncoding;
    t.wrapS = THREE.MirroredRepeatWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    t.repeat.set(1.6, 1.0);
    mat.map = t;
    mat.needsUpdate = true;
  }

  function setTargetBiome(scene, regionId) {
    if (!regionId || state.targetRegionId === regionId) return;
    state.targetRegionId = regionId;
    state.currentRegionId = regionId;
    const mood = ORGAN_MOODS[regionId] || ORGAN_MOODS[1];
    applyAtmosphereForRegion(scene, regionId);

    if (!state.muralA || !state.muralB) return;
    // Promote current front mural to back layer, then fade new biome in on top!
    if (state.muralB.material.opacity > 0.5 && state.muralB.material.map) {
      state.muralA.material.map = state.muralB.material.map;
      state.muralA.material.color.copy(state.muralB.material.color);
      state.muralA.material.needsUpdate = true;
    }
    state.muralB.material.opacity = 0.0;
    state.muralB.material.color.setHex(mood.muralTint);
    state.muralCrossfade = 0.0;
    const bgKey = 'bg_' + regionId;
    if (state.texCache.has(bgKey)) {
      applyMuralTextureToMat(state.muralB.material, state.texCache.get(bgKey));
    } else {
      loadPainterlyTexture(bgKey, BG_URLS[regionId] || BG_URLS[1], { mirrorX: true }).then(tex => {
        if (tex && state.targetRegionId === regionId && state.muralB) {
          applyMuralTextureToMat(state.muralB.material, tex);
        }
      });
    }
  }

  function renderFrame(renderer, scene, camera, camX, dt, ts) {
    const t = ts * 0.001;
    const camY = camera ? camera.position.y : 3.4;
    if (state.moonLight) {
      state.moonLight.position.set(camX + 10, camY + 19, 14);
      state.moonLight.target.position.set(camX, camY - 2, 0);
      state.moonLight.target.updateMatrixWorld();
    }

    // Smooth cinematic Biome Crossfade (Zero black-screen loading between all 8 Organs!)
    const mood = ORGAN_MOODS[state.targetRegionId || state.currentRegionId || 1] || ORGAN_MOODS[1];
    const lerpRate = Math.min(1, (dt || 0.016) * 2.2);
    if (scene.background && scene.background.lerp) scene.background.lerp(new THREE.Color(mood.bg), lerpRate);
    if (scene.fog && scene.fog.color) scene.fog.color.lerp(new THREE.Color(mood.fog), lerpRate);
    if (state.moonLight) state.moonLight.color.lerp(new THREE.Color(mood.moonCol), lerpRate);
    if (state.rimLight) state.rimLight.color.lerp(new THREE.Color(mood.rimCol), lerpRate);
    if (state.gradePass) state.gradePass.uniforms.uTint.value.lerp(new THREE.Color(mood.rimCol), lerpRate);
    if (state.mistVeil && state.mistVeil.material) {
      state.mistVeil.material.color.lerp(new THREE.Color(mood.mistCol), lerpRate);
      state.mistVeil.position.set(camX, camY - 0.8, -3.8);
    }
    if (state.muralA && state.muralB) {
      const uvScroll = camX * 0.014;
      state.muralA.position.set(camX, camY + 2.2, -11.0);
      state.muralB.position.set(camX, camY + 2.2, -10.8);
      if (state.muralA.material.map) state.muralA.material.map.offset.x = uvScroll;
      if (state.muralB.material.map) state.muralB.material.map.offset.x = uvScroll;
      if (state.muralCrossfade != null && state.muralCrossfade < 1) {
        state.muralCrossfade = Math.min(1, state.muralCrossfade + (dt || 0.016) * 1.05);
        state.muralB.material.opacity = state.muralCrossfade;
      }
    }

    // Gentle 2.5D parallax on foreground silhouette pillars
    const center = state.currentRoomWidth * 0.5;
    for (let i = 0; i < state.parallaxLayers.length; i++) {
      const pl = state.parallaxLayers[i];
      pl.obj.position.x = pl.baseX + (camX - center) * pl.factor;
    }
    // Warm organic flicker on sanctuary lanterns & wall sconces
    for (let i = 0; i < state.flickerLights.length; i++) {
      const fl = state.flickerLights[i];
      fl.light.intensity = fl.base + Math.sin(t * 5.2 + fl.phase) * fl.amp + Math.sin(t * 11.7 + fl.phase * 1.9) * (fl.amp * 0.45);
    }
    // Volumetric god-rays, animated water caustics & wind currents
    for (let i = 0; i < state.godRayMats.length; i++) {
      state.godRayMats[i].uniforms.uTime.value = t;
    }
    if (state.waterMats) {
      for (let i = 0; i < state.waterMats.length; i++) state.waterMats[i].uniforms.uTime.value = t;
    }
    if (state.windMats) {
      for (let i = 0; i < state.windMats.length; i++) state.windMats[i].uniforms.uTime.value = t;
    }
    // Transient spell impact lights
    for (let i = 0; i < state.spellLights.length; i++) {
      const sl = state.spellLights[i];
      if (sl.life > 0) {
        sl.life = Math.max(0, sl.life - dt);
        const a = sl.life / Math.max(0.01, sl.maxLife);
        sl.light.intensity = sl.peak * a * a;
        if (sl.life <= 0) sl.light.visible = false;
      }
    }
    if (state.hdEnabled && state.composer) {
      if (state.gradePass) state.gradePass.uniforms.uTime.value = t;
      state.composer.render();
    } else {
      renderer.render(scene, camera);
    }
  }

  function flashSpellLight(x, y, hex, intensity = 1.8, duration = 0.28, dist = 11) {
    let slot = state.spellLights.find(s => s.life <= 0);
    if (!slot) slot = state.spellLights.reduce((a, b) => (a.life < b.life ? a : b));
    if (!slot) return;
    const clampedPeak = Math.min(1.65, intensity * 0.36);
    slot.light.color.setHex(hex);
    slot.light.position.set(x, y, 1.5);
    slot.light.distance = Math.min(12, dist);
    slot.light.intensity = clampedPeak;
    slot.light.visible = true;
    slot.peak = clampedPeak;
    slot.life = duration;
    slot.maxLife = duration;
  }

  // ---------------------------------------------------------------------------
  // 4. VOLUMETRIC GOD-RAY SHADER & PAINTERLY ENDER LILIES ROOM BUILDER
  // ---------------------------------------------------------------------------
  function createGodRayMesh(width, height, hexColor, opacity = 0.13) {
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
          float horiz = pow(max(0.0, sin(vUv.x * 3.14159265)), 2.0);
          float vert = smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.15, vUv.y);
          float streak = 0.74 + 0.26 * sin(vUv.x * 14.0 + uTime * 0.42) * sin(vUv.y * 4.5 - uTime * 0.26);
          gl_FragColor = vec4(uColor, horiz * vert * streak * uOpacity);
        }
      `
    });
    state.godRayMats.push(mat);
    return new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
  }

  function makeCobbleMaterial(mood, repX, repY, darkMul = 1.0) {
    const baseTex = state.texCache.get('cobble');
    const baseNorm = state.normalCache.get('cobble');
    let map = null, normalMap = null;
    if (baseTex) {
      map = baseTex.clone();
      map.needsUpdate = true;
      map.wrapS = map.wrapT = THREE.RepeatWrapping;
      map.repeat.set(repX, repY);
      map.encoding = THREE.sRGBEncoding;
    }
    if (baseNorm) {
      normalMap = baseNorm.clone();
      normalMap.needsUpdate = true;
      normalMap.wrapS = normalMap.wrapT = THREE.RepeatWrapping;
      normalMap.repeat.set(repX, repY);
    }
    const col = new THREE.Color(mood.stoneTint).multiplyScalar(darkMul);
    return new THREE.MeshStandardMaterial({
      color: col,
      map,
      normalMap,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughness: 0.88,
      metalness: 0.06,
    });
  }

  function buildGothicRoom(roomGroup, room, scene) {
    state.godRayMats = [];
    state.waterMats = [];
    state.windMats = [];
    state.parallaxLayers = [];
    state.flickerLights = [];
    const regionId = room.regionId || 1;
    state.currentRegionId = regionId;
    state.targetRegionId = regionId;
    state.currentRoomWidth = room.width || 36;
    const mood = ORGAN_MOODS[regionId] || ORGAN_MOODS[1];

    scene.background = new THREE.Color(mood.bg);
    scene.fog.color.setHex(mood.fog);
    scene.fog.density = mood.fogDens;
    if (state.moonLight) state.moonLight.color.setHex(mood.moonCol);
    if (state.rimLight) state.rimLight.color.setHex(mood.rimCol);
    if (state.gradePass) state.gradePass.uniforms.uTint.value.setHex(mood.rimCol);

    // 1) CAMERA-FOLLOWING DUAL CROSSFADE PAINTERLY CATHEDRAL MURALS (Seamless across all 8 Organs & 4 Vertical Tiers!)
    const muralMatA = new THREE.MeshBasicMaterial({ color: mood.muralTint, fog: false });
    const muralMatB = new THREE.MeshBasicMaterial({ color: mood.muralTint, transparent: true, opacity: 0.0, fog: false, depthWrite: false });
    const bgKey = 'bg_' + regionId;
    if (state.texCache.has(bgKey)) {
      applyMuralTextureToMat(muralMatA, state.texCache.get(bgKey));
    } else {
      loadPainterlyTexture(bgKey, BG_URLS[regionId] || BG_URLS[1], { mirrorX: true }).then(tex => {
        if (tex) applyMuralTextureToMat(muralMatA, tex);
      });
    }
    const muralA = new THREE.Mesh(new THREE.PlaneGeometry(66, 28), muralMatA);
    muralA.position.set(10, 5.6, -11.0);
    const muralB = new THREE.Mesh(new THREE.PlaneGeometry(66, 28), muralMatB);
    muralB.position.set(10, 5.6, -10.8);
    roomGroup.add(muralA, muralB);
    state.muralA = muralA;
    state.muralB = muralB;
    state.muralCrossfade = 1.0;

    // Soft camera-following Ender Lilies lower depth-mist veil
    const mistVeil = new THREE.Mesh(
      new THREE.PlaneGeometry(68, 12.5),
      new THREE.MeshBasicMaterial({
        color: mood.mistCol,
        map: buildMistGradientTexture(),
        transparent: true,
        opacity: 0.44,
        depthWrite: false,
        fog: false,
      })
    );
    mistVeil.position.set(10, 2.8, -3.8);
    roomGroup.add(mistVeil);
    state.mistVeil = mistVeil;

    const lipMat = new THREE.MeshStandardMaterial({ color: 0x222c3c, roughness: 0.94, metalness: 0.08 });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x161c28, roughness: 0.65, metalness: 0.55 });
    const stoneDarkMat = new THREE.MeshStandardMaterial({ color: 0x17202e, roughness: 0.94, metalness: 0.06 });

    // 2) MULTI-TIER PAINTERLY COBBLESTONE DECKS (Supports unified 4-tier world AND legacy single-tier rooms!)
    const deckList = (room.decks && room.decks.length) ? room.decks : (() => {
      const ext = 24;
      const gaps = (room.gaps || []).slice().sort((a, b) => a.x1 - b.x1);
      const segs = [];
      let curX = -ext;
      for (const gp of gaps) {
        if (gp.x1 > curX + 0.5) segs.push({ x1: curX, x2: gp.x1, y: 0, regionId });
        curX = Math.max(curX, gp.x2);
      }
      if (curX < room.width + ext) segs.push({ x1: curX, x2: room.width + ext, y: 0, regionId });
      return segs;
    })();

    deckList.forEach(seg => {
      const segW = seg.x2 - seg.x1;
      const segMid = (seg.x1 + seg.x2) * 0.5;
      const dy = seg.y || 0;
      const segMood = ORGAN_MOODS[seg.regionId || regionId] || mood;
      const bridgeTopMat = makeCobbleMaterial(segMood, Math.max(1, segW / 4.2), 1.2, 1.0);
      const bridgeFrontMat = makeCobbleMaterial(segMood, Math.max(1, segW / 3.8), 0.32, 0.62);
      const bridgeDeck = new THREE.Mesh(
        new THREE.BoxGeometry(segW, 0.85, 4.6),
        [bridgeFrontMat, bridgeFrontMat, bridgeTopMat, bridgeFrontMat, bridgeFrontMat, bridgeFrontMat]
      );
      bridgeDeck.position.set(segMid, dy - 0.425, 0);
      bridgeDeck.receiveShadow = true;
      roomGroup.add(bridgeDeck);

      // Thinner gothic masonry underside on upper tiers so lower tiers remain visible & dramatic!
      const underH = dy <= -20 ? 5.2 : 1.75;
      const underWallMat = makeCobbleMaterial(segMood, Math.max(1, segW / 4.0), Math.max(0.5, underH / 2.6), 0.32);
      const underWall = new THREE.Mesh(new THREE.BoxGeometry(segW, underH, 4.0), underWallMat);
      underWall.position.set(segMid, dy - 0.85 - underH * 0.5, 0.0);
      underWall.receiveShadow = true;
      roomGroup.add(underWall);

      const frontLip = new THREE.Mesh(new THREE.BoxGeometry(segW, 0.16, 0.24), lipMat);
      frontLip.position.set(segMid, dy - 0.06, 2.24);
      frontLip.receiveShadow = true;
      roomGroup.add(frontLip);

      // Back wrought-iron gothic parapet rail along each tier deck
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(segW, 0.08, 0.08), ironMat);
      topRail.position.set(segMid, dy + 0.92, -2.18);
      roomGroup.add(topRail);
      const botRail = new THREE.Mesh(new THREE.BoxGeometry(segW, 0.07, 0.07), ironMat);
      botRail.position.set(segMid, dy + 0.22, -2.18);
      roomGroup.add(botRail);
      for (let px = seg.x1 + 2.0; px <= seg.x2 - 1.5; px += 5.4) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.05, 0.12), ironMat);
        post.position.set(px, dy + 0.52, -2.18);
        roomGroup.add(post);
      }
    });

    // 2A) SWIMMABLE UNDERWATER AQUEDUCT BASINS & FLOODED DIVING WELLS
    (room.waterZones || []).forEach(wz => {
      const ww = wz.x2 - wz.x1;
      const wMid = (wz.x1 + wz.x2) * 0.5;
      const wDepth = Math.max(2.0, wz.surfaceY - wz.bottomY);
      const floorMat = makeCobbleMaterial(mood, Math.max(2, ww / 3.8), 1.1, 0.52);
      const basinFloor = new THREE.Mesh(new THREE.BoxGeometry(ww + 2.0, 1.0, 4.6), floorMat);
      basinFloor.position.set(wMid, wz.bottomY - 0.5, 0);
      basinFloor.receiveShadow = true;
      roomGroup.add(basinFloor);

      const backMat = makeCobbleMaterial(mood, Math.max(2, ww / 4.2), Math.max(1.2, wDepth / 3.0), 0.22);
      const backWall = new THREE.Mesh(new THREE.PlaneGeometry(ww + 1.0, wDepth + 0.8), backMat);
      backWall.position.set(wMid, wz.bottomY + wDepth * 0.5, -2.1);
      roomGroup.add(backWall);

      const waterMat = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, side: THREE.DoubleSide,
        uniforms: { uColor: { value: new THREE.Color(wz.tint || 0x0ea5e9) }, uTime: { value: 0 } },
        vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `
          uniform vec3 uColor; uniform float uTime; varying vec2 vUv;
          void main() {
            float waveY = 0.96 + 0.016 * sin(vUv.x * 22.0 + uTime * 2.8) + 0.008 * cos(vUv.x * 39.0 - uTime * 2.1);
            if (vUv.y > waveY) discard;
            float foam = smoothstep(waveY - 0.045, waveY, vUv.y);
            float caustic = pow(max(0.0, sin(vUv.x * 32.0 + vUv.y * 12.0 + uTime * 2.0) * cos(vUv.x * 19.0 - vUv.y * 14.0 - uTime * 1.5)), 2.0) * smoothstep(0.0, 0.88, vUv.y);
            float depthGrad = mix(0.56, 0.22, vUv.y);
            vec3 col = mix(uColor * 0.45, uColor * 1.25, vUv.y) + vec3(0.75, 0.95, 1.0) * (foam * 0.72 + caustic * 0.28);
            gl_FragColor = vec4(col, clamp(depthGrad + foam * 0.45 + caustic * 0.14, 0.0, 0.78));
          }
        `
      });
      state.waterMats.push(waterMat);
      const waterVeil = new THREE.Mesh(new THREE.PlaneGeometry(ww, wDepth + 0.35), waterMat);
      waterVeil.position.set(wMid, wz.bottomY + (wDepth + 0.35) * 0.5, 1.85);
      roomGroup.add(waterVeil);
    });

    // 2B) GLOWING UPDRAFT AIR CHIMNEYS & HORIZONTAL WIND TUNNELS
    (room.windZones || []).forEach(wz => {
      const ww = wz.x2 - wz.x1;
      const wh = wz.y2 - wz.y1;
      const wMidX = (wz.x1 + wz.x2) * 0.5;
      const wMidY = (wz.y1 + wz.y2) * 0.5;
      const isHoriz = Math.abs(wz.vx || 0) > Math.abs(wz.vy || 0);
      const windMat = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
        uniforms: { uColor: { value: new THREE.Color(wz.tint || 0x7dd3fc) }, uTime: { value: 0 }, uHoriz: { value: isHoriz ? 1.0 : 0.0 } },
        vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `
          uniform vec3 uColor; uniform float uTime; uniform float uHoriz; varying vec2 vUv;
          void main() {
            vec2 p = uHoriz > 0.5 ? vec2(vUv.y, vUv.x) : vUv;
            float edge = sin(p.x * 3.14159265) * smoothstep(0.0, 0.10, p.y) * smoothstep(1.0, 0.88, p.y);
            float flow = fract(p.y * 4.5 - uTime * 1.45 + sin(p.x * 9.0) * 0.15);
            float streak1 = exp(-pow(sin(p.x * 16.0 + uTime * 1.8) * 1.4, 2.0)) * smoothstep(0.0, 0.35, flow) * smoothstep(1.0, 0.55, flow);
            float streak2 = exp(-pow(sin(p.x * 26.0 - uTime * 2.4 + p.y * 6.0) * 1.6, 2.0)) * 0.55;
            float alpha = edge * (0.14 + (streak1 + streak2) * 0.38);
            if (alpha < 0.015) discard;
            gl_FragColor = vec4(mix(uColor, vec3(0.95, 0.99, 1.0), clamp(streak1 * 0.7, 0.0, 1.0)), clamp(alpha, 0.0, 0.58));
          }
        `
      });
      state.windMats.push(windMat);
      const windPlane = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), windMat);
      windPlane.position.set(wMidX, wMidY, -0.45);
      roomGroup.add(windPlane);
    });

    // 2C) SOLID STEPPED GOTHIC STONE TERRACES (Across ALL vertical tiers via s.baseY!)
    (room.solids || []).forEach(s => {
      const by = s.baseY || 0;
      const sMood = ORGAN_MOODS[s.regionId || regionId] || mood;
      const sTopMat = makeCobbleMaterial(sMood, Math.max(1, s.w / 3.4), 1.05, 1.02);
      const sSideMat = makeCobbleMaterial(sMood, Math.max(1, s.w / 3.4), Math.max(0.4, s.h / 2.2), 0.52);
      const block = new THREE.Mesh(
        new THREE.BoxGeometry(s.w, s.h, 4.2),
        [sSideMat, sSideMat, sTopMat, sSideMat, sSideMat, sSideMat]
      );
      block.position.set(s.x, by + s.h * 0.5, 0);
      block.castShadow = true;
      block.receiveShadow = true;
      roomGroup.add(block);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(s.w + 0.14, 0.15, 0.24), lipMat);
      cap.position.set(s.x, by + s.h - 0.075, 2.12);
      cap.receiveShadow = true;
      roomGroup.add(cap);
    });

    // 3) VOLUMETRIC MOONLIGHT GOD-RAYS (Spaced cleanly across all tiers)
    const rayStep = room.width > 120 ? 32 : 18;
    for (let rx = 12; rx < room.width - 8; rx += rayStep) {
      const ray = createGodRayMesh(5.6, 18, mood.rayCol, 0.09);
      ray.position.set(rx + 1.5, 5.8, -3.2);
      ray.rotation.z = -0.32;
      roomGroup.add(ray);
    }

    // 4) TEXTURED MOSSY STONE FLOATING PLATFORMS
    room.platforms.forEach(p => {
      const pTopMat = makeCobbleMaterial(mood, Math.max(1, p.w / 2.8), 0.75, 0.95);
      const pSideMat = makeCobbleMaterial(mood, Math.max(1, p.w / 2.6), 0.26, 0.58);
      const plat = new THREE.Mesh(
        new THREE.BoxGeometry(p.w, 0.46, 2.5),
        [pSideMat, pSideMat, pTopMat, pSideMat, pSideMat, pSideMat]
      );
      plat.position.set(p.x, p.y - 0.23, 0);
      plat.castShadow = true;
      plat.receiveShadow = true;
      roomGroup.add(plat);

      const under = new THREE.Mesh(new THREE.BoxGeometry(p.w * 0.86, 0.22, 1.9), stoneDarkMat);
      under.position.set(p.x, p.y - 0.54, 0);
      roomGroup.add(under);
    });

    // 4B) ENVIRONMENTAL STORYTELLING PROPS (Anchored cleanly to dc.y on any vertical tier!)
    (room.decor || []).forEach(dc => {
      const dy = dc.y || 0;
      if (dc.type === 'candelabra') {
        const grp = new THREE.Group();
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 2.1, 8), ironMat);
        stem.position.y = 1.05;
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 0.08), ironMat);
        bar.position.y = 1.92;
        grp.add(stem, bar);
        [-0.38, 0, 0.38].forEach((cx, ci) => {
          const candle = new THREE.Mesh(
            new THREE.CylinderGeometry(0.05, 0.055, ci === 1 ? 0.42 : 0.30, 6),
            new THREE.MeshBasicMaterial({ color: 0xfef3c7 })
          );
          candle.position.set(cx, 2.08 + (ci === 1 ? 0.06 : 0), 0);
          const flame = createGlowParticleMesh(mood.sconceCol || 0xffcf70, 0.72);
          flame.position.set(cx, 2.34 + (ci === 1 ? 0.08 : 0), 0.02);
          flame.material.opacity = 0.72;
          grp.add(candle, flame);
        });
        grp.position.set(dc.x, dy, -1.65);
        roomGroup.add(grp);
      } else if (dc.type === 'ruined_arch') {
        const archGrp = new THREE.Group();
        const colMat = makeCobbleMaterial(mood, 0.6, 2.8, 0.44);
        const colL = new THREE.Mesh(new THREE.BoxGeometry(0.85, 7.6, 0.9), colMat);
        colL.position.set(-2.9, 3.8, 0);
        const colR = new THREE.Mesh(new THREE.BoxGeometry(0.85, 6.2, 0.9), colMat);
        colR.position.set(2.9, 3.1, 0);
        const lintel = new THREE.Mesh(new THREE.TorusGeometry(2.9, 0.36, 6, 16, Math.PI * 0.78), colMat);
        lintel.position.set(0, 6.8, 0);
        lintel.rotation.z = 0.22;
        archGrp.add(colL, colR, lintel);
        archGrp.position.set(dc.x, dy, -2.55);
        roomGroup.add(archGrp);
      } else if (dc.type === 'crystal_cluster') {
        const cGrp = new THREE.Group();
        const cMat = new THREE.MeshStandardMaterial({
          color: mood.rimCol, emissive: mood.rimCol, emissiveIntensity: 0.75,
          roughness: 0.25, metalness: 0.2, transparent: true, opacity: 0.85
        });
        [[-0.32, 0.65, 0.28], [0, 1.15, 0], [0.34, 0.78, -0.26]].forEach(([ox, ch, tilt]) => {
          const cr = new THREE.Mesh(new THREE.ConeGeometry(0.18, ch, 5), cMat);
          cr.position.set(ox, ch * 0.45, 0);
          cr.rotation.z = tilt;
          cGrp.add(cr);
        });
        const cg = createGlowParticleMesh(mood.rimCol, 1.45);
        cg.position.set(0, 0.65, 0.1);
        cg.material.opacity = 0.35;
        cGrp.add(cg);
        cGrp.position.set(dc.x, dy, -1.55);
        roomGroup.add(cGrp);
      } else if (dc.type === 'fg_pillar') {
        const fgMat = makeCobbleMaterial(mood, 0.35, 5.2, 0.14);
        fgMat.transparent = true;
        fgMat.opacity = 0.26;
        fgMat.depthWrite = false;
        const fgPillar = new THREE.Mesh(new THREE.BoxGeometry(0.68, 15, 0.55), fgMat);
        fgPillar.position.set(dc.x, dy + 6.5, 3.85);
        roomGroup.add(fgPillar);
        state.parallaxLayers.push({ obj: fgPillar, baseX: dc.x, factor: -0.14 });
      }
    });

    // 5) ORGAN-SPECIFIC ATMOSPHERIC PARTICLES
    applyAtmosphereForRegion(scene, regionId);
  }

  // ---------------------------------------------------------------------------
  // 5. ORGAN-SPECIFIC ATMOSPHERIC PARTICLES
  // ---------------------------------------------------------------------------
  function initAtmosphere(scene) {
    const softTex = buildSoftParticleTexture();
    const count = 260;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 52;
      pos[i * 3 + 1] = Math.random() * 18;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 12;
      vel[i * 3]     = (Math.random() - 0.5) * 0.8;
      vel[i * 3 + 1] = 0.6 + Math.random() * 0.8;
      vel[i * 3 + 2] = Math.random() * Math.PI * 2;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xdbeafe, size: 0.22, map: softTex, transparent: true, opacity: 0.62,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    state.atmosPoints = new THREE.Points(geo, mat);
    state.atmosMeta = { count, vel, mode: 'rain_petals' };
    scene.add(state.atmosPoints);

    // Drifting pale white lily petals (Ender Lilies signature atmosphere!)
    const pCount = 44;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3]     = (Math.random() - 0.5) * 46;
      pPos[i * 3 + 1] = Math.random() * 16;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 8;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xffffff, size: 0.34, map: buildPetalTexture(), transparent: true, opacity: 0.74,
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
    state.atmosPoints.material.size = (mood.pMode === 'bubbles' || mood.pMode === 'spores') ? 0.32 : 0.22;
    if (state.petalPoints) {
      state.petalPoints.visible = (regionId === 1 || regionId === 4 || regionId === 7);
      state.petalPoints.material.color.setHex(regionId === 7 ? 0xfef08a : (regionId === 4 ? 0xc7d2fe : 0xffffff));
    }
  }

  function updateAtmosphere(camX, dt, ts, camY = 3.4) {
    if (!state.atmosPoints || !state.atmosMeta) return;
    const pos = state.atmosPoints.geometry.attributes.position.array;
    const vel = state.atmosMeta.vel;
    const mode = state.atmosMeta.mode;
    const t = ts * 0.001;
    const yMin = camY - 11, yMax = camY + 13;
    for (let i = 0; i < state.atmosMeta.count; i++) {
      const ix = i * 3, ph = vel[ix + 2], spd = vel[ix + 1];
      if (mode === 'rain_petals' || mode === 'water_spray') {
        pos[ix]     -= dt * (mode === 'water_spray' ? 1.0 : 2.0) * spd;
        pos[ix + 1] -= dt * (mode === 'water_spray' ? 6.0 : 9.8) * spd;
        if (pos[ix + 1] < yMin || pos[ix + 1] > yMax + 4) { pos[ix + 1] = yMax; pos[ix] = camX + (Math.random() - 0.5) * 46; }
      } else if (mode === 'bubbles' || mode === 'embers' || mode === 'spores') {
        pos[ix]     += Math.sin(t * 1.4 + ph) * dt * 0.85;
        pos[ix + 1] += dt * (mode === 'embers' ? 2.2 : 1.0) * spd;
        if (pos[ix + 1] > yMax || pos[ix + 1] < yMin - 4) { pos[ix + 1] = yMin; pos[ix] = camX + (Math.random() - 0.5) * 46; }
      } else if (mode === 'ash_sparks') {
        pos[ix]     += Math.sin(t * 1.8 + ph) * dt * 1.1 - dt * 0.5;
        pos[ix + 1] -= dt * 1.7 * spd;
        if (pos[ix + 1] < yMin || pos[ix + 1] > yMax + 4) { pos[ix + 1] = yMax; pos[ix] = camX + (Math.random() - 0.5) * 46; }
      } else {
        pos[ix]     += (Math.sin(t * 0.8 + ph) * 0.65 - 0.35) * dt;
        pos[ix + 1] += Math.cos(t * 0.6 + ph) * 0.32 * dt;
        if (Math.abs(pos[ix] - camX) > 26 || Math.abs(pos[ix + 1] - camY) > 14) {
          pos[ix] = camX + (Math.random() - 0.5) * 42;
          pos[ix + 1] = camY + (Math.random() - 0.5) * 20;
        }
      }
    }
    state.atmosPoints.geometry.attributes.position.needsUpdate = true;

    if (state.petalPoints && state.petalPoints.visible) {
      const pp = state.petalPoints.geometry.attributes.position.array;
      for (let i = 0; i < 44; i++) {
        pp[i * 3]     += (Math.sin(t * 1.2 + i) * 1.0 - 0.65) * dt;
        pp[i * 3 + 1] -= (0.95 + (i % 4) * 0.2) * dt;
        if (pp[i * 3 + 1] < yMin || pp[i * 3 + 1] > yMax + 4) { pp[i * 3 + 1] = yMax; pp[i * 3] = camX + (Math.random() - 0.5) * 42; }
      }
      state.petalPoints.geometry.attributes.position.needsUpdate = true;
    }
  }

  // ---------------------------------------------------------------------------
  // 6. PAINTERLY HD-2D SANCTUARY PROPS (Bench, Shop Stall, Lymph Shrine, Vial)
  // ---------------------------------------------------------------------------
  function createPainterlyPropPlane(texKey, w, h, zOff = 0) {
    const tex = state.texCache.get(texKey);
    const norm = state.normalCache.get(texKey);
    const mat = new THREE.MeshStandardMaterial({
      map: tex || null,
      normalMap: norm || null,
      normalScale: new THREE.Vector2(0.55, 0.55),
      transparent: true,
      alphaTest: 0.08,
      roughness: 0.78,
      metalness: 0.08,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(0, h * 0.5 - 0.03, zOff);
    mesh.renderOrder = 2;
    mesh.castShadow = false;
    mesh.receiveShadow = true;
    if (!tex && ENV_URLS[texKey]) {
      loadPainterlyTexture(texKey, ENV_URLS[texKey], { buildNormal: true, normalStrength: 1.6 }).then(t => {
        if (t) {
          mat.map = t;
          mat.normalMap = state.normalCache.get(texKey) || null;
          mat.needsUpdate = true;
        }
      });
    }
    return mesh;
  }

  function createContactShadow(radiusX, radiusZ = 0.65, opacity = 0.42) {
    const mat = new THREE.MeshBasicMaterial({
      map: buildSoftParticleTexture(),
      color: 0x050810,
      transparent: true,
      opacity,
      depthWrite: false,
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(radiusX * 2, radiusZ * 2), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.02;
    return m;
  }

  function buildApothecaryBench3D(x) {
    const grp = new THREE.Group();
    // Grand Ender Lilies scale (5.8x5.8): bench backrest rises gracefully above the protagonist,
    // and shift plane +0.64 on X so the exact center of the wooden seat sits at local x = 0 (world x = room.benchX)!
    const plane = createPainterlyPropPlane('bench', 5.8, 5.8, 0);
    plane.position.x = 0.64;
    grp.add(plane);

    const shadow = createContactShadow(2.8, 0.85, 0.45);
    shadow.position.x = 0.64;
    grp.add(shadow);

    // Soft warm glow halo aligned right over the painted amber lantern
    const glow = createGlowParticleMesh(0xffd27a, 1.35);
    glow.position.set(1.06, 4.02, 0.14);
    glow.material.opacity = 0.44;
    grp.add(glow);

    const lamp = new THREE.PointLight(0xffcf70, 1.05, 11.5, 1.85);
    lamp.position.set(1.06, 4.02, 1.05);
    grp.add(lamp);
    state.flickerLights.push({ light: lamp, base: 1.05, amp: 0.16, phase: x * 1.1 });
    grp.userData.lampLight = lamp;

    grp.position.set(x, 0, -0.52);
    return grp;
  }

  function buildShopStall3D(x) {
    const grp = new THREE.Group();
    const plane = createPainterlyPropPlane('shop', 5.2, 5.2, 0);
    grp.add(plane);
    grp.add(createContactShadow(2.5, 0.85, 0.45));

    const glow = createGlowParticleMesh(0xfde68a, 1.05);
    glow.position.set(0.86, 2.70, 0.14);
    glow.material.opacity = 0.38;
    grp.add(glow);

    const light = new THREE.PointLight(0x5eead4, 0.85, 10.0, 1.9);
    light.position.set(0.2, 2.5, 1.05);
    grp.add(light);
    state.flickerLights.push({ light, base: 0.85, amp: 0.12, phase: x * 0.9 + 1.4 });

    grp.position.set(x, 0, -0.95);
    return grp;
  }

  function buildLymphPortal3D(nodeMeta, isLit) {
    const grp = new THREE.Group();
    const plane = createPainterlyPropPlane('lymph', 5.0, 5.0, 0);
    grp.add(plane);
    grp.add(createContactShadow(2.2, 0.85, 0.45));

    // Delicate ethereal teal glow & fine orbiting rings framing the hand-painted emerald crystal (never blocking it!)
    const core = createGlowParticleMesh(0x2dd4bf, 1.45);
    core.position.set(0, 2.38, 0.14);
    core.material.opacity = isLit ? 0.34 : 0.08;
    grp.add(core);

    const ring1 = createRuneCircle(0.86, 0x2dd4bf, 0x5eead4);
    ring1.position.set(0, 2.38, 0.12);
    ring1.visible = isLit;
    grp.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(0.64, 0.016, 8, 28),
      new THREE.MeshBasicMaterial({
        color: 0x5eead4, transparent: true, opacity: isLit ? 0.42 : 0.0,
        blending: THREE.AdditiveBlending, depthWrite: false
      })
    );
    ring2.position.set(0, 2.38, 0.14);
    ring2.rotation.x = Math.PI * 0.36;
    grp.add(ring2);

    const streamPlane = new THREE.Mesh(
      new THREE.CylinderGeometry(0.82, 1.08, 3.4, 18, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0x2dd4bf, transparent: true, opacity: isLit ? 0.10 : 0.0,
        side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending
      })
    );
    streamPlane.position.set(0, 1.90, 0.06);
    grp.add(streamPlane);

    const light = new THREE.PointLight(isLit ? 0x2dd4bf : 0x334155, isLit ? 0.85 : 0.18, 10, 2.0);
    light.position.set(0, 2.4, 1.15);
    grp.add(light);

    const applyLit = (lit) => {
      plane.material.color.setHex(lit ? 0xe8f4f2 : 0x64748b);
      core.material.color.setHex(lit ? 0x2dd4bf : 0x475569);
      core.material.opacity = lit ? 0.34 : 0.08;
      ring1.visible = lit;
      ring2.material.opacity = lit ? 0.42 : 0.0;
      streamPlane.material.opacity = lit ? 0.10 : 0.0;
      light.color.setHex(lit ? 0x2dd4bf : 0x334155);
      light.intensity = lit ? 0.85 : 0.18;
    };
    applyLit(isLit);

    grp.position.set(nodeMeta.x, 0, -0.68);
    return { grp, core, ring1, ring2, streamPlane, light, applyLit };
  }

  function buildSpiritVial3D(hexColor) {
    const grp = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.32, 0),
      new THREE.MeshBasicMaterial({ color: hexColor, transparent: true, opacity: 0.92 })
    );
    const halo = createGlowParticleMesh(hexColor, 1.25);
    const rune = createRuneCircle(0.55, hexColor, 0xffffff);
    rune.rotation.x = Math.PI / 2;
    rune.position.y = -0.35;
    grp.add(core, halo, rune);
    return grp;
  }

  // ---------------------------------------------------------------------------
  // 7. CUSTOM GLSL SLASH RIBBON, GOTHIC RUNE CIRCLE & GLOW PARTICLE
  // ---------------------------------------------------------------------------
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
          float sweep = pow(sin(vUv.x * 3.14159265), 0.72);
          float edge = smoothstep(0.0, 0.70, vUv.y) * smoothstep(1.0, 0.84, vUv.y);
          float hotCore = smoothstep(0.60, 0.92, vUv.y) * sweep;
          vec3 col = mix(uEdge, uCore, hotCore) * (1.28 + hotCore * 1.05);
          gl_FragColor = vec4(col, sweep * edge * uAlpha);
        }
      `
    });
    const m = new THREE.Mesh(geo, mat);
    m.userData.isShaderFade = true;
    return m;
  }

  function createRuneCircle(radius, hexOuter, hexInner) {
    const grp = new THREE.Group();
    const mkMat = (hex, op) => new THREE.MeshBasicMaterial({
      color: hex, transparent: true, opacity: op, side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const r1 = new THREE.Mesh(new THREE.RingGeometry(radius * 0.92, radius, 36), mkMat(hexOuter, 0.62));
    const r2 = new THREE.Mesh(new THREE.RingGeometry(radius * 0.64, radius * 0.68, 6), mkMat(hexInner, 0.48));
    const r3 = new THREE.Mesh(new THREE.RingGeometry(radius * 0.64, radius * 0.68, 6), mkMat(hexInner, 0.48));
    r3.rotation.z = Math.PI / 6;
    const r4 = new THREE.Mesh(new THREE.RingGeometry(radius * 0.28, radius * 0.32, 24), mkMat(0xffffff, 0.38));
    grp.add(r1, r2, r3, r4);
    return grp;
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

  // No-op shims for removed low-poly 3D model APIs so legacy calls never throw
  function cloneModel() { return null; }
  function cloneVfxWeapon() { return null; }
  function buildPlayerRig3D() { return null; }
  function updatePlayerRig() { return false; }
  function createEnemyMesh3D() { return null; }
  function updateEnemyRig() { return false; }
  function spawnSpirit3D() { return null; }

  // ---------------------------------------------------------------------------
  // 7B. METROIDVANIA INTERACTIVE PROPS: Secret Walls, Relics/Chests, Levers & Gates
  // ---------------------------------------------------------------------------
  function buildSecretWall3D(sw) {
    const grp = new THREE.Group();
    const mood = ORGAN_MOODS[state.currentRegionId] || ORGAN_MOODS[1];
    const stoneMat = makeCobbleMaterial(mood, 0.7, Math.max(1, sw.h / 1.8), 0.72);
    const block = new THREE.Mesh(new THREE.BoxGeometry(sw.w, sw.h, 3.6), stoneMat);
    block.position.y = sw.h * 0.5;
    block.castShadow = true;
    block.receiveShadow = true;
    grp.add(block);

    // Subtle luminous fracture cracks hinting this wall is breakable!
    const crackMat = new THREE.MeshBasicMaterial({
      color: sw.tint || 0xfde047, transparent: true, opacity: 0.72,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    });
    const cracks = [
      [0.0, sw.h * 0.62, 0.35, sw.h * 0.42],
      [-0.22, sw.h * 0.36, -0.42, sw.h * 0.34],
      [0.24, sw.h * 0.48, 0.58, sw.h * 0.28]
    ];
    cracks.forEach(([ox, oy, rz, len]) => {
      const c = new THREE.Mesh(new THREE.PlaneGeometry(0.09, len), crackMat);
      c.position.set(ox, oy, 1.82);
      c.rotation.z = rz;
      grp.add(c);
    });
    const shimmer = createGlowParticleMesh(sw.tint || 0xfde047, 1.6);
    shimmer.position.set(0, sw.h * 0.5, 1.88);
    shimmer.material.opacity = 0.28;
    grp.add(shimmer);

    grp.position.set(sw.x, sw.y, 0);
    return grp;
  }

  function buildTreasure3D(tr) {
    const grp = new THREE.Group();
    if (tr.type === 'relic') {
      // Ornate floating golden-moonlight Clinical Relic Shrine
      const ped = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.56, 0.52, 8),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85, metalness: 0.25 })
      );
      ped.position.y = 0.26;
      const orb = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.42, 0),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.9, roughness: 0.15, metalness: 0.6 })
      );
      orb.position.y = 1.25;
      orb.name = 'treasureFloat';
      const halo = createGlowParticleMesh(0xfef08a, 2.4);
      halo.position.y = 1.25;
      halo.material.opacity = 0.62;
      grp.add(ped, orb, halo);
    } else if (tr.type === 'lore') {
      // Luminous White-Lily Memory Crystal Shard
      const crystal = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.38, 0),
        new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x38bdf8, emissiveIntensity: 0.85, roughness: 0.1, metalness: 0.3 })
      );
      crystal.scale.set(0.75, 1.45, 0.75);
      crystal.position.y = 1.15;
      crystal.name = 'treasureFloat';
      const halo = createGlowParticleMesh(0x7dd3fc, 2.0);
      halo.position.y = 1.15;
      halo.material.opacity = 0.55;
      grp.add(crystal, halo);
    } else {
      // Ornate Gothic Apothecary Treasure Chest
      const woodMat = new THREE.MeshStandardMaterial({ color: 0x452b1f, roughness: 0.82, metalness: 0.15 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0x92400e, emissiveIntensity: 0.35, roughness: 0.35, metalness: 0.75 });
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.62, 0.74), woodMat);
      base.position.y = 0.31;
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 1.15, 8, 1, false, 0, Math.PI), woodMat);
      lid.rotation.z = Math.PI / 2;
      lid.position.y = 0.62;
      const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.78), goldMat);
      clasp.position.y = 0.58;
      const halo = createGlowParticleMesh(0xfbbf24, 1.85);
      halo.position.set(0, 0.85, 0.15);
      halo.material.opacity = 0.36;
      grp.add(base, lid, clasp, halo);
    }
    grp.position.set(tr.x, tr.y, 0.12);
    return grp;
  }

  function buildLever3D(lv) {
    const grp = new THREE.Group();
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.65 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.26, 0.5), ironMat);
    base.position.y = 0.13;
    const arm = new THREE.Group();
    arm.position.y = 0.24;
    arm.rotation.z = 0.42;
    arm.name = 'leverArm';
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.15, 6), ironMat);
    rod.position.y = 0.55;
    const orbMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), orbMat);
    orb.position.y = 1.15;
    orb.name = 'leverOrb';
    arm.add(rod, orb);
    const glow = createGlowParticleMesh(0xf43f5e, 1.15);
    glow.position.y = 1.2;
    glow.material.opacity = 0.48;
    glow.name = 'leverGlow';
    grp.add(base, arm, glow);
    grp.position.set(lv.x, lv.y, -0.35);
    return grp;
  }

  function buildShortcutGate3D(lv) {
    const grp = new THREE.Group();
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x243042, roughness: 0.48, metalness: 0.72 });
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.24, 3.6), ironMat);
    topBar.position.y = lv.gateH;
    grp.add(topBar);
    for (let z = -1.4; z <= 1.41; z += 0.56) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, lv.gateH, 6), ironMat);
      bar.position.set(0, lv.gateH * 0.5, z);
      grp.add(bar);
    }
    const midBar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 3.5), ironMat);
    midBar.position.y = lv.gateH * 0.5;
    grp.add(midBar);
    grp.position.set(lv.gateX, lv.gateY, 0);
    return grp;
  }

  // ---------------------------------------------------------------------------
  // 8. ENDER LILIES 2.5D LAYERED SKELETAL PUPPET RIG FOR HAND-PAINTED PROTAGONIST
  //    Subdivided 36x36 Live2D mesh deform preserving 100% of sprites/player.png!
  //    Drives flowing silver hair, billowing coat hem, alternating striding boots,
  //    breathing head/chest, and a real pendulum-swinging golden apothecary lantern!
  // ---------------------------------------------------------------------------
  function createPlayerPuppet25D(initialTex) {
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uMap:         { value: initialTex || null },
        uOpacity:     { value: 1.0 },
        uTime:        { value: 0.0 },
        uRunPhase:    { value: 0.0 },
        uRunSpeed:    { value: 0.0 },
        uVy:          { value: 0.0 },
        uAttackPulse: { value: 0.0 },
        uParryPulse:  { value: 0.0 },
        uPoseMode:    { value: 0.0 } // 0=normal puppet, 1=sit, 2=dash, 3=dead
      },
      vertexShader: `
        uniform float uTime;
        uniform float uRunPhase;
        uniform float uRunSpeed;
        uniform float uVy;
        uniform float uAttackPulse;
        uniform float uParryPulse;
        uniform float uPoseMode;
        varying vec2 vUv;

        void main() {
          vUv = uv;
          vec3 pos = position;

          if (uPoseMode < 0.5) {
            // --- 1. Flowing Silver Back Hair (left/trailing side of sprites/player.png) ---
            float wHair = smoothstep(0.46, 0.18, uv.x)
                        * smoothstep(0.30, 0.44, uv.y)
                        * smoothstep(0.86, 0.62, uv.y);
            float hairWave = sin(uTime * 4.4 - uv.x * 11.5 + uv.y * 5.2);
            float hairWave2 = cos(uTime * 2.9 - uv.x * 7.0);
            pos.x += wHair * (hairWave * (0.042 + uRunSpeed * 0.055) - uRunSpeed * 0.095);
            pos.y += wHair * (hairWave2 * 0.025 + uRunSpeed * 0.048 + clamp(-uVy * 0.011, -0.04, 0.14));

            // --- 2. Gentle Chest Breathing & Head Bob ---
            float breath = sin(uTime * 2.35) * 0.018;
            float wUpper = smoothstep(0.38, 0.62, uv.y);
            pos.y += wUpper * (breath + abs(sin(uRunPhase)) * 0.036 * uRunSpeed);
            // Subtle head nod/tilt toward velocity
            float wHead = smoothstep(0.58, 0.76, uv.y) * smoothstep(0.28, 0.44, uv.x) * smoothstep(0.78, 0.62, uv.x);
            pos.x += wHead * (uRunSpeed * 0.042 + sin(uTime * 1.4) * 0.012);

            // --- 3. White Apothecary Coat Skirt Hem Billow & Stride Flare ---
            float wSkirt = smoothstep(0.44, 0.22, uv.y) * smoothstep(0.14, 0.24, uv.y)
                         * smoothstep(0.22, 0.34, uv.x) * smoothstep(0.76, 0.64, uv.x);
            float skirtSway = sin(uRunPhase * 1.0 + (uv.x - 0.5) * 5.5) * (0.045 * uRunSpeed);
            float skirtIdle = sin(uTime * 2.6 + uv.x * 7.0) * 0.012;
            pos.x += wSkirt * (skirtSway + skirtIdle - uRunSpeed * 0.045);
            pos.y += wSkirt * clamp(-uVy * 0.010, -0.02, 0.10);

            // --- 4. Alternating Striding Legs & Boots (below skirt hem) ---
            float wLegs = smoothstep(0.21, 0.10, uv.y) * smoothstep(0.32, 0.40, uv.x) * smoothstep(0.68, 0.58, uv.x);
            float legSide = smoothstep(0.46, 0.52, uv.x) * 2.0 - 1.0; // -1 back leg, +1 front leg
            float strideX = sin(uRunPhase) * legSide * 0.135 * uRunSpeed;
            float strideY = max(0.0, sin(uRunPhase) * legSide) * 0.075 * uRunSpeed;
            // Tuck legs gracefully while airborne
            float airTuck = smoothstep(1.2, 6.0, abs(uVy)) * 0.085;
            pos.x += wLegs * (strideX - airTuck * 0.7);
            pos.y += wLegs * (strideY + airTuck);

            // --- 5. Real Pendulum-Swinging Golden Apothecary Lantern & Raised Cast/Parry Arm! ---
            float wLantern = smoothstep(0.66, 0.74, uv.x) * smoothstep(0.18, 0.28, uv.y) * smoothstep(0.58, 0.46, uv.y);
            // Pivot right at her fingers holding the lantern ring (u=0.75, v=0.49 -> local x=0.587, y=-0.023)
            vec2 grip = vec2(0.587, -0.023);
            vec2 rel = pos.xy - grip;
            float pendAng = sin(uRunPhase) * 0.18 * uRunSpeed
                          + sin(uTime * 2.5) * 0.05
                          - uRunSpeed * 0.16
                          + uAttackPulse * 0.28
                          + uParryPulse * 0.36;
            float ca = cos(pendAng), sa = sin(pendAng);
            vec2 rotRel = vec2(rel.x * ca - rel.y * sa, rel.x * sa + rel.y * ca);
            // Lift arm forward & up on casting / Sacred Lily Parry!
            vec2 armLift = vec2(uAttackPulse * 0.11 + uParryPulse * 0.14, uAttackPulse * 0.14 + uParryPulse * 0.20);
            pos.xy = mix(pos.xy, grip + rotRel + armLift, wLantern);
          } else if (uPoseMode < 1.5) {
            // Seated gentle breathing + subtle hair sway while daydreaming on bench!
            float wHair = smoothstep(0.46, 0.24, uv.x) * smoothstep(0.32, 0.68, uv.y);
            pos.x += wHair * sin(uTime * 2.1 + uv.y * 4.5) * 0.022;
            pos.y += smoothstep(0.42, 0.70, uv.y) * sin(uTime * 1.9) * 0.016;
          } else if (uPoseMode < 2.5) {
            // Dash wind billow on cape & hair!
            float wTail = smoothstep(0.50, 0.15, uv.x);
            pos.y += wTail * sin(uTime * 16.0 - uv.x * 12.0) * 0.045;
          }

          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform float uOpacity;
        uniform float uTime;
        uniform float uParryPulse;
        uniform float uAttackPulse;
        varying vec2 vUv;

        void main() {
          vec4 tex = texture2D(uMap, vUv);
          if (tex.a < 0.05) discard;
          // Proper sRGB -> Linear decode so ACESFilmicToneMapping + Bloom preserve rich hand-painted linework & eyes!
          vec3 col = pow(tex.rgb, vec3(2.2)) * 0.88;
          // Subtle warm lantern glow on front right skirt/hand
          float lanternProximity = exp(-length((vUv - vec2(0.76, 0.38)) * vec2(2.8, 2.4)) * 2.8);
          col += vec3(0.10, 0.07, 0.02) * lanternProximity * (0.65 + 0.16 * sin(uTime * 5.2));
          // Delicate moonlit rim on top-left bonnet & hair
          float moonRim = smoothstep(0.62, 0.94, vUv.y) * smoothstep(0.60, 0.22, vUv.x) * 0.035;
          col += vec3(0.45, 0.72, 1.0) * moonRim;
          // Crisp silver-teal resonance edge when parrying or casting
          if (uParryPulse > 0.01) {
            col += vec3(0.14, 0.42, 0.38) * uParryPulse;
          } else if (uAttackPulse > 0.01) {
            col += vec3(0.18, 0.32, 0.45) * uAttackPulse * 0.55;
          }
          gl_FragColor = vec4(col, tex.a * uOpacity);
        }
      `
    });

    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 2.35, 36, 36), mat);
    mesh.renderOrder = 20;
    mesh.userData.isPuppet25D = true;
    mesh.userData.runPhase = 0;
    mesh.userData.smoothSpeed = 0;
    return mesh;
  }

  function updatePlayerPuppet25D(mesh, params) {
    if (!mesh || !mesh.material || !mesh.material.uniforms) return;
    const u = mesh.material.uniforms;
    const dt = params.dt || 0.016;
    const targetSpd = params.grounded ? Math.min(1, Math.abs(params.vx || 0) / 8.5) : 0;
    mesh.userData.smoothSpeed += (targetSpd - mesh.userData.smoothSpeed) * Math.min(1, dt * 12);
    mesh.userData.runPhase = (mesh.userData.runPhase || 0) + dt * (1.8 + mesh.userData.smoothSpeed * 11.5);
    u.uTime.value = (params.ts || 0) * 0.001;
    u.uRunPhase.value = mesh.userData.runPhase;
    u.uRunSpeed.value = mesh.userData.smoothSpeed;
    u.uVy.value = params.vy || 0;
    u.uAttackPulse.value = Math.max(0, Math.min(1, (params.attackAnim || 0) * 3.2));
    u.uParryPulse.value = Math.max(0, Math.min(1, (params.parryTimer || 0) * 3.5));
    u.uPoseMode.value = params.poseMode || 0;
    if (params.opacity != null) u.uOpacity.value = params.opacity;
  }

  // ---------------------------------------------------------------------------
  // 9. METROIDVANIA INTERACTIVE LEVEL MECHANISMS (Crumble Bridges, Bounce Pads, Acid Pools)
  // ---------------------------------------------------------------------------
  function buildCrumblePlatform3D(cp) {
    const grp = new THREE.Group();
    const slabMat = new THREE.MeshStandardMaterial({
      color: 0x3b485e, roughness: 0.92, metalness: 0.08, transparent: true, opacity: 0.96
    });
    const slab = new THREE.Mesh(new THREE.BoxGeometry(cp.w, 0.56, 2.8), slabMat);
    slab.position.y = -0.28;
    grp.add(slab);
    // Glowing warning fracture veins across the crumbling flagstone
    const crackMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.72 });
    [-cp.w * 0.25, 0, cp.w * 0.24].forEach((ox, i) => {
      const cr = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.60, 2.88), crackMat);
      cr.position.set(ox, -0.28, 0);
      cr.rotation.z = (i - 1) * 0.22;
      grp.add(cr);
    });
    grp.position.set(cp.x, cp.y, 0);
    grp.userData.slabMat = slabMat;
    grp.userData.crackMat = crackMat;
    return grp;
  }

  function buildBouncePad3D(bp) {
    const grp = new THREE.Group();
    const tint = bp.tint || 0x2dd4bf;
    // Stone base pedestal
    const ped = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.25, 0.34, 12),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85, metalness: 0.25 })
    );
    ped.position.y = 0.17;
    grp.add(ped);
    // Glowing elastic alveolar spore dome cushion
    const capMat = new THREE.MeshStandardMaterial({
      color: tint, emissive: tint, emissiveIntensity: 0.65, roughness: 0.32, metalness: 0.1
    });
    const cap = new THREE.Mesh(new THREE.SphereGeometry(1.02, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), capMat);
    cap.scale.set(1.15, 0.62, 1.0);
    cap.position.y = 0.24;
    cap.name = 'bounceCap';
    grp.add(cap);
    // Hovering upward spring rings
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.85, 0.055, 8, 22),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.82;
    ring.name = 'bounceRing';
    grp.add(ring);
    const glow = createGlowParticleMesh(tint, 2.2);
    glow.position.set(0, 0.72, 0.1);
    glow.material.opacity = 0.45;
    grp.add(glow);
    grp.position.set(bp.x, bp.y, 0.08);
    return grp;
  }

  function buildHazardPool3D(hz) {
    const grp = new THREE.Group();
    const w = hz.x2 - hz.x1;
    const cx = (hz.x1 + hz.x2) * 0.5;
    const tint = hz.tint || 0xa855f7;
    const pool = new THREE.Mesh(
      new THREE.BoxGeometry(w, hz.h || 1.4, 4.2),
      new THREE.MeshBasicMaterial({ color: tint, transparent: true, opacity: 0.52, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    pool.position.set(cx, hz.y + (hz.h || 1.4) * 0.5, 0);
    grp.add(pool);
    const crust = new THREE.Mesh(
      new THREE.PlaneGeometry(w, 0.28),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.85, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })
    );
    crust.position.set(cx, hz.y + (hz.h || 1.4) - 0.04, 0.45);
    grp.add(crust);
    return grp;
  }

  function toggleHDMode() {
    state.hdEnabled = !state.hdEnabled;
    return state.hdEnabled;
  }

  global.REQUIEM_3D = {
    state,
    ORGAN_MOODS,
    BG_URLS,
    ENV_URLS,
    setupLightingAndPostFX,
    resize,
    renderFrame,
    flashSpellLight,
    preloadCoreAndStreamRest,
    setTargetBiome,
    buildGothicRoom,
    initAtmosphere,
    updateAtmosphere,
    buildApothecaryBench3D,
    buildShopStall3D,
    buildLymphPortal3D,
    buildSpiritVial3D,
    buildSecretWall3D,
    buildTreasure3D,
    buildLever3D,
    buildShortcutGate3D,
    buildCrumblePlatform3D,
    buildBouncePad3D,
    buildHazardPool3D,
    createPlayerPuppet25D,
    updatePlayerPuppet25D,
    buildPlayerRig3D,
    updatePlayerRig,
    createEnemyMesh3D,
    updateEnemyRig,
    spawnSpirit3D,
    cloneModel,
    cloneVfxWeapon,
    createSlashRibbon,
    createRuneCircle,
    createGlowParticleMesh,
    createContactShadow,
    toggleHDMode,
  };
})(typeof window !== 'undefined' ? window : globalThis);
