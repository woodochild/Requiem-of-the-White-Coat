// =============================================================================
// 《白袍鎮魂曲：抗菌譜探險》 模組四 v3：Ender Lilies 實體武器揮砍骨架＋水墨刀鋒引擎 (combat_vfx_3d.js)
// ・仿《Ender Lilies》黑騎士：為全部 15 位精靈建立 2.5D 實體武器旋轉軸（Pivot Rig）
//   出招時呈現完整「後仰舉劍蓄力 → 扭身前踏＋實體劍高速揮斬 180° → 刀尖同步水墨月弧 → 收劍停頓」
// ・三連斬每段揮刀軌跡皆獨立（第1刀高舉下劈 / 第2刀低手上挑 / 第3刀蓄力重橫斬）
// ・長槍真實後收突刺、戰錘過頂重砸、靈弓真實拉弦放箭、雙刃交叉連揮
// ・完整保留 15 位原圖正確朝向與 15×23 臨床抗菌譜機制
// =============================================================================
(function (global) {
  'use strict';

  const SPIRIT_NATURAL_FACING = {
    spirit_augmentin:   1,
    spirit_azithro:     1,
    spirit_cefazolin:   1,
    spirit_cefepime:    1,
    spirit_ceftri:     -1,
    spirit_colistin:    1,
    spirit_dapto:       1,
    spirit_doxy:        1,
    spirit_fluco:       1,
    spirit_levo:        1,
    spirit_linezolid:   1,
    spirit_mero:        1,
    spirit_metro:       1,
    spirit_tazocin:    -1,
    spirit_vanco:       1
  };

  function getSpiritFlipX(spiritKey, attackDir) {
    const nat = SPIRIT_NATURAL_FACING[spiritKey] || 1;
    return (attackDir >= 0 ? 1 : -1) * nat;
  }

  // ---------------------------------------------------------------------------
  // 1. Hand-Painted Gothic Weapon Texture Factory (Cached 512x160 Metallic Sprites)
  //    Pivot is anchored cleanly at the handle/grip (x = 0.14 of canvas) pointing +X!
  // ---------------------------------------------------------------------------
  const weaponTexCache = new Map();

  function getWeaponTexture(kind, accentHex) {
    const key = `${kind}_${accentHex}`;
    if (weaponTexCache.has(key)) return weaponTexCache.get(key);
    const c = document.createElement('canvas');
    c.width = 512; c.height = 160;
    const g = c.getContext('2d');
    const col = '#' + (accentHex & 0xffffff).toString(16).padStart(6, '0');
    const cy = 80;

    g.clearRect(0, 0, 512, 160);
    g.lineCap = 'round'; g.lineJoin = 'round';

    if (kind === 'greatsword' || kind === 'shield_blade') {
      // Soft runic aura along the steel blade
      const aura = g.createLinearGradient(110, cy, 495, cy);
      aura.addColorStop(0, 'rgba(255,255,255,0)');
      aura.addColorStop(0.55, col + '55');
      aura.addColorStop(1, '#ffffffaa');
      g.fillStyle = aura;
      g.beginPath();
      g.moveTo(118, cy - 26); g.lineTo(445, cy - 22); g.lineTo(504, cy);
      g.lineTo(445, cy + 22); g.lineTo(118, cy + 26); g.closePath();
      g.fill();

      // Tempered steel greatsword blade (upper bright bevel + lower dark fuller)
      const bladeTop = g.createLinearGradient(120, cy - 16, 492, cy);
      bladeTop.addColorStop(0, '#cbd5e1'); bladeTop.addColorStop(0.65, '#f8fafc'); bladeTop.addColorStop(1, '#ffffff');
      g.fillStyle = bladeTop;
      g.beginPath();
      g.moveTo(122, cy - 15); g.lineTo(436, cy - 12); g.lineTo(494, cy); g.lineTo(122, cy); g.closePath();
      g.fill();

      const bladeBot = g.createLinearGradient(120, cy, 492, cy + 16);
      bladeBot.addColorStop(0, '#475569'); bladeBot.addColorStop(0.6, '#94a3b8'); bladeBot.addColorStop(1, '#e2e8f0');
      g.fillStyle = bladeBot;
      g.beginPath();
      g.moveTo(122, cy); g.lineTo(494, cy); g.lineTo(436, cy + 12); g.lineTo(122, cy + 15); g.closePath();
      g.fill();

      // Glowing central rune fuller
      g.strokeStyle = col; g.lineWidth = 4;
      g.beginPath(); g.moveTo(132, cy); g.lineTo(430, cy); g.stroke();
      g.strokeStyle = '#ffffff'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(135, cy); g.lineTo(458, cy); g.stroke();

      // Ornate gothic crossguard & wrapped hilt
      g.fillStyle = '#334155';
      g.fillRect(42, cy - 6, 78, 12);
      g.fillStyle = '#f8fafc';
      g.beginPath();
      g.moveTo(112, cy - 42); g.lineTo(130, cy - 18); g.lineTo(130, cy + 18);
      g.lineTo(112, cy + 42); g.lineTo(104, cy + 16); g.lineTo(104, cy - 16); g.closePath();
      g.fill();
      g.strokeStyle = col; g.lineWidth = 2.5; g.stroke();
      // Pommel gem
      g.fillStyle = col; g.beginPath(); g.arc(36, cy, 11, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(33, cy - 3, 4, 0, Math.PI * 2); g.fill();
    } else if (kind === 'lance') {
      // Tapered gothic astral jousting lance
      const shaft = g.createLinearGradient(25, cy, 320, cy);
      shaft.addColorStop(0, '#334155'); shaft.addColorStop(1, '#cbd5e1');
      g.fillStyle = shaft;
      g.beginPath();
      g.moveTo(22, cy - 9); g.lineTo(285, cy - 6); g.lineTo(285, cy + 6); g.lineTo(22, cy + 9); g.closePath();
      g.fill();
      // Ornate lance guard cone
      g.fillStyle = '#e2e8f0';
      g.beginPath();
      g.moveTo(125, cy - 28); g.lineTo(175, cy - 12); g.lineTo(175, cy + 12); g.lineTo(125, cy + 28); g.closePath();
      g.fill();
      // Blazing spiral astral spearhead
      const head = g.createLinearGradient(260, cy, 504, cy);
      head.addColorStop(0, col); head.addColorStop(0.65, '#ffffff'); head.addColorStop(1, '#ffffff');
      g.fillStyle = head;
      g.beginPath();
      g.moveTo(275, cy - 22); g.lineTo(506, cy); g.lineTo(275, cy + 22); g.lineTo(295, cy); g.closePath();
      g.fill();
      g.strokeStyle = col; g.lineWidth = 4;
      g.beginPath(); g.moveTo(185, cy - 8); g.quadraticCurveTo(310, cy + 14, 465, cy); g.stroke();
    } else if (kind === 'warhammer') {
      // Heavy gilded gothic warhammer
      g.fillStyle = '#475569';
      g.fillRect(28, cy - 7, 360, 14);
      g.strokeStyle = '#fbbf24'; g.lineWidth = 2; g.strokeRect(28, cy - 7, 360, 14);
      // Giant ornate hammer head
      const hGrad = g.createLinearGradient(355, cy - 62, 465, cy + 62);
      hGrad.addColorStop(0, '#fef08a'); hGrad.addColorStop(0.5, '#d97706'); hGrad.addColorStop(1, '#78350f');
      g.fillStyle = hGrad;
      g.beginPath();
      g.roundRect(352, cy - 60, 108, 120, 14);
      g.fill();
      g.strokeStyle = '#ffffff'; g.lineWidth = 3.5; g.stroke();
      // Glowing cathedral cross inlay
      g.fillStyle = '#ffffff';
      g.fillRect(398, cy - 36, 16, 72);
      g.fillRect(374, cy - 8, 64, 16);
    } else if (kind === 'dagger') {
      // Curved silver-emerald crescent assassin blade
      const dg = g.createLinearGradient(95, cy, 460, cy);
      dg.addColorStop(0, col); dg.addColorStop(0.6, '#ffffff'); dg.addColorStop(1, '#ffffff');
      g.fillStyle = dg;
      g.beginPath();
      g.moveTo(115, cy - 10); g.quadraticCurveTo(300, cy - 34, 468, cy - 4);
      g.quadraticCurveTo(310, cy + 18, 115, cy + 12); g.closePath();
      g.fill();
      g.fillStyle = '#1e293b'; g.fillRect(48, cy - 6, 72, 12);
      g.fillStyle = col; g.beginPath(); g.arc(116, cy, 12, 0, Math.PI * 2); g.fill();
    } else if (kind === 'bow') {
      // Luminous curved celestial recurve bow (oriented vertically at x=250)
      g.strokeStyle = col; g.lineWidth = 10;
      g.beginPath(); g.moveTo(190, 16); g.quadraticCurveTo(330, cy, 190, 144); g.stroke();
      g.strokeStyle = '#ffffff'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(190, 16); g.quadraticCurveTo(324, cy, 190, 144); g.stroke();
      // Taut glowing bowstring
      g.strokeStyle = '#e0f2fe'; g.lineWidth = 2.5;
      g.beginPath(); g.moveTo(190, 16); g.lineTo(148, cy); g.lineTo(190, 144); g.stroke();
      // Nocked arrow
      g.strokeStyle = '#ffffff'; g.lineWidth = 5;
      g.beginPath(); g.moveTo(148, cy); g.lineTo(435, cy); g.stroke();
      g.fillStyle = '#ffffff';
      g.beginPath(); g.moveTo(458, cy); g.lineTo(420, cy - 14); g.lineTo(420, cy + 14); g.closePath(); g.fill();
    } else {
      // Gothic cathedral staff / wand
      g.fillStyle = '#475569'; g.fillRect(36, cy - 5, 360, 10);
      g.strokeStyle = col; g.lineWidth = 5;
      g.beginPath(); g.arc(416, cy, 34, 0, Math.PI * 2); g.stroke();
      const orb = g.createRadialGradient(416, cy, 4, 416, cy, 30);
      orb.addColorStop(0, '#ffffff'); orb.addColorStop(0.5, col); orb.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = orb; g.beginPath(); g.arc(416, cy, 30, 0, Math.PI * 2); g.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    weaponTexCache.set(key, tex);
    return tex;
  }

  // Creates an articulated weapon pivot group whose origin (0,0,0) is the hand grip!
  function createWeaponPivot(kind, length, accentHex, facing) {
    const pivot = new THREE.Group();
    const tex = getWeaponTexture(kind, accentHex);
    const height = length * (160 / 512);
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(length, height),
      new THREE.MeshBasicMaterial({
        map: tex, transparent: true, opacity: 0.98, side: THREE.DoubleSide, depthWrite: false
      })
    );
    // Offset blade outward from hand grip (x = 0.14 on canvas -> +0.36 * length)
    plane.position.set(length * 0.36, 0, 0);
    pivot.add(plane);
    // Subtle blade-tip glow flare
    const tipGlow = createAnimeStarFlash(height * 1.15, 0xffffff, accentHex);
    tipGlow.position.set(length * 0.78, 0, 0.02);
    pivot.add(tipGlow);

    const wrap = new THREE.Group();
    wrap.add(pivot);
    if (facing < 0) wrap.scale.x = -1;
    wrap.userData.pivot = pivot;
    wrap.userData.planeMat = plane.material;
    return wrap;
  }

  // ---------------------------------------------------------------------------
  // 2. Custom GLSL Painterly / Calligraphic Shaders
  // ---------------------------------------------------------------------------
  function createCalligraphicSlash(radius, thickness, arcSpan, coreHex, edgeHex, inkHex = 0x0b1020) {
    const size = (radius + thickness) * 2.25;
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.NormalBlending,
      uniforms: {
        uCore: { value: new THREE.Color(coreHex) },
        uEdge: { value: new THREE.Color(edgeHex) },
        uInk:  { value: new THREE.Color(inkHex) },
        uProgress: { value: 0.0 },
        uAlpha:    { value: 1.0 },
        uArcSpan:  { value: arcSpan },
        uThick:    { value: thickness / Math.max(0.5, radius + thickness) },
        uRadNorm:  { value: radius / Math.max(0.5, radius + thickness) }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv * 2.0 - 1.0;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uCore;
        uniform vec3 uEdge;
        uniform vec3 uInk;
        uniform float uProgress;
        uniform float uAlpha;
        uniform float uArcSpan;
        uniform float uThick;
        uniform float uRadNorm;
        varying vec2 vUv;

        void main() {
          float r = length(vUv);
          float ang = atan(vUv.y, vUv.x);
          float halfArc = uArcSpan * 0.5;
          float t = (ang + halfArc) / max(0.001, uArcSpan);
          if (t < 0.0 || t > 1.0) discard;

          float head = smoothstep(0.0, 1.0, min(1.0, uProgress * 1.65));
          float tail = smoothstep(0.0, 1.0, max(0.0, (uProgress - 0.28) / 0.72));
          float sweepMask = smoothstep(tail - 0.12, tail + 0.18, t) * (1.0 - smoothstep(head - 0.06, head + 0.04, t));

          float taper = pow(sin(t * 3.14159265), 0.72) * (0.65 + 0.55 * t);
          float localHalfThick = max(0.006, uThick * 0.56 * taper);
          float distFromArc = abs(r - uRadNorm);

          float body = 1.0 - smoothstep(localHalfThick * 0.35, localHalfThick, distFromArc);
          float core = 1.0 - smoothstep(0.0, localHalfThick * 0.42, distFromArc);
          float brush = 0.86 + 0.14 * sin(t * 26.0 + distFromArc * 45.0);
          float inkRim = (1.0 - smoothstep(localHalfThick * 0.75, localHalfThick * 1.42, distFromArc)) * (1.0 - body) * 0.52;

          float alpha = (body * brush + inkRim) * sweepMask * uAlpha;
          if (alpha < 0.015) discard;

          vec3 col = mix(uEdge, uCore, clamp(core * 1.25, 0.0, 1.0));
          col = mix(uInk, col, clamp(body * 1.4, 0.0, 1.0));
          gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.96));
        }
      `
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
    mesh.userData.isShaderFade = true;
    return mesh;
  }

  function createAstralBeam(length, height, coreHex, edgeHex) {
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: {
        uCore: { value: new THREE.Color(coreHex) },
        uEdge: { value: new THREE.Color(edgeHex) },
        uProgress: { value: 0.0 }, uAlpha: { value: 1.0 }
      },
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform vec3 uCore; uniform vec3 uEdge; uniform float uProgress; uniform float uAlpha; varying vec2 vUv;
        void main() {
          float x = vUv.x; float y = abs(vUv.y - 0.5) * 2.0;
          float env = smoothstep(0.0, 0.22, x) * smoothstep(1.0, 0.74, x);
          float pinch = mix(0.28, 1.0, env) * (1.0 - uProgress * 0.45);
          float wave = 0.85 + 0.15 * sin(x * 24.0 - uProgress * 18.0);
          float outer = exp(-pow(y / max(0.05, pinch * 0.58), 2.0)) * env * wave;
          float inner = exp(-pow(y / max(0.02, pinch * 0.19), 2.0)) * env;
          float alpha = (outer * 0.85 + inner * 0.95) * uAlpha;
          if (alpha < 0.01) discard;
          gl_FragColor = vec4(mix(uEdge, uCore, clamp(inner * 1.2, 0.0, 1.0)), clamp(alpha, 0.0, 0.98));
        }
      `
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(length, height), mat);
    mesh.userData.isShaderFade = true;
    return mesh;
  }

  function createSacredVeil(width, height, coreHex, edgeHex) {
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: {
        uCore: { value: new THREE.Color(coreHex) },
        uEdge: { value: new THREE.Color(edgeHex) },
        uProgress: { value: 0.0 }, uAlpha: { value: 1.0 }
      },
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform vec3 uCore; uniform vec3 uEdge; uniform float uProgress; uniform float uAlpha; varying vec2 vUv;
        void main() {
          float x = abs(vUv.x - 0.5) * 2.0; float y = vUv.y;
          float vFade = smoothstep(0.0, 0.14, y) * smoothstep(1.0, 0.20, y);
          float streak = 0.78 + 0.22 * sin(vUv.x * 18.0 + y * 5.0 - uProgress * 10.0);
          float wScale = 1.0 - uProgress * 0.42;
          float glow = exp(-pow(x / max(0.08, 0.55 * wScale), 2.0)) * vFade * streak;
          float core = exp(-pow(x / max(0.04, 0.18 * wScale), 2.0)) * vFade;
          float alpha = (glow * 0.72 + core * 0.85) * uAlpha;
          if (alpha < 0.01) discard;
          gl_FragColor = vec4(mix(uEdge, uCore, clamp(core * 1.15, 0.0, 1.0)), clamp(alpha, 0.0, 0.92));
        }
      `
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
    mesh.userData.isShaderFade = true;
    return mesh;
  }

  function createCathedralSeal(radius, edgeHex, coreHex = 0xffffff) {
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: {
        uEdge: { value: new THREE.Color(edgeHex) },
        uCore: { value: new THREE.Color(coreHex) },
        uAlpha: { value: 1.0 }, uProgress: { value: 0.0 }
      },
      vertexShader: `varying vec2 vUv; void main() { vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform vec3 uEdge; uniform vec3 uCore; uniform float uAlpha; uniform float uProgress; varying vec2 vUv;
        void main() {
          float r = length(vUv); if (r > 1.0) discard;
          float a = atan(vUv.y, vUv.x) + uProgress * 1.4;
          float outerRing = exp(-pow((r - 0.86) / 0.032, 2.0));
          float innerRing = exp(-pow((r - 0.62) / 0.022, 2.0));
          float petals = exp(-pow((r - (0.74 + 0.08 * cos(a * 6.0))) / 0.018, 2.0));
          float star = exp(-pow((r - (0.38 + 0.14 * abs(cos(a * 3.0)))) / 0.018, 2.0));
          float sig = clamp(outerRing + innerRing * 0.75 + petals * 0.8 + star * 0.65, 0.0, 1.2);
          float alpha = sig * uAlpha * 0.82;
          if (alpha < 0.015) discard;
          gl_FragColor = vec4(mix(uEdge, uCore, clamp(outerRing * 0.7 + star * 0.5, 0.0, 1.0)), alpha);
        }
      `
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2.1, radius * 2.1), mat);
    mesh.userData.isShaderFade = true;
    return mesh;
  }

  function createAnimeStarFlash(size, coreHex, edgeHex) {
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: {
        uCore: { value: new THREE.Color(coreHex) },
        uEdge: { value: new THREE.Color(edgeHex) },
        uAlpha: { value: 1.0 }
      },
      vertexShader: `varying vec2 vUv; void main() { vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform vec3 uCore; uniform vec3 uEdge; uniform float uAlpha; varying vec2 vUv;
        void main() {
          vec2 p = abs(vUv);
          float hRay = exp(-p.y * 16.0) * exp(-p.x * 2.2);
          float vRay = exp(-p.x * 16.0) * exp(-p.y * 2.6);
          float center = exp(-length(p) * 5.2);
          float lum = clamp(hRay + vRay * 0.85 + center, 0.0, 1.3);
          float alpha = lum * uAlpha;
          if (alpha < 0.02) discard;
          gl_FragColor = vec4(mix(uEdge, uCore, clamp(center + hRay * 0.55, 0.0, 1.0)), clamp(alpha, 0.0, 0.98));
        }
      `
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
    mesh.userData.isShaderFade = true;
    return mesh;
  }

  // ===========================================================================
  // 3. MAIN EXECUTION ENTRY — ARTICULATED WEAPON SWING + BLADE-LOCKED SLASHES
  // ===========================================================================
  function executeAttack(style, ctx) {
    const R3D = global.REQUIEM_3D;
    if (!R3D) return false;

    const {
      drug, dir, castRoomId, roomW,
      player, game, fxGroup, activeEnemies, activeParticles, activePlayerProj, activeDotFields,
      spriteTextures,
      getCurrentRoomId, getRoom,
      spawnAnimatedSpirit, spawnBurst, spawnFloat, applyAntibioticHit, playSFX,
      spawnLightningArc
    } = ctx;

    const isSameRoom = () => !player.isDead && getCurrentRoomId() === castRoomId;

    // Helper: spawn a blade-synchronized calligraphic crescent arc
    const spawnInkSlash = (x, y, radius, thick, arcSpan, coreHex, edgeHex, rotZ, facing, life, vx = 0, spinZ = 0, grow = 0.35, flipY = false) => {
      const m = createCalligraphicSlash(radius, thick, arcSpan, coreHex, edgeHex);
      m.position.set(x, y, 0.52);
      m.rotation.z = rotZ;
      m.scale.set(facing < 0 ? -1 : 1, flipY ? -1 : 1, 1);
      fxGroup.add(m);
      activeParticles.push({
        mesh: m, life, maxLife: life, vx, vy: 0, spinZ, grow,
        onUpdate: (pt) => { m.material.uniforms.uProgress.value = 1 - Math.max(0, pt.life / pt.maxLife); }
      });
      return m;
    };

    const spawnStarFlash = (x, y, size, coreHex, edgeHex, life = 0.20, rotZ = 0) => {
      const m = createAnimeStarFlash(size, coreHex, edgeHex);
      m.position.set(x, y, 0.56);
      m.rotation.z = rotZ;
      fxGroup.add(m);
      activeParticles.push({ mesh: m, life, maxLife: life, vx: 0, vy: 0, grow: 1.4, spinZ: 1.5 });
      return m;
    };

    const spawnPetals = (x, y, hex, count = 5, spreadVx = 3.2, baseVy = 1.6) => {
      for (let i = 0; i < count; i++) {
        const pMesh = new THREE.Mesh(
          new THREE.PlaneGeometry(0.16, 0.08),
          new THREE.MeshBasicMaterial({
            color: i % 2 === 0 ? 0xffffff : hex,
            transparent: true, opacity: 0.88, side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending, depthWrite: false
          })
        );
        pMesh.position.set(x + (Math.random() - 0.5) * 1.1, y + (Math.random() - 0.5) * 0.9, 0.44);
        pMesh.rotation.z = Math.random() * Math.PI;
        fxGroup.add(pMesh);
        activeParticles.push({
          mesh: pMesh, life: 0.45 + Math.random() * 0.35, maxLife: 0.8,
          vx: (Math.random() - 0.5) * spreadVx + dir * 1.2,
          vy: baseVy + (Math.random() - 0.5) * 1.5,
          grav: 1.8, spinZ: (Math.random() - 0.5) * 7
        });
      }
    };

    const spawnSpiritGhost = (spiritKey, x, y, size, facing, tintHex, life = 0.18, opacity = 0.30) => {
      const tex = spriteTextures && (spriteTextures[spiritKey] || spriteTextures.spirit_cefazolin);
      if (!tex) return;
      const mat = new THREE.MeshBasicMaterial({
        map: tex, color: tintHex, transparent: true, opacity,
        side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
      });
      const gm = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
      gm.position.set(x, y, 0.30);
      gm.scale.set(getSpiritFlipX(spiritKey, facing), 1, 1);
      fxGroup.add(gm);
      activeParticles.push({ mesh: gm, life, maxLife: life, vx: 0, vy: 0.22, baseOpacity: opacity });
    };

    const buildCelestialArrow = (len, width, coreHex, edgeHex) => {
      const grp = new THREE.Group();
      const beam = createAstralBeam(len, width * 2.8, coreHex, edgeHex);
      const flare = createAnimeStarFlash(width * 3.4, coreHex, edgeHex);
      flare.position.x = len * 0.36;
      grp.add(beam, flare);
      return grp;
    };

    const spawnGroundSeal = (x, y, radius, edgeHex, life = 0.65) => {
      const seal = createCathedralSeal(radius, edgeHex, 0xffffff);
      seal.rotation.x = -Math.PI / 2;
      seal.position.set(x, y + 0.08, 0.25);
      fxGroup.add(seal);
      activeParticles.push({
        mesh: seal, life, maxLife: life, vx: 0, vy: 0, grow: 0.55,
        onUpdate: (pt) => { seal.material.uniforms.uProgress.value = 1 - Math.max(0, pt.life / pt.maxLife); }
      });
      return seal;
    };

    const spawnLightVeil = (x, baseY, width, height, coreHex, edgeHex, life = 0.48) => {
      const veil = createSacredVeil(width, height, coreHex, edgeHex);
      veil.position.set(x, baseY + height * 0.5, 0.44);
      fxGroup.add(veil);
      activeParticles.push({
        mesh: veil, life, maxLife: life, vx: 0, vy: 0.2,
        onUpdate: (pt) => { veil.material.uniforms.uProgress.value = 1 - Math.max(0, pt.life / pt.maxLife); }
      });
      return veil;
    };

    // -------------------------------------------------------------------------
    // CORE UMBRAL-KNIGHT ARTICULATED WEAPON SWING ENGINE!
    // Spawns the summoned spirit + mounts a real pivoting painted weapon right
    // at their shoulder/hand, driving Windup -> Blazing 180° Cleave -> Follow-Through!
    // -------------------------------------------------------------------------
    const spawnWeaponSwingSpirit = (spiritKey, cfg) => {
      const startX = cfg.x, startY = cfg.y;
      const lungeX = cfg.lungeX || (dir * 1.6);
      const lungeY = cfg.lungeY || 0.10;
      const life = cfg.life || 0.44;
      const wepKind = cfg.weaponKind || 'greatsword';
      const wepLen = cfg.weaponLen || 3.4;
      const wepHex = cfg.hex || 0x7dd3fc;
      const startAng = cfg.startAng != null ? cfg.startAng : 2.15;  // +123 deg (raised high overhead!)
      const endAng   = cfg.endAng   != null ? cfg.endAng   : -0.95; // -55 deg (cleaved down-forward!)
      const thrustDist = cfg.thrustDist || 0;
      const onApex = cfg.onApex || null;
      const customUpdate = cfg.onUpdate || null;

      // Mount physical weapon pivot directly inside the spirit's THREE.Group!
      const wepWrap = createWeaponPivot(wepKind, wepLen, wepHex, dir);
      wepWrap.position.set(dir * 0.22, -0.06, 0.12);
      const wepPivot = wepWrap.userData.pivot;
      wepPivot.rotation.z = startAng;

      let apexFired = false;
      const sp = spawnAnimatedSpirit(spiritKey, {
        x: startX, y: startY, facing: dir,
        life, size: cfg.size || 2.95, hex: wepHex,
        vx: 0, vy: 0,
        onUpdate: (s, dt) => {
          const p = 1 - Math.max(0, s.life / s.maxLife); // 0 -> 1
          let bodyEase = 0, swingU = 0;

          if (p < 0.22) {
            // BEAT 1: WINDUP — lean back, raise sword high behind shoulder!
            const w = p / 0.22;
            bodyEase = -0.22 * Math.sin(w * Math.PI * 0.5);
            swingU = 0;
            wepPivot.rotation.z = startAng + Math.sin(w * Math.PI * 0.5) * (startAng > endAng ? 0.18 : -0.18);
            s.mesh.rotation.z = dir * 0.16 * w;
            s.mesh.scale.set(1 - 0.08 * w, 1 + 0.06 * w, 1);
          } else if (p < 0.58) {
            // BEAT 2: BLAZING CLEAVE — explosive torso twist + 180° physical blade sweep!
            const c = (p - 0.22) / 0.36;
            const quart = 1 - Math.pow(1 - c, 4);
            bodyEase = -0.22 + 1.22 * quart;
            swingU = quart;
            wepPivot.rotation.z = startAng + (endAng - startAng) * quart;
            if (thrustDist > 0) {
              wepPivot.position.x = -0.45 + (0.45 + thrustDist) * quart;
            }
            s.mesh.rotation.z = dir * (0.16 - 0.42 * quart);
            // Kinetic anime stretch during peak swing speed!
            const stretch = Math.sin(c * Math.PI) * 0.16;
            s.mesh.scale.set(1 + stretch, 1 - stretch * 0.65, 1);
            if (!apexFired && c >= 0.16) {
              apexFired = true;
              if (onApex) onApex(s);
            }
          } else {
            // BEAT 3: FOLLOW-THROUGH — crisp stance hold + ethereal petal dissolve!
            const f = (p - 0.58) / 0.42;
            bodyEase = 1.0 + f * 0.10;
            wepPivot.rotation.z = endAng + (endAng > startAng ? 0.08 : -0.08) * f;
            s.mesh.rotation.z = -dir * 0.26 * (1 - f * 0.55);
            s.mesh.scale.set(1, 1, 1);
            if (wepWrap.userData.planeMat) {
              wepWrap.userData.planeMat.opacity = Math.max(0, (1 - f) * 0.98);
            }
          }

          s.mesh.position.x = startX + lungeX * bodyEase;
          s.mesh.position.y = startY + lungeY * Math.max(0, bodyEase) + (p > 0.65 ? (p - 0.65) * 0.55 : 0);
          if (customUpdate) customUpdate(s, dt, p, swingU);
        }
      });
      sp.mesh.add(wepWrap);
      return sp;
    };

    // =========================================================================
    // 1. Cefazolin 銀白聖劍騎士：正宗黑騎士三連實體揮劍（1下劈 / 2上挑 / 3大迴旋重斬）
    // =========================================================================
    if (style === 'sword_combo3') {
      const step = (player.cezComboTimer > 0 ? (player.cezCombo % 3) + 1 : 1);
      player.cezCombo = step;
      player.cezComboTimer = 0.95;
      const isFinisher = step === 3;
      const edgeHex = step === 2 ? 0xfda4af : (step === 3 ? 0x38bdf8 : 0x7dd3fc);

      // Authentic distinct 3-hit Umbral Knight swing arcs!
      const startAng = step === 1 ? 2.25 : (step === 2 ? -1.45 : 2.55);
      const endAng   = step === 1 ? -1.05 : (step === 2 ? 1.85 : -1.55);

      spawnWeaponSwingSpirit(drug.spiritKey, {
        x: player.x + dir * 0.85, y: player.y + 1.48,
        lungeX: dir * (isFinisher ? 2.45 : 1.45),
        lungeY: step === 1 ? 0.12 : (step === 2 ? 0.42 : 0.18),
        life: isFinisher ? 0.54 : 0.40,
        size: isFinisher ? 3.2 : 2.85,
        weaponKind: 'greatsword',
        weaponLen: isFinisher ? 4.35 : 3.55,
        hex: edgeHex,
        startAng, endAng,
        onApex: (s) => {
          const sx = s.mesh.position.x + dir * 0.65;
          const sy = s.mesh.position.y - 0.05;
          // Blade-tip-synchronized calligraphic crescent slash!
          spawnInkSlash(
            sx, sy,
            isFinisher ? 2.85 : 2.25, isFinisher ? 0.95 : 0.72,
            isFinisher ? Math.PI * 1.55 : Math.PI * 1.18,
            0xffffff, edgeHex,
            step === 1 ? 0.28 : (step === 2 ? -0.35 : 0.08),
            dir, isFinisher ? 0.34 : 0.24, dir * (isFinisher ? 4.2 : 1.8),
            step === 2 ? dir * 4.5 : -dir * 4.8,
            isFinisher ? 0.55 : 0.32,
            step === 2 // flip arc vertically for upward uppercut!
          );
          if (isFinisher) {
            spawnInkSlash(sx + dir * 0.3, sy + 0.05, 2.35, 0.55, Math.PI * 1.32, 0xffffff, 0xe0f2fe, -0.45, dir, 0.28, dir * 5.2, dir * 5.0, 0.45);
            spawnStarFlash(sx + dir * 2.1, sy, 2.8, 0xffffff, 0x7dd3fc, 0.26, 0.4);
            spawnPetals(sx + dir * 1.6, sy, 0xbae6fd, 7, 4.2, 2.0);
            spawnFloat(player.x + dir * 1.6, player.y + 2.55, '✦ 銀月終結斬!', '#7dd3fc');
            game.shake = Math.max(game.shake, 0.18);
          } else {
            spawnPetals(sx + dir * 1.4, sy, edgeHex, 3, 2.4, 1.3);
          }
          R3D.flashSpellLight(sx + dir * 1.2, sy, edgeHex, isFinisher ? 3.2 : 1.9, 0.22, 10);
        },
        onUpdate: (s, dt, p) => {
          if (isFinisher && p > 0.22 && p < 0.58 && Math.random() < 0.42) {
            spawnSpiritGhost(drug.spiritKey, s.mesh.position.x, s.mesh.position.y, 3.05, dir, 0x7dd3fc, 0.16, 0.30);
          }
        }
      });

      const reach = isFinisher ? 5.8 : 4.6;
      const mult = isFinisher ? 1.45 : (step === 2 ? 1.1 : 1.0);
      activeEnemies.forEach(e => {
        const dx = e.x - player.x, dy = Math.abs(e.y - player.y);
        if (dx * dir >= -0.6 && dx * dir <= reach && dy <= 3.0) {
          const hit = applyAntibioticHit(drug, e, mult);
          if (hit) {
            spawnStarFlash(e.x, e.y + e.h * 0.5, isFinisher ? 2.4 : 1.75, 0xffffff, edgeHex, 0.20, Math.random() * 1.2);
            if (isFinisher) e.vx = dir * 10.5;
          }
        }
      });
      return true;
    }

    // =========================================================================
    // 2. Augmentin 聖盾雙生騎士：雙重實體聖劍破盾連斬
    // =========================================================================
    if (style === 'twin_shield_wave') {
      spawnWeaponSwingSpirit(drug.spiritKey, {
        x: player.x + dir * 0.85, y: player.y + 1.48,
        lungeX: dir * 2.1, lungeY: 0.12, life: 0.54, size: 3.1,
        weaponKind: 'shield_blade', weaponLen: 3.85, hex: 0x34d399,
        startAng: 2.1, endAng: -1.1,
        onApex: (s) => {
          spawnInkSlash(s.mesh.position.x + dir * 0.75, s.mesh.position.y, 2.35, 0.82, Math.PI * 1.2, 0xffffff, 0x34d399, 0.15, dir, 0.30, dir * 4.8, -dir * 3.2, 0.45);
          spawnStarFlash(s.mesh.position.x + dir * 1.9, s.mesh.position.y, 2.3, 0xffffff, 0xfde047, 0.24, 0);
          spawnPetals(s.mesh.position.x + dir * 1.5, s.mesh.position.y, 0x6ee7b7, 5, 3.4, 1.5);
          R3D.flashSpellLight(s.mesh.position.x + dir * 1.6, s.mesh.position.y, 0x34d399, 2.8, 0.26, 11);
        }
      });

      activeEnemies.forEach(e => {
        const dx = e.x - player.x, dy = Math.abs(e.y - player.y);
        if (dx * dir >= -0.6 && dx * dir <= 6.2 && dy <= 3.1) {
          applyAntibioticHit(drug, e, 0.72, { breakShield: 2.3 });
          spawnStarFlash(e.x, e.y + e.h * 0.5, 1.9, 0xffffff, 0x34d399, 0.22, 0.4);
          e.vx = dir * 6.5;
        }
      });
      setTimeout(() => {
        if (!isSameRoom()) return;
        playSFX('atk_augmentin');
        spawnInkSlash(player.x + dir * 2.4, player.y + 1.45, 2.45, 0.72, Math.PI * 1.25, 0xffffff, 0xfde047, -0.35, dir, 0.28, dir * 6.0, dir * 4.2, 0.45, true);
        activeEnemies.forEach(e => {
          const dx = e.x - player.x, dy = Math.abs(e.y - player.y);
          if (dx * dir >= -0.6 && dx * dir <= 6.8 && dy <= 3.1) {
            applyAntibioticHit(drug, e, 0.72, { breakShield: 2.0 });
          }
        });
      }, 155);
      return true;
    }

    // =========================================================================
    // 3. Azithromycin 星塵弓靈：實體靈弓滿弦連射追蹤箭
    // =========================================================================
    if (style === 'homing_arrows3') {
      spawnWeaponSwingSpirit(drug.spiritKey, {
        x: player.x - dir * 0.2, y: player.y + 2.0,
        lungeX: -dir * 0.45, lungeY: 0.18, life: 0.52, size: 2.9,
        weaponKind: 'bow', weaponLen: 2.6, hex: 0x38bdf8,
        startAng: 0.12, endAng: -0.08,
        onApex: (s) => {
          spawnStarFlash(s.mesh.position.x + dir * 1.1, s.mesh.position.y, 1.9, 0xffffff, 0x38bdf8, 0.22, 0);
          R3D.flashSpellLight(s.mesh.position.x + dir * 1.1, s.mesh.position.y, 0x38bdf8, 2.2, 0.22, 10);
        }
      });

      [-0.22, 0, 0.22].forEach((ang, idx) => {
        setTimeout(() => {
          if (!isSameRoom()) return;
          const arrow = buildCelestialArrow(1.75, 0.20, 0xffffff, 0x38bdf8);
          arrow.position.set(player.x + dir * 0.9, player.y + 1.9 + (idx - 1) * 0.34, 0.48);
          if (dir < 0) arrow.scale.x = -1;
          fxGroup.add(arrow);
          activePlayerProj.push({
            mesh: arrow, drug, dmgMult: 0.48,
            x: arrow.position.x, y: arrow.position.y,
            vx: Math.cos(ang) * 18 * dir, vy: Math.sin(ang) * 7.8,
            life: 1.4, homing: true, homingSpeed: 18.5, pierce: false, hitIds: new Set()
          });
        }, idx * 65);
      });
      return true;
    }

    // =========================================================================
    // 4. Doxycycline 琥珀獵人：實體琥珀長弓貫穿毒箭
    // =========================================================================
    if (style === 'amber_snipe_arrow') {
      spawnWeaponSwingSpirit(drug.spiritKey, {
        x: player.x - dir * 0.25, y: player.y + 1.82,
        lungeX: -dir * 0.55, lungeY: 0.08, life: 0.54, size: 2.9,
        weaponKind: 'bow', weaponLen: 2.8, hex: 0xf59e0b,
        startAng: 0.06, endAng: -0.06,
        onApex: (s) => {
          spawnStarFlash(s.mesh.position.x + dir * 1.2, s.mesh.position.y, 2.1, 0xffffff, 0xf59e0b, 0.24, 0);
          spawnPetals(s.mesh.position.x + dir * 1.2, s.mesh.position.y, 0xfbbf24, 4, 2.6, 1.2);
          R3D.flashSpellLight(s.mesh.position.x + dir * 1.2, s.mesh.position.y, 0xf59e0b, 2.5, 0.24, 10);
        }
      });

      const snipe = buildCelestialArrow(2.55, 0.24, 0xffffff, 0xf59e0b);
      snipe.position.set(player.x + dir * 1.1, player.y + 1.72, 0.48);
      if (dir < 0) snipe.scale.x = -1;
      fxGroup.add(snipe);
      activePlayerProj.push({
        mesh: snipe, drug, dmgMult: 1.28,
        x: snipe.position.x, y: snipe.position.y,
        vx: dir * 24.5, vy: 0, life: 1.2, homing: false, pierce: true, hitIds: new Set(),
        onHit: (e) => {
          e.poisonTimer = 4.5; e.poisonTick = 0.65; e.poisonDrug = drug;
          spawnStarFlash(e.x, e.y + e.h * 0.5, 2.1, 0xffffff, 0xf59e0b, 0.24, 0.4);
          spawnFloat(e.x, e.y + e.h + 0.5, '☣ 琥珀毒蝕', '#fbbf24');
        }
      });
      return true;
    }

    // =========================================================================
    // 5. Cefepime 蒼藍長槍騎士：實體長槍後收蓄力→螺旋貫穿突刺
    // =========================================================================
    if (style === 'piercing_rail_spear') {
      const beamLen = 13.8;
      spawnWeaponSwingSpirit(drug.spiritKey, {
        x: player.x + dir * 0.75, y: player.y + 1.52,
        lungeX: dir * 2.9, lungeY: 0.05, life: 0.52, size: 3.1,
        weaponKind: 'lance', weaponLen: 4.8, hex: 0x60a5fa,
        startAng: 0.08, endAng: 0.0, thrustDist: 1.8,
        onApex: (s) => {
          const beam = createAstralBeam(beamLen, 1.35, 0xffffff, 0x60a5fa);
          beam.position.set(player.x + dir * (beamLen * 0.5 + 0.8), player.y + 1.48, 0.48);
          if (dir < 0) beam.scale.x = -1;
          fxGroup.add(beam);
          activeParticles.push({
            mesh: beam, life: 0.34, maxLife: 0.34, vx: dir * 3.5, vy: 0,
            onUpdate: (pt) => { beam.material.uniforms.uProgress.value = 1 - Math.max(0, pt.life / pt.maxLife); }
          });
          spawnStarFlash(s.mesh.position.x + dir * 2.2, s.mesh.position.y, 2.6, 0xffffff, 0x93c5fd, 0.24, 0);
          spawnPetals(player.x + dir * 4.5, player.y + 1.48, 0x60a5fa, 7, 5.5, 1.4);
          R3D.flashSpellLight(player.x + dir * 4.2, player.y + 1.5, 0x60a5fa, 3.4, 0.26, 13);
          game.shake = Math.max(game.shake, 0.16);
        },
        onUpdate: (s, dt, p) => {
          if (p > 0.2 && p < 0.58 && Math.random() < 0.45) {
            spawnSpiritGhost(drug.spiritKey, s.mesh.position.x, s.mesh.position.y, 3.0, dir, 0x60a5fa, 0.16, 0.30);
          }
        }
      });

      activeEnemies.forEach(e => {
        const dx = (e.x - player.x) * dir;
        if (dx >= -0.6 && dx <= beamLen + 0.8 && Math.abs(e.y - player.y) <= 2.9) {
          const hit = applyAntibioticHit(drug, e, 1.22);
          if (hit) spawnStarFlash(e.x, e.y + e.h * 0.5, 2.2, 0xffffff, 0x93c5fd, 0.22, 0.5);
        }
      });
      return true;
    }

    // =========================================================================
    // 6. Levofloxacin 疾風雙刃刺客：實體雙匕首三段瞬影連揮
    // =========================================================================
    if (style === 'gale_twin_dash') {
      spawnWeaponSwingSpirit(drug.spiritKey, {
        x: player.x + dir * 0.7, y: player.y + 1.42,
        lungeX: dir * 4.8, lungeY: 0.14, life: 0.52, size: 2.9,
        weaponKind: 'dagger', weaponLen: 3.1, hex: 0x2dd4bf,
        startAng: -1.35, endAng: 1.65,
        onUpdate: (s, dt, p) => {
          if (p > 0.15 && p < 0.72 && Math.random() < 0.52) {
            spawnSpiritGhost(drug.spiritKey, s.mesh.position.x, s.mesh.position.y, 2.85, dir, 0x2dd4bf, 0.16, 0.30);
          }
        }
      });

      const baseX = player.x;
      for (let stp = 0; stp < 3; stp++) {
        setTimeout(() => {
          if (!isSameRoom()) return;
          const sx = Math.max(1.5, Math.min(roomW - 1.5, baseX + dir * (2.0 + stp * 2.15)));
          const sy = player.y + 1.38 + (stp === 1 ? 0.28 : 0);
          spawnInkSlash(
            sx, sy, stp === 2 ? 2.2 : 1.75, 0.56, Math.PI * 1.15,
            0xffffff, stp === 2 ? 0x5eead4 : 0x2dd4bf,
            stp % 2 === 0 ? -0.58 : 0.62, dir, 0.24, dir * 3.8, (stp % 2 === 0 ? -1 : 1) * 5.2, 0.4, stp === 1
          );
          if (stp === 2) {
            spawnInkSlash(sx + dir * 0.3, sy, 2.05, 0.48, Math.PI * 1.05, 0xffffff, 0x99f6e4, 0.68, dir, 0.24, dir * 4.2, -5.5, 0.4);
            spawnStarFlash(sx + dir * 0.4, sy, 2.5, 0xffffff, 0x5eead4, 0.22, 0.78);
          }
          spawnPetals(sx, sy, 0x2dd4bf, 3, 3.2, 1.3);
          R3D.flashSpellLight(sx, sy, 0x2dd4bf, 2.1, 0.16, 9);
          activeEnemies.forEach(e => {
            if (Math.abs(e.x - sx) <= 2.9 && Math.abs(e.y - player.y) <= 2.9) {
              applyAntibioticHit(drug, e, stp === 2 ? 0.56 : 0.42);
            }
          });
        }, stp * 88);
      }
      return true;
    }

    // =========================================================================
    // 7. Metronidazole 幽紫提燈修女：實體聖杖展開幽紫魂火結界
    // =========================================================================
    if (style === 'lantern_dot_field') {
      const fx = Math.max(2, Math.min(roomW - 2, player.x + dir * 4.2));
      spawnWeaponSwingSpirit(drug.spiritKey, {
        x: fx - dir * 0.6, y: player.y + 1.95,
        lungeX: dir * 0.7, lungeY: 0.25, life: 0.75, size: 2.95,
        weaponKind: 'staff', weaponLen: 3.1, hex: 0xc084fc,
        startAng: 1.45, endAng: 0.45
      });
      spawnGroundSeal(fx, player.y, 2.6, 0xc084fc, 0.85);
      spawnLightVeil(fx, player.y, 3.2, 5.2, 0xf3e8ff, 0xa855f7, 0.58);
      spawnPetals(fx, player.y + 1.2, 0xc084fc, 8, 3.5, 2.4);
      R3D.flashSpellLight(fx, player.y + 1.5, 0xa855f7, 2.8, 0.45, 11);

      const sealGrp = createCathedralSeal(2.65, 0xc084fc, 0xe9d5ff);
      sealGrp.rotation.x = -Math.PI / 2;
      sealGrp.position.set(fx, player.y + 0.09, 0.22);
      fxGroup.add(sealGrp);
      activeDotFields.push({
        x: fx, y: player.y, r: 3.8, drug, life: 4.2, tickTimer: 0.1,
        mesh: sealGrp, isLantern: true
      });
      return true;
    }

    // =========================================================================
    // 8. Vancomycin 金珀聖錘守護者：實體巨錘過頂高舉→垂直重砸裂地
    // =========================================================================
    if (style === 'sky_hammer_slam') {
      const tx = Math.max(2, Math.min(roomW - 2, player.x + dir * 3.8));
      const baseY = player.y;
      spawnGroundSeal(tx, baseY, 2.8, 0xfbbf24, 0.52);

      const wepWrap = createWeaponPivot('warhammer', 4.2, 0xfbbf24, dir);
      wepWrap.position.set(dir * 0.15, 0.1, 0.14);
      const wepPivot = wepWrap.userData.pivot;
      wepPivot.rotation.z = 2.45; // Raised high overhead!

      const sp = spawnAnimatedSpirit(drug.spiritKey, {
        x: tx - dir * 0.4, y: baseY + 5.2, facing: dir,
        life: 0.68, size: 3.3, vx: dir * 1.2, vy: -19.0, hex: 0xfbbf24,
        onUpdate: (s, dt) => {
          const p = 1 - Math.max(0, s.life / s.maxLife);
          if (!s.data.slammed) {
            wepPivot.rotation.z = Math.max(-0.55, 2.45 - p * 9.5);
          } else if (wepWrap.userData.planeMat) {
            wepWrap.userData.planeMat.opacity = Math.max(0, 1 - (p - 0.35) * 1.55);
          }
          if (s.mesh.position.y <= baseY + 1.65) {
            s.mesh.position.y = baseY + 1.65; s.vy = 0; s.vx = 0;
            if (!s.data.slammed) {
              s.data.slammed = true;
              wepPivot.rotation.z = -0.58;
              game.shake = Math.max(game.shake, 0.32);
              playSFX('atk_vancomycin');
              spawnLightVeil(tx, baseY, 3.6, 8.2, 0xffffff, 0xf59e0b, 0.44);
              spawnInkSlash(tx, baseY + 1.15, 3.1, 0.95, Math.PI * 1.12, 0xffffff, 0xfbbf24, 0.0, dir, 0.34, 0, -dir * 3.2, 0.6);
              spawnStarFlash(tx, baseY + 0.9, 3.4, 0xffffff, 0xfde047, 0.28, 0);
              spawnPetals(tx, baseY + 0.9, 0xfbbf24, 9, 5.2, 3.2);
              R3D.flashSpellLight(tx, baseY + 1.4, 0xfbbf24, 4.2, 0.34, 14);

              activeEnemies.forEach(e => {
                if (Math.abs(e.x - tx) <= 4.4 && Math.abs(e.y - baseY) <= 3.6) {
                  const hit = applyAntibioticHit(drug, e, 1.38);
                  if (hit) { e.stunTimer = Math.max(e.stunTimer, 1.25); e.vx = (e.x >= tx ? 1 : -1) * 7.5; }
                }
              });
            }
          }
        }
      });
      sp.mesh.add(wepWrap);
      return true;
    }

    // =========================================================================
    // 9. Ceftriaxone 蒼穹星界槍姬：實體星界光槍突刺衝鋒
    // =========================================================================
    if (style === 'comet_drill_lance') {
      const startX = player.x + dir * 0.9;
      const startY = player.y + 1.68;
      const beamLen = 15.2;

      spawnWeaponSwingSpirit(drug.spiritKey, {
        x: startX, y: startY,
        lungeX: dir * 6.5, lungeY: 0.14, life: 0.56, size: 3.1,
        weaponKind: 'lance', weaponLen: 5.0, hex: 0x818cf8,
        startAng: 0.06, endAng: 0.0, thrustDist: 2.2,
        onApex: () => {
          const lance = createAstralBeam(beamLen, 1.65, 0xffffff, 0x818cf8);
          lance.position.set(startX + dir * (beamLen * 0.48), startY, 0.48);
          if (dir < 0) lance.scale.x = -1;
          fxGroup.add(lance);
          activeParticles.push({
            mesh: lance, life: 0.42, maxLife: 0.42, vx: dir * 4.8, vy: 0,
            onUpdate: (pt) => { lance.material.uniforms.uProgress.value = 1 - Math.max(0, pt.life / pt.maxLife); }
          });
          spawnInkSlash(startX + dir * 2.4, startY, 2.35, 0.62, Math.PI * 0.95, 0xffffff, 0xa5b4fc, -0.08, dir, 0.32, dir * 10, -dir * 2.5, 0.4);
          spawnStarFlash(startX + dir * 1.4, startY, 2.8, 0xffffff, 0xc7d2fe, 0.26, 0);
          spawnPetals(startX + dir * 5.0, startY, 0xa5b4fc, 8, 6.2, 1.5);
          R3D.flashSpellLight(startX + dir * 4.8, startY, 0x818cf8, 3.6, 0.30, 14);
          game.shake = Math.max(game.shake, 0.20);
        },
        onUpdate: (s, dt, p) => {
          if (p > 0.16 && p < 0.68 && Math.random() < 0.52) {
            spawnSpiritGhost(drug.spiritKey, s.mesh.position.x, s.mesh.position.y, 3.0, dir, 0x818cf8, 0.18, 0.34);
          }
        }
      });

      activeEnemies.forEach(e => {
        const dx = (e.x - player.x) * dir;
        if (dx >= -0.8 && dx <= beamLen + 0.6 && Math.abs(e.y - player.y) <= 3.1) {
          const hit = applyAntibioticHit(drug, e, 1.32);
          if (hit) spawnStarFlash(e.x, e.y + e.h * 0.5, 2.3, 0xffffff, 0x818cf8, 0.24, 0.4);
        }
      });
      return true;
    }

    // =========================================================================
    // 10. Piperacillin-Tazobactam 銀翼劍舞者：實體銀劍高速旋斬四連舞
    // =========================================================================
    if (style === 'silver_wing_vortex') {
      const cx = Math.max(2.5, Math.min(roomW - 2.5, player.x + dir * 3.8));
      const cy = player.y + 1.6;
      spawnWeaponSwingSpirit(drug.spiritKey, {
        x: cx - dir * 1.0, y: cy,
        lungeX: dir * 1.4, lungeY: 0.28, life: 0.72, size: 3.1,
        weaponKind: 'greatsword', weaponLen: 3.7, hex: 0x38bdf8,
        startAng: 3.6, endAng: -3.2
      });
      spawnGroundSeal(cx, player.y, 2.9, 0x7dd3fc, 0.68);
      R3D.flashSpellLight(cx, cy, 0x7dd3fc, 3.0, 0.42, 12);

      for (let t = 0; t < 4; t++) {
        setTimeout(() => {
          if (!isSameRoom()) return;
          spawnInkSlash(
            cx + (Math.random() - 0.5) * 0.6, cy + (t - 1.5) * 0.22,
            2.45 + t * 0.14, 0.62, Math.PI * 1.25,
            0xffffff, t % 2 === 0 ? 0xe0f2fe : 0x38bdf8,
            (t % 2 === 0 ? -0.45 : 0.65) + t * 0.28, dir,
            0.24, 0, (t % 2 === 0 ? -1 : 1) * 7.5, 0.35, t % 2 === 1
          );
          if (t === 3) {
            spawnStarFlash(cx, cy, 2.9, 0xffffff, 0xbae6fd, 0.24, 0.4);
            spawnPetals(cx, cy, 0xe0f2fe, 8, 4.6, 2.2);
          }
          activeEnemies.forEach(e => {
            if (Math.abs(e.x - cx) <= 4.3 && Math.abs(e.y - player.y) <= 3.6) {
              applyAntibioticHit(drug, e, 0.42, { breakShield: 1.5 });
              e.x += (cx - e.x) * 0.22;
            }
          });
        }, t * 110);
      }
      return true;
    }

    // =========================================================================
    // 11. Meropenem 白金熾天使：高舉聖槍召喚三重聖堂審判光帷
    // =========================================================================
    if (style === 'seraph_triple_pillars') {
      spawnWeaponSwingSpirit(drug.spiritKey, {
        x: player.x + dir * 2.2, y: player.y + 4.05,
        lungeX: dir * 0.5, lungeY: 0.45, life: 0.92, size: 3.45,
        weaponKind: 'staff', weaponLen: 3.6, hex: 0xfef08a,
        startAng: 1.75, endAng: 1.25
      });
      game.shake = Math.max(game.shake, 0.32);

      const xs = [player.x + dir * 2.5, player.x + dir * 6.5, player.x + dir * 10.5]
        .map(v => Math.max(2, Math.min(roomW - 2, v)));
      xs.forEach((px, idx) => {
        setTimeout(() => {
          if (!isSameRoom()) return;
          spawnGroundSeal(px, player.y, 2.55, 0xfef08a, 0.68);
          spawnLightVeil(px, player.y, 3.1, 13.5, 0xffffff, 0xfde047, 0.56);
          spawnStarFlash(px, player.y + 1.4, 3.2, 0xffffff, 0xfef08a, 0.30, 0);
          spawnPetals(px, player.y + 3.2, 0xfef08a, 6, 3.8, -1.8);
          R3D.flashSpellLight(px, player.y + 2.8, 0xfef08a, 4.2, 0.35, 15);
          activeEnemies.forEach(e => {
            if (Math.abs(e.x - px) <= 3.5 && Math.abs(e.y - player.y) <= 6.5) {
              applyAntibioticHit(drug, e, 1.55);
            }
          });
        }, idx * 115);
      });
      return true;
    }

    // =========================================================================
    // 12. Daptomycin 雷霆光鞭：揮鞭抽擊＋連鎖金雷電弧（保留肺泡表面張力素規則！）
    // =========================================================================
    if (style === 'thunder_whip_lash') {
      const room = getRoom();
      spawnWeaponSwingSpirit(drug.spiritKey, {
        x: player.x + dir * 0.95, y: player.y + 1.65,
        lungeX: dir * 1.9, lungeY: 0.18, life: 0.56, size: 3.1,
        weaponKind: 'dagger', weaponLen: 3.6, hex: 0xfacc15,
        startAng: 2.35, endAng: -0.65
      });

      if (room.surfactantZone) {
        spawnPetals(player.x + dir * 2.4, player.y + 1.6, 0x94a3b8, 8, 2.5, 2.2);
        spawnFloat(player.x + dir * 1.8, player.y + 2.7, '🫧 肺泡表面張力素使 Daptomycin 失活！', '#fda4af');
        playSFX('clang_immune');
        return true;
      }

      spawnInkSlash(player.x + dir * 2.8, player.y + 1.62, 3.25, 0.58, Math.PI * 0.92, 0xffffff, 0xfacc15, -0.15, dir, 0.30, dir * 4.5, -dir * 3.8, 0.55);
      spawnStarFlash(player.x + dir * 3.8, player.y + 1.65, 2.6, 0xffffff, 0xfde047, 0.24, 0.3);
      R3D.flashSpellLight(player.x + dir * 3.6, player.y + 1.65, 0xfacc15, 3.4, 0.26, 13);

      const hits = activeEnemies.filter(e => {
        const dx = (e.x - player.x) * dir;
        return dx >= -0.6 && dx <= 8.8 && Math.abs(e.y - player.y) <= 3.4;
      }).sort((a, b) => Math.abs(a.x - player.x) - Math.abs(b.x - player.x));

      if (hits.length > 0) {
        let prevX = player.x + dir * 1.4, prevY = player.y + 1.65;
        hits.slice(0, 4).forEach((e, idx) => {
          spawnLightningArc(prevX, prevY, e.x, e.y + e.h * 0.55, 0xfde047, 0.34);
          spawnStarFlash(e.x, e.y + e.h * 0.55, 2.2, 0xffffff, 0xfacc15, 0.24, 0.5);
          applyAntibioticHit(drug, e, idx === 0 ? 1.32 : 0.96);
          prevX = e.x; prevY = e.y + e.h * 0.55;
        });
      } else {
        spawnLightningArc(player.x + dir * 1.4, player.y + 1.65, player.x + dir * 8.2, player.y + 1.4, 0xfde047, 0.28);
      }
      return true;
    }

    // =========================================================================
    // 13. Linezolid 赤紅星火法師：揮動星火法杖三連赤焰爆裂
    // =========================================================================
    if (style === 'crimson_starfire_nova') {
      const sx = player.x + dir * 0.9, sy = player.y + 1.85;
      spawnWeaponSwingSpirit(drug.spiritKey, {
        x: sx, y: sy,
        lungeX: dir * 0.9, lungeY: 0.25, life: 0.72, size: 3.1,
        weaponKind: 'staff', weaponLen: 3.3, hex: 0xf43f5e,
        startAng: 1.65, endAng: 0.15
      });
      spawnStarFlash(sx + dir * 0.8, sy + 0.15, 2.5, 0xffffff, 0xfb7185, 0.28, 0.35);
      R3D.flashSpellLight(sx + dir * 1.0, sy, 0xf43f5e, 3.0, 0.32, 12);

      const targets = activeEnemies
        .filter(e => Math.abs(e.x - player.x) <= 16)
        .sort((a, b) => Math.abs(a.x - player.x) - Math.abs(b.x - player.x));

      for (let i = 0; i < 3; i++) {
        setTimeout(() => {
          if (!isSameRoom()) return;
          const t = targets[i % Math.max(1, targets.length)];
          const tx = t ? t.x : Math.max(2, Math.min(roomW - 2, player.x + dir * (4.4 + i * 2.1)));
          const ty = t ? (t.y + t.h * 0.55) : (player.y + 1.4);

          const orb = createAnimeStarFlash(1.45, 0xffffff, 0xf43f5e);
          orb.position.set(sx + dir * 0.8, sy + (i - 1) * 0.35, 0.48);
          fxGroup.add(orb);
          const ox0 = orb.position.x, oy0 = orb.position.y;
          activeParticles.push({
            mesh: orb, life: 0.26, maxLife: 0.26, vx: 0, vy: 0, spinZ: 6,
            onUpdate: (pt) => {
              const p = 1 - Math.max(0, pt.life / pt.maxLife);
              orb.position.x = ox0 + (tx - ox0) * p;
              orb.position.y = oy0 + (ty - oy0) * p + Math.sin(p * Math.PI) * 0.85;
            }
          });

          setTimeout(() => {
            if (!isSameRoom()) return;
            spawnStarFlash(tx, ty, 3.1, 0xffffff, 0xfb7185, 0.28, 0.4);
            spawnInkSlash(tx, ty, 1.95, 0.56, Math.PI * 1.55, 0xffffff, 0xf43f5e, i * 0.9, dir, 0.28, 0, dir * 5.0, 0.45);
            spawnPetals(tx, ty, 0xfb7185, 5, 4.0, 2.2);
            R3D.flashSpellLight(tx, ty, 0xf43f5e, 3.2, 0.24, 11);
            activeEnemies.forEach(e => {
              if (Math.abs(e.x - tx) <= 3.1 && Math.abs(e.y - (ty - 0.5)) <= 3.1) {
                applyAntibioticHit(drug, e, 0.64);
              }
            });
          }, 235);
        }, i * 100);
      }
      return true;
    }

    // =========================================================================
    // 14. Colistin 黑荊棘深淵魔女：揮動黑荊棘法杖召喚深淵尖刺破土
    // =========================================================================
    if (style === 'abyss_thorn_eruption') {
      const baseY = player.y;
      spawnWeaponSwingSpirit(drug.spiritKey, {
        x: player.x + dir * 1.0, y: baseY + 1.85,
        lungeX: dir * 0.8, lungeY: 0.25, life: 0.78, size: 3.15,
        weaponKind: 'staff', weaponLen: 3.4, hex: 0xa855f7,
        startAng: 1.85, endAng: -0.25
      });
      spawnGroundSeal(player.x + dir * 4.5, baseY, 3.6, 0x9333ea, 0.75);
      R3D.flashSpellLight(player.x + dir * 4.5, baseY + 1.5, 0x9333ea, 3.2, 0.42, 13);
      game.shake = Math.max(game.shake, 0.22);

      for (let i = 0; i < 4; i++) {
        setTimeout(() => {
          if (!isSameRoom()) return;
          const tx = Math.max(2, Math.min(roomW - 2, player.x + dir * (2.6 + i * 2.1)));
          const thorn = createAstralBeam(4.2, 0.95, 0xf5d0fe, 0x9333ea);
          thorn.rotation.z = Math.PI * 0.5 - dir * 0.16;
          thorn.position.set(tx, baseY + 1.7, 0.46);
          fxGroup.add(thorn);
          activeParticles.push({
            mesh: thorn, life: 0.36, maxLife: 0.36, vx: 0, vy: 1.4,
            onUpdate: (pt) => { thorn.material.uniforms.uProgress.value = 1 - Math.max(0, pt.life / pt.maxLife); }
          });
          spawnStarFlash(tx, baseY + 0.5, 2.2, 0xf5d0fe, 0x9333ea, 0.24, 0.78);
          spawnPetals(tx, baseY + 1.2, 0xc084fc, 4, 3.0, 2.6);
          activeEnemies.forEach(e => {
            if (Math.abs(e.x - tx) <= 2.4 && Math.abs(e.y - baseY) <= 3.8) {
              applyAntibioticHit(drug, e, 0.92);
            }
          });
        }, i * 85);
      }
      return true;
    }

    // =========================================================================
    // 15. Fluconazole 翡翠聖杯修女：高舉聖杯降下淨化月華雨
    // =========================================================================
    if (style === 'emerald_chalice_rain') {
      const cx = Math.max(3, Math.min(roomW - 3, player.x + dir * 4.2));
      const baseY = player.y;
      spawnWeaponSwingSpirit(drug.spiritKey, {
        x: cx, y: baseY + 3.85,
        lungeX: 0, lungeY: 0.35, life: 0.88, size: 3.15,
        weaponKind: 'staff', weaponLen: 2.9, hex: 0x34d399,
        startAng: 1.4, endAng: 1.65
      });
      spawnGroundSeal(cx, baseY, 3.6, 0x34d399, 0.85);
      spawnLightVeil(cx, baseY, 4.4, 9.5, 0xffffff, 0x10b981, 0.65);
      spawnPetals(cx, baseY + 2.8, 0x6ee7b7, 10, 4.5, -1.6);
      R3D.flashSpellLight(cx, baseY + 2.4, 0x34d399, 3.4, 0.45, 13);

      for (let w = 0; w < 3; w++) {
        setTimeout(() => {
          if (!isSameRoom()) return;
          const rx = cx + (w - 1) * 2.1;
          spawnLightVeil(rx, baseY, 1.5, 6.8, 0xecfdf5, 0x34d399, 0.38);
          activeEnemies.forEach(e => {
            if (Math.abs(e.x - cx) <= 4.8 && Math.abs(e.y - baseY) <= 5.2) {
              applyAntibioticHit(drug, e, 0.56);
            }
          });
        }, w * 135);
      }
      return true;
    }

    return false;
  }

  global.REQUIEM_COMBAT_3D = {
    executeAttack,
    SPIRIT_NATURAL_FACING,
    getSpiritFlipX,
    createCalligraphicSlash,
    createAstralBeam,
    createSacredVeil,
    createCathedralSeal,
    createAnimeStarFlash
  };
})(typeof window !== 'undefined' ? window : globalThis);
