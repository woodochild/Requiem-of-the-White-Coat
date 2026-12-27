// =============================================================================
// 《白袍鎮魂曲：抗菌譜探險》 模組二 v5：單一立體一體化無縫大世界 (data_world.js)
// ・徹底消除「切房間／換區黑屏」：全 8 大器官無縫融合為【同一張 450×68 立體連續大世界】！
//     上層高空 (Y=+26)：四・腦部血腦屏障尖塔
//     二層高塔 (Y=+13)：二・上呼吸道迴廊 ──▶ 三・肺部高塔
//     中層聖殿 (Y=  0)：一・表皮藥局聖殿 ──▶ 五・心臟主動脈迴廊
//     地下深窖 (Y=-12)：六・胃腸道深窖   ──▶ 七・腎臟地下水道
//     最底深淵 (Y=-24)：八・ICU 終焉深淵
// ・角色走入不同器官時背景壁畫、霧氣、月光與粒子平滑 Crossfade 漸變，全程一氣呵成！
// ・內建《Ender Lilies》一體化網狀地圖（未收集完＝幽藍、100% 探索完成＝閃亮金色、未探通道紅點）
// =============================================================================
(function (global) {
  'use strict';

  const MAP_CANVAS_W = 1040;
  const MAP_CANVAS_H = 540;

  // ---------------------------------------------------------------------------
  // 1. 八大隱藏臨床聖物（永久探索與戰鬥被動強化）
  // ---------------------------------------------------------------------------
  const RELICS = {
    lily_plume: {
      id: 'lily_plume', regionId: 1, icon: '🤍', name: '白百合羽飾',
      effect: '跳躍力 +14%・空中滯空更輕盈',
      desc: '藏於表皮聖殿暗壁後的純白百合飾羽，令白袍藥師步伐如羽翼般輕靈。'
    },
    alveolar_mask: {
      id: 'alveolar_mask', regionId: 2, icon: '🫧', name: '肺泡氧氣面罩',
      effect: '水下氧氣消耗 -65%・水下泳速 +28%',
      desc: '上呼吸道氣流風道頂端遺留的銀製呼吸面罩，可在深水暗窟從容潛泳。'
    },
    silver_steth: {
      id: 'silver_steth', regionId: 3, icon: '🩺', name: '銀質共振聽診器',
      effect: '完美格擋回復 +16 HP 與 +25 金幣',
      desc: '能聽見細微病原脈動的聖殿聽診器，將危機化為治癒與回報。'
    },
    bbb_key: {
      id: 'bbb_key', regionId: 4, icon: '🔮', name: '星界血腦鑰匙',
      effect: '所有精靈冷卻時間 -14%',
      desc: '雕琢著腦膜星紋的結晶鑰匙，讓抗生素精靈的召喚迴響更迅速。'
    },
    cardiac_crest: {
      id: 'cardiac_crest', regionId: 5, icon: '💓', name: '金脈節律心符',
      effect: '最大生命 +35・基礎防禦 +4',
      desc: '隨主動脈微光律動的黃金聖徽，賜予堅實的生命守護。'
    },
    sterile_gloves: {
      id: 'sterile_gloves', regionId: 6, icon: '🧤', name: '無菌抗酸護手',
      effect: '基礎攻擊 +5・菌群失調反傷減半',
      desc: '浸潤聖潔藥露的修道護手，抵禦深窖消化液與厭氧毒霧侵蝕。'
    },
    nephron_dew: {
      id: 'nephron_dew', regionId: 7, icon: '💧', name: '腎元純化露滴',
      effect: '藥丸攜帶上限 +2・單顆回復量 +20%',
      desc: '腎盂清泉凝結的永恆露滴，大幅增強續航與腎臟負擔耐受。'
    },
    requiem_seal: {
      id: 'requiem_seal', regionId: 8, icon: '👑', name: '白袍鎮魂聖徽',
      effect: '全傷害 +18%・Combo 增傷上限提升至 +36%',
      desc: '白袍大藥師世代相傳的最終鎮魂徽章，喚醒所有精靈的極致共鳴。'
    }
  };

  // ---------------------------------------------------------------------------
  // 2. 八大器官生態主題定義（平滑 Crossfade 用）
  // ---------------------------------------------------------------------------
  const ORGAN_REGIONS = [
    { id: 1, key: 'skin',  name: '一・表皮藥局聖殿',   short: '表皮聖殿', color: '#38bdf8', tint: 0x38bdf8, fog: 0x0b1526, lymphId: 'lymph_skin'  },
    { id: 2, key: 'uri',   name: '二・上呼吸道迴廊',   short: '上呼吸道', color: '#2dd4bf', tint: 0x2dd4bf, fog: 0x091a1d, lymphId: 'lymph_uri'   },
    { id: 3, key: 'lung',  name: '三・肺部高塔',       short: '肺部高塔', color: '#60a5fa', tint: 0x60a5fa, fog: 0x0a1428, lymphId: 'lymph_lung', surfactantZone: true },
    { id: 4, key: 'cns',   name: '四・腦部血腦尖塔',   short: '腦部尖塔', color: '#818cf8', tint: 0x818cf8, fog: 0x0d102b, lymphId: 'lymph_cns',  bbbZone: true },
    { id: 5, key: 'heart', name: '五・心臟主動脈迴廊', short: '心臟血脈', color: '#fbbf24', tint: 0xfbbf24, fog: 0x1a1014, lymphId: 'lymph_heart' },
    { id: 6, key: 'gi',    name: '六・胃腸道深窖',     short: '胃腸深窖', color: '#a855f7', tint: 0xa855f7, fog: 0x130b1f, lymphId: 'lymph_gi'    },
    { id: 7, key: 'renal', name: '七・腎臟地下水道',   short: '腎臟水道', color: '#34d399', tint: 0x34d399, fog: 0x071a16, lymphId: 'lymph_renal' },
    { id: 8, key: 'icu',   name: '八・ICU 終焉深淵',   short: 'ICU 深淵', color: '#f43f5e', tint: 0xf43f5e, fog: 0x180710, lymphId: 'lymph_icu'   }
  ];

  // ---------------------------------------------------------------------------
  // 3. 16 個有機連通的世界區塊（定義平滑生態切換、地名浮現與《Ender Lilies》藍轉金地圖！）
  //    所有區塊都在同一張 2D (X=0..440, Y=-26..+40) 連通大世界內！
  // ---------------------------------------------------------------------------
  const WORLD_ZONES = [
    // --- 中層 (Y = -2 .. +11.5): 表皮聖殿 → 心臟主動脈 ---
    { id: 'z_skin_hub',    regionId: 1, name: '祈禱藥局中庭',     x1: 0,   x2: 64,  y1: -2,  y2: 11.5, mx: 40,  my: 214, mw: 120, mh: 52, links: ['z_skin_clst'] },
    { id: 'z_skin_clst',   regionId: 1, name: '角質石階與水井',   x1: 64,  x2: 145, y1: -2,  y2: 11.5, mx: 170, my: 214, mw: 145, mh: 52, links: ['z_skin_hub', 'z_skin_boss', 'z_uri_west', 'z_gi_west'] },
    { id: 'z_skin_boss',   regionId: 1, name: '膿瘍領主大聖堂',   x1: 145, x2: 205, y1: -2,  y2: 11.5, mx: 325, my: 214, mw: 115, mh: 52, links: ['z_skin_clst', 'z_heart_hall'] },
    { id: 'z_heart_hall',  regionId: 5, name: '主動脈金階迴廊',   x1: 205, x2: 325, y1: -2,  y2: 11.5, mx: 450, my: 214, mw: 195, mh: 52, links: ['z_skin_boss', 'z_heart_boss', 'z_lung_east', 'z_renal_main'] },
    { id: 'z_heart_boss',  regionId: 5, name: '抗藥審判大心室',   x1: 325, x2: 430, y1: -2,  y2: 11.5, mx: 655, my: 214, mw: 150, mh: 52, links: ['z_heart_hall'] },

    // --- 二層高塔 (Y = +11.5 .. +24.5): 上呼吸道 → 肺部高塔 ---
    { id: 'z_uri_west',    regionId: 2, name: '鼻腔氣流迴廊',     x1: 72,  x2: 165, y1: 11.5, y2: 24.5, mx: 170, my: 132, mw: 155, mh: 52, links: ['z_skin_clst', 'z_uri_boss'] },
    { id: 'z_uri_boss',    regionId: 2, name: '產酶巨蛾尖塔',     x1: 165, x2: 235, y1: 11.5, y2: 24.5, mx: 335, my: 132, mw: 120, mh: 52, links: ['z_uri_west', 'z_lung_west', 'z_cns_west'] },
    { id: 'z_lung_west',   regionId: 3, name: '支氣管風道廳',     x1: 235, x2: 330, y1: 11.5, y2: 24.5, mx: 465, my: 132, mw: 155, mh: 52, links: ['z_uri_boss', 'z_lung_east'] },
    { id: 'z_lung_east',   regionId: 3, name: '毒霧肺泡大聖堂',   x1: 330, x2: 430, y1: 11.5, y2: 24.5, mx: 630, my: 132, mw: 155, mh: 52, links: ['z_lung_west', 'z_heart_hall'] },

    // --- 最上層星界 (Y = +24.5 .. +42): 腦部血腦屏障尖塔 ---
    { id: 'z_cns_west',    regionId: 4, name: '硬腦膜星界長橋',   x1: 175, x2: 295, y1: 24.5, y2: 42,   mx: 335, my: 46,  mw: 190, mh: 54, links: ['z_uri_boss', 'z_cns_boss'] },
    { id: 'z_cns_boss',    regionId: 4, name: '腦膜聖潔大聖堂',   x1: 295, x2: 410, y1: 24.5, y2: 42,   mx: 535, my: 46,  mw: 175, mh: 54, links: ['z_cns_west'] },

    // --- 地下深窖 (Y = -14.5 .. -2): 胃腸道深窖 → 腎臟地下水道 ---
    { id: 'z_gi_west',     regionId: 6, name: '胃幽門水窟密廊',   x1: 60,  x2: 170, y1: -14.5, y2: -2,  mx: 150, my: 296, mw: 165, mh: 52, links: ['z_skin_clst', 'z_gi_boss'] },
    { id: 'z_gi_boss',     regionId: 6, name: '偽膜深窖大聖堂',   x1: 170, x2: 248, y1: -14.5, y2: -2,  mx: 325, my: 296, mw: 130, mh: 52, links: ['z_gi_west', 'z_renal_main'] },
    { id: 'z_renal_main',  regionId: 7, name: '腎盂清泉潛泳渠',   x1: 248, x2: 350, y1: -14.5, y2: -2,  mx: 465, my: 296, mw: 170, mh: 52, links: ['z_gi_boss', 'z_heart_hall', 'z_renal_boss'] },
    { id: 'z_renal_boss',  regionId: 7, name: '腎盂濾網大聖堂',   x1: 350, x2: 430, y1: -14.5, y2: -2,  mx: 645, my: 296, mw: 150, mh: 52, links: ['z_renal_main', 'z_icu_abyss'] },

    // --- 最底層深淵 (Y = -28 .. -14.5): ICU 終焉深淵 ---
    { id: 'z_icu_abyss',   regionId: 8, name: 'ICU 終焉審判深淵', x1: 215, x2: 430, y1: -28,  y2: -14.5, mx: 465, my: 378, mw: 330, mh: 56, links: ['z_renal_boss'] }
  ];

  // ---------------------------------------------------------------------------
  // 4. 八座區域淋巴傳送節點（坐落於一體化大世界的真實 (x, y) 座標，無縫跨層傳送！）
  // ---------------------------------------------------------------------------
  const LYMPH_NODES = {
    lymph_skin:  { id: 'lymph_skin',  regionId: 1, roomId: 1, x: 8.5,   y: 0,   name: '表皮腋下淋巴結',   desc: '中層・祈禱藥局聖殿起點',   mapX: 64,  mapY: 240 },
    lymph_uri:   { id: 'lymph_uri',   regionId: 2, roomId: 1, x: 88.0,  y: 13,  name: '頸部深層淋巴結',   desc: '二層・上呼吸道氣流迴廊',   mapX: 196, mapY: 158 },
    lymph_lung:  { id: 'lymph_lung',  regionId: 3, roomId: 1, x: 248.0, y: 13,  name: '肺門支氣管淋巴結', desc: '二層・肺部高塔支氣管廳',   mapX: 492, mapY: 158 },
    lymph_cns:   { id: 'lymph_cns',   regionId: 4, roomId: 1, x: 192.0, y: 26,  name: '枕下腦膜淋巴通道', desc: '最高層・血腦屏障星界尖塔', mapX: 364, mapY: 73  },
    lymph_heart: { id: 'lymph_heart', regionId: 5, roomId: 1, x: 216.0, y: 0,   name: '縱膈心包淋巴結',   desc: '中層東側・主動脈金階迴廊', mapX: 478, mapY: 240 },
    lymph_gi:    { id: 'lymph_gi',    regionId: 6, roomId: 1, x: 76.0,  y: -12, name: '腸繫膜深窖淋巴結', desc: '地下層・胃腸道深窖入口',   mapX: 178, mapY: 322 },
    lymph_renal: { id: 'lymph_renal', regionId: 7, roomId: 1, x: 260.0, y: -12, name: '腹膜後腎門淋巴結', desc: '地下東側・腎臟地下水道',   mapX: 492, mapY: 322 },
    lymph_icu:   { id: 'lymph_icu',   regionId: 8, roomId: 1, x: 232.0, y: -24, name: '終焉核心淋巴聖壇', desc: '最底深淵・ICU 終焉前哨',   mapX: 492, mapY: 406 }
  };

  // ---------------------------------------------------------------------------
  // 5. 單一立體大世界完整地形（多層實體橋面 decks + 起伏石台 solids + 浮空石階 platforms + 水窟 + 風道）
  // ---------------------------------------------------------------------------
  // Every deck is a real thick cobblestone walkway at elevation `y` spanning [x1..x2]!
  // Openings between decks are REAL vertical shafts, flooded diving wells, or updraft chimneys!
  const decks = [
    // === TIER 0 (Middle Level, Y = 0): Skin Sanctuary (0..205) -> Heart Corridor (205..430) ===
    { x1: -20, x2: 122, y: 0, regionId: 1 }, // Sanctuary + Cloister up to Flooded Diving Well (122..140)
    { x1: 140, x2: 314, y: 0, regionId: 1 }, // CA-MRSA Cathedral -> Seamless into Heart Corridor up to Shaft (314..326)
    { x1: 326, x2: 455, y: 0, regionId: 5 }, // Heart Gauntlet -> MRSA Grand Heart Chamber

    // === TIER +1 (Upper Tower Level, Y = +13): Upper Airway (72..235) -> Lung Tower (235..430) ===
    // Opening at 95..106 for the Updraft Wind Chimney rising from Skin Cloister!
    // Opening at 208..218 for the Sky Wind Chimney rising to CNS Brain Spire!
    // Opening at 332..344 connecting Lung Tower back down to Heart Corridor!
    { x1: 70,  x2: 95,  y: 13, regionId: 2 },
    { x1: 106, x2: 208, y: 13, regionId: 2 },
    { x1: 218, x2: 332, y: 13, regionId: 3 },
    { x1: 344, x2: 440, y: 13, regionId: 3 },

    // === TIER +2 (Sky Spire Level, Y = +26): CNS Blood-Brain Barrier Spire (175..415) ===
    // Opening at 208..218 receives the rising Sky Wind Chimney from Upper Airway!
    { x1: 172, x2: 208, y: 26, regionId: 4 },
    { x1: 218, x2: 420, y: 26, regionId: 4 },

    // === TIER -1 (Underground Level, Y = -12): GI Sunken Crypt (60..248) -> Renal Aqueduct (248..430) ===
    // Flooded Basin opening in Renal Aqueduct at 282..308 (swimmable down to -16.2!)
    // Abyssal Descent Shaft at 366..378 dropping straight into ICU Abyss (Y = -24)!
    { x1: 58,  x2: 142, y: -12, regionId: 6 },
    { x1: 142, x2: 282, y: -12, regionId: 6 },
    { x1: 308, x2: 366, y: -12, regionId: 7 },
    { x1: 378, x2: 438, y: -12, regionId: 7 },

    // === TIER -2 (Deepest Abyss, Y = -24): ICU Final Abyss (215..438) ===
    { x1: 212, x2: 445, y: -24, regionId: 8 }
  ];

  // Solid multi-elevation stone terraces (each terrace sits cleanly on baseY -> baseY + h!)
  const solids = [
    // Middle Tier (Y = 0)
    { x: 46,  w: 11, h: 1.5, baseY: 0, regionId: 1 },
    { x: 66,  w: 12, h: 2.6, baseY: 0, regionId: 1 },
    { x: 84,  w: 10, h: 1.6, baseY: 0, regionId: 1 },
    { x: 150, w: 9,  h: 1.4, baseY: 0, regionId: 1 },
    { x: 242, w: 12, h: 2.0, baseY: 0, regionId: 5 },
    { x: 266, w: 14, h: 3.2, baseY: 0, regionId: 5 },
    { x: 294, w: 10, h: 1.6, baseY: 0, regionId: 5 },
    { x: 356, w: 10, h: 1.8, baseY: 0, regionId: 5 },

    // Upper Tier (Y = +13)
    { x: 132, w: 12, h: 1.8, baseY: 13, regionId: 2 },
    { x: 154, w: 10, h: 2.8, baseY: 13, regionId: 2 },
    { x: 268, w: 12, h: 2.2, baseY: 13, regionId: 3 },
    { x: 296, w: 12, h: 3.0, baseY: 13, regionId: 3 },

    // Sky Tier (Y = +26)
    { x: 248, w: 12, h: 2.0, baseY: 26, regionId: 4 },
    { x: 278, w: 12, h: 3.2, baseY: 26, regionId: 4 },

    // Underground Tier (Y = -12)
    { x: 108, w: 12, h: 1.8, baseY: -12, regionId: 6 },
    { x: 168, w: 12, h: 2.2, baseY: -12, regionId: 6 },
    { x: 334, w: 10, h: 1.8, baseY: -12, regionId: 7 },

    // Abyss Tier (Y = -24)
    { x: 264, w: 12, h: 1.8, baseY: -24, regionId: 8 },
    { x: 318, w: 12, h: 2.2, baseY: -24, regionId: 8 }
  ];

  // Floating mossy stone platforms (multi-route vertical climbs & boss arena perches!)
  const platforms = [
    // Middle Tier (Y = 0..10)
    { x: 34,  y: 2.8,  w: 6.5 },
    { x: 56,  y: 5.0,  w: 8.0 },
    { x: 76,  y: 6.4,  w: 9.0 }, // Secret alcove ledge in Skin Cloister!
    { x: 128, y: 2.4,  w: 5.5 }, // Stepping stone over the Flooded Diving Well!
    { x: 136, y: 3.6,  w: 5.0 },
    { x: 168, y: 3.2,  w: 7.5 }, // CA-MRSA arena perch
    { x: 184, y: 4.8,  w: 8.5 },
    { x: 254, y: 5.4,  w: 8.5 }, // Heart high-road
    { x: 280, y: 6.6,  w: 9.0 }, // Daptomycin shrine platform!
    { x: 374, y: 3.2,  w: 7.5 }, // MRSA arena perches
    { x: 392, y: 5.0,  w: 8.5 },

    // Upper Tier (Y = 13..24)
    { x: 101, y: 16.5, w: 7.5 }, // Landing perch atop Skin->URI Updraft!
    { x: 122, y: 17.8, w: 8.0 }, // Azithromycin shrine!
    { x: 146, y: 19.6, w: 8.5 }, // Alveolar Mask Relic sky alcove!
    { x: 188, y: 16.8, w: 8.0 }, // HIB Boss arena
    { x: 282, y: 18.2, w: 8.5 }, // Cefepime shrine!
    { x: 310, y: 19.2, w: 8.5 }, // Tazocin shrine!
    { x: 376, y: 16.6, w: 8.0 }, // Pseudomonas arena

    // Sky Tier (Y = 26..37)
    { x: 213, y: 29.2, w: 7.5 }, // Landing perch atop URI->CNS Sky Chimney!
    { x: 262, y: 31.4, w: 9.0 }, // Ceftriaxone shrine!
    { x: 290, y: 32.8, w: 8.5 }, // BBB Key Relic alcove!
    { x: 348, y: 29.6, w: 8.5 }, // Meningo Boss arena

    // Underground Tier (Y = -12..-2)
    { x: 131, y: -6.0, w: 7.5 }, // Mid-well underwater rest stone!
    { x: 122, y: -8.2, w: 8.0 }, // Metronidazole shrine!
    { x: 154, y: -7.5, w: 8.0 }, // Fluconazole shrine!
    { x: 204, y: -8.6, w: 8.0 }, // C.diff Boss arena
    { x: 295, y: -9.0, w: 6.5 }, // Stepping stone over Renal Deep Pool
    { x: 320, y: -7.2, w: 8.5 }, // Meropenem Seraph shrine!
    { x: 394, y: -8.6, w: 8.0 }, // ESBL Boss arena

    // Deepest Abyss Tier (Y = -24..-14)
    { x: 372, y: -18.5, w: 6.5 }, // Shaft descent ledge
    { x: 256, y: -19.5, w: 8.5 }, // Linezolid shrine!
    { x: 342, y: -19.2, w: 8.5 }, // Colistin shrine!
    { x: 386, y: -20.5, w: 8.5 }  // CRAB Final Boss arena
  ];

  // Swimmable Underwater Basins & Flooded Diving Wells (Connects tiers seamlessly!)
  const waterZones = [
    // 1) Flooded Aqueduct Well connecting Skin Sanctuary (Y=0) straight down into GI Crypt (Y=-12)!
    { id: 'w_skin_gi_well', x1: 121.8, x2: 140.2, surfaceY: -0.35, bottomY: -12.0, tint: 0x0ea5e9, label: '表皮→胃腸深潛水井' },
    // 2) GI Sunken Digestive Pool (inside GI Crypt at Y=-12..-16.2)
    { id: 'w_gi_pool',      x1: 142.0, x2: 162.0, surfaceY: -12.35, bottomY: -15.8, tint: 0x8b5cf6, label: '消化液幽暗潛池' },
    // 3) Renal Deep Crystal Aqueduct (inside Renal at Y=-12..-16.4, hiding Nephron Dew Relic!)
    { id: 'w_renal_deep',   x1: 281.8, x2: 308.2, surfaceY: -12.35, bottomY: -16.4, tint: 0x10b981, label: '腎盂清泉深水窟' }
  ];

  // Glowing Vertical Updraft Air Chimneys & Horizontal Tailwind Tunnels (Seamless vertical travel between tiers!)
  const windZones = [
    // 1) Main Sanctuary -> Upper Airway Updraft Chimney (X=96..105, Y=-0.5..+17.5!)
    { id: 'wind_skin_uri',   x1: 96.0,  x2: 105.0, y1: -0.5,  y2: 17.8, vx: 0,    vy: 16.5, tint: 0x38bdf8, label: '上升氣流豎井（通往二層上呼吸道）' },
    // 2) Upper Airway -> CNS Sky Spire Chimney (X=209..217, Y=+12.5..+30.5!)
    { id: 'wind_uri_cns',    x1: 209.0, x2: 217.5, y1: 12.5,  y2: 30.8, vx: 0,    vy: 16.8, tint: 0x818cf8, label: '星界上升風柱（通往最高層腦部尖塔）' },
    // 3) Heart <-> Lung Vertical Air Shaft (X=333..343, Y=-0.5..+17.0!)
    { id: 'wind_heart_lung', x1: 333.5, x2: 343.0, y1: -0.5,  y2: 17.2, vx: 0,    vy: 16.2, tint: 0x60a5fa, label: '肺門通氣豎井（連通心臟與肺部高塔）' },
    // 4) Renal -> Heart Return Updraft Shaft (X=315..325, Y=-12.5..+3.5!)
    { id: 'wind_renal_hrt',  x1: 315.0, x2: 325.0, y1: -12.5, y2: 3.6,  vx: 0,    vy: 16.2, tint: 0x34d399, label: '主動脈回流氣井（返回中層心臟迴廊）' },
    // 5) ICU Abyss -> Renal Return Updraft Shaft (X=367..377, Y=-24.5..-9.0!)
    { id: 'wind_icu_renal',  x1: 367.0, x2: 377.0, y1: -24.5, y2: -8.8, vx: 0,    vy: 16.5, tint: 0xf43f5e, label: '深淵上升氣井（返回地下腎臟水道）' },
    // 6) Horizontal Tailwind across Upper Airway!
    { id: 'wind_uri_jet',    x1: 112.0, x2: 158.0, y1: 17.0,  y2: 20.5, vx: 11.5, vy: 1.5,  tint: 0x2dd4bf, label: '支氣管高空順風道' }
  ];

  // Breakable Cracked Secret Biofilm Walls (Attack 3x or 1 Down-Air Plunge to shatter!)
  const secretWalls = [
    { id: 'sw_skin',  x: 71.5,  y: 4.6,   w: 1.5, h: 3.4, hp: 3, maxHp: 3, tint: 0x38bdf8 },
    { id: 'sw_uri',   x: 141.0, y: 17.8,  w: 1.5, h: 3.4, hp: 3, maxHp: 3, tint: 0x2dd4bf },
    { id: 'sw_lung',  x: 298.0, y: 16.0,  w: 1.5, h: 3.4, hp: 3, maxHp: 3, tint: 0x60a5fa },
    { id: 'sw_cns',   x: 285.0, y: 29.2,  w: 1.5, h: 3.4, hp: 3, maxHp: 3, tint: 0x818cf8 },
    { id: 'sw_heart', x: 260.0, y: 3.2,   w: 1.5, h: 3.4, hp: 3, maxHp: 3, tint: 0xfbbf24 },
    { id: 'sw_gi',    x: 112.0, y: -10.2, w: 1.5, h: 3.4, hp: 3, maxHp: 3, tint: 0xa855f7 },
    { id: 'sw_icu',   x: 312.0, y: -21.8, w: 1.5, h: 3.4, hp: 3, maxHp: 3, tint: 0xf43f5e }
  ];

  // One-Way Shortcut Levers & Iron Portcullis Gates
  const levers = [
    { id: 'lv_skin_heart', x: 222, y: 0,   gateX: 204, gateY: 0,   gateH: 4.0, label: '開啟表皮↔心臟捷徑鐵閘' },
    { id: 'lv_uri_lung',   x: 242, y: 13,  gateX: 232, gateY: 13,  gateH: 4.0, label: '開啟上呼吸道↔肺部捷徑鐵閘' },
    { id: 'lv_gi_renal',   x: 254, y: -12, gateX: 244, gateY: -12, gateH: 4.0, label: '開啟胃腸↔腎臟捷徑鐵閘' }
  ];

  // 8 Respite Benches (1 per Organ right near each Lymph Node / Sanctuary!)
  const benches = [
    { x: 16.5,  y: 0,   seatY: 0.54 },
    { x: 80.0,  y: 13,  seatY: 13.54 },
    { x: 256.0, y: 13,  seatY: 13.54 },
    { x: 184.0, y: 26,  seatY: 26.54 },
    { x: 224.0, y: 0,   seatY: 0.54 },
    { x: 68.0,  y: -12, seatY: -11.46 },
    { x: 268.0, y: -12, seatY: -11.46 },
    { x: 240.0, y: -24, seatY: -23.46 }
  ];

  // 4 Apothecary Shops spread across the unified world!
  const shops = [
    { x: 25.0,  y: 0 },
    { x: 264.0, y: 13 },
    { x: 232.0, y: 0 },
    { x: 276.0, y: -12 }
  ];

  // All 14 Unlockable Antibiotic Spirit Shrines placed organically along exploration routes!
  const pickups = [
    { x: 56,  y: 5.8,   drugId: 'augmentin',     label: '聖盾雙生騎士 (Augmentin)' },
    { x: 112, y: 1.0,   drugId: 'doxycycline',   label: '琥珀獵人 (Doxycycline)' },
    { x: 122, y: 18.6,  drugId: 'azithromycin',  label: '星塵弓靈 (Azithromycin)' },
    { x: 170, y: 14.0,  drugId: 'levofloxacin',  label: '疾風刺客 (Levofloxacin)' },
    { x: 282, y: 19.0,  drugId: 'cefepime',      label: '蒼藍長槍騎士 (Cefepime)' },
    { x: 310, y: 20.0,  drugId: 'tazocin',       label: '銀翼劍舞者 (Tazocin)' },
    { x: 262, y: 32.2,  drugId: 'ceftriaxone',   label: '蒼穹光槍姬 (Ceftriaxone)' },
    { x: 254, y: 6.2,   drugId: 'vancomycin',    label: '金珀聖錘守護者 (Vancomycin)' },
    { x: 280, y: 7.4,   drugId: 'daptomycin',    label: '雷霆光鞭使 (Daptomycin)' },
    { x: 122, y: -7.4,  drugId: 'metronidazole', label: '幽紫提燈修女 (Metronidazole)' },
    { x: 154, y: -6.7,  drugId: 'fluconazole',   label: '翡翠聖杯修女 (Fluconazole)' },
    { x: 320, y: -6.4,  drugId: 'meropenem',     label: '白金熾天使 (Meropenem)' },
    { x: 256, y: -18.7, drugId: 'linezolid',     label: '赤紅星火法師 (Linezolid)' },
    { x: 342, y: -18.4, drugId: 'colistin',      label: '禁忌黑荊棘魔女 (Colistin)' }
  ];

  // All 8 Permanent Clinical Relics + 12 Hidden Chests & Lore Shards (20 Secrets across the unified world!)
  const treasures = [
    // 8 Permanent Clinical Relics (hidden behind secret walls, underwater basins, & high wind perches!)
    { id: 'relic_lily_plume',     type: 'relic', relicId: 'lily_plume',     x: 77.5,  y: 6.4,   title: '🤍 臨床聖物：白百合羽飾',   desc: RELICS.lily_plume.effect },
    { id: 'relic_alveolar_mask',  type: 'relic', relicId: 'alveolar_mask',  x: 147.0, y: 19.6,  title: '🫧 臨床聖物：肺泡氧氣面罩', desc: RELICS.alveolar_mask.effect },
    { id: 'relic_silver_steth',   type: 'relic', relicId: 'silver_steth',   x: 303.0, y: 16.0,  title: '🩺 臨床聖物：銀質聽診器',   desc: RELICS.silver_steth.effect },
    { id: 'relic_bbb_key',        type: 'relic', relicId: 'bbb_key',        x: 291.0, y: 32.8,  title: '🔮 臨床聖物：星界血腦鑰匙', desc: RELICS.bbb_key.effect },
    { id: 'relic_cardiac_crest',  type: 'relic', relicId: 'cardiac_crest',  x: 266.0, y: 3.2,   title: '💓 臨床聖物：金脈節律心符', desc: RELICS.cardiac_crest.effect },
    { id: 'relic_sterile_gloves', type: 'relic', relicId: 'sterile_gloves', x: 117.0, y: -10.2, title: '🧤 臨床聖物：無菌抗酸護手', desc: RELICS.sterile_gloves.effect },
    { id: 'relic_nephron_dew',    type: 'relic', relicId: 'nephron_dew',    x: 295.0, y: -15.8, title: '💧 臨床聖物：腎元純化露滴', desc: RELICS.nephron_dew.effect },
    { id: 'relic_requiem_seal',   type: 'relic', relicId: 'requiem_seal',   x: 319.0, y: -21.8, title: '👑 臨床聖物：白袍鎮魂聖徽', desc: RELICS.requiem_seal.effect },

    // Hidden Treasure Chests & White-Lily Memory Shards
    { id: 'chest_skin_1',  type: 'chest', x: 131.0, y: -6.0,  coins: 90,  exp: 70,  title: '水井中段秘寶箱', desc: '深潛表皮水井發現的藥師古箱' },
    { id: 'lore_skin',     type: 'lore',  x: 46.0,  y: 1.5,   coins: 45,  exp: 60,  title: '白百合手記 I・一體聖殿', desc: '「向上是氣道與星界尖塔，向下是消化深窖與清泉水道——整座人體聖殿原為一體。」' },
    { id: 'chest_uri_1',   type: 'chest', x: 156.0, y: 15.8,  coins: 120, exp: 95,  title: '氣道風台聖匣',   desc: '藏於上呼吸道高台石階的秘寶' },
    { id: 'chest_lung_1',  type: 'chest', x: 268.0, y: 15.2,  coins: 145, exp: 110, title: '肺泡觀星寶箱',   desc: '支氣管霧幕間遺留的醫療物資箱' },
    { id: 'lore_cns',      type: 'lore',  x: 248.0, y: 28.0,  coins: 110, exp: 130, title: '白百合手記 IV・血腦星門', desc: '「唯有穿透血腦屏障之藥靈（CRO/FEP/MEM/LZD），方能在蒼穹聖堂發揮全力。」' },
    { id: 'chest_heart_1', type: 'chest', x: 294.0, y: 1.6,   coins: 165, exp: 130, title: '主動脈金匣',     desc: '瓣膜金階後方的黃金藥典箱' },
    { id: 'chest_gi_1',    type: 'chest', x: 152.0, y: -15.2, coins: 170, exp: 140, title: '深窖沉沒寶箱',   desc: '潛入消化液暗池打撈的封印聖匣' },
    { id: 'chest_renal_1', type: 'chest', x: 334.0, y: -10.2, coins: 195, exp: 160, title: '腎元濾網秘箱',   desc: '清泉暗渠東岸的精煉寶箱' },
    { id: 'lore_icu',      type: 'lore',  x: 264.0, y: -22.2, coins: 220, exp: 200, title: '白百合終章・白袍鎮魂曲', desc: '「從純白藥局一路走至深淵審判座，願所有失衡與抗藥皆重歸寧靜。」' }
  ];

  // Enemies & ALL 9 Bosses distributed cleanly across the unified 2D world!
  const enemies = [
    // Organ 1: Skin Sanctuary (Y = 0)
    { type: 'strep',    x: 47,  y: 1.5,  lv: 1 },
    { type: 'pyogenes', x: 66,  y: 2.6,  lv: 1 },
    { type: 'strep',    x: 84,  y: 1.6,  lv: 2 },
    { type: 'ecoli',    x: 112, y: 0,    lv: 2 },
    { type: 'ca_mrsa',  x: 178, y: 0,    lv: 3 }, // Boss 1!

    // Organ 2: Upper Airway (Y = +13)
    { type: 'haemo',    x: 118, y: 16.5, lv: 3 },
    { type: 'myco',     x: 146, y: 16.2, lv: 4 },
    { type: 'strep',    x: 154, y: 15.8, lv: 4 },
    { type: 'hib_boss', x: 194, y: 16.5, lv: 5 }, // Boss 2!

    // Organ 3: Lung Tower (Y = +13)
    { type: 'legion',   x: 268, y: 17.0, lv: 5 },
    { type: 'kleb',     x: 296, y: 16.0, lv: 6 },
    { type: 'tb',       x: 320, y: 13.0, lv: 6 },
    { type: 'pseudo',   x: 382, y: 16.5, lv: 7 }, // Boss 3!

    // Organ 4: CNS Brain Spire (Y = +26)
    { type: 'meningo',      x: 248, y: 28.0, lv: 7 },
    { type: 'kleb',         x: 278, y: 29.2, lv: 8 },
    { type: 'meningo_boss', x: 356, y: 26.0, lv: 9 }, // Boss 4!

    // Organ 5: Heart Corridor (Y = 0)
    { type: 'entero',   x: 242, y: 2.0,  lv: 9 },
    { type: 'pyogenes', x: 266, y: 3.2,  lv: 9 },
    { type: 'entero',   x: 294, y: 1.6,  lv: 10 },
    { type: 'mrsa',     x: 388, y: 0,    lv: 11 }, // Boss 5!

    // Organ 6: GI Sunken Crypt (Y = -12)
    { type: 'ecoli',    x: 108, y: -10.2, lv: 11 },
    { type: 'bact',     x: 168, y: -9.8,  lv: 11 },
    { type: 'candida',  x: 186, y: -8.4,  lv: 12 },
    { type: 'cdiff',    x: 214, y: -12.0, lv: 13 }, // Boss 6!

    // Organ 7: Renal Aqueduct (Y = -12)
    { type: 'ecoli',     x: 276, y: -12.0, lv: 13 },
    { type: 'esbl',      x: 334, y: -10.2, lv: 14 },
    { type: 'esbl_boss', x: 398, y: -12.0, lv: 15 }, // Boss 7!

    // Organ 8: ICU Abyss (Y = -24)
    { type: 'acineto',  x: 264, y: -22.2, lv: 15 },
    { type: 'vre',      x: 294, y: -24.0, lv: 16 }, // Boss 8 (Mid-Boss)!
    { type: 'esbl',     x: 344, y: -24.0, lv: 16 },
    { type: 'crab',     x: 396, y: -24.0, lv: 18 }  // Boss 9 (Final Boss)!
  ];

  // Environmental storytelling props across all 4 vertical tiers
  const decor = [
    // Middle Tier (Y = 0)
    { type: 'candelabra', x: 29, y: 0 }, { type: 'ruined_arch', x: 52, y: 0 },
    { type: 'candelabra', x: 84, y: 1.6 }, { type: 'crystal_cluster', x: 118, y: 0 },
    { type: 'ruined_arch', x: 178, y: 0 }, { type: 'candelabra', x: 242, y: 2.0 },
    { type: 'ruined_arch', x: 280, y: 0 }, { type: 'candelabra', x: 374, y: 0 },
    { type: 'fg_pillar', x: 40, y: 0 }, { type: 'fg_pillar', x: 156, y: 0 }, { type: 'fg_pillar', x: 306, y: 0 },
    // Upper Tier (Y = +13)
    { type: 'candelabra', x: 112, y: 13 }, { type: 'ruined_arch', x: 154, y: 13 },
    { type: 'crystal_cluster', x: 204, y: 13 }, { type: 'ruined_arch', x: 276, y: 13 },
    { type: 'candelabra', x: 368, y: 13 },
    // Sky Tier (Y = +26)
    { type: 'crystal_cluster', x: 226, y: 26 }, { type: 'ruined_arch', x: 268, y: 26 },
    { type: 'candelabra', x: 336, y: 26 }, { type: 'crystal_cluster', x: 376, y: 26 },
    // Underground Tier (Y = -12)
    { type: 'candelabra', x: 96, y: -12 }, { type: 'ruined_arch', x: 168, y: -12 },
    { type: 'crystal_cluster', x: 295, y: -16.2 }, { type: 'candelabra', x: 334, y: -10.2 },
    // Deepest Abyss (Y = -24)
    { type: 'candelabra', x: 256, y: -24 }, { type: 'ruined_arch', x: 320, y: -24 },
    { type: 'crystal_cluster', x: 382, y: -24 }
  ];

  // Helper: find which unified WORLD_ZONE contains point (x, y)
  function getZoneAt(x, y) {
    for (let i = 0; i < WORLD_ZONES.length; i++) {
      const z = WORLD_ZONES[i];
      if (x >= z.x1 && x <= z.x2 && y >= z.y1 && y <= z.y2) return z;
    }
    // Nearest fallback
    let best = WORLD_ZONES[0], bestD = Infinity;
    for (let i = 0; i < WORLD_ZONES.length; i++) {
      const z = WORLD_ZONES[i];
      const cx = (z.x1 + z.x2) * 0.5, cy = (z.y1 + z.y2) * 0.5;
      const d = Math.hypot(x - cx, (y - cy) * 3.0);
      if (d < bestD) { bestD = d; best = z; }
    }
    return best;
  }

  // ONE SINGLE UNIFIED WORLD OBJECT (`ROOMS[1]`)!
  const ROOMS = {
    1: {
      id: 1,
      regionId: 1,
      subId: 1,
      archetype: 'unified',
      name: '白袍聖殿・一體化八大器官世界',
      short: '1. 祈禱藥局中庭',
      desc: '單一無縫立體大世界：向右直通心臟主動脈、乘氣流直上氣道與腦部尖塔、深潛水井直達胃腸腎臟與 ICU 深淵！',
      width: 445,
      minY: -26,
      maxY: 42,
      tint: 0x38bdf8,
      fog: 0x0b1526,
      isBossRoom: false,
      surfactantZone: false,
      bbbShield: false,
      benchX: benches[0].x,
      benchSeatY: benches[0].seatY,
      benches,
      shops,
      shopX: shops[0].x,
      lymphId: 'lymph_skin',
      lymphNodes: Object.values(LYMPH_NODES),
      worldZones: WORLD_ZONES,
      decks,
      solids,
      gaps: [], // Handled natively by decks!
      platforms,
      waterZones,
      windZones,
      secretWalls,
      levers,
      treasures,
      decor,
      exits: [], // Zero room-loading portals! Everything is ONE continuous world!
      pickups,
      enemies,
      mapRect: { x: 40, y: 40, w: 960, h: 460 }
    }
  };

  // Connections between zones for the unified Ender Lilies node-graph map
  const MAP_CONNECTIONS = [];
  const seenPairs = new Set();
  WORLD_ZONES.forEach(z => {
    (z.links || []).forEach(tid => {
      const key = [z.id, tid].sort().join('|');
      if (!seenPairs.has(key)) {
        seenPairs.add(key);
        MAP_CONNECTIONS.push([z.id, tid]);
      }
    });
  });

  global.REQUIEM_WORLD = {
    schemaVersion: 5,
    MAP_CANVAS_W,
    MAP_CANVAS_H,
    RELICS,
    ORGAN_REGIONS,
    WORLD_ZONES,
    LYMPH_NODES,
    ROOMS,
    MAP_CONNECTIONS,
    getZoneAt,
    ROOM_OVERRIDES: {}
  };
})(typeof window !== 'undefined' ? window : globalThis);
