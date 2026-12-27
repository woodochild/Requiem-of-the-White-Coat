// =============================================================================
// 《白袍鎮魂曲：抗菌譜探險》 模組四 v2：Ender Lilies 水墨光刃與精靈演繹特效引擎 (combat_vfx_3d.js)
// ・修正全部 15 位原創精靈原圖朝向（Ceftriaxone / Levofloxacin / Tazocin 左向精靈自動翻正）
// ・全面汰換雜亂幾何方塊／圓環，改以客製 GLSL 漸細水墨新月刃、星界穿刺槍芒、
//   哥德聖紋法陣、柔光天幕與花瓣飄散演繹，呈現乾淨俐落的高級二次元動作質感
// ・100% 保留原有 15×23 臨床抗菌譜判定、傷害倍率、冷卻、毒性與命中箱機制
// =============================================================================
(function (global) {
  'use strict';

  // Exact measured natural facing direction of each hand-painted PNG sprite in sprites/
  // +1 = sprite naturally attacks/points RIGHT, -1 = sprite naturally attacks/points LEFT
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
  // Custom GLSL Painterly / Calligraphic Shaders (Lightweight & Crisp on Mobile)
  // ---------------------------------------------------------------------------

  // 1) Tapered Calligraphic Crescent Slash (sweeps smoothly from uProgress 0 -> 1)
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
          float ang = atan(vUv.y, vUv.x); // -PI..PI, 0 is +X
          float halfArc = uArcSpan * 0.5;
          float t = (ang + halfArc) / max(0.001, uArcSpan); // 0..1 along sweep
          if (t < 0.0 || t > 1.0) discard;

          // Sweep reveal head & evaporating tail
          float head = smoothstep(0.0, 1.0, min(1.0, uProgress * 1.65));
          float tail = smoothstep(0.0, 1.0, max(0.0, (uProgress - 0.28) / 0.72));
          float sweepMask = smoothstep(tail - 0.12, tail + 0.18, t) * (1.0 - smoothstep(head - 0.06, head + 0.04, t));

          // Elegant calligraphic taper: razor thin at both ends, fullest at leading third
          float taper = pow(sin(t * 3.14159265), 0.72) * (0.65 + 0.55 * t);
          float localHalfThick = max(0.006, uThick * 0.56 * taper);
          float distFromArc = abs(r - uRadNorm);

          // Crisp outer watercolor glow + razor bright core + subtle dark ink back-edge
          float body = 1.0 - smoothstep(localHalfThick * 0.35, localHalfThick, distFromArc);
          float core = 1.0 - smoothstep(0.0, localHalfThick * 0.42, distFromArc);
          float brush = 0.86 + 0.14 * sin(t * 26.0 + distFromArc * 45.0);
          float inkRim = (1.0 - smoothstep(localHalfThick * 0.75, localHalfThick * 1.42, distFromArc)) * (1.0 - body) * 0.48;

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

  // 2) Tapered Astral Piercing Lance Beam (Needle-point ribbon with silky core)
  function createAstralBeam(length, height, coreHex, edgeHex) {
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uCore: { value: new THREE.Color(coreHex) },
        uEdge: { value: new THREE.Color(edgeHex) },
        uProgress: { value: 0.0 },
        uAlpha:    { value: 1.0 }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uCore;
        uniform vec3 uEdge;
        uniform float uProgress;
        uniform float uAlpha;
        varying vec2 vUv;

        void main() {
          float x = vUv.x;
          float y = abs(vUv.y - 0.5) * 2.0;
          // Sharp needle point on right, graceful fading tail on left
          float env = smoothstep(0.0, 0.22, x) * smoothstep(1.0, 0.74, x);
          float pinch = mix(0.28, 1.0, env) * (1.0 - uProgress * 0.45);
          float wave = 0.85 + 0.15 * sin(x * 24.0 - uProgress * 18.0);
          float outer = exp(-pow(y / max(0.05, pinch * 0.58), 2.0)) * env * wave;
          float inner = exp(-pow(y / max(0.02, pinch * 0.19), 2.0)) * env;
          float alpha = (outer * 0.85 + inner * 0.95) * uAlpha;
          if (alpha < 0.01) discard;
          vec3 col = mix(uEdge, uCore, clamp(inner * 1.2, 0.0, 1.0));
          gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.98));
        }
      `
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(length, height), mat);
    mesh.userData.isShaderFade = true;
    return mesh;
  }

  // 3) Ethereal Vertical Satin Light Pillar (Cathedral beam with soft bloom, zero hard cylinder walls)
  function createSacredVeil(width, height, coreHex, edgeHex) {
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uCore: { value: new THREE.Color(coreHex) },
        uEdge: { value: new THREE.Color(edgeHex) },
        uProgress: { value: 0.0 },
        uAlpha:    { value: 1.0 }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uCore;
        uniform vec3 uEdge;
        uniform float uProgress;
        uniform float uAlpha;
        varying vec2 vUv;

        void main() {
          float x = abs(vUv.x - 0.5) * 2.0;
          float y = vUv.y;
          float vFade = smoothstep(0.0, 0.14, y) * smoothstep(1.0, 0.20, y);
          float streak = 0.78 + 0.22 * sin(vUv.x * 18.0 + y * 5.0 - uProgress * 10.0);
          float wScale = 1.0 - uProgress * 0.42;
          float glow = exp(-pow(x / max(0.08, 0.55 * wScale), 2.0)) * vFade * streak;
          float core = exp(-pow(x / max(0.04, 0.18 * wScale), 2.0)) * vFade;
          float alpha = (glow * 0.72 + core * 0.85) * uAlpha;
          if (alpha < 0.01) discard;
          vec3 col = mix(uEdge, uCore, clamp(core * 1.15, 0.0, 1.0));
          gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92));
        }
      `
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
    mesh.userData.isShaderFade = true;
    return mesh;
  }

  // 4) Delicate Gothic Filigree Seal (Only for signature cathedral/ultimate casts)
  function createCathedralSeal(radius, edgeHex, coreHex = 0xffffff) {
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uEdge: { value: new THREE.Color(edgeHex) },
        uCore: { value: new THREE.Color(coreHex) },
        uAlpha: { value: 1.0 },
        uProgress: { value: 0.0 }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv * 2.0 - 1.0;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uEdge;
        uniform vec3 uCore;
        uniform float uAlpha;
        uniform float uProgress;
        varying vec2 vUv;

        void main() {
          float r = length(vUv);
          if (r > 1.0) discard;
          float a = atan(vUv.y, vUv.x) + uProgress * 1.4;
          float outerRing = exp(-pow((r - 0.86) / 0.032, 2.0));
          float innerRing = exp(-pow((r - 0.62) / 0.022, 2.0));
          float petals = exp(-pow((r - (0.74 + 0.08 * cos(a * 6.0))) / 0.018, 2.0));
          float star = exp(-pow((r - (0.38 + 0.14 * abs(cos(a * 3.0)))) / 0.018, 2.0));
          float sig = clamp(outerRing + innerRing * 0.75 + petals * 0.8 + star * 0.65, 0.0, 1.2);
          float alpha = sig * uAlpha * 0.82;
          if (alpha < 0.015) discard;
          vec3 col = mix(uEdge, uCore, clamp(outerRing * 0.7 + star * 0.5, 0.0, 1.0));
          gl_FragColor = vec4(col, alpha);
        }
      `
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2.1, radius * 2.1), mat);
    mesh.userData.isShaderFade = true;
    return mesh;
  }

  // 5) Crisp Anime 4-Point Star Impact Flash (anisotropic diamond sparkle)
  function createAnimeStarFlash(size, coreHex, edgeHex) {
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uCore: { value: new THREE.Color(coreHex) },
        uEdge: { value: new THREE.Color(edgeHex) },
        uAlpha: { value: 1.0 }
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
        uniform float uAlpha;
        varying vec2 vUv;

        void main() {
          vec2 p = abs(vUv);
          float hRay = exp(-p.y * 16.0) * exp(-p.x * 2.2);
          float vRay = exp(-p.x * 16.0) * exp(-p.y * 2.6);
          float center = exp(-length(p) * 5.2);
          float lum = clamp(hRay + vRay * 0.85 + center, 0.0, 1.3);
          float alpha = lum * uAlpha;
          if (alpha < 0.02) discard;
          vec3 col = mix(uEdge, uCore, clamp(center + hRay * 0.55, 0.0, 1.0));
          gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.98));
        }
      `
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
    mesh.userData.isShaderFade = true;
    return mesh;
  }

  // ===========================================================================
  // MAIN EXECUTION ENTRY (15 Distinct High-Craft Ender Lilies Attack Styles)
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
      spawnLightningArc, findNearestEnemy
    } = ctx;

    const isSameRoom = () => !player.isDead && getCurrentRoomId() === castRoomId;
    const makeGlowMat = (hex, opacity = 0.88) => new THREE.MeshBasicMaterial({
      color: hex, transparent: true, opacity, side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending, depthWrite: false
    });

    // Helper: spawn a tapered calligraphic crescent slash with live sweep progress
    const spawnInkSlash = (x, y, radius, thick, arcSpan, coreHex, edgeHex, rotZ, facing, life, vx = 0, spinZ = 0, grow = 0.45) => {
      const m = createCalligraphicSlash(radius, thick, arcSpan, coreHex, edgeHex);
      m.position.set(x, y, 0.46);
      m.rotation.z = rotZ;
      if (facing < 0) m.scale.x = -1;
      fxGroup.add(m);
      activeParticles.push({
        mesh: m, life, maxLife: life, vx, vy: 0, spinZ, grow,
        onUpdate: (pt) => {
          const p = 1 - Math.max(0, pt.life / pt.maxLife);
          m.material.uniforms.uProgress.value = p;
        }
      });
      return m;
    };

    // Helper: spawn crisp anime star flash at hit/cast point
    const spawnStarFlash = (x, y, size, coreHex, edgeHex, life = 0.22, rotZ = 0) => {
      const m = createAnimeStarFlash(size, coreHex, edgeHex);
      m.position.set(x, y, 0.50);
      m.rotation.z = rotZ;
      fxGroup.add(m);
      activeParticles.push({ mesh: m, life, maxLife: life, vx: 0, vy: 0, grow: 1.4, spinZ: 1.5 });
      return m;
    };

    // Helper: drifting luminous lily petals / embers (delicate, restrained)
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
          mesh: pMesh,
          life: 0.45 + Math.random() * 0.35, maxLife: 0.8,
          vx: (Math.random() - 0.5) * spreadVx + dir * 1.2,
          vy: baseVy + (Math.random() - 0.5) * 1.5,
          grav: 1.8, spinZ: (Math.random() - 0.5) * 7
        });
      }
    };

    // Helper: translucent afterimage respecting exact natural PNG facing!
    const spawnSpiritGhost = (spiritKey, x, y, size, facing, tintHex, life = 0.20, opacity = 0.34) => {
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

    // Helper: sleek feathered celestial arrow (clean glowing needle, no fat cylinders)
    const buildCelestialArrow = (len, width, coreHex, edgeHex) => {
      const grp = new THREE.Group();
      const beam = createAstralBeam(len, width * 2.8, coreHex, edgeHex);
      const flare = createAnimeStarFlash(width * 3.4, coreHex, edgeHex);
      flare.position.x = len * 0.36;
      grp.add(beam, flare);
      return grp;
    };

    // Helper: ground seal with smooth fade & rotation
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

    // Helper: vertical sacred light veil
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

    // Helper: 3-stage smooth spirit lunge choreography
    const spawnChoreoSpirit = (spiritKey, opts) => {
      const startX = opts.x;
      const startY = opts.y;
      const lungeX = opts.lungeX || (dir * 1.4);
      const lungeY = opts.lungeY || 0.15;
      const tiltEnd = opts.tilt || (-dir * 0.14);
      const customUpdate = opts.onUpdate;
      return spawnAnimatedSpirit(spiritKey, {
        ...opts,
        facing: dir,
        vx: 0, vy: 0,
        onUpdate: (sp, dt) => {
          const p = 1 - Math.max(0, sp.life / sp.maxLife); // 0 -> 1
          // Stage 1 (0..0.22): pullback anticipation; Stage 2 (0.22..0.62): crisp ease-out lunge; Stage 3: ethereal hover
          let ease = 0;
          if (p < 0.20) {
            ease = -0.18 * Math.sin((p / 0.20) * Math.PI * 0.5);
          } else if (p < 0.65) {
            const u = (p - 0.20) / 0.45;
            ease = -0.18 + 1.18 * (1 - Math.pow(1 - u, 3));
          } else {
            const u = (p - 0.65) / 0.35;
            ease = 1.0 + u * 0.12;
          }
          sp.mesh.position.x = startX + lungeX * ease;
          sp.mesh.position.y = startY + lungeY * Math.max(0, ease) + (p > 0.65 ? (p - 0.65) * 0.9 : 0);
          sp.mesh.rotation.z = tiltEnd * Math.max(0, Math.min(1, ease));
          if (customUpdate) customUpdate(sp, dt, p);
        }
      });
    };

    // =========================================================================
    // 1. Cefazolin 銀白聖劍騎士：三連水墨銀月斬（1st上撩 / 2nd橫斷 / 3rd滿月終結）
    // =========================================================================
    if (style === 'sword_combo3') {
      const step = (player.cezComboTimer > 0 ? (player.cezCombo % 3) + 1 : 1);
      player.cezCombo = step;
      player.cezComboTimer = 0.95;
      const isFinisher = step === 3;

      spawnChoreoSpirit(drug.spiritKey, {
        x: player.x + dir * 0.85, y: player.y + 1.48,
        lungeX: dir * (isFinisher ? 2.5 : 1.5), lungeY: step === 1 ? 0.35 : (step === 2 ? -0.1 : 0.25),
        tilt: -dir * (isFinisher ? 0.24 : 0.16),
        life: isFinisher ? 0.52 : 0.38, size: isFinisher ? 3.25 : 2.85,
        hex: isFinisher ? 0x7dd3fc : 0xe0f2fe,
        onUpdate: (sp, dt, p) => {
          if (isFinisher && p > 0.22 && p < 0.58 && Math.random() < 0.42) {
            spawnSpiritGhost(drug.spiritKey, sp.mesh.position.x, sp.mesh.position.y, 3.05, dir, 0x7dd3fc, 0.16, 0.30);
          }
        }
      });

      const edgeHex = step === 2 ? 0xfda4af : (step === 3 ? 0x38bdf8 : 0x7dd3fc);
      const rotZ = step === 1 ? -0.45 : (step === 2 ? 0.35 : -0.10);
      spawnInkSlash(
        player.x + dir * (isFinisher ? 2.15 : 1.65), player.y + 1.38,
        isFinisher ? 2.55 : 1.95, isFinisher ? 0.92 : 0.68,
        isFinisher ? Math.PI * 1.48 : Math.PI * 1.08,
        0xffffff, edgeHex, rotZ, dir,
        isFinisher ? 0.34 : 0.24, dir * (isFinisher ? 4.8 : 2.2),
        isFinisher ? -dir * 4.5 : (step === 1 ? -dir * 3.5 : dir * 3.8),
        isFinisher ? 0.65 : 0.42
      );
      if (isFinisher) {
        // Second crisp counter-arc for twin silver moon finisher
        spawnInkSlash(
          player.x + dir * 2.25, player.y + 1.42,
          2.05, 0.55, Math.PI * 1.25,
          0xffffff, 0xe0f2fe, 0.55, dir, 0.28, dir * 5.6, dir * 5.2, 0.55
        );
        spawnStarFlash(player.x + dir * 2.7, player.y + 1.4, 2.8, 0xffffff, 0x7dd3fc, 0.26, 0.4);
        spawnPetals(player.x + dir * 2.3, player.y + 1.4, 0xbae6fd, 7, 4.2, 2.0);
        spawnFloat(player.x + dir * 1.6, player.y + 2.55, '✦ 銀月終結斬!', '#7dd3fc');
        game.shake = Math.max(game.shake, 0.18);
      } else {
        spawnPetals(player.x + dir * 1.9, player.y + 1.35, edgeHex, 3, 2.4, 1.3);
      }
      R3D.flashSpellLight(player.x + dir * 2.0, player.y + 1.4, edgeHex, isFinisher ? 3.2 : 1.9, 0.22, 10);

      const reach = isFinisher ? 5.6 : 4.4;
      const mult = isFinisher ? 1.45 : (step === 2 ? 1.1 : 1.0);
      activeEnemies.forEach(e => {
        const dx = e.x - player.x, dy = Math.abs(e.y - player.y);
        if (dx * dir >= -0.6 && dx * dir <= reach && dy <= 2.9) {
          const hit = applyAntibioticHit(drug, e, mult);
          if (hit) {
            spawnStarFlash(e.x, e.y + e.h * 0.5, isFinisher ? 2.4 : 1.65, 0xffffff, edgeHex, 0.20, Math.random() * 1.2);
            if (isFinisher) e.vx = dir * 10.5;
          }
        }
      });
      return true;
    }

    // =========================================================================
    // 2. Augmentin 聖盾雙生騎士：翠金破盾月斬＋雙重十字回波
    // =========================================================================
    if (style === 'twin_shield_wave') {
      spawnChoreoSpirit(drug.spiritKey, {
        x: player.x + dir * 0.85, y: player.y + 1.5,
        lungeX: dir * 2.1, lungeY: 0.12, tilt: -dir * 0.14,
        life: 0.56, size: 3.15, hex: 0x34d399
      });
      // Crisp emerald shield-bash wave + upward crescent blade
      spawnInkSlash(player.x + dir * 1.85, player.y + 1.42, 2.25, 0.82, Math.PI * 1.15, 0xffffff, 0x34d399, -0.22, dir, 0.30, dir * 5.2, -dir * 2.5, 0.55);
      spawnStarFlash(player.x + dir * 2.2, player.y + 1.42, 2.3, 0xffffff, 0xfde047, 0.24, 0);
      spawnPetals(player.x + dir * 2.0, player.y + 1.4, 0x6ee7b7, 5, 3.4, 1.5);
      R3D.flashSpellLight(player.x + dir * 2.2, player.y + 1.5, 0x34d399, 2.8, 0.26, 11);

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
        spawnInkSlash(player.x + dir * 2.35, player.y + 1.45, 2.35, 0.72, Math.PI * 1.25, 0xffffff, 0xfde047, 0.48, dir, 0.28, dir * 6.5, dir * 4.0, 0.5);
        activeEnemies.forEach(e => {
          const dx = e.x - player.x, dy = Math.abs(e.y - player.y);
          if (dx * dir >= -0.6 && dx * dir <= 6.8 && dy <= 3.1) {
            applyAntibioticHit(drug, e, 0.72, { breakShield: 2.0 });
          }
        });
      }, 150);
      return true;
    }

    // =========================================================================
    // 3. Azithromycin 星塵弓靈：蒼白靈羽三連追蹤箭
    // =========================================================================
    if (style === 'homing_arrows3') {
      spawnChoreoSpirit(drug.spiritKey, {
        x: player.x - dir * 0.25, y: player.y + 2.05,
        lungeX: -dir * 0.45, lungeY: 0.22, tilt: dir * 0.08,
        life: 0.52, size: 2.95, hex: 0x38bdf8
      });
      spawnStarFlash(player.x + dir * 0.9, player.y + 2.0, 1.9, 0xffffff, 0x38bdf8, 0.22, 0);
      R3D.flashSpellLight(player.x + dir * 0.9, player.y + 2.0, 0x38bdf8, 2.2, 0.22, 10);

      [-0.22, 0, 0.22].forEach((ang, idx) => {
        setTimeout(() => {
          if (!isSameRoom()) return;
          const arrow = buildCelestialArrow(1.75, 0.20, 0xffffff, 0x38bdf8);
          arrow.position.set(player.x + dir * 0.9, player.y + 1.9 + (idx - 1) * 0.34, 0.46);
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
    // 4. Doxycycline 琥珀獵人：貫穿金羽毒箭＋琥珀緩速光暈
    // =========================================================================
    if (style === 'amber_snipe_arrow') {
      spawnChoreoSpirit(drug.spiritKey, {
        x: player.x - dir * 0.3, y: player.y + 1.85,
        lungeX: -dir * 0.5, lungeY: 0.1, tilt: dir * 0.1,
        life: 0.54, size: 2.95, hex: 0xf59e0b
      });
      spawnStarFlash(player.x + dir * 1.1, player.y + 1.72, 2.1, 0xffffff, 0xf59e0b, 0.24, 0);
      spawnPetals(player.x + dir * 1.1, player.y + 1.72, 0xfbbf24, 4, 2.6, 1.2);
      R3D.flashSpellLight(player.x + dir * 1.2, player.y + 1.72, 0xf59e0b, 2.5, 0.24, 10);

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
    // 5. Cefepime 蒼藍長槍騎士：星界光槍直線貫穿＋藍月碎芒
    // =========================================================================
    if (style === 'piercing_rail_spear') {
      spawnChoreoSpirit(drug.spiritKey, {
        x: player.x + dir * 0.9, y: player.y + 1.55,
        lungeX: dir * 2.8, lungeY: 0.08, tilt: -dir * 0.16,
        life: 0.52, size: 3.15, hex: 0x60a5fa,
        onUpdate: (sp, dt, p) => {
          if (p > 0.2 && p < 0.58 && Math.random() < 0.45) {
            spawnSpiritGhost(drug.spiritKey, sp.mesh.position.x, sp.mesh.position.y, 3.0, dir, 0x60a5fa, 0.16, 0.30);
          }
        }
      });

      const beamLen = 13.8;
      const beam = createAstralBeam(beamLen, 1.35, 0xffffff, 0x60a5fa);
      beam.position.set(player.x + dir * (beamLen * 0.5 + 0.6), player.y + 1.48, 0.48);
      if (dir < 0) beam.scale.x = -1;
      fxGroup.add(beam);
      activeParticles.push({
        mesh: beam, life: 0.36, maxLife: 0.36, vx: dir * 3.5, vy: 0,
        onUpdate: (pt) => { beam.material.uniforms.uProgress.value = 1 - Math.max(0, pt.life / pt.maxLife); }
      });

      spawnStarFlash(player.x + dir * 1.6, player.y + 1.48, 2.6, 0xffffff, 0x93c5fd, 0.24, 0);
      spawnPetals(player.x + dir * 4.5, player.y + 1.48, 0x60a5fa, 7, 5.5, 1.4);
      R3D.flashSpellLight(player.x + dir * 4.2, player.y + 1.5, 0x60a5fa, 3.4, 0.26, 13);
      game.shake = Math.max(game.shake, 0.16);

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
    // 6. Levofloxacin 疾風雙刃刺客：三段疾風瞬影＋雙交叉翠刃閃
    // =========================================================================
    if (style === 'gale_twin_dash') {
      spawnChoreoSpirit(drug.spiritKey, {
        x: player.x + dir * 0.7, y: player.y + 1.42,
        lungeX: dir * 4.6, lungeY: 0.15, tilt: -dir * 0.22,
        life: 0.52, size: 2.95, hex: 0x2dd4bf,
        onUpdate: (sp, dt, p) => {
          if (p > 0.15 && p < 0.72 && Math.random() < 0.52) {
            spawnSpiritGhost(drug.spiritKey, sp.mesh.position.x, sp.mesh.position.y, 2.85, dir, 0x2dd4bf, 0.16, 0.30);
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
            sx, sy, stp === 2 ? 2.15 : 1.72, 0.56, Math.PI * 1.15,
            0xffffff, stp === 2 ? 0x5eead4 : 0x2dd4bf,
            stp % 2 === 0 ? -0.58 : 0.62, dir, 0.24, dir * 3.8, (stp % 2 === 0 ? -1 : 1) * 5.2, 0.4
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
    // 7. Metronidazole 幽紫提燈修女：月影聖紋結界＋幽紫魂火持續灼燒
    // =========================================================================
    if (style === 'lantern_dot_field') {
      const fx = Math.max(2, Math.min(roomW - 2, player.x + dir * 4.2));
      spawnChoreoSpirit(drug.spiritKey, {
        x: fx - dir * 0.6, y: player.y + 1.95,
        lungeX: dir * 0.7, lungeY: 0.25, tilt: -dir * 0.08,
        life: 0.75, size: 2.95, hex: 0xc084fc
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
    // 8. Vancomycin 金珀聖錘守護者：天降金月戰錘＋聖紋裂地暈眩
    // =========================================================================
    if (style === 'sky_hammer_slam') {
      const tx = Math.max(2, Math.min(roomW - 2, player.x + dir * 3.8));
      const baseY = player.y;
      spawnGroundSeal(tx, baseY, 2.8, 0xfbbf24, 0.52);

      spawnAnimatedSpirit(drug.spiritKey, {
        x: tx - dir * 0.4, y: baseY + 5.6, facing: dir,
        life: 0.64, size: 3.35, vx: dir * 1.4, vy: -19.5, hex: 0xfbbf24,
        onUpdate: (sp, dt) => {
          if (sp.mesh.position.y <= baseY + 1.65) {
            sp.mesh.position.y = baseY + 1.65; sp.vy = 0; sp.vx = 0;
            if (!sp.data.slammed) {
              sp.data.slammed = true;
              game.shake = Math.max(game.shake, 0.30);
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
      return true;
    }

    // =========================================================================
    // 9. Ceftriaxone 蒼穹星界槍姬：破界流星光槍貫穿（朝向完全修正！）
    // =========================================================================
    if (style === 'comet_drill_lance') {
      const startX = player.x + dir * 0.9;
      const startY = player.y + 1.68;
      const beamLen = 15.2;

      spawnChoreoSpirit(drug.spiritKey, {
        x: startX, y: startY,
        lungeX: dir * 6.5, lungeY: 0.14, tilt: -dir * 0.14,
        life: 0.56, size: 3.15, hex: 0x818cf8,
        onUpdate: (sp, dt, p) => {
          if (p > 0.16 && p < 0.68 && Math.random() < 0.52) {
            spawnSpiritGhost(drug.spiritKey, sp.mesh.position.x, sp.mesh.position.y, 3.0, dir, 0x818cf8, 0.18, 0.34);
          }
        }
      });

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
    // 10. Piperacillin-Tazobactam 銀翼劍舞者：銀羽旋斬四連舞（朝向完全修正！）
    // =========================================================================
    if (style === 'silver_wing_vortex') {
      const cx = Math.max(2.5, Math.min(roomW - 2.5, player.x + dir * 3.8));
      const cy = player.y + 1.6;
      spawnChoreoSpirit(drug.spiritKey, {
        x: cx - dir * 1.1, y: cy,
        lungeX: dir * 1.5, lungeY: 0.32, tilt: -dir * 0.16,
        life: 0.72, size: 3.15, hex: 0x38bdf8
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
            0.24, 0, (t % 2 === 0 ? -1 : 1) * 7.5, 0.35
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
    // 11. Meropenem 白金熾天使：三重聖堂審判光帷＋純白降羽
    // =========================================================================
    if (style === 'seraph_triple_pillars') {
      spawnChoreoSpirit(drug.spiritKey, {
        x: player.x + dir * 2.2, y: player.y + 4.05,
        lungeX: dir * 0.5, lungeY: 0.45, tilt: 0,
        life: 0.92, size: 3.45, hex: 0xfef08a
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
    // 12. Daptomycin 雷霆光鞭：流光金雷弧鞭＋連鎖電弧（保留肺泡表面張力素臨床規則！）
    // =========================================================================
    if (style === 'thunder_whip_lash') {
      const room = getRoom();
      spawnChoreoSpirit(drug.spiritKey, {
        x: player.x + dir * 0.95, y: player.y + 1.65,
        lungeX: dir * 1.9, lungeY: 0.18, tilt: -dir * 0.18,
        life: 0.56, size: 3.1, hex: 0xfacc15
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
    // 13. Linezolid 赤紅星火法師：星紋法陣＋赤焰追蹤星火三連爆
    // =========================================================================
    if (style === 'crimson_starfire_nova') {
      const sx = player.x + dir * 0.9, sy = player.y + 1.85;
      spawnChoreoSpirit(drug.spiritKey, {
        x: sx, y: sy,
        lungeX: dir * 0.9, lungeY: 0.25, tilt: -dir * 0.08,
        life: 0.72, size: 3.1, hex: 0xf43f5e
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
    // 14. Colistin 黑荊棘深淵魔女：深淵聖印展開＋暗紫荊棘尖刺破土連發
    // =========================================================================
    if (style === 'abyss_thorn_eruption') {
      const baseY = player.y;
      spawnChoreoSpirit(drug.spiritKey, {
        x: player.x + dir * 1.0, y: baseY + 1.85,
        lungeX: dir * 0.8, lungeY: 0.25, tilt: -dir * 0.1,
        life: 0.78, size: 3.15, hex: 0xa855f7
      });
      spawnGroundSeal(player.x + dir * 4.5, baseY, 3.6, 0x9333ea, 0.75);
      R3D.flashSpellLight(player.x + dir * 4.5, baseY + 1.5, 0x9333ea, 3.2, 0.42, 13);
      game.shake = Math.max(game.shake, 0.22);

      for (let i = 0; i < 4; i++) {
        setTimeout(() => {
          if (!isSameRoom()) return;
          const tx = Math.max(2, Math.min(roomW - 2, player.x + dir * (2.6 + i * 2.1)));
          // Crisp tapered dark-violet thorn spear rising from floor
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
    // 15. Fluconazole 翡翠聖杯修女：翡翠月華天降＋淨化甘露回血結界
    // =========================================================================
    if (style === 'emerald_chalice_rain') {
      const cx = Math.max(3, Math.min(roomW - 3, player.x + dir * 4.2));
      const baseY = player.y;
      spawnChoreoSpirit(drug.spiritKey, {
        x: cx, y: baseY + 3.85,
        lungeX: 0, lungeY: 0.35, tilt: 0,
        life: 0.88, size: 3.15, hex: 0x34d399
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
