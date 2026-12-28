// =============================================================================
// 《白袍鎮魂曲：抗菌譜探險》 模組二：28 分區超大一體化立體迷宮 (data_world.js v7)
// 860m 寬 × 5 大垂直海拔 (-30m ~ +30m) ＋ 4 處隱藏夾層秘窟 ＋ 10 件地圖限定可佩戴聖物裝飾！
// 全部 9 座 Boss 決戰大廳保證 100% 純淨平面地板（零天空逃課站立平台）！
// =============================================================================
(function (global) {
  'use strict';

  const MAP_CANVAS_W = 1040;
  const MAP_CANVAS_H = 560;

  // ---------------------------------------------------------------------------
  // 1. 10 件地圖探索限定「可佩戴聖物裝飾」（商店無售・最多同時佩戴 4 件！）
  // ---------------------------------------------------------------------------
  const RELICS = {
    lily_plume: {
      id: 'lily_plume', icon: '🪶', img: 'assets/relics/lily_plume.png',
      rarity: 'rare', name: '白百合羽飾',
      effect: '跳躍力 +15%・二段跳綻放白百合',
      hint: '表皮聖殿上方「聖殿密藏閣樓」',
      desc: '以純淨白百合銀絲編織的髮飾，輕若無物，能使藥師躍上常人難及的高台。',
      stats: { jumpMult: 0.15 }
    },
    alveolar_mask: {
      id: 'alveolar_mask', icon: '🤿', img: 'assets/relics/alveolar_mask.png',
      rarity: 'rare', name: '肺泡呼吸面罩',
      effect: '水下氧氣消耗 -70%・潛泳速度 +30%',
      hint: '上呼吸道「氣道鐘塔」頂層高台',
      desc: '維多利亞銀雕氧氣面罩，能於深水暗窟中長久維持呼吸並疾速潛行。',
      stats: { swimBonus: 0.30, o2Save: 0.70 }
    },
    silver_steth: {
      id: 'silver_steth', icon: '🩺', img: 'assets/relics/silver_steth.png',
      rarity: 'epic', name: '銀質共振聽診器',
      effect: '完美格擋額外 +20 HP・+35 藥幣・反擊傷 +40%',
      hint: '肺部高塔西側裂紋暗牆後方',
      desc: '聽診器晶體能精準捕捉病原體的脈動與破綻，將完美格擋化為致命反擊。',
      stats: { parryHeal: 20, parryCoin: 35, parryCounter: 0.40 }
    },
    bbb_key: {
      id: 'bbb_key', icon: '🗝️', img: 'assets/relics/bbb_key.png',
      rarity: 'epic', name: '星界血腦鑰匙',
      effect: '全精靈技能冷卻 -18%・穿透血腦減傷減半',
      hint: '腦部星界「星界西翼秘庫」碎石橋彼端',
      desc: '刻有新月星軌的秘銀鑰匙，可加速藥典精靈的詠唱迴轉並削弱血腦屏障阻礙。',
      stats: { cdMult: -0.18, bbbPierce: true }
    },
    cardiac_crest: {
      id: 'cardiac_crest', icon: '❤️‍🔥', img: 'assets/relics/cardiac_crest.png',
      rarity: 'epic', name: '金脈節律心符',
      effect: '最大生命 +65・防禦 +6・受擊無敵時間延長',
      hint: '心臟迴廊上層「吊燈秘道」深處',
      desc: '流淌著金紅脈動的主動脈紋章，賦予佩戴者如同心搏般堅韌的生命力。',
      stats: { hp: 65, def: 6, invulnBonus: 0.25 }
    },
    sterile_gloves: {
      id: 'sterile_gloves', icon: '🧤', img: 'assets/relics/sterile_gloves.png',
      rarity: 'epic', name: '無菌抗酸護手',
      effect: '攻擊力 +10・菌群失衡與強酸傷害 -50%',
      hint: '胃腸道深窖強酸溝壑後方暗室',
      desc: '織入紫晶煉金符文的無菌蕾絲護手，無懼腐蝕酸霧並能強化精靈施法威力。',
      stats: { atk: 10, toxResist: 0.50, acidResist: 0.50 }
    },
    nephron_dew: {
      id: 'nephron_dew', icon: '💧', img: 'assets/relics/nephron_dew.png',
      rarity: 'epic', name: '腎元純化露滴',
      effect: '隨身藥丸上限 +2・治療量 +25%・腎毒累積 -50%',
      hint: '腎臟水道潛水清泉最底層',
      desc: '懸於銀絲籠中的湛藍腎元聖露，大幅強化藥劑治癒效能並淨化腎臟毒性。',
      stats: { bonusPills: 2, healMult: 0.25, toxResist: 0.50 }
    },
    requiem_seal: {
      id: 'requiem_seal', icon: '⚜️', img: 'assets/relics/requiem_seal.png',
      rarity: 'legendary', name: '白袍鎮魂聖徽',
      effect: '對 Boss 傷害 +22%・連段增傷上限提升至 +40%',
      hint: '腎臟東端墜入深淵途中「深淵豎井密龕」',
      desc: '白袍大藥師代代相傳的聖堂胸章，於絕境中綻放鎮魂光芒，專克強大首領。',
      stats: { bossDmgMult: 0.22, comboCapBonus: 0.16 }
    },
    valkyrie_cloak: {
      id: 'valkyrie_cloak', icon: '🪽', img: 'assets/relics/valkyrie_cloak.png',
      rarity: 'legendary', name: '銀翼疾行披肩',
      effect: '衝刺冷卻 -30%・衝刺無敵延長・移速 +10%',
      hint: '肺部高塔「暴風大峽谷」高空秘密岩架',
      desc: '以銀翼幻羽綴飾的肩甲披風，讓閃避衝刺如疾風般輕盈連貫。',
      stats: { dashCdMult: -0.30, spd: 0.10, dashInvulnBonus: 0.14 }
    },
    moonlit_ring: {
      id: 'moonlit_ring', icon: '💍', img: 'assets/relics/moonlit_ring.png',
      rarity: 'rare', name: '月影密窟指環',
      effect: '經驗獲得 +30%・藥幣獲得 +35%・暗牆發光提示',
      hint: '表皮潛水井下方「水底氣室秘藏窟」',
      desc: '鑲嵌月光祖母綠的古老指環，能引導探索者識破隱藏裂壁並收穫豐厚戰利。',
      stats: { expBonus: 0.30, coinBonus: 0.35, revealSecrets: true }
    }
  };

  // ---------------------------------------------------------------------------
  // 2. 八大器官分區視覺與生態主題
  // ---------------------------------------------------------------------------
  const ORGAN_REGIONS = [
    { id: 1, name: '表皮聖殿 (Skin Sanctuary)',     short: '表皮聖殿', lymphId: 'lymph_skin',  color: '#38bdf8' },
    { id: 2, name: '上呼吸道 (Upper Airway)',       short: '上呼吸道', lymphId: 'lymph_uri',   color: '#67e8f9' },
    { id: 3, name: '肺部高塔 (Alveolar Tower)',     short: '肺部高塔', lymphId: 'lymph_lung',  color: '#2dd4bf' },
    { id: 4, name: '腦部星界 (BBB Astral Spire)',   short: '腦部星界', lymphId: 'lymph_cns',   color: '#a5b4fc' },
    { id: 5, name: '心臟迴廊 (Aortic Corridor)',    short: '心臟迴廊', lymphId: 'lymph_heart', color: '#f87171' },
    { id: 6, name: '胃腸深窖 (GI Deep Crypt)',      short: '胃腸深窖', lymphId: 'lymph_gi',    color: '#c084fc' },
    { id: 7, name: '腎臟水道 (Renal Aqueduct)',     short: '腎臟水道', lymphId: 'lymph_renal', color: '#f59e0b' },
    { id: 8, name: 'ICU 終焉深淵 (ICU Abyss)',      short: 'ICU 深淵', lymphId: 'lymph_icu',   color: '#fb7185' }
  ];

  // ---------------------------------------------------------------------------
  // 3. 28 個無縫立體連通分區（Ender Lilies 藍轉金立體地圖・1040×560 畫布！）
  //    5 大垂直主層 (Y=+30, +15, 0, -15, -30) ＋ 4 處秘密夾層！
  // ---------------------------------------------------------------------------
  const WORLD_ZONES = [
    // === TIER +2 (Y=+30): 腦部星界尖塔 (4 區) ===
    { id: 'z_cns_vault',    regionId: 4, name: '星界西翼秘庫',     x1: 210, x2: 330, y1: 26.5,  y2: 42.0,  mx: 222, my: 30,  mw: 132, mh: 44, links: ['z_cns_west'] },
    { id: 'z_cns_west',     regionId: 4, name: '血腦星界前庭',     x1: 330, x2: 492, y1: 26.5,  y2: 42.0,  mx: 374, my: 30,  mw: 146, mh: 44, links: ['z_cns_vault', 'z_uri_boss', 'z_cns_bridge'] },
    { id: 'z_cns_bridge',   regionId: 4, name: '星軌碎石長橋',     x1: 492, x2: 668, y1: 26.5,  y2: 42.0,  mx: 540, my: 30,  mw: 136, mh: 44, links: ['z_cns_west', 'z_cns_boss'] },
    { id: 'z_cns_boss',     regionId: 4, name: '腦膜雙球菌主殿',   x1: 668, x2: 810, y1: 26.5,  y2: 42.0,  mx: 696, my: 30,  mw: 152, mh: 44, links: ['z_cns_bridge'] },

    // === MEZZANINE +22.5: 肺部暴風高空秘架 ===
    { id: 'z_lung_eyrie',   regionId: 3, name: '暴風雲端岩架',     x1: 586, x2: 676, y1: 20.5,  y2: 26.5,  mx: 616, my: 84,  mw: 122, mh: 32, links: ['z_lung_chasm'] },

    // === TIER +1 (Y=+15): 上呼吸道 -> 肺部高塔 (6 區) ===
    { id: 'z_uri_west',     regionId: 2, name: '鼻腔氣流迴廊',     x1: 100, x2: 215, y1: 12.2,  y2: 26.5,  mx: 156, my: 124, mw: 136, mh: 44, links: ['z_skin_attic', 'z_skin_clst', 'z_uri_belfry'] },
    { id: 'z_uri_belfry',   regionId: 2, name: '氣道鐘塔高台',     x1: 215, x2: 304, y1: 12.2,  y2: 26.5,  mx: 308, my: 124, mw: 120, mh: 44, links: ['z_uri_west', 'z_uri_boss'] },
    { id: 'z_uri_boss',     regionId: 2, name: '產酶巨蛾鐘樓',     x1: 304, x2: 440, y1: 12.2,  y2: 26.5,  mx: 444, my: 124, mw: 128, mh: 44, links: ['z_uri_belfry', 'z_cns_west', 'z_lung_west'] },
    { id: 'z_lung_west',    regionId: 3, name: '肺門支氣管大廳',   x1: 440, x2: 562, y1: 12.2,  y2: 26.5,  mx: 588, my: 124, mw: 132, mh: 44, links: ['z_uri_boss', 'z_lung_chasm'] },
    { id: 'z_lung_chasm',   regionId: 3, name: '暴風肺泡大峽谷',   x1: 562, x2: 734, y1: 12.2,  y2: 20.5,  mx: 736, my: 124, mw: 126, mh: 44, links: ['z_lung_west', 'z_lung_eyrie', 'z_heart_upper', 'z_lung_boss'] },
    { id: 'z_lung_boss',    regionId: 3, name: '綠膿桿菌高塔',     x1: 734, x2: 860, y1: 12.2,  y2: 26.5,  mx: 878, my: 124, mw: 132, mh: 44, links: ['z_lung_chasm'] },

    // === MEZZANINE +7.5: 祈禱藥局秘密閣樓 & 心臟上層吊燈棧道 ===
    { id: 'z_skin_attic',   regionId: 1, name: '聖殿密藏閣樓',     x1: 36,  x2: 144, y1: 6.2,   y2: 12.2,  mx: 48,  my: 178, mw: 132, mh: 34, links: ['z_skin_hub', 'z_uri_west'] },
    { id: 'z_heart_upper',  regionId: 5, name: '心臟吊燈秘道',     x1: 486, x2: 678, y1: 6.2,   y2: 12.2,  mx: 598, my: 178, mw: 146, mh: 34, links: ['z_heart_hall', 'z_lung_chasm', 'z_heart_boss'] },

    // === TIER 0 (Y=0): 表皮聖殿 -> 心臟主迴廊 (6 區) ===
    { id: 'z_skin_hub',     regionId: 1, name: '祈禱藥局中庭',     x1: 0,   x2: 96,  y1: -2.8,  y2: 6.2,   mx: 22,  my: 224, mw: 136, mh: 46, links: ['z_skin_attic', 'z_skin_clst'] },
    { id: 'z_skin_clst',    regionId: 1, name: '角質層石階迴廊',   x1: 96,  x2: 224, y1: -2.8,  y2: 12.2,  mx: 174, my: 224, mw: 132, mh: 46, links: ['z_skin_hub', 'z_uri_west', 'z_skin_well'] },
    { id: 'z_skin_well',    regionId: 1, name: '真皮潛水深井',     x1: 224, x2: 274, y1: -11.5, y2: 12.2,  mx: 322, my: 224, mw: 106, mh: 46, links: ['z_skin_clst', 'z_sunken_grotto', 'z_gi_west', 'z_skin_boss'] },
    { id: 'z_skin_boss',    regionId: 1, name: 'CA-MRSA 膿瘍殿',   x1: 274, x2: 396, y1: -2.8,  y2: 12.2,  mx: 444, my: 224, mw: 132, mh: 46, links: ['z_skin_well', 'z_heart_hall'] },
    { id: 'z_heart_hall',   regionId: 5, name: '主動脈金階長廊',   x1: 396, x2: 734, y1: -2.8,  y2: 6.2,   mx: 592, my: 224, mw: 158, mh: 46, links: ['z_skin_boss', 'z_heart_upper', 'z_renal_west', 'z_heart_boss'] },
    { id: 'z_heart_boss',   regionId: 5, name: 'MRSA 紅晶心室',    x1: 734, x2: 860, y1: -2.8,  y2: 12.2,  mx: 768, my: 224, mw: 146, mh: 46, links: ['z_heart_hall', 'z_heart_upper'] },

    // === SUB-MEZZANINE -7.5: 水底氣室秘藏窟 ===
    { id: 'z_sunken_grotto',regionId: 6, name: '水底氣室秘藏窟',   x1: 124, x2: 224, y1: -11.5, y2: -3.2,  mx: 184, my: 284, mw: 136, mh: 34, links: ['z_skin_well'] },

    // === TIER -1 (Y=-15): 胃腸深窖 -> 腎臟水道 (6 區) ===
    { id: 'z_gi_west',      regionId: 6, name: '幽門深窖前廳',     x1: 110, x2: 242, y1: -21.5, y2: -11.5, mx: 150, my: 332, mw: 134, mh: 46, links: ['z_skin_well', 'z_gi_acid'] },
    { id: 'z_gi_acid',      regionId: 6, name: '胃酸腐蝕懸橋',     x1: 242, x2: 354, y1: -21.5, y2: -11.5, mx: 300, my: 332, mw: 128, mh: 46, links: ['z_gi_west', 'z_gi_boss'] },
    { id: 'z_gi_boss',      regionId: 6, name: '困難梭菌幽窖',     x1: 354, x2: 470, y1: -21.5, y2: -11.5, mx: 444, my: 332, mw: 128, mh: 46, links: ['z_gi_acid', 'z_renal_west'] },
    { id: 'z_renal_west',   regionId: 7, name: '腎門濾過清泉',     x1: 470, x2: 616, y1: -23.0, y2: -11.5, mx: 588, my: 332, mw: 136, mh: 46, links: ['z_gi_boss', 'z_heart_hall', 'z_renal_east'] },
    { id: 'z_renal_east',   regionId: 7, name: '腎小管石閘走廊',   x1: 616, x2: 734, y1: -21.5, y2: -11.5, mx: 740, my: 332, mw: 124, mh: 46, links: ['z_renal_west', 'z_renal_boss'] },
    { id: 'z_renal_boss',   regionId: 7, name: 'ESBL 腎盂大殿',    x1: 734, x2: 860, y1: -21.5, y2: -11.5, mx: 880, my: 332, mw: 132, mh: 46, links: ['z_renal_east', 'z_abyss_alcove', 'z_icu_west'] },

    // === SUB-MEZZANINE -22.5 & TIER -2 (Y=-30): 深淵豎井密龕 + ICU 終焉深淵 (3 區) ===
    { id: 'z_abyss_alcove', regionId: 8, name: '深淵豎井密龕',     x1: 668, x2: 748, y1: -25.8, y2: -21.5, mx: 678, my: 392, mw: 128, mh: 34, links: ['z_renal_boss', 'z_icu_west'] },
    { id: 'z_icu_west',     regionId: 8, name: 'ICU 隔離前哨與VRE殿', x1: 440, x2: 734, y1: -34.0, y2: -25.8, mx: 492, my: 438, mw: 224, mh: 46, links: ['z_renal_boss', 'z_abyss_alcove', 'z_icu_crab'] },
    { id: 'z_icu_crab',     regionId: 8, name: 'CRAB 終焉審判王座', x1: 734, x2: 860, y1: -34.0, y2: -25.8, mx: 742, my: 438, mw: 192, mh: 46, links: ['z_icu_west'] }
  ];

  // ---------------------------------------------------------------------------
  // 4. 八座區域淋巴傳送節點（首次按 E 觸發專屬翡翠光幕覺醒動畫！）
  // ---------------------------------------------------------------------------
  const LYMPH_NODES = {
    lymph_skin:  { id: 'lymph_skin',  regionId: 1, roomId: 1, x: 9.0,   y: 0,   name: '表皮腋下淋巴結',   desc: '中層・祈禱藥局聖殿起點',     mapX: 42,  mapY: 247 },
    lymph_uri:   { id: 'lymph_uri',   regionId: 2, roomId: 1, x: 146.0, y: 15,  name: '頸部深層淋巴結',   desc: '二層・上呼吸道氣流迴廊',     mapX: 176, mapY: 146 },
    lymph_lung:  { id: 'lymph_lung',  regionId: 3, roomId: 1, x: 466.0, y: 15,  name: '肺門支氣管淋巴結', desc: '二層・肺部高塔支氣管廳',     mapX: 608, mapY: 146 },
    lymph_cns:   { id: 'lymph_cns',   regionId: 4, roomId: 1, x: 368.0, y: 30,  name: '枕下腦膜淋巴通道', desc: '最高層・血腦屏障星界尖塔',   mapX: 394, mapY: 52  },
    lymph_heart: { id: 'lymph_heart', regionId: 5, roomId: 1, x: 426.0, y: 0,   name: '縱膈心包淋巴結',   desc: '中層東側・主動脈金階長廊',   mapX: 612, mapY: 247 },
    lymph_gi:    { id: 'lymph_gi',    regionId: 6, roomId: 1, x: 148.0, y: -15, name: '腸繫膜深窖淋巴結', desc: '地下層・胃腸道深窖入口',     mapX: 170, mapY: 355 },
    lymph_renal: { id: 'lymph_renal', regionId: 7, roomId: 1, x: 492.0, y: -15, name: '腹膜後腎門淋巴結', desc: '地下東側・腎臟地下水道',     mapX: 608, mapY: 355 },
    lymph_icu:   { id: 'lymph_icu',   regionId: 8, roomId: 1, x: 472.0, y: -30, name: '終焉核心淋巴聖壇', desc: '最底深淵・ICU 終焉前哨',     mapX: 514, mapY: 461 }
  };

  // ---------------------------------------------------------------------------
  // 5. 全部 9 座純淨平面 Boss 決戰場（零天空平台・零上方遮擋・拉遠視角專用邊界！）
  // ---------------------------------------------------------------------------
  const BOSS_ARENAS = [
    { type: 'ca_mrsa',      name: 'CA-MRSA 膿瘍聖殿',    x1: 278, x2: 332, y: 0,   bossX: 312 },
    { type: 'hib_boss',     name: '產酶巨蛾高空鐘樓',    x1: 308, x2: 364, y: 15,  bossX: 342 },
    { type: 'pseudo',       name: '綠膿桿菌肺泡大廳',    x1: 740, x2: 804, y: 15,  bossX: 778 },
    { type: 'meningo_boss', name: '腦膜炎守衛星界主殿',  x1: 678, x2: 742, y: 30,  bossX: 716 },
    { type: 'mrsa',         name: 'MRSA 紅晶心室大殿',   x1: 740, x2: 806, y: 0,   bossX: 780 },
    { type: 'cdiff',        name: '困難梭狀桿菌幽窖',    x1: 358, x2: 416, y: -15, bossX: 392 },
    { type: 'esbl_boss',    name: 'ESBL 腎盂審判大殿',   x1: 740, x2: 804, y: -15, bossX: 778 },
    { type: 'vre',          name: 'VRE 鋼鎖隔離大廳',    x1: 606, x2: 666, y: -30, bossX: 642 },
    { type: 'crab',         name: 'CRAB 終焉審判王座',   x1: 740, x2: 822, y: -30, bossX: 788 }
  ];

  // ---------------------------------------------------------------------------
  // 6. 多層次實體建築地板與夾層閣樓（decks）— 寬廣立體迷宮 + 純淨 Boss 大廳！
  // ---------------------------------------------------------------------------
  const decks = [
    // === TIER 0 (Y = 0): 表皮聖殿 -> 心臟主迴廊 ===
    { x1: -20, x2: 234, y: 0, regionId: 1 }, // Sanctuary Hub -> Cloister -> Edge of Flooded Diving Well (234..258)
    { x1: 258, x2: 516, y: 0, regionId: 1 }, // CA-MRSA Pure Flat Arena (278..332) -> Heart Entrance -> Acid Pit West
    // Heart Chasm at 516..546 spanned by Crumbling Bridges!
    { x1: 546, x2: 604, y: 0, regionId: 5 }, // Heart Mid-Sanctum up to Renal Lift Shaft (604..618)
    { x1: 618, x2: 862, y: 0, regionId: 5 }, // Heart Gauntlet -> MRSA Pure Flat Grand Chamber (740..806)

    // === MEZZANINE +7.5m: 祈禱聖殿秘密閣樓 & 心臟上層吊燈棧道 ===
    // Starts at X=38 so Hub (X=0..38: Lymph, Bench, Lamp, Shop) enjoys a grand unobstructed cathedral ceiling!
    { x1: 38,  x2: 142, y: 7.5, regionId: 1 },
    // Heart Upper Chandelier Gallery (X=486..676, Y=+7.5): strictly stops before MRSA Arena (740)!
    { x1: 486, x2: 556, y: 7.5, regionId: 5 },
    // Crumbling sky-walk between 556..594!
    { x1: 594, x2: 676, y: 7.5, regionId: 5 },

    // === TIER +1 (Y = +15): 上呼吸道 -> 肺部高塔 ===
    { x1: 98,  x2: 124, y: 15, regionId: 2 }, // West Secret Drop Ledge (drop gap 124..134 drops into Attic!)
    { x1: 134, x2: 184, y: 15, regionId: 2 }, // Airway Lymph Node & Bench
    // Updraft Chimney opening at 184..198!
    { x1: 198, x2: 406, y: 15, regionId: 2 }, // Airway Belfry -> Hib Boss Pure Flat Belfry (308..364)
    // Sky Chimney opening at 406..420 rising to CNS Brain Spire (+30m)!
    { x1: 420, x2: 568, y: 15, regionId: 3 }, // Lung Tower Entrance & Bench
    // Lung Giant Wind-Canyon at 568..642 (crossed via Tailwind + Spore Bounce Pads + Crumbling Bridges!)
    { x1: 642, x2: 682, y: 15, regionId: 3 }, // Lung East Mid-Sanctum
    // Vertical Shaft opening at 682..696 connecting Lung Tower <-> Heart Corridor!
    { x1: 696, x2: 862, y: 15, regionId: 3 }, // Pseudomonas Pure Flat Cathedral (740..804)

    // === MEZZANINE +22.5m: 肺部暴風雲端岩架 (Strictly outside Boss arenas!) ===
    { x1: 604, x2: 660, y: 22.5, regionId: 3 },

    // === TIER +2 (Y = +30): 腦部血腦屏障尖塔 + 星界西翼秘庫 ===
    { x1: 210, x2: 292, y: 30, regionId: 4 }, // Secret West Sky Vault (bbb_key Relic!)
    // Sky Chasm 292..342 bridged by Crumbling Sky Flags + Bounce Pad!
    { x1: 342, x2: 406, y: 30, regionId: 4 }, // CNS Lymph Node & Bench
    // Sky Chimney arrival opening at 406..420!
    { x1: 420, x2: 556, y: 30, regionId: 4 }, // Astral Bridge West
    // Starlight Chasm 556..608 bridged by Crumbling Bridges + Bounce Pad!
    { x1: 608, x2: 816, y: 30, regionId: 4 }, // Astral Bridge East -> Meningo Boss Pure Flat Spire (678..742)

    // === SUB-MEZZANINE -7.5m: 水底氣室秘藏窟 (Swim left out of Diving Well!) ===
    { x1: 126, x2: 232, y: -7.5, regionId: 6 },

    // === TIER -1 (Y = -15): 胃腸深窖 -> 腎臟地下水道 ===
    { x1: 110, x2: 274, y: -15, regionId: 6 }, // GI Entrance -> Lymph -> Bench -> Edge of Acid Trench (274..318)
    { x1: 318, x2: 530, y: -15, regionId: 6 }, // C.diff Pure Flat Crypt (358..416) -> Renal Entrance
    // Renal Underwater Diving Pool at 530..570!
    { x1: 570, x2: 604, y: -15, regionId: 7 }, // Renal Mid-Ledge before Lift Shaft (604..618)
    { x1: 618, x2: 818, y: -15, regionId: 7 }, // Renal Aqueduct -> ESBL Boss Pure Flat Cathedral (740..804)
    // Abyssal Drop Shaft at X=818..836 descending to ICU Abyss (-30m)!
    { x1: 836, x2: 862, y: -15, regionId: 7 },

    // === SUB-MEZZANINE -22.5m: 深淵豎井中段密龕 (Strictly between VRE 666 and CRAB 740!) ===
    { x1: 672, x2: 734, y: -22.5, regionId: 8 },

    // === TIER -2 (Y = -30): ICU 終焉審判深淵 ===
    { x1: 440, x2: 544, y: -30, regionId: 8 }, // ICU Outpost, Lymph Node, Bench, Shop
    // Septic Trench Chasm 544..574 crossed by Crumbling Bridges!
    { x1: 574, x2: 858, y: -30, regionId: 8 }  // VRE Pure Flat Hall (606..666) -> Corridor -> CRAB Final Pure Flat Throne (740..822)
  ];

  // ---------------------------------------------------------------------------
  // 7. 立體台階、跳台、碎裂古橋、彈跳孢子墊與強酸溝壑（嚴格排除所有 Boss 戰場！）
  // ---------------------------------------------------------------------------
  const solids = [
    // Tier 0 (Cloister & Heart — strictly outside CA-MRSA 278..332 and MRSA 740..806)
    { x: 118, w: 12.0, h: 2.2, baseY: 0 },
    { x: 158, w: 14.0, h: 3.6, baseY: 0 },
    { x: 204, w: 11.0, h: 2.0, baseY: 0 },
    { x: 468, w: 13.0, h: 2.6, baseY: 0 },
    { x: 658, w: 12.0, h: 2.8, baseY: 0 },
    // Tier +1 (Upper Airway & Lung — strictly outside Hib 308..364 and Pseudo 740..804)
    { x: 238, w: 12.0, h: 2.6, baseY: 15 },
    { x: 274, w: 10.0, h: 4.4, baseY: 15 },
    { x: 522, w: 12.0, h: 2.8, baseY: 15 },
    // Tier +2 (CNS — strictly outside Meningo 678..742)
    { x: 468, w: 12.0, h: 2.6, baseY: 30 },
    { x: 518, w: 10.0, h: 4.2, baseY: 30 },
    // Tier -1 (GI & Renal — strictly outside C.diff 358..416 and ESBL 740..804)
    { x: 214, w: 11.0, h: 2.4, baseY: -15 },
    { x: 656, w: 12.0, h: 2.6, baseY: -15 },
    // Tier -2 (ICU — strictly outside VRE 606..666 and CRAB 740..822)
    { x: 514, w: 10.0, h: 2.4, baseY: -30 }
  ];

  // Pass-through floating platforms (ONLY in exploration corridors & vertical shafts — NEVER inside any Boss Arena!)
  const platforms = [
    // Sanctuary Hub -> Attic Eastern Approach & Cloister Stepping Stones
    { x: 86,  y: 3.4,   w: 6.4 },
    { x: 102, y: 6.4,   w: 5.8 },
    { x: 138, y: 5.2,   w: 6.2 },
    { x: 190, y: 5.8,   w: 5.8 }, // Updraft Chimney step 1
    { x: 192, y: 10.6,  w: 6.2 }, // Updraft Chimney step 2

    // Heart Corridor -> Chandelier Mezzanine climb (X=476..692, far away from MRSA 740..806)
    { x: 484, y: 4.0,   w: 6.6 },
    { x: 688, y: 4.8,   w: 6.4 }, // Lung<->Heart vertical shaft rest ledge
    { x: 688, y: 10.2,  w: 6.4 }, // Lung<->Heart vertical shaft upper ledge

    // Upper Airway Belfry High Perch (X=226..278, before Hib Boss 308..364)
    { x: 248, y: 21.0,  w: 8.4 }, // Holds alveolar_mask Relic!
    { x: 274, y: 20.6,  w: 5.8 },
    // Sky Chimney (X=406..420) rising to CNS +30m
    { x: 413, y: 19.8,  w: 5.6 },
    { x: 413, y: 24.8,  w: 5.6 },
    // Lung Wind-Canyon upper approach to Eyrie (+22.5m)
    { x: 586, y: 18.8,  w: 5.6 },

    // CNS Astral High Perches (X=488..540, far west of Meningo Boss 678..742)
    { x: 492, y: 34.4,  w: 6.4 },
    { x: 536, y: 36.2,  w: 7.4 }, // Holds CNS Lore Shard!

    // GI & Renal Shaft Platforms (strictly outside C.diff 358..416 and ESBL 740..804)
    { x: 246, y: -10.8, w: 6.2 }, // Diving well lower rim
    { x: 611, y: -9.8,  w: 5.8 }, // Renal<->Heart lift shaft step 1
    { x: 611, y: -4.8,  w: 5.8 }, // Renal<->Heart lift shaft step 2
    { x: 550, y: -11.4, w: 6.4 }, // Perch above Renal Diving Pool (Fluconazole!)
    { x: 696, y: -11.6, w: 6.4 }, // Renal East high perch

    // ICU Abyss Drop Shaft (X=818..836) & Mid-Shaft Alcove Approach (strictly outside CRAB 740..822!)
    { x: 829, y: -20.0, w: 5.2 },
    { x: 726, y: -26.0, w: 5.4 }, // Spring-pad step up into Abyssal Alcove (672..734)
    { x: 829, y: -25.4, w: 5.2 }
  ];

  // 24 Crumbling Ancient Stone Bridges (0.68s shake -> fall -> 3.0s reform; strictly outside Boss Arenas!)
  const crumblePlatforms = [
    // Tier 0: Heart Lower Chasm (516..546) & Heart Upper Chandelier Gallery (556..594)
    { x: 523, y: 0.0,   w: 6.2 },
    { x: 533, y: 0.4,   w: 6.0 },
    { x: 541, y: 0.0,   w: 5.8 },
    { x: 564, y: 7.5,   w: 6.2 },
    { x: 575, y: 8.2,   w: 6.0 },
    { x: 586, y: 7.5,   w: 6.0 },

    // Tier +1: Lung Giant Wind-Canyon (568..642)
    { x: 577, y: 15.0,  w: 6.2 },
    { x: 591, y: 15.8,  w: 5.8 },
    { x: 607, y: 16.2,  w: 6.0 },
    { x: 622, y: 15.5,  w: 6.0 },
    { x: 634, y: 15.0,  w: 5.8 },

    // Tier +2: CNS Secret West Sky Chasm (292..342) & Starlight Chasm (556..608)
    { x: 300, y: 30.0,  w: 6.0 },
    { x: 314, y: 30.6,  w: 5.8 },
    { x: 328, y: 30.0,  w: 6.0 },
    { x: 565, y: 30.0,  w: 6.0 },
    { x: 579, y: 31.0,  w: 5.8 },
    { x: 593, y: 30.2,  w: 6.0 },

    // Tier -1: GI Acid Trench Bridges (274..318)
    { x: 282, y: -14.2, w: 6.0 },
    { x: 296, y: -13.6, w: 5.8 },
    { x: 310, y: -14.2, w: 6.0 },

    // Tier -2: ICU Septic Trench Bridges (544..574) & Upper Lung Eyrie Bridges
    { x: 552, y: -30.0, w: 6.0 },
    { x: 564, y: -29.4, w: 6.0 },
    { x: 594, y: 20.6,  w: 5.6 },
    { x: 666, y: 20.8,  w: 5.6 }
  ];

  // 16 Elastic Alveolar Spore Bounce Pads (strictly outside Boss Arenas!)
  const bouncePads = [
    // Tier 0: Cloister shortcuts & Heart Chandelier climb
    { x: 146, y: 0.0,   power: 19.5, tint: 0x38bdf8 }, // Launch up to Cloister terrace
    { x: 184, y: 0.0,   power: 21.0, tint: 0x2dd4bf }, // Boost into Airway Chimney
    { x: 472, y: 2.6,   power: 18.8, tint: 0xf87171 }, // Launch onto Heart Upper Chandelier Gallery!
    { x: 668, y: 0.0,   power: 20.5, tint: 0x2dd4bf }, // Launch into Lung-Heart Shaft

    // Tier +1: Upper Airway Belfry & Lung Wind-Canyon
    { x: 228, y: 15.0,  power: 19.2, tint: 0x67e8f9 }, // Launch to Belfry High Perch (alveolar_mask!)
    { x: 400, y: 15.0,  power: 21.5, tint: 0xa5b4fc }, // Boost into Sky Chimney to CNS +30m!
    { x: 562, y: 15.0,  power: 19.5, tint: 0x2dd4bf }, // Launch over Lung Wind-Canyon
    { x: 598, y: 16.2,  power: 19.5, tint: 0x5eead4 }, // Launch up to Lung Cloud Eyrie (+22.5m, valkyrie_cloak!)

    // Tier +2: CNS Sky Chasms
    { x: 338, y: 30.0,  power: 18.8, tint: 0xa5b4fc }, // Leap west toward Secret Sky Vault
    { x: 552, y: 30.0,  power: 19.2, tint: 0x818cf8 }, // Leap east across Starlight Chasm

    // Sub-Mezzanine -7.5m: Grotto Exit Bounce Pad
    { x: 224, y: -7.5,  power: 18.8, tint: 0x38bdf8 }, // Bounce cleanly back into Diving Well

    // Tier -1: GI & Renal Aqueduct
    { x: 266, y: -15.0, power: 19.0, tint: 0xc084fc }, // Vault over GI Acid Trench
    { x: 526, y: -15.0, power: 18.5, tint: 0x38bdf8 }, // Launch up to Fluconazole perch above Renal Pool
    { x: 600, y: -15.0, power: 21.5, tint: 0xf59e0b }, // Boost up Renal-Heart Lift Shaft!

    // Tier -2: ICU Abyss
    { x: 540, y: -30.0, power: 19.2, tint: 0xfb7185 }, // Vault over ICU Septic Trench
    { x: 728, y: -30.0, power: 21.2, tint: 0xf43f5e }  // Spring up toward Abyss Mid-Shaft Alcove!
  ];

  // 6 Bubbling Acid / Septic Hazard Trenches (strictly outside Boss Arenas!)
  const hazardZones = [
    { x1: 517, x2: 545, y: -2.0,  h: 1.5, dmg: 14, tint: 0xf43f5e, label: '敗血沸騰溝壑' },
    { x1: 275, x2: 317, y: -16.6, h: 1.6, dmg: 16, tint: 0xa855f7, label: '強酸胃液深池' },
    { x1: 545, x2: 573, y: -31.8, h: 1.6, dmg: 20, tint: 0xe11d48, label: 'ICU 敗血劇毒溝' },
    { x1: 574, x2: 638, y: 12.6,  h: 1.4, dmg: 14, tint: 0x14b8a6, label: '肺泡腐蝕濃霧底' },
    { x1: 294, x2: 340, y: 27.6,  h: 1.4, dmg: 16, tint: 0x818cf8, label: '星界虛空裂隙' },
    { x1: 558, x2: 606, y: 27.6,  h: 1.4, dmg: 16, tint: 0x818cf8, label: '腦膜星蝕裂谷' }
  ];

  // 4 Swimmable Underwater Basins
  const waterZones = [
    // 1. Deep Flooded Diving Well (Tier 0 -> Sub-Mezzanine -7.5m -> GI Tier -15m!)
    { x1: 234, x2: 258, surfaceY: -0.2,  bottomY: -15.6, tint: 0x0ea5e9 },
    // 2. Submerged Tunnel Mouth into Sunken Air-Pocket Grotto!
    { x1: 224, x2: 238, surfaceY: -5.4,  bottomY: -8.6,  tint: 0x38bdf8 },
    // 3. Renal Aqueduct Deep Diving Pool (holds nephron_dew Relic at bottom!)
    { x1: 530, x2: 570, surfaceY: -15.2, bottomY: -21.2, tint: 0x0284c7 },
    // 4. ICU Flooded Decontamination Well
    { x1: 444, x2: 462, surfaceY: -30.2, bottomY: -33.2, tint: 0x0ea5e9 }
  ];

  // 9 Updraft Vertical Chimneys & Horizontal Tailwind Tunnels
  const windZones = [
    // 1. Airway Updraft Chimney (Tier 0 -> Tier +1)
    { x1: 184, x2: 198, y1: 0.0,   y2: 17.5, vx: 0,   vy: 16.5, tint: 0x67e8f9 },
    // 2. Sky Updraft Chimney (Tier +1 -> Tier +2 CNS!)
    { x1: 406, x2: 420, y1: 15.0,  y2: 33.0, vx: 0,   vy: 16.8, tint: 0xa5b4fc },
    // 3. Lung Giant Wind-Canyon Tailwind + Updraft!
    { x1: 568, x2: 642, y1: 14.0,  y2: 21.8, vx: 6.5, vy: 5.5,  tint: 0x2dd4bf },
    // 4. Lung <-> Heart Vertical Shaft Updraft (Tier 0 -> Tier +1)
    { x1: 682, x2: 696, y1: 0.0,   y2: 17.5, vx: 0,   vy: 16.5, tint: 0x5eead4 },
    // 5. Renal <-> Heart Lift Shaft Updraft (Tier -1 -> Tier 0)
    { x1: 604, x2: 618, y1: -15.0, y2: 2.5,  vx: 0,   vy: 16.5, tint: 0xfbbf24 },
    // 6. CNS Secret Vault Return Breeze
    { x1: 294, x2: 340, y1: 29.2,  y2: 35.5, vx: 0,   vy: 5.0,  tint: 0x818cf8 },
    // 7. CNS Starlight Chasm Lift Breeze
    { x1: 558, x2: 606, y1: 29.2,  y2: 36.0, vx: 4.5, vy: 5.2,  tint: 0xa5b4fc },
    // 8. Abyssal Return Updraft (Tier -2 -> Tier -1)
    { x1: 818, x2: 836, y1: -30.0, y2: -13.0,vx: 0,   vy: 17.2, tint: 0xf43f5e },
    // 9. Sanctuary Cloister Thermal Breeze
    { x1: 96,  x2: 108, y1: 0.0,   y2: 8.8,  vx: 0,   vy: 12.0, tint: 0x7dd3fc }
  ];

  // 10 Breakable Secret Biofilm Walls (guarding shortcuts & Map-Exclusive Relics!)
  const secretWalls = [
    { id: 'sw_attic_drop', x: 136.0, y: 15.0,  w: 2.0, h: 4.6, hp: 3, tint: 0x38bdf8 }, // Opens drop into Sanctuary Attic!
    { id: 'sw_cloister',   x: 168.0, y: 3.6,   w: 1.8, h: 4.0, hp: 3, tint: 0x7dd3fc }, // Hides Cloister Gold Chest
    { id: 'sw_lung_steth', x: 500.0, y: 15.0,  w: 2.0, h: 4.6, hp: 3, tint: 0x2dd4bf }, // Guards Silver Resonance Stethoscope!
    { id: 'sw_lung_eyrie', x: 626.0, y: 22.5,  w: 1.8, h: 4.2, hp: 3, tint: 0x5eead4 }, // Guards Valkyrie Feather Cloak!
    { id: 'sw_cns_vault',  x: 248.0, y: 30.0,  w: 2.0, h: 4.6, hp: 3, tint: 0xa5b4fc }, // Guards Astral Blood-Brain Key!
    { id: 'sw_heart_top',  x: 602.0, y: 7.5,   w: 2.0, h: 4.5, hp: 3, tint: 0xf87171 }, // Guards Cardiac Crest Relic!
    { id: 'sw_grotto_ring',x: 174.0, y: -7.5,  w: 2.0, h: 4.4, hp: 3, tint: 0x38bdf8 }, // Guards Moonlit Catacomb Ring!
    { id: 'sw_gi_acid',    x: 260.0, y: -15.0, w: 2.0, h: 4.5, hp: 3, tint: 0xa855f7 }, // Guards Sterile Acid Gauntlets!
    { id: 'sw_renal_lore', x: 688.0, y: -15.0, w: 1.8, h: 4.5, hp: 3, tint: 0xf59e0b }, // Guards Renal Lore Vault
    { id: 'sw_abyss_mid',  x: 706.0, y: -22.5, w: 2.0, h: 4.4, hp: 3, tint: 0xf43f5e }  // Guards Requiem White-Coat Brooch!
  ];

  // 6 One-Way Shortcut Levers & Iron Portcullis Gates
  const levers = [
    { id: 'lv_attic_gate', x: 52.0,  y: 7.5,   gateX: 43.0,  gateY: 7.5,   gateH: 4.8, label: '開啟閣樓捷徑鐵閘' },
    { id: 'lv_skin_heart', x: 382.0, y: 0.0,   gateX: 392.0, gateY: 0.0,   gateH: 5.4, label: '開啟心臟迴廊大閘' },
    { id: 'lv_heart_top',  x: 664.0, y: 7.5,   gateX: 672.0, gateY: 7.5,   gateH: 4.8, label: '開啟心室吊燈捷徑' },
    { id: 'lv_uri_lung',   x: 428.0, y: 15.0,  gateX: 436.0, gateY: 15.0,  gateH: 5.2, label: '開啟肺部高塔氣閘' },
    { id: 'lv_gi_renal',   x: 458.0, y: -15.0, gateX: 468.0, gateY: -15.0, gateH: 5.2, label: '開啟腎臟水道水閘' },
    { id: 'lv_icu_gate',   x: 684.0, y: -30.0, gateX: 702.0, gateY: -30.0, gateH: 5.4, label: '開啟終焉審判大閘' }
  ];

  // ---------------------------------------------------------------------------
  // 8. 10 座休憩白百合長椅 ＋ 5 座藥局商店
  // ---------------------------------------------------------------------------
  const benches = [
    { x: 18.5,  y: 0,   seatY: 0.54,   regionId: 1 },
    { x: 266.0, y: 0,   seatY: 0.54,   regionId: 1 }, // Pre-CA-MRSA Rest Bench!
    { x: 162.0, y: 15,  seatY: 15.54,  regionId: 2 },
    { x: 482.0, y: 15,  seatY: 15.54,  regionId: 3 },
    { x: 382.0, y: 30,  seatY: 30.54,  regionId: 4 },
    { x: 440.0, y: 0,   seatY: 0.54,   regionId: 5 },
    { x: 716.0, y: 0,   seatY: 0.54,   regionId: 5 }, // Pre-MRSA Rest Bench!
    { x: 162.0, y: -15, seatY: -14.46, regionId: 6 },
    { x: 506.0, y: -15, seatY: -14.46, regionId: 7 },
    { x: 486.0, y: -30, seatY: -29.46, regionId: 8 }
  ];

  const shops = [
    { x: 27.5,  y: 0,   regionId: 1 },
    { x: 452.0, y: 0,   regionId: 5 },
    { x: 492.0, y: 15,  regionId: 3 },
    { x: 518.0, y: -15, regionId: 7 },
    { x: 498.0, y: -30, regionId: 8 }
  ];

  // ---------------------------------------------------------------------------
  // 9. 全部 14 位可探索取得之抗生素精靈聖匣
  // ---------------------------------------------------------------------------
  const pickups = [
    { drugId: 'augmentin',    x: 118.0, y: 3.4,   regionId: 1 }, // Cloister stone terrace
    { drugId: 'azithromycin', x: 212.0, y: 16.5,  regionId: 2 }, // Upper Airway balcony
    { drugId: 'doxycycline',  x: 274.0, y: 20.6,  regionId: 2 }, // Airway Belfry high stone
    { drugId: 'cefepime',     x: 591.0, y: 17.6,  regionId: 3 }, // Lung Wind-Canyon perch
    { drugId: 'levofloxacin', x: 660.0, y: 16.5,  regionId: 3 }, // Lung East sanctum
    { drugId: 'ceftriaxone',  x: 492.0, y: 35.8,  regionId: 4 }, // CNS Astral high arch
    { drugId: 'vancomycin',   x: 468.0, y: 4.0,   regionId: 5 }, // Heart Lower terrace
    { drugId: 'daptomycin',   x: 528.0, y: 8.8,   regionId: 5 }, // Heart Upper Chandelier Gallery!
    { drugId: 'linezolid',    x: 658.0, y: 4.2,   regionId: 5 }, // Heart East gauntlet
    { drugId: 'metronidazole',x: 196.0, y: -6.2,  regionId: 6 }, // Sunken Air-Pocket Grotto!
    { drugId: 'tazocin',      x: 332.0, y: -13.5, regionId: 6 }, // Past GI Acid Trench
    { drugId: 'fluconazole',  x: 550.0, y: -10.0, regionId: 7 }, // Above Renal Diving Pool
    { drugId: 'colistin',     x: 696.0, y: -10.2, regionId: 7 }, // Renal East high perch
    { drugId: 'meropenem',    x: 514.0, y: -26.2, regionId: 8 }  // ICU Abyss Outpost terrace
  ];

  // ---------------------------------------------------------------------------
  // 10. 24 個隱藏收集物（10 件地圖限定可佩戴聖物裝飾 + 14 寶箱/白百合典籍殘頁）
  // ---------------------------------------------------------------------------
  const treasures = [
    // 10 Map-Exclusive Equipable Relic Accessories!
    { id: 'tr_relic_1',  type: 'relic', relicId: 'lily_plume',     x: 64.0,  y: 8.1,   title: '白百合羽飾',     desc: '聖殿秘密閣樓典藏：跳躍力 +15%（於「聖物裝飾」佩戴生效）' },
    { id: 'tr_relic_2',  type: 'relic', relicId: 'alveolar_mask',  x: 248.0, y: 21.6,  title: '肺泡呼吸面罩',   desc: '氣道鐘塔高台：水下氧氣消耗 -70%・潛泳 +30%' },
    { id: 'tr_relic_3',  type: 'relic', relicId: 'silver_steth',   x: 510.0, y: 15.8,  title: '銀質共振聽診器', desc: '肺部暗牆後：完美格擋 +20 HP・+35 藥幣・反擊傷 +40%' },
    { id: 'tr_relic_4',  type: 'relic', relicId: 'bbb_key',        x: 232.0, y: 30.8,  title: '星界血腦鑰匙',   desc: '星界西翼秘庫：全精靈冷卻 -18%・削弱血腦減傷' },
    { id: 'tr_relic_5',  type: 'relic', relicId: 'cardiac_crest',  x: 616.0, y: 8.1,   title: '金脈節律心符',   desc: '心臟吊燈秘道：最大生命 +65・防禦 +6' },
    { id: 'tr_relic_6',  type: 'relic', relicId: 'sterile_gloves', x: 268.0, y: -14.2, title: '無菌抗酸護手',   desc: '胃酸深溝暗室：攻擊 +10・毒霧與強酸減半' },
    { id: 'tr_relic_7',  type: 'relic', relicId: 'nephron_dew',    x: 548.0, y: -20.2, title: '腎元純化露滴',   desc: '腎盂清泉底層：藥丸上限 +2・治療 +25%' },
    { id: 'tr_relic_8',  type: 'relic', relicId: 'requiem_seal',   x: 690.0, y: -21.8, title: '白袍鎮魂聖徽',   desc: '深淵豎井密龕：對 Boss 傷害 +22%・連段上限提升' },
    { id: 'tr_relic_9',  type: 'relic', relicId: 'valkyrie_cloak', x: 642.0, y: 23.1,  title: '銀翼疾行披肩',   desc: '暴風雲端岩架：衝刺冷卻 -30%・無敵延長・移速 +10%' },
    { id: 'tr_relic_10', type: 'relic', relicId: 'moonlit_ring',   x: 156.0, y: -6.8,  title: '月影密窟指環',   desc: '水底氣室秘藏窟：EXP +30%・藥幣 +35%・暗牆提示' },

    // 14 Hidden Chests & White-Lily Lore Shards
    { id: 'tr_chest_attic',  type: 'chest', coins: 130, exp: 75,  x: 108.0, y: 8.1,   title: '閣樓古老藥匣', desc: '獲得 130 藥幣與臨床手記經驗！' },
    { id: 'tr_chest_clst',   type: 'chest', coins: 100, exp: 60,  x: 162.0, y: 4.2,   title: '角質暗壁金箱', desc: '擊碎裂壁發現的秘密藥箱！' },
    { id: 'tr_lore_grotto',  type: 'lore',  coins: 110, exp: 90,  x: 184.0, y: -6.8,  title: '水底氣室手記', desc: '「潛越角質深井之下，乃通往消化幽窟與月影指環的古老脈道…」' },
    { id: 'tr_lore_uri',     type: 'lore',  coins: 105, exp: 80,  x: 112.0, y: 15.6,  title: '氣道觀測日誌', desc: '「破開西側風化裂壁，便可直降祈禱聖殿的秘密閣樓。」' },
    { id: 'tr_chest_belfry', type: 'chest', coins: 125, exp: 85,  x: 238.0, y: 18.2,  title: '鐘塔藥師旅箱', desc: '獲得 125 藥幣與經驗！' },
    { id: 'tr_chest_lung',   type: 'chest', coins: 150, exp: 105, x: 656.0, y: 15.6,  title: '支氣管風室秘匣', desc: '獲得 150 藥幣與經驗！' },
    { id: 'tr_lore_cns',     type: 'lore',  coins: 175, exp: 120, x: 536.0, y: 36.8,  title: '血腦屏障聖典', desc: '「唯有能穿透星界之藥，方可淨化腦膜深處的雙球菌領主…」' },
    { id: 'tr_chest_cns',    type: 'chest', coins: 180, exp: 125, x: 268.0, y: 30.6,  title: '星界觀星寶匣', desc: '獲得 180 藥幣與星界手記經驗！' },
    { id: 'tr_chest_heart',  type: 'chest', coins: 165, exp: 115, x: 575.0, y: 8.8,   title: '吊燈棧道金匣', desc: '獲得 165 藥幣與經驗！' },
    { id: 'tr_chest_heart2', type: 'chest', coins: 155, exp: 105, x: 576.0, y: 0.6,   title: '主動脈中庭秘箱', desc: '獲得 155 藥幣與經驗！' },
    { id: 'tr_chest_gi',     type: 'chest', coins: 145, exp: 100, x: 296.0, y: -13.0, title: '酸池懸橋秘箱', desc: '獲得 145 藥幣與經驗！' },
    { id: 'tr_lore_renal',   type: 'lore',  coins: 165, exp: 120, x: 696.0, y: -14.2, title: '腎元濾網古錄', desc: '「自腎盂東端縱身躍下深淵，途中向左衝刺即可切入密龕。」' },
    { id: 'tr_chest_renal',  type: 'chest', coins: 170, exp: 125, x: 656.0, y: -11.8, title: '腎小管儲藥箱', desc: '獲得 170 藥幣與經驗！' },
    { id: 'tr_chest_icu',    type: 'chest', coins: 240, exp: 165, x: 586.0, y: -29.4, title: 'ICU 終局緊急藥櫃', desc: '獲得 240 藥幣與 165 經驗！' }
  ];

  // ---------------------------------------------------------------------------
  // 11. 48 名病原體配置（39 隻分布各層巡邏小怪 ＋ 9 隻純淨大殿高難 Boss！）
  // ---------------------------------------------------------------------------
  const enemies = [
    // Tier 0 (Y=0): 表皮聖殿 -> 心臟主迴廊
    { type: 'strep',        x: 74.0,  y: 0,     lv: 1 },
    { type: 'pyogenes',     x: 112.0, y: 0,     lv: 1 },
    { type: 'strep',        x: 158.0, y: 3.6,   lv: 2 },
    { type: 'haemo',        x: 176.0, y: 0,     lv: 2 },
    { type: 'pyogenes',     x: 214.0, y: 0,     lv: 2 },
    { type: 'strep',        x: 92.0,  y: 7.5,   lv: 3 }, // Attic guard
    { type: 'ca_mrsa',      x: 312.0, y: 0,     lv: 3 }, // Boss 1 (Arena 278..332, pure flat!)

    { type: 'entero',       x: 472.0, y: 0,     lv: 5 },
    { type: 'strep',        x: 502.0, y: 0,     lv: 5 },
    { type: 'pyogenes',     x: 568.0, y: 0,     lv: 6 },
    { type: 'entero',       x: 642.0, y: 0,     lv: 6 },
    { type: 'haemo',        x: 696.0, y: 0,     lv: 6 },
    { type: 'strep',        x: 520.0, y: 7.5,   lv: 5 }, // Heart Upper Gallery guard
    { type: 'haemo',        x: 638.0, y: 7.5,   lv: 6 }, // Heart Upper Gallery guard
    { type: 'mrsa',         x: 780.0, y: 0,     lv: 8 }, // Boss 5 (Arena 740..806, pure flat!)

    // Tier +1 (Y=+15): 上呼吸道 -> 肺部高塔
    { type: 'haemo',        x: 212.0, y: 15,    lv: 3 },
    { type: 'myco',         x: 248.0, y: 18.2,  lv: 4 },
    { type: 'haemo',        x: 288.0, y: 15,    lv: 4 },
    { type: 'hib_boss',     x: 342.0, y: 18.5,  lv: 4 }, // Boss 2 (Arena 308..364, pure flat!)

    { type: 'legion',       x: 514.0, y: 15,    lv: 5 },
    { type: 'myco',         x: 552.0, y: 18.0,  lv: 5 },
    { type: 'kleb',         x: 656.0, y: 15,    lv: 6 },
    { type: 'legion',       x: 716.0, y: 15,    lv: 6 },
    { type: 'pseudo',       x: 778.0, y: 18.2,  lv: 7 }, // Boss 3 (Arena 740..804, pure flat!)

    // Tier +2 (Y=+30): 腦部星界尖塔
    { type: 'meningo',      x: 454.0, y: 30,    lv: 6 },
    { type: 'haemo',        x: 504.0, y: 30,    lv: 7 },
    { type: 'meningo',      x: 632.0, y: 30,    lv: 7 },
    { type: 'meningo',      x: 274.0, y: 30,    lv: 7 }, // West Sky Vault guard
    { type: 'meningo_boss', x: 716.0, y: 30,    lv: 8 }, // Boss 4 (Arena 678..742, pure flat!)

    // Tier -1 (Y=-15): 胃腸深窖 -> 腎臟水道
    { type: 'ecoli',        x: 192.0, y: -15,   lv: 4 },
    { type: 'bact',         x: 236.0, y: -15,   lv: 5 },
    { type: 'ecoli',        x: 336.0, y: -15,   lv: 5 },
    { type: 'bact',         x: 188.0, y: -7.5,  lv: 5 }, // Sunken Grotto guard
    { type: 'cdiff',        x: 392.0, y: -15,   lv: 7 }, // Boss 6 (Arena 358..416, pure flat!)

    { type: 'ecoli',        x: 586.0, y: -15,   lv: 6 },
    { type: 'esbl',         x: 644.0, y: -15,   lv: 7 },
    { type: 'candida',      x: 676.0, y: -12.5, lv: 7 },
    { type: 'esbl',         x: 716.0, y: -15,   lv: 8 },
    { type: 'esbl_boss',    x: 778.0, y: -15,   lv: 9 }, // Boss 7 (Arena 740..804, pure flat!)

    // Tier -2 (Y=-30): ICU 終焉審判深淵
    { type: 'candida',      x: 526.0, y: -27.5, lv: 8 },
    { type: 'acineto',      x: 586.0, y: -30,   lv: 9 },
    { type: 'vre',          x: 642.0, y: -30,   lv: 10 }, // Boss 8 (Arena 606..666, pure flat!)
    { type: 'tb',           x: 694.0, y: -30,   lv: 10 },
    { type: 'acineto',      x: 718.0, y: -30,   lv: 10 },
    { type: 'esbl',         x: 696.0, y: -22.5, lv: 9 },  // Abyssal Alcove guard
    { type: 'crab',         x: 788.0, y: -30,   lv: 12 }  // Boss 9 (Arena 740..822, pure flat!)
  ];

  // Architectural decor markers (hanging gothic chandeliers)
  const decor = [
    { type: 'chandelier', x: 58,  y: 12.2 },
    { type: 'chandelier', x: 306, y: 11.4 },
    { type: 'chandelier', x: 468, y: 12.0 },
    { type: 'chandelier', x: 774, y: 11.4 },
    { type: 'chandelier', x: 336, y: 26.2 },
    { type: 'chandelier', x: 772, y: 26.2 },
    { type: 'chandelier', x: 710, y: 40.5 },
    { type: 'chandelier', x: 388, y: -4.0 },
    { type: 'chandelier', x: 772, y: -4.0 },
    { type: 'chandelier', x: 636, y: -19.0 },
    { type: 'chandelier', x: 782, y: -19.0 }
  ];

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

  // ONE SINGLE MASSIVE UNIFIED METROIDVANIA WORLD (`ROOMS[1]`)!
  const ROOMS = {
    1: {
      id: 1,
      regionId: 1,
      lymphId: 'lymph_skin',
      short: '生命聖殿・一體化立體迷宮',
      name: '白袍生命聖殿（八大器官 28 分區無縫立體迷宮）',
      theme: 'skin',
      fog: 0x0b1220,
      tint: 0x1e293b,
      width: 860,
      minY: -34,
      maxY: 42,
      benchX: 18.5,
      benchSeatY: 0.54,
      shopX: 27.5,
      isUnifiedWorld: true,
      decks,
      benches,
      shops,
      lymphNodes: Object.values(LYMPH_NODES),
      bossArenas: BOSS_ARENAS,
      zones: WORLD_ZONES,
      subZones: WORLD_ZONES,
      gaps: [],
      solids,
      platforms,
      crumblePlatforms,
      bouncePads,
      hazardZones,
      waterZones,
      windZones,
      secretWalls,
      treasures,
      levers,
      decor,
      pickups,
      enemies,
      exits: []
    }
  };

  // Deduplicated SVG map passage connections between all 28 interconnected zones!
  const MAP_CONNECTIONS = [];
  const _seen = new Set();
  WORLD_ZONES.forEach(z => {
    (z.links || []).forEach(tid => {
      const k = z.id < tid ? `${z.id}|${tid}` : `${tid}|${z.id}`;
      if (!_seen.has(k)) {
        _seen.add(k);
        MAP_CONNECTIONS.push([z.id, tid]);
      }
    });
  });

  global.REQUIEM_WORLD = {
    schemaVersion: 7,
    MAP_CANVAS_W,
    MAP_CANVAS_H,
    RELICS,
    ORGAN_REGIONS,
    WORLD_ZONES,
    LYMPH_NODES,
    BOSS_ARENAS,
    ROOMS,
    MAP_CONNECTIONS,
    getZoneAt
  };
})(typeof window !== 'undefined' ? window : globalThis);
