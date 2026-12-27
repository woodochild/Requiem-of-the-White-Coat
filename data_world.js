// =============================================================================
// 《白袍鎮魂曲：抗菌譜探險》 模組二 v4：8 大器官無縫連貫銀河惡魔城大世界 (data_world.js)
// ・徹底擺脫「一格一格房間黑屏切換」：1 大器官 = 1 張 256 單位超寬無縫連續探索大地圖！
// ・內建五大探索與互動環境機制：
//     1) 🌊 水下潛泳水窟 (waterZones)：浮力潛泳、氧氣換氣、水底隱藏寶箱與暗道
//     2) 🌬️ 上升氣流／支氣管風道 (windZones)：垂直氣流托升、橫向高速風道飛躍天頂
//     3) 🧱 可破壞裂縫菌膜牆 (secretWalls)：揮劍或下墜斬震碎，揭開背後隱藏聖物密室
//     4) ⚙️ 單向捷徑鐵門拉桿 (levers)：繞路探索後拉下機關打通捷徑
//     5) 💎 8 大臨床聖物 (RELICS) ＋ 24 隱藏寶箱與白百合記憶殘片 (treasures)
// ・完整保留全部 8 座淋巴節點、4 間藥局商店、14 個抗生素精靈聖匣與 9 場 Boss 戰
// =============================================================================
(function (global) {
  'use strict';

  const MAP_CANVAS_W = 1080;
  const MAP_CANVAS_H = 540;

  // ---------------------------------------------------------------------------
  // 1. 八大隱藏臨床聖物（永久被動探索與戰鬥強化）
  // ---------------------------------------------------------------------------
  const RELICS = {
    lily_plume: {
      id: 'lily_plume', regionId: 1, icon: '🤍', name: '白百合羽飾',
      effect: '跳躍力 +14%・空中滯空更輕盈',
      desc: '藏於表皮聖殿地下水渠深處的純白百合飾羽，令白袍藥師步伐如羽翼般輕靈。'
    },
    alveolar_mask: {
      id: 'alveolar_mask', regionId: 2, icon: '🫧', name: '肺泡氧氣面罩',
      effect: '水下氧氣消耗 -65%・水下泳速 +28%',
      desc: '氣道鐘塔風道頂端遺留的銀製呼吸面罩，可在深水暗窟從容潛泳探索。'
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
      desc: '白袍大藥師世代相傳的最終鎮魂徽章，喚醒體內所有抗生素精靈的極致共鳴。'
    }
  };

  // ---------------------------------------------------------------------------
  // 2. 八大器官連續大世界設定
  // ---------------------------------------------------------------------------
  const ORGAN_REGIONS = [
    {
      id: 1, key: 'skin', name: '一・表皮藥局聖殿', short: '表皮藥局', color: '#38bdf8',
      tint: 0x38bdf8, fog: 0x0b1526, baseLv: 1, rowY: 36,
      lymphId: 'lymph_skin', lymphName: '表皮腋下淋巴結', lymphDesc: '1-表皮聖殿起點',
      mobsEarly: ['strep', 'pyogenes'], mobsLate: ['pyogenes', 'strep', 'ecoli'],
      bossType: 'ca_mrsa', bossName: 'CA-MRSA 膿瘍領主',
      relicId: 'lily_plume', hasShop: true,
      subZones: [
        { x1: 0,   x2: 46,  name: '祈禱藥局中庭' },
        { x1: 46,  x2: 92,  name: '角質石階外廊' },
        { x1: 92,  x2: 136, name: '地下水渠暗窟' },
        { x1: 136, x2: 176, name: '真皮斷橋與風塔' },
        { x1: 176, x2: 214, name: '琥珀獵人迴廊' },
        { x1: 214, x2: 260, name: '膿瘍領主大聖堂' }
      ],
      pickups: [
        { x: 158, y: 10.6, drugId: 'augmentin',   label: '聖盾雙生騎士 (Augmentin)' },
        { x: 198, y: 5.8,  drugId: 'doxycycline', label: '琥珀獵人 (Doxycycline)' }
      ],
      lore: { title: '白百合手記 I・表皮初淪', desc: '「金黃膿霧自毛囊滲入祈禱室，唯有正確的 β-內醯胺禱詞能止住潰瘍蔓延。」' }
    },
    {
      id: 2, key: 'uri', name: '二・上呼吸道迴廊', short: '上呼吸道', color: '#2dd4bf',
      tint: 0x2dd4bf, fog: 0x091a1d, baseLv: 3, rowY: 98,
      lymphId: 'lymph_uri', lymphName: '頸部深層淋巴結', lymphDesc: '2-上呼吸道起點',
      mobsEarly: ['haemo', 'myco'], mobsLate: ['haemo', 'strep', 'myco'],
      bossType: 'hib_boss', bossName: '產酶巨蛾 H. influenzae',
      relicId: 'alveolar_mask', hasShop: false,
      subZones: [
        { x1: 0,   x2: 46,  name: '鼻腔玄關聖庭' },
        { x1: 46,  x2: 92,  name: '鼻竇迴音石階' },
        { x1: 92,  x2: 136, name: '扁桃腺淹水暗渠' },
        { x1: 136, x2: 176, name: '聲門上升風道塔' },
        { x1: 176, x2: 214, name: '纖毛疾風試煉殿' },
        { x1: 214, x2: 260, name: '產酶巨蛾尖塔殿' }
      ],
      pickups: [
        { x: 158, y: 10.6, drugId: 'azithromycin', label: '星塵弓靈 (Azithromycin)' },
        { x: 198, y: 5.8,  drugId: 'levofloxacin', label: '疾風刺客 (Levofloxacin)' }
      ],
      lore: { title: '白百合手記 II・無壁幽影', desc: '「支原體沒有細胞壁，普通聖劍穿過如空霧；必須召請大環內酯與氟喹諾酮星矢。」' }
    },
    {
      id: 3, key: 'lung', name: '三・肺部高塔與支氣管', short: '肺部高塔', color: '#60a5fa',
      tint: 0x60a5fa, fog: 0x0a1428, baseLv: 5, rowY: 160,
      lymphId: 'lymph_lung', lymphName: '肺門支氣管淋巴結', lymphDesc: '3-肺部高塔起點',
      mobsEarly: ['legion', 'kleb'], mobsLate: ['kleb', 'legion', 'tb'],
      bossType: 'pseudo', bossName: '綠膿桿菌王 P. aeruginosa',
      relicId: 'silver_steth', hasShop: true,
      surfactantZone: true,
      subZones: [
        { x1: 0,   x2: 46,  name: '氣管分岔聖門' },
        { x1: 46,  x2: 92,  name: '支氣管石階大廳' },
        { x1: 92,  x2: 136, name: '肺積水潛泳暗池' },
        { x1: 136, x2: 176, name: '肺泡上升氣流觀星塔' },
        { x1: 176, x2: 214, name: '銀翼生物膜長殿' },
        { x1: 214, x2: 260, name: '毒霧肺泡大聖堂' }
      ],
      pickups: [
        { x: 158, y: 10.6, drugId: 'cefepime', label: '蒼藍長槍騎士 (Cefepime)' },
        { x: 198, y: 5.8,  drugId: 'tazocin',  label: '銀翼劍舞者 (Tazocin)' }
      ],
      lore: { title: '白百合手記 III・表面張力素之霧', desc: '「肺泡表層的脂霧會吞噬達托黴素雷鞭；唯有抗綠膿蒼藍長槍與銀翼雙刃能切開毒幕。」' }
    },
    {
      id: 4, key: 'cns', name: '四・腦部血腦屏障尖塔', short: '腦部尖塔', color: '#818cf8',
      tint: 0x818cf8, fog: 0x0d102b, baseLv: 7, rowY: 222,
      lymphId: 'lymph_cns', lymphName: '枕下腦膜淋巴通道', lymphDesc: '4-腦部尖塔起點',
      mobsEarly: ['meningo', 'strep'], mobsLate: ['meningo', 'kleb', 'haemo'],
      bossType: 'meningo_boss', bossName: '抗藥腦膜炎守衛',
      relicId: 'bbb_key', hasShop: false,
      bbbFromX: 110,
      subZones: [
        { x1: 0,   x2: 46,  name: '顱底白石迴廊' },
        { x1: 46,  x2: 92,  name: '硬腦膜石階長梯' },
        { x1: 92,  x2: 136, name: '腦脊髓液幽深暗湖' },
        { x1: 136, x2: 176, name: '血腦屏障星界風塔' },
        { x1: 176, x2: 214, name: '脈絡叢審判迴廊' },
        { x1: 214, x2: 260, name: '腦膜聖潔大聖堂' }
      ],
      pickups: [
        { x: 158, y: 10.6, drugId: 'ceftriaxone', label: '蒼穹光槍姬 (Ceftriaxone)' }
      ],
      lore: { title: '白百合手記 IV・星界血腦關隘', desc: '「唯有能穿透血腦屏障的頭孢曲松、頭孢吡肟、美羅培南與利奈唑胺，方能觸及神殿核心。」' }
    },
    {
      id: 5, key: 'heart', name: '五・心臟與主動脈迴廊', short: '心臟血脈', color: '#fbbf24',
      tint: 0xfbbf24, fog: 0x1a1014, baseLv: 9, rowY: 284,
      lymphId: 'lymph_heart', lymphName: '縱膈心包淋巴結', lymphDesc: '5-心臟血脈起點',
      mobsEarly: ['strep', 'entero'], mobsLate: ['entero', 'pyogenes', 'strep'],
      bossType: 'mrsa', bossName: 'MRSA 抗藥金黃領主',
      relicId: 'cardiac_crest', hasShop: true,
      subZones: [
        { x1: 0,   x2: 46,  name: '主動脈大迴廊' },
        { x1: 46,  x2: 92,  name: '瓣膜金階殿堂' },
        { x1: 92,  x2: 136, name: '深紅血流潛泳渠' },
        { x1: 136, x2: 176, name: '心房脈衝風塔' },
        { x1: 176, x2: 214, name: '雷霆光鞭奔湧殿' },
        { x1: 214, x2: 260, name: '抗藥審判大心室' }
      ],
      pickups: [
        { x: 158, y: 10.6, drugId: 'vancomycin', label: '金珀聖錘守護者 (Vancomycin)' },
        { x: 198, y: 5.8,  drugId: 'daptomycin', label: '雷霆光鞭使 (Daptomycin)' }
      ],
      lore: { title: '白百合手記 V・萬古金錘之誓', desc: '「當心瓣膜覆滿耐甲氧西林金盾，唯有萬古黴素重錘與達托黴素雷鞭能擊碎贅生物。」' }
    },
    {
      id: 6, key: 'gi', name: '六・胃腸道深窖', short: '胃腸深窖', color: '#a855f7',
      tint: 0xa855f7, fog: 0x130b1f, baseLv: 11, rowY: 346,
      lymphId: 'lymph_gi', lymphName: '腸繫膜深窖淋巴結', lymphDesc: '6-胃腸深窖起點',
      mobsEarly: ['ecoli', 'bact'], mobsLate: ['bact', 'candida', 'ecoli'],
      bossType: 'cdiff', bossName: '困難梭狀桿菌王 C. difficile',
      relicId: 'sterile_gloves', hasShop: false,
      subZones: [
        { x1: 0,   x2: 46,  name: '胃幽門沉降聖口' },
        { x1: 46,  x2: 92,  name: '絨毛石階密廊' },
        { x1: 92,  x2: 136, name: '消化液幽暗潛池' },
        { x1: 136, x2: 176, name: '幽紫提燈氣流塔' },
        { x1: 176, x2: 214, name: '翡翠聖杯胞子殿' },
        { x1: 214, x2: 260, name: '偽膜深窖大聖堂' }
      ],
      pickups: [
        { x: 158, y: 10.6, drugId: 'metronidazole', label: '幽紫提燈修女 (Metronidazole)' },
        { x: 198, y: 5.8,  drugId: 'fluconazole',   label: '翡翠聖杯修女 (Fluconazole)' }
      ],
      lore: { title: '白百合手記 VI・厭氧與菌群失衡', desc: '「濫用廣效藥將喚醒深窖裡的偽膜巨獸；幽紫提燈與口服萬古黴素方是最終解藥。」' }
    },
    {
      id: 7, key: 'renal', name: '七・腎臟與泌尿道水道', short: '腎臟水道', color: '#34d399',
      tint: 0x34d399, fog: 0x071a16, baseLv: 13, rowY: 408,
      lymphId: 'lymph_renal', lymphName: '腹膜後腎門淋巴結', lymphDesc: '7-腎臟水道起點',
      mobsEarly: ['ecoli', 'entero'], mobsLate: ['esbl', 'entero', 'candida'],
      bossType: 'esbl_boss', bossName: 'ESBL 超廣譜抗藥領主',
      relicId: 'nephron_dew', hasShop: true,
      subZones: [
        { x1: 0,   x2: 46,  name: '腎皮質瀑布中庭' },
        { x1: 46,  x2: 92,  name: '鮑氏囊拱橋石階' },
        { x1: 92,  x2: 136, name: '遠曲小管深水暗渠' },
        { x1: 136, x2: 176, name: '白金熾天使水霧風塔' },
        { x1: 176, x2: 214, name: '集尿管雙水閘長殿' },
        { x1: 214, x2: 260, name: '腎盂濾網大聖堂' }
      ],
      pickups: [
        { x: 158, y: 10.6, drugId: 'meropenem', label: '白金熾天使 (Meropenem)' }
      ],
      lore: { title: '白百合手記 VII・最後防線碳青黴烯', desc: '「產 ESBL 的銀甲菌群能瓦解多數頭孢菌素；白金熾天使美羅培南的羽光仍能淨化之，但切記慎用。」' }
    },
    {
      id: 8, key: 'icu', name: '八・ICU 終焉深淵', short: 'ICU 深淵', color: '#f43f5e',
      tint: 0xf43f5e, fog: 0x180710, baseLv: 15, rowY: 470,
      lymphId: 'lymph_icu', lymphName: '終焉核心淋巴聖壇', lymphDesc: '8-ICU 深淵起點',
      mobsEarly: ['esbl', 'acineto'], mobsLate: ['acineto', 'candida', 'tb'],
      midBossType: 'vre', bossType: 'crab', bossName: '終局 CRAB 泛抗藥審判神',
      relicId: 'requiem_seal', hasShop: false,
      subZones: [
        { x1: 0,   x2: 46,  name: '隔離病房深淵前哨' },
        { x1: 46,  x2: 92,  name: '呼吸器導管石階' },
        { x1: 92,  x2: 136, name: '無菌寒液深淵暗潭' },
        { x1: 136, x2: 176, name: 'VRE 鎖鏈審判風塔' },
        { x1: 176, x2: 214, name: '禁忌黑荊棘血殿' },
        { x1: 214, x2: 260, name: '終局 CRAB 審判座' }
      ],
      pickups: [
        { x: 122, y: 5.4,  drugId: 'linezolid', label: '赤紅星火法師 (Linezolid)' },
        { x: 198, y: 5.8,  drugId: 'colistin',  label: '禁忌黑荊棘魔女 (Colistin)' }
      ],
      lore: { title: '白百合手記 VIII・白袍鎮魂曲', desc: '「即便泛抗藥深淵降臨，赤紅星火與最後防線黑荊棘仍會響應祈禱，直到所有器官重歸寂靜純白。」' }
    }
  ];

  // ---------------------------------------------------------------------------
  // 3. 8 座區域淋巴傳送節點
  // ---------------------------------------------------------------------------
  const LYMPH_NODES = {};
  ORGAN_REGIONS.forEach(reg => {
    LYMPH_NODES[reg.lymphId] = {
      id: reg.lymphId,
      regionId: reg.id,
      roomId: reg.id,
      x: 7.5,
      name: reg.lymphName,
      desc: reg.lymphDesc,
      mapX: 86,
      mapY: reg.rowY + 22
    };
  });

  // ---------------------------------------------------------------------------
  // 4. 連續大世界地形建構器（每器官 260 單位：聖殿→立體石階→水下暗窟→風道鐘塔→秘密牆→試煉殿→Boss大聖堂）
  // ---------------------------------------------------------------------------
  function buildContinuousOrganLayout(reg) {
    const r = reg.id;
    const width = 260;
    const flip = (r % 2 === 0);

    // Real floor gaps:
    //  Gap 1 (x=94..128): SWIMMABLE UNDERWATER BASIN! (Instead of instant death, you dive into water down to y = -4.2!)
    //  Gap 2 (x=140..150): Glowing Updraft Wind Chasm (updraft carries you up to the 4-story Bell-Tower Spire!)
    //  Gap 3 (x=176..184): Narrow broken bridge jump right before mid-organ respite bench
    const gaps = [
      { x1: 94,  x2: 128, isWater: true },
      { x1: 140, x2: 150, isWater: false },
      { x1: 176, x2: 184, isWater: false }
    ];

    // Swimmable Underwater Basin(s) — player splashes in, dives freely, hunts sunken chest/relic!
    const waterTintMap = {
      1: 0x0ea5e9, 2: 0x14b8a6, 3: 0x3b82f6, 4: 0x6366f1,
      5: 0xe11d48, 6: 0x8b5cf6, 7: 0x10b981, 8: 0x475569
    };
    const waterZones = [
      {
        id: `water_${r}_main`,
        x1: 93.8, x2: 128.2,
        surfaceY: -0.35, bottomY: -4.4,
        tint: waterTintMap[r] || 0x0ea5e9,
        label: reg.subZones[2].name
      }
    ];
    // Organ 7 (Renal Aqueduct) gets a bonus second crystal stream in the gauntlet hall!
    if (r === 7) {
      gaps.push({ x1: 196, x2: 208, isWater: true });
      waterZones.push({
        id: `water_${r}_gauntlet`,
        x1: 195.8, x2: 208.2,
        surfaceY: -0.35, bottomY: -3.6,
        tint: 0x34d399,
        label: '集尿管清泉池'
      });
    }

    // Glowing Air Updrafts & Horizontal Wind Tunnels!
    const windTint = reg.tint;
    const windZones = [
      // Main Vertical Bell-Tower Updraft Shaft (lifts player smoothly from y=-1 up to y=11.5!)
      { id: `wind_${r}_spire1`, x1: 141.5, x2: 148.5, y1: -1.5, y2: 11.2, vx: 0, vy: 15.8, tint: windTint, label: '上升氣流豎井' },
      // Secondary Spire Boost Updraft on the right side of the tower
      { id: `wind_${r}_spire2`, x1: 165.5, x2: 171.5, y1: 1.5,  y2: 11.5, vx: 0, vy: 14.5, tint: windTint, label: '高空回流風柱' },
      // Horizontal Tailwind Tunnel gliding high above the Underwater Basin!
      { id: `wind_${r}_jet`,    x1: 96.0,  x2: 126.0, y1: 4.8,  y2: 7.4,  vx: 11.5, vy: 1.4, tint: windTint, label: '高空順風通道' }
    ];
    // Organ 2 & 3 (Airways / Lung) get an extra horizontal & vertical bronchial updraft right in the stone cloister!
    if (r === 2 || r === 3) {
      windZones.push({ id: `wind_${r}_bronch`, x1: 68.0, x2: 74.0, y1: 0.0, y2: 8.8, vx: 0, vy: 15.2, tint: 0x38bdf8, label: '支氣管上升氣流' });
    }

    // Solid Stepped Gothic Stone Terraces (Multi-elevation architecture across the 260-unit world!)
    const solids = [
      // Section 1: Sanctuary right exit steps
      { x: 42,  w: 10, h: 1.4 },
      // Section 2: Stepped Terrace Cloister (varied per odd/even organ!)
      flip ? { x: 58, w: 12, h: 2.2 } : { x: 57, w: 11, h: 1.6 },
      flip ? { x: 74, w: 13, h: 3.4 } : { x: 73, w: 12, h: 2.8 },
      { x: 89,  w: 9,  h: 1.6 },
      // Section 3: Underwater Basin floor ledges & sunken cavern island
      { x: 111, w: 10, h: -2.2, underwaterFloor: true }, // sunken ruin island inside the water
      // Section 4: Spire Base & Bell-Tower solid foundations
      { x: 134, w: 10, h: 1.8 },
      { x: 158, w: 14, h: 2.4 },
      { x: 173, w: 6,  h: 1.5 },
      // Section 5: Mid-Sanctuary & Gauntlet elevated terraces
      { x: 192, w: 12, h: 1.4 },
      { x: 206, w: 10, h: 2.4 },
      // Section 6: Boss Cathedral flanking plinths
      { x: 220, w: 7,  h: 1.2 },
      { x: 252, w: 7,  h: 1.2 }
    ].filter(s => !s.underwaterFloor); // keep walkable ground solids clean; underwater floor handled by waterZones!

    // Floating Mossy Stone Platforms (High-road routes, Bell-Tower ascent, Secret Alcoves!)
    const platforms = [
      // Section 1 & 2 upper cloister route
      { x: 34,  y: 2.8,  w: 6.5 },
      { x: 50,  y: 4.6,  w: 7.5 },
      { x: 66,  y: 6.2,  w: 8.5 }, // Upper secret chest platform!
      { x: 82,  y: 4.8,  w: 7.5 },
      // Section 3: Broken bridge stones above the Underwater Basin (choose high-road wind glide OR dive underwater!)
      { x: 102, y: 2.4,  w: 5.5 },
      { x: 111, y: 3.8,  w: 6.5 },
      { x: 120, y: 2.6,  w: 5.5 },
      { x: 111, y: 7.6,  w: 9.0 }, // Sky alcove reachable via Horizontal Tailwind or Spire Updraft!
      // Section 4: 4-Story Bell-Tower Spire (climbed with Updraft Air Vents!)
      { x: 154, y: 4.8,  w: 8.0 },
      { x: 145, y: 7.2,  w: 7.0 },
      { x: 158, y: 9.6,  w: 11.5 }, // Summit Spirit Shrine (y = 10.6 pickup!)
      { x: 172, y: 6.2,  w: 7.0 },
      // Section 5: Gauntlet Hall upper gallery (second spirit shrine at x=198, y=5.8)
      { x: 180, y: 2.6,  w: 5.0 },
      { x: 198, y: 4.9,  w: 9.5 },
      { x: 210, y: 5.6,  w: 6.5 },
      // Section 6: Grand Boss Cathedral arena platforms
      { x: 229, y: 3.1,  w: 7.0 },
      { x: 238, y: 5.0,  w: 8.5 },
      { x: 247, y: 3.1,  w: 7.0 }
    ];

    // Cracked Breakable Biofilm / Secret Walls (3 hits or 1 Down-Air Plunge to shatter!)
    //  Wall 1: At x=82, y=0..3.6 guarding a hidden alcove / relic or chest in the cloister!
    //  Wall 2: At x=164.5, y=2.4..5.6 on the Bell-Tower base guarding the Organ Relic Sanctuary!
    const secretWalls = [
      {
        id: `sw_${r}_cloister`,
        x: 61.5, y: 4.6, w: 1.5, h: 3.2, hp: 3, maxHp: 3,
        tint: reg.tint, hint: '裂紋菌膜石壁（攻擊或下墜斬震碎！）'
      },
      {
        id: `sw_${r}_relic`,
        x: 164.5, y: 2.4, w: 1.6, h: 3.4, hp: 3, maxHp: 3,
        tint: 0xfde047, hint: '隱藏聖物暗壁（連斬破牆！）'
      }
    ];

    // One-Way Shortcut Iron Gate & Pullable Lever (Pull lever on upper platform x=171, y=6.2 to raise gate at x=131!)
    const levers = [
      {
        id: `lever_${r}_main`,
        x: 171.5, y: 6.2,
        gateX: 132.5, gateY: 1.8, gateH: 3.8,
        label: '拉下捷徑鐵閘機關'
      }
    ];

    // Hidden Collectibles (1 Permanent Relic + 2 Hidden Chests + 1 White-Lily Lore Fragment per Organ = 32 Total!)
    // Put Relic in varied iconic locations per organ (alternating Underwater Sunken Cave vs Behind Breakable Secret Wall vs Wind-Tower Sky Alcove!)
    const relicSpot =
      (r % 3 === 1) ? { x: 111.0, y: -3.7, spotHint: '水下暗窟深處' } :
      (r % 3 === 2) ? { x: 168.5, y: 2.4,  spotHint: '破牆聖物密室' } :
                      { x: 111.0, y: 7.6,  spotHint: '高空風道秘境' };

    const relic = RELICS[reg.relicId];
    const treasures = [
      {
        id: `relic_${reg.relicId}`,
        type: 'relic',
        relicId: reg.relicId,
        x: relicSpot.x,
        y: relicSpot.y,
        title: `${relic.icon} 臨床聖物：${relic.name}`,
        desc: `${relic.effect}（${relicSpot.spotHint}）`
      },
      {
        id: `chest_${r}_1`,
        type: 'chest',
        x: 65.5,
        y: 6.2,
        coins: 75 + r * 20,
        exp: 60 + r * 18,
        title: '隱藏石階聖匣',
        desc: '藏於裂紋暗壁後方的哥德藥劑寶箱'
      },
      {
        id: `chest_${r}_2`,
        type: 'chest',
        x: (r % 3 === 1) ? 168.5 : 111.0,
        y: (r % 3 === 1) ? 2.4 : -3.7,
        coins: 95 + r * 25,
        exp: 80 + r * 22,
        title: (r % 3 === 1) ? '鐘塔密室寶箱' : '沉沒水底寶箱',
        desc: (r % 3 === 1) ? '敲碎隱藏暗壁發掘的秘寶' : '潛入深水暗窟打撈的藥師遺箱'
      },
      {
        id: `lore_${r}`,
        type: 'lore',
        x: (r % 3 === 0) ? 168.5 : 111.0,
        y: (r % 3 === 0) ? 2.4 : 7.6,
        coins: 45 + r * 12,
        exp: 90 + r * 25,
        title: reg.lore.title,
        desc: reg.lore.desc
      }
    ];

    // Environmental Storytelling Props across the 260-unit Continuous Cathedral
    const decor = [
      { type: 'candelabra', x: 28,  y: 0 },
      { type: 'ruined_arch', x: 46, y: 0 },
      { type: 'candelabra', x: 58,  y: flip ? 2.2 : 1.6 },
      { type: 'crystal_cluster', x: 74, y: flip ? 3.4 : 2.8 },
      { type: 'ruined_arch', x: 89, y: 0 },
      { type: 'crystal_cluster', x: 111, y: -4.2 }, // Glowing underwater crystal cluster!
      { type: 'candelabra', x: 134, y: 1.8 },
      { type: 'ruined_arch', x: 158, y: 0 },
      { type: 'crystal_cluster', x: 158, y: 9.6 },
      { type: 'candelabra', x: 189, y: 0 },
      { type: 'ruined_arch', x: 206, y: 0 },
      { type: 'candelabra', x: 224, y: 0 },
      { type: 'candelabra', x: 248, y: 0 },
      { type: 'crystal_cluster', x: 236, y: 0 },
      { type: 'fg_pillar', x: 38 },
      { type: 'fg_pillar', x: 84 },
      { type: 'fg_pillar', x: 136 },
      { type: 'fg_pillar', x: 194 },
      { type: 'fg_pillar', x: 222 }
    ];

    // Two Respite Benches per Continuous Organ: Start Sanctuary + Mid-Organ Checkpoint before Boss!
    const benches = [
      { x: 16.5, seatY: 0.54 },
      { x: 187.5, seatY: 0.54 }
    ];

    return { width, solids, gaps, platforms, waterZones, windZones, secretWalls, levers, treasures, decor, benches };
  }

  function surfaceYAt(layout, x) {
    let h = 0;
    for (let i = 0; i < layout.solids.length; i++) {
      const s = layout.solids[i];
      if (Math.abs(x - s.x) <= s.w / 2) h = Math.max(h, s.h);
    }
    return h;
  }

  // ---------------------------------------------------------------------------
  // 5. 組裝 8 大無縫器官世界 (ROOMS[1..8])
  // ---------------------------------------------------------------------------
  const ROOMS = {};
  const MAP_CONNECTIONS = [];
  const isFlyType = (t) => (t === 'haemo' || t === 'myco' || t === 'legion' || t === 'candida');

  ORGAN_REGIONS.forEach((reg, idx) => {
    const id = reg.id;
    const layout = buildContinuousOrganLayout(reg);
    const exits = [];

    if (idx > 0) {
      const prevReg = ORGAN_REGIONS[idx - 1];
      exits.push({
        side: 'left',
        x: 2.8,
        y: 0,
        target: prevReg.id,
        spawnX: 253,
        seamless: false,
        label: `◀ 返回【${prevReg.short}】`
      });
    }
    if (idx < ORGAN_REGIONS.length - 1) {
      const nextReg = ORGAN_REGIONS[idx + 1];
      exits.push({
        side: 'right',
        x: layout.width - 2.6,
        y: 0,
        target: nextReg.id,
        spawnX: 5.5,
        seamless: false,
        label: `前往【${nextReg.short}】▶`
      });
      MAP_CONNECTIONS.push([id, nextReg.id]);
    }

    // Enemies distributed organically across the 260-unit continuous world (AI activates smoothly when near player!)
    const enemies = [];
    const patrolSpots = [
      { x: 44,  pool: reg.mobsEarly, lvOff: 0 },
      { x: 58,  pool: reg.mobsEarly, lvOff: 0 },
      { x: 75,  pool: reg.mobsEarly, lvOff: 1 },
      { x: 111, pool: reg.mobsEarly, lvOff: 1, highY: 4.2 }, // Over water bridge
      { x: 135, pool: reg.mobsLate,  lvOff: 1 },
      { x: 158, pool: reg.mobsLate,  lvOff: 2 },
      { x: 196, pool: reg.mobsLate,  lvOff: 2 },
      { x: 207, pool: reg.mobsLate,  lvOff: 2 }
    ];
    patrolSpots.forEach((sp, k) => {
      let eType = sp.pool[(id + k) % sp.pool.length];
      if (eType === 'candida' && id < 6) eType = 'bact';
      if (eType === 'bact' && id < 6) eType = 'ecoli';
      const ey = isFlyType(eType) ? (sp.highY || 3.8) : (sp.highY ? 3.8 : surfaceYAt(layout, sp.x));
      enemies.push({ type: eType, x: sp.x, y: ey, lv: Math.max(1, reg.baseLv + sp.lvOff) });
    });

    // Mid-Boss VRE in Organ 8 Spire!
    if (reg.midBossType) {
      enemies.push({ type: reg.midBossType, x: 158, y: 2.4, lv: reg.baseLv + 2 });
    }

    // Grand Organ Boss at the Eastern Cathedral (x = 238)!
    const bossFly = (reg.bossType === 'hib_boss' || reg.bossType === 'pseudo');
    enemies.push({
      type: reg.bossType,
      x: 238,
      y: bossFly ? 3.5 : 0,
      lv: reg.baseLv + 3,
      arenaX1: 215,
      arenaX2: 256
    });

    ROOMS[id] = {
      id,
      regionId: id,
      subId: 1,
      archetype: 'continuous',
      name: reg.name,
      short: `${id}-${reg.subZones[0].name}`,
      desc: id === 1
        ? '連貫無縫探索八大器官：潛泳地下水窟、乘風道登鐘塔、震碎裂紋暗牆尋找隱藏聖物！'
        : `連貫無縫探索【${reg.name}】・隱藏聖物、水下暗窟、上升風道與 Boss 聖堂一路直通`,
      width: layout.width,
      tint: reg.tint,
      fog: reg.fog,
      isBossRoom: false,
      bossZoneX: 215,
      surfactantZone: !!reg.surfactantZone,
      bbbShield: false,
      bbbFromX: reg.bbbFromX || null,
      benchX: layout.benches[0].x,
      benchSeatY: layout.benches[0].seatY,
      benches: layout.benches,
      shopX: reg.hasShop ? 24.5 : null,
      lymphId: reg.lymphId,
      subZones: reg.subZones,
      solids: layout.solids,
      gaps: layout.gaps,
      platforms: layout.platforms,
      waterZones: layout.waterZones,
      windZones: layout.windZones,
      secretWalls: layout.secretWalls,
      levers: layout.levers,
      treasures: layout.treasures,
      decor: layout.decor,
      exits,
      pickups: reg.pickups.slice(),
      enemies,
      mapRect: {
        x: 70,
        y: reg.rowY,
        w: 940,
        h: 44
      }
    };
  });

  // 3 Cross-Organ Secret Vertical Shortcuts (Connects the 8 continuous worlds vertically!)
  const SHORTCUTS = [
    { from: 2, fromSide: 'down', fromX: 111, fromY: 3.8, to: 5, toSide: 'up', toX: 42, toY: 1.4, toLabel: '↓ 秘密捷徑：五・心臟主動脈', backLabel: '↑ 秘密捷徑：二・上呼吸道' },
    { from: 4, fromSide: 'down', fromX: 111, fromY: 3.8, to: 7, toSide: 'up', toX: 42, toY: 1.4, toLabel: '↓ 秘密捷徑：七・腎臟水道',   backLabel: '↑ 秘密捷徑：四・腦部尖塔' },
    { from: 6, fromSide: 'down', fromX: 111, fromY: 3.8, to: 8, toSide: 'up', toX: 42, toY: 1.4, toLabel: '↓ 秘密捷徑：八・ICU 深淵',    backLabel: '↑ 秘密捷徑：六・胃腸深窖' }
  ];
  SHORTCUTS.forEach(sc => {
    const rA = ROOMS[sc.from], rB = ROOMS[sc.to];
    if (!rA || !rB) return;
    rA.exits.push({ side: sc.fromSide, x: sc.fromX, y: sc.fromY, target: sc.to, spawnX: sc.toX, seamless: false, label: sc.toLabel });
    rB.exits.push({ side: sc.toSide, x: sc.toX, y: sc.toY, target: sc.from, spawnX: sc.fromX, seamless: false, label: sc.backLabel });
    MAP_CONNECTIONS.push([sc.from, sc.to]);
  });

  global.REQUIEM_WORLD = {
    schemaVersion: 4,
    MAP_CANVAS_W,
    MAP_CANVAS_H,
    RELICS,
    ORGAN_REGIONS,
    LYMPH_NODES,
    ROOMS,
    MAP_CONNECTIONS,
    ROOM_OVERRIDES: {}
  };
})(typeof window !== 'undefined' ? window : globalThis);
