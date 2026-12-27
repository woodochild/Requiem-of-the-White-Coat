// =============================================================================
// 《白袍鎮魂曲：抗菌譜探險》 模組二 v6：深度立體類銀河惡魔城一體化大世界 (data_world.js)
// ・徹底告別「平地＋隨便擺石頭」：打造真正《Ender Lilies / Hollow Knight》等級的 20 區塊立體迷宮！
// ・五大互連建築迴路與機關設計：
//   1. 【閣樓迴路】祈禱聖殿上方閣樓 (+6.8m) 藏有白百合聖物與鐵閘捷徑，須從東側風井繞上二樓破牆下墜開啟！
//   2. 【水底氣室密窟】潛入表皮水井可沿石拱下潛左轉進入隱藏乾燥密室 (-6.8m)，內有精靈與彈跳孢子捷徑！
//   3. 【崩塌古橋＋彈跳肺泡墊＋腐蝕酸池】胃腸深窖、腎臟水道與心臟雙層迴廊考驗跳躍、衝刺與落點節奏！
//   4. 【雙層心臟大廳】主動脈分為上層吊燈棧道 (+6.5m) 與下層石廊 (0m)，可自由選擇路線或繞背開閘！
//   5. 【深淵中段密窟】自腎臟直墜 ICU 深淵 (-24m) 途中可空中衝刺切入隱藏中繼秘窟 (-18m) 開啟回程上升氣流！
// ・20 個有機連通區塊完整映射於《Ender Lilies》藍轉金世界地圖（未收集完＝幽藍、100%清空＝閃金、未探通道＝紅點）
// =============================================================================
(function (global) {
  'use strict';

  const MAP_CANVAS_W = 960;
  const MAP_CANVAS_H = 540;

  // ---------------------------------------------------------------------------
  // 1. 八大隱藏臨床聖物（永久探索與戰鬥被動強化）
  // ---------------------------------------------------------------------------
  const RELICS = {
    lily_plume: {
      id: 'lily_plume', regionId: 1, icon: '🤍', name: '白百合羽飾',
      effect: '跳躍力 +14%・空中滯空更輕盈',
      desc: '藏於祈禱藥局上方秘密閣樓的純白百合飾羽，須繞經氣道破壁垂降方可取得。'
    },
    alveolar_mask: {
      id: 'alveolar_mask', regionId: 2, icon: '🫧', name: '肺泡氧氣面罩',
      effect: '水下氧氣消耗 -65%・水下泳速 +28%',
      desc: '上呼吸道高空鐘塔風道頂端遺留的銀製呼吸面罩，可在深水暗窟從容潛泳。'
    },
    silver_steth: {
      id: 'silver_steth', regionId: 3, icon: '🩺', name: '銀質共振聽診器',
      effect: '完美格擋回復 +16 HP 與 +25 金幣',
      desc: '能聽見細微病原脈動的聖殿聽診器，將危機化為治癒與回報。'
    },
    bbb_key: {
      id: 'bbb_key', regionId: 4, icon: '🔮', name: '星界血腦鑰匙',
      effect: '所有精靈冷卻時間 -14%',
      desc: '雕琢著腦膜星紋的結晶鑰匙，藏於星界西翼秘庫的崩塌雲橋彼端。'
    },
    cardiac_crest: {
      id: 'cardiac_crest', regionId: 5, icon: '💓', name: '金脈節律心符',
      effect: '最大生命 +35・基礎防禦 +4',
      desc: '懸掛於心臟上層吊燈棧道盡頭的黃金聖徽，賜予堅實的生命守護。'
    },
    sterile_gloves: {
      id: 'sterile_gloves', regionId: 6, icon: '🧤', name: '無菌抗酸護手',
      effect: '基礎攻擊 +5・菌群失調反傷減半',
      desc: '浸潤聖潔藥露的修道護手，藏於胃酸深溝上方崩塌石橋的暗室中。'
    },
    nephron_dew: {
      id: 'nephron_dew', regionId: 7, icon: '💧', name: '腎元純化露滴',
      effect: '藥丸攜帶上限 +2・單顆回復量 +20%',
      desc: '腎盂清泉底層水窟凝結的永恆露滴，大幅增強續航與腎臟負擔耐受。'
    },
    requiem_seal: {
      id: 'requiem_seal', regionId: 8, icon: '👑', name: '白袍鎮魂聖徽',
      effect: '全傷害 +18%・Combo 增傷上限提升至 +36%',
      desc: '藏於深淵豎井中段隱藏壁龕的白袍最終聖徽，喚醒所有精靈的極致共鳴。'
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
  // 3. 20 個有機互連的立體迷宮區塊（含秘密閣樓、水下氣室、上層吊燈道、深淵中段壁龕！）
  //    座標完全對齊 960x540 世界地圖網格，呈現正宗《Ender Lilies》複雜迷宮感！
  // ---------------------------------------------------------------------------
  const WORLD_ZONES = [
    // --- 最上層星界 (Y = +24.5 .. +42): 腦部血腦屏障尖塔 ---
    { id: 'z_cns_vault',   regionId: 4, name: '星界西翼秘庫',     x1: 122, x2: 188, y1: 24.5, y2: 42,   mx: 174, my: 34,  mw: 118, mh: 46, links: ['z_cns_west'] },
    { id: 'z_cns_west',    regionId: 4, name: '硬腦膜星界長橋',   x1: 188, x2: 298, y1: 24.5, y2: 42,   mx: 306, my: 34,  mw: 162, mh: 46, links: ['z_cns_vault', 'z_uri_boss', 'z_cns_boss'] },
    { id: 'z_cns_boss',    regionId: 4, name: '腦膜聖潔大聖堂',   x1: 298, x2: 416, y1: 24.5, y2: 42,   mx: 482, my: 34,  mw: 164, mh: 46, links: ['z_cns_west', 'z_lung_east'] },

    // --- 二層高塔 (Y = +11.5 .. +24.5): 上呼吸道 → 肺部高塔 ---
    { id: 'z_uri_west',    regionId: 2, name: '鼻腔氣流迴廊',     x1: 62,  x2: 165, y1: 11.5, y2: 24.5, mx: 152, my: 106, mw: 148, mh: 46, links: ['z_skin_attic', 'z_skin_clst', 'z_uri_boss'] },
    { id: 'z_uri_boss',    regionId: 2, name: '產酶巨蛾尖塔',     x1: 165, x2: 235, y1: 11.5, y2: 24.5, mx: 312, my: 106, mw: 124, mh: 46, links: ['z_uri_west', 'z_lung_west', 'z_cns_west'] },
    { id: 'z_lung_west',   regionId: 3, name: '支氣管風道廳',     x1: 235, x2: 332, y1: 11.5, y2: 24.5, mx: 448, my: 106, mw: 150, mh: 46, links: ['z_uri_boss', 'z_lung_east', 'z_heart_upper'] },
    { id: 'z_lung_east',   regionId: 3, name: '毒霧肺泡大聖堂',   x1: 332, x2: 434, y1: 11.5, y2: 24.5, mx: 610, my: 106, mw: 152, mh: 46, links: ['z_lung_west', 'z_heart_hall', 'z_cns_boss'] },

    // --- 中上夾層 (Y = +5.2 .. +11.5): 祈禱閣樓 & 心臟上層吊燈棧道！ ---
    { id: 'z_skin_attic',  regionId: 1, name: '聖殿密藏閣樓',     x1: 14,  x2: 84,  y1: 5.2,  y2: 11.5, mx: 38,  my: 164, mw: 118, mh: 38, links: ['z_skin_hub', 'z_uri_west'] },
    { id: 'z_heart_upper', regionId: 5, name: '主動脈上層吊燈道', x1: 230, x2: 336, y1: 5.2,  y2: 11.5, mx: 448, my: 164, mw: 154, mh: 38, links: ['z_heart_hall', 'z_lung_west', 'z_heart_boss'] },

    // --- 中層聖殿 (Y = -2.2 .. +5.2): 表皮聖殿 → 心臟主動脈 ---
    { id: 'z_skin_hub',    regionId: 1, name: '祈禱藥局中庭',     x1: 0,   x2: 64,  y1: -2.2, y2: 5.2,  mx: 28,  my: 218, mw: 128, mh: 46, links: ['z_skin_attic', 'z_skin_clst'] },
    { id: 'z_skin_clst',   regionId: 1, name: '角質石階與水井',   x1: 64,  x2: 146, y1: -2.2, y2: 11.5, mx: 168, my: 218, mw: 138, mh: 46, links: ['z_skin_hub', 'z_skin_boss', 'z_uri_west', 'z_sunken_grotto', 'z_gi_west'] },
    { id: 'z_skin_boss',   regionId: 1, name: '膿瘍領主大聖堂',   x1: 146, x2: 205, y1: -2.2, y2: 11.5, mx: 318, my: 218, mw: 118, mh: 46, links: ['z_skin_clst', 'z_heart_hall'] },
    { id: 'z_heart_hall',  regionId: 5, name: '主動脈下層金廊',   x1: 205, x2: 332, y1: -2.2, y2: 5.2,  mx: 448, my: 218, mw: 154, mh: 46, links: ['z_skin_boss', 'z_heart_upper', 'z_heart_boss', 'z_lung_east', 'z_renal_main'] },
    { id: 'z_heart_boss',  regionId: 5, name: '抗藥審判大心室',   x1: 332, x2: 438, y1: -2.2, y2: 11.5, mx: 614, my: 218, mw: 150, mh: 46, links: ['z_heart_hall', 'z_heart_upper'] },

    // --- 地下夾層 (Y = -9.2 .. -2.2): 水底氣室密窟 ---
    { id: 'z_sunken_grotto', regionId: 6, name: '水底氣室秘藏窟', x1: 78,  x2: 126, y1: -9.2, y2: -2.2, mx: 168, my: 274, mw: 132, mh: 38, links: ['z_skin_clst', 'z_gi_west'] },

    // --- 地下深窖 (Y = -15.5 .. -9.2): 胃腸道深窖 → 腎臟地下水道 ---
    { id: 'z_gi_west',     regionId: 6, name: '胃酸腐蝕深廊',     x1: 58,  x2: 170, y1: -15.5, y2: -9.2, mx: 136, my: 322, mw: 154, mh: 46, links: ['z_skin_clst', 'z_sunken_grotto', 'z_gi_boss'] },
    { id: 'z_gi_boss',     regionId: 6, name: '偽膜深窖大聖堂',   x1: 170, x2: 248, y1: -15.5, y2: -2.2, mx: 302, my: 322, mw: 132, mh: 46, links: ['z_gi_west', 'z_renal_main'] },
    { id: 'z_renal_main',  regionId: 7, name: '腎盂清泉潛泳渠',   x1: 248, x2: 350, y1: -15.5, y2: -2.2, mx: 446, my: 322, mw: 156, mh: 46, links: ['z_gi_boss', 'z_heart_hall', 'z_renal_boss'] },
    { id: 'z_renal_boss',  regionId: 7, name: '腎盂濾網大聖堂',   x1: 350, x2: 438, y1: -15.5, y2: -2.2, mx: 614, my: 322, mw: 150, mh: 46, links: ['z_renal_main', 'z_abyss_alcove', 'z_icu_abyss'] },

    // --- 深淵中段壁龕 (Y = -20.8 .. -15.5) & 最底 ICU 深淵 (Y = -28 .. -20.8) ---
    { id: 'z_abyss_alcove', regionId: 8, name: '深淵豎井密龕',    x1: 344, x2: 398, y1: -20.8, y2: -15.5, mx: 614, my: 376, mw: 122, mh: 36, links: ['z_renal_boss', 'z_icu_abyss'] },
    { id: 'z_icu_abyss',    regionId: 8, name: 'ICU 終焉審判深淵', x1: 212, x2: 438, y1: -28.0, y2: -20.8, mx: 446, my: 418, mw: 318, mh: 46, links: ['z_renal_boss', 'z_abyss_alcove'] }
  ];

  // ---------------------------------------------------------------------------
  // 4. 八座區域淋巴傳送節點（坐落於真實 (x, y) 座標，首次互動觸發專屬覺醒動畫！）
  // ---------------------------------------------------------------------------
  const LYMPH_NODES = {
    lymph_skin:  { id: 'lymph_skin',  regionId: 1, roomId: 1, x: 8.5,   y: 0,   name: '表皮腋下淋巴結',   desc: '中層・祈禱藥局聖殿起點',   mapX: 48,  mapY: 241 },
    lymph_uri:   { id: 'lymph_uri',   regionId: 2, roomId: 1, x: 88.0,  y: 13,  name: '頸部深層淋巴結',   desc: '二層・上呼吸道氣流迴廊',   mapX: 172, mapY: 129 },
    lymph_lung:  { id: 'lymph_lung',  regionId: 3, roomId: 1, x: 248.0, y: 13,  name: '肺門支氣管淋巴結', desc: '二層・肺部高塔支氣管廳',   mapX: 468, mapY: 129 },
    lymph_cns:   { id: 'lymph_cns',   regionId: 4, roomId: 1, x: 196.0, y: 26,  name: '枕下腦膜淋巴通道', desc: '最高層・血腦屏障星界尖塔', mapX: 326, mapY: 57  },
    lymph_heart: { id: 'lymph_heart', regionId: 5, roomId: 1, x: 216.0, y: 0,   name: '縱膈心包淋巴結',   desc: '中層東側・主動脈金階迴廊', mapX: 468, mapY: 241 },
    lymph_gi:    { id: 'lymph_gi',    regionId: 6, roomId: 1, x: 74.0,  y: -12, name: '腸繫膜深窖淋巴結', desc: '地下層・胃腸道深窖入口',   mapX: 156, mapY: 345 },
    lymph_renal: { id: 'lymph_renal', regionId: 7, roomId: 1, x: 260.0, y: -12, name: '腹膜後腎門淋巴結', desc: '地下東側・腎臟地下水道',   mapX: 466, mapY: 345 },
    lymph_icu:   { id: 'lymph_icu',   regionId: 8, roomId: 1, x: 230.0, y: -24, name: '終焉核心淋巴聖壇', desc: '最底深淵・ICU 終焉前哨',   mapX: 466, mapY: 441 }
  };

  // ---------------------------------------------------------------------------
  // 5. 多層次實體建築地板與夾層閣樓（decks）— 真正有通道、豎井、暗室、雙層路線！
  // ---------------------------------------------------------------------------
  const decks = [
    // === TIER 0 (Middle Level, Y = 0): 表皮聖殿 -> 心臟下層廊 ===
    { x1: -18, x2: 122, y: 0, regionId: 1 }, // Sanctuary -> Cloister -> Edge of Flooded Diving Well
    { x1: 140, x2: 274, y: 0, regionId: 1 }, // Skin Boss Cathedral -> Heart Entrance
    // Chasm at 274..290 spanned by Crumbling Bridge!
    { x1: 290, x2: 316, y: 0, regionId: 5 }, // Heart Mid-Sanctum up to Renal Lift Shaft (316..328)
    { x1: 328, x2: 455, y: 0, regionId: 5 }, // Heart Gauntlet -> MRSA Grand Heart Chamber

    // === MEZZANINE +6.8m: 祈禱藥局秘密閣樓 & 心臟上層吊燈棧道 ===
    // Sanctuary Attic Vault (X=31..75, Y=+6.8): leaves Hub Bench/Lamp/Shop (X=0..30) with open tall cathedral ceiling!
    { x1: 31,  x2: 75,  y: 6.8, regionId: 1 },
    // Heart Upper Chandelier Gallery (X=234..332, Y=+6.5): alternate high route over Heart Corridor!
    { x1: 234, x2: 268, y: 6.5, regionId: 5 },
    // Crumbling sky-walk between 268..296!
    { x1: 296, x2: 334, y: 6.5, regionId: 5 },

    // === TIER +1 (Upper Tower, Y = +13): 上呼吸道 -> 肺部高塔 ===
    // Secret west drop shaft at X=68..76 drops straight into Sanctuary Attic (+6.8m)!
    { x1: 58,  x2: 68,  y: 13, regionId: 2 },
    { x1: 76,  x2: 96,  y: 13, regionId: 2 }, // Airway Lymph Node & Bench ledge
    // Updraft Chimney opening at 96..106!
    { x1: 106, x2: 208, y: 13, regionId: 2 }, // Upper Airway -> Beta-Lactamase Moth Tower
    // Sky Chimney opening at 208..218 rising to CNS Brain Spire!
    { x1: 218, x2: 278, y: 13, regionId: 3 }, // Lung Tower Entrance
    // Lung Wind-Chasm at 278..304 (crossed via Tailwind + Spore Bounce Pad + Crumbling Bridge!)
    { x1: 304, x2: 334, y: 13, regionId: 3 },
    // Vertical Shaft opening at 334..346 connecting Lung Tower <-> Heart Corridor!
    { x1: 346, x2: 444, y: 13, regionId: 3 }, // Pseudomonas Lung Cathedral

    // === TIER +2 (Sky Spire, Y = +26): 腦部血腦屏障尖塔 + 星界西翼秘庫 ===
    { x1: 124, x2: 162, y: 26, regionId: 4 }, // Secret West Sky Vault (bbb_key Relic!)
    // Sky Chasm 162..184 bridged by Crumbling Sky Flags!
    { x1: 184, x2: 208, y: 26, regionId: 4 }, // CNS Lymph Node & Bench
    // Sky Chimney arrival opening at 208..218!
    { x1: 218, x2: 292, y: 26, regionId: 4 }, // Astral Bridge
    // Starlight Chasm 292..312 bridged by Crumbling Bridge + Bounce Pad!
    { x1: 312, x2: 424, y: 26, regionId: 4 }, // CNS Boss Cathedral

    // === SUB-MEZZANINE -6.8m: 水底氣室秘藏窟 (Swim under Cloister floor to reach!) ===
    { x1: 82,  x2: 121, y: -6.8, regionId: 6 },

    // === TIER -1 (Underground, Y = -12): 胃腸道深窖 -> 腎臟地下水道 ===
    { x1: 56,  x2: 112, y: -12, regionId: 6 }, // GI Lymph Node & Entrance
    // Gastric Acid Trench at 112..148 (navigated via Crumbling Bridges + Spore Bounce Pad!)
    { x1: 148, x2: 282, y: -12, regionId: 6 }, // GI Boss Cathedral -> Renal Entrance
    // Renal Deep Diving Basin at 282..308 (swimmable down to -16.5 for Nephron Dew Relic!)
    { x1: 308, x2: 366, y: -12, regionId: 7 }, // Renal Aqueduct -> Updraft Lift back to Heart!
    // Abyssal Descent Shaft at 366..378 dropping straight to ICU Abyss (-24m)!
    { x1: 378, x2: 444, y: -12, regionId: 7 }, // Renal Boss Cathedral

    // === ABYSSAL MID-SHAFT ALCOVE (-18m) ===
    { x1: 344, x2: 366, y: -18, regionId: 8 }, // Hidden mid-fall alcove behind breakable wall!

    // === TIER -2 (Deepest Abyss, Y = -24): ICU 終焉深淵 ===
    { x1: 210, x2: 288, y: -24, regionId: 8 }, // ICU Sanctuary Bench & Lymph Altar
    // Septic Miasma Chasm at 288..318 (crossed via Crumbling Bridges + Spore Spring!)
    { x1: 318, x2: 446, y: -24, regionId: 8 }  // CRAB Final Judgement Abyss
  ];

  // Solid architectural terraces & step landings (sit cleanly atop baseY -> baseY + h)
  const solids = [
    // Middle Tier (Y = 0)
    { x: 52,  w: 10, h: 1.5, baseY: 0,   regionId: 1 },
    { x: 72,  w: 10, h: 2.5, baseY: 0,   regionId: 1 },
    { x: 152, w: 9,  h: 1.4, baseY: 0,   regionId: 1 },
    { x: 244, w: 10, h: 2.2, baseY: 0,   regionId: 5 },
    { x: 356, w: 10, h: 1.8, baseY: 0,   regionId: 5 },

    // Upper Tier (Y = +13)
    { x: 132, w: 10, h: 1.8, baseY: 13,  regionId: 2 },
    { x: 154, w: 10, h: 2.8, baseY: 13,  regionId: 2 },
    { x: 262, w: 10, h: 2.0, baseY: 13,  regionId: 3 },

    // Sky Tier (Y = +26)
    { x: 252, w: 10, h: 2.0, baseY: 26,  regionId: 4 },

    // Underground Tier (Y = -12)
    { x: 162, w: 10, h: 1.6, baseY: -12, regionId: 6 },
    { x: 336, w: 10, h: 2.0, baseY: -12, regionId: 7 },

    // ICU Abyss (Y = -24)
    { x: 264, w: 10, h: 1.8, baseY: -24, regionId: 8 },
    { x: 342, w: 10, h: 2.2, baseY: -24, regionId: 8 }
  ];

  // Pass-through Gothic Balconies & Stepping Platforms (carefully paced for double-jump & dash flow!)
  const platforms = [
    // Skin Sanctuary -> Attic Shortcut Return & Cloister Steps
    { x: 24,  y: 3.3,  w: 5.5, regionId: 1 },
    { x: 64,  y: 4.5,  w: 5.0, regionId: 1 },
    { x: 88,  y: 3.8,  w: 5.5, regionId: 1 },
    { x: 112, y: 3.2,  w: 5.0, regionId: 1 },
    { x: 131, y: 2.4,  w: 6.2, regionId: 1 }, // Bridge ledge over Flooded Well!
    { x: 174, y: 3.4,  w: 6.5, regionId: 1 }, // Boss Arena balcony

    // Heart Corridor <-> Heart Upper Chandelier Gallery
    { x: 226, y: 3.2,  w: 5.2, regionId: 5 },
    { x: 258, y: 3.5,  w: 5.5, regionId: 5 },
    { x: 312, y: 3.4,  w: 5.0, regionId: 5 },
    { x: 334, y: 3.2,  w: 5.5, regionId: 5 },
    { x: 382, y: 3.6,  w: 7.0, regionId: 5 },

    // Upper Airway & Lung Tower
    { x: 101, y: 7.2,  w: 5.2, regionId: 2 }, // Mid-shaft rest ledge inside Airway Chimney
    { x: 118, y: 16.4, w: 6.0, regionId: 2 },
    { x: 142, y: 18.6, w: 6.5, regionId: 2 }, // High bell-tower perch (Alveolar Mask Relic!)
    { x: 188, y: 16.4, w: 6.2, regionId: 2 },
    { x: 213, y: 19.6, w: 5.2, regionId: 3 }, // Mid-shaft rest ledge to CNS Spire
    { x: 284, y: 16.2, w: 5.2, regionId: 3 },
    { x: 340, y: 8.8,  w: 5.4, regionId: 3 }, // Shaft landing between Lung & Heart
    { x: 378, y: 16.5, w: 6.8, regionId: 3 },

    // CNS Sky Spire
    { x: 142, y: 29.2, w: 5.8, regionId: 4 },
    { x: 234, y: 29.6, w: 6.0, regionId: 4 },
    { x: 274, y: 31.2, w: 6.2, regionId: 4 },
    { x: 348, y: 29.8, w: 7.0, regionId: 4 },

    // Sunken Grotto & GI Crypt
    { x: 102, y: -3.6, w: 5.0, regionId: 6 }, // Grotto upper ledge
    { x: 122, y: -9.2, w: 5.4, regionId: 6 }, // Stepping stone over Acid Trench
    { x: 140, y: -8.6, w: 5.2, regionId: 6 },
    { x: 204, y: -8.6, w: 6.5, regionId: 6 },

    // Renal Aqueduct & Abyss Descent
    { x: 295, y: -9.8, w: 6.4, regionId: 7 }, // Floating walkway above Renal Pool
    { x: 322, y: -6.2, w: 5.4, regionId: 7 }, // Renal -> Heart lift mid-ledge
    { x: 372, y: -16.8, w: 4.8, regionId: 8 }, // Abyss shaft mid-ledge leading into Secret Alcove!
    { x: 372, y: -21.2, w: 4.8, regionId: 8 },
    { x: 374, y: -20.4, w: 7.2, regionId: 8 }  // ICU Boss arena balcony
  ];

  // ---------------------------------------------------------------------------
  // 6. NEW METROIDVANIA MECHANICS: 崩塌古橋、彈跳肺泡墊、腐蝕酸池！
  // ---------------------------------------------------------------------------
  // Crumbling Ancient Stone Bridges: shiver on step, collapse after 0.68s, reform after 3.0s!
  const crumblePlatforms = [
    // Heart Lower Chasm (274..290) & Upper Chandelier Chasm (268..296)
    { id: 'cp_heart_lo1', x: 279, y: 0.0,  w: 4.4, regionId: 5 },
    { id: 'cp_heart_lo2', x: 286, y: 0.0,  w: 4.4, regionId: 5 },
    { id: 'cp_heart_hi1', x: 274, y: 6.5,  w: 4.6, regionId: 5 },
    { id: 'cp_heart_hi2', x: 283, y: 6.8,  w: 4.6, regionId: 5 },
    { id: 'cp_heart_hi3', x: 291, y: 6.5,  w: 4.6, regionId: 5 },
    // Lung Wind Chasm (278..304)
    { id: 'cp_lung_1',    x: 285, y: 13.0, w: 4.5, regionId: 3 },
    { id: 'cp_lung_2',    x: 296, y: 13.4, w: 4.5, regionId: 3 },
    // CNS West Secret Vault Bridge (162..184) & East Star Chasm (292..312)
    { id: 'cp_cns_w1',    x: 169, y: 26.0, w: 4.5, regionId: 4 },
    { id: 'cp_cns_w2',    x: 178, y: 26.2, w: 4.5, regionId: 4 },
    { id: 'cp_cns_e1',    x: 299, y: 26.0, w: 4.5, regionId: 4 },
    { id: 'cp_cns_e2',    x: 307, y: 26.4, w: 4.5, regionId: 4 },
    // GI Gastric Acid Trench (112..148)
    { id: 'cp_gi_1',      x: 118, y: -11.4, w: 4.4, regionId: 6 },
    { id: 'cp_gi_2',      x: 131, y: -11.2, w: 4.4, regionId: 6 },
    { id: 'cp_gi_3',      x: 143, y: -11.4, w: 4.4, regionId: 6 },
    // ICU Septic Chasm (288..318)
    { id: 'cp_icu_1',     x: 295, y: -24.0, w: 4.6, regionId: 8 },
    { id: 'cp_icu_2',     x: 304, y: -23.6, w: 4.6, regionId: 8 },
    { id: 'cp_icu_3',     x: 313, y: -24.0, w: 4.6, regionId: 8 }
  ];

  // Elastic Alveolar Spore Bounce Pads: catapult player cleanly up vertical shafts & vaults!
  const bouncePads = [
    { id: 'bp_clst_1',   x: 84,  y: 0.0,   power: 17.5, tint: 0x38bdf8, label: '彈性菌菇墊' },
    { id: 'bp_heart_1',  x: 230, y: 0.0,   power: 17.8, tint: 0xfbbf24, label: '瓣膜彈躍墊' }, // Catapults onto Heart Upper Gallery!
    { id: 'bp_heart_2',  x: 302, y: 6.5,   power: 17.8, tint: 0x60a5fa, label: '氣囊彈躍墊' }, // Connects Heart Upper Gallery -> Lung Tower!
    { id: 'bp_uri_1',    x: 128, y: 13.0,  power: 16.8, tint: 0x2dd4bf, label: '鼻纖毛彈墊' }, // Launches up to Alveolar Mask perch!
    { id: 'bp_lung_1',   x: 274, y: 13.0,  power: 17.2, tint: 0x60a5fa, label: '肺泡彈性墊' },
    { id: 'bp_cns_1',    x: 288, y: 26.0,  power: 16.5, tint: 0x818cf8, label: '星界脈衝墊' },
    { id: 'bp_grotto_1', x: 88,  y: -6.8,  power: 18.2, tint: 0xa855f7, label: '密窟回程彈墊' },
    { id: 'bp_gi_1',     x: 109, y: -12.0, power: 16.2, tint: 0xa855f7, label: '黏膜彈躍墊' },
    { id: 'bp_renal_1',  x: 314, y: -12.0, power: 18.0, tint: 0x34d399, label: '腎盞彈躍墊' },
    { id: 'bp_icu_1',    x: 284, y: -24.0, power: 17.6, tint: 0xf43f5e, label: '深淵彈躍墊' }
  ];

  // Bubbling Gastric Acid & Septic Miasma Trenches (real environmental platforming stakes!)
  const hazardZones = [
    { id: 'hz_gi_acid',    x1: 112.5, x2: 147.5, y: -13.2, h: 1.5, dmg: 14, tint: 0xa855f7, name: '強酸消化液' },
    { id: 'hz_heart_pit',  x1: 274.5, x2: 289.5, y: -1.4,  h: 1.4, dmg: 14, tint: 0xf43f5e, name: '敗血凝塊池' },
    { id: 'hz_icu_septic', x1: 288.5, x2: 317.5, y: -25.4, h: 1.5, dmg: 18, tint: 0xf43f5e, name: '多重抗藥毒沼' }
  ];

  // ---------------------------------------------------------------------------
  // 7. 潛泳深水井、水底拱道、高空上升氣流風井與水平順風道
  // ---------------------------------------------------------------------------
  const waterZones = [
    // 1. Skin Cloister Flooded Diving Well (branches LEFT into Sunken Grotto -6.8m AND straight down into GI Crypt -12m!)
    { x1: 121.8, x2: 140.2, surfaceY: -0.35, bottomY: -12.0, tint: 0x0ea5e9 },
    // 2. Submerged Arch Tunnel linking Flooded Well -> Secret Sunken Grotto!
    { x1: 112.0, x2: 123.5, surfaceY: -4.2,  bottomY: -8.6,  tint: 0x38bdf8 },
    // 3. Renal Aqueduct Deep Sacred Spring Basin (swimmable down to -16.6 for Nephron Dew!)
    { x1: 281.8, x2: 308.2, surfaceY: -12.2, bottomY: -16.6, tint: 0x10b981 }
  ];

  const windZones = [
    // 1. Primary Updraft Chimney: Skin Cloister (Y=0) -> Upper Airway (Y=+13)
    { x1: 96.0,  x2: 105.8, y1: 0.0,   y2: 15.6, vx: 0,    vy: 15.4, tint: 0x2dd4bf },
    // 2. Sky Spire Chimney: Upper Airway Boss Tower (Y=+13) -> CNS Blood-Brain Spire (Y=+26)
    { x1: 208.0, x2: 217.8, y1: 13.0,  y2: 28.6, vx: 0,    vy: 15.6, tint: 0x818cf8 },
    // 3. Lung Tower Horizontal Tailwind Jet-Stream across the Wind-Chasm!
    { x1: 274.0, x2: 308.0, y1: 13.4,  y2: 19.6, vx: 11.2, vy: 2.2,  tint: 0x60a5fa },
    // 4. Lung <-> Heart Vertical Transit Chimney
    { x1: 334.0, x2: 345.8, y1: 0.0,   y2: 15.6, vx: 0,    vy: 14.8, tint: 0x60a5fa },
    // 5. Renal Aqueduct -> Heart Corridor Vertical Return Lift!
    { x1: 316.0, x2: 327.8, y1: -12.0, y2: 2.6,  vx: 0,    vy: 15.2, tint: 0x34d399 },
    // 6. Abyssal Return Updraft Lift (ICU Abyss -24m -> Renal -12m!)
    { x1: 366.0, x2: 377.8, y1: -24.0, y2: -9.5, vx: 0,    vy: 15.8, tint: 0xf43f5e }
  ];

  // ---------------------------------------------------------------------------
  // 8. 8 座可破壞裂紋暗牆 & 4 座單向捷徑鐵閘拉桿（打造真正探索解鎖感！）
  // ---------------------------------------------------------------------------
  const secretWalls = [
    // 1. Upper Airway West Cracked Wall -> Drops down into Sanctuary Attic Vault!
    { id: 'sw_attic_drop', x: 75.5,  y: 13.0,  w: 1.8, h: 4.5, hp: 3, tint: 0x38bdf8 },
    // 2. Sunken Grotto Submerged Biofilm Seal -> Opens dry secret vault!
    { id: 'sw_grotto_in',  x: 114.5, y: -6.8,  w: 1.8, h: 4.0, hp: 3, tint: 0xa855f7 },
    // 3. Heart Upper Chandelier Vault Wall -> Guards Cardiac Crest Relic!
    { id: 'sw_heart_hi',   x: 324.5, y: 6.5,   w: 1.8, h: 4.4, hp: 3, tint: 0xfbbf24 },
    // 4. Lung Tower Secret Alcove Wall -> Guards Silver Stethoscope Relic!
    { id: 'sw_lung_sec',   x: 266.0, y: 13.0,  w: 1.8, h: 4.5, hp: 3, tint: 0x60a5fa },
    // 5. CNS West Sky Vault Wall -> Guards BBB Key Relic!
    { id: 'sw_cns_west',   x: 154.0, y: 26.0,  w: 1.8, h: 4.5, hp: 3, tint: 0x818cf8 },
    // 6. GI Acid-Bridge Alcove Wall -> Guards Sterile Gloves Relic!
    { id: 'sw_gi_sec',     x: 154.0, y: -12.0, w: 1.8, h: 4.5, hp: 3, tint: 0xa855f7 },
    // 7. Abyssal Mid-Shaft Alcove Wall -> Guards Requiem Seal Relic!
    { id: 'sw_abyss_mid',  x: 363.5, y: -18.0, w: 1.8, h: 4.2, hp: 3, tint: 0xf43f5e }
  ];

  const levers = [
    // 1. Sanctuary Attic Shortcut Gate -> Drops right beside Hub Shop!
    { id: 'lv_attic_gate', x: 41.0,  y: 6.8,   gateX: 35.5,  gateY: 6.8,  gateH: 4.6, label: '開啟閣樓捷徑鐵閘' },
    // 2. Skin Boss -> Heart Corridor Grand Gate
    { id: 'lv_skin_heart', x: 196.0, y: 0.0,   gateX: 204.5, gateY: 0.0,  gateH: 5.2, label: '開啟心臟迴廊大閘' },
    // 3. Heart Upper Gallery -> MRSA Arena Back-Door Gate
    { id: 'lv_heart_top',  x: 329.0, y: 6.5,   gateX: 334.0, gateY: 6.5,  gateH: 4.6, label: '開啟心室高台捷徑' },
    // 4. GI Boss -> Renal Aqueduct Floodgate
    { id: 'lv_gi_renal',   x: 242.0, y: -12.0, gateX: 248.5, gateY: -12.0, gateH: 5.0, label: '開啟腎臟水道閘門' }
  ];

  // ---------------------------------------------------------------------------
  // 9. 8 座休憩白百合長椅 ＋ 4 座藥局商店
  // ---------------------------------------------------------------------------
  const benches = [
    { x: 16.5,  y: 0,   seatY: 0.54,   regionId: 1 },
    { x: 82.0,  y: 13,  seatY: 13.54,  regionId: 2 },
    { x: 256.0, y: 13,  seatY: 13.54,  regionId: 3 },
    { x: 202.0, y: 26,  seatY: 26.54,  regionId: 4 },
    { x: 224.0, y: 0,   seatY: 0.54,   regionId: 5 },
    { x: 82.0,  y: -12, seatY: -11.46, regionId: 6 },
    { x: 268.0, y: -12, seatY: -11.46, regionId: 7 },
    { x: 240.0, y: -24, seatY: -23.46, regionId: 8 }
  ];

  const shops = [
    { x: 24.5,  y: 0,   regionId: 1 },
    { x: 232.0, y: 0,   regionId: 5 },
    { x: 263.0, y: 13,  regionId: 3 },
    { x: 250.0, y: -24, regionId: 8 }
  ];

  // ---------------------------------------------------------------------------
  // 10. 全部 14 位可探索取得之抗生素精靈聖匣（藏於各層通道、閣樓、氣室與秘庫！）
  // ---------------------------------------------------------------------------
  const pickups = [
    { drugId: 'augmentin',    x: 56.0,  y: 2.8,   regionId: 1 }, // Skin Cloister terrace
    { drugId: 'azithromycin', x: 118.0, y: 17.5,  regionId: 2 }, // Upper Airway balcony
    { drugId: 'doxycycline',  x: 154.0, y: 17.2,  regionId: 2 }, // Upper Airway high stone
    { drugId: 'cefepime',     x: 285.0, y: 17.5,  regionId: 3 }, // Lung Wind-Chasm perch
    { drugId: 'levofloxacin', x: 320.0, y: 14.5,  regionId: 3 }, // Lung East corridor
    { drugId: 'ceftriaxone',  x: 252.0, y: 29.4,  regionId: 4 }, // CNS Astral Bridge
    { drugId: 'vancomycin',   x: 244.0, y: 3.6,   regionId: 5 }, // Heart Lower Hall
    { drugId: 'daptomycin',   x: 250.0, y: 8.0,   regionId: 5 }, // Heart Upper Chandelier Gallery!
    { drugId: 'linezolid',    x: 348.0, y: 1.6,   regionId: 5 }, // Before MRSA Boss
    { drugId: 'metronidazole',x: 98.0,  y: -5.4,  regionId: 6 }, // Hidden inside Sunken Air-Pocket Grotto!
    { drugId: 'tazocin',      x: 162.0, y: -9.0,  regionId: 6 }, // Past GI Acid Trench
    { drugId: 'fluconazole',  x: 295.0, y: -8.4,  regionId: 7 }, // Above Renal Diving Pool
    { drugId: 'colistin',     x: 344.0, y: -10.5, regionId: 7 }, // Renal East Aqueduct
    { drugId: 'meropenem',    x: 274.0, y: -22.5, regionId: 8 }  // ICU Abyss Sanctum
  ];

  // ---------------------------------------------------------------------------
  // 11. 18 個隱藏收集物（8 大臨床聖物 + 10 寶箱/白百合典籍殘頁）
  // ---------------------------------------------------------------------------
  const treasures = [
    // 8 Clinical Relics (hidden behind secret walls, attics, submerged grottos & sky vaults!)
    { id: 'tr_relic_1', type: 'relic', relicId: 'lily_plume',     x: 48.0,  y: 7.2,   title: '白百合羽飾',     desc: '聖殿秘密閣樓典藏：跳躍力 +14%' },
    { id: 'tr_relic_2', type: 'relic', relicId: 'alveolar_mask',  x: 142.0, y: 19.2,  title: '肺泡氧氣面罩',   desc: '氣道鐘塔高台：水下氧氣消耗 -65%' },
    { id: 'tr_relic_3', type: 'relic', relicId: 'silver_steth',   x: 262.0, y: 15.6,  title: '銀質共振聽診器', desc: '肺部暗牆後：完美格擋 +16 HP & +25 金幣' },
    { id: 'tr_relic_4', type: 'relic', relicId: 'bbb_key',        x: 138.0, y: 26.6,  title: '星界血腦鑰匙',   desc: '星界西翼秘庫：全精靈冷卻 -14%' },
    { id: 'tr_relic_5', type: 'relic', relicId: 'cardiac_crest',  x: 320.0, y: 7.1,   title: '金脈節律心符',   desc: '心臟吊燈棧道暗室：最大生命 +35・防禦 +4' },
    { id: 'tr_relic_6', type: 'relic', relicId: 'sterile_gloves', x: 150.5, y: -11.4, title: '無菌抗酸護手',   desc: '胃酸深溝暗室：攻擊 +5・菌群反傷減半' },
    { id: 'tr_relic_7', type: 'relic', relicId: 'nephron_dew',    x: 295.0, y: -15.8, title: '腎元純化露滴',   desc: '腎盂清泉底層：藥丸上限 +2・回復 +20%' },
    { id: 'tr_relic_8', type: 'relic', relicId: 'requiem_seal',   x: 352.0, y: -17.4, title: '白袍鎮魂聖徽',   desc: '深淵豎井中段秘龕：全傷害 +18%' },

    // 10 Hidden Chests & White-Lily Lore Shards
    { id: 'tr_chest_attic',  type: 'chest', coins: 120, exp: 70,  x: 62.0,  y: 7.2,   title: '閣樓古老藥匣', desc: '獲得 120 藥幣與臨床手記經驗！' },
    { id: 'tr_lore_grotto',  type: 'lore',  coins: 90,  exp: 85,  x: 106.0, y: -6.2,  title: '水底氣室手記', desc: '「潛越角質深井之下，乃通往消化幽窟的古老脈道…」' },
    { id: 'tr_chest_skin',   type: 'chest', coins: 85,  exp: 50,  x: 72.0,  y: 3.1,   title: '角質石階藥箱', desc: '獲得 85 藥幣與經驗！' },
    { id: 'tr_lore_uri',     type: 'lore',  coins: 95,  exp: 70,  x: 62.0,  y: 13.6,  title: '氣道觀測日誌', desc: '「破開西側風化裂壁，便可直降祈禱聖殿的秘密閣樓。」' },
    { id: 'tr_chest_lung',   type: 'chest', coins: 140, exp: 95,  x: 312.0, y: 13.6,  title: '支氣管風室秘匣', desc: '獲得 140 藥幣與經驗！' },
    { id: 'tr_lore_cns',     type: 'lore',  coins: 160, exp: 110, x: 274.0, y: 31.8,  title: '血腦屏障聖典', desc: '「唯有能穿透星界之藥，方可淨化腦膜深處的雙球菌…」' },
    { id: 'tr_chest_heart',  type: 'chest', coins: 155, exp: 105, x: 283.0, y: 7.4,   title: '吊燈棧道金匣', desc: '獲得 155 藥幣與經驗！' },
    { id: 'tr_chest_gi',     type: 'chest', coins: 135, exp: 95,  x: 131.0, y: -10.6, title: '酸池懸橋秘箱', desc: '獲得 135 藥幣與經驗！' },
    { id: 'tr_lore_renal',   type: 'lore',  coins: 150, exp: 110, x: 336.0, y: -9.4,  title: '腎元濾網古錄', desc: '「自腎盂東端縱身躍下深淵，途中向左衝刺即可切入密龕。」' },
    { id: 'tr_chest_icu',    type: 'chest', coins: 220, exp: 150, x: 264.0, y: -21.6, title: '終焉急救金匣', desc: '獲得 220 藥幣與豐厚經驗！' }
  ];

  // ---------------------------------------------------------------------------
  // 12. 31 隻病原體（含全部 9 大器官 Boss，各守一方聖堂與樓層！）
  // ---------------------------------------------------------------------------
  const enemies = [
    // Middle Tier (Y=0): 表皮聖殿 -> 心臟主動脈
    { type: 'strep',      x: 42.0,  y: 0,     lv: 1 },
    { type: 'pyogenes',   x: 68.0,  y: 0,     lv: 1 },
    { type: 'haemo',      x: 92.0,  y: 0,     lv: 2 },
    { type: 'strep',      x: 114.0, y: 0,     lv: 2 },
    { type: 'ca_mrsa',    x: 176.0, y: 0,     lv: 3 },  // Boss 1: 社區型 MRSA
    { type: 'entero',     x: 254.0, y: 0,     lv: 5 },
    { type: 'strep',      x: 260.0, y: 6.5,   lv: 5 },  // Heart Upper Gallery guard!
    { type: 'haemo',      x: 306.0, y: 6.5,   lv: 6 },  // Heart Upper Gallery guard!
    { type: 'pyogenes',   x: 342.0, y: 0,     lv: 6 },
    { type: 'mrsa',       x: 392.0, y: 0,     lv: 7 },  // Boss 5: 院內型 MRSA

    // Upper Tier (Y=+13): 上呼吸道 -> 肺部高塔
    { type: 'haemo',      x: 120.0, y: 13,    lv: 3 },
    { type: 'myco',       x: 146.0, y: 15.8,  lv: 4 },
    { type: 'hib_boss',   x: 192.0, y: 16.5,  lv: 4 },  // Boss 2: 產酶流感嗜血桿菌 (flying)
    { type: 'legion',     x: 268.0, y: 13,    lv: 5 },
    { type: 'kleb',       x: 318.0, y: 13,    lv: 6 },
    { type: 'pseudo',     x: 388.0, y: 13,    lv: 7 },  // Boss 3: 綠膿桿菌

    // Sky Tier (Y=+26): 腦部血腦屏障尖塔
    { type: 'meningo',    x: 236.0, y: 26,    lv: 6 },
    { type: 'haemo',      x: 274.0, y: 26,    lv: 7 },
    { type: 'meningo_boss', x: 362.0, y: 26,  lv: 8 },  // Boss 4: 腦膜炎雙球菌領主

    // Underground Tier (Y=-12): 胃腸深窖 -> 腎臟水道
    { type: 'ecoli',      x: 96.0,  y: -12,   lv: 4 },
    { type: 'bact',       x: 164.0, y: -12,   lv: 5 },
    { type: 'cdiff',      x: 214.0, y: -12,   lv: 6 },  // Boss 6: 困難梭狀桿菌
    { type: 'ecoli',      x: 276.0, y: -12,   lv: 6 },
    { type: 'esbl',       x: 332.0, y: -12,   lv: 7 },
    { type: 'esbl_boss',  x: 396.0, y: -12,   lv: 8 },  // Boss 7: ESBL 產酶大腸桿菌

    // Deepest Abyss (Y=-24): ICU 終焉深淵
    { type: 'candida',    x: 272.0, y: -24,   lv: 8 },
    { type: 'acineto',    x: 328.0, y: -24,   lv: 9 },
    { type: 'tb',         x: 350.0, y: -24,   lv: 9 },
    { type: 'vre',        x: 368.0, y: -24,   lv: 9 },  // Boss 8: VRE
    { type: 'crab',       x: 408.0, y: -24,   lv: 10 }  // Boss 9: CRAB 終焉審判主宰
  ];

  // Architectural decor markers (hanging gothic chandeliers, carved arches, candelabras)
  const decor = [
    { type: 'chandelier', x: 42,  y: 11.2 },
    { type: 'chandelier', x: 176, y: 8.5  },
    { type: 'chandelier', x: 256, y: 11.0 },
    { type: 'chandelier', x: 308, y: 11.0 },
    { type: 'chandelier', x: 390, y: 8.8  },
    { type: 'chandelier', x: 192, y: 22.0 },
    { type: 'chandelier', x: 386, y: 22.0 },
    { type: 'chandelier', x: 360, y: 35.0 },
    { type: 'chandelier', x: 214, y: -4.2 },
    { type: 'chandelier', x: 394, y: -4.2 },
    { type: 'chandelier', x: 402, y: -16.0 }
  ];

  // Helper: locate exact World Zone for any (x, y) in the unified world!
  function getZoneAt(x, y) {
    for (let i = 0; i < WORLD_ZONES.length; i++) {
      const z = WORLD_ZONES[i];
      if (x >= z.x1 && x < z.x2 && y >= z.y1 && y < z.y2) return z;
    }
    let best = WORLD_ZONES[0], bestD = Infinity;
    for (let i = 0; i < WORLD_ZONES.length; i++) {
      const z = WORLD_ZONES[i];
      const cx = (z.x1 + z.x2) * 0.5, cy = (z.y1 + z.y2) * 0.5;
      const d = Math.hypot(x - cx, (y - cy) * 3.0);
      if (d < bestD) { bestD = d; best = z; }
    }
    return best;
  }

  // ONE SINGLE UNIFIED METROIDVANIA WORLD (`ROOMS[1]`)!
  const ROOMS = {
    1: {
      id: 1,
      regionId: 1,
      subId: 1,
      archetype: 'unified',
      name: '白袍聖殿・立體連通迷宮世界',
      short: '1. 祈禱藥局中庭',
      desc: '立體多層次類銀河惡魔城：含秘密閣樓、水底氣室、崩塌古橋、彈跳孢子墊、雙層心臟迴廊與 8 座淋巴傳送網！',
      width: 448,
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
      gaps: [],
      platforms,
      crumblePlatforms,
      bouncePads,
      hazardZones,
      waterZones,
      windZones,
      secretWalls,
      levers,
      treasures,
      decor,
      exits: [],
      pickups,
      enemies,
      mapRect: { x: 28, y: 30, w: 904, h: 480 }
    }
  };

  // Deduplicated connections for the 20-zone Ender Lilies interconnected map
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
    schemaVersion: 6,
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
