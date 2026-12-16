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
      mobsEarly:
