// =============================================================================
// 《白袍鎮魂曲：抗菌譜探險》 模組二：Ender Lilies 風格 8 大器官連貫式多層世界 (data_world.js)
// 重構為 8 大器官 × 6 種截然不同地形架構（共 48 座寬幅連貫區域）：
//   • Sub 1：聖殿樞紐（淋巴祭壇、大型長椅路燈、藥局、緩步出廊）
//   • Sub 2：階梯石台迴廊（真實立體高低差石台 solids、下沉石階、燭台與殘拱）
//   • Sub 3：斷橋裂谷（真實可墜落深淵斷裂 gaps、懸浮殘橋跳躍、高空秘道）
//   • Sub 4：多層鐘塔攀爬（四層立體哥德閣樓攀爬至高台精靈聖龕）
//   • Sub 5：試煉長殿（寬幅大廳、雙層狙擊台、機關結晶與強敵守衛／VRE 中繼 Boss）
//   • Sub 6：Boss 大聖堂（石階入場、對稱高台與區域終極 Boss 戰）
// 100% 保留全 8 座淋巴節點、15 位精靈解鎖節奏、23 種病原體與 9 隻 Boss！
// =============================================================================
(function (global) {
  'use strict';

  const MAP_CANVAS_W = 1120;
  const MAP_CANVAS_H = 520;
  const SUBS_PER_REGION = 6;

  // ---------------------------------------------------------------------------
  // 1. 8 大器官區域設定（每區 6 座寬幅連貫關卡，共 48 區）
  // ---------------------------------------------------------------------------
  const ORGAN_REGIONS = [
    {
      id: 1, key: 'skin', short: '表皮藥局', name: '1. 表皮與祈禱藥局', organ: '皮膚軟組織',
      lymphId: 'lymph_skin', lymphName: '表皮腋下淋巴結', lymphDesc: '祈禱藥局與表皮石橋樞紐',
      color: '#38bdf8', tint: 0x162238, fog: 0x0b1322, rowY: 28,
      baseLv: 1, bossType: 'ca_mrsa', bossRoomSub: 6,
      mobsEarly: ['strep', 'pyogenes'],
      mobsLate:  ['strep', 'pyogenes', 'ecoli'],
      subNames: [
        '祈禱藥局中庭', '角質石階外廊', '真皮斷橋裂隙', '雙生聖殿鐘塔', '琥珀獵人長廊', '膿瘍領主大聖堂'
      ]
    },
    {
      id: 2, key: 'uri', short: '上呼吸道', name: '2. 咽喉與支氣管石廊', organ: '上呼吸道',
      lymphId: 'lymph_uri', lymphName: '咽後頸上淋巴結', lymphDesc: '咽喉與支氣管石廊入口據點',
      color: '#67e8f9', tint: 0x142c3d, fog: 0x091924, rowY: 88,
      baseLv: 3, bossType: 'hib_boss', bossRoomSub: 6,
      mobsEarly: ['strep', 'haemo'],
      mobsLate:  ['haemo', 'myco', 'legion'],
      subNames: [
        '咽喉十字樞紐', '扁桃腺階梯廊', '聲門氣流斷橋', '星塵弓靈鐘塔', '疾風刺客試煉殿', '產酶巨蛾尖塔殿'
      ]
    },
    {
      id: 3, key: 'lung', short: '迷霧肺塔', name: '3. 迷霧肺泡高塔', organ: '下呼吸道／肺 (Daptomycin失活)',
      lymphId: 'lymph_lung', lymphName: '肺門支氣管淋巴結', lymphDesc: '迷霧肺泡高塔下層補給點',
      color: '#2dd4bf', tint: 0x0f2f3c, fog: 0x071c24, rowY: 148,
      baseLv: 4, bossType: 'pseudo', bossRoomSub: 6,
      surfactantZone: true,
      mobsEarly: ['myco', 'legion', 'kleb'],
      mobsLate:  ['kleb', 'legion', 'tb'],
      subNames: [
        '肺泡水霧大廳', '表面張力素階廊', '氣胸深淵斷橋', '蒼藍長槍觀星塔', '銀翼舞者生物膜廳', '毒霧肺泡大聖堂'
      ]
    },
    {
      id: 4, key: 'cns', short: '血腦尖塔', name: '4. 血腦屏障尖塔', organ: '中樞神經系統 (BBB光膜減傷)',
      lymphId: 'lymph_cns', lymphName: '頸深腦膜淋巴結', lymphDesc: '血腦屏障尖塔前哨據點',
      color: '#a5b4fc', tint: 0x1e2247, fog: 0x0e1026, rowY: 208,
      baseLv: 5, bossType: 'meningo_boss', bossRoomSub: 6,
      bbbFromSub: 4,
      mobsEarly: ['haemo', 'meningo', 'strep'],
      mobsLate:  ['meningo', 'kleb', 'esbl'],
      subNames: [
        '血腦屏障前哨', '硬腦膜星光石階', '蛛網膜深淵斷橋', '蒼穹光槍星界塔', '脈絡叢光膜長殿', '腦膜聖潔大聖堂'
      ]
    },
    {
      id: 5, key: 'heart', short: '心臟血流', name: '5. 心臟與血流大迴廊', organ: '循環系統／心血中樞',
      lymphId: 'lymph_heart', lymphName: '縱膈心血淋巴總幹', lymphDesc: '連接全器官的心臟血流中樞',
      color: '#f43f5e', tint: 0x2d1726, fog: 0x180a14, rowY: 268,
      baseLv: 6, bossType: 'mrsa', bossRoomSub: 6,
      mobsEarly: ['entero', 'pyogenes', 'ecoli'],
      mobsLate:  ['entero', 'kleb', 'esbl'],
      subNames: [
        '主動脈大迴廊', '三尖瓣紅石階', '心肌血淵斷橋', '金珀戰錘鐘樓', '雷霆光鞭奔湧殿', '抗藥審判大心室'
      ]
    },
    {
      id: 6, key: 'gi', short: '腹腔暗窖', name: '6. 腹腔暗影地窖', organ: '腸胃道／厭氧腹腔',
      lymphId: 'lymph_gi', lymphName: '腸繫膜深層淋巴結', lymphDesc: '腹腔暗影地窖入口節點',
      color: '#c084fc', tint: 0x201833, fog: 0x110b1f, rowY: 328,
      baseLv: 7, bossType: 'cdiff', bossRoomSub: 6,
      mobsEarly: ['entero', 'ecoli', 'bact'],
      mobsLate:  ['bact', 'candida', 'esbl'],
      subNames: [
        '腹腔暗影前廊', '胃酸石渠階廳', '腸繫膜深淵斷橋', '幽紫提燈修道塔', '翡翠聖杯胞子殿', '偽膜深窖大聖堂'
      ]
    },
    {
      id: 7, key: 'renal', short: '腎臟濾廊', name: '7. 腎臟濾清迴廊', organ: '泌尿道／腎臟瀑布',
      lymphId: 'lymph_renal', lymphName: '腎門濾清淋巴結', lymphDesc: '腎臟濾清瀑布迴廊據點',
      color: '#fbbf24', tint: 0x132b36, fog: 0x09181f, rowY: 388,
      baseLv: 8, bossType: 'esbl_boss', bossRoomSub: 6,
      mobsEarly: ['ecoli', 'kleb', 'entero'],
      mobsLate:  ['esbl', 'candida', 'acineto'],
      subNames: [
        '腎皮質瀑布中庭', '近曲小管石階', '亨利氏環水淵橋', '白金熾天使聖塔', '水解酶水晶長殿', '腎盂濾網大聖堂'
      ]
    },
    {
      id: 8, key: 'icu', short: 'ICU 深淵', name: '8. ICU 終焉深淵', organ: '骨髓與終局核心',
      lymphId: 'lymph_icu', lymphName: '深淵骨髓淋巴聖匣', lymphDesc: 'ICU 終焉深淵最底層前哨',
      color: '#fb7185', tint: 0x26101c, fog: 0x12060c, rowY: 448,
      baseLv: 9, bossType: 'crab', bossRoomSub: 6, midBossType: 'vre', midBossRoomSub: 4,
      mobsEarly: ['entero', 'esbl', 'acineto'],
      mobsLate:  ['acineto', 'tb', 'esbl', 'candida'],
      subNames: [
        'ICU 深淵前哨', '呼吸器高階長廊', '赤紅星火深淵橋', 'VRE 鎖鏈審判塔', '禁忌黑荊棘血殿', '終局 CRAB 審判座'
      ]
    }
  ];

  // ---------------------------------------------------------------------------
  // 2. 14 個可拾取精靈聖匣（緊密嵌於對應 Boss 前的鐘塔頂層或長殿聖壇！）
  // ---------------------------------------------------------------------------
  const PICKUP_TABLE = {
    4:  { drugId: 'augmentin',     x: 38, y: 8.2 }, // 1-4 雙生聖殿鐘塔頂層
    5:  { drugId: 'doxycycline',   x: 56, y: 5.5 }, // 1-5 琥珀獵人長廊 (克制 1-6 CA-MRSA)
    10: { drugId: 'azithromycin',  x: 38, y: 8.2 }, // 2-4 星塵弓靈鐘塔頂層
    11: { drugId: 'levofloxacin',  x: 56, y: 5.5 }, // 2-5 疾風刺客試煉殿
    16: { drugId: 'cefepime',      x: 38, y: 8.2 }, // 3-4 蒼藍長槍觀星塔 (克制 3-6 綠膿)
    17: { drugId: 'tazocin',       x: 56, y: 5.5 }, // 3-5 銀翼舞者生物膜廳
    22: { drugId: 'ceftriaxone',   x: 38, y: 8.2 }, // 4-4 蒼穹光槍星界塔 (穿透 BBB)
    28: { drugId: 'vancomycin',    x: 38, y: 8.2 }, // 5-4 金珀戰錘鐘樓 (破紅晶盾)
    29: { drugId: 'daptomycin',    x: 56, y: 5.5 }, // 5-5 雷霆光鞭奔湧殿
    34: { drugId: 'metronidazole', x: 38, y: 8.2 }, // 6-4 幽紫提燈修道塔 (顯形厭氧菌)
    35: { drugId: 'fluconazole',   x: 56, y: 5.5 }, // 6-5 翡翠聖杯胞子殿 (專克念珠菌)
    40: { drugId: 'meropenem',     x: 38, y: 8.2 }, // 7-4 白金熾天使聖塔 (專克 7-6 ESBL)
    45: { drugId: 'linezolid',     x: 54, y: 5.6 }, // 8-3 赤紅星火深淵橋 (專克 8-4 VRE)
    47: { drugId: 'colistin',      x: 56, y: 5.5 }  // 8-5 禁忌黑荊棘血殿 (終局專克 8-6 CRAB)
  };

  // ---------------------------------------------------------------------------
  // 3. 8 座區域淋巴節點（設於每大區 Sub 1：1, 7, 13, 19, 25, 31, 37, 43）
  // ---------------------------------------------------------------------------
  const MAP_START_X = 210;
  const MAP_STEP_X = 144;
  const MAP_BOX_W = 114;
  const MAP_BOX_H = 38;

  const LYMPH_NODES = {};
  ORGAN_REGIONS.forEach((reg, idx) => {
    const firstRoomId = idx * SUBS_PER_REGION + 1;
    LYMPH_NODES[reg.lymphId] = {
      id: reg.lymphId,
      regionId: reg.id,
      roomId: firstRoomId,
      x: 7.5,
      name: reg.lymphName,
      desc: reg.lymphDesc,
      mapX: MAP_START_X + 16,
      mapY: reg.rowY + Math.floor(MAP_BOX_H / 2)
    };
  });

  // ---------------------------------------------------------------------------
  // 4. 六大建築地形樣板（真實立體石台 solids、深淵斷橋 gaps、多層閣樓 platforms、環境裝飾 props）
  // ---------------------------------------------------------------------------
  function buildStageArchitecture(roomId, reg, sub, isMainBoss, isMidBoss, pickup) {
    const r = reg.id;
    // Sub 1: Sanctuary Hub — 寬廣聖殿起點＋緩步右側高階外廊
    if (sub === 1) {
      const width = 68;
      return {
        width,
        archetype: 'sanctuary',
        solids: [
          { x: 42, w: 12, h: 1.5 },
          { x: 54, w: 10, h: 2.6 },
        ],
        gaps: [],
        platforms: [
          { x: 32, y: 2.6, w: 6.5 },
          { x: 48, y: 4.8, w: 7.5 },
        ],
        decor: [
          { type: 'candelabra', x: 26 },
          { type: 'candelabra', x: 42, y: 1.5 },
          { type: 'ruined_arch', x: 36 },
          { type: 'crystal_cluster', x: 54, y: 2.6 },
          { type: 'fg_pillar', x: 30 },
          { type: 'fg_pillar', x: 58 },
        ]
      };
    }

    // Sub 2: Stepped Terrace Cloister — 起伏立體石階、上下雙路線分岔！
    if (sub === 2) {
      const width = 78;
      const flip = (r % 2 === 0);
      return {
        width,
        archetype: 'terrace',
        solids: flip ? [
          { x: 18, w: 11, h: 1.8 },
          { x: 33, w: 14, h: 3.2 },
          { x: 51, w: 12, h: 1.6 },
          { x: 65, w: 9,  h: 2.4 },
        ] : [
          { x: 20, w: 10, h: 1.4 },
          { x: 36, w: 12, h: 2.8 },
          { x: 49, w: 10, h: 4.0 },
          { x: 63, w: 11, h: 1.8 },
        ],
        gaps: [],
        platforms: [
          { x: 26, y: 4.2, w: 7 },
          { x: 42, y: 6.0, w: 8 },
          { x: 58, y: 4.5, w: 7.5 },
        ],
        decor: [
          { type: 'ruined_arch', x: 18 },
          { type: 'candelabra', x: 33, y: flip ? 3.2 : 0 },
          { type: 'crystal_cluster', x: 49, y: flip ? 0 : 4.0 },
          { type: 'ruined_arch', x: 62 },
          { type: 'fg_pillar', x: 24 },
          { type: 'fg_pillar', x: 52 },
        ]
      };
    }

    // Sub 3: Chasm of Broken Bridges — 真實深淵裂谷跳躍＋懸浮殘橋＋高空密道！
    if (sub === 3) {
      const width = 82;
      return {
        width,
        archetype: 'chasm',
        solids: [
          { x: 14, w: 8, h: 1.2 },
          { x: 41, w: 10, h: 1.8 },
          { x: 68, w: 10, h: 1.4 },
        ],
        gaps: [
          { x1: 20.5, x2: 33.5 },
          { x1: 48.0, x2: 61.0 },
        ],
        platforms: [
          { x: 24.5, y: 1.6, w: 5.5 },
          { x: 30.2, y: 2.9, w: 5.5 },
          { x: 41.0, y: 5.0, w: 7.5 },
          { x: 52.0, y: 2.5, w: 5.5 },
          { x: 57.8, y: 3.6, w: 5.5 },
          ...(pickup ? [{ x: pickup.x, y: Number((pickup.y - 0.8).toFixed(1)), w: 8.5 }] : []),
        ],
        decor: [
          { type: 'candelabra', x: 14, y: 1.2 },
          { type: 'crystal_cluster', x: 41, y: 1.8 },
          { type: 'candelabra', x: 68, y: 1.4 },
          { type: 'ruined_arch', x: 41 },
          { type: 'fg_pillar', x: 16 },
          { type: 'fg_pillar', x: 66 },
        ]
      };
    }

    // Sub 4: Vertical Bell-Tower Spire (Or Mid-Boss Arena in Region 8!)
    if (sub === 4) {
      if (isMidBoss) {
        const width = 66;
        return {
          width,
          archetype: 'boss',
          solids: [
            { x: 10, w: 8, h: 1.2 },
            { x: 56, w: 8, h: 1.2 },
          ],
          gaps: [],
          platforms: [
            { x: 21, y: 3.0, w: 7.5 },
            { x: 33, y: 4.8, w: 9.0 },
            { x: 45, y: 3.0, w: 7.5 },
          ],
          decor: [
            { type: 'candelabra', x: 16 },
            { type: 'candelabra', x: 50 },
            { type: 'crystal_cluster', x: 33 },
            { type: 'ruined_arch', x: 33 },
          ]
        };
      }
      const width = 72;
      return {
        width,
        archetype: 'spire',
        solids: [
          { x: 16, w: 10, h: 1.6 },
          { x: 38, w: 14, h: 2.4 },
          { x: 58, w: 10, h: 1.6 },
        ],
        gaps: [],
        platforms: [
          { x: 24, y: 3.4, w: 8 },
          { x: 50, y: 3.6, w: 8 },
          { x: 30, y: 5.5, w: 8 },
          { x: 46, y: 5.8, w: 8 },
          { x: 38, y: 7.4, w: 10 }, // Summit shrine platform (pickup at y=8.2!)
        ],
        decor: [
          { type: 'ruined_arch', x: 24 },
          { type: 'ruined_arch', x: 50 },
          { type: 'candelabra', x: 16, y: 1.6 },
          { type: 'candelabra', x: 58, y: 1.6 },
          { type: 'crystal_cluster', x: 38, y: 2.4 },
          { type: 'fg_pillar', x: 12 },
          { type: 'fg_pillar', x: 60 },
        ]
      };
    }

    // Sub 5: Grand Gauntlet Hall — 宏偉長廊、裂谷小橋、高空精靈祭壇與菁英守衛！
    if (sub === 5) {
      const width = 84;
      return {
        width,
        archetype: 'gauntlet',
        solids: [
          { x: 18, w: 11, h: 1.8 },
          { x: 44, w: 12, h: 2.2 },
          { x: 70, w: 11, h: 1.6 },
        ],
        gaps: [
          { x1: 27.5, x2: 35.5 },
        ],
        platforms: [
          { x: 31.5, y: 2.6, w: 5.5 },
          { x: 44.0, y: 4.9, w: 8.5 },
          { x: 56.0, y: 4.7, w: 9.5 }, // Pickup platform (y=5.5)
          { x: 68.0, y: 3.8, w: 7.5 },
        ],
        decor: [
          { type: 'candelabra', x: 18, y: 1.8 },
          { type: 'candelabra', x: 44, y: 2.2 },
          { type: 'candelabra', x: 70, y: 1.6 },
          { type: 'ruined_arch', x: 56 },
          { type: 'crystal_cluster', x: 70, y: 1.6 },
          { type: 'fg_pillar', x: 22 },
          { type: 'fg_pillar', x: 64 },
        ]
      };
    }

    // Sub 6: Grand Boss Cathedral — 寬闊宏偉 Boss 聖殿，兩側石階入場與三座戰術高台
    const width = 68;
    return {
      width,
      archetype: 'boss',
      solids: [
        { x: 8,  w: 8, h: 1.4 },
        { x: 60, w: 8, h: 1.4 },
      ],
      gaps: [],
      platforms: [
        { x: 20, y: 2.8, w: 8 },
        { x: 34, y: 4.7, w: 9.5 },
        { x: 48, y: 2.8, w: 8 },
      ],
      decor: [
        { type: 'candelabra', x: 14 },
        { type: 'candelabra', x: 54 },
        { type: 'ruined_arch', x: 34 },
        { type: 'crystal_cluster', x: 24 },
        { type: 'crystal_cluster', x: 44 },
      ]
    };
  }

  // Helper: compute ground surface height at x given solids (used to place enemies cleanly on terraces!)
  function surfaceYAt(arch, x) {
    let h = 0;
    for (const s of arch.solids) {
      if (Math.abs(x - s.x) <= s.w * 0.5) h = Math.max(h, s.h);
    }
    return h;
  }

  // ---------------------------------------------------------------------------
  // 5. 建構 48 座寬幅連貫關卡 (ROOMS) 與連通線 (MAP_CONNECTIONS)
  // ---------------------------------------------------------------------------
  const ROOMS = {};
  const MAP_CONNECTIONS = [];
  const TOTAL_ROOMS = ORGAN_REGIONS.length * SUBS_PER_REGION;

  ORGAN_REGIONS.forEach((reg, rIdx) => {
    for (let sub = 1; sub <= SUBS_PER_REGION; sub++) {
      const roomId = rIdx * SUBS_PER_REGION + sub;
      const isMainBoss = (sub === reg.bossRoomSub);
      const isMidBoss = !!(reg.midBossType && sub === reg.midBossRoomSub);
      const isBossRoom = isMainBoss || isMidBoss;
      const pickup = PICKUP_TABLE[roomId] || null;
      const arch = buildStageArchitecture(roomId, reg, sub, isMainBoss, isMidBoss, pickup);
      const width = arch.width;
      const subName = reg.subNames[sub - 1] || `第 ${sub} 區`;

      // 左右無縫直連（走到霧門邊界滑入下一區，保持連貫探索動量）
      const exits = [];
      if (roomId > 1) {
        const prevId = roomId - 1;
        const prevReg = ORGAN_REGIONS[Math.floor((prevId - 1) / SUBS_PER_REGION)];
        const prevSub = ((prevId - 1) % SUBS_PER_REGION) + 1;
        exits.push({
          side: 'left',
          x: 2.0,
          target: prevId,
          spawnX: null, // Computed dynamically as targetRoom.width - 4.5!
          seamless: true,
          label: `◀ ${prevReg.id}-${prevSub} ${prevReg.subNames[prevSub - 1]}`
        });
      }
      if (roomId < TOTAL_ROOMS) {
        const nextId = roomId + 1;
        const nextReg = ORGAN_REGIONS[Math.floor((nextId - 1) / SUBS_PER_REGION)];
        const nextSub = ((nextId - 1) % SUBS_PER_REGION) + 1;
        exits.push({
          side: 'right',
          x: width - 2.0,
          target: nextId,
          spawnX: 4.5,
          seamless: true,
          label: `${nextReg.id}-${nextSub} ${nextReg.subNames[nextSub - 1]} ▶`
        });
        MAP_CONNECTIONS.push([roomId, nextId]);
      }

      // 區域特色配置：大型休息椅路燈（每區起點都設休息椅！）、藥局商店（1-1、3-1、5-1、7-1）、淋巴祭壇
      const lymphId = (sub === 1) ? reg.lymphId : null;
      const benchX = (sub === 1) ? 16.5 : null;
      const shopX = (sub === 1 && (reg.id === 1 || reg.id === 3 || reg.id === 5 || reg.id === 7)) ? 24.5 : null;

      // 敵人配置（依立體石台與斷橋位置精準配置，保留探索節奏與高空伏擊！）
      const enemies = [];
      const lv = Math.max(1, reg.baseLv + Math.floor((sub - 1) / 2));
      const isFlyType = (t) => (t === 'haemo' || t === 'myco' || t === 'legion' || t === 'candida');

      if (isMainBoss) {
        const bFly = (reg.bossType === 'hib_boss' || reg.bossType === 'pseudo');
        enemies.push({ type: reg.bossType, x: 44, y: bFly ? 3.4 : 0, lv: lv + 1 });
      } else if (isMidBoss) {
        enemies.push({ type: reg.midBossType, x: 42, y: 0, lv: lv + 1 });
      } else if (sub === 1) {
        const t0 = reg.mobsEarly[0];
        const ex = 44;
        enemies.push({ type: t0, x: ex, y: isFlyType(t0) ? 3.6 : surfaceYAt(arch, ex), lv });
        if (reg.id >= 2) {
          const t1 = reg.mobsEarly[1 % reg.mobsEarly.length];
          const ex1 = 56;
          enemies.push({ type: t1, x: ex1, y: isFlyType(t1) ? 4.2 : surfaceYAt(arch, ex1), lv });
        }
      } else {
        const pool = sub <= 3 ? reg.mobsEarly : reg.mobsLate;
        const spawnSpots =
          arch.archetype === 'chasm'    ? [14, 41, 68, 74] :
          arch.archetype === 'spire'    ? [18, 38, 30, 56] :
          arch.archetype === 'gauntlet' ? [20, 44, 58, 72] :
                                          [20, 36, 52, 65];
        const count = sub >= 4 ? 4 : 3;
        for (let k = 0; k < count; k++) {
          let eType = pool[(roomId + k) % pool.length];
          // 保護機制：取得 Fluconazole (room 35) 後才出現念珠菌；取得 Metronidazole (room 34) 後才出現脆弱擬桿菌
          if (eType === 'candida' && roomId < 35) eType = 'bact';
          if (eType === 'bact' && roomId < 34) eType = 'ecoli';
          const ex = spawnSpots[k % spawnSpots.length];
          const ey = isFlyType(eType)
            ? (arch.archetype === 'spire' && k === 2 ? 6.2 : 3.6)
            : (arch.archetype === 'spire' && k === 2 ? 5.5 : surfaceYAt(arch, ex));
          enemies.push({ type: eType, x: ex, y: ey, lv });
        }
      }

      let desc = `連貫探索【${reg.name}】`;
      if (roomId === 1) desc = '在白百合長椅休憩回復・商店整備・向右展開表皮與八大器官的鎮魂旅程';
      else if (lymphId) desc = `點亮「🌿 ${reg.lymphName}」開啟跨器官傳送・旁設聖殿休息椅`;
      else if (arch.archetype === 'chasm') desc = '⚠ 前方為深淵斷橋裂谷！善用二段跳與 Shift 空中衝刺飛躍殘橋';
      else if (arch.archetype === 'spire' && pickup) desc = '✨ 多層哥德鐘塔！沿石台攀登至最高閣樓即可獲得新抗生素精靈';
      else if (pickup) desc = '✨ 前方高台藏有抗生素精靈聖匣，擊退守衛後解鎖新精靈！';
      else if (isMainBoss) desc = `☠️ 區域 Boss 大聖堂！淨化後可繼續向右邁入下一個器官區域`;
      else if (isMidBoss) desc = '☠️ ICU 中繼 Boss：VRE 萬古抗藥腸球菌！善用 Linezolid 或 Daptomycin 應戰';
      else if (reg.surfactantZone) desc = '肺泡表面張力素霧氣瀰漫（Daptomycin 無效・請以抗綠膿／非典型精靈應戰）';
      else if (reg.bbbFromSub && sub >= reg.bbbFromSub) desc = '血腦屏障 (BBB) 光膜護場：請用 Ceftriaxone／Meropenem／Cefepime／Linezolid 穿透！';

      ROOMS[roomId] = {
        id: roomId,
        regionId: reg.id,
        subId: sub,
        archetype: arch.archetype,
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
        benchSeatY: benchX ? 0.54 : 0,
        shopX,
        lymphId,
        solids: arch.solids,
        gaps: arch.gaps,
        platforms: arch.platforms,
        decor: arch.decor,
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

  // Resolve dynamic spawnX for left exits (arriving smoothly near the right archway of previous room)
  Object.values(ROOMS).forEach(r => {
    r.exits.forEach(ex => {
      if (ex.side === 'left' && ex.spawnX == null && ROOMS[ex.target]) {
        ex.spawnX = ROOMS[ex.target].width - 4.8;
      }
    });
  });

  // ---------------------------------------------------------------------------
  // 6. 解剖跨區立體捷徑（垂直升降通道：讓世界如 Ender Lilies 般上下連通）
  // ---------------------------------------------------------------------------
  const SHORTCUTS = [
    // 2-3 聲門氣流斷橋 ↓↔↑ 5-1 主動脈大迴廊
    { from: 9,  fromSide: 'down', fromX: 41, fromY: 1.8, to: 25, toSide: 'up', toX: 34, toY: 2.6, toLabel: '↓ 捷徑：5-1 主動脈大迴廊', backLabel: '↑ 捷徑：2-3 聲門氣流斷橋' },
    // 4-3 蛛網膜深淵斷橋 ↓↔↑ 7-1 腎皮質瀑布中庭
    { from: 21, fromSide: 'down', fromX: 41, fromY: 1.8, to: 37, toSide: 'up', toX: 34, toY: 2.6, toLabel: '↓ 捷徑：7-1 腎皮質瀑布', backLabel: '↑ 捷徑：4-3 蛛網膜斷橋' },
    // 6-6 偽膜深窖大聖堂 ↓↔↑ 8-1 ICU 深淵前哨
    { from: 36, fromSide: 'down', fromX: 54, fromY: 0.0, to: 43, toSide: 'up', toX: 34, toY: 2.6, toLabel: '↓ 捷徑：8-1 ICU 深淵前哨', backLabel: '↑ 捷徑：6-6 偽膜深窖聖堂' }
  ];

  SHORTCUTS.forEach(sc => {
    const rA = ROOMS[sc.from], rB = ROOMS[sc.to];
    if (!rA || !rB) return;
    rA.exits.push({ side: sc.fromSide, x: sc.fromX, y: sc.fromY, target: sc.to, spawnX: sc.toX, seamless: false, label: sc.toLabel });
    rB.exits.push({ side: sc.toSide, x: sc.toX, y: sc.toY, target: sc.from, spawnX: sc.fromX, seamless: false, label: sc.backLabel });
    MAP_CONNECTIONS.push([sc.from, sc.to]);
  });

  const ROOM_OVERRIDES = {};
  Object.keys(ROOM_OVERRIDES).forEach(idStr => {
    const id = Number(idStr);
    if (ROOMS[id]) Object.assign(ROOMS[id], ROOM_OVERRIDES[id]);
  });

  global.REQUIEM_WORLD = {
    schemaVersion: 3,
    MAP_CANVAS_W,
    MAP_CANVAS_H,
    ORGAN_REGIONS,
    LYMPH_NODES,
    ROOMS,
    MAP_CONNECTIONS,
    ROOM_OVERRIDES
  };
})(typeof window !== 'undefined' ? window : globalThis);
