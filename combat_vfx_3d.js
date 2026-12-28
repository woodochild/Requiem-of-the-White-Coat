// =============================================================================
// 《白袍鎮魂曲：抗菌譜探險》 模組四 v4：15 種獨立專屬兵器＋水墨刀鋒＋暗黑手繪 Boss 特效＋白百合聖盾格擋 (combat_vfx_3d.js)
// ・15 位抗生素精靈各有【完全不重複】的手繪哥德實體兵器與獨立揮砍／突刺／雙刃／鎖鏈／重弩骨架：
//   1.Cefazolin 銀白巨劍 | 2.Augmentin 巨型十字聖盾＋翡翠騎士劍 | 3.Azithromycin 冰晶月弧弓
//   4.Doxycycline 琥珀重型機械狙擊弩 | 5.Cefepime 螺旋星藍騎槍 | 6.Levofloxacin 雙持疾風彎刀
//   7.Metronidazole 鎖鏈幽紫魂火提燈 | 8.Vancomycin 熔金聖堂巨錘 | 9.Ceftriaxone 星界穿界細劍
//   10.Tazocin 銀翼雙長劍 X 字旋舞 | 11.Meropenem 熾天使聖十字長戟 | 12.Daptomycin 多節雷霆鎖鏈長鞭
//   13.Linezolid 緋紅日冕魔杖＋烈焰法球 | 14.Colistin 暗紫荊棘死神巨鐮 | 15.Fluconazole 翠玉聖杯神環
// ・完整核對全 15 位精靈原圖朝向（修正 spirit_levo 朝左 -1，確保 15/15 左右出招皆正向）
// ・全面汰換 Boss 幾何圖形（圓球／圓錐／圓柱／方塊），改為手繪暗黑哥德斬波、骨鐮、菌絲觸手與咒印雷射
// ・全新《Ender Lilies》白百合聖盾 GLSL 格擋光幕與彈反星芒碎裂特效
// =============================================================================
(function (global) {
  'use strict';

  // Verified visually across all 15 PNGs in sprites/spirit_*.png!
  const SPIRIT_NATURAL_FACING = {
    spirit_augmentin:   1,
    spirit_azithro:     1,
    spirit_cefazolin:   1,
    spirit_cefepime:    1,
    spirit_ceftri:     -1,
    spirit_colistin:   -1, // Fixed: CST faces left!
    spirit_dapto:       1,
    spirit_doxy:        1,
    spirit_fluco:       1,
    spirit_levo:       -1, // Fixed: LVX faces left!
    spirit_linezolid:   1,
    spirit_mero:        1,
    spirit_metro:       1,
    spirit_tazocin:    -1, // Verified in live QA: TZP raw PNG faces left (-1), flip to face attack dir!
    spirit_vanco:       1
  };

  function getSpiritFlipX(spiritKey, attackDir) {
    const nat = SPIRIT_NATURAL_FACING[spiritKey] || 1;
    return (attackDir >= 0 ? 1 : -1) * nat;
  }

  // ---------------------------------------------------------------------------
  // 1. 15-Unique Hand-Painted Gothic Weapon Texture Factory (512x192 Sprites)
  //    Anchor/Grip sits cleanly near x = 0.14 pointing +X!
  // ---------------------------------------------------------------------------
  const weaponTexCache = new Map();

  function getWeaponTexture(kind, accentHex) {
    const key = `${kind}_${accentHex}`;
    if (weaponTexCache.has(key)) return weaponTexCache.get(key);
    const c = document.createElement('canvas');
    c.width = 512; c.height = 192;
    const g = c.getContext('2d');
    const col = '#' + (accentHex & 0xffffff).toString(16).padStart(6, '0');
    const cy = 96;

    g.clearRect(0, 0, 512, 192);
    g.lineCap = 'round'; g.lineJoin = 'round';

    if (kind === 'greatsword') {
      // 1. Cefazolin: Ornate Silver-White Cathedral Greatsword
      const aura = g.createLinearGradient(110, cy, 498, cy);
      aura.addColorStop(0, 'rgba(255,255,255,0)');
      aura.addColorStop(0.55, col + '55');
      aura.addColorStop(1, '#ffffffbb');
      g.fillStyle = aura;
      g.beginPath();
      g.moveTo(118, cy - 28); g.lineTo(445, cy - 22); g.lineTo(506, cy);
      g.lineTo(445, cy + 22); g.lineTo(118, cy + 28); g.closePath();
      g.fill();

      const top = g.createLinearGradient(120, cy - 16, 496, cy);
      top.addColorStop(0, '#cbd5e1'); top.addColorStop(0.65, '#f8fafc'); top.addColorStop(1, '#ffffff');
      g.fillStyle = top;
      g.beginPath();
      g.moveTo(122, cy - 16); g.lineTo(438, cy - 12); g.lineTo(496, cy); g.lineTo(122, cy); g.closePath();
      g.fill();

      const bot = g.createLinearGradient(120, cy, 496, cy + 16);
      bot.addColorStop(0, '#475569'); bot.addColorStop(0.6, '#94a3b8'); bot.addColorStop(1, '#e2e8f0');
      g.fillStyle = bot;
      g.beginPath();
      g.moveTo(122, cy); g.lineTo(496, cy); g.lineTo(438, cy + 12); g.lineTo(122, cy + 16); g.closePath();
      g.fill();

      g.strokeStyle = col; g.lineWidth = 4;
      g.beginPath(); g.moveTo(132, cy); g.lineTo(432, cy); g.stroke();
      g.strokeStyle = '#ffffff'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(135, cy); g.lineTo(462, cy); g.stroke();

      g.fillStyle = '#334155'; g.fillRect(40, cy - 6, 80, 12);
      g.fillStyle = '#f8fafc';
      g.beginPath();
      g.moveTo(112, cy - 46); g.lineTo(130, cy - 18); g.lineTo(130, cy + 18);
      g.lineTo(112, cy + 46); g.lineTo(104, cy + 16); g.lineTo(104, cy - 16); g.closePath();
      g.fill(); g.strokeStyle = col; g.lineWidth = 2.5; g.stroke();
      g.fillStyle = col; g.beginPath(); g.arc(34, cy, 11, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(31, cy - 3, 4, 0, Math.PI * 2); g.fill();

    } else if (kind === 'tower_shield') {
      // 2a. Augmentin: Giant Gilded Emerald-Cross Cathedral Tower Shield!
      const glow = g.createRadialGradient(255, cy, 18, 255, cy, 110);
      glow.addColorStop(0, col + '88'); glow.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = glow; g.fillRect(120, 0, 280, 192);

      const sGrad = g.createLinearGradient(170, 20, 340, 172);
      sGrad.addColorStop(0, '#f8fafc'); sGrad.addColorStop(0.5, '#cbd5e1'); sGrad.addColorStop(1, '#475569');
      g.fillStyle = sGrad;
      g.beginPath();
      g.moveTo(178, 22); g.lineTo(318, 26); g.quadraticCurveTo(356, cy, 318, 166);
      g.lineTo(178, 170); g.quadraticCurveTo(156, cy, 178, 22); g.closePath();
      g.fill();
      g.strokeStyle = '#fbbf24'; g.lineWidth = 7; g.stroke();
      // Emerald inner crest plate
      g.fillStyle = '#065f46';
      g.beginPath();
      g.moveTo(194, 38); g.lineTo(304, 42); g.quadraticCurveTo(334, cy, 304, 150);
      g.lineTo(194, 154); g.quadraticCurveTo(178, cy, 194, 38); g.closePath();
      g.fill();
      // Radiant emerald cathedral cross
      g.fillStyle = col;
      g.fillRect(244, 48, 22, 96);
      g.fillRect(204, cy - 11, 106, 22);
      g.strokeStyle = '#ffffff'; g.lineWidth = 2.5;
      g.strokeRect(244, 48, 22, 96);

    } else if (kind === 'emerald_blade') {
      // 2b. Augmentin: Broad Emerald Crystal-Edged Paladin Broadsword
      const eGrad = g.createLinearGradient(120, cy, 488, cy);
      eGrad.addColorStop(0, '#047857'); eGrad.addColorStop(0.45, '#34d399'); eGrad.addColorStop(1, '#ecfdf5');
      g.fillStyle = eGrad;
      g.beginPath();
      g.moveTo(126, cy - 22); g.lineTo(422, cy - 18); g.lineTo(492, cy);
      g.lineTo(422, cy + 18); g.lineTo(126, cy + 22); g.closePath();
      g.fill();
      g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.stroke();
      // Golden wing crossguard
      g.fillStyle = '#fbbf24';
      g.beginPath();
      g.moveTo(110, cy - 52); g.lineTo(142, cy - 20); g.lineTo(142, cy + 20);
      g.lineTo(110, cy + 52); g.lineTo(96, cy); g.closePath();
      g.fill();
      g.fillStyle = '#78350f'; g.fillRect(38, cy - 7, 64, 14);
      g.fillStyle = '#fef08a'; g.beginPath(); g.arc(34, cy, 12, 0, Math.PI * 2); g.fill();

    } else if (kind === 'frost_bow') {
      // 3. Azithromycin: Crystalline Ice-Blue Crescent Recurve Bow
      g.shadowColor = col; g.shadowBlur = 14;
      g.strokeStyle = '#38bdf8'; g.lineWidth = 12;
      g.beginPath(); g.moveTo(192, 16); g.quadraticCurveTo(345, cy, 192, 176); g.stroke();
      g.strokeStyle = '#ffffff'; g.lineWidth = 4.5;
      g.beginPath(); g.moveTo(192, 16); g.quadraticCurveTo(338, cy, 192, 176); g.stroke();
      // Ice crystal limb fins
      g.fillStyle = '#bae6fd';
      g.beginPath(); g.moveTo(260, 44); g.lineTo(295, 22); g.lineTo(278, 62); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(260, 148); g.lineTo(295, 170); g.lineTo(278, 130); g.closePath(); g.fill();
      // Taut frost string & tri-fletched ice arrow
      g.shadowBlur = 0;
      g.strokeStyle = '#e0f2fe'; g.lineWidth = 2.5;
      g.beginPath(); g.moveTo(192, 16); g.lineTo(144, cy); g.lineTo(192, 176); g.stroke();
      g.strokeStyle = '#ffffff'; g.lineWidth = 5;
      g.beginPath(); g.moveTo(144, cy); g.lineTo(448, cy); g.stroke();
      g.fillStyle = '#7dd3fc';
      g.beginPath(); g.moveTo(476, cy); g.lineTo(426, cy - 16); g.lineTo(438, cy); g.lineTo(426, cy + 16); g.closePath(); g.fill();

    } else if (kind === 'crossbow') {
      // 4. Doxycycline: Amber Mechanical Heavy Sniper Crossbow (completely different from Bow!)
      // Wooden & brass stock rail
      g.fillStyle = '#78350f';
      g.beginPath(); g.roundRect(42, cy - 12, 315, 24, 6); g.fill();
      g.strokeStyle = '#fbbf24'; g.lineWidth = 3; g.stroke();
      // Twin metallic crossbow prods angled sharply back
      g.strokeStyle = '#f59e0b'; g.lineWidth = 10;
      g.beginPath(); g.moveTo(330, cy - 10); g.quadraticCurveTo(310, 32, 232, 18); g.stroke();
      g.beginPath(); g.moveTo(330, cy + 10); g.quadraticCurveTo(310, 160, 232, 174); g.stroke();
      g.strokeStyle = '#fef3c7'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(232, 18); g.lineTo(165, cy); g.lineTo(232, 174); g.stroke();
      // Brass sniper scope & trigger guard
      g.fillStyle = '#d97706'; g.fillRect(145, cy - 28, 92, 12);
      g.fillStyle = '#fef08a'; g.beginPath(); g.arc(240, cy - 22, 7, 0, Math.PI * 2); g.fill();
      // Glowing heavy amber rail bolt ready to fire
      g.strokeStyle = '#ffffff'; g.lineWidth = 6;
      g.beginPath(); g.moveTo(168, cy); g.lineTo(478, cy); g.stroke();
      g.fillStyle = '#f59e0b';
      g.beginPath(); g.moveTo(498, cy); g.lineTo(445, cy - 14); g.lineTo(458, cy); g.lineTo(445, cy + 14); g.closePath(); g.fill();

    } else if (kind === 'lance') {
      // 5. Cefepime: Tapered Spiral Astral Jousting Lance
      const shaft = g.createLinearGradient(25, cy, 320, cy);
      shaft.addColorStop(0, '#1e3a8a'); shaft.addColorStop(1, '#93c5fd');
      g.fillStyle = shaft;
      g.beginPath();
      g.moveTo(22, cy - 10); g.lineTo(288, cy - 7); g.lineTo(288, cy + 7); g.lineTo(22, cy + 10); g.closePath();
      g.fill();
      // Conical gothic jousting vamplate guard
      g.fillStyle = '#e2e8f0';
      g.beginPath();
      g.moveTo(118, cy - 38); g.lineTo(188, cy - 12); g.lineTo(188, cy + 12); g.lineTo(118, cy + 38); g.closePath();
      g.fill(); g.strokeStyle = '#60a5fa'; g.lineWidth = 3; g.stroke();
      // Blazing spiral astral spearhead
      const head = g.createLinearGradient(250, cy, 506, cy);
      head.addColorStop(0, '#3b82f6'); head.addColorStop(0.55, '#bae6fd'); head.addColorStop(1, '#ffffff');
      g.fillStyle = head;
      g.beginPath();
      g.moveTo(268, cy - 26); g.lineTo(506, cy); g.lineTo(268, cy + 26); g.lineTo(292, cy); g.closePath();
      g.fill();
      g.strokeStyle = '#ffffff'; g.lineWidth = 4;
      g.beginPath();
      g.moveTo(192, cy - 10); g.bezierCurveTo(260, cy + 22, 340, cy - 22, 465, cy);
      g.stroke();

    } else if (kind === 'twin_kukri') {
      // 6. Levofloxacin: Curved Emerald Gale Kukri Assassin Blade
      const dg = g.createLinearGradient(95, cy, 480, cy);
      dg.addColorStop(0, '#0f766e'); dg.addColorStop(0.5, '#2dd4bf'); dg.addColorStop(1, '#ffffff');
      g.fillStyle = dg;
      g.beginPath();
      g.moveTo(118, cy - 12);
      g.quadraticCurveTo(285, cy - 52, 478, cy - 8);
      g.quadraticCurveTo(335, cy + 44, 118, cy + 16);
      g.closePath();
      g.fill();
      g.strokeStyle = '#ccfbf1'; g.lineWidth = 3; g.stroke();
      // Wind-cut fuller slit
      g.strokeStyle = '#ffffff'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(165, cy - 4); g.quadraticCurveTo(300, cy - 24, 430, cy - 5); g.stroke();
      // Wrapped assassin hilt + ring pommel
      g.fillStyle = '#134e4a'; g.fillRect(46, cy - 7, 74, 14);
      g.strokeStyle = '#5eead4'; g.lineWidth = 5;
      g.beginPath(); g.arc(32, cy, 14, 0, Math.PI * 2); g.stroke();

    } else if (kind === 'censer_lantern') {
      // 7. Metronidazole: Chained Gothic Violet Soul-Fire Censer Lantern!
      // Iron links chain extending along +X
      g.strokeStyle = '#94a3b8'; g.lineWidth = 6;
      for (let lx = 44; lx <= 290; lx += 34) {
        g.beginPath(); g.ellipse(lx, cy, 18, 8, 0, 0, Math.PI * 2); g.stroke();
      }
      // Ornate wrought-iron gothic lantern cage at the tip
      const lg = g.createRadialGradient(392, cy, 8, 392, cy, 78);
      lg.addColorStop(0, '#ffffff'); lg.addColorStop(0.4, '#c084fc'); lg.addColorStop(1, 'rgba(168,85,247,0)');
      g.fillStyle = lg; g.beginPath(); g.arc(392, cy, 78, 0, Math.PI * 2); g.fill();

      g.fillStyle = '#3b0764';
      g.beginPath();
      g.moveTo(318, cy); g.lineTo(356, cy - 42); g.lineTo(432, cy - 42); g.lineTo(476, cy);
      g.lineTo(432, cy + 42); g.lineTo(356, cy + 42); g.closePath();
      g.fill();
      g.strokeStyle = '#e9d5ff'; g.lineWidth = 4; g.stroke();
      // Inner soul-flame core
      g.fillStyle = '#ffffff';
      g.beginPath(); g.ellipse(394, cy, 24, 18, 0, 0, Math.PI * 2); g.fill();
      // Gothic cage bars
      g.strokeStyle = '#1e1b4b'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(356, cy - 42); g.lineTo(356, cy + 42); g.moveTo(432, cy - 42); g.lineTo(432, cy + 42); g.stroke();

    } else if (kind === 'warhammer') {
      // 8. Vancomycin: Massive Blazing Golden Cathedral Warhammer
      g.fillStyle = '#334155'; g.fillRect(28, cy - 9, 340, 18);
      g.strokeStyle = '#fbbf24'; g.lineWidth = 2.5; g.strokeRect(28, cy - 9, 340, 18);
      const hGrad = g.createLinearGradient(345, cy - 76, 470, cy + 76);
      hGrad.addColorStop(0, '#fef08a'); hGrad.addColorStop(0.5, '#d97706'); hGrad.addColorStop(1, '#78350f');
      g.fillStyle = hGrad;
      g.beginPath(); g.roundRect(342, cy - 72, 122, 144, 16); g.fill();
      g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.stroke();
      // Spiked side flanges + radiant cross
      g.fillStyle = '#ffffff';
      g.fillRect(395, cy - 46, 18, 92);
      g.fillRect(366, cy - 9, 76, 18);

    } else if (kind === 'rapier') {
      // 9. Ceftriaxone: Slender Star-Guard Astral Rapier / Estoc
      // Needle-thin blazing starlight blade
      const rGrad = g.createLinearGradient(125, cy, 508, cy);
      rGrad.addColorStop(0, '#6366f1'); rGrad.addColorStop(0.5, '#e0e7ff'); rGrad.addColorStop(1, '#ffffff');
      g.fillStyle = rGrad;
      g.beginPath();
      g.moveTo(132, cy - 7); g.lineTo(508, cy); g.lineTo(132, cy + 7); g.closePath();
      g.fill();
      g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.stroke();
      // Intricate sweeping starlight basket-hilt guard
      g.strokeStyle = '#a5b4fc'; g.lineWidth = 5;
      g.beginPath(); g.arc(118, cy, 34, -Math.PI * 0.65, Math.PI * 0.65); g.stroke();
      g.beginPath(); g.moveTo(126, cy - 48); g.quadraticCurveTo(155, cy, 126, cy + 48); g.stroke();
      // Starlight emblem at guard center
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(128, cy, 10, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#312e81'; g.fillRect(42, cy - 5, 76, 10);

    } else if (kind === 'winged_twin') {
      // 10. Tazocin: Ornate Feather-Winged Silver Broadsword (used in dual-pivot X-dance!)
      const bGrad = g.createLinearGradient(125, cy, 488, cy);
      bGrad.addColorStop(0, '#bae6fd'); bGrad.addColorStop(0.55, '#f8fafc'); bGrad.addColorStop(1, '#ffffff');
      g.fillStyle = bGrad;
      g.beginPath();
      g.moveTo(134, cy - 14); g.lineTo(426, cy - 9); g.lineTo(492, cy);
      g.lineTo(426, cy + 9); g.lineTo(134, cy + 14); g.closePath();
      g.fill();
      g.strokeStyle = '#38bdf8'; g.lineWidth = 3; g.stroke();
      // Sweeping angelic feather wings at the hilt!
      g.fillStyle = '#f8fafc';
      g.beginPath();
      g.moveTo(132, cy - 10); g.quadraticCurveTo(96, cy - 56, 56, cy - 68);
      g.quadraticCurveTo(106, cy - 32, 118, cy - 8); g.closePath(); g.fill();
      g.beginPath();
      g.moveTo(132, cy + 10); g.quadraticCurveTo(96, cy + 56, 56, cy + 68);
      g.quadraticCurveTo(106, cy + 32, 118, cy + 8); g.closePath(); g.fill();
      g.fillStyle = '#0284c7'; g.fillRect(46, cy - 5, 76, 10);

    } else if (kind === 'halberd') {
      // 11. Meropenem: Majestic Seraphic Golden Cross-Halberd
      g.fillStyle = '#fef3c7'; g.fillRect(24, cy - 6, 395, 12);
      g.strokeStyle = '#d97706'; g.lineWidth = 2.5; g.strokeRect(24, cy - 6, 395, 12);
      // Curved golden seraphic axe-wing blade on top + reverse spike below
      const axGrad = g.createLinearGradient(320, 14, 420, cy);
      axGrad.addColorStop(0, '#ffffff'); axGrad.addColorStop(0.55, '#fde047'); axGrad.addColorStop(1, '#d97706');
      g.fillStyle = axGrad;
      g.beginPath();
      g.moveTo(318, cy - 8); g.quadraticCurveTo(368, 12, 434, 24);
      g.quadraticCurveTo(400, cy - 20, 412, cy - 8); g.closePath(); g.fill();
      g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.stroke();
      // Reverse curved holy wing
      g.beginPath();
      g.moveTo(334, cy + 8); g.quadraticCurveTo(372, 168, 418, 154);
      g.quadraticCurveTo(395, cy + 20, 405, cy + 8); g.closePath(); g.fill();
      // Towering golden spear tip
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.moveTo(410, cy - 18); g.lineTo(506, cy); g.lineTo(410, cy + 18); g.closePath(); g.fill();

    } else if (kind === 'lightning_whip') {
      // 12. Daptomycin: Multi-Segment Crackling Golden Lightning Whip-Chain!
      // Insulated golden whip handle
      g.fillStyle = '#78350f'; g.fillRect(26, cy - 9, 68, 18);
      g.fillStyle = '#facc15'; g.fillRect(88, cy - 16, 16, 32);
      // S-curving crackling plasma chain-whip with glowing thunder barbs
      g.shadowColor = '#facc15'; g.shadowBlur = 16;
      g.strokeStyle = '#f59e0b'; g.lineWidth = 10;
      g.beginPath();
      g.moveTo(104, cy);
      g.bezierCurveTo(190, cy - 64, 275, cy + 68, 372, cy - 28);
      g.quadraticCurveTo(435, cy - 62, 496, cy + 12);
      g.stroke();
      g.strokeStyle = '#ffffff'; g.lineWidth = 4;
      g.beginPath();
      g.moveTo(104, cy);
      g.bezierCurveTo(190, cy - 64, 275, cy + 68, 372, cy - 28);
      g.quadraticCurveTo(435, cy - 62, 496, cy + 12);
      g.stroke();
      // Jagged electric discharge forks along the whip!
      g.shadowBlur = 0; g.strokeStyle = '#fef08a'; g.lineWidth = 2.5;
      [[170, cy - 32, 196, cy - 72], [268, cy + 28, 294, cy + 70], [368, cy - 24, 404, cy - 64], [452, cy - 16, 488, cy - 42]].forEach(([x1, y1, x2, y2]) => {
        g.beginPath(); g.moveTo(x1, y1); g.lineTo((x1+x2)*0.5 + 8, (y1+y2)*0.5); g.lineTo(x2, y2); g.stroke();
      });

    } else if (kind === 'sun_rod') {
      // 13. Linezolid: Crimson Sun-Corona Magic Staff + Blazing Solar Wheel!
      g.fillStyle = '#4c0519'; g.fillRect(28, cy - 7, 336, 14);
      g.strokeStyle = '#fb7185'; g.lineWidth = 2; g.strokeRect(28, cy - 7, 336, 14);
      // Blazing 8-ray crimson sun corona head
      const sg = g.createRadialGradient(418, cy, 6, 418, cy, 68);
      sg.addColorStop(0, '#ffffff'); sg.addColorStop(0.45, '#f43f5e'); sg.addColorStop(1, 'rgba(244,63,94,0)');
      g.fillStyle = sg; g.beginPath(); g.arc(418, cy, 68, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#fda4af'; g.lineWidth = 5;
      g.beginPath(); g.arc(418, cy, 38, 0, Math.PI * 2); g.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        g.fillStyle = '#fef08a';
        g.beginPath();
        g.moveTo(418 + Math.cos(a - 0.16) * 38, cy + Math.sin(a - 0.16) * 38);
        g.lineTo(418 + Math.cos(a) * 66, cy + Math.sin(a) * 66);
        g.lineTo(418 + Math.cos(a + 0.16) * 38, cy + Math.sin(a + 0.16) * 38);
        g.closePath(); g.fill();
      }
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(418, cy, 18, 0, Math.PI * 2); g.fill();

    } else if (kind === 'scythe') {
      // 14. Colistin: Massive Curved Abyssal Violet Bramble Reaper Scythe!
      // Twisted dark bramble polearm shaft
      g.strokeStyle = '#3b0764'; g.lineWidth = 14;
      g.beginPath(); g.moveTo(26, cy + 12); g.quadraticCurveTo(220, cy - 6, 424, cy - 28); g.stroke();
      g.strokeStyle = '#a855f7'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(40, cy + 10); g.quadraticCurveTo(220, cy - 12, 416, cy - 28); g.stroke();
      // Huge sweeping crescent reaper blade curving menacingly downward!
      const scGrad = g.createLinearGradient(340, 18, 495, 178);
      scGrad.addColorStop(0, '#ffffff'); scGrad.addColorStop(0.45, '#c084fc'); scGrad.addColorStop(1, '#581c87');
      g.fillStyle = scGrad;
      g.beginPath();
      g.moveTo(418, cy - 42);
      g.quadraticCurveTo(498, cy - 24, 466, 178);
      g.quadraticCurveTo(416, cy + 22, 355, cy - 18);
      g.closePath();
      g.fill();
      g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.stroke();
      // Violet cursed jewel at the scythe collar
      g.fillStyle = '#e879f9'; g.beginPath(); g.arc(412, cy - 26, 14, 0, Math.PI * 2); g.fill();

    } else if (kind === 'chalice') {
      // 15. Fluconazole: Ornate Gilded Emerald Sacred Chalice + Blooming Halo!
      const cg = g.createRadialGradient(310, cy, 10, 310, cy, 88);
      cg.addColorStop(0, '#ffffff'); cg.addColorStop(0.45, '#34d399aa'); cg.addColorStop(1, 'rgba(52,211,153,0)');
      g.fillStyle = cg; g.beginPath(); g.arc(310, cy, 88, 0, Math.PI * 2); g.fill();
      // Chalice stem & base (extending along +X so raising points chalice upward)
      g.fillStyle = '#fbbf24';
      g.beginPath(); g.roundRect(145, cy - 32, 18, 64, 6); g.fill();
      g.fillRect(163, cy - 8, 72, 16);
      // Flared golden chalice cup
      const cup = g.createLinearGradient(232, cy - 48, 345, cy + 48);
      cup.addColorStop(0, '#fef08a'); cup.addColorStop(0.5, '#f59e0b'); cup.addColorStop(1, '#b45309');
      g.fillStyle = cup;
      g.beginPath();
      g.moveTo(234, cy - 12); g.quadraticCurveTo(270, cy - 52, 348, cy - 46);
      g.lineTo(348, cy + 46); g.quadraticCurveTo(270, cy + 52, 234, cy + 12); g.closePath();
      g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.stroke();
      // Overflowing emerald healing elixir & lily star
      g.fillStyle = '#6ee7b7';
      g.beginPath(); g.ellipse(354, cy, 18, 42, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(366, cy, 14, 0, Math.PI * 2); g.fill();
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
    const height = length * (192 / 512);
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(length, height),
      new THREE.MeshBasicMaterial({
        map: tex, transparent: true, opacity: 0.98, side: THREE.DoubleSide, depthWrite: false
      })
    );
    plane.position.set(length * 0.36, 0, 0);
    pivot.add(plane);
    const tipGlow = createAnimeStarFlash(height * 0.95, 0xffffff, accentHex);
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
  // 2. Real-Time Animated GLSL Dark-Gothic Boss Attack VFX Factory (v5)
  //    ZERO geometric Spheres/Boxes/Cones/Flat Rectangles — pure FBM ink-flame,
  //    calligraphic crescent waves, swirling scythe vortices, & ritual geysers!
  // ---------------------------------------------------------------------------
  const GLSL_NOISE_LIB = `
    float hash21(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }
    float vnoise(vec2 p) {
      vec2 i = floor(p); vec2 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      float a = hash21(i), b = hash21(i + vec2(1.0, 0.0));
      float c = hash21(i + vec2(0.0, 1.0)), d = hash21(i + vec2(1.0, 1.0));
      return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
    }
    float fbm(vec2 p) {
      float v = 0.0, amp = 0.52;
      mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
      for (int i = 0; i < 4; i++) {
        v += amp * vnoise(p);
        p = rot * p * 2.04 + vec2(1.7, 9.2);
        amp *= 0.5;
      }
      return v;
    }
  `;

  function createBossProjectileMesh(shape, r, colorHex, parryable, vx = 1) {
    const grp = new THREE.Group();
    const kind = (shape === 'wave' || shape === 'disc' || shape === 'meteor' || shape === 'wisp') ? shape : 'orb';
    const edgeCol = new THREE.Color(colorHex || 0xe879f9);
    const inkCol = new THREE.Color(0x0b0516);
    const coreCol = new THREE.Color(parryable ? 0xecfeff : 0xfff1f2);
    const mats = [];

    if (kind === 'wave') {
      // GLSL Calligraphic Abyssal Crescent Energy Wave (flowing ink-brush edge + ember wake!)
      const size = Math.max(3.1, (r || 0.9) * 3.4);
      const mat = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: Math.random() * 10 },
          uEdge: { value: edgeCol },
          uInk:  { value: inkCol },
          uCore: { value: coreCol }
        },
        vertexShader: `varying vec2 vUv; void main() { vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `
          uniform float uTime; uniform vec3 uEdge; uniform vec3 uInk; uniform vec3 uCore;
          varying vec2 vUv;
          ${GLSL_NOISE_LIB}
          void main() {
            vec2 p = vUv;
            // Sweeping crescent arc centered slightly left of origin
            vec2 c = p - vec2(-0.32, 0.0);
            float rad = length(c);
            float ang = atan(c.y, c.x);
            if (abs(ang) > 1.52) discard;
            float taper = pow(max(0.0, cos(ang * 1.05)), 0.72);
            float n = fbm(vec2(ang * 3.6 - uTime * 3.2, rad * 5.2 - uTime * 5.8));
            float n2 = fbm(vec2(p.x * 4.0 - uTime * 7.5, p.y * 5.0));
            float arcCenter = 0.84 + (n - 0.5) * 0.14;
            float thick = (0.28 + 0.18 * n2) * taper;
            float dist = abs(rad - arcCenter);
            // Trailing ink wake behind the leading edge (c.x < arcCenter)
            float behind = smoothstep(arcCenter + 0.06, arcCenter - 0.52, rad) * taper * smoothstep(0.32, 0.82, n2);
            float body = smoothstep(thick, thick * 0.16, dist);
            float razor = exp(-pow((rad - (arcCenter + thick * 0.28)) / 0.045, 2.0)) * taper;
            float alpha = clamp(body * 0.95 + behind * 0.65 + razor * 0.95, 0.0, 1.0);
            if (alpha < 0.03) discard;
            vec3 col = mix(uInk, uEdge, clamp(body * 0.85 + n * 0.35, 0.0, 1.0));
            col = mix(col, uCore, clamp(razor * 1.15 + smoothstep(0.65, 1.0, body) * 0.45, 0.0, 1.0));
            gl_FragColor = vec4(col, alpha * 0.96);
          }
        `
      });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size * 1.15), mat);
      if (vx < 0) m.scale.x = -1;
      grp.add(m);
      mats.push(mat);
    } else if (kind === 'disc') {
      // GLSL Swirling Spectral Bone-Scythe Vortex (3 razor cursed crescents + dark ink cyclone!)
      const size = Math.max(2.3, (r || 0.8) * 2.8);
      const mat = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: Math.random() * 10 },
          uEdge: { value: edgeCol },
          uInk:  { value: inkCol },
          uCore: { value: coreCol }
        },
        vertexShader: `varying vec2 vUv; void main() { vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `
          uniform float uTime; uniform vec3 uEdge; uniform vec3 uInk; uniform vec3 uCore;
          varying vec2 vUv;
          ${GLSL_NOISE_LIB}
          void main() {
            float rad = length(vUv);
            if (rad > 1.0) discard;
            float ang = atan(vUv.y, vUv.x) + uTime * 9.5;
            float swirl = ang - rad * 3.8;
            float n = fbm(vec2(cos(swirl) * 2.4 + uTime, sin(swirl) * 2.4 - uTime));
            // 3 curved spectral scythe arms
            float blades = pow(max(0.0, cos(swirl * 3.0)), 3.2) * smoothstep(0.14, 0.46, rad) * smoothstep(1.0, 0.56, rad);
            float rim = exp(-pow((rad - (0.74 + (n - 0.5) * 0.12)) / 0.075, 2.0)) * (0.55 + 0.45 * n);
            float core = exp(-rad * rad * 18.0);
            float smoke = smoothstep(0.95, 0.25, rad) * smoothstep(0.38, 0.85, n) * 0.55;
            float alpha = clamp(blades * 1.1 + rim * 0.9 + core + smoke, 0.0, 1.0);
            if (alpha < 0.03) discard;
            vec3 col = mix(uInk, uEdge, clamp(blades * 0.9 + rim * 0.85 + n * 0.3, 0.0, 1.0));
            col = mix(col, uCore, clamp(core * 1.2 + pow(blades, 2.0) * 0.75, 0.0, 1.0));
            gl_FragColor = vec4(col, alpha * 0.96);
          }
        `
      });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
      grp.add(m);
      mats.push(mat);
    } else if (kind === 'meteor') {
      // GLSL Falling Abyssal Spore Comet (blazing head + billowing dark-flame tail!)
      const size = Math.max(2.1, (r || 0.65) * 3.3);
      const mat = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: Math.random() * 10 },
          uEdge: { value: edgeCol },
          uInk:  { value: inkCol },
          uCore: { value: coreCol }
        },
        vertexShader: `varying vec2 vUv; void main() { vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `
          uniform float uTime; uniform vec3 uEdge; uniform vec3 uInk; uniform vec3 uCore;
          varying vec2 vUv;
          ${GLSL_NOISE_LIB}
          void main() {
            // Comet head near bottom (y = -0.35), flame tail streaming upward (+y)
            vec2 p = vUv;
            float n = fbm(vec2(p.x * 4.5, p.y * 3.2 - uTime * 7.5));
            vec2 hp = p - vec2(0.0, -0.35);
            float head = exp(-dot(hp, hp) * 11.5);
            float tailW = mix(0.42, 0.06, clamp((p.y + 0.35) / 1.35, 0.0, 1.0));
            float tailMask = smoothstep(-0.48, -0.15, p.y) * smoothstep(1.0, 0.15, p.y);
            float flame = smoothstep(tailW + (n - 0.5) * 0.35, tailW * 0.12, abs(p.x + (n - 0.5) * 0.25)) * tailMask;
            float alpha = clamp(head * 1.15 + flame * (0.45 + 0.75 * n), 0.0, 1.0);
            if (alpha < 0.03) discard;
            vec3 col = mix(uInk, uEdge, clamp(flame * 0.85 + head * 0.6, 0.0, 1.0));
            col = mix(col, uCore, clamp(head * 1.15 + smoothstep(0.62, 0.95, flame * n) * 0.5, 0.0, 1.0));
            gl_FragColor = vec4(col, alpha * 0.96);
          }
        `
      });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(size * 0.85, size * 1.35), mat);
      grp.add(m);
      mats.push(mat);
    } else {
      // 'orb' or 'wisp': GLSL Swirling Cursed Soul-Flame / Venom Vortex Orb (ZERO flat circle!)
      const size = Math.max(1.55, (r || 0.44) * 3.5);
      const isWisp = kind === 'wisp';
      const mat = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: Math.random() * 10 },
          uEdge: { value: edgeCol },
          uInk:  { value: inkCol },
          uCore: { value: coreCol },
          uWisp: { value: isWisp ? 1.0 : 0.0 }
        },
        vertexShader: `varying vec2 vUv; void main() { vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `
          uniform float uTime; uniform vec3 uEdge; uniform vec3 uInk; uniform vec3 uCore; uniform float uWisp;
          varying vec2 vUv;
          ${GLSL_NOISE_LIB}
          void main() {
            vec2 p = vUv;
            if (uWisp > 0.5) p.y *= 0.82;
            float rad = length(p);
            if (rad > 1.0) discard;
            float ang = atan(p.y, p.x);
            float swirl = ang + rad * 4.2 - uTime * 5.4;
            float n = fbm(vec2(cos(swirl) * 2.2 + uTime * 1.8, sin(swirl) * 2.2 - uTime * 2.4));
            float flames = fbm(p * 3.8 - vec2(0.0, uTime * 5.2));
            float outer = smoothstep(0.95, 0.22, rad + (n - 0.5) * 0.36);
            float tendrils = smoothstep(0.45, 0.88, flames) * smoothstep(0.96, 0.28, rad);
            float core = exp(-rad * rad * (14.5 + 4.0 * sin(uTime * 8.0)));
            float inkRim = smoothstep(0.76, 0.42, rad + (n - 0.5) * 0.28) * (1.0 - core * 0.85);
            float alpha = clamp(outer * 0.88 + tendrils * 0.65 + core, 0.0, 1.0);
            if (alpha < 0.03) discard;
            vec3 col = mix(uInk, uEdge, clamp(flames * 0.85 + outer * 0.55, 0.0, 1.0));
            col = mix(col, uCore, clamp(core * 1.25 + smoothstep(0.7, 1.0, flames * outer) * 0.4, 0.0, 1.0));
            col = mix(col, uInk, clamp(inkRim * 0.32 * (1.0 - flames), 0.0, 0.4));
            gl_FragColor = vec4(col, alpha * 0.96);
          }
        `
      });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(size, isWisp ? size * 1.22 : size), mat);
      grp.add(m);
      mats.push(mat);
    }

    // Crisp teal-pearl anime parry star glint for parryable projectiles
    if (parryable) {
      const glint = createAnimeStarFlash((kind === 'wave' ? 2.1 : 1.35), 0xffffff, 0x2dd4bf);
      glint.position.z = 0.06;
      grp.add(glint);
    }
    grp.userData.shaderMats = mats;
    return grp;
  }

  function createBossHazardMesh(w, colorHex, style = 'pillar') {
    const grp = new THREE.Group();
    const edgeCol = new THREE.Color(colorHex || 0xf43f5e);
    const inkCol = new THREE.Color(0x0b0414);
    const coreCol = new THREE.Color(0xfff1f2);

    // 1. Animated GLSL Gothic Convergence Ritual Seal (shows exact countdown before eruption!)
    const sealRad = Math.max(1.25, w * 0.66);
    const sealMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: {
        uTime:     { value: 0 },
        uProgress: { value: 0 },
        uCharge:   { value: 0 },
        uAlpha:    { value: 0.9 },
        uEdge:     { value: edgeCol },
        uCore:     { value: coreCol }
      },
      vertexShader: `varying vec2 vUv; void main() { vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform float uTime; uniform float uProgress; uniform float uCharge; uniform float uAlpha;
        uniform vec3 uEdge; uniform vec3 uCore;
        varying vec2 vUv;
        void main() {
          float r = length(vUv);
          if (r > 1.0) discard;
          float a = atan(vUv.y, vUv.x);
          float outer = exp(-pow((r - 0.88) / 0.028, 2.0));
          float runes = exp(-pow((r - 0.72) / 0.045, 2.0)) * (0.4 + 0.6 * step(0.15, sin(a * 12.0 + uProgress * 4.5)));
          float petals = exp(-pow((r - (0.52 + 0.09 * cos(a * 6.0 - uProgress * 3.0))) / 0.022, 2.0));
          // Shrinking convergence countdown ring (1.0 -> 0.12 as uCharge approaches 1.0!)
          float convR = mix(0.86, 0.14, clamp(uCharge, 0.0, 1.0));
          float convRing = exp(-pow((r - convR) / 0.038, 2.0)) * (0.65 + 0.55 * uCharge);
          float fill = smoothstep(0.92, 0.0, r) * (0.12 + 0.34 * uCharge);
          float lum = clamp(outer + runes * 0.85 + petals * 0.85 + convRing * 1.25 + fill, 0.0, 1.4);
          vec3 col = mix(uEdge, uCore, clamp(convRing * 0.75 + outer * 0.35 + uCharge * 0.3, 0.0, 1.0));
          gl_FragColor = vec4(col, clamp(lum * uAlpha, 0.0, 0.95));
        }
      `
    });
    const seal = new THREE.Mesh(new THREE.PlaneGeometry(sealRad * 2.2, sealRad * 2.2), sealMat);
    seal.rotation.x = -Math.PI / 2;
    seal.position.y = 0.08;
    seal.renderOrder = 21;
    grp.add(seal);

    // 2. Real-Time Animated GLSL Eruption Shader (Roaring Abyssal Flame Geyser OR Jagged Crystal-Bramble Fissure!)
    const isSpike = style === 'spike';
    const bw = Math.max(2.3, w * 1.38);
    const bh = isSpike ? 4.4 : 5.4;
    const bodyMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      blending: isSpike ? THREE.NormalBlending : THREE.AdditiveBlending,
      uniforms: {
        uTime:    { value: Math.random() * 10 },
        uAlpha:   { value: 0.0 },
        uErupt:   { value: 0.0 },
        uIsSpike: { value: isSpike ? 1.0 : 0.0 },
        uEdge:    { value: edgeCol },
        uInk:     { value: inkCol },
        uCore:    { value: coreCol }
      },
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform float uTime; uniform float uAlpha; uniform float uErupt; uniform float uIsSpike;
        uniform vec3 uEdge; uniform vec3 uInk; uniform vec3 uCore;
        varying vec2 vUv;
        ${GLSL_NOISE_LIB}
        void main() {
          if (uAlpha < 0.01) discard;
          vec2 uv = vUv;
          float x = uv.x * 2.0 - 1.0;
          float y = uv.y;
          // Eruption height reveal from bottom (y=0) upward!
          float topCut = smoothstep(uErupt + 0.08, uErupt - 0.14, y);
          if (topCut < 0.01) discard;
          if (uIsSpike > 0.5) {
            // Organic Jagged Necrotic Bramble-Crystal Fissure (3 twisted asymmetrical veined spires + rising ink embers)
            float n = fbm(vec2(x * 4.5, y * 5.2 - uTime * 2.6));
            float s1 = smoothstep((1.0 - y * 0.92) * 0.34 + (n - 0.5) * 0.18, 0.04, abs(x + sin(y * 5.5) * 0.08));
            float s2 = smoothstep((1.0 - y * 1.15) * 0.25 + (n - 0.5) * 0.14, 0.03, abs((x + 0.42) - y * 0.26));
            float s3 = smoothstep((1.0 - y * 1.18) * 0.25 + (n - 0.5) * 0.14, 0.03, abs((x - 0.42) + y * 0.24));
            float body = clamp(max(s1, max(s2, s3)), 0.0, 1.0);
            float veins = smoothstep(0.56, 0.84, fbm(vec2(x * 8.0, y * 10.0 - uTime * 5.0))) * body;
            float rimGlow = smoothstep(0.05, 0.48, body) * (1.0 - smoothstep(0.48, 0.92, body));
            float baseFade = smoothstep(0.0, 0.08, y);
            float alpha = clamp((body * 0.94 + rimGlow * 0.55) * topCut * baseFade * uAlpha, 0.0, 1.0);
            if (alpha < 0.03) discard;
            vec3 col = mix(uInk, uEdge, clamp(rimGlow * 1.1 + veins * 1.15 + y * 0.35, 0.0, 1.0));
            col = mix(col, uCore, clamp(veins * 0.85 + pow(rimGlow, 2.0) * 0.6, 0.0, 1.0));
            gl_FragColor = vec4(col, alpha);
          } else {
            // Roaring Abyssal Flame / Miasma Geyser (turbulent swirling FBM fire column!)
            float n1 = fbm(vec2(x * 3.4, y * 3.8 - uTime * 6.8));
            float n2 = fbm(vec2(x * 6.2 + uTime * 1.2, y * 6.4 - uTime * 10.5));
            float widthEnv = mix(0.68, 0.22, pow(y, 0.78)) + (n1 - 0.5) * 0.34;
            float sway = (n1 - 0.5) * 0.26 * y;
            float colMask = smoothstep(widthEnv, widthEnv * 0.15, abs(x + sway));
            float coreBeam = exp(-pow((x + sway * 0.6) / (0.16 + 0.08 * n2), 2.0)) * (1.0 - y * 0.65);
            float tongues = smoothstep(0.32, 0.85, n1 * 0.6 + n2 * 0.55);
            float fadeEnds = smoothstep(0.0, 0.10, y) * smoothstep(1.0, 0.62, y);
            float lum = clamp((colMask * tongues * 1.15 + coreBeam * 0.95) * fadeEnds * topCut, 0.0, 1.35);
            if (lum < 0.03) discard;
            vec3 col = mix(uInk, uEdge, clamp(colMask * 0.85 + tongues * 0.45, 0.0, 1.0));
            col = mix(col, uCore, clamp(coreBeam * 1.1 + smoothstep(0.72, 1.0, tongues * colMask) * 0.55, 0.0, 1.0));
            gl_FragColor = vec4(col, clamp(lum * uAlpha, 0.0, 0.96));
          }
        }
      `
    });
    const body = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), bodyMat);
    body.position.y = bh * 0.48;
    body.renderOrder = 24;
    grp.add(body);
    return { grp, body, seal };
  }

  function createBossBeamMesh(colorHex) {
    const grp = new THREE.Group();
    const edgeCol = new THREE.Color(colorHex || 0xf43f5e);
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uEdge: { value: edgeCol },
        uCore: { value: new THREE.Color(0xffffff) }
      },
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform float uTime; uniform vec3 uEdge; uniform vec3 uCore;
        varying vec2 vUv;
        ${GLSL_NOISE_LIB}
        void main() {
          float x = vUv.x * 2.0 - 1.0;
          float y = vUv.y;
          float n = fbm(vec2(x * 3.5, y * 6.0 - uTime * 11.0));
          float n2 = fbm(vec2(x * 7.5 - uTime * 2.5, y * 12.0 - uTime * 16.0));
          float wobble = (n - 0.5) * 0.24;
          float outer = smoothstep(0.92, 0.14, abs(x + wobble)) * (0.55 + 0.65 * n);
          float core = exp(-pow((x + wobble * 0.45) / (0.18 + 0.08 * n2), 2.0));
          float lightning = exp(-pow((x + sin(y * 18.0 - uTime * 24.0) * 0.22) / 0.055, 2.0)) * 0.65;
          float ends = smoothstep(0.0, 0.05, y) * smoothstep(1.0, 0.85, y);
          float lum = clamp((outer * 0.85 + core * 1.15 + lightning) * ends, 0.0, 1.4);
          if (lum < 0.02) discard;
          vec3 col = mix(uEdge, uCore, clamp(core * 0.9 + lightning * 0.65, 0.0, 1.0));
          gl_FragColor = vec4(col, clamp(lum, 0.0, 0.96));
        }
      `
    });
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 16.5), mat);
    beam.position.y = 8.25;
    beam.renderOrder = 27;
    grp.add(beam);
    const muzzle = createCathedralSeal(1.75, colorHex, 0xffffff);
    muzzle.position.z = 0.06;
    grp.add(muzzle);
    const flare = createAnimeStarFlash(3.1, 0xffffff, colorHex);
    flare.position.z = 0.08;
    grp.add(flare);
    grp.userData.beamMat = mat;
    return grp;
  }

  // Feathered GLSL Painterly Telegraph Mist Ribbon (Replaces raw flat geometric warning rectangles!)
  function createBossTelegraphRibbon(len, width, colorHex, isParry, mode = 'rush') {
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: {
        uTime:     { value: 0 },
        uProgress: { value: 0 },
        uColor:    { value: new THREE.Color(colorHex || (isParry ? 0x2dd4bf : 0xf43f5e)) },
        uCore:     { value: new THREE.Color(isParry ? 0xecfeff : 0xffe4e6) },
        uIsAim:    { value: mode === 'aim' ? 1.0 : 0.0 }
      },
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform float uTime; uniform float uProgress; uniform vec3 uColor; uniform vec3 uCore; uniform float uIsAim;
        varying vec2 vUv;
        ${GLSL_NOISE_LIB}
        void main() {
          float x = vUv.x;
          float y = vUv.y * 2.0 - 1.0;
          float n = fbm(vec2(x * 5.0 - uTime * 4.5, y * 3.0));
          // Feathered Gaussian cross-section (ZERO hard rectangle edges!)
          float softY = exp(-y * y * (uIsAim > 0.5 ? 7.5 : 3.6));
          float softX = smoothstep(0.0, 0.14, x) * smoothstep(1.0, 0.58, x);
          // Flowing directional ink-chevrons racing along the attack trajectory
          float chev = fract(x * (uIsAim > 0.5 ? 7.0 : 5.0) - uTime * 3.4 - abs(y) * 0.55);
          float chevronLine = smoothstep(0.16, 0.04, abs(chev - 0.5)) * smoothstep(0.82, 0.05, abs(y));
          float centerStreak = exp(-y * y * 18.0) * (0.45 + 0.55 * n);
          float pulse = 0.55 + 0.45 * sin(uProgress * 18.0);
          float grow = smoothstep(0.0, 0.25, uProgress) * (0.62 + 0.55 * uProgress);
          float alpha = clamp((softY * (0.28 + 0.36 * n) + chevronLine * 0.72 + centerStreak * 0.65) * softX * grow * pulse, 0.0, 0.92);
          if (alpha < 0.02) discard;
          vec3 col = mix(uColor, uCore, clamp(centerStreak * 0.65 + chevronLine * 0.55, 0.0, 1.0));
          gl_FragColor = vec4(col, alpha);
        }
      `
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(len, width), mat);
    mesh.renderOrder = 23;
    return mesh;
  }

  // ---------------------------------------------------------------------------
  // 3. Sacred White-Lily Parry Barrier & Explosive Perfect-Parry VFX!
  //    Replaces the ugly flat teal RingGeometry with an Ender Lilies Floral Aegis!
  // ---------------------------------------------------------------------------
  function createSacredParryWard() {
    const grp = new THREE.Group();
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: {
        uTime:  { value: 0.0 },
        uAlpha: { value: 0.0 },
        uCore:  { value: new THREE.Color(0xffffff) },
        uEdge:  { value: new THREE.Color(0x5eead4) },
        uGold:  { value: new THREE.Color(0xfef08a) }
      },
      vertexShader: `varying vec2 vUv; void main() { vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform float uTime; uniform float uAlpha; uniform vec3 uCore; uniform vec3 uEdge; uniform vec3 uGold;
        varying vec2 vUv;
        void main() {
          if (uAlpha < 0.01) discard;
          float r = length(vUv);
          if (r > 1.0) discard;
          float a = atan(vUv.y, vUv.x);
          // Delicate rotating 6-petal white-lily cathedral filigree
          float rotA = a + uTime * 2.6;
          float petalR = 0.68 + 0.12 * cos(rotA * 6.0);
          float petalLine = exp(-pow((r - petalR) / 0.017, 2.0));
          // Outer crescent ward arc (brighter on the front facing side!)
          float outerArc = exp(-pow((r - 0.88) / 0.022, 2.0)) * (0.60 + 0.40 * cos(a));
          float innerHalo = exp(-pow((r - 0.44) / 0.014, 2.0)) * 0.55;
          // Subtle translucent sanctuary glass rim (keeps protagonist crystal clear!)
          float glass = smoothstep(0.35, 0.88, r) * (1.0 - smoothstep(0.88, 0.98, r)) * 0.14;
          // Shimmering spokes
          float rays = pow(max(0.0, cos(a * 6.0 - uTime * 3.8)), 14.0) * smoothstep(0.9, 0.35, r) * 0.32;
          float lum = clamp(petalLine * 0.85 + outerArc * 1.0 + innerHalo + glass + rays, 0.0, 1.15);
          vec3 col = mix(uEdge, uCore, clamp(outerArc * 0.6 + petalLine * 0.55, 0.0, 1.0));
          col = mix(col, uGold, clamp(innerHalo * 0.5 + rays * 0.4, 0.0, 1.0));
          gl_FragColor = vec4(col * 0.78, clamp(lum * uAlpha * 0.88, 0.0, 0.88));
        }
      `
    });
    const wardMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.35, 3.35), mat);
    wardMesh.renderOrder = 32;
    grp.add(wardMesh);
    grp.renderOrder = 32;
    grp.userData.wardMat = mat;
    grp.visible = false;
    return grp;
  }

  // Exquisite Ender Lilies Ethereal Spirit Shader (100% undistorted face/body, crisp sRGB->Linear, wispy moonlight materialize & dissolve!)
  function createSpiritAuraMaterial(tex, accentHex) {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uMap:      { value: tex || null },
        uTint:     { value: new THREE.Color(accentHex || 0x7dd3fc) },
        uAlpha:    { value: 0.98 },
        uProgress: { value: 0.0 },
        uTime:     { value: 0.0 }
      },
      vertexShader: `
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 pos = position;
          // Delicate whisper-sway ONLY on the very bottom trailing hem (zero face/body distortion!)
          float wHem = smoothstep(0.28, 0.02, uv.y);
          pos.x += wHem * sin(uTime * 6.0 + uv.x * 8.0) * 0.032;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform vec3 uTint;
        uniform float uAlpha;
        uniform float uProgress;
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          vec4 tex = texture2D(uMap, vUv);
          if (tex.a < 0.05) discard;
          // Proper sRGB -> Linear decode so summoned spirit art stays razor-sharp & rich!
          vec3 col = pow(tex.rgb, vec3(2.2)) * 0.94;
          // Smooth moonlight materialize-in (0..0.16) & ethereal mist dissolve-out (0.76..1.0)
          float appear = smoothstep(0.0, 0.16, uProgress);
          float vanish = 1.0 - smoothstep(0.76, 1.0, uProgress);
          float mistNoise = 0.5 + 0.5 * sin(vUv.x * 22.0 + uTime * 3.0) * cos(vUv.y * 19.0 - uTime * 2.4);
          float dissolveCut = smoothstep(0.76, 1.0, uProgress);
          float edgeGlow = smoothstep(0.0, 0.18, 1.0 - appear) * 0.55 + dissolveCut * 0.65;
          float alphaMask = appear * vanish;
          if (dissolveCut > 0.02) {
            alphaMask *= smoothstep(dissolveCut * 0.85, dissolveCut * 0.85 + 0.28, mistNoise + (1.0 - vUv.y) * 0.35);
          }
          // Subtle ghostly silver-cyan edge rim around sprite silhouette
          float rim = smoothstep(0.95, 0.35, tex.a) * 0.65 + edgeGlow;
          col += uTint * rim * 0.42;
          gl_FragColor = vec4(col, tex.a * uAlpha * alphaMask);
        }
      `
    });
  }

  function spawnPerfectParryVFX(fxGroup, activeParticles, x, y, facing, isReflected) {
    // 1. Expanding Cathedral Shatter Seal
    const seal = createCathedralSeal(2.65, isReflected ? 0xfde047 : 0x5eead4, 0xffffff);
    seal.position.set(x + facing * 0.45, y + 1.25, 0.56);
    fxGroup.add(seal);
    activeParticles.push({
      mesh: seal, life: 0.38, maxLife: 0.38, vx: 0, vy: 0, grow: 1.55,
      onUpdate: (pt) => { seal.material.uniforms.uProgress.value = 1 - Math.max(0, pt.life / pt.maxLife); }
    });
    // 2. Blazing 4-way Anime Star Flare!
    const star = createAnimeStarFlash(4.6, 0xffffff, isReflected ? 0xfef08a : 0x5eead4);
    star.position.set(x + facing * 0.55, y + 1.28, 0.62);
    fxGroup.add(star);
    activeParticles.push({ mesh: star, life: 0.26, maxLife: 0.26, vx: 0, vy: 0, grow: 1.8, spinZ: 3.5 });
    // 3. Double Calligraphic Shock-Crescents bursting outward!
    [-1, 1].forEach((side) => {
      const arc = createCalligraphicSlash(2.1, 0.55, Math.PI * 1.15, 0xffffff, isReflected ? 0xfde047 : 0x2dd4bf);
      arc.position.set(x + facing * 0.35, y + 1.25, 0.58);
      arc.scale.set(side, 1, 1);
      fxGroup.add(arc);
      activeParticles.push({
        mesh: arc, life: 0.28, maxLife: 0.28, vx: side * 2.2, vy: 0, grow: 0.85,
        onUpdate: (pt) => { arc.material.uniforms.uProgress.value = 1 - Math.max(0, pt.life / pt.maxLife); }
      });
    });
    // 4. 16 White Lily Petals & Forged-Gold Sparks!
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
      const spd = 4.2 + Math.random() * 5.8;
      const isSpark = i % 2 === 0;
      const pMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(isSpark ? 0.36 : 0.20, isSpark ? 0.07 : 0.11),
        new THREE.MeshBasicMaterial({
          color: isSpark ? 0xfef08a : 0xffffff,
          transparent: true, opacity: 0.95, side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending, depthWrite: false
        })
      );
      pMesh.position.set(x + facing * 0.4, y + 1.25, 0.55);
      pMesh.rotation.z = a;
      fxGroup.add(pMesh);
      activeParticles.push({
        mesh: pMesh, life: 0.42 + Math.random() * 0.32, maxLife: 0.74,
        vx: Math.cos(a) * spd, vy: Math.sin(a) * spd + 1.2,
        grav: isSpark ? 4.5 : 1.6, spinZ: isSpark ? 0 : (Math.random() - 0.5) * 9
      });
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Custom GLSL Painterly / Calligraphic Shaders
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
  // 5. MAIN EXECUTION ENTRY — 15 DISTINCT WEAPONS & SIGNATURE CHOREOGRAPHIES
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

    // Core Articulated Single OR Dual-Weapon Pivot Engine!
    const spawnWeaponSwingSpirit = (spiritKey, cfg) => {
      const startX = cfg.x, startY = cfg.y;
      const lungeX = cfg.lungeX || (dir * 1.6);
      const lungeY = cfg.lungeY || 0.10;
      const life = cfg.life || 0.44;
      const wepKind = cfg.weaponKind || 'greatsword';
      const wepLen = cfg.weaponLen || 3.4;
      const wepHex = cfg.hex || 0x7dd3fc;
      const startAng = cfg.startAng != null ? cfg.startAng : 2.15;
      const endAng   = cfg.endAng   != null ? cfg.endAng   : -0.95;
      const thrustDist = cfg.thrustDist || 0;
      const onApex = cfg.onApex || null;
      const customUpdate = cfg.onUpdate || null;

      const wepWrap = createWeaponPivot(wepKind, wepLen, wepHex, dir);
      wepWrap.position.set(dir * (cfg.wepOffX != null ? cfg.wepOffX : 0.22), cfg.wepOffY != null ? cfg.wepOffY : -0.06, 0.12);
      const wepPivot = wepWrap.userData.pivot;
      wepPivot.rotation.z = startAng;

      // Optional Second Articulated Weapon (e.g., Augmentin Tower Shield, Levo Twin Kukri, Tazocin Winged Dual Blades!)
      let wepWrap2 = null, wepPivot2 = null;
      const startAng2 = cfg.startAng2 != null ? cfg.startAng2 : -startAng;
      const endAng2   = cfg.endAng2   != null ? cfg.endAng2   : -endAng;
      if (cfg.secondWeapon) {
        wepWrap2 = createWeaponPivot(cfg.secondWeapon, cfg.secondLen || wepLen * 0.9, cfg.secondHex || wepHex, dir);
        wepWrap2.position.set(dir * (cfg.wep2OffX != null ? cfg.wep2OffX : -0.15), cfg.wep2OffY != null ? cfg.wep2OffY : 0.08, 0.16);
        wepPivot2 = wepWrap2.userData.pivot;
        wepPivot2.rotation.z = startAng2;
      }

      let apexFired = false;
      const sp = spawnAnimatedSpirit(spiritKey, {
        x: startX, y: startY, facing: dir,
        life, size: cfg.size || 2.95, hex: wepHex,
        vx: 0, vy: 0,
        onUpdate: (s, dt) => {
          const p = 1 - Math.max(0, s.life / s.maxLife);
          let bodyEase = 0, swingU = 0;

          if (p < 0.22) {
            const w = p / 0.22;
            const popS = 0.90 + 0.10 * Math.sin(w * Math.PI * 0.5);
            bodyEase = -0.18 * Math.sin(w * Math.PI * 0.5);
            swingU = 0;
            wepPivot.rotation.z = startAng + Math.sin(w * Math.PI * 0.5) * (startAng > endAng ? 0.16 : -0.16);
            if (wepPivot2) wepPivot2.rotation.z = startAng2 + Math.sin(w * Math.PI * 0.5) * (startAng2 > endAng2 ? 0.16 : -0.16);
            // Strictly uniform 1:1 scale & dignified micro-poise (ZERO image distortion!)
            s.mesh.rotation.z = dir * 0.045 * w;
            s.mesh.scale.set(popS, popS, 1);
          } else if (p < 0.58) {
            const c = (p - 0.22) / 0.36;
            const quart = 1 - Math.pow(1 - c, 4);
            bodyEase = -0.18 + 1.18 * quart;
            swingU = quart;
            wepPivot.rotation.z = startAng + (endAng - startAng) * quart;
            if (wepPivot2) {
              wepPivot2.rotation.z = startAng2 + (endAng2 - startAng2) * quart;
              if (cfg.secondThrust) wepPivot2.position.x = -0.25 + (0.25 + cfg.secondThrust) * quart;
            }
            if (thrustDist > 0) wepPivot.position.x = -0.45 + (0.45 + thrustDist) * quart;
            s.mesh.rotation.z = dir * (0.045 - 0.10 * quart);
            s.mesh.scale.set(1, 1, 1);
            if (!apexFired && c >= 0.16) {
              apexFired = true;
              if (onApex) onApex(s);
            }
          } else {
            const f = (p - 0.58) / 0.42;
            bodyEase = 1.0 + f * 0.08;
            wepPivot.rotation.z = endAng + (endAng > startAng ? 0.06 : -0.06) * f;
            if (wepPivot2) wepPivot2.rotation.z = endAng2 + (endAng2 > startAng2 ? 0.06 : -0.06) * f;
            s.mesh.rotation.z = -dir * 0.055 * (1 - f * 0.65);
            s.mesh.scale.set(1, 1, 1);
            if (wepWrap.userData.planeMat) wepWrap.userData.planeMat.opacity = Math.max(0, (1 - f) * 0.98);
            if (wepWrap2 && wepWrap2.userData.planeMat) wepWrap2.userData.planeMat.opacity = Math.max(0, (1 - f) * 0.98);
          }

          s.mesh.position.x = startX + lungeX * bodyEase;
          s.mesh.position.y = startY + lungeY * Math.max(0, bodyEase) + (p > 0.65 ? (p - 0.65) * 0.55 : 0);
          if (customUpdate) customUpdate(s, dt, p, swingU);
        }
      });
      sp.mesh.add(wepWrap);
      if (wepWrap2) sp.mesh.add(wepWrap2);
      return sp;
    };

    // =========================================================================
    // 1. Cefazolin — 銀白哥德巨劍（3 段獨立刀路）
    // =========================================================================
    if (style === 'sword_combo3') {
      const step = (player.cezComboTimer > 0 ? (player.cezCombo % 3) + 1 : 1);
      player.cezCombo = step;
      player.cezComboTimer = 0.95;
      const isFinisher = step === 3;
      const edgeHex = step === 2 ? 0xfda4af : (step === 3 ? 0x38bdf8 : 0x7dd3fc);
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
          spawnInkSlash(
            sx, sy,
            isFinisher ? 2.85 : 2.25, isFinisher ? 0.95 : 0.72,
            isFinisher ? Math.PI * 1.55 : Math.PI * 1.18,
            0xffffff, edgeHex,
            step === 1 ? 0.28 : (step === 2 ? -0.35 : 0.08),
            dir, isFinisher ? 0.34 : 0.24, dir * (isFinisher ? 4.2 : 1.8),
            step === 2 ? dir * 4.5 : -dir * 4.8,
            isFinisher ? 0.55 : 0.32, step === 2
          );
          if (isFinisher) {
            spawnInkSlash(sx + dir * 0.35, sy, 2.35, 0.55, Math.PI * 1.35, 0xe0f2fe, 0x38bdf8, -0.45, dir, 0.32, dir * 5.2, 4.5, 0.55);
            spawnStarFlash(sx + dir * 1.15, sy + 0.15, 3.0, 0xffffff, 0x38bdf8, 0.24, 0.35);
            game.shake = Math.max(game.shake, 0.18);
          } else {
            spawnStarFlash(sx + dir * 0.95, sy + 0.05, 1.8, 0xffffff, edgeHex, 0.18, step * 0.5);
          }
          spawnPetals(sx + dir * 0.6, sy, edgeHex, isFinisher ? 8 : 4, 3.6, 1.8);
          R3D.flashSpellLight(sx + dir * 0.6, sy, edgeHex, isFinisher ? 3.2 : 2.0, 0.22, 10);

          const reach = isFinisher ? 5.6 : 4.5;
          const dmgMult = isFinisher ? 1.48 : (step === 2 ? 1.15 : 1.0);
          activeEnemies.forEach(e => {
            const dx = (e.x - player.x) * dir;
            if (dx >= -1.0 && dx <= reach && Math.abs(e.y - player.y) <= 3.1) {
              const hit = applyAntibioticHit(drug, e, dmgMult);
              if (hit && isFinisher) {
                e.vx = dir * 6.8;
                spawnStarFlash(e.x, e.y + e.h * 0.5, 2.2, 0xffffff, edgeHex, 0.2, 0.6);
              }
            }
          });
        }
      });
      return true;
    }

    // =========================================================================
    // 2. Augmentin — 巨型十字聖盾衝撞 ＋ 翡翠騎士長劍連揮（雙關節武器！）
    // =========================================================================
    if (style === 'twin_shield_wave') {
      spawnWeaponSwingSpirit(drug.spiritKey, {
        x: player.x + dir * 0.95, y: player.y + 1.52,
        lungeX: dir * 2.2, lungeY: 0.16, life: 0.56, size: 3.1,
        weaponKind: 'emerald_blade', weaponLen: 3.85, hex: 0x34d399,
        startAng: 2.35, endAng: -1.15,
        secondWeapon: 'tower_shield', secondLen: 3.1, secondHex: 0x10b981,
        wep2OffX: 0.35, wep2OffY: -0.02, startAng2: 0.18, endAng2: -0.06, secondThrust: 1.55,
        onApex: (s) => {
          const sx = s.mesh.position.x + dir * 1.15;
          const sy = player.y + 1.45;
          spawnGroundSeal(sx, player.y, 2.5, 0x34d399, 0.45);
          spawnInkSlash(sx, sy, 2.45, 0.78, Math.PI * 1.28, 0xffffff, 0x34d399, 0.12, dir, 0.30, dir * 3.8, -dir * 4.2, 0.45);
          spawnStarFlash(sx + dir * 0.9, sy, 2.6, 0xffffff, 0x6ee7b7, 0.24, 0);
          spawnPetals(sx, sy, 0x34d399, 7, 3.8, 2.0);
          R3D.flashSpellLight(sx, sy, 0x34d399, 3.0, 0.28, 12);

          const waveMesh = createCalligraphicSlash(1.65, 0.52, Math.PI * 0.92, 0xffffff, 0x34d399);
          waveMesh.scale.x = dir;
          waveMesh.position.set(sx + dir * 0.4, sy, 0.46);
          fxGroup.add(waveMesh);
          activePlayerProj.push({
            x: sx + dir * 0.4, y: sy, vx: dir * 15.6, vy: 0, life: 0.78, maxLife: 0.78,
            drug, dmgMult: 1.05, pierce: true, pushDir: dir, hitPad: 1.05, noRotate: true,
            trailHex: 0x34d399, trailRate: 0.45, mesh: waveMesh, hitIds: new Set(),
            onUpdate: (pt) => { waveMesh.material.uniforms.uProgress.value = 0.42; }
          });

          activeEnemies.forEach(e => {
            const dx = (e.x - player.x) * dir;
            if (dx >= -0.8 && dx <= 5.4 && Math.abs(e.y - player.y) <= 3.1) {
              const hit = applyAntibioticHit(drug, e, 1.12, { breakShield: 2.3 });
              if (hit) e.vx = dir * 6.8;
            }
          });
        }
      });
      return true;
    }

    // =========================================================================
    // 3. Azithromycin — 冰晶月弧長弓（三連追蹤霜箭）
    // =========================================================================
    if (style === 'homing_arrows3') {
      spawnWeaponSwingSpirit(drug.spiritKey, {
        x: player.x - dir * 0.35, y: player.y + 1.65,
        lungeX: -dir * 0.45, lungeY: 0.25, life: 0.56, size: 2.95,
        weaponKind: 'frost_bow', weaponLen: 2.85, hex: 0x38bdf8,
        startAng: 0.26, endAng: -0.05,
        onApex: () => {
          R3D.flashSpellLight(player.x + dir * 0.8, player.y + 1.6, 0x38bdf8, 2.4, 0.24, 10);
          [-0.24, 0, 0.24].forEach((ang, idx) => {
            setTimeout(() => {
              if (!isSameRoom()) return;
              const sx = player.x + dir * 1.15, sy = player.y + 1.55 + (idx - 1) * 0.22;
              const arrow = buildCelestialArrow(2.3, 0.26, 0xffffff, 0x38bdf8);
              arrow.position.set(sx, sy, 0.42);
              if (dir < 0) arrow.scale.x = -1;
              fxGroup.add(arrow);
              activePlayerProj.push({
                x: sx, y: sy, vx: dir * 18.0 * Math.cos(ang), vy: Math.sin(ang) * 7.2,
                life: 1.55, maxLife: 1.55, drug, dmgMult: 0.64, homing: true, homingAccel: 34,
                pierce: false, hitPad: 0.72, trailHex: 0x7dd3fc, trailRate: 0.45, mesh: arrow, hitIds: new Set()
              });
            }, idx * 65);
          });
        }
      });
      return true;
    }

    // =========================================================================
    // 4. Doxycycline — 琥珀重型機械狙擊弩（高壓貫穿雷射狙擊箭）
    // =========================================================================
    if (style === 'amber_snipe_arrow') {
      spawnWeaponSwingSpirit(drug.spiritKey, {
        x: player.x - dir * 0.3, y: player.y + 1.62,
        lungeX: -dir * 0.72, lungeY: 0.12, life: 0.52, size: 2.95,
        weaponKind: 'crossbow', weaponLen: 3.15, hex: 0xf59e0b,
        startAng: 0.10, endAng: -0.14,
        onApex: () => {
          const sx = player.x + dir * 1.25, sy = player.y + 1.58;
          spawnStarFlash(sx, sy, 2.4, 0xffffff, 0xfbbf24, 0.20, 0);
          spawnPetals(sx, sy, 0xf59e0b, 6, 3.6, 1.3);
          const snipe = buildCelestialArrow(3.8, 0.34, 0xffffff, 0xf59e0b);
          snipe.position.set(sx, sy, 0.44);
          if (dir < 0) snipe.scale.x = -1;
          fxGroup.add(snipe);
          activePlayerProj.push({
            x: sx, y: sy, vx: dir * 28.5, vy: 0, life: 0.95, maxLife: 0.95,
            drug, dmgMult: 1.42, pierce: true, hitPad: 0.85,
            trailHex: 0xfbbf24, trailRate: 0.65, mesh: snipe, hitIds: new Set(),
            onHit: (p, e, eff) => {
              if (eff) spawnStarFlash(e.x, e.y + e.h * 0.5, 2.3, 0xffffff, 0xfbbf24, 0.18, 0.4);
            }
          });
        }
      });
      return true;
    }

    // =========================================================================
    // 5. Cefepime — 螺旋星藍騎槍（超長距離貫穿突刺）
    // =========================================================================
    if (style === 'piercing_rail_spear') {
      const len = 13.8;
      spawnWeaponSwingSpirit(drug.spiritKey, {
        x: player.x + dir * 0.8, y: player.y + 1.58,
        lungeX: dir * 3.2, lungeY: 0.08, life: 0.54, size: 3.05,
        weaponKind: 'lance', weaponLen: 4.9, hex: 0x60a5fa,
        startAng: 0.06, endAng: 0.0, thrustDist: 2.35,
        onApex: () => {
          const sx = player.x + dir * 1.5, sy = player.y + 1.55;
          const beam = createAstralBeam(len, 1.6, 0xffffff, 0x60a5fa);
          beam.position.set(sx + dir * (len * 0.5), sy, 0.46);
          if (dir < 0) beam.scale.x = -1;
          fxGroup.add(beam);
          activeParticles.push({
            mesh: beam, life: 0.34, maxLife: 0.34, vx: dir * 2.2, vy: 0,
            onUpdate: (pt) => { beam.material.uniforms.uProgress.value = 1 - Math.max(0, pt.life / pt.maxLife); }
          });
          spawnStarFlash(sx, sy, 2.7, 0xffffff, 0x60a5fa, 0.22, 0);
          R3D.flashSpellLight(sx + dir * 4.5, sy, 0x60a5fa, 3.2, 0.28, 12);
          spawnPetals(sx + dir * 3.0, sy, 0x60a5fa, 8, 5.2, 1.4);

          activeEnemies.forEach(e => {
            const dx = (e.x - player.x) * dir;
            if (dx >= -0.4 && dx <= len + 1.4 && Math.abs(e.y - player.y) <= 2.9) {
              const hit = applyAntibioticHit(drug, e, 1.32);
              if (hit) spawnStarFlash(e.x, e.y + e.h * 0.5, 2.2, 0xffffff, 0x93c5fd, 0.22, 0.5);
            }
          });
        }
      });
      return true;
    }

    // =========================================================================
    // 6. Levofloxacin — 雙持疾風彎刀（已修正朝左原圖＋雙刃反向交叉瞬閃三連斬！）
    // =========================================================================
    if (style === 'gale_twin_dash') {
      spawnWeaponSwingSpirit(drug.spiritKey, {
        x: player.x + dir * 0.7, y: player.y + 1.42,
        lungeX: dir * 4.8, lungeY: 0.14, life: 0.52, size: 2.9,
        weaponKind: 'twin_kukri', weaponLen: 3.05, hex: 0x2dd4bf,
        startAng: -1.45, endAng: 1.75,
        secondWeapon: 'twin_kukri', secondLen: 2.85, secondHex: 0x5eead4,
        wep2OffX: -0.22, wep2OffY: 0.12, startAng2: 1.85, endAng2: -1.35,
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
    // 7. Metronidazole — 鎖鏈幽紫魂火提燈香爐（甩盪香爐展開魂火結界）
    // =========================================================================
    if (style === 'lantern_dot_field') {
      const fx = Math.max(2, Math.min(roomW - 2, player.x + dir * 4.2));
      spawnWeaponSwingSpirit(drug.spiritKey, {
        x: player.x + dir * 1.1, y: player.y + 1.85,
        lungeX: dir * 0.9, lungeY: 0.25, life: 0.72, size: 2.95,
        weaponKind: 'censer_lantern', weaponLen: 3.45, hex: 0xc084fc,
        startAng: 1.55, endAng: -0.65,
        onApex: () => {
          const grp = new THREE.Group();
          const seal = createCathedralSeal(3.35, 0xc084fc, 0xf5d0fe);
          seal.rotation.x = -Math.PI / 2;
          seal.position.y = 0.08;
          const veil = createSacredVeil(4.6, 3.8, 0xf5d0fe, 0x9333ea);
          veil.position.y = 1.9;
          grp.add(seal, veil);
          grp.position.set(fx, player.y, 0.12);
          fxGroup.add(grp);
          R3D.flashSpellLight(fx, player.y + 1.4, 0xc084fc, 2.8, 0.45, 11);
          spawnPetals(fx, player.y + 0.8, 0xc084fc, 8, 4.2, 2.2);

          activeDotFields.push({
            x: fx, y: player.y, radius: 3.9, life: 3.6, maxLife: 3.6, tickTimer: 0.05, tickInterval: 0.38,
            drug, dmgMult: 0.40, slowFactor: 0.65, spinSpeed: 1.2, moteHex: 0xc084fc, mesh: grp,
            onUpdate: (f) => {
              const u = 1 - Math.max(0, f.life / f.maxLife);
              seal.material.uniforms.uProgress.value = u * 2.5;
              seal.material.uniforms.uAlpha.value = Math.min(1, f.life * 1.4);
              veil.material.uniforms.uAlpha.value = Math.min(0.65, f.life * 0.9);
            }
          });
        }
      });
      return true;
    }

    // =========================================================================
    // 8. Vancomycin — 熔金聖堂巨錘（空墜重砸裂地）
    // =========================================================================
    if (style === 'sky_hammer_slam') {
      const tx = Math.max(2, Math.min(roomW - 2, player.x + dir * 3.8));
      const baseY = player.y;
      spawnGroundSeal(tx, baseY, 2.8, 0xfbbf24, 0.52);

      const wepWrap = createWeaponPivot('warhammer', 4.3, 0xfbbf24, dir);
      wepWrap.position.set(dir * 0.15, 0.1, 0.14);
      const wepPivot = wepWrap.userData.pivot;
      wepPivot.rotation.z = 2.45;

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
                  if (hit && !e.isBoss) {
                    e.stunTimer = Math.max(e.stunTimer, 0.95);
                    e.vx = (e.x >= tx ? 1 : -1) * 7.2;
                  }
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
    // 9. Ceftriaxone — 星界細劍／穿界刺劍（極速三連穿刺星芒！）
    // =========================================================================
    if (style === 'comet_drill_lance') {
      const startX = player.x + dir * 0.9;
      const startY = player.y + 1.68;
      const beamLen = 14.5;

      spawnWeaponSwingSpirit(drug.spiritKey, {
        x: startX, y: startY,
        lungeX: dir * 3.8, lungeY: -0.05, life: 0.56, size: 3.1,
        weaponKind: 'rapier', weaponLen: 4.5, hex: 0x818cf8,
        startAng: 0.14, endAng: -0.04, thrustDist: 2.5,
        onApex: () => {
          // Triple rapid starlight rapier piercing flashes!
          [-0.25, 0.05, 0.35].forEach((yOff, k) => {
            setTimeout(() => {
              if (!isSameRoom()) return;
              const lance = createAstralBeam(beamLen, k === 1 ? 1.65 : 0.95, 0xffffff, 0x818cf8);
              lance.position.set(startX + dir * (beamLen * 0.5), startY + yOff, 0.48);
              if (dir < 0) lance.scale.x = -1;
              fxGroup.add(lance);
              activeParticles.push({
                mesh: lance, life: 0.28, maxLife: 0.28, vx: dir * 4.5, vy: 0,
                onUpdate: (pt) => { lance.material.uniforms.uProgress.value = 1 - Math.max(0, pt.life / pt.maxLife); }
              });
              spawnStarFlash(startX + dir * (3.2 + k * 2.8), startY + yOff, 2.6, 0xffffff, 0xa5b4fc, 0.20, k * 0.6);
            }, k * 55);
          });
          spawnPetals(startX + dir * 2.5, startY, 0x818cf8, 9, 5.2, 2.2);
          R3D.flashSpellLight(startX + dir * 4.5, startY, 0x818cf8, 3.6, 0.34, 13);

          activeEnemies.forEach(e => {
            const dx = (e.x - startX) * dir;
            if (dx >= -0.8 && dx <= beamLen + 1.2 && Math.abs(e.y - player.y) <= 3.1) {
              const hit = applyAntibioticHit(drug, e, 1.38);
              if (hit) { e.vx = dir * 6.5; spawnStarFlash(e.x, e.y + e.h * 0.5, 2.4, 0xffffff, 0xa5b4fc, 0.22, 0.4); }
            }
          });
        }
      });
      return true;
    }

    // =========================================================================
    // 10. Piperacillin-Tazobactam — 銀翼雙長劍（兩把獨立羽翼長劍 X 字交叉旋舞！）
    // =========================================================================
    if (style === 'silver_wing_vortex') {
      const cx = Math.max(2.5, Math.min(roomW - 2.5, player.x + dir * 3.8));
      const cy = player.y + 1.6;
      spawnWeaponSwingSpirit(drug.spiritKey, {
        x: cx - dir * 1.0, y: cy,
        lungeX: dir * 1.4, lungeY: 0.28, life: 0.72, size: 3.1,
        weaponKind: 'winged_twin', weaponLen: 3.7, hex: 0x38bdf8,
        startAng: 1.38, endAng: -1.15,
        secondWeapon: 'winged_twin', secondLen: 3.45, secondHex: 0xbae6fd,
        wep2OffX: 0.22, wep2OffY: 0.14, startAng2: -1.38, endAng2: 1.15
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
    // 11. Meropenem — 白金熾天使聖十字長戟（召喚三重聖堂審判光帷）
    // =========================================================================
    if (style === 'seraph_triple_pillars') {
      spawnWeaponSwingSpirit(drug.spiritKey, {
        x: player.x + dir * 2.2, y: player.y + 4.05,
        lungeX: dir * 0.5, lungeY: 0.45, life: 0.92, size: 3.45,
        weaponKind: 'halberd', weaponLen: 4.5, hex: 0xfef08a,
        startAng: 1.95, endAng: 0.85
      });
      const baseX = player.x;
      [3.0, 6.2, 9.4].forEach((dist, idx) => {
        setTimeout(() => {
          if (!isSameRoom()) return;
          const px = Math.max(2, Math.min(roomW - 2, baseX + dir * dist));
          spawnGroundSeal(px, player.y, 2.5, 0xfde047, 0.62);
          spawnLightVeil(px, player.y, 3.0, 12.5, 0xffffff, 0xfde047, 0.54);
          spawnStarFlash(px, player.y + 1.5, 3.0, 0xffffff, 0xfef08a, 0.26, idx * 0.4);
          spawnPetals(px, player.y + 2.2, 0xfef08a, 7, 4.2, 3.0);
          R3D.flashSpellLight(px, player.y + 3.0, 0xfef08a, 3.6, 0.32, 13);
          game.shake = Math.max(game.shake, 0.20);
          activeEnemies.forEach(e => {
            if (Math.abs(e.x - px) <= 2.9 && Math.abs(e.y - player.y) <= 6.0) {
              applyAntibioticHit(drug, e, 0.96, { breakShield: 2.0 });
            }
          });
        }, idx * 140);
      });
      return true;
    }

    // =========================================================================
    // 12. Daptomycin — 多節雷霆鎖鏈長鞭（甩動電漿鎖鏈＋連環閃電落雷）
    // =========================================================================
    if (style === 'thunder_whip_lash') {
      const room = getRoom();
      const baseX = player.x;
      spawnWeaponSwingSpirit(drug.spiritKey, {
        x: player.x + dir * 0.9, y: player.y + 1.58,
        lungeX: dir * 1.7, lungeY: 0.22, life: 0.56, size: 3.05,
        weaponKind: 'lightning_whip', weaponLen: 4.85, hex: 0xfacc15,
        startAng: 2.25, endAng: -0.75,
        onApex: () => {
          const sx = baseX + dir * 2.2, sy = player.y + 1.55;
          spawnInkSlash(sx, sy, 2.75, 0.52, Math.PI * 1.12, 0xffffff, 0xfacc15, 0.14, dir, 0.28, dir * 5.2, -dir * 4.2, 0.45);
          spawnLightningArc(baseX + dir * 1.0, sy, baseX + dir * 9.5, sy + 0.4, 0xfef08a, 0.28, 7);
          R3D.flashSpellLight(baseX + dir * 4.8, sy, 0xfacc15, 3.0, 0.26, 12);

          if (room && room.surfactantZone) {
            spawnFloat(baseX + dir * 4.5, player.y + 2.8, '🫁 肺泡表面張力素去活化 (無效)', '#fb7185');
          }
          [2.8, 5.4, 8.0].forEach((dist, idx) => {
            setTimeout(() => {
              if (!isSameRoom()) return;
              const bx = Math.max(2, Math.min(roomW - 2, baseX + dir * dist));
              spawnLightningArc(bx, player.y + 8.5, bx, player.y + 0.2, 0xfef08a, 0.22, 6);
              spawnStarFlash(bx, player.y + 0.9, 2.2, 0xffffff, 0xfacc15, 0.20, 0);
              spawnPetals(bx, player.y + 0.8, 0xfacc15, 4, 3.8, 2.0);
              activeEnemies.forEach(e => {
                if (Math.abs(e.x - bx) <= 2.4 && Math.abs(e.y - player.y) <= 3.6) {
                  applyAntibioticHit(drug, e, idx === 2 ? 0.92 : 0.72, idx === 0);
                }
              });
            }, idx * 80);
          });
        }
      });
      return true;
    }

    // =========================================================================
    // 13. Linezolid — 緋紅日冕魔杖 ＋ 懸浮烈焰法球（紅蓮星環引爆）
    // =========================================================================
    if (style === 'crimson_starfire_nova') {
      const fx = Math.max(2.5, Math.min(roomW - 2.5, player.x + dir * 5.2));
      spawnWeaponSwingSpirit(drug.spiritKey, {
        x: player.x + dir * 0.95, y: player.y + 1.85,
        lungeX: dir * 0.7, lungeY: 0.35, life: 0.65, size: 3.05,
        weaponKind: 'sun_rod', weaponLen: 3.65, hex: 0xf43f5e,
        startAng: 1.65, endAng: 0.45,
        onApex: () => {
          spawnGroundSeal(fx, player.y, 2.4, 0xf43f5e, 0.42);
          const orb = new THREE.Group();
          const core = createAnimeStarFlash(1.9, 0xffffff, 0xf43f5e);
          const halo = createCathedralSeal(1.15, 0xfda4af, 0xffffff);
          orb.add(core, halo);
          orb.position.set(player.x + dir * 1.4, player.y + 2.0, 0.46);
          fxGroup.add(orb);

          const explode = (ex, ey) => {
            game.shake = Math.max(game.shake, 0.24);
            spawnGroundSeal(ex, player.y, 3.6, 0xf43f5e, 0.56);
            spawnLightVeil(ex, player.y, 4.0, 6.2, 0xffffff, 0xf43f5e, 0.40);
            spawnStarFlash(ex, ey, 3.8, 0xffffff, 0xf43f5e, 0.28, 0.35);
            spawnPetals(ex, ey, 0xf43f5e, 10, 5.8, 3.2);
            R3D.flashSpellLight(ex, ey, 0xf43f5e, 4.0, 0.32, 14);
            activeEnemies.forEach(e => {
              if (Math.hypot(e.x - ex, (e.y + e.h * 0.5) - ey) <= 4.6) {
                applyAntibioticHit(drug, e, 1.42, { breakShield: 1.8 });
              }
            });
          };

          activePlayerProj.push({
            x: player.x + dir * 1.4, y: player.y + 2.0, vx: dir * 14.5, vy: 0.4, life: 0.46, maxLife: 0.46,
            drug, dmgMult: 0.25, pierce: false, hitPad: 0.85, spinZ: 6.5,
            trailHex: 0xf43f5e, trailRate: 0.65, mesh: orb, hitIds: new Set(),
            onHit: (p) => { p.exploded = true; explode(p.x, p.y); },
            onExpire: (p) => { if (!p.exploded) explode(p.x, p.y); }
          });
        }
      });
      return true;
    }

    // =========================================================================
    // 14. Colistin — 暗紫荊棘死神巨鐮（反手收割召喚荊棘光帷破土！）
    // =========================================================================
    if (style === 'abyss_thorn_eruption') {
      const baseX = player.x;
      spawnWeaponSwingSpirit(drug.spiritKey, {
        x: player.x + dir * 1.1, y: player.y + 1.82,
        lungeX: dir * 1.45, lungeY: 0.16, life: 0.72, size: 3.15,
        weaponKind: 'scythe', weaponLen: 4.45, hex: 0xa855f7,
        startAng: 2.35, endAng: -1.15,
        onApex: () => {
          spawnInkSlash(baseX + dir * 2.1, player.y + 1.5, 2.75, 0.72, Math.PI * 1.25, 0xffffff, 0xa855f7, 0.22, dir, 0.30, dir * 2.5, -dir * 4.5, 0.45);
          [2.5, 4.9, 7.3, 9.7].forEach((dist, idx) => {
            setTimeout(() => {
              if (!isSameRoom()) return;
              const tx = Math.max(2, Math.min(roomW - 2, baseX + dir * dist));
              spawnGroundSeal(tx, player.y, 1.9, 0xa855f7, 0.52);
              spawnLightVeil(tx, player.y, 2.0, 5.8 + idx * 0.55, 0xf5d0fe, 0x9333ea, 0.46);
              spawnStarFlash(tx, player.y + 1.4, 2.2, 0xffffff, 0xc084fc, 0.22, idx * 0.45);
              spawnPetals(tx, player.y + 1.0, 0xa855f7, 4, 3.2, 2.4);
              R3D.flashSpellLight(tx, player.y + 1.8, 0xa855f7, 2.6, 0.26, 10);
              game.shake = Math.max(game.shake, 0.16);

              activeEnemies.forEach(e => {
                if (Math.abs(e.x - tx) <= 2.35 && Math.abs(e.y - player.y) <= 4.4) {
                  applyAntibioticHit(drug, e, 0.86, { breakShield: 2.2 });
                }
              });
            }, idx * 88);
          });
        }
      });
      return true;
    }

    // =========================================================================
    // 15. Fluconazole — 翠玉聖杯 ＋ 綻放白百合神環（高舉聖杯淨化花雨！）
    // =========================================================================
    if (style === 'emerald_chalice_rain') {
      const fx = Math.max(2.5, Math.min(roomW - 2.5, player.x + dir * 4.0));
      spawnWeaponSwingSpirit(drug.spiritKey, {
        x: player.x + dir * 1.0, y: player.y + 1.95,
        lungeX: dir * 0.65, lungeY: 0.32, life: 0.78, size: 3.05,
        weaponKind: 'chalice', weaponLen: 3.15, hex: 0x34d399,
        startAng: 0.95, endAng: 1.55,
        onApex: () => {
          const grp = new THREE.Group();
          const seal = createCathedralSeal(3.4, 0x34d399, 0xd1fae5);
          seal.rotation.x = -Math.PI / 2;
          seal.position.y = 0.08;
          const veil = createSacredVeil(4.5, 4.4, 0xffffff, 0x10b981);
          veil.position.y = 2.2;
          grp.add(seal, veil);
          grp.position.set(fx, player.y, 0.14);
          fxGroup.add(grp);
          R3D.flashSpellLight(fx, player.y + 1.8, 0x34d399, 3.0, 0.42, 12);
          spawnPetals(fx, player.y + 2.5, 0x6ee7b7, 10, 4.6, 1.4);

          activeDotFields.push({
            x: fx, y: player.y, radius: 4.1, life: 3.2, maxLife: 3.2, tickTimer: 0.05, tickInterval: 0.40,
            drug, dmgMult: 0.44, slowFactor: 0.72, spinSpeed: 1.5, moteHex: 0x6ee7b7, mesh: grp,
            onUpdate: (f) => {
              const u = 1 - Math.max(0, f.life / f.maxLife);
              seal.material.uniforms.uProgress.value = u * 2.2;
              seal.material.uniforms.uAlpha.value = Math.min(1, f.life * 1.4);
              veil.material.uniforms.uAlpha.value = Math.min(0.68, f.life * 0.9);
            }
          });
        }
      });
      return true;
    }

    return false;
  }

  // ---------------------------------------------------------------------------
  // 7. EPIC LAST RITES ULTIMATE VFX ENGINE (15 Unique Full-Screen GLSL Spectacles!)
  // ---------------------------------------------------------------------------
  function executeUltimateVFX(ctx) {
    const {
      drug, player, fxGroup, activeParticles, spriteTextures,
      spawnBurst, playSFX, addShake, onUltWaveHit, isValidRoom
    } = ctx;
    const style = drug.ultStyle || 'sky_swords';
    const dir = player.facing || 1;
    const px = player.x;
    const py = player.y;
    const hex = drug.hex || 0xfef08a;
    const centerX = px + dir * 4.2;

    // 1. Grand Rotating Gothic Cathedral Mandala behind protagonist!
    const mandala = createCathedralSeal(7.2, hex, 0xffffff);
    mandala.position.set(px, py + 2.4, -0.15);
    mandala.renderOrder = 16;
    fxGroup.add(mandala);
    activeParticles.push({
      mesh: mandala, life: 1.55, maxLife: 1.55, vx: 0, vy: 0, spinZ: -1.4, grow: 0.32,
      onUpdate: (pt) => {
        const u = 1 - Math.max(0, pt.life / pt.maxLife);
        if (mandala.material.uniforms) {
          mandala.material.uniforms.uProgress.value = u * 2.4;
          mandala.material.uniforms.uAlpha.value = Math.sin(u * Math.PI) * 0.92;
        }
      }
    });

    // 2. Heroic Giant Summoned Spirit Manifestation hovering above protagonist!
    const spTex = spriteTextures && spriteTextures[drug.spiritKey];
    if (spTex) {
      const spMat = createSpiritAuraMaterial(spTex, hex);
      const spMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2), spMat);
      spMesh.position.set(px - dir * 1.4, py + 3.4, 0.32);
      const flip = getSpiritFlipX(drug.spiritKey, dir);
      spMesh.scale.set(flip * 0.85, 0.85, 1);
      spMesh.renderOrder = 26;
      fxGroup.add(spMesh);
      activeParticles.push({
        mesh: spMesh, life: 1.35, maxLife: 1.35, vx: dir * 0.6, vy: 0.45,
        onUpdate: (pt) => {
          const u = 1 - Math.max(0, pt.life / pt.maxLife);
          const sc = 0.85 + Math.sin(Math.min(1, u * 3.0) * Math.PI * 0.5) * 0.25;
          spMesh.scale.set(flip * sc, sc, 1);
          if (spMat.uniforms) {
            spMat.uniforms.uTime.value = u * 8.0;
            spMat.uniforms.uAlpha.value = u < 0.12 ? (u / 0.12) : (u > 0.72 ? Math.max(0, (1 - u) / 0.28) : 0.96);
          }
        }
      });
    }

    // Helper: Spawn an erupting GLSL pillar/bramble purely as player Ultimate visual spectacle
    const spawnUltPillar = (x, y, w, h, colorHex, isSpike, lifeSec) => {
      const built = createBossHazardMesh(w, colorHex, isSpike ? 'spike' : 'pillar');
      built.grp.position.set(x, y, 0.42);
      built.body.scale.set(w / Math.max(2.3, w * 1.38), h / (isSpike ? 4.4 : 5.4), 1);
      fxGroup.add(built.grp);
      activeParticles.push({
        mesh: built.grp, life: lifeSec, maxLife: lifeSec, vx: 0, vy: 0,
        onUpdate: (pt, dt2) => {
          const u = 1 - Math.max(0, pt.life / pt.maxLife);
          const er = Math.min(1, u * 4.5);
          const al = u > 0.65 ? Math.max(0, (1 - u) / 0.35) : 0.96;
          if (built.body.material.uniforms) {
            built.body.material.uniforms.uTime.value += (dt2 || 0.016);
            built.body.material.uniforms.uErupt.value = 0.1 + (1 - Math.pow(1 - er, 3)) * 0.95;
            built.body.material.uniforms.uAlpha.value = al;
          }
          if (built.seal.material.uniforms) {
            built.seal.material.uniforms.uProgress.value += (dt2 || 0.016) * 3.2;
            built.seal.material.uniforms.uCharge.value = Math.min(1, u * 3.0);
            built.seal.material.uniforms.uAlpha.value = al * 0.9;
          }
        }
      });
    };

    // Helper: Spawn giant calligraphic dimension slash at any angle across screen!
    const spawnSlash = (x, y, rad, thick, ang, colHex, lifeSec = 0.45) => {
      const sl = createCalligraphicSlash(rad, thick, Math.PI * 1.35, 0xffffff, colHex, 0x0b0818);
      sl.position.set(x, y, 0.56);
      sl.rotation.z = ang;
      fxGroup.add(sl);
      activeParticles.push({
        mesh: sl, life: lifeSec, maxLife: lifeSec, vx: 0, vy: 0, grow: 0.42, spinZ: (Math.random() > 0.5 ? 1 : -1) * 1.8,
        onUpdate: (pt) => {
          if (sl.material.uniforms) sl.material.uniforms.uProgress.value = 1 - Math.max(0, pt.life / pt.maxLife);
        }
      });
    };

    // Helper: Spawn vertical jagged lightning bolt
    const spawnSkyBolt = (tx, baseY, colHex, lifeSec = 0.42) => {
      const grp = new THREE.Group();
      let cx = tx + (Math.random() - 0.5) * 1.6, cy = baseY + 13.5;
      for (let s = 1; s <= 10; s++) {
        const u = s / 10;
        const nx = tx + (s < 10 ? (Math.random() - 0.5) * 1.45 : 0);
        const ny = baseY + 13.5 * (1 - u);
        const dx = nx - cx, dy = ny - cy;
        const len = Math.hypot(dx, dy);
        const seg = new THREE.Mesh(
          new THREE.PlaneGeometry(len + 0.15, s % 2 ? 0.34 : 0.22),
          new THREE.MeshBasicMaterial({ color: s % 2 ? 0xffffff : colHex, transparent: true, opacity: 0.98, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        seg.position.set((cx + nx) * 0.5, (cy + ny) * 0.5, 0.58);
        seg.rotation.z = Math.atan2(dy, dx);
        grp.add(seg);
        cx = nx; cy = ny;
      }
      fxGroup.add(grp);
      activeParticles.push({
        mesh: grp, life: lifeSec, maxLife: lifeSec, vx: 0, vy: 0,
        onUpdate: (pt) => {
          const al = Math.max(0, pt.life / pt.maxLife);
          grp.children.forEach(c => { if (c.material) c.material.opacity = al; });
        }
      });
    };

    // -------------------------------------------------------------------------
    // DISPATCH TO EACH SPIRIT'S UNIQUE FULL-SCREEN EPIC SPECTACLE!
    // -------------------------------------------------------------------------
    if (style === 'sky_swords') {
      // 1. Cefazolin: 10 Colossal Silver Greatswords rain down across the battlefield!
      for (let i = 0; i < 10; i++) {
        const tx = px + dir * (-2.0 + i * 2.1);
        setTimeout(() => {
          if (!isValidRoom()) return;
          const sw = createWeaponPivot('greatsword', i === 9 ? 7.6 : 4.8, hex, 1);
          sw.position.set(tx - dir * 2.6, py + 10.5, 0.52);
          sw.rotation.z = dir > 0 ? -Math.PI * 0.34 : -Math.PI * 0.66;
          fxGroup.add(sw);
          playSFX(i === 9 ? 'hammer_slam' : 'slash_light');
          activeParticles.push({
            mesh: sw, life: 0.56, maxLife: 0.56, vx: dir * 13.5, vy: -26.5,
            onUpdate: (pt) => {
              if (sw.position.y <= py + 1.1) { sw.position.y = py + 1.1; pt.vx = 0; pt.vy = 0; }
            }
          });
          setTimeout(() => {
            if (!isValidRoom()) return;
            addShake(i === 9 ? 0.55 : 0.20);
            spawnSlash(tx, py + 1.5, i === 9 ? 5.6 : 2.8, 0.9, dir * -0.5, hex, 0.40);
            spawnBurst(tx, py + 0.8, hex, i === 9 ? 26 : 9);
            if (i === 9) spawnUltPillar(tx, py, 4.6, 8.5, hex, false, 0.85);
            if (i === 2 || i === 5 || i === 9) onUltWaveHit(centerX + dir * 2.5, 13.5, i === 9 ? 1.85 : 0.85);
          }, 260);
        }, i * 85);
      }
    } else if (style === 'aegis_fortress') {
      // 2. Augmentin: Giant Emerald Cathedral Fortress Shield + Screen-Wide Shockwave Clearing ALL Projectiles!
      const sh = createWeaponPivot('tower_shield', 6.8, hex, dir);
      sh.position.set(px + dir * 1.8, py + 2.2, 0.54);
      fxGroup.add(sh);
      activeParticles.push({ mesh: sh, life: 1.15, maxLife: 1.15, vx: dir * 1.4, vy: 0, grow: 0.35 });
      [0, 240, 480].forEach((ms, idx) => {
        setTimeout(() => {
          if (!isValidRoom()) return;
          playSFX(idx === 2 ? 'hammer_slam' : 'parry_clang');
          addShake(0.45);
          const seal = createCathedralSeal(3.5 + idx * 3.0, hex, 0xffffff);
          seal.position.set(px + dir * (2 + idx * 3.5), py + 1.8, 0.48);
          fxGroup.add(seal);
          activeParticles.push({ mesh: seal, life: 0.72, maxLife: 0.72, vx: dir * 14, vy: 0, grow: 1.6, spinZ: 2.2 });
          spawnSlash(px + dir * (3 + idx * 4.0), py + 2.0, 5.2 + idx * 1.0, 1.35, 0, hex, 0.52);
          onUltWaveHit(px + dir * 4.5, 14.5, idx === 2 ? 1.55 : 0.95, { clearProjectiles: true });
        }, ms);
      });
    } else if (style === 'frost_arrow_rain') {
      // 3. Azithromycin: Giant Frost Bow in Sky + 24 Cryogenic Starfall Arrows Blanketing Arena!
      const bow = createWeaponPivot('frost_bow', 6.2, hex, dir);
      bow.position.set(px, py + 6.5, 0.52);
      bow.rotation.z = dir > 0 ? -0.45 : 0.45;
      fxGroup.add(bow);
      activeParticles.push({ mesh: bow, life: 1.25, maxLife: 1.25, vx: 0, vy: 0.3 });
      for (let i = 0; i < 24; i++) {
        setTimeout(() => {
          if (!isValidRoom()) return;
          const tx = px + dir * (-3 + (i % 12) * 1.9 + (Math.random() - 0.5) * 0.8);
          const beam = createAstralBeam(5.2, 0.55, 0xffffff, hex);
          beam.position.set(tx - dir * 1.8, py + 11.2, 0.54);
          beam.rotation.z = dir > 0 ? -1.18 : -1.96;
          fxGroup.add(beam);
          if (i % 3 === 0) playSFX('bow_release');
          activeParticles.push({ mesh: beam, life: 0.42, maxLife: 0.42, vx: dir * 11, vy: -29 });
          setTimeout(() => {
            if (!isValidRoom()) return;
            const fl = createAnimeStarFlash(2.4, 0xffffff, hex);
            fl.position.set(tx, py + 0.5, 0.52);
            fxGroup.add(fl);
            activeParticles.push({ mesh: fl, life: 0.28, maxLife: 0.28, vx: 0, vy: 0, grow: 1.5, spinZ: 4.0 });
            spawnBurst(tx, py + 0.5, hex, 4);
          }, 260);
        }, i * 42);
      }
      [280, 620, 960].forEach((ms, k) => setTimeout(() => {
        if (!isValidRoom()) return;
        addShake(0.32);
        onUltWaveHit(centerX + dir * 2.5, 14.5, k === 2 ? 1.5 : 1.0);
      }, ms));
    } else if (style === 'amber_railgun') {
      // 4. Doxycycline: Giant Crossbow + 3 Concentric Lock-on Rings + Screen-Spanning 26m Hyper-Railbeam!
      const cb = createWeaponPivot('crossbow', 6.0, hex, dir);
      cb.position.set(px + dir * 0.8, py + 2.0, 0.55);
      fxGroup.add(cb);
      activeParticles.push({ mesh: cb, life: 1.25, maxLife: 1.25, vx: -dir * 0.8, vy: 0 });
      [1.8, 5.2, 9.4].forEach((off, idx) => {
        const ring = createCathedralSeal(2.4 - idx * 0.35, hex, 0xffffff);
        ring.position.set(px + dir * off, py + 2.0, 0.50);
        fxGroup.add(ring);
        activeParticles.push({ mesh: ring, life: 0.95, maxLife: 0.95, vx: 0, vy: 0, spinZ: (idx % 2 ? 4 : -4), grow: 0.5 });
      });
      setTimeout(() => {
        if (!isValidRoom()) return;
        playSFX('crossbow_shot');
        addShake(0.65);
        const rail = createAstralBeam(26.0, 3.9, 0xffffff, hex);
        rail.position.set(px + dir * 13.5, py + 2.0, 0.58);
        if (dir < 0) rail.scale.x = -1;
        fxGroup.add(rail);
        activeParticles.push({
          mesh: rail, life: 0.95, maxLife: 0.95, vx: 0, vy: 0,
          onUpdate: (pt) => {
            const al = Math.min(1, pt.life * 2.2);
            if (rail.material.uniforms) {
              rail.material.uniforms.uProgress.value = 1 - pt.life / pt.maxLife;
              rail.material.uniforms.uAlpha.value = al;
            }
          }
        });
        [0, 220, 440].forEach((m2, k) => setTimeout(() => {
          if (!isValidRoom()) return;
          onUltWaveHit(px + dir * 9.0, 15.5, k === 0 ? 1.65 : 1.0);
          spawnBurst(px + dir * (4 + k * 5), py + 2.0, hex, 18);
        }, m2));
      }, 180);
    } else if (style === 'starlight_seven_pierce') {
      // 5. Ceftriaxone: 7-Pointed Indigo Astral Constellation Carving Across the Arena (Ignores BBB!)
      for (let i = 0; i < 7; i++) {
        setTimeout(() => {
          if (!isValidRoom()) return;
          playSFX('rapier_thrust');
          addShake(0.26);
          const ang = (i / 7) * Math.PI - Math.PI * 0.5 + (Math.random() - 0.5) * 0.25;
          const bx = centerX + (Math.random() - 0.5) * 8.0;
          const by = py + 2.5 + (Math.random() - 0.5) * 2.5;
          const beam = createAstralBeam(20.0, 1.35, 0xffffff, hex);
          beam.position.set(bx, by, 0.56);
          beam.rotation.z = ang;
          fxGroup.add(beam);
          activeParticles.push({ mesh: beam, life: 0.65, maxLife: 0.65, vx: 0, vy: 0 });
          const star = createAnimeStarFlash(4.2, 0xffffff, hex);
          star.position.set(bx, by, 0.58);
          fxGroup.add(star);
          activeParticles.push({ mesh: star, life: 0.42, maxLife: 0.42, vx: 0, vy: 0, grow: 1.4, spinZ: 4.2 });
          if (i === 1 || i === 4 || i === 6) onUltWaveHit(centerX, 15.0, i === 6 ? 1.8 : 0.95, { ignoreBBB: true });
        }, i * 115);
      }
    } else if (style === 'gale_dimension_slash') {
      // 6. Levofloxacin: 16 Criss-Crossing Emerald Calligraphic Dimension Slashes!
      for (let i = 0; i < 16; i++) {
        setTimeout(() => {
          if (!isValidRoom()) return;
          if (i % 2 === 0) playSFX('slash_twin');
          addShake(0.22);
          const sx = centerX + (Math.random() - 0.5) * 14.0;
          const sy = py + 1.4 + Math.random() * 4.2;
          spawnSlash(sx, sy, 3.6 + Math.random() * 2.2, 0.95, (Math.random() - 0.5) * Math.PI * 1.8, hex, 0.52);
          spawnBurst(sx, sy, hex, 6);
          if (i === 4 || i === 10 || i === 15) {
            onUltWaveHit(centerX, 14.5, i === 15 ? 1.75 : 0.95);
            if (i === 15) {
              addShake(0.60);
              const fin = createCathedralSeal(8.0, hex, 0xffffff);
              fin.position.set(centerX, py + 2.4, 0.58);
              fxGroup.add(fin);
              activeParticles.push({ mesh: fin, life: 0.55, maxLife: 0.55, vx: 0, vy: 0, grow: 2.2, spinZ: 3.5 });
            }
          }
        }, i * 58);
      }
    } else if (style === 'soul_purgatory') {
      // 7. Metronidazole: 3 Towering 7m Violet Soul-Flame Purgatory Geysers Across Arena!
      const xs = [centerX - 5.5, centerX, centerX + 5.5];
      xs.forEach((tx, i) => {
        setTimeout(() => {
          if (!isValidRoom()) return;
          playSFX('censer_cast');
          addShake(0.42);
          spawnUltPillar(tx, py, 4.8, 9.2, hex, false, 1.35);
          spawnBurst(tx, py + 2.5, hex, 24);
          onUltWaveHit(tx, 7.5, 1.35, { revealStealth: true });
        }, i * 210);
      });
    } else if (style === 'titan_hammer_drop') {
      // 8. Vancomycin: Colossal 8m Golden Cathedral Warhammer Crashes Down from Sky!
      const hm = createWeaponPivot('warhammer', 8.2, hex, dir);
      hm.position.set(centerX, py + 12.0, 0.58);
      hm.rotation.z = dir > 0 ? -Math.PI * 0.46 : -Math.PI * 0.54;
      fxGroup.add(hm);
      activeParticles.push({
        mesh: hm, life: 1.05, maxLife: 1.05, vx: 0, vy: -34,
        onUpdate: (pt) => { if (hm.position.y <= py + 2.2) { hm.position.y = py + 2.2; pt.vy = 0; } }
      });
      setTimeout(() => {
        if (!isValidRoom()) return;
        playSFX('hammer_slam');
        addShake(0.75);
        spawnSlash(centerX, py + 1.8, 7.2, 1.8, 0, hex, 0.55);
        onUltWaveHit(centerX, 15.0, 1.95, { extraShieldBreak: true });
        [-7.5, -3.8, 0, 3.8, 7.5].forEach((off, idx) => {
          setTimeout(() => {
            if (!isValidRoom()) return;
            spawnUltPillar(centerX + off, py, 3.6, 8.2, hex, idx % 2 === 1, 0.95);
            spawnBurst(centerX + off, py + 1.0, hex, 14);
            if (idx === 4) onUltWaveHit(centerX, 15.5, 1.35, { extraShieldBreak: true });
          }, Math.abs(off) * 38);
        });
      }, 280);
    } else if (style === 'astral_lance_barrage') {
      // 9. Cefepime: 9 Spiral Astral Lances Tear Across the Entire Arena!
      for (let i = 0; i < 9; i++) {
        setTimeout(() => {
          if (!isValidRoom()) return;
          playSFX('rapier_thrust');
          addShake(0.24);
          const ly = py + 0.9 + (i % 5) * 1.15;
          const lc = createWeaponPivot('lance', 5.8, hex, dir);
          lc.position.set(px - dir * 3.5, ly, 0.55);
          fxGroup.add(lc);
          activeParticles.push({ mesh: lc, life: 0.62, maxLife: 0.62, vx: dir * 34, vy: 0 });
          const trail = createAstralBeam(18.0, 1.1, 0xffffff, hex);
          trail.position.set(px + dir * 7.5, ly, 0.52);
          fxGroup.add(trail);
          activeParticles.push({ mesh: trail, life: 0.38, maxLife: 0.38, vx: dir * 10, vy: 0 });
          if (i === 2 || i === 5 || i === 8) onUltWaveHit(px + dir * 8.0, 15.0, i === 8 ? 1.65 : 1.0);
        }, i * 88);
      }
    } else if (style === 'winged_cyclone') {
      // 10. Tazocin: Twin Colossal Angelic Swords Orbit in a 18m Blade Hurricane!
      const sA = createWeaponPivot('winged_twin', 6.4, hex, 1);
      const sB = createWeaponPivot('winged_twin', 6.4, hex, -1);
      sA.position.set(centerX, py + 2.4, 0.55);
      sB.position.set(centerX, py + 2.4, 0.55);
      fxGroup.add(sA); fxGroup.add(sB);
      activeParticles.push({ mesh: sA, life: 1.25, maxLife: 1.25, vx: dir * 3.2, vy: 0, spinZ: 18, grow: 0.35 });
      activeParticles.push({ mesh: sB, life: 1.25, maxLife: 1.25, vx: dir * 3.2, vy: 0, spinZ: -18, grow: 0.35 });
      for (let i = 0; i < 6; i++) {
        setTimeout(() => {
          if (!isValidRoom()) return;
          playSFX('slash_twin');
          addShake(0.32);
          spawnSlash(centerX + dir * (i * 0.9), py + 2.2, 4.4 + i * 0.55, 1.1, i * 0.65, hex, 0.48);
          spawnBurst(centerX + (Math.random() - 0.5) * 9, py + 2.0, 0xffffff, 12);
          if (i % 2 === 1) onUltWaveHit(centerX + dir * 2.0, 14.5, i === 5 ? 1.6 : 1.0);
        }, i * 165);
      }
    } else if (style === 'seraph_judgment') {
      // 11. Meropenem: 5 Colossal 14m White-Gold Heavenly Judgment Pillars Descending in Triumphant Sequence!
      [-8.0, -4.0, 0, 4.0, 8.0].forEach((off, idx) => {
        setTimeout(() => {
          if (!isValidRoom()) return;
          const tx = centerX + off;
          playSFX(idx === 2 ? 'sacred_bell' : 'hammer_slam');
          addShake(idx === 2 ? 0.65 : 0.35);
          spawnUltPillar(tx, py, idx === 2 ? 5.2 : 3.6, 12.5, hex, false, 1.25);
          const flash = createAnimeStarFlash(idx === 2 ? 7.5 : 4.6, 0xffffff, hex);
          flash.position.set(tx, py + 4.0, 0.60);
          fxGroup.add(flash);
          activeParticles.push({ mesh: flash, life: 0.45, maxLife: 0.45, vx: 0, vy: 0, grow: 1.5, spinZ: 2.5 });
          spawnBurst(tx, py + 2.0, 0xffffff, 18);
          if (idx === 1 || idx === 2 || idx === 4) onUltWaveHit(centerX, 16.0, idx === 2 ? 1.8 : 1.05);
        }, idx * 155);
      });
    } else if (style === 'thunder_chain_storm') {
      // 12. Daptomycin: 9 Blinding Golden Sky-to-Earth Plasma Thunderbolts Across the Arena!
      for (let i = 0; i < 9; i++) {
        setTimeout(() => {
          if (!isValidRoom()) return;
          const tx = centerX + (-8.5 + i * 2.15);
          playSFX('whip_crack');
          addShake(0.36);
          spawnSkyBolt(tx, py, hex, 0.46);
          spawnUltPillar(tx, py, 2.8, 6.2, hex, false, 0.55);
          spawnBurst(tx, py + 1.0, hex, 14);
          if (i === 2 || i === 5 || i === 8) onUltWaveHit(centerX, 15.5, i === 8 ? 1.65 : 1.05);
        }, i * 105);
      }
    } else if (style === 'crimson_supernova') {
      // 13. Linezolid: Expanding Crimson Miniature Sun -> Cataclysmic Supernova Ring!
      const sun = createBossProjectileMesh('orb', 2.4, hex, false, 1);
      sun.position.set(centerX, py + 4.8, 0.56);
      sun.scale.set(0.35, 0.35, 1);
      fxGroup.add(sun);
      playSFX('staff_flare');
      activeParticles.push({
        mesh: sun, life: 1.25, maxLife: 1.25, vx: 0, vy: 0,
        onUpdate: (pt, dt2) => {
          const u = 1 - Math.max(0, pt.life / pt.maxLife);
          const sc = u < 0.55 ? (0.35 + u * 3.8) : (2.45 + (u - 0.55) * 6.5);
          sun.scale.set(sc, sc, 1);
          if (sun.userData && sun.userData.shaderMats) {
            sun.userData.shaderMats.forEach(m => { if (m.uniforms && m.uniforms.uTime) m.uniforms.uTime.value += (dt2 || 0.016) * 2.4; });
          }
        }
      });
      [350, 680].forEach((ms, idx) => setTimeout(() => {
        if (!isValidRoom()) return;
        playSFX(idx === 1 ? 'ultimate_burst' : 'staff_flare');
        addShake(idx === 1 ? 0.72 : 0.35);
        const nova = createCathedralSeal(idx === 1 ? 9.5 : 5.5, hex, 0xffffff);
        nova.position.set(centerX, py + 3.2, 0.58);
        fxGroup.add(nova);
        activeParticles.push({ mesh: nova, life: 0.65, maxLife: 0.65, vx: 0, vy: 0, grow: 2.2, spinZ: -2.8 });
        spawnBurst(centerX, py + 3.2, hex, 34);
        onUltWaveHit(centerX, 16.0, idx === 1 ? 2.1 : 1.15);
      }, ms));
    } else if (style === 'abyssal_bramble_eclipse') {
      // 14. Colistin: 7 Monstrous GLSL Black-Bramble Thorn Fissures + Colossal 8.5m Phantom Scythe Cleave!
      for (let i = 0; i < 7; i++) {
        setTimeout(() => {
          if (!isValidRoom()) return;
          const tx = centerX + (-7.8 + i * 2.6);
          if (i % 2 === 0) playSFX('scythe_reap');
          addShake(0.32);
          spawnUltPillar(tx, py, 3.8, 7.6, hex, true, 1.2);
          spawnBurst(tx, py + 1.2, hex, 12);
          if (i === 2 || i === 5) onUltWaveHit(centerX, 15.5, 1.05, { extraShieldBreak: true });
        }, i * 95);
      }
      setTimeout(() => {
        if (!isValidRoom()) return;
        playSFX('scythe_reap');
        addShake(0.70);
        const scy = createWeaponPivot('scythe', 8.8, hex, dir);
        scy.position.set(px + dir * 2.2, py + 2.8, 0.60);
        fxGroup.add(scy);
        activeParticles.push({ mesh: scy, life: 0.62, maxLife: 0.62, vx: dir * 6.5, vy: 0, spinZ: -dir * 6.8 });
        spawnSlash(centerX, py + 2.4, 8.2, 2.0, dir * -0.25, hex, 0.60);
        onUltWaveHit(centerX, 16.0, 1.95, { extraShieldBreak: true });
      }, 640);
    } else if (style === 'lily_sanctuary_bloom') {
      // 15. Fluconazole: Emerald-White White-Lily Sanctuary Bloom (Massive Heal + Detox + Fungal Annihilation!)
      const ch = createWeaponPivot('chalice', 5.6, hex, dir);
      ch.position.set(px, py + 4.8, 0.56);
      ch.rotation.z = Math.PI * 0.5;
      fxGroup.add(ch);
      activeParticles.push({ mesh: ch, life: 1.45, maxLife: 1.45, vx: 0, vy: 0.55 });
      [-7.0, -3.5, 0, 3.5, 7.0].forEach((off, idx) => {
        setTimeout(() => {
          if (!isValidRoom()) return;
          playSFX(idx === 2 ? 'chalice_chime' : 'rest_chime');
          const bloom = createCathedralSeal(4.2, hex, 0xffffff);
          bloom.rotation.x = -Math.PI * 0.5;
          bloom.position.set(px + off, py + 0.14, 0.45);
          fxGroup.add(bloom);
          activeParticles.push({ mesh: bloom, life: 1.3, maxLife: 1.3, vx: 0, vy: 0, grow: 0.85, spinZ: 1.8 });
          spawnUltPillar(px + off, py, 3.4, 7.5, hex, false, 1.15);
          spawnBurst(px + off, py + 1.8, 0xffffff, 16);
          if (idx === 0 || idx === 2 || idx === 4) onUltWaveHit(px, 16.5, 1.45, { sanctuaryHeal: idx === 2 });
        }, idx * 140);
      });
    }
  }

  global.REQUIEM_COMBAT_3D = {
    SPIRIT_NATURAL_FACING,
    getSpiritFlipX,
    getWeaponTexture,
    createWeaponPivot,
    createBossProjectileMesh,
    createBossHazardMesh,
    createBossBeamMesh,
    createBossTelegraphRibbon,
    createSacredParryWard,
    createSpiritAuraMaterial,
    spawnPerfectParryVFX,
    createCalligraphicSlash,
    createAstralBeam,
    createSacredVeil,
    createCathedralSeal,
    createAnimeStarFlash,
    executeAttack,
    executeUltimateVFX
  };
})(typeof window !== 'undefined' ? window : globalThis);
