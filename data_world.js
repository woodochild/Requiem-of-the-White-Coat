// =============================================================================
// 《白袍鎮魂曲：抗菌譜探險》 模組二：8 大器官 × 15 小區 (120 房) 無縫世界地圖 (data_world.js)
// 包含：ORGAN_REGIONS (8區)、LYMPH_NODES (8座區域淋巴節點)、ROOMS (1~120房無縫直連)、
//      MAP_CONNECTIONS、15 位精靈拾取點、23 種病原體／9 隻 Boss 配置與區域單房覆寫掛鉤
// =============================================================================
(function (global) {
  'use strict';

  const MAP_CANVAS_W = 920;
  const MAP_CANVAS_H = 440;

  // ---------------------------------------------------------------------------
  // 1. 8 大器官區域設定 (每區 15 小區，共 120 房)
  // ---------------------------------------------------------------------------
  const ORGAN_REGIONS = [
    {
      id: 1, key: 'skin', name: '1. 表皮與祈禱藥局', organ: '皮膚軟組織',
      lymphId: 'lymph_skin', lymphName: '表皮腋下淋巴結', lymphDesc: '祈禱藥局與表皮外廊樞紐',
      color: '#38bdf8', tint: 0x162238, fog: 0x0b1322, rowY: 28,
      baseLv: 1, bossType: 'ca_mrsa', bossRoomSub: 15,
      mobsEarly: ['strep', 'pyogenes'],
      mobsLate:  ['strep', 'pyogenes', 'ecoli'],
      subNames: [
        '祈禱藥局中庭', '表皮石橋外廊', '角質石階', '真皮長廊', '毛囊微霧徑',
        '雙生聖殿小廳', '汗腺石拱', '表皮裂隙', '軟組織中庭', '皮下血管橋',
        '琥珀獵人哨站', '紅腫石廊', '丹毒火徑', '膿瘍前廳', '膿瘍領主祭壇'
      ]
    },
    {
      id: 2, key: 'uri', name: '2. 咽喉與支氣管石廊', organ: '上呼吸道',
      lymphId: 'lymph_uri', lymphName: '咽後頸上淋巴結', lymphDesc: '咽喉與支氣管石廊入口據點',
      color: '#67e8f9', tint: 0x142c3d, fog: 0x091924, rowY: 80,
      baseLv: 3, bossType: 'hib_boss', bossRoomSub: 15,
      mobsEarly: ['strep', 'haemo'],
      mobsLate:  ['haemo', 'myco', 'legion'],
      subNames: [
        '咽喉十字石廊', '扁桃腺拱門', '聲門回音梯', '氣管軟骨道', '星塵弓靈聖龕',
        '纖毛風廊', '支氣管岔路', '氣流升降台', '細支氣管廊', '霧氣迴旋階',
        '疾風刺客祭壇', '飛沫長橋', '產酶前哨', '巨蛾繭室', '產酶巨蛾尖殿'
      ]
    },
    {
      id: 3, key: 'lung', name: '3. 迷霧肺泡高塔', organ: '下呼吸道／肺 (Daptomycin失活)',
      lymphId: 'lymph_lung', lymphName: '肺門支氣管淋巴結', lymphDesc: '迷霧肺泡高塔下層補給點',
      color: '#2dd4bf', tint: 0x0f2f3c, fog: 0x071c24, rowY: 132,
      baseLv: 4, bossType: 'pseudo', bossRoomSub: 15,
      surfactantZone: true, // 肺泡表面張力素區：Daptomycin 無效
      mobsEarly: ['myco', 'legion', 'kleb'],
      mobsLate:  ['kleb', 'legion', 'tb'],
      subNames: [
        '肺泡水霧下層', '表面張力素池', '肺葉螺旋階', '換氣微血管橋', '黏液迷霧廳',
        '蒼藍長槍聖龕', '右肺中層廊', '乾酪空洞道', '蠟甲結核哨所', '氣胸斷橋',
        '銀翼舞者中庭', '毒霧滲透廊', '生物膜石室', '肺塔觀星前廳', '毒霧肺泡聖殿'
      ]
    },
    {
      id: 4, key: 'cns', name: '4. 血腦屏障尖塔', organ: '中樞神經系統 (BBB光膜減傷)',
      lymphId: 'lymph_cns', lymphName: '頸深腦膜淋巴結', lymphDesc: '血腦屏障尖塔前哨據點',
      color: '#a5b4fc', tint: 0x1e2247, fog: 0x0e1026, rowY: 184,
      baseLv: 5, bossType: 'meningo_boss', bossRoomSub: 15,
      bbbFromSub: 8, // 第 8~15 小區啟用血腦屏障光膜
      mobsEarly: ['haemo', 'meningo', 'strep'],
      mobsLate:  ['meningo', 'kleb', 'esbl'],
      subNames: [
        '血腦屏障前哨', '硬腦膜石廊', '蛛網膜水晶橋', '腦脊髓液河', '蒼穹光槍聖壇',
        '星狀膠質長廊', '緊密連接閘門', 'BBB光膜初階', '顱壓迴廊', '海馬迴秘室',
        '腦室星光梯', '脈絡叢石橋', '腦膜防線', '中樞聖殿前廳', '腦膜聖潔尖塔'
      ]
    },
    {
      id: 5, key: 'heart', name: '5. 心臟與血流大迴廊', organ: '循環系統／心血中樞',
      lymphId: 'lymph_heart', lymphName: '縱膈心血淋巴總幹', lymphDesc: '連接全器官的心臟血流中樞',
      color: '#f43f5e', tint: 0x2d1726, fog: 0x180a14, rowY: 236,
      baseLv: 6, bossType: 'mrsa', bossRoomSub: 15,
      mobsEarly: ['entero', 'pyogenes', 'ecoli'],
      mobsLate:  ['entero', 'kleb', 'esbl'],
      subNames: [
        '心臟主動脈中庭', '冠狀動脈廊', '右心房紅廊', '三尖瓣石橋', '金珀戰錘聖座',
        '心室內膜道', '瓣膜贅生物階', '主動脈弓高橋', '血流奔湧廳', '雷霆光鞭聖壇',
        '菌血症長廊', '紅晶結晶室', '心肌裂縫橋', '審判心室前廊', '抗藥審判心室'
      ]
    },
    {
      id: 6, key: 'gi', name: '6. 腹腔暗影地窖', organ: '腸胃道／厭氧腹腔',
      lymphId: 'lymph_gi', lymphName: '腸繫膜深層淋巴結', lymphDesc: '腹腔暗影地窖入口節點',
      color: '#c084fc', tint: 0x201833, fog: 0x110b1f, rowY: 288,
      baseLv: 7, bossType: 'cdiff', bossRoomSub: 15,
      mobsEarly: ['entero', 'ecoli', 'bact'],
      mobsLate:  ['bact', 'candida', 'esbl'],
      subNames: [
        '腹腔暗影前廊', '胃酸石渠', '十二指腸暗道', '膽道分岔口', '幽紫提燈聖龕',
        '腸繫膜迷宮', '潛行厭氧石廳', '迴盲瓣鐵門', '大腸微生態廊', '翡翠聖杯修道院',
        '念珠菌孢子室', '失衡菌叢廊', '偽膜形成區', '深窖前哨', '偽膜深窖聖殿'
      ]
    },
    {
      id: 7, key: 'renal', name: '7. 腎臟濾清迴廊', organ: '泌尿道／腎臟瀑布',
      lymphId: 'lymph_renal', lymphName: '腎門濾清淋巴結', lymphDesc: '腎臟濾清瀑布迴廊據點',
      color: '#fbbf24', tint: 0x132b36, fog: 0x09181f, rowY: 340,
      baseLv: 8, bossType: 'esbl_boss', bossRoomSub: 15,
      mobsEarly: ['ecoli', 'kleb', 'entero'],
      mobsLate:  ['esbl', 'candida', 'acineto'],
      subNames: [
        '腎皮質瀑布廊', '腎絲球濾網橋', '近曲小管石階', '亨利氏環深井', '遠曲小管拱門',
        '白金熾天使聖壇', '集尿管水簾', '腎盞晶石廊', '上行感染道', '水解酶毒池',
        '輸尿管長橋', '抗藥濾網區', '腎盂前哨廳', '超廣效水晶室', '腎盂濾網聖殿'
      ]
    },
    {
      id: 8, key: 'icu', name: '8. ICU 終焉深淵', organ: '骨髓與終局核心',
      lymphId: 'lymph_icu', lymphName: '深淵骨髓淋巴聖匣', lymphDesc: 'ICU 終焉深淵最底層前哨',
      color: '#fb7185', tint: 0x26101c, fog: 0x12060c, rowY: 392,
      baseLv: 9, bossType: 'crab', bossRoomSub: 15, midBossType: 'vre', midBossRoomSub: 8,
      mobsEarly: ['entero', 'esbl', 'acineto'],
      mobsLate:  ['acineto', 'tb', 'esbl', 'candida'],
      subNames: [
        'ICU 深淵垂直井', '呼吸器長廊', '中央靜脈石橋', '赤紅星火聖殿', '多重抗藥哨所',
        '萬古抗藥前廊', '鎖鏈鐵門廳', 'VRE 審判中繼殿', '骨髓深層裂谷', '禁忌黑荊棘祭壇',
        '碳青黴烯廢墟', '不動桿菌巢穴', '終焉血池長橋', '超級菌封印門', 'ICU 終極審判殿'
      ]
    }
  ];

  // ---------------------------------------------------------------------------
  // 2. 15 位精靈拾取點配置 (Cefazolin 為初始擁有，其餘 14 位依臨床進度配置)
  //    每隻 Boss 的臨床克制精靈皆位於該區 Boss 房之前！
  // ---------------------------------------------------------------------------
  const PICKUP_TABLE = {
    6:   { drugId: 'augmentin',     x: 28, y: 4.9 }, // 1-6 雙生聖殿小廳
    11:  { drugId: 'doxycycline',   x: 29, y: 4.9 }, // 1-11 琥珀獵人哨站 (對抗 1-15 CA-MRSA)
    20:  { drugId: 'azithromycin',  x: 29, y: 5.0 }, // 2-5 星塵弓靈聖龕 (對抗 黴漿菌/退伍軍人菌)
    26:  { drugId: 'levofloxacin',  x: 30, y: 4.9 }, // 2-11 疾風刺客祭壇 (對抗 2-15 巨蛾 / 結核)
    36:  { drugId: 'cefepime',      x: 30, y: 5.1 }, // 3-6 蒼藍長槍聖龕 (對抗 3-15 綠膿桿菌)
    41:  { drugId: 'tazocin',       x: 30, y: 4.9 }, // 3-11 銀翼舞者中庭
    50:  { drugId: 'ceftriaxone',   x: 31, y: 5.2 }, // 4-5 蒼穹光槍聖壇 (穿透 BBB 對抗 4-15 腦膜炎守衛)
    65:  { drugId: 'vancomycin',    x: 30, y: 4.9 }, // 5-5 金珀戰錘聖座 (破紅晶盾對抗 5-15 MRSA)
    70:  { drugId: 'daptomycin',    x: 30, y: 4.9 }, // 5-10 雷霆光鞭聖壇 (血流 MRSA/VRE 王牌)
    80:  { drugId: 'metronidazole', x: 30, y: 4.9 }, // 6-5 幽紫提燈聖龕 (顯形脆弱擬桿菌 & 對抗 6-15 C.diff)
    85:  { drugId: 'fluconazole',   x: 30, y: 5.0 }, // 6-10 翡翠聖杯修道院 (專克 6-11 起出現的白色念珠菌)
    96:  { drugId: 'meropenem',     x: 31, y: 5.2 }, // 7-6 白金熾天使聖壇 (專克 7-15 ESBL 腎盂巨獸)
    109: { drugId: 'linezolid',     x: 30, y: 5.0 }, // 8-4 赤紅星火聖殿 (專克 8-8 VRE 中繼Boss)
    115: { drugId: 'colistin',      x: 31, y: 5.1 }  // 8-10 禁忌黑荊棘祭壇 (終局最後防線，專克 8-15 CRAB)
  };

  // ---------------------------------------------------------------------------
  // 3. 8 座區域淋巴節點 (固定設於每大區第 1 小區：1, 16, 31, 46, 61, 76, 91, 106)
  // ---------------------------------------------------------------------------
  const MAP_START_X = 166;
  const MAP_STEP_X = 49;
  const MAP_BOX_W = 41;
  const MAP_BOX_H = 24;

  const LYMPH_NODES = {};
  ORGAN_REGIONS.forEach((reg, idx) => {
    const firstRoomId = idx * 15 + 1;
    LYMPH_NODES[reg.lymphId] = {
      id: reg.lymphId,
      regionId: reg.id,
      roomId: firstRoomId,
      x: 8.0,
      name: reg.lymphName,
      desc: reg.lymphDesc,
      mapX: MAP_START_X + 10,
      mapY: reg.rowY + Math.floor(MAP_BOX_H / 2)
    };
  });

  // ---------------------------------------------------------------------------
  // 4. 平台樣板 (讓 120 房具備高低差與 Metroidvania 跳躍探索感)
  // ---------------------------------------------------------------------------
  function buildPlatforms(roomId, sub, width, isBossRoom, hasPickup) {
    if (isBossRoom) {
      return [
        { x: Math.round(width * 0.28), y: 2.8, w: 7 },
        { x: Math.round(width * 0.50), y: 4.5, w: 8 },
        { x: Math.round(width * 0.72), y: 2.8, w: 7 }
      ];
    }
    if (roomId === 1) {
      return [
        { x: 31, y: 2.6, w: 7 },
        { x: 44, y: 4.0, w: 7 }
      ];
    }
    if (hasPickup) {
      return [
        { x: 17, y: 2.6, w: 8 },
        { x: hasPickup.x, y: Number((hasPickup.y - 0.7).toFixed(1)), w: 9 },
        { x: 44, y: 2.8, w: 8 }
      ];
    }
    const tpl = (roomId * 3 + sub) % 5;
    if (tpl === 0) return [{ x: 18, y: 2.5, w: 8 }, { x: 38, y: 3.6, w: 8 }];
    if (tpl === 1) return [{ x: 16, y: 2.6, w: 7 }, { x: 29, y: 4.4, w: 8 }, { x: 43, y: 2.6, w: 7 }];
    if (tpl === 2) return [{ x: 22, y: 3.0, w: 9 }, { x: 40, y: 4.3, w: 8 }];
    if (tpl === 3) return [{ x: 17, y: 3.8, w: 7 }, { x: 30, y: 2.4, w: 9 }, { x: 44, y: 3.9, w: 7 }];
    return [{ x: 19, y: 2.6, w: 8 }, { x: 33, y: 3.8, w: 8 }, { x: 46, y: 4.6, w: 7 }];
  }

  // ---------------------------------------------------------------------------
  // 5. 建構 120 房資料 (ROOMS) 與連通線 (MAP_CONNECTIONS)
  // ---------------------------------------------------------------------------
  const ROOMS = {};
  const MAP_CONNECTIONS = [];

  ORGAN_REGIONS.forEach((reg, rIdx) => {
    for (let sub = 1; sub <= 15; sub++) {
      const roomId = rIdx * 15 + sub;
      const isMainBoss = (sub === reg.bossRoomSub);
      const isMidBoss = !!(reg.midBossType && sub === reg.midBossRoomSub);
      const isBossRoom = isMainBoss || isMidBoss;
      const pickup = PICKUP_TABLE[roomId] || null;
      const width = isBossRoom ? 60 : (sub === 1 ? 58 : 56);
      const subName = reg.subNames[sub - 1] || `第 ${sub} 小區`;

      // 左右無縫直連（1~120 一氣呵成，走到路燈柱邊界平滑切換）
      const exits = [];
      if (roomId > 1) {
        const prevReg = ORGAN_REGIONS[Math.floor((roomId - 2) / 15)];
        const prevSub = ((roomId - 2) % 15) + 1;
        exits.push({
          side: 'left',
          x: 2,
          target: roomId - 1,
          spawnX: 52,
          seamless: true,
          label: `◀ ${prevReg.id}-${prevSub} ${prevReg.subNames[prevSub - 1]}`
        });
      }
      if (roomId < 120) {
        const nextReg = ORGAN_REGIONS[Math.floor(roomId / 15)];
        const nextSub = (roomId % 15) + 1;
        exits.push({
          side: 'right',
          x: width - 2,
          target: roomId + 1,
          spawnX: 4,
          seamless: true,
          label: `${nextReg.id}-${nextSub} ${nextReg.subNames[nextSub - 1]} ▶`
        });
        MAP_CONNECTIONS.push([roomId, roomId + 1]);
      }

      // 區域特色配置：休息椅、藥局商店、區域淋巴節點
      const lymphId = (sub === 1) ? reg.lymphId : null;
      const benchX = (roomId === 1) ? 14.5 : (sub === 1 && (reg.id === 3 || reg.id === 5 || reg.id === 7 || reg.id === 8) ? 15.0 : null);
      const shopX = (roomId === 1 || roomId === 61) ? 22.0 : null;

      // 敵人配置（第 1 小區留安全補給空間，第 15 小區為區域 Boss，8-8 為中繼 Boss）
      const enemies = [];
      const lv = Math.max(1, reg.baseLv + Math.floor((sub - 1) / 5));
      if (isMainBoss) {
        const bFly = (reg.bossType === 'hib_boss' || reg.bossType === 'pseudo');
        enemies.push({ type: reg.bossType, x: 38, y: bFly ? 3.2 : 0, lv: lv + 1 });
      } else if (isMidBoss) {
        enemies.push({ type: reg.midBossType, x: 37, y: 0, lv: lv + 1 });
      } else if (roomId === 1) {
        enemies.push({ type: 'strep', x: 40, y: 0, lv: 1 });
      } else if (sub === 1) {
        // 每區起點淋巴節點旁僅配 1 隻巡邏怪於右側遠處
        const t0 = reg.mobsEarly[0];
        const fly0 = (t0 === 'haemo' || t0 === 'myco' || t0 === 'legion' || t0 === 'candida');
        enemies.push({ type: t0, x: 42, y: fly0 ? 3.4 : 0, lv });
      } else {
        const pool = sub <= 7 ? reg.mobsEarly : reg.mobsLate;
        const count = (sub % 4 === 0 || sub >= 12) ? 3 : 2;
        for (let k = 0; k < count; k++) {
          let eType = pool[(roomId + k) % pool.length];
          // 保護機制：白色念珠菌只在 6-11 之後（取得 Fluconazole 後）才出現
          if (eType === 'candida' && roomId <= 85) eType = 'bact';
          // 保護機制：脆弱擬桿菌在 6-5 取得 Metronidazole 前用大腸桿菌替代
          if (eType === 'bact' && roomId < 80) eType = 'ecoli';
          const isFly = (eType === 'haemo' || eType === 'myco' || eType === 'legion' || eType === 'candida');
          const ex = count === 2 ? (22 + k * 20) : (18 + k * 14);
          enemies.push({ type: eType, x: ex, y: isFly ? 3.4 : 0, lv });
        }
      }

      // 區域說明文字
      let desc = `無縫向右／向左推進探索【${reg.name}】`;
      if (roomId === 1) desc = '休息椅補滿狀態・藥局商店買裝備・左側「表皮淋巴結」可跨區液流傳送';
      else if (lymphId) desc = `靠近點亮「🌿 ${reg.lymphName}」，開啟跨器官淋巴液流傳送！`;
      else if (pickup) desc = `✨ 本區藏有抗生素精靈聖匣，跳上高台即可解鎖新精靈！`;
      else if (isMainBoss) desc = `☠️ 區域 Boss 聖殿！淨化後可向右無縫邁入下一個器官區域`;
      else if (isMidBoss) desc = `☠️ ICU 中繼 Boss：VRE 萬古抗藥腸球菌！請用 Linezolid 或 Daptomycin 應戰`;
      else if (reg.surfactantZone) desc = '肺泡表面張力素霧氣瀰漫（Daptomycin 於本區無效・善用抗綠膿與非典型精靈）';
      else if (reg.bbbFromSub && sub >= reg.bbbFromSub) desc = '血腦屏障 (BBB) 光膜護場：請用 Ceftriaxone／Meropenem／Cefepime／Linezolid 穿透！';

      ROOMS[roomId] = {
        id: roomId,
        regionId: reg.id,
        subId: sub,
        name: `${reg.id}-${sub}. ${subName}`,
        short: `${reg.id}-${sub} ${subName}`,
        desc,
        width,
        tint: reg.tint,
        fog: reg.fog,
        isBossRoom,
        surfactantZone: !!reg.surfactantZone,
        bbbShield: !!(reg.bbbFromSub && sub >= reg.bbbFromSub),
        benchX,
        benchSeatY: benchX ? 0.22 : 0,
        shopX,
        lymphId,
        platforms: buildPlatforms(roomId, sub, width, isBossRoom, pickup),
        exits,
        pickups: pickup ? [pickup] : [],
        enemies,
        mapRect: {
          x: MAP_START_X + (sub - 1) * MAP_STEP_X,
          y: reg.rowY,
          w: MAP_BOX_W,
          h: MAP_BOX_H
        }
      };
    }
  });

  // ---------------------------------------------------------------------------
  // 6. 解剖跨區捷徑（垂直門／電梯：讓 120 房世界具備類銀河戰士惡魔城立體連通感）
  // ---------------------------------------------------------------------------
  const SHORTCUTS = [
    // 2-8 咽喉氣流升降台 ↓↔↑ 5-1 心臟主動脈中庭
    { from: 23, fromSide: 'down', fromX: 30, fromY: 1.4, to: 61, toSide: 'up', toX: 36, toY: 4.6, toLabel: '↓ 捷徑：5-1 心臟中庭', backLabel: '↑ 捷徑：2-8 氣流升降台' },
    // 6-15 偽膜深窖聖殿 ↓↔↑ 8-1 ICU 深淵垂直井
    { from: 90, fromSide: 'down', fromX: 48, fromY: 1.4, to: 106, toSide: 'up', toX: 20, toY: 3.4, toLabel: '↓ 捷徑：8-1 ICU 深淵井', backLabel: '↑ 捷徑：6-15 偽膜深窖' }
  ];

  SHORTCUTS.forEach(sc => {
    const rA = ROOMS[sc.from], rB = ROOMS[sc.to];
    if (!rA || !rB) return;
    rA.exits.push({ side: sc.fromSide, x: sc.fromX, y: sc.fromY, target: sc.to, spawnX: sc.toX, seamless: false, label: sc.toLabel });
    rB.exits.push({ side: sc.toSide, x: sc.toX, y: sc.toY, target: sc.from, spawnX: sc.fromX, seamless: false, label: sc.backLabel });
    MAP_CONNECTIONS.push([sc.from, sc.to]);
  });

  // ---------------------------------------------------------------------------
  // 7. 單房客製覆寫表 (之後逐區精雕細琢第 1~8 區時，可直接在此覆寫單房設計)
  // ---------------------------------------------------------------------------
  const ROOM_OVERRIDES = {
    // 範例：之後精雕 1-1、1-2 時，可直接在這裡加上客製平台、劇情標語與特殊敵人配置
  };

  Object.keys(ROOM_OVERRIDES).forEach(idStr => {
    const id = Number(idStr);
    if (ROOMS[id]) Object.assign(ROOMS[id], ROOM_OVERRIDES[id]);
  });

  global.REQUIEM_WORLD = {
    MAP_CANVAS_W,
    MAP_CANVAS_H,
    ORGAN_REGIONS,
    LYMPH_NODES,
    ROOMS,
    MAP_CONNECTIONS,
    ROOM_OVERRIDES
  };
})(typeof window !== 'undefined' ? window : globalThis);
