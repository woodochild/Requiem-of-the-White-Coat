// =============================================================================
// 《白袍鎮魂曲：抗菌譜探險》 模組四：15 位抗生素精靈 Ender Lilies 3D 攻擊特效重製 (combat_vfx_3d.js)
// 結合 Blender 3D 精靈幽魂、3D 雕塑武器模型、自訂 GLSL 漸層光刃斬擊、哥德魔法陣與動態衝擊光源
// 100% 保留原有臨床抗菌譜判定、傷害倍率、冷卻、毒性與命中箱機制
// =============================================================================
(function (global) {
  'use strict';

  function executeAttack(style, ctx) {
    const R3D = global.REQUIEM_3D;
    if (!R3D) return false;

    const {
      drug, dir, castRoomId, roomW,
      player, game, fxGroup, activeEnemies, activeParticles, activePlayerProj, activeDotFields,
      getCurrentRoomId, getRoom,
      spawnAnimatedSpirit, spawnBurst, spawnFloat, applyAntibioticHit, playSFX,
      spawnLightningArc, findNearestEnemy
    } = ctx;

    const isSameRoom = () => !player.isDead && getCurrentRoomId() === castRoomId;
    const makeGlowMat = (hex, opacity = 0.9) => new THREE.MeshBasicMaterial({
      color: hex, transparent: true, opacity, side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending, depthWrite: false
    });

    // Helper: spawn a curved Ender Lilies glowing slash ribbon
    const spawnSlash = (x, y, radius, thick, arc, coreHex, edgeHex, rotZ, facing, life, vx, spinZ, grow = 1.6) => {
      const m = R3D.createSlashRibbon(radius, thick, arc, coreHex, edgeHex);
      m.position.set(x, y, 0.42);
      m.rotation.z = rotZ;
      if (facing < 0) m.scale.x = -1;
      fxGroup.add(m);
      activeParticles.push({ mesh: m, life, maxLife: life, vx, vy: 0, spinZ, grow });
      return m;
    };

    // =========================================================================
    // 1. Cefazolin 銀白聖劍騎士：三連月輪聖劍斬 (3D 聖劍 + 雙層 GLSL 銀月光弧)
    // =========================================================================
    if (style === 'sword_combo3') {
      const step = (player.cezComboTimer > 0 ? (player.cezCombo % 3) + 1 : 1);
      player.cezCombo = step;
      player.cezComboTimer = 0.95;
      const isFinisher = step === 3;

      spawnAnimatedSpirit(drug.spiritKey, {
        x: player.x + dir * (isFinisher ? 2.1 : 1.4), y: player.y + 1.55,
        life: isFinisher ? 0.52 : 0.38, size: isFinisher ? 3.25 : 2.85,
        vx: dir * (isFinisher ? 8.2 : 3.8), vy: step === 1 ? 1.4 : (step === 2 ? -0.6 : 0.4),
        hex: isFinisher ? 0x7dd3fc : 0xe0f2fe,
        onUpdate: (sp, dt) => {
          sp.mesh.rotation.z += dir * (isFinisher ? -10 : (step === 1 ? -4.5 : 5.5)) * dt;
        }
      });

      const edgeHex = step === 2 ? 0xfda4af : (step === 3 ? 0x38bdf8 : 0x7dd3fc);
      const coreHex = 0xffffff;
      spawnSlash(
        player.x + dir * (isFinisher ? 2.0 : 1.5), player.y + 1.35,
        isFinisher ? 2.55 : 1.85, isFinisher ? 0.95 : 0.65,
        isFinisher ? Math.PI * 1.85 : Math.PI * 1.2,
        coreHex, edgeHex,
        step === 1 ? -0.95 : (step === 2 ? 1.35 : -0.2),
        dir, isFinisher ? 0.36 : 0.24, dir * (isFinisher ? 6.5 : 2.8),
        isFinisher ? -dir * 12 : (step === 1 ? -dir * 7 : dir * 8), isFinisher ? 1.8 : 1.4
      );

      // Sweeping sculpted 3D Silver Greatsword model!
      const sw = R3D.cloneVfxWeapon('vfx_greatsword', isFinisher ? 1.15 : 0.92);
      if (sw) {
        sw.position.set(player.x + dir * 1.55, player.y + 1.3, 0.44);
        sw.rotation.z = step === 1 ? -dir * 0.6 : (step === 2 ? -dir * 2.4 : 0);
        fxGroup.add(sw);
        activeParticles.push({
          mesh: sw, life: isFinisher ? 0.34 : 0.22, maxLife: isFinisher ? 0.34 : 0.22,
          vx: dir * (isFinisher ? 7.5 : 3.2), vy: 0,
          spinZ: isFinisher ? -dir * 16 : (step === 1 ? -dir * 11 : dir * 12), fadeChildren: true
        });
      }

      R3D.flashSpellLight(player.x + dir * 2.1, player.y + 1.5, edgeHex, isFinisher ? 4.0 : 2.5, 0.26, 12);
      if (isFinisher) {
        game.shake = 0.2;
        const ring = R3D.createRuneCircle(2.2, 0x7dd3fc, 0xffffff);
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(player.x + dir * 2.0, player.y + 0.12, 0.3);
        fxGroup.add(ring);
        activeParticles.push({ mesh: ring, life: 0.38, maxLife: 0.38, vx: 0, vy: 0, grow: 2.8, spinY: 6, fadeChildren: true });
        spawnFloat(player.x + dir * 1.6, player.y + 2.55, '✦ 銀月終結斬!', '#7dd3fc');
      }
      const hitRange = isFinisher ? 4.9 : 3.9;
      activeEnemies.slice().forEach(e => {
        const dx = e.x - player.x, dy = (e.y + e.h * 0.5) - (player.y + 1.1);
        if ((isFinisher || dx * dir >= -0.8) && Math.hypot(dx, dy) <= hitRange) {
          if (applyAntibioticHit(drug, e, isFinisher ? 1.35 : 0.95) && isFinisher) e.vx = dir * 8.5;
        }
      });
      return true;
    }

    // =========================================================================
    // 2. Augmentin 雙生盾劍士：3D 六角聖盾衝擊＋雙生十字光刃＋追蹤破酶晶刃
    // =========================================================================
    if (style === 'twin_shield_wave') {
      spawnAnimatedSpirit(drug.spiritKey, {
        x: player.x + dir * 1.45, y: player.y + 1.55, life: 0.58, size: 3.0,
        vx: dir * 5.0, vy: 0.15, hex: 0x34d399,
        onUpdate: (sp, dt) => { sp.vx *= Math.pow(0.25, dt * 3); }
      });

      const aegis = R3D.cloneVfxWeapon('vfx_aegis_shield', 1.15) || new THREE.Mesh(
        new THREE.CylinderGeometry(1.18, 1.18, 0.14, 6), makeGlowMat(0x34d399, 0.8)
      );
      aegis.position.set(player.x + dir * 1.75, player.y + 1.4, 0.42);
      aegis.rotation.y = dir >= 0 ? 0 : Math.PI;
      fxGroup.add(aegis);
      activeParticles.push({ mesh: aegis, life: 0.36, maxLife: 0.36, vx: dir * 9.5, vy: 0, spinX: dir * 10, grow: 1.1, fadeChildren: true });

      const shockRing = R3D.createRuneCircle(1.3, 0x34d399, 0xfde047);
      shockRing.rotation.y = Math.PI / 2;
      shockRing.position.set(player.x + dir * 2.0, player.y + 1.4, 0.38);
      fxGroup.add(shockRing);
      activeParticles.push({ mesh: shockRing, life: 0.32, maxLife: 0.32, vx: dir * 6, vy: 0, grow: 4.0, fadeChildren: true });
      R3D.flashSpellLight(player.x + dir * 2.2, player.y + 1.5, 0x34d399, 3.6, 0.32, 12);
      game.shake = 0.15;

      activeEnemies.slice().forEach(e => {
        const dx = (e.x - player.x) * dir;
        if (dx >= -0.6 && dx <= 4.8 && Math.abs((e.y + e.h * 0.5) - (player.y + 1.35)) <= 2.7) {
          if (applyAntibioticHit(drug, e, 0.65)) e.vx = dir * 8.2;
        }
      });

      setTimeout(() => {
        if (!isSameRoom()) return;
        spawnSlash(player.x + dir * 2.4, player.y + 1.42, 2.15, 0.72, Math.PI * 1.25, 0xffffff, 0x34d399, 0.68, dir, 0.28, dir * 6.5, 8, 1.8);
        spawnSlash(player.x + dir * 2.4, player.y + 1.42, 2.15, 0.72, Math.PI * 1.25, 0xfef08a, 0xfde047, -0.68, dir, 0.28, dir * 6.5, -8, 1.8);
        [-0.32, 0.32].forEach((ang, idx) => {
          const shard = R3D.cloneVfxWeapon('vfx_star_arrow', 0.65, idx === 0 ? 0xfde047 : 0x34d399) ||
            new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), makeGlowMat(0xfde047));
          const bx = player.x + dir * 1.6, by = player.y + 1.5 + idx * 0.35;
          shard.position.set(bx, by, 0.42);
          fxGroup.add(shard);
          activePlayerProj.push({
            drug, mesh: shard, x: bx, y: by,
            vx: dir * 16.5, vy: Math.sin(ang) * 9.5,
            homing: true, homingAccel: 34, pierce: false, dmgMult: 0.48, life: 0.85,
            hitIds: new Set(), trailHex: 0xfde047, pushDir: dir, showImmune: false
          });
        });
      }, 130);
      return true;
    }

    // =========================================================================
    // 3. Azithromycin 銀青星塵弓靈：星環魔法陣＋三連 3D 追蹤星塵光箭
    // =========================================================================
    if (style === 'homing_arrows3') {
      spawnAnimatedSpirit(drug.spiritKey, {
        x: player.x - dir * 0.65, y: player.y + 2.45, life: 0.56, size: 2.85,
        vx: -dir * 0.8, vy: 0.55, hex: 0x67e8f9
      });
      const bowHalo = R3D.createRuneCircle(1.05, 0x67e8f9, 0xe0f2fe);
      bowHalo.position.set(player.x + dir * 0.75, player.y + 2.15, 0.36);
      fxGroup.add(bowHalo);
      activeParticles.push({ mesh: bowHalo, life: 0.34, maxLife: 0.34, vx: 0, vy: 0, grow: 2.2, spinZ: 7, fadeChildren: true });
      R3D.flashSpellLight(player.x + dir * 0.9, player.y + 2.1, 0x67e8f9, 3.0, 0.28, 11);

      [-0.26, 0, 0.26].forEach((ang, idx) => {
        const bolt = R3D.cloneVfxWeapon('vfx_star_arrow', 0.85) || new THREE.Mesh(new THREE.ConeGeometry(0.14, 1.15, 6), makeGlowMat(0x67e8f9));
        const bx = player.x + dir * 0.85, by = player.y + 2.1 + idx * 0.16;
        bolt.position.set(bx, by, 0.38);
        fxGroup.add(bolt);
        activePlayerProj.push({
          drug, mesh: bolt, x: bx, y: by,
          vx: dir * Math.cos(ang) * 19.2, vy: Math.sin(ang) * 12.5,
          homing: true, pierce: false, dmgMult: 0.56, life: 1.4, hitIds: new Set(), trailHex: 0x67e8f9, trailRate: 0.65
        });
      });
      return true;
    }

    // =========================================================================
    // 4. Doxycycline 琥珀狩獵者：黃金狙擊準星＋3D 琥珀穿甲箭＋綻放琥珀棘藤法陣
    // =========================================================================
    if (style === 'amber_snipe_arrow') {
      const locked = findNearestEnemy(13, true);
      const startX = player.x + dir * 1.0, startY = player.y + 1.75;
      const aimX = locked ? locked.x : Math.max(2, Math.min(roomW - 2, player.x + dir * 9.2));
      const aimY = locked ? (locked.y + locked.h * 0.5) : (player.y + 1.55);
      const adx = aimX - startX, ady = aimY - startY;
      const aimLen = Math.max(0.5, Math.hypot(adx, ady));
      const aimAng = Math.atan2(ady, adx);

      spawnAnimatedSpirit(drug.spiritKey, {
        x: player.x - dir * 0.65, y: player.y + 2.05, life: 0.56, size: 2.9, vx: -dir * 1.3, vy: 0.3, hex: 0xfcd34d
      });

      const sight = new THREE.Mesh(new THREE.PlaneGeometry(aimLen, 0.075), makeGlowMat(0xfef08a, 0.78));
      sight.position.set((startX + aimX) * 0.5, (startY + aimY) * 0.5, 0.36);
      sight.rotation.z = aimAng;
      fxGroup.add(sight);
      activeParticles.push({ mesh: sight, life: 0.24, maxLife: 0.24, vx: 0, vy: 0 });

      const reticle = R3D.createRuneCircle(0.95, 0xfcd34d, 0x84cc16);
      reticle.position.set(aimX, aimY, 0.44);
      fxGroup.add(reticle);
      activeParticles.push({ mesh: reticle, life: 0.42, maxLife: 0.42, vx: 0, vy: 0, spinZ: 10, grow: -1.1, fadeChildren: true });

      let vineSpawned = false;
      const bloomAmberVineTrap = (tx) => {
        if (vineSpawned || getCurrentRoomId() !== castRoomId) return;
        vineSpawned = true;
        const fx = Math.max(2, Math.min(roomW - 2, tx));
        const vineGrp = new THREE.Group();
        const rune = R3D.createRuneCircle(2.15, 0xfcd34d, 0x84cc16);
        rune.rotation.x = -Math.PI / 2;
        vineGrp.add(rune);
        const thornMesh = R3D.cloneVfxWeapon('vfx_abyss_thorn', 0.46, 0xf59e0b);
        if (thornMesh) vineGrp.add(thornMesh);
        vineGrp.position.set(fx, 0.08, 0.22);
        fxGroup.add(vineGrp);
        R3D.flashSpellLight(fx, 1.2, 0xfcd34d, 3.2, 0.36, 10);
        spawnBurst(fx, 0.9, 0xfcd34d, 12);
        activeDotFields.push({
          drug, mesh: vineGrp, x: fx, radius: 2.35, life: 2.1, maxLife: 2.1,
          tickTimer: 0.15, tickInterval: 0.38, dmgMult: 0.26, slowFactor: 0.42, moteHex: 0xfcd34d, spinSpeed: 2.6
        });
      };

      const arrow = R3D.cloneVfxWeapon('vfx_star_arrow', 1.35, 0xfcd34d) || new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.8, 6), makeGlowMat(0xfcd34d));
      arrow.position.set(startX, startY, 0.4);
      fxGroup.add(arrow);
      R3D.flashSpellLight(startX, startY, 0xfcd34d, 2.8, 0.25, 10);

      activePlayerProj.push({
        drug, mesh: arrow, x: startX, y: startY,
        vx: (adx / aimLen) * 26.5, vy: (ady / aimLen) * 26.5,
        homing: false, pierce: true, dmgMult: 0.92, life: 0.48,
        hitIds: new Set(), slowSec: 1.4, trailHex: 0xfcd34d, trailRate: 0.78,
        onHit: (pr, e) => bloomAmberVineTrap(e.x),
        onExpire: (pr) => bloomAmberVineTrap(pr.x)
      });
      return true;
    }

    // =========================================================================
    // 5. Ceftriaxone 穿障蒼穹槍：三連加速聖環＋蒼穹電漿光道＋3D 貫穿光槍
    // =========================================================================
    if (style === 'piercing_rail_spear') {
      const sy0 = player.y + 1.5;
      spawnAnimatedSpirit(drug.spiritKey, {
        x: player.x + dir * 1.1, y: player.y + 1.95, life: 0.58, size: 3.1, vx: dir * 2.2, vy: 0.2, hex: 0xa5b4fc
      });
      [1.1, 2.4, 3.7].forEach((off, idx) => {
        const ring = R3D.createRuneCircle(1.05 - idx * 0.14, idx === 1 ? 0xffffff : 0xa5b4fc, 0x818cf8);
        ring.rotation.y = Math.PI / 2;
        ring.position.set(player.x + dir * off, sy0, 0.38);
        fxGroup.add(ring);
        activeParticles.push({ mesh: ring, life: 0.38, maxLife: 0.38, vx: dir * 1.2, vy: 0, grow: 2.2, spinX: 6, fadeChildren: true });
      });

      const railLen = 14.0;
      const railGrp = new THREE.Group();
      railGrp.add(new THREE.Mesh(new THREE.PlaneGeometry(railLen, 0.58), makeGlowMat(0x818cf8, 0.78)));
      railGrp.add(new THREE.Mesh(new THREE.PlaneGeometry(railLen, 0.18), makeGlowMat(0xffffff, 0.96)));
      railGrp.position.set(player.x + dir * (1.2 + railLen * 0.5), sy0, 0.36);
      fxGroup.add(railGrp);
      activeParticles.push({ mesh: railGrp, life: 0.34, maxLife: 0.34, vx: 0, vy: 0, fadeChildren: true });
      R3D.flashSpellLight(player.x + dir * 3.5, sy0, 0xa5b4fc, 4.2, 0.34, 15);
      game.shake = 0.22;

      const spear = R3D.cloneVfxWeapon('vfx_rail_lance', 1.05) || new THREE.Mesh(new THREE.ConeGeometry(0.3, 2.5, 8), makeGlowMat(0xa5b4fc));
      const sx = player.x + dir * 1.4;
      spear.position.set(sx, sy0, 0.42);
      fxGroup.add(spear);

      activePlayerProj.push({
        drug, mesh: spear, x: sx, y: sy0,
        vx: dir * 30.0, vy: 0,
        homing: false, pierce: true, dmgMult: 1.18, life: 0.54, hitIds: new Set(), trailHex: 0xc7d2fe, trailRate: 0.85,
        onHit: (pr, e, eff) => {
          if (!eff) return;
          R3D.flashSpellLight(e.x, e.y + e.h * 0.5, 0xffffff, 3.6, 0.22, 10);
          spawnBurst(e.x, e.y + e.h * 0.5, 0xa5b4fc, 12);
        }
      });
      return true;
    }

    // =========================================================================
    // 6. Levofloxacin 疾風雙刃刺客：3D 殘影疾馳＋三連 GLSL 翠風彎刃＋十字劍氣斬爆
    // =========================================================================
    if (style === 'gale_twin_dash') {
      const startX = player.x + dir * 0.8, startY = player.y + 1.45;
      const markedEnemies = new Set();
      const hitSlice = (centerX, mult, showImm) => {
        activeEnemies.slice().forEach(e => {
          if (Math.abs(e.x - centerX) <= 3.0 && Math.abs((e.y + e.h * 0.5) - startY) <= 2.9) {
            if (applyAntibioticHit(drug, e, mult, showImm)) markedEnemies.add(e);
          }
        });
      };

      spawnAnimatedSpirit(drug.spiritKey, {
        x: startX, y: startY, life: 0.5, size: 3.0, vx: dir * 21.0, vy: 0, hex: 0x34d399,
        data: { slashStep: 0, sT: 0 },
        onUpdate: (s, dt) => {
          if (Math.random() < 0.7) spawnBurst(s.mesh.position.x, startY + (Math.random() - 0.5), 0x34d399, 1);
          s.data.sT -= dt;
          if (s.data.sT <= 0 && s.data.slashStep < 3) {
            s.data.sT = 0.095;
            const stp = s.data.slashStep++;
            const cx = s.mesh.position.x;
            spawnSlash(cx, startY, 1.9 + stp * 0.25, 0.68, Math.PI * 1.35, 0xffffff, stp === 2 ? 0xa7f3d0 : 0x34d399,
              stp === 0 ? 0.55 : (stp === 1 ? -1.4 : 0.1), dir, 0.28, dir * 3, (stp % 2 === 0 ? 1 : -1) * 14, 1.9);
            R3D.flashSpellLight(cx, startY, 0x34d399, 3.0, 0.2, 10);
            hitSlice(cx, 0.34, stp === 0);
          }
        }
      });

      setTimeout(() => {
        if (!isSameRoom()) return;
        markedEnemies.forEach(e => {
          if (!activeEnemies.includes(e)) return;
          const ex = e.x, ey = e.y + e.h * 0.5;
          game.shake = 0.18;
          R3D.flashSpellLight(ex, ey, 0x6ee7b7, 4.0, 0.24, 11);
          [0.78, -0.78].forEach((rot, idx) => {
            const xBlade = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.28), makeGlowMat(idx === 0 ? 0xffffff : 0x34d399, 0.96));
            xBlade.position.set(ex, ey, 0.44);
            xBlade.rotation.z = rot;
            fxGroup.add(xBlade);
            activeParticles.push({ mesh: xBlade, life: 0.26, maxLife: 0.26, vx: 0, vy: 0, grow: 2.6 });
          });
          spawnBurst(ex, ey, 0x6ee7b7, 14);
          applyAntibioticHit(drug, e, 0.48, false);
        });
      }, 280);
      return true;
    }

    // =========================================================================
    // 7. Metronidazole 幽紫提燈賢者：多層哥德幽紫魔法陣＋淨化光柱 (顯形厭氧菌)
    // =========================================================================
    if (style === 'lantern_dot_field') {
      const fx = Math.max(2, Math.min(roomW - 2, player.x + dir * 3.2));
      spawnAnimatedSpirit(drug.spiritKey, { x: fx, y: player.y + 1.95, life: 0.78, size: 2.95, vx: dir * 0.5, vy: 0.3, hex: 0xc084fc });
      const fieldGrp = new THREE.Group();
      const rune = R3D.createRuneCircle(2.75, 0xc084fc, 0xe879f9);
      rune.rotation.x = -Math.PI / 2;
      const aura = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.65, 2.8, 22, 1, true), makeGlowMat(0x9333ea, 0.22));
      aura.position.y = 1.4;
      fieldGrp.add(rune, aura);
      fieldGrp.position.set(fx, 0.08, 0.16);
      fxGroup.add(fieldGrp);
      R3D.flashSpellLight(fx, 1.6, 0xc084fc, 3.4, 0.6, 12);
      activeDotFields.push({ drug, mesh: fieldGrp, x: fx, radius: 3.1, life: 2.4, maxLife: 2.4, tickTimer: 0.02, moteHex: 0xc084fc, spinSpeed: 2.1 });
      return true;
    }

    // =========================================================================
    // 8. Vancomycin 金珀戰錘巨靈：3D 聖殿巨錘蓄力天墜＋黃金震波＋碎石飛濺
    // =========================================================================
    if (style === 'sky_hammer_slam') {
      const targetX = Math.max(2.5, Math.min(roomW - 2.5, player.x + dir * 3.2));
      const skyRune = R3D.createRuneCircle(1.9, 0xfbbf24, 0xfef08a);
      skyRune.rotation.x = -Math.PI / 2;
      skyRune.position.set(targetX, 0.12, 0.32);
      fxGroup.add(skyRune);
      activeParticles.push({ mesh: skyRune, life: 0.42, maxLife: 0.42, vx: 0, vy: 0, spinY: 6, fadeChildren: true });

      const hammerMesh = R3D.cloneVfxWeapon('vfx_warhammer', 1.25);
      if (hammerMesh) {
        hammerMesh.position.set(targetX, 6.2, 0.42);
        fxGroup.add(hammerMesh);
      }

      const sp = spawnAnimatedSpirit(drug.spiritKey, {
        x: targetX - dir * 0.7, y: 5.2, life: 0.72, size: 3.6, hex: 0xfbbf24,
        data: { t: 0, impacted: false },
        onUpdate: (s, dt) => {
          s.data.t += dt;
          if (s.data.t < 0.18) {
            s.mesh.position.y = 4.1 + Math.sin(s.data.t * 42) * 0.14;
            if (hammerMesh) hammerMesh.position.y = 6.2 + Math.sin(s.data.t * 42) * 0.14;
          } else if (!s.data.impacted) {
            s.mesh.position.y -= 36 * dt;
            if (hammerMesh) hammerMesh.position.y = Math.max(0.35, hammerMesh.position.y - 42 * dt);
            if ((hammerMesh ? hammerMesh.position.y <= 0.45 : s.mesh.position.y <= 0.5)) {
              s.data.impacted = true;
              game.hitstop = 0.06; game.shake = 0.38;
              playSFX('atk_vancomycin');
              R3D.flashSpellLight(targetX, 1.8, 0xfbbf24, 5.2, 0.45, 16);

              const ring = R3D.createRuneCircle(1.35, 0xfbbf24, 0xffffff);
              ring.rotation.x = -Math.PI / 2; ring.position.set(targetX, 0.22, 0.24); fxGroup.add(ring);
              activeParticles.push({ mesh: ring, life: 0.46, maxLife: 0.46, vx: 0, vy: 0, grow: 6.5, spinY: 5, fadeChildren: true });

              const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.65, 8.5, 14, 1, true), makeGlowMat(0xfef08a, 0.65));
              pillar.position.set(targetX, 4.2, 0.24); fxGroup.add(pillar);
              activeParticles.push({ mesh: pillar, life: 0.34, maxLife: 0.34, vx: 0, vy: 0, grow: 1.4 });

              for (let k = 0; k < 10; k++) {
                const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), new THREE.MeshStandardMaterial({ color: 0x3b4556, roughness: 0.88 }));
                rock.position.set(targetX + (Math.random() - 0.5) * 1.6, 0.35, 0.35); fxGroup.add(rock);
                activeParticles.push({ mesh: rock, life: 0.6, maxLife: 0.6, vx: (Math.random() - 0.5) * 11, vy: 6 + Math.random() * 6.5, grav: 24, spinZ: 10 });
              }
              spawnBurst(targetX, 1.1, 0xfde047, 16);
              activeEnemies.slice().forEach(e => {
                if (Math.abs(e.x - targetX) <= 4.3 && e.y <= 3.6) applyAntibioticHit(drug, e, 1.25);
              });
            }
          }
        }
      });
      if (sp && hammerMesh) {
        sp.onRemove = () => fxGroup.remove(hammerMesh);
      }
      return true;
    }

    // =========================================================================
    // 9. Cefepime 蒼藍長槍騎士：3D 螺旋彗星長槍貫穿突襲
    // =========================================================================
    if (style === 'comet_drill_lance') {
      const startX = player.x + dir * 1.0, startY = player.y + 1.45;
      const drillGrp = R3D.cloneVfxWeapon('vfx_drill_lance', 1.05) || new THREE.Group();
      if (dir < 0) drillGrp.rotation.y = Math.PI;
      drillGrp.position.set(startX, startY, 0.4);
      fxGroup.add(drillGrp);

      const lanceHitTimers = new Map();
      const sp = spawnAnimatedSpirit(drug.spiritKey, {
        x: startX, y: startY, life: 0.54, size: 3.1, vx: dir * 22.0, vy: 0, hex: 0x60a5fa,
        data: { ringT: 0 },
        onUpdate: (s, dt) => {
          const sx = s.mesh.position.x + dir * 1.35;
          drillGrp.position.set(sx, startY, 0.42);
          drillGrp.rotation.x += dt * 26;
          s.data.ringT -= dt;
          if (s.data.ringT <= 0) {
            s.data.ringT = 0.065;
            const vortex = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.065, 6, 20), makeGlowMat(0x60a5fa, 0.85));
            vortex.rotation.y = Math.PI / 2;
            vortex.position.set(sx - dir * 0.6, startY, 0.4);
            fxGroup.add(vortex);
            activeParticles.push({ mesh: vortex, life: 0.25, maxLife: 0.25, vx: -dir * 2.5, vy: 0, grow: 2.8 });
            R3D.flashSpellLight(sx, startY, 0x38bdf8, 2.8, 0.16, 10);
          }
          if (Math.random() < 0.75) spawnBurst(sx, startY, 0x38bdf8, 1);
          activeEnemies.slice().forEach(e => {
            const lastHit = lanceHitTimers.get(e) || 0;
            if (performance.now() - lastHit > 110 && Math.abs(e.x - s.mesh.position.x) < 2.3 && Math.abs((e.y + e.h * 0.5) - startY) < 2.4) {
              lanceHitTimers.set(e, performance.now());
              applyAntibioticHit(drug, e, 0.42, lastHit === 0);
            }
          });
        }
      });
      if (sp) sp.onRemove = () => fxGroup.remove(drillGrp);
      return true;
    }

    // =========================================================================
    // 10. Tazocin 銀翼雙劍舞者：四把 3D 旋浮聖劍風暴＋終結雙向 GLSL 銀翼劍波
    // =========================================================================
    if (style === 'silver_wing_vortex') {
      const cx = player.x + dir * 1.6, cy = player.y + 1.6;
      const swordRingGrp = new THREE.Group();
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2;
        const sw = R3D.cloneVfxWeapon('vfx_greatsword', 0.62, k % 2 === 0 ? 0xffffff : 0x7dd3fc);
        if (sw) {
          sw.position.set(Math.cos(a) * 2.15, (k % 2 === 0 ? 0.35 : -0.35), Math.sin(a) * 1.25);
          sw.rotation.z = -Math.PI / 2;
          sw.rotation.y = -a;
          swordRingGrp.add(sw);
        }
      }
      swordRingGrp.position.set(cx, cy, 0.38);
      fxGroup.add(swordRingGrp);

      let spinTicks = 0;
      const sp = spawnAnimatedSpirit(drug.spiritKey, {
        x: cx, y: cy + 0.3, life: 0.74, size: 3.15, vx: dir * 2.2, vy: 0.15, hex: 0x93c5fd,
        data: { tickT: 0.02 },
        onUpdate: (s, dt) => {
          s.mesh.rotation.y += dt * 11;
          swordRingGrp.position.set(s.mesh.position.x, cy, 0.38);
          swordRingGrp.rotation.y += dt * 16;
          if (Math.random() < 0.55) spawnBurst(s.mesh.position.x + (Math.random() - 0.5) * 3.4, cy + (Math.random() - 0.5) * 1.8, 0x93c5fd, 1);
          s.data.tickT -= dt;
          if (s.data.tickT <= 0 && spinTicks < 3) {
            s.data.tickT = 0.17;
            spinTicks++;
            const ring = R3D.createSlashRibbon(2.3 + spinTicks * 0.28, 0.65, Math.PI * 1.9, 0xffffff, 0x7dd3fc);
            ring.rotation.x = Math.PI / 2.2;
            ring.position.set(s.mesh.position.x, cy, 0.38);
            fxGroup.add(ring);
            activeParticles.push({ mesh: ring, life: 0.26, maxLife: 0.26, vx: 0, vy: 0.45, grow: 2.0, spinZ: 12 });
            R3D.flashSpellLight(s.mesh.position.x, cy, 0x93c5fd, 3.0, 0.2, 12);
            activeEnemies.slice().forEach(e => {
              if (Math.hypot(e.x - s.mesh.position.x, (e.y + e.h * 0.5) - cy) <= 4.6) {
                applyAntibioticHit(drug, e, 0.38, spinTicks === 1);
              }
            });
          }
        }
      });
      if (sp) sp.onRemove = () => fxGroup.remove(swordRingGrp);

      setTimeout(() => {
        if (!isSameRoom()) return;
        const ox = sp ? sp.mesh.position.x : cx;
        [-1, 1].forEach(wDir => {
          const wingWave = R3D.createSlashRibbon(1.75, 0.65, Math.PI * 1.05, 0xffffff, 0x7dd3fc);
          wingWave.rotation.z = wDir > 0 ? -Math.PI / 2 : Math.PI / 2;
          wingWave.position.set(ox + wDir * 1.0, cy, 0.42);
          fxGroup.add(wingWave);
          activePlayerProj.push({
            drug, mesh: wingWave, x: ox + wDir * 1.0, y: cy,
            vx: wDir * 19.5, vy: 0, noRotate: true,
            homing: false, pierce: true, dmgMult: 0.52, life: 0.36, hitIds: new Set(), trailHex: 0x93c5fd, showImmune: false
          });
        });
      }, 340);
      return true;
    }

    // =========================================================================
    // 11. Meropenem 白金審判熾天使：六翼 3D 熾天使降臨＋三把天降審判巨劍光柱＋落羽
    // =========================================================================
    if (style === 'seraph_triple_pillars') {
      spawnAnimatedSpirit(drug.spiritKey, {
        x: player.x + dir * 1.2, y: player.y + 4.4, life: 1.05, size: 3.85, vx: dir * 1.1, vy: 0.3, hex: 0xfef08a
      });
      const skySeal = R3D.createRuneCircle(2.6, 0xfef08a, 0xffffff);
      skySeal.position.set(player.x + dir * 1.2, player.y + 4.5, 0.2);
      fxGroup.add(skySeal);
      activeParticles.push({ mesh: skySeal, life: 0.95, maxLife: 0.95, vx: dir * 1.1, vy: 0.3, spinZ: 3.5, fadeChildren: true });

      [2.8, 6.2, 9.6].forEach((offset, idx) => {
        setTimeout(() => {
          if (!isSameRoom()) return;
          const px = Math.max(2, Math.min(roomW - 2, player.x + dir * offset));
          game.shake = 0.3;
          R3D.flashSpellLight(px, 3.2, 0xfef08a, 5.2, 0.5, 18);

          // Colossal 3D Platinum Judgment Greatsword plunging from heaven!
          const sword = R3D.cloneVfxWeapon('vfx_seraph_sword', 1.15);
          if (sword) {
            sword.position.set(px, 6.8, 0.35);
            fxGroup.add(sword);
            activeParticles.push({
              mesh: sword, life: 0.65, maxLife: 0.65, vx: 0, vy: 0, fadeChildren: true,
              onUpdate: (pt, dt) => {
                if (pt.mesh.position.y > 0.1) pt.mesh.position.y = Math.max(0.1, pt.mesh.position.y - 38 * dt);
              }
            });
          }

          const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.35, 17, 18, 1, true), makeGlowMat(0xfef9c3, 0.42));
          beam.position.set(px, 8.5, 0.25); fxGroup.add(beam);
          activeParticles.push({ mesh: beam, life: 0.52, maxLife: 0.52, vx: 0, vy: 0, grow: 0.55 });

          const halo = R3D.createRuneCircle(2.35, 0xfde047, 0xffffff);
          halo.rotation.x = -Math.PI / 2; halo.position.set(px, 0.14, 0.25); fxGroup.add(halo);
          activeParticles.push({ mesh: halo, life: 0.56, maxLife: 0.56, vx: 0, vy: 0, grow: 2.2, spinY: 6, fadeChildren: true });

          for (let f = 0; f < 8; f++) {
            const feather = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.13), makeGlowMat(f % 2 === 0 ? 0xffffff : 0xfef08a, 0.92));
            feather.position.set(px + (Math.random() - 0.5) * 3.4, 4.5 + Math.random() * 4.8, 0.4);
            fxGroup.add(feather);
            activeParticles.push({ mesh: feather, life: 1.25, maxLife: 1.25, vx: (Math.random() - 0.5) * 2.0, vy: -2.0 - Math.random() * 1.4, spinZ: (Math.random() - 0.5) * 6 });
          }
          spawnBurst(px, 1.3, 0xfef08a, 14);
          activeEnemies.slice().forEach(e => {
            if (Math.abs(e.x - px) <= 2.5) applyAntibioticHit(drug, e, 0.72, idx === 0);
          });
        }, idx * 140);
      });
      return true;
    }

    // =========================================================================
    // 12. Daptomycin 雷霆光鞭使：高壓雙重雷鞭＋天降落雷＋敵間點對點連鎖電弧
    // =========================================================================
    if (style === 'thunder_whip_lash') {
      const whipOriginX = player.x + dir * 1.35, whipOriginY = player.y + 1.85;
      spawnAnimatedSpirit(drug.spiritKey, { x: whipOriginX, y: whipOriginY, life: 0.62, size: 3.05, vx: dir * 2.2, vy: 0.5, hex: 0xfb923c });

      if (getRoom()?.surfactantZone) {
        for (let b = 0; b < 12; b++) {
          const bub = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.3, 16), makeGlowMat(0x99f6e4, 0.85));
          bub.position.set(whipOriginX + dir * (1 + Math.random() * 4), player.y + 0.8 + Math.random() * 1.8, 0.42);
          fxGroup.add(bub);
          activeParticles.push({ mesh: bub, life: 0.58, maxLife: 0.58, vx: (Math.random() - 0.5) * 1.5, vy: 2.2 + Math.random() * 1.5, grow: 1.2 });
        }
      }

      const lashEndX = Math.max(2, Math.min(roomW - 2, whipOriginX + dir * 6.4));
      spawnLightningArc(whipOriginX, whipOriginY, lashEndX, player.y + 1.25, 0xfb923c, 0.26, 9, 0.58);
      spawnLightningArc(whipOriginX, whipOriginY, lashEndX, player.y + 1.65, 0xfef08a, 0.22, 8, 0.48);
      R3D.flashSpellLight((whipOriginX + lashEndX) * 0.5, player.y + 1.6, 0xfb923c, 4.2, 0.28, 14);
      game.shake = 0.22;

      const inRange = activeEnemies.slice().filter(e => {
        const dx = (e.x - player.x) * dir;
        return dx >= -0.8 && dx <= 7.4 && Math.abs((e.y + e.h * 0.5) - (player.y + 1.5)) <= 3.4;
      });
      inRange.forEach(e => { if (applyAntibioticHit(drug, e, 0.62)) spawnBurst(e.x, e.y + e.h * 0.55, 0xfb923c, 9); });

      setTimeout(() => {
        if (!isSameRoom()) return;
        const targets = activeEnemies.slice().filter(e => {
          const dx = (e.x - player.x) * dir;
          return dx >= -0.8 && dx <= 7.8 && Math.abs((e.y + e.h * 0.5) - (player.y + 1.5)) <= 3.6;
        }).sort((a, b) => Math.abs(a.x - player.x) - Math.abs(b.x - player.x)).slice(0, 3);
        const strikeSpots = targets.length
          ? targets.map(e => ({ x: e.x, y: e.y + e.h * 0.5, e }))
          : [{ x: Math.max(2, Math.min(roomW - 2, player.x + dir * 5.2)), y: 1.0, e: null }];
        game.shake = 0.28;
        let prevPt = { x: player.x + dir * 1.4, y: player.y + 2.2 };
        strikeSpots.forEach((sp, idx) => {
          spawnLightningArc(sp.x + (Math.random() - 0.5) * 0.6, sp.y + 8.0, sp.x, sp.y, 0xfef08a, 0.28, 8, 0.52);
          spawnLightningArc(prevPt.x, prevPt.y, sp.x, sp.y, 0xfb923c, 0.26, 7, 0.44);
          R3D.flashSpellLight(sp.x, sp.y + 0.5, 0xfef08a, 4.4, 0.3, 14);
          const eRing = R3D.createRuneCircle(1.05, 0xfb923c, 0xfef08a);
          eRing.rotation.x = -Math.PI / 2; eRing.position.set(sp.x, Math.max(0.16, sp.y - 0.5), 0.36); fxGroup.add(eRing);
          activeParticles.push({ mesh: eRing, life: 0.36, maxLife: 0.36, vx: 0, vy: 0, grow: 3.8, fadeChildren: true });
          spawnBurst(sp.x, sp.y, 0xfef08a, 12);
          if (sp.e && activeEnemies.includes(sp.e)) {
            if (applyAntibioticHit(drug, sp.e, 0.68, false) && idx === 0) game.hitstop = 0.04;
          }
          prevPt = sp;
        });
      }, 145);
      return true;
    }

    // =========================================================================
    // 13. Linezolid 赤紅星火法師：六芒星法陣＋三連 3D 緋紅星隕新星爆破
    // =========================================================================
    if (style === 'crimson_starfire_nova') {
      const spiritX = player.x + dir * 1.1, spiritY = player.y + 2.85;
      spawnAnimatedSpirit(drug.spiritKey, { x: spiritX, y: spiritY, life: 0.88, size: 3.15, vx: dir * 0.5, vy: 0.3, hex: 0xf43f5e });

      const hexGrp = R3D.createRuneCircle(1.65, 0xfb7185, 0xfef08a);
      hexGrp.position.set(spiritX, spiritY, 0.32);
      fxGroup.add(hexGrp);
      activeParticles.push({ mesh: hexGrp, life: 0.76, maxLife: 0.76, vx: 0, vy: 0.25, spinZ: 4.8, fadeChildren: true });

      const nearest = findNearestEnemy(11, true);
      const baseTargetX = nearest ? nearest.x : Math.max(3, Math.min(roomW - 3, player.x + dir * 4.4));
      [-1.8, 0, 1.8].forEach((off, idx) => {
        setTimeout(() => {
          if (!isSameRoom()) return;
          const tx = Math.max(2.2, Math.min(roomW - 2.2, baseTargetX + off * dir));
          const startMX = tx - dir * 2.8, startMY = player.y + 8.6;
          const meteor = R3D.cloneVfxWeapon('vfx_crimson_star', 0.95) || new THREE.Mesh(new THREE.OctahedronGeometry(0.5, 1), makeGlowMat(0xf43f5e));
          meteor.position.set(startMX, startMY, 0.42);
          fxGroup.add(meteor);

          const fallDur = 0.22;
          activeParticles.push({
            mesh: meteor, life: fallDur, maxLife: fallDur,
            vx: (tx - startMX) / fallDur, vy: (0.9 - startMY) / fallDur,
            spinZ: 15, spinX: 9, fadeChildren: false,
            onUpdate: (pt) => { if (Math.random() < 0.88) spawnBurst(pt.mesh.position.x, pt.mesh.position.y, 0xfb7185, 1); }
          });

          setTimeout(() => {
            if (!isSameRoom()) return;
            game.shake = idx === 2 ? 0.32 : 0.2;
            R3D.flashSpellLight(tx, 1.4, 0xf43f5e, 4.8, 0.36, 15);
            const novaGrp = new THREE.Group();
            novaGrp.add(new THREE.Mesh(new THREE.SphereGeometry(0.95, 14, 12), makeGlowMat(0xffffff, 0.9)));
            const r1 = R3D.createRuneCircle(1.85, 0xfb7185, 0xfde047);
            const r2 = R3D.createRuneCircle(1.45, 0xf43f5e, 0xffffff);
            r2.rotation.x = -Math.PI / 2;
            novaGrp.add(r1, r2);
            novaGrp.position.set(tx, 0.9, 0.38);
            fxGroup.add(novaGrp);
            activeParticles.push({ mesh: novaGrp, life: 0.4, maxLife: 0.4, vx: 0, vy: 0.55, grow: 3.6, spinZ: 8, fadeChildren: true });
            spawnBurst(tx, 1.0, 0xfda4af, 15);
            activeEnemies.slice().forEach(e => {
              if (Math.abs(e.x - tx) <= 3.0 && e.y <= 3.8) applyAntibioticHit(drug, e, 0.52, idx === 0);
            });
          }, fallDur * 1000);
        }, idx * 125);
      });
      return true;
    }

    // =========================================================================
    // 14. Colistin 禁忌黑荊棘魔女：深淵哥德魔印＋五連 3D 扭曲黑曜荊棘破土穿刺
    // =========================================================================
    if (style === 'abyss_thorn_eruption') {
      spawnAnimatedSpirit(drug.spiritKey, { x: player.x + dir * 1.1, y: player.y + 2.2, life: 0.88, size: 3.2, vx: dir * 0.9, vy: 0.25, hex: 0xa855f7 });
      const sealX = Math.max(3, Math.min(roomW - 3, player.x + dir * 5.0));
      const abyssSeal = R3D.createRuneCircle(3.35, 0x9333ea, 0xd8b4fe);
      abyssSeal.rotation.x = -Math.PI / 2;
      abyssSeal.position.set(sealX, 0.08, 0.25);
      fxGroup.add(abyssSeal);
      activeParticles.push({ mesh: abyssSeal, life: 0.82, maxLife: 0.82, vx: 0, vy: 0, spinY: -4.2, fadeChildren: true });

      const offsets = [1.8, 3.4, 5.0, 6.6, 8.2];
      offsets.forEach((off, idx) => {
        setTimeout(() => {
          if (!isSameRoom()) return;
          const sx = Math.max(2, Math.min(roomW - 2, player.x + dir * off));
          const isFinal = idx === offsets.length - 1;
          game.shake = isFinal ? 0.36 : 0.18;
          R3D.flashSpellLight(sx, 1.6, 0xa855f7, isFinal ? 4.8 : 2.8, 0.34, 13);

          const cluster = R3D.cloneVfxWeapon('vfx_abyss_thorn', isFinal ? 1.28 : (0.78 + idx * 0.08)) || new THREE.Group();
          cluster.position.set(sx, -1.2, 0.36);
          cluster.rotation.y = idx * 0.9;
          fxGroup.add(cluster);
          activeParticles.push({
            mesh: cluster, life: isFinal ? 0.64 : 0.48, maxLife: isFinal ? 0.64 : 0.48,
            vx: 0, vy: 0, fadeChildren: true,
            onUpdate: (pt, dt) => {
              if (pt.mesh.position.y < 0.02) pt.mesh.position.y = Math.min(0.02, pt.mesh.position.y + 15 * dt);
            }
          });

          if (isFinal) {
            const bloom = R3D.createRuneCircle(1.8, 0xd8b4fe, 0xffffff);
            bloom.position.set(sx, 2.2, 0.42);
            fxGroup.add(bloom);
            activeParticles.push({ mesh: bloom, life: 0.44, maxLife: 0.44, vx: 0, vy: 0, grow: 4.0, spinZ: 10, fadeChildren: true });
          }
          spawnBurst(sx, 1.2, 0xd8b4fe, isFinal ? 18 : 8);
          activeEnemies.slice().forEach(e => {
            if (Math.abs(e.x - sx) <= (isFinal ? 2.6 : 1.85) && e.y <= (isFinal ? 4.8 : 3.6)) {
              if (applyAntibioticHit(drug, e, isFinal ? 0.72 : 0.36, idx === 0) && isFinal) game.hitstop = 0.045;
            }
          });
        }, idx * 85);
      });
      return true;
    }

    // =========================================================================
    // 15. Fluconazole 翡翠聖杯修女：懸浮 3D 翡翠聖杯＋彩窗天輪＋三波聖露光矛雨＋淨化聖域
    // =========================================================================
    if (style === 'emerald_chalice_rain') {
      const nearest = findNearestEnemy(10, true);
      const cx = nearest ? nearest.x : Math.max(2.8, Math.min(roomW - 2.8, player.x + dir * 3.8));
      spawnAnimatedSpirit(drug.spiritKey, { x: cx - dir * 1.2, y: player.y + 4.1, life: 1.0, size: 3.2, vx: 0, vy: 0.2, hex: 0x5eead4 });

      const chalice = R3D.cloneVfxWeapon('vfx_emerald_chalice', 1.15);
      if (chalice) {
        chalice.position.set(cx, 5.1, 0.36);
        fxGroup.add(chalice);
        activeParticles.push({ mesh: chalice, life: 1.05, maxLife: 1.05, vx: 0, vy: 0.15, spinY: 3.2, fadeChildren: true });
      }
      const skyHalo = R3D.createRuneCircle(2.45, 0x5eead4, 0xfef08a);
      skyHalo.rotation.x = -Math.PI / 2;
      skyHalo.position.set(cx, 5.3, 0.34);
      fxGroup.add(skyHalo);
      activeParticles.push({ mesh: skyHalo, life: 1.0, maxLife: 1.0, vx: 0, vy: 0, spinY: 3.8, fadeChildren: true });
      R3D.flashSpellLight(cx, 3.6, 0x5eead4, 4.0, 0.65, 15);

      [0, 150, 300].forEach((delayMs, wIdx) => {
        setTimeout(() => {
          if (!isSameRoom()) return;
          for (let d = 0; d < 8; d++) {
            const dx = cx + (Math.random() - 0.5) * 4.8;
            const spear = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.14, 1.55, 6), makeGlowMat(d % 2 === 0 ? 0x5eead4 : 0xfef08a, 0.94));
            spear.position.set(dx, 5.2 + Math.random() * 1.4, 0.36);
            fxGroup.add(spear);
            activeParticles.push({ mesh: spear, life: 0.42, maxLife: 0.42, vx: 0, vy: -12.8 });
          }
          const ripple = R3D.createRuneCircle(2.3, 0x5eead4, 0xffffff);
          ripple.rotation.x = -Math.PI / 2;
          ripple.position.set(cx, 0.12, 0.3);
          fxGroup.add(ripple);
          activeParticles.push({ mesh: ripple, life: 0.42, maxLife: 0.42, vx: 0, vy: 0, grow: 2.0, fadeChildren: true });
          activeEnemies.slice().forEach(e => {
            if (Math.abs(e.x - cx) <= 3.6) applyAntibioticHit(drug, e, 0.45, wIdx === 0);
          });
        }, delayMs);
      });

      const sanctGrp = new THREE.Group();
      const gRim = R3D.createRuneCircle(2.85, 0x2dd4bf, 0xa7f3d0);
      gRim.rotation.x = -Math.PI / 2;
      const gMist = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 2.8, 22, 1, true), makeGlowMat(0x14b8a6, 0.18));
      gMist.position.y = 1.4;
      sanctGrp.add(gRim, gMist);
      sanctGrp.position.set(cx, 0.08, 0.18);
      fxGroup.add(sanctGrp);

      activeDotFields.push({
        drug, mesh: sanctGrp, x: cx, radius: 3.1, life: 2.2, maxLife: 2.2,
        tickTimer: 0.35, tickInterval: 0.42, dmgMult: 0.32, slowFactor: 0.72, moteHex: 0x5eead4, spinSpeed: 1.8,
        onTick: (f, hitEff) => {
          if (!hitEff || player.isDead) return;
          const wisp = R3D.createGlowParticleMesh(0x6ee7b7, 0.62);
          wisp.position.set(f.x, 1.1, 0.42);
          fxGroup.add(wisp);
          activeParticles.push({
            mesh: wisp, life: 0.55, maxLife: 0.55, vx: 0, vy: 2.2,
            onUpdate: (pt, dt) => {
              const tx = player.x - pt.mesh.position.x, ty = (player.y + 1.2) - pt.mesh.position.y;
              pt.vx += tx * 16 * dt; pt.vy += ty * 16 * dt;
              pt.vx *= 0.88; pt.vy *= 0.88;
            }
          });
        }
      });
      return true;
    }

    return false;
  }

  global.REQUIEM_COMBAT_3D = { executeAttack };
})(typeof window !== 'undefined' ? window : globalThis);
