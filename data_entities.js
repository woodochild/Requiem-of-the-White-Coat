// =============================================================================
// 《白袍鎮魂曲：抗菌譜探險》 模組一：實體、精靈、抗菌譜與商店資料 (data_entities.js)
// 包含：15 位抗生素精靈、42 槽原圖清單、23 種病原體 (14小怪 + 9 Boss) 6招狂暴設定、
//      15×23 臨床抗菌譜判定矩陣、裝備商店與音效槽位設定
// =============================================================================
(function (global) {
  'use strict';

  // ---------------------------------------------------------------------------
  // 1. 15 位抗生素精靈 (DRUGS)
  // ---------------------------------------------------------------------------
  const DRUGS = [
    {
      id: 'cefazolin', spiritKey: 'spirit_cefazolin', slot: 1, short: 'CEZ', name: 'Cefazolin',
      zhTitle: '銀白聖劍騎士', drugClass: '一代頭孢菌素', key: '1',
      cd: 0.36, dmg: 26, range: 4.0, color: '#e0f2fe', hex: 0xe0f2fe,
      attackStyle: 'sword_combo3',
      ultName: '聖殿斷罪・十連天劍陣', ultSub: 'LAST RITE — TENFOLD CATHEDRAL BLADES',
      ultDesc: '召喚十柄巨型銀白光劍懸空齊射貫穿全場，最終聖劍天降劈開大地！', ultStyle: 'sky_swords',
      codex: '基礎革蘭氏陽性與社區常見 G(-)（肺鏈、化膿鏈、大腸、克雷伯）；不涵蓋 MRSA、腸球菌、非典型、綠膿、厭氧與 ESBL。'
    },
    {
      id: 'augmentin', spiritKey: 'spirit_augmentin', slot: 2, short: 'AMC', name: 'Augmentin',
      zhTitle: '雙生盾劍士', drugClass: '胺基青黴素＋酵素抑制劑', key: '2',
      cd: 0.48, dmg: 30, range: 5.0, color: '#6ee7b7', hex: 0x6ee7b7,
      attackStyle: 'twin_shield_wave',
      ultName: '翡翠聖盾・大教堂障壁衝擊', ultSub: 'LAST RITE — CLAVULANATE AEGIS BASTION',
      ultDesc: '展開貫穿天地的翡翠聖盾震碎全場敵彈，並推壓出毀滅性破酶聖光衝擊波！', ultStyle: 'aegis_fortress',
      codex: '內含 Clavulanate 破除常見 β-內醯胺酶！專克產酶流感嗜血桿菌，並涵蓋腸球菌與厭氧脆弱擬桿菌。'
    },
    {
      id: 'azithromycin', spiritKey: 'spirit_azithro', slot: 3, short: 'AZM', name: 'Azithromycin',
      zhTitle: '銀青星塵弓靈', drugClass: '巨環類抗生素', key: '3',
      cd: 0.48, dmg: 28, range: 9.0, color: '#67e8f9', hex: 0x67e8f9,
      attackStyle: 'homing_arrows3',
      ultName: '極寒星雨・千矢貫穹', ultSub: 'LAST RITE — CRYOGENIC STARFALL BARRAGE',
      ultDesc: '躍向蒼穹齊射二十餘道極寒冰晶長矢覆蓋全場，凍結並粉碎胞內病原體！', ultStyle: 'frost_arrow_rain',
      codex: '抑制 50S 核糖體，專克無細胞壁「肺炎黴漿菌」與胞內「退伍軍人菌」；不涵蓋常見腸桿菌與 MRSA。'
    },
    {
      id: 'doxycycline', spiritKey: 'spirit_doxy', slot: 4, short: 'DOX', name: 'Doxycycline',
      zhTitle: '琥珀狩獵者', drugClass: '四環黴素類', key: '4',
      cd: 0.54, dmg: 32, range: 8.8, color: '#fcd34d', hex: 0xfcd34d,
      attackStyle: 'amber_snipe_arrow',
      ultName: '琥珀軌道・貫界狙擊砲', ultSub: 'LAST RITE — AMBER HYPER-RAIL CANNON',
      ultDesc: '展開黃金瞄準法陣，發射橫貫整座聖殿的琥珀超電磁狙擊光洪！', ultStyle: 'amber_railgun',
      codex: '社區型 CA-MRSA 口服王牌！同時有效克制無細胞壁黴漿菌、退伍軍人菌與部分院內不動桿菌。'
    },
    {
      id: 'ceftriaxone', spiritKey: 'spirit_ceftri', slot: 5, short: 'CRO', name: 'Ceftriaxone',
      zhTitle: '穿障蒼穹槍', drugClass: '三代頭孢菌素', key: '5',
      cd: 0.62, dmg: 40, range: 11.0, color: '#a5b4fc', hex: 0xa5b4fc,
      attackStyle: 'piercing_rail_spear',
      ultName: '星界貫穿・血腦破界七星閃', ultSub: 'LAST RITE — SEVENFOLD ASTRAL CONSTELLATION',
      ultDesc: '無視血腦屏障減傷，以七芒星軌連續穿刺全場並引爆星界極光！', ultStyle: 'starlight_seven_pierce',
      codex: '強力穿透血腦屏障 (BBB)！中樞腦膜炎雙球菌與流感嗜血桿菌首選；會被 ESBL 分解且不抗綠膿與 MRSA。'
    },
    {
      id: 'levofloxacin', spiritKey: 'spirit_levo', slot: 6, short: 'LVX', name: 'Levofloxacin',
      zhTitle: '疾風雙刃刺客', drugClass: '呼吸系氟喹諾酮', key: '6',
      cd: 0.46, dmg: 36, range: 6.6, color: '#34d399', hex: 0x34d399,
      attackStyle: 'gale_twin_dash',
      ultName: '疾風無雙・十六連影舞斷空', ultSub: 'LAST RITE — SIXTEENFOLD GALE DIMENSION SLASH',
      ultDesc: '暗幕中瞬間斬出十六道交錯翠綠水墨裂空斬痕，隨後同時碎裂引爆！', ultStyle: 'gale_dimension_slash',
      toxType: 'flora', toxAmt: 14,
      codex: '退伍軍人菌首選！具廣泛呼吸道 G(+)/G(-)、部分抗綠膿與二線抗結核分枝桿菌能力。'
    },
    {
      id: 'metronidazole', spiritKey: 'spirit_metro', slot: 7, short: 'MTZ', name: 'Metronidazole',
      zhTitle: '幽紫提燈賢者', drugClass: '硝基咪唑類', key: '7',
      cd: 0.70, dmg: 34, range: 6.8, color: '#c084fc', hex: 0xc084fc,
      attackStyle: 'lantern_dot_field',
      ultName: '冥燈召魂・深淵淨化煉獄', ultSub: 'LAST RITE — VIOLET SOUL-FIRE PURGATORY',
      ultDesc: '地面綻放三座巨大幽紫鎮魂法陣，沖天冥火吞沒全場並強制顯形滅殺厭氧菌！', ultStyle: 'soul_purgatory',
      codex: '專一性厭氧殺手！能讓潛行的「脆弱擬桿菌」立刻顯形並重創，同時對「困難梭狀桿菌」有效；對需氧菌完全無效。'
    },
    {
      id: 'vancomycin', spiritKey: 'spirit_vanco', slot: 8, short: 'VAN', name: 'Vancomycin',
      zhTitle: '金珀戰錘巨靈', drugClass: '醣肽類抗生素', key: '8',
      cd: 0.88, dmg: 46, range: 4.8, color: '#fbbf24', hex: 0xfbbf24,
      attackStyle: 'sky_hammer_slam',
      ultName: '萬古天墜・大教堂崩解', ultSub: 'LAST RITE — TITANIC GLYCOPEPTIDE CATACLYSM',
      ultDesc: '自聖殿穹頂砸落巨型熔金聖錘，徹底粉碎紅晶護盾並掀起雙向裂地熔岩柱！', ultStyle: 'titan_hammer_drop',
      toxType: 'renal', toxAmt: 18,
      codex: '擊碎 MRSA 紅晶護盾與壓制腸球菌、口服治 C. diff 的主力；但大分子無法穿透 G(-) 外膜，且對 VRE 無效。'
    },
    {
      id: 'cefepime', spiritKey: 'spirit_cefepime', slot: 9, short: 'FEP', name: 'Cefepime',
      zhTitle: '蒼藍長槍騎士', drugClass: '四代頭孢菌素', key: '9',
      cd: 0.72, dmg: 42, range: 9.2, color: '#60a5fa', hex: 0x60a5fa,
      attackStyle: 'comet_drill_lance',
      ultName: '星藍螺旋・天穹萬槍突刺', ultSub: 'LAST RITE — SPIRAL ASTRAL LANCE VOLLEY',
      ultDesc: '九道螺旋星藍彗星長槍自背後奔騰齊射，貫穿全場並於終點爆發超新星！', ultStyle: 'astral_lance_barrage',
      toxType: 'flora', toxAmt: 18,
      codex: '抗綠膿桿菌與院內 G(-) 核心火力，亦可穿透血腦屏障；對 MRSA、腸球菌與厭氧菌無效。'
    },
    {
      id: 'tazocin', spiritKey: 'spirit_tazocin', slot: 10, short: 'TZP', name: 'Tazocin',
      zhTitle: '銀翼雙劍舞者', drugClass: '抗綠膿青黴素＋抑制劑', key: '0',
      cd: 0.68, dmg: 42, range: 7.4, color: '#93c5fd', hex: 0x93c5fd,
      attackStyle: 'silver_wing_vortex',
      ultName: '銀翼雙劍・蒼穹圓舞終曲', ultSub: 'LAST RITE — SERAPHIC TWIN-BLADE CYCLONE',
      ultDesc: '雙柄巨大銀翼長劍旋舞化為席捲全場的聖光刃風暴，六連狂斬並伴隨白羽漫天！', ultStyle: 'winged_cyclone',
      toxType: 'flora', toxAmt: 20,
      codex: '院內廣效主力，一舉覆蓋綠膿桿菌、厭氧脆弱擬桿菌與敏感腸球菌；但嚴重 ESBL 與 MRSA 非首選。'
    },
    {
      id: 'meropenem', spiritKey: 'spirit_mero', slot: 11, short: 'MEM', name: 'Meropenem',
      zhTitle: '白金審判熾天使', drugClass: '碳青黴烯奧義', key: '',
      cd: 1.25, dmg: 70, range: 12.0, color: '#fef08a', hex: 0xfef08a, charges: 3,
      attackStyle: 'seraph_triple_pillars',
      ultName: '熾天使・白金審判極光', ultSub: 'LAST RITE — SERAPHIC PLATINUM JUDGMENT',
      ultDesc: '展開六翼白金聖輪，自蒼穹連續降下五道毀滅性審判極光柱淨化整座戰場！', ultStyle: 'seraph_judgment',
      toxType: 'flora', toxAmt: 34,
      codex: '每次休息限用 3 發！ESBL 產酶桿菌與多重抗藥 G(-)／厭氧／腦膜炎終極首選；對 MRSA、VRE、CRAB 與黴漿菌無效。'
    },
    {
      id: 'daptomycin', spiritKey: 'spirit_dapto', slot: 12, short: 'DAP', name: 'Daptomycin',
      zhTitle: '雷霆光鞭使', drugClass: '環脂肽類抗生素', key: '',
      cd: 0.56, dmg: 48, range: 6.8, color: '#fb923c', hex: 0xfb923c,
      attackStyle: 'thunder_whip_lash',
      ultName: '萬雷鏈獄・極化電漿風暴', ultSub: 'LAST RITE — THUNDERCHAIN DEPOLARIZATION',
      ultDesc: '金色雷鏈封鎖全場，九道貫天落雷連續劈裂敵軍細胞膜電位！', ultStyle: 'thunder_chain_storm',
      codex: '血流與心內膜炎 MRSA、VRE 迅速殺菌王牌！注意：會被「肺泡表面張力素」去活化，於第 3 區肺泡高塔無法發揮效力！'
    },
    {
      id: 'linezolid', spiritKey: 'spirit_linezolid', slot: 13, short: 'LZD', name: 'Linezolid',
      zhTitle: '赤紅星火法師', drugClass: '噁唑烷酮類', key: '',
      cd: 0.62, dmg: 48, range: 7.6, color: '#fda4af', hex: 0xfda4af,
      attackStyle: 'crimson_starfire_nova',
      ultName: '緋紅日冕・太陽輪迴爆炎', ultSub: 'LAST RITE — CRIMSON CORONA SUPERNOVA',
      ultDesc: '高空凝聚灼熱緋紅太陽日冕，極速膨脹後坍縮引爆全畫面超新星烈焰！', ultStyle: 'crimson_supernova',
      codex: '強力涵蓋 MRSA、VRE 萬古抗藥腸球菌與多重抗藥結核分枝桿菌，且組織與肺部、中樞穿透力極佳！'
    },
    {
      id: 'colistin', spiritKey: 'spirit_colistin', slot: 14, short: 'CST', name: 'Colistin',
      zhTitle: '禁忌黑荊棘魔女', drugClass: '多黏菌素 (最後防線)', key: '',
      cd: 0.85, dmg: 56, range: 8.4, color: '#d8b4fe', hex: 0xd8b4fe,
      attackStyle: 'abyss_thorn_eruption',
      ultName: '禁忌黑荊棘・外膜撕裂葬', ultSub: 'LAST RITE — ABYSSAL BRAMBLE ECLIPSE',
      ultDesc: '暗紫月蝕降臨，八道巨型深淵黑荊棘破土狂湧，終以一記橫貫全場的巨鐮斬斷外膜！', ultStyle: 'abyssal_bramble_eclipse',
      toxType: 'renal', toxAmt: 26,
      codex: 'ICU 終局最後防線！專克碳青黴烯抗藥「CRAB 超級菌」與多重抗藥綠膿／ESBL；對 G(+) 無效且腎毒性較高。'
    },
    {
      id: 'fluconazole', spiritKey: 'spirit_fluco', slot: 15, short: 'FLU', name: 'Fluconazole',
      zhTitle: '翡翠聖杯修女', drugClass: '三唑類抗真菌藥', key: '',
      cd: 0.60, dmg: 46, range: 8.2, color: '#5eead4', hex: 0x5eead4,
      attackStyle: 'emerald_chalice_rain',
      ultName: '白百合祈願・聖泉大淨化', ultSub: 'LAST RITE — SANCTUARY LILY BLOOM',
      ultDesc: '全場綻放翠白百合花海：瞬間回復 55% 生命、清除全毒性＋補 1 藥丸，並毀滅全場真菌！', ultStyle: 'lily_sanctuary_bloom',
      codex: '抑制真菌細胞膜麥角固醇合成，唯一能徹底淨化「白色念珠菌 (真菌)」的聖杯精靈；對所有細菌無效。'
    }
  ];

  // ---------------------------------------------------------------------------
  // 2. 42 槽原圖清單 (與使用者截圖及舊版 key 100% 相容)
  // ---------------------------------------------------------------------------
  const SPRITE_SECTIONS = [
    {
      title: '【主角與狀態 (4 姿態)】',
      slots: [
        { key: 'player',      label: '白袍藥師 (待機／移動)' },
        { key: 'player_dash', label: '白袍藥師 (衝刺／閃避)' },
        { key: 'player_sit',  label: '白袍藥師 (坐椅發呆)' },
        { key: 'player_dead', label: '白袍藥師 (倒地／死亡)' }
      ]
    },
    {
      title: '【抗生素攻擊精靈 (15 位)】',
      slots: DRUGS.map(d => ({
        key: d.spiritKey,
        label: `${d.slot}. ${d.name} ${d.zhTitle}`
      }))
    },
    {
      title: '【病原體小怪 (14 種)】',
      slots: [
        { key: 'strep',    label: '肺炎鏈球菌 (G+)' },
        { key: 'pyogenes', label: '化膿性鏈球菌 (G+火焰)' },
        { key: 'haemo',    label: '流感嗜血桿菌 (G-飛蟲)' },
        { key: 'ecoli',    label: '大腸桿菌 (G-鞭毛)' },
        { key: 'myco',     label: '肺炎黴漿菌 (無細胞壁)' },
        { key: 'legion',   label: '退伍軍人菌 (胞內霧靈)' },
        { key: 'kleb',     label: '克雷伯氏菌 (G-黏液)' },
        { key: 'meningo',  label: '腦膜炎雙球菌 (中樞G-)' },
        { key: 'entero',   label: '腸球菌 (頭孢抗藥)' },
        { key: 'bact',     label: '脆弱擬桿菌 (潛行厭氧)' },
        { key: 'esbl',     label: 'ESBL 產酶桿菌' },
        { key: 'candida',  label: '白色念珠菌 (真菌!)' },
        { key: 'acineto',  label: '鮑氏不動桿菌 (院內G-)' },
        { key: 'tb',       label: '結核分枝桿菌 (蠟甲)' }
      ]
    },
    {
      title: '【區域與終局 Boss (9 隻)】',
      slots: [
        { key: 'ca_mrsa',      label: '區1 Boss: CA-MRSA 膿瘍領主' },
        { key: 'hib_boss',     label: '區2 Boss: 產酶流感巨蛾' },
        { key: 'pseudo',       label: '區3 Boss: 綠膿桿菌 (肺泡毒霧)' },
        { key: 'meningo_boss', label: '區4 Boss: 抗藥腦膜炎守衛' },
        { key: 'mrsa',         label: '區5 Boss: MRSA 紅晶巨漢' },
        { key: 'cdiff',        label: '區6 Boss: 困難梭狀桿菌' },
        { key: 'esbl_boss',    label: '區7 Boss: ESBL 腎盂巨獸' },
        { key: 'vre',          label: '區8 中繼Boss: VRE 萬古抗藥腸球菌' },
        { key: 'crab',         label: '區8 終局Boss: CRAB 超級菌' }
      ]
    }
  ];

  const ALL_SPRITE_KEYS = SPRITE_SECTIONS.flatMap(sec => sec.slots.map(s => s.key));

  // ---------------------------------------------------------------------------
  // 3. 23 種病原體與 Boss 數值 ＋ 6 招二階段狂暴招式組 (PATHOGENS)
  // ---------------------------------------------------------------------------
  // Boss 通用招式 pattern 代碼（由引擎依 pattern 執行華麗演出）：
  //   charge        : 高速霸體衝鋒 (✦ 可格擋)
  //   shockwave     : 雙向重錘碎地衝擊波 (! 紅光不可擋)
  //   scatter_arc   : 拋物線連投彈幕 (✦ 可彈反)
  //   spikes_5      : 五連破土地刺陣 (! 紅光不可擋)
  //   boomerang     : 迴旋重盾／巨刃 (✦ 可彈反)
  //   meteor_slam   : 高跳鎖定隕落砸擊 (! 紅光不可擋)
  //   fan_5         : 五連扇形齊射 (✦ 可彈反)
  //   dive_swoop    : 空中極速弧線俯衝 (✦ 可格擋)
  //   acid_rain     : 六連腐蝕毒液／光柱雨 (! 紅光不可擋)
  //   sweep_beam    : 毀滅掃射光束 (! 紅光不可擋)
  //   spiral_12     : 360度十二星彈幕風暴 (✦ 可彈反)
  //   blink_nova    : 瞬移＋三連領域爆發 (! 紅光不可擋)
  //   burrow_pop    : 潛行鎖定破土突襲 (! 紅光不可擋)
  //   triple_dash   : 三連追擊突進 (✦ 可格擋)
  //   double_wave   : 雙連衝擊波 (✦ 可彈反)
  //   chain_pop3    : 三連追蹤破土 (! 紅光不可擋)
  const PATHOGENS = {
    // --- 14 種小怪（血量提升至 115~260，具備完整 0.55s 前搖預警與實戰壓迫感）---
    strep: {
      name: '肺炎鏈球菌', tag: 'G(+)雙球菌', baseLv: 1, hp: 115, w: 1.65, h: 1.65, speed: 3.1,
      isBoss: false, color: '#fde047', smallAtk: 'rush', smallLabel: '✦ 短刃突刺',
      tip: '基礎革蘭氏陽性雙球菌：Cefazolin、Augmentin 或 Azithromycin 皆能俐落清除；見金青閃光 (✦) 按 Q 可完美格擋。'
    },
    pyogenes: {
      name: '化膿性鏈球菌', tag: 'G(+)火焰', baseLv: 2, hp: 130, w: 1.72, h: 1.72, speed: 3.5,
      isBoss: false, color: '#fb923c', smallAtk: 'lob', smallLabel: '✦ 丹毒火球',
      tip: '表皮軟組織常見火焰 G(+) 菌：青黴素／一代頭孢 (Cefazolin、Augmentin) 高度敏感！'
    },
    haemo: {
      name: '流感嗜血桿菌', tag: 'G(-)飛蟲', baseLv: 3, hp: 125, w: 1.75, h: 1.55, speed: 3.3,
      isBoss: false, flying: true, color: '#38bdf8', smallAtk: 'orb', smallLabel: '✦ 飛沫針彈',
      tip: '上呼吸道 G(-) 飛蟲，常分泌 β-內醯胺酶！請用 Augmentin、Ceftriaxone 或 Levofloxacin 擊落。'
    },
    ecoli: {
      name: '大腸桿菌', tag: 'G(-)鞭毛', baseLv: 3, hp: 135, w: 1.85, h: 1.38, speed: 4.1,
      isBoss: false, color: '#f87171', smallAtk: 'fast_rush', smallLabel: '✦ 鞭毛疾衝',
      tip: '典型革蘭氏陰性桿菌：大分子 Vancomycin 無法穿透外膜，改用 Cefazolin、Augmentin 或 Ceftriaxone。'
    },
    myco: {
      name: '肺炎黴漿菌', tag: '無細胞壁', baseLv: 4, hp: 130, w: 1.78, h: 1.78, speed: 2.7,
      isBoss: false, flying: true, color: '#7dd3fc', smallAtk: 'orb', smallLabel: '✦ 幽藍光球',
      tip: '無細胞壁病原體：所有 β-lactam 類（頭孢、青黴素、碳青黴烯）皆無效！請改用 Azithromycin、Doxycycline 或 Levofloxacin。'
    },
    legion: {
      name: '退伍軍人菌', tag: '胞內霧靈', baseLv: 4, hp: 155, w: 1.82, h: 1.82, speed: 2.9,
      isBoss: false, flying: true, color: '#2dd4bf', smallAtk: 'orb', smallLabel: '✦ 霧靈寒彈',
      tip: '藏身巨噬細胞內的非典型霧靈！唯有能穿透細胞的 Levofloxacin、Azithromycin 或 Doxycycline 有效。'
    },
    kleb: {
      name: '克雷伯氏菌', tag: 'G(-)黏液', baseLv: 5, hp: 168, w: 1.85, h: 1.65, speed: 2.2,
      isBoss: false, color: '#fb7185', smallAtk: 'lob', smallLabel: '✦ 黏液拋射彈',
      tip: '厚重黏液莢膜 G(-) 菌：可用 Cefazolin、Ceftriaxone、Cefepime 或 Tazocin；黏液彈帶金環可按 Q 彈反！'
    },
    meningo: {
      name: '腦膜炎雙球菌', tag: '中樞G(-)', baseLv: 6, hp: 175, w: 1.78, h: 1.68, speed: 3.5,
      isBoss: false, color: '#818cf8', smallAtk: 'orb', smallLabel: '✦ 腦膜衝擊彈',
      tip: '盤踞血腦屏障的中樞雙球菌！請使用能穿透血腦屏障的 Ceftriaxone、Cefepime 或 Meropenem。'
    },
    entero: {
      name: '腸球菌', tag: '頭孢抗藥', baseLv: 6, hp: 205, w: 2.05, h: 1.52, speed: 2.6,
      isBoss: false, color: '#94a3b8', smallAtk: 'rush', smallLabel: '✦ 鎖鏈滾撞',
      tip: '對所有頭孢菌素（一代～四代）具天然抗藥性！請用 Augmentin、Tazocin、Vancomycin、Daptomycin 或 Linezolid。'
    },
    bact: {
      name: '脆弱擬桿菌', tag: '潛行厭氧', baseLv: 7, hp: 180, w: 1.82, h: 1.78, speed: 3.5,
      isBoss: false, stealth: true, color: '#a855f7', smallAtk: 'rush', smallLabel: '✦ 暗影伏擊爪',
      tip: '潛伏於腹腔陰影的厭氧菌！使用 Metronidazole 提燈立刻顯形並重創，也可用 Tazocin、Augmentin 或 Meropenem。'
    },
    esbl: {
      name: 'ESBL 產酶桿菌', tag: 'G(-)超廣效水解', baseLv: 8, hp: 230, w: 2.0, h: 1.75, speed: 2.7,
      isBoss: false, color: '#f97316', smallAtk: 'lob', smallLabel: '✦ 水解光環彈',
      tip: '分泌超廣效 β-內醯胺酶，會直接水解一～三代頭孢！首選 Meropenem（或以 Colistin／Cefepime 壓制）。'
    },
    candida: {
      name: '白色念珠菌', tag: '真菌!', baseLv: 7, hp: 185, w: 1.85, h: 1.85, speed: 2.6,
      isBoss: false, flying: true, color: '#5eead4', smallAtk: 'orb', smallLabel: '✦ 菌絲孢子彈',
      tip: '注意！這是真菌而非細菌，所有抗生素皆無效！唯有「15. Fluconazole 翡翠聖杯修女」能造成傷害！'
    },
    acineto: {
      name: '鮑氏不動桿菌', tag: '院內G(-)', baseLv: 9, hp: 245, w: 2.0, h: 1.75, speed: 2.9,
      isBoss: false, color: '#e879f9', smallAtk: 'fast_rush', smallLabel: '✦ 院內突襲衝',
      tip: '難纏的院內非發酵 G(-) 菌！請使用 Meropenem、Colistin、Cefepime 或 Tazocin 清除。'
    },
    tb: {
      name: '結核分枝桿菌', tag: '蠟甲', baseLv: 9, hp: 265, w: 1.95, h: 1.9, speed: 2.3,
      isBoss: false, color: '#e2e8f0', smallAtk: 'lob', smallLabel: '✦ 乾酪毒素彈',
      tip: '身披厚重分枝菌酸蠟甲！一般 β-lactam 無效，請使用具備抗結核破甲活性的 Levofloxacin 或 Linezolid！'
    },

    // --- 9 隻區域與終局 Boss（全面強化至 1,550~5,400 HP・三階段 66%/33% 狂暴・多段連招・純淨平地決戰！）---
    ca_mrsa: {
      name: 'CA-MRSA 膿瘍領主', tag: '區1 Boss・PBP2a', baseLv: 3, hp: 1550, shield: 360, w: 3.1, h: 3.1, speed: 3.2,
      isBoss: true, color: '#f59e0b',
      tip: '具 PBP2a 變異，Cefazolin 與 Augmentin 皆無效！請用「Doxycycline」或「Vancomycin／Daptomycin／Linezolid」擊碎膿瘍重甲！',
      bossMoves: [
        { type: 'parry', pattern: 'phantom_cross_slash', label: '✦ 膿瘍十字幻影連斬' },
        { type: 'red',   pattern: 'abyssal_geyser_wave', label: '! 黃膿地脈連鎖噴湧' },
        { type: 'parry', pattern: 'homing_wisp_barrage', label: '✦ 化膿怨火追蹤齊射' },
        { type: 'red',   pattern: 'spore_curtain_rain',  label: '! 腐蝕膿雨天幕墜落' },
        { type: 'parry', pattern: 'boomerang',           label: '✦ 抗藥骨鐮迴旋斬' },
        { type: 'red',   pattern: 'meteor_slam',         label: '! 膿瘍領主天墜碎地' },
        { type: 'red',   pattern: 'cataclysm_finale',    label: '! 絕境・膿瘍崩毀終章' }
      ]
    },
    hib_boss: {
      name: '產酶流感巨蛾', tag: '區2 Boss・β-內醯胺酶', baseLv: 4, hp: 1850, shield: 380, w: 3.2, h: 3.1, speed: 3.5,
      isBoss: true, flying: true, color: '#34d399',
      tip: '分泌大量 β-內醯胺酶使 Cefazolin 失效！請用含抑制劑的「Augmentin」或「Ceftriaxone／Levofloxacin」擊落巨蛾！',
      bossMoves: [
        { type: 'parry', pattern: 'homing_wisp_barrage', label: '✦ 鱗粉怨靈追蹤星群' },
        { type: 'parry', pattern: 'dive_swoop',          label: '✦ 巨蛾疾風十字俯衝' },
        { type: 'red',   pattern: 'spore_curtain_rain',  label: '! 水解酶流星雨幕' },
        { type: 'red',   pattern: 'sweep_beam',          label: '! 飛沫毒霧審判光洪' },
        { type: 'parry', pattern: 'spiral_12',           label: '✦ 翠毒星環十二彈' },
        { type: 'red',   pattern: 'abyssal_geyser_wave', label: '! 支氣管痙攣連鎖爆發' },
        { type: 'red',   pattern: 'cataclysm_finale',    label: '! 絕境・產酶風暴終章' }
      ]
    },
    pseudo: {
      name: '綠膿桿菌 (肺泡毒霧領主)', tag: '區3 Boss・抗藥G(-)', baseLv: 6, hp: 2300, shield: 260, w: 3.2, h: 3.1, speed: 3.9,
      isBoss: true, flying: true, color: '#2dd4bf',
      tip: '高機動抗藥 G(-) 菌！請用抗綠膿的「Cefepime、Tazocin、Meropenem 或 Levofloxacin」貫穿；注意 Daptomycin 在肺部會失效！',
      bossMoves: [
        { type: 'parry', pattern: 'phantom_cross_slash', label: '✦ 鞭毛幽影交錯雙斬' },
        { type: 'parry', pattern: 'homing_wisp_barrage', label: '✦ 碧磷毒火追蹤星群' },
        { type: 'red',   pattern: 'spore_curtain_rain',  label: '! 腐蝕綠膿彗星雨幕' },
        { type: 'red',   pattern: 'sweep_beam',          label: '! 綠膿毀滅虛空光洪' },
        { type: 'parry', pattern: 'spiral_12',           label: '✦ 螺旋毒星彈幕風暴' },
        { type: 'red',   pattern: 'abyssal_geyser_wave', label: '! 生物膜地脈連鎖噴湧' },
        { type: 'red',   pattern: 'cataclysm_finale',    label: '! 絕境・綠膿穹頂終章' }
      ]
    },
    meningo_boss: {
      name: '抗藥腦膜炎守衛', tag: '區4 Boss・血腦屏障', baseLv: 7, hp: 2650, shield: 520, w: 3.2, h: 3.2, speed: 3.4,
      isBoss: true, color: '#a5b4fc',
      tip: '血腦屏障光膜保護區！請使用能穿透 BBB 的「Ceftriaxone、Meropenem、Cefepime 或 Vancomycin／Linezolid」破盾！',
      bossMoves: [
        { type: 'parry', pattern: 'phantom_cross_slash', label: '✦ 腦膜星槍交錯連突' },
        { type: 'red',   pattern: 'sweep_beam',          label: '! 顱內高壓虛空光洪' },
        { type: 'parry', pattern: 'homing_wisp_barrage', label: '✦ 血腦星靈追蹤彈群' },
        { type: 'red',   pattern: 'abyssal_geyser_wave', label: '! 腦脊髓晶棘連鎖湧' },
        { type: 'parry', pattern: 'double_wave',         label: '✦ 雙重神經斬擊波' },
        { type: 'red',   pattern: 'spore_curtain_rain',  label: '! 星界墜落流星天幕' },
        { type: 'red',   pattern: 'cataclysm_finale',    label: '! 絕境・屏障崩解終章' }
      ]
    },
    mrsa: {
      name: 'MRSA 紅晶巨漢', tag: '區5 Boss・心血PBP2a', baseLv: 8, hp: 3100, shield: 680, w: 3.4, h: 3.4, speed: 3.3,
      isBoss: true, color: '#ef4444',
      tip: '所有頭孢與 Meropenem 皆無效！請用「Vancomycin、Daptomycin 或 Linezolid」擊碎紅晶護盾，善用 Q 鍵完美彈反！',
      bossMoves: [
        { type: 'parry', pattern: 'phantom_cross_slash', label: '✦ 紅晶巨斧交錯雙連斬' },
        { type: 'red',   pattern: 'abyssal_geyser_wave', label: '! PBP2a 血晶地脈連鎖湧' },
        { type: 'parry', pattern: 'homing_wisp_barrage', label: '✦ 緋紅怨火追蹤齊射' },
        { type: 'red',   pattern: 'spore_curtain_rain',  label: '! 血晶隕星墜落天幕' },
        { type: 'parry', pattern: 'boomerang',           label: '✦ 抗藥血鐮迴旋斬' },
        { type: 'red',   pattern: 'meteor_slam',         label: '! 抗藥絕望隕落碎地' },
        { type: 'red',   pattern: 'cataclysm_finale',    label: '! 絕境・紅晶崩天終章' }
      ]
    },
    cdiff: {
      name: '困難梭狀桿菌', tag: '區6 Boss・腹腔厭氧', baseLv: 8, hp: 2950, shield: 320, w: 3.2, h: 3.1, speed: 3.7,
      isBoss: true, color: '#e879f9',
      tip: '厭氧內孢子巨獸！唯有口服途徑「Vancomycin」或「Metronidazole」能有效壓制，小心 (!) 連環破土與孢子天幕！',
      bossMoves: [
        { type: 'parry', pattern: 'phantom_cross_slash', label: '✦ 紫冥毒爪幻影交錯斬' },
        { type: 'red',   pattern: 'abyssal_geyser_wave', label: '! 偽膜腐蝕地脈連鎖湧' },
        { type: 'parry', pattern: 'homing_wisp_barrage', label: '✦ 休眠內孢子怨火追蹤' },
        { type: 'red',   pattern: 'spore_curtain_rain',  label: '! 紫冥孢子彗星雨幕' },
        { type: 'parry', pattern: 'boomerang',           label: '✦ 厭氧骨鐮迴旋斬' },
        { type: 'red',   pattern: 'chain_pop3',          label: '! 偽膜狂暴三連破土' },
        { type: 'red',   pattern: 'cataclysm_finale',    label: '! 絕境・深淵孢子終章' }
      ]
    },
    esbl_boss: {
      name: 'ESBL 腎盂巨獸', tag: '區7 Boss・超廣效水解', baseLv: 9, hp: 3500, shield: 640, w: 3.3, h: 3.2, speed: 3.3,
      isBoss: true, color: '#f97316',
      tip: '會徹底水解一～三代頭孢與 Tazocin！請果斷召喚「Meropenem 白金熾天使」或「Colistin」終結它！',
      bossMoves: [
        { type: 'parry', pattern: 'homing_wisp_barrage', label: '✦ 水解烈焰追蹤星群' },
        { type: 'red',   pattern: 'abyssal_geyser_wave', label: '! 腎盂渦流地脈連鎖湧' },
        { type: 'parry', pattern: 'boomerang',           label: '✦ β-內醯胺酶骨鐮環' },
        { type: 'red',   pattern: 'spore_curtain_rain',  label: '! 濾網潰堤烈焰彗星雨' },
        { type: 'red',   pattern: 'sweep_beam',          label: '! 超廣效水解虛空光洪' },
        { type: 'red',   pattern: 'meteor_slam',         label: '! 腎盂巨獸天墜壓頂' },
        { type: 'red',   pattern: 'cataclysm_finale',    label: '! 絕境・水解審判終章' }
      ]
    },
    vre: {
      name: 'VRE 萬古抗藥腸球菌', tag: '區8 中繼Boss・VanA變異', baseLv: 10, hp: 4000, shield: 760, w: 3.4, h: 3.2, speed: 3.6,
      isBoss: true, color: '#64748b',
      tip: '連 Vancomycin 與所有頭孢都無效的超級 G(+) 菌！請用「Linezolid 赤紅星火」或「Daptomycin 雷霆光鞭」擊潰！',
      bossMoves: [
        { type: 'parry', pattern: 'phantom_cross_slash', label: '✦ 鋼鐵鎖鏈交錯雙斬' },
        { type: 'red',   pattern: 'abyssal_geyser_wave', label: '! VanA 鋼棘連鎖噴湧' },
        { type: 'parry', pattern: 'boomerang',           label: '✦ 雙鏈骨鐮迴旋擲' },
        { type: 'red',   pattern: 'spore_curtain_rain',  label: '! 深淵鐵隕星雨幕' },
        { type: 'parry', pattern: 'homing_wisp_barrage', label: '✦ 抗藥魂火追蹤齊射' },
        { type: 'red',   pattern: 'chain_pop3',          label: '! 深淵鎖鏈三連破土' },
        { type: 'red',   pattern: 'cataclysm_finale',    label: '! 絕境・VanA 鎮壓終章' }
      ]
    },
    crab: {
      name: 'CRAB 超級鮑氏不動桿菌', tag: '區8 終局Boss・碳青黴烯抗藥', baseLv: 12, hp: 5400, shield: 1100, w: 3.7, h: 3.6, speed: 3.8,
      isBoss: true, color: '#fb7185',
      tip: 'ICU 最深處的終局超級細菌！連 Meropenem 都會被碳青黴烯酶水解！唯有最後防線「14. Colistin 禁忌黑荊棘魔女」能撕裂外膜並破盾！',
      bossMoves: [
        { type: 'parry', pattern: 'phantom_cross_slash', label: '✦ 碳青黴烯幻影十字斬' },
        { type: 'red',   pattern: 'abyssal_geyser_wave', label: '! 終焉黑荊棘連鎖噴湧' },
        { type: 'parry', pattern: 'homing_wisp_barrage', label: '✦ 緋紅外膜怨靈齊射' },
        { type: 'red',   pattern: 'sweep_beam',          label: '! 深淵毀滅審判光洪' },
        { type: 'red',   pattern: 'spore_curtain_rain',  label: '! 終局緋紅隕星雨幕' },
        { type: 'parry', pattern: 'boomerang',           label: '✦ 抗藥黑鐮迴旋斬' },
        { type: 'red',   pattern: 'cataclysm_finale',    label: '! 終焉・超級抗藥大災變' }
      ]
    }
  };

  // ---------------------------------------------------------------------------
  // 4. 15 × 23 臨床抗菌譜精準判定引擎 (evaluateAntibiotic)
  // ---------------------------------------------------------------------------
  const G_NEG_SET = new Set(['haemo', 'hib_boss', 'ecoli', 'kleb', 'meningo', 'meningo_boss', 'pseudo', 'esbl', 'esbl_boss', 'acineto', 'crab', 'legion']);
  const G_POS_SET = new Set(['strep', 'pyogenes', 'ca_mrsa', 'mrsa', 'entero', 'vre', 'cdiff']);

  function evaluateAntibiotic(drugId, enemyType, regionId) {
    // 白色念珠菌：真菌特例（除 Fluconazole 外所有抗生素無效）
    if (enemyType === 'candida') {
      if (drugId === 'fluconazole') return { eff: true, mult: 1.85, note: '抑制麥角固醇・專克真菌!' };
      return { eff: false, note: '這是真菌・抗生素完全無效!' };
    }
    if (drugId === 'fluconazole') {
      return { eff: false, note: '抗真菌藥・對細菌無效' };
    }

    // Daptomycin 臨床彩蛋：第 3 區肺泡高塔會被肺泡表面張力素去活化
    if (drugId === 'daptomycin' && regionId === 3 && G_POS_SET.has(enemyType)) {
      return { eff: false, note: '肺泡表面張力素去活化・肺部無效!' };
    }

    switch (drugId) {
      case 'cefazolin':
        if (enemyType === 'strep' || enemyType === 'pyogenes') return { eff: true, mult: 1.1, note: '一代頭孢有效!' };
        if (enemyType === 'ecoli' || enemyType === 'kleb') return { eff: true, mult: 1.0, note: '' };
        if (enemyType === 'ca_mrsa' || enemyType === 'mrsa') return { eff: false, note: 'PBP2a變異・一代頭孢無效' };
        if (enemyType === 'entero' || enemyType === 'vre') return { eff: false, note: '腸球菌・頭孢天然抗藥' };
        if (enemyType === 'myco' || enemyType === 'legion') return { eff: false, note: '非典型菌・β-lactam無效' };
        if (enemyType === 'esbl' || enemyType === 'esbl_boss') return { eff: false, note: 'ESBL產酶水解・無效' };
        if (enemyType === 'bact' || enemyType === 'cdiff') return { eff: false, note: '不涵蓋厭氧菌' };
        if (enemyType === 'tb') return { eff: false, note: '結核蠟甲・頭孢無效' };
        return { eff: false, note: '一代頭孢抗菌譜不涵蓋' };

      case 'augmentin':
        if (enemyType === 'hib_boss' || enemyType === 'haemo') return { eff: true, mult: 1.45, note: '破除β-內醯胺酶!' };
        if (enemyType === 'bact') return { eff: true, mult: 1.25, note: '酵素抑制・涵蓋厭氧!' };
        if (enemyType === 'entero') return { eff: true, mult: 1.2, note: '胺基青黴素破甲!' };
        if (enemyType === 'strep' || enemyType === 'pyogenes' || enemyType === 'ecoli' || enemyType === 'kleb') return { eff: true, mult: 1.1, note: '' };
        if (enemyType === 'ca_mrsa' || enemyType === 'mrsa') return { eff: false, note: 'PBP2a變異・無效' };
        if (enemyType === 'pseudo' || enemyType === 'acineto' || enemyType === 'crab') return { eff: false, note: '不涵蓋綠膿與不動桿菌' };
        if (enemyType === 'esbl' || enemyType === 'esbl_boss') return { eff: false, note: 'ESBL超廣效水解・無效' };
        return { eff: false, note: 'Augmentin 不涵蓋此菌' };

      case 'azithromycin':
        if (enemyType === 'myco') return { eff: true, mult: 1.6, note: '抑制核糖體・專克無細胞壁!' };
        if (enemyType === 'legion') return { eff: true, mult: 1.5, note: '穿透胞內・專克霧靈!' };
        if (enemyType === 'strep' || enemyType === 'pyogenes' || enemyType === 'haemo') return { eff: true, mult: 1.05, note: '' };
        return { eff: false, note: '巨環類不涵蓋此病原體' };

      case 'doxycycline':
        if (enemyType === 'ca_mrsa') return { eff: true, mult: 1.5, note: '社區MRSA口服首選!' };
        if (enemyType === 'myco' || enemyType === 'legion') return { eff: true, mult: 1.45, note: '專克非典型胞內菌!' };
        if (enemyType === 'mrsa' || enemyType === 'hib_boss' || enemyType === 'acineto') return { eff: true, mult: 1.15, note: '四環壓制!' };
        if (enemyType === 'strep' || enemyType === 'pyogenes' || enemyType === 'haemo') return { eff: true, mult: 1.05, note: '' };
        return { eff: false, note: '四環黴素不涵蓋此菌' };

      case 'ceftriaxone':
        if (enemyType === 'meningo' || enemyType === 'meningo_boss') return { eff: true, mult: 1.55, note: '穿透血腦屏障・首選!' };
        if (enemyType === 'haemo' || enemyType === 'hib_boss') return { eff: true, mult: 1.4, note: '三代穩抗酵素!' };
        if (enemyType === 'strep' || enemyType === 'pyogenes' || enemyType === 'ecoli' || enemyType === 'kleb') return { eff: true, mult: 1.25, note: '' };
        if (enemyType === 'esbl' || enemyType === 'esbl_boss') return { eff: false, note: 'ESBL水解三代頭孢・無效!' };
        if (enemyType === 'pseudo') return { eff: false, note: '三代頭孢不抗綠膿' };
        if (enemyType === 'entero' || enemyType === 'vre') return { eff: false, note: '腸球菌・頭孢天然抗藥' };
        return { eff: false, note: '三代頭孢不涵蓋此菌' };

      case 'levofloxacin':
        if (enemyType === 'legion') return { eff: true, mult: 1.6, note: '退伍軍人菌首選!' };
        if (enemyType === 'tb') return { eff: true, mult: 1.55, note: '抗結核破蠟甲!' };
        if (enemyType === 'myco') return { eff: true, mult: 1.45, note: '殺菌破非典型!' };
        if (enemyType === 'pseudo') return { eff: true, mult: 1.2, note: '抗綠膿疾風斬!' };
        if (enemyType === 'strep' || enemyType === 'pyogenes' || enemyType === 'haemo' || enemyType === 'hib_boss' || enemyType === 'ecoli' || enemyType === 'kleb') return { eff: true, mult: 1.25, note: '' };
        return { eff: false, note: '此菌對喹諾酮不敏感/非首選' };

      case 'metronidazole':
        if (enemyType === 'bact') return { eff: true, mult: 1.55, note: '厭氧顯形淨化!' };
        if (enemyType === 'cdiff') return { eff: true, mult: 1.4, note: '厭氧壓制!' };
        return { eff: false, note: 'Metronidazole 僅涵蓋厭氧菌' };

      case 'vancomycin':
        if (enemyType === 'mrsa' || enemyType === 'ca_mrsa') return { eff: true, mult: 1.5, note: '破除MRSA紅晶盾!' };
        if (enemyType === 'cdiff') return { eff: true, mult: 1.45, note: '口服途徑首選壓制!' };
        if (enemyType === 'entero' || enemyType === 'meningo_boss') return { eff: true, mult: 1.35, note: '重錘破甲!' };
        if (enemyType === 'strep' || enemyType === 'pyogenes') return { eff: true, mult: 1.2, note: '' };
        if (enemyType === 'vre') return { eff: false, note: 'VanA變異・萬古黴素抗藥!' };
        if (G_NEG_SET.has(enemyType) || enemyType === 'bact') return { eff: false, note: '大分子無法穿透G(-)外膜' };
        return { eff: false, note: '醣肽類無法作用於此菌' };

      case 'cefepime':
        if (enemyType === 'pseudo') return { eff: true, mult: 1.5, note: '四代抗綠膿主力!' };
        if (enemyType === 'meningo' || enemyType === 'meningo_boss') return { eff: true, mult: 1.3, note: '四代穿透血腦屏障!' };
        if (enemyType === 'esbl') return { eff: true, mult: 1.1, note: '部分穩定有效' };
        if (enemyType === 'acineto' || enemyType === 'ecoli' || enemyType === 'kleb' || enemyType === 'haemo' || enemyType === 'hib_boss' || enemyType === 'strep' || enemyType === 'pyogenes') return { eff: true, mult: 1.2, note: '' };
        if (enemyType === 'esbl_boss') return { eff: false, note: '高階ESBL水解・請用Meropenem' };
        if (enemyType === 'ca_mrsa' || enemyType === 'mrsa') return { eff: false, note: 'PBP2a變異・四代亦無效' };
        if (enemyType === 'entero' || enemyType === 'vre') return { eff: false, note: '頭孢對腸球菌天然抗藥' };
        if (enemyType === 'crab') return { eff: false, note: 'CRAB超級菌抗藥・無效' };
        return { eff: false, note: '四代頭孢不涵蓋此菌' };

      case 'tazocin':
        if (enemyType === 'pseudo') return { eff: true, mult: 1.45, note: '廣效抗綠膿!' };
        if (enemyType === 'bact') return { eff: true, mult: 1.4, note: '強效厭氧覆蓋!' };
        if (enemyType === 'entero') return { eff: true, mult: 1.25, note: '涵蓋敏感腸球菌!' };
        if (enemyType === 'esbl') return { eff: true, mult: 1.1, note: '輕度ESBL壓制' };
        if (enemyType === 'acineto' || enemyType === 'ecoli' || enemyType === 'kleb' || enemyType === 'haemo' || enemyType === 'hib_boss' || enemyType === 'strep' || enemyType === 'pyogenes') return { eff: true, mult: 1.2, note: '' };
        if (enemyType === 'esbl_boss') return { eff: false, note: '嚴重ESBL非首選・請用Meropenem' };
        return { eff: false, note: 'Tazocin 不涵蓋此抗藥菌' };

      case 'meropenem':
        if (enemyType === 'crab') return { eff: false, note: 'CRAB產碳青黴烯酶・直接分解!' };
        if (enemyType === 'ca_mrsa' || enemyType === 'mrsa' || enemyType === 'vre') return { eff: false, note: '碳青黴烯不涵蓋MRSA/VRE' };
        if (enemyType === 'myco' || enemyType === 'legion') return { eff: false, note: '非典型胞內菌・無效' };
        if (enemyType === 'cdiff') return { eff: false, note: '不治C.diff且易破壞菌叢!' };
        if (enemyType === 'esbl' || enemyType === 'esbl_boss') return { eff: true, mult: 1.65, note: '專克ESBL終極首選!' };
        if (enemyType === 'meningo' || enemyType === 'meningo_boss') return { eff: true, mult: 1.5, note: '強效穿透血腦屏障!' };
        if (enemyType === 'pseudo' || enemyType === 'bact' || enemyType === 'acineto') return { eff: true, mult: 1.45, note: '廣效熾天使審判!' };
        if (enemyType === 'tb') return { eff: true, mult: 1.2, note: '高階協同破甲!' };
        return { eff: true, mult: 1.35, note: '白金審判!' };

      case 'daptomycin':
        if (enemyType === 'vre') return { eff: true, mult: 1.6, note: '雷霆專克VRE!' };
        if (enemyType === 'mrsa' || enemyType === 'ca_mrsa') return { eff: true, mult: 1.55, note: '血流MRSA殺菌王牌!' };
        if (enemyType === 'entero' || enemyType === 'strep' || enemyType === 'pyogenes') return { eff: true, mult: 1.35, note: '' };
        return { eff: false, note: '僅涵蓋革蘭氏陽性菌' };

      case 'linezolid':
        if (enemyType === 'vre') return { eff: true, mult: 1.6, note: '專克萬古抗藥VRE!' };
        if (enemyType === 'tb') return { eff: true, mult: 1.55, note: '破結核分枝桿菌蠟甲!' };
        if (enemyType === 'mrsa' || enemyType === 'ca_mrsa') return { eff: true, mult: 1.55, note: '全組織穿透克MRSA!' };
        if (enemyType === 'meningo_boss') return { eff: true, mult: 1.35, note: '穿障克抗藥守衛!' };
        if (enemyType === 'entero' || enemyType === 'strep' || enemyType === 'pyogenes') return { eff: true, mult: 1.35, note: '' };
        return { eff: false, note: '僅涵蓋G(+)與抗藥結核' };

      case 'colistin':
        if (enemyType === 'crab') return { eff: true, mult: 1.7, note: '最後防線・撕裂CRAB外膜!' };
        if (enemyType === 'acineto' || enemyType === 'esbl_boss') return { eff: true, mult: 1.55, note: '黑荊棘破外膜!' };
        if (enemyType === 'pseudo' || enemyType === 'esbl' || enemyType === 'ecoli' || enemyType === 'kleb' || enemyType === 'haemo' || enemyType === 'hib_boss') return { eff: true, mult: 1.4, note: '多黏菌素破膜!' };
        if (enemyType === 'meningo' || enemyType === 'meningo_boss') return { eff: false, note: '靜脈Colistin難穿透血腦屏障' };
        return { eff: false, note: '多黏菌素僅針對G(-)外膜' };

      default:
        return { eff: false, note: '無效' };
    }
  }

  // ---------------------------------------------------------------------------
  // 5. 商店裝備與補給設定 (完整繼承舊版並強化終局裝備)
  // ---------------------------------------------------------------------------
  const EQUIP_SLOTS = [
    { id: 'coat',    label: '🧥 白袍護甲' },
    { id: 'lantern', label: '🏮 淬光提燈' },
    { id: 'badge',   label: '💍 臨床徽章' }
  ];

  const SHOP_ITEMS = [
    {
      id: 'coat_linen', slot: 'coat', icon: '🧥', img: 'assets/items/coat_linen.png', rarity: 'common',
      name: '強化亞麻白袍', price: 60,
      lore: '以厚實抗菌亞麻縫製並加上護革束帶的聖殿實習白袍，能有效阻隔表皮病菌侵襲。',
      statTags: ['❤️ 最大HP +35', '🛡️ 防禦 +3'],
      desc: '最大HP +35・防禦 +3', stats: { hp: 35, def: 3 }
    },
    {
      id: 'coat_silver', slot: 'coat', icon: '🥼', img: 'assets/items/coat_silver.png', rarity: 'rare',
      name: '銀絲無菌戰袍', price: 145,
      lore: '織入秘銀殺菌纖維並加裝肩甲的藥師長風衣，在高速閃避時依然輕盈靈動。',
      statTags: ['❤️ 最大HP +75', '🛡️ 防禦 +7', '⚡ 移速 +8%'],
      desc: '最大HP +75・防禦 +7・移速 +8%', stats: { hp: 75, def: 7, spd: 0.08 }
    },
    {
      id: 'coat_saint', slot: 'coat', icon: '👑', img: 'assets/items/coat_saint.png', rarity: 'epic',
      name: '聖殿大藥師禮袍', price: 290,
      lore: '繡有純金白百合聖紋的大藥師最高禮袍，能大幅抵禦毒霧、酸蝕與多重抗藥衝擊。',
      statTags: ['❤️ 最大HP +150', '🛡️ 防禦 +15', '🧪 抗毒 +35%'],
      desc: '最大HP +150・防禦 +15・抗毒 +35%', stats: { hp: 150, def: 15, toxResist: 0.35 }
    },
    {
      id: 'lant_bronze', slot: 'lantern', icon: '🏮', img: 'assets/items/lant_bronze.png', rarity: 'common',
      name: '銅製藥師提燈', price: 70,
      lore: '古老藥局流傳的青銅油燈，溫潤琥珀火光能穩定引導抗生素精靈顯化。',
      statTags: ['⚔️ 攻擊力 +6', '✨ 精靈傷 +20%'],
      desc: '攻擊力 +6（精靈傷害 +20%）', stats: { atk: 6 }
    },
    {
      id: 'lant_star', slot: 'lantern', icon: '🔮', img: 'assets/items/lant_star.png', rarity: 'rare',
      name: '星輝結晶提燈', price: 165,
      lore: '以星界冰晶雕琢的秘銀提燈，散發清澈藍芒，能大幅增幅精靈術式並加速臨床領悟。',
      statTags: ['⚔️ 攻擊力 +13', '📖 經驗 +15%'],
      desc: '攻擊力 +13・經驗 +15%', stats: { atk: 13, expBonus: 0.15 }
    },
    {
      id: 'lant_soul', slot: 'lantern', icon: '🔥', img: 'assets/items/lant_soul.png', rarity: 'epic',
      name: '鎮魂聖焰提燈', price: 310,
      lore: '鑲嵌白金羽翼的聖堂鎮魂燈盞，燃燒不滅白金聖焰，完美格擋時更能汲取治癒微光。',
      statTags: ['⚔️ 攻擊力 +25', '🛡️ 彈反額外 +10 HP'],
      desc: '攻擊力 +25・彈反多回 10 HP', stats: { atk: 25, parryHeal: 10 }
    },
    {
      id: 'badge_intern', slot: 'badge', icon: '📜', img: 'assets/items/badge_intern.png', rarity: 'common',
      name: '見習藥師徽章', price: 55,
      lore: '蓋有聖殿紅蠟印的見習藥師委任卷軸，佩戴後能從每次戰鬥中汲取更多經驗與藥幣。',
      statTags: ['📖 經驗 +25%', '🪙 藥幣 +25%'],
      desc: '經驗獲得 +25%・藥幣獲得 +25%', stats: { expBonus: 0.25, coinBonus: 0.25 }
    },
    {
      id: 'badge_renal', slot: 'badge', icon: '🛡️', img: 'assets/items/badge_renal.png', rarity: 'rare',
      name: '腎護符咒印記', price: 145,
      lore: '以翡翠雕成的腎元護符墜飾，能顯著減緩強效抗生素帶來的腎毒性與菌群失衡。',
      statTags: ['🧪 抗毒 +45%', '❤️ 最大HP +35', '🛡️ 防禦 +5'],
      desc: '腎毒/菌失衡 -45%・HP +35・防禦 +5', stats: { hp: 35, def: 5, toxResist: 0.45 }
    },
    {
      id: 'badge_master', slot: 'badge', icon: '💍', img: 'assets/items/badge_master.png', rarity: 'epic',
      name: '抗菌譜大師聖印', price: 270,
      lore: '鑲有藍寶石的黃金大藥師指環，象徵對全譜抗感染藥理的完全掌握，全面提升戰力。',
      statTags: ['⚔️ 攻擊 +13', '🛡️ 防禦 +8', '❤️ HP +65', '⚡ 移速 +10%'],
      desc: '攻 +13・防 +8・HP +65・移速 +10%', stats: { atk: 13, def: 8, hp: 65, spd: 0.10 }
    }
  ];

  const SHOP_SUPPLIES = [
    {
      id: 'refill_pills', icon: '💊', img: 'assets/items/refill_pills.png', rarity: 'common',
      name: '補滿隨身藥丸', price: 35,
      lore: '裝滿紅金急效膠囊的玻璃藥瓶，緊急時刻可立刻補滿所有隨身治療藥丸並回復體力。',
      statTags: ['💊 藥丸補滿', '❤️ 立刻 +50 HP'],
      desc: '立即補滿所有隨身治療藥丸並回復 50 HP'
    },
    {
      id: 'expand_pills', icon: '🧪', img: 'assets/items/expand_pills.png', rarity: 'rare',
      name: '擴充藥丸盒 (+1 上限)', price: 110,
      lore: '銀雕絲絨隨身藥匣，可永久擴充一格治療膠囊容量（最多額外擴充 +3 顆）。',
      statTags: ['💊 永久上限 +1', '✨ 立即補滿'],
      desc: '永久增加隨身藥丸攜帶上限 +1（最多額外 +3 顆）'
    },
    {
      id: 'refill_mero', icon: '✨', img: 'assets/items/refill_mero.png', rarity: 'epic',
      name: 'Meropenem 充能瓶', price: 75,
      lore: '封存熾天使聖光的白金羽翼聖瓶，可立刻將碳青黴烯奧義次數充能至滿載。',
      statTags: ['⚜️ MEM 次數 3/3'],
      desc: '立刻將 Meropenem 使用次數補充至 3/3'
    },
    {
      id: 'exp_tome', icon: '📖', img: 'assets/items/exp_tome.png', rarity: 'rare',
      name: '臨床藥學研習手冊', price: 85,
      lore: '記錄歷代藥師實戰處方的皮革古籍，研讀後可立即獲得大量臨床經驗以提升等級。',
      statTags: ['📖 立刻 +140 EXP'],
      desc: '立即獲得 +140 EXP，加速角色升級強化'
    }
  ];

  // ---------------------------------------------------------------------------
  // 6. 音效工坊槽位清單 (覆蓋全 15 位精靈與核心互動音效)
  // ---------------------------------------------------------------------------
  const AUDIO_SLOTS = [
    { key: 'bgm_explore',       label: '🎼 探索配樂 (鋼琴+細雨)', isBgm: true },
    { key: 'bgm_boss',          label: '🎼 Boss 戰配樂 (管風琴)', isBgm: true },
    ...DRUGS.map(d => ({ key: 'atk_' + d.id, label: `⚔️ ${d.name} (${d.zhTitle})` })),
    { key: 'parry_start',       label: '🛡️ 格擋舉盾' },
    { key: 'parry_success',     label: '⚡ 完美彈反 (金屬鐘鳴)' },
    { key: 'shield_break',      label: '💎 紅晶護盾碎裂' },
    { key: 'clang_immune',      label: '✖ 無效彈刀' },
    { key: 'hit_enemy',         label: '💥 有效命中' },
    { key: 'jump_dash',         label: '💨 跳躍 / 衝刺' },
    { key: 'pill_toss',         label: '💊 丟藥丸' },
    { key: 'pill_gulp',         label: '✨ 吃藥吞嚥回復' },
    { key: 'rest_chime',        label: '🪑 坐椅休息豎琴' },
    { key: 'lymph_warp',        label: '🌿 淋巴點亮與液流載送' },
    { key: 'death_bell',        label: '🔔 死亡喪鐘' }
  ];

  global.REQUIEM_ENTITIES = {
    DRUGS,
    SPRITE_SECTIONS,
    ALL_SPRITE_KEYS,
    PATHOGENS,
    evaluateAntibiotic,
    EQUIP_SLOTS,
    SHOP_ITEMS,
    SHOP_SUPPLIES,
    AUDIO_SLOTS
  };
})(typeof window !== 'undefined' ? window : globalThis);
