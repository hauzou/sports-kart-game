(function () {
  'use strict';

  const CAR_MODELS = [
    {
      id: 'gt',
      name: 'サンダーGT',
      evoNames: ['サンダーGT', 'サンダーGT EX', 'ゴッド・サンダーGT'],
      tagline: 'バランスばつぐん！おおきなウイングがかっこいい',
      badge: 'バランス',
      stats: { speed: 4, handling: 4, accel: 4 },
      maxSpeed: 12200,
      accelRate: 2200,
      turnRate: 2.35
    },
    {
      id: 'formula',
      name: 'ファルコンF1',
      evoNames: ['ファルコンF1', 'ファルコンF1 EX', 'ライトニング・ファルコンF1'],
      tagline: 'さいこうそくNo.1！まっすぐがとってもはやい',
      badge: 'スピード',
      stats: { speed: 5, handling: 3, accel: 4 },
      maxSpeed: 12900,
      accelRate: 2000,
      turnRate: 2.15
    },
    {
      id: 'agile',
      name: 'チェリーターボ',
      evoNames: ['チェリーターボ', 'チェリーターボ EX', 'ロイヤル・チェリーターボ'],
      tagline: 'カーブがラクラク！かそくもピカ一のスポーツカー',
      badge: 'まがりやすい',
      stats: { speed: 3, handling: 5, accel: 5 },
      maxSpeed: 11700,
      accelRate: 2600,
      turnRate: 2.75
    },
    {
      id: 'dragon',
      name: 'ドラゴンX',
      evoNames: ['ドラゴンX', 'スーパー・ドラゴンX', 'アルティメット・ドラゴンX'],
      tagline: 'ツインフィンと 4ほんマフラーの ちょうスピードマシン！',
      badge: 'スーパー',
      stats: { speed: 5, handling: 4, accel: 5 },
      maxSpeed: 13600,
      accelRate: 2650,
      turnRate: 2.55
    },
    {
      id: 'cyber',
      name: 'サイバーウイング',
      evoNames: ['サイバーウイング', 'サイバーウイング EX', 'ギャラクシー・サイバーウイング'],
      tagline: 'ネオンがかがやく さいきょうハイパーカー！すべてがトップクラス',
      badge: 'ハイパー',
      stats: { speed: 5, handling: 5, accel: 5 },
      maxSpeed: 13300,
      accelRate: 2800,
      turnRate: 2.95
    }
  ];

  const EVOLUTION_STAGES = [
    { stage: 1, label: 'ノーマル', badge: 'ノーマル', icon: '🚗', speedMult: 1.00, accelMult: 1.00, turnMult: 1.00, boostMult: 1.00, barBonus: 0 },
    { stage: 2, label: 'スーパーしんか', badge: '✨ スーパー', icon: '✨', speedMult: 1.09, accelMult: 1.14, turnMult: 1.08, boostMult: 1.18, barBonus: 1 },
    { stage: 3, label: 'レジェンドしんか', badge: '👑 レジェンド', icon: '👑', speedMult: 1.18, accelMult: 1.28, turnMult: 1.16, boostMult: 1.38, barBonus: 3 }
  ];

  function getEvolvedCarName(modelId, evolution) {
    const model = CAR_MODELS.find(m => m.id === modelId) || CAR_MODELS[0];
    const stage = Math.max(1, Math.min(3, Number(evolution) || 1));
    return (model.evoNames && model.evoNames[stage - 1]) ? model.evoNames[stage - 1] : model.name;
  }

  const UPGRADE_TYPES = {
    engine: { id: 'engine', name: '🔥 エンジン', desc: 'さいこうそく UP！', maxLv: 3 },
    tires: { id: 'tires', name: '🛞 タイヤ', desc: 'まがりやすさ UP！', maxLv: 3 },
    nitro: { id: 'nitro', name: '🚀 ニトロ', desc: 'かそく＆ターボ UP！', maxLv: 3 }
  };

  function getUpgradedStats(modelId, upgrades, evolution) {
    const model = CAR_MODELS.find(m => m.id === modelId) || CAR_MODELS[0];
    const u = upgrades || {};
    const eLv = Math.max(1, Math.min(3, Number(u.engine) || 1));
    const tLv = Math.max(1, Math.min(3, Number(u.tires) || 1));
    const nLv = Math.max(1, Math.min(3, Number(u.nitro) || 1));
    const evoStage = Math.max(1, Math.min(3, Number(evolution) || 1));
    const evo = EVOLUTION_STAGES[evoStage - 1];
    return {
      maxSpeed: Math.round(model.maxSpeed * (1 + (eLv - 1) * 0.075) * evo.speedMult),
      turnRate: model.turnRate * (1 + (tLv - 1) * 0.10) * evo.turnMult,
      accelRate: Math.round(model.accelRate * (1 + (nLv - 1) * 0.18) * evo.accelMult),
      gripMult: 1 - (tLv - 1) * 0.12,
      offRoadMult: 0.62 + (tLv - 1) * 0.08,
      boostDurationMult: (1 + (nLv - 1) * 0.22) * evo.boostMult,
      boostTopMult: 1.28 + (nLv - 1) * 0.06 + (evoStage - 1) * 0.05,
      speedBar: model.stats.speed + (eLv - 1) + evo.barBonus,
      handlingBar: model.stats.handling + (tLv - 1) + evo.barBonus,
      accelBar: model.stats.accel + (nLv - 1) + evo.barBonus
    };
  }

  const CAR_COLORS = [
    { id: 'red', name: 'ファイヤーレッド', main: '#ef4444', dark: '#991b1b', light: '#fca5a5', accent: '#fde047' },
    { id: 'blue', name: 'スカイブルー', main: '#0ea5e9', dark: '#0369a1', light: '#bae6fd', accent: '#f8fafc' },
    { id: 'yellow', name: 'サンシャインイエロー', main: '#facc15', dark: '#b45309', light: '#fef08a', accent: '#1e293b' },
    { id: 'green', name: 'エメラルドグリーン', main: '#10b981', dark: '#065f46', light: '#a7f3d0', accent: '#fef08a' },
    { id: 'purple', name: 'ギャラクシーパープル', main: '#a855f7', dark: '#581c87', light: '#e9d5ff', accent: '#22d3ee' },
    { id: 'pink', name: 'チェリーピンク', main: '#ec4899', dark: '#9d174d', light: '#fbcfe8', accent: '#fef08a' },
    { id: 'white', name: 'パールホワイト', main: '#f8fafc', dark: '#94a3b8', light: '#ffffff', accent: '#ef4444' },
    { id: 'black', name: 'ジェットブラック', main: '#1f2937', dark: '#030712', light: '#64748b', accent: '#22d3ee' }
  ];

  const CAR_DECALS = [
    { id: 'none', name: 'なし', icon: '✨' },
    { id: 'stripes', name: 'レーシングライン', icon: '🏁' },
    { id: 'bolt', name: 'イナズマ', icon: '⚡' },
    { id: 'star', name: 'スター', icon: '⭐' }
  ];

  const WHEEL_COLORS = [
    { id: 'silver', name: 'シルバー', color: '#e2e8f0', rim: '#64748b' },
    { id: 'gold', name: 'ゴールド', color: '#facc15', rim: '#a16207' },
    { id: 'cyan', name: 'ネオンブルー', color: '#22d3ee', rim: '#0e7490' },
    { id: 'red', name: 'レーシングレッド', color: '#f87171', rim: '#991b1b' }
  ];

  const CAR_NUMBERS = ['01', '07', '10', '24', '77', '99'];

  const ITEMS = {
    turbo: {
      id: 'turbo',
      name: 'ターボダッシュ',
      icon: '🍄',
      desc: 'ぐーんとスピードアップ！',
      color: '#ef4444'
    },
    star: {
      id: 'star',
      name: 'レインボースター',
      icon: '⭐',
      desc: 'むてきで ちょーはやい！',
      color: '#facc15'
    },
    rocket: {
      id: 'rocket',
      name: 'ロケットこうら',
      icon: '🚀',
      desc: 'まえのくるまを おいぬく！',
      color: '#38bdf8'
    },
    banana: {
      id: 'banana',
      name: 'バナナ',
      icon: '🍌',
      desc: 'うしろのくるまを スリップ！',
      color: '#fbbf24'
    }
  };

  const RIVALS = [
    { id: 'leo', name: 'レオ', emoji: '🦁', model: 'dragon', color: 'red', decal: 'stripes', wheelColor: 'gold', number: '03', skill: 1.08, preferredLane: -0.55 },
    { id: 'kaito', name: 'カイト', emoji: '🦅', model: 'cyber', color: 'blue', decal: 'bolt', wheelColor: 'cyan', number: '05', skill: 1.06, preferredLane: 0.0 },
    { id: 'miku', name: 'ミク', emoji: '🐰', model: 'formula', color: 'pink', decal: 'star', wheelColor: 'silver', number: '12', skill: 1.04, preferredLane: 0.55 },
    { id: 'riku', name: 'リク', emoji: '🐯', model: 'dragon', color: 'yellow', decal: 'bolt', wheelColor: 'gold', number: '19', skill: 1.02, preferredLane: -0.35 },
    { id: 'aoi', name: 'アオイ', emoji: '🐬', model: 'cyber', color: 'white', decal: 'stripes', wheelColor: 'cyan', number: '21', skill: 1.01, preferredLane: 0.35 },
    { id: 'sora', name: 'ソラ', emoji: '🐺', model: 'gt', color: 'green', decal: 'stripes', wheelColor: 'silver', number: '15', skill: 0.99, preferredLane: -0.65 },
    { id: 'yui', name: 'ユイ', emoji: '🐱', model: 'formula', color: 'purple', decal: 'star', wheelColor: 'silver', number: '27', skill: 0.97, preferredLane: 0.15 },
    { id: 'hana', name: 'ハナ', emoji: '🌻', model: 'agile', color: 'yellow', decal: 'none', wheelColor: 'gold', number: '08', skill: 0.96, preferredLane: 0.65 },
    { id: 'kouta', name: 'コウタ', emoji: '🦊', model: 'gt', color: 'red', decal: 'bolt', wheelColor: 'red', number: '33', skill: 0.94, preferredLane: -0.2 },
    { id: 'momo', name: 'モモ', emoji: '🐼', model: 'agile', color: 'pink', decal: 'star', wheelColor: 'silver', number: '44', skill: 0.92, preferredLane: 0.45 },
    { id: 'ken', name: 'ケン', emoji: '🐻', model: 'gt', color: 'black', decal: 'none', wheelColor: 'gold', number: '55', skill: 0.90, preferredLane: -0.45 }
  ];

  const DIFFICULTIES = [
    {
      id: 'easy',
      name: 'やさしい',
      desc: 'のんびり 1いを めざせるよ',
      aiSpeed: 0.92,
      rubberBandAhead: 0.10,
      rubberBandBehind: 0.14,
      rivalLv: 1
    },
    {
      id: 'normal',
      name: 'ふつう',
      desc: 'ちょうどいい ドキドキレース',
      aiSpeed: 1.03,
      rubberBandAhead: 0.06,
      rubberBandBehind: 0.18,
      rivalLv: 2
    },
    {
      id: 'hard',
      name: 'はやい',
      desc: 'スピードじまんの ライバルたち！',
      aiSpeed: 1.12,
      rubberBandAhead: 0.03,
      rubberBandBehind: 0.22,
      rivalLv: 3
    },
    {
      id: 'master',
      name: 'さいきょう',
      desc: 'プロレーサーきゅうの ちょうきょうてき！',
      aiSpeed: 1.22,
      rubberBandAhead: 0.01,
      rubberBandBehind: 0.28,
      rivalLv: 3
    }
  ];

  const COURSES = [
    {
      id: 'synapushu',
      name: 'ぷしゅぷしゅランド',
      icon: '☁️',
      level: 1,
      levelLabel: 'Lv.1',
      stars: 1,
      starText: '★☆☆☆☆ しょきゅう',
      aiBonus: 1.00,
      roadWidth: 2900,
      desc: 'ふわふわの くもや ふうせんが いっぱい！にこにこ はしれる しなぷしゅコース！',
      theme: {
        skyTop: '#7dd3fc',
        skyBottom: '#fef9c3',
        sunColor: '#fde047',
        sunGlow: 'rgba(253, 224, 71, 0.55)',
        cloudColor: '#ffffff',
        hillFar: '#fbcfe8',
        hillNear: '#a7f3d0',
        horizonAccent: '#fef08a',
        grassLight: '#fef3c7',
        grassDark: '#fde68a',
        roadLight: '#6b7280',
        roadDark: '#5b6370',
        rumbleLight: '#fb7185',
        rumbleDark: '#fef08a',
        laneColor: '#ffffff',
        curbGlow: null,
        isNight: false,
        isBeach: false,
        isVolcano: false,
        isSynapushu: true
      }
    },
    {
      id: 'sunny',
      name: 'ひだまりサーキット',
      icon: '🌞',
      level: 2,
      levelLabel: 'Lv.2',
      stars: 1,
      starText: '★☆☆☆☆ しょきゅう',
      aiBonus: 1.02,
      roadWidth: 2800,
      desc: 'ひろい ちょくせんと ゆるいカーブで きもちよく かっ飛ばそう！',
      theme: {
        skyTop: '#2563eb',
        skyBottom: '#93c5fd',
        sunColor: '#fef08a',
        sunGlow: 'rgba(254, 240, 138, 0.45)',
        cloudColor: '#ffffff',
        hillFar: '#4ade80',
        hillNear: '#22c55e',
        horizonAccent: '#86efac',
        grassLight: '#4ade80',
        grassDark: '#22c55e',
        roadLight: '#475569',
        roadDark: '#3f4d61',
        rumbleLight: '#ef4444',
        rumbleDark: '#f8fafc',
        laneColor: '#f8fafc',
        curbGlow: null,
        isNight: false,
        isBeach: false,
        isVolcano: false
      }
    },
    {
      id: 'beach',
      name: 'ビーチサイドロード',
      icon: '🏖️',
      level: 3,
      levelLabel: 'Lv.3',
      stars: 2,
      starText: '★★☆☆☆ しょきゅう',
      aiBonus: 1.06,
      roadWidth: 2650,
      desc: 'うみべの ながい ちょくせんが きもちいい！スピードしょうぶのコース。',
      theme: {
        skyTop: '#0284c7',
        skyBottom: '#bae6fd',
        sunColor: '#fde047',
        sunGlow: 'rgba(253, 224, 71, 0.5)',
        cloudColor: '#f0f9ff',
        hillFar: '#0ea5e9',
        hillNear: '#06b6d4',
        horizonAccent: '#fde68a',
        grassLight: '#fde68a',
        grassDark: '#f5d073',
        roadLight: '#525f70',
        roadDark: '#475569',
        rumbleLight: '#06b6d4',
        rumbleDark: '#ffffff',
        laneColor: '#fef9c3',
        curbGlow: null,
        isNight: false,
        isBeach: true,
        isVolcano: false
      }
    },
    {
      id: 'snow',
      name: 'ゆきぐにスノーランド',
      icon: '❄️',
      level: 4,
      levelLabel: 'Lv.4',
      stars: 3,
      starText: '★★★☆☆ ちゅうきゅう',
      aiBonus: 1.10,
      roadWidth: 2600,
      desc: 'ゆきだるまが みまもる こおりのコース！ながいカーブを ドリフトしよう！',
      theme: {
        skyTop: '#0284c7',
        skyBottom: '#e0f2fe',
        sunColor: '#ffffff',
        sunGlow: 'rgba(186, 230, 253, 0.6)',
        cloudColor: '#ffffff',
        hillFar: '#bae6fd',
        hillNear: '#f0f9ff',
        horizonAccent: '#e0f2fe',
        grassLight: '#f8fafc',
        grassDark: '#e2e8f0',
        roadLight: '#64748b',
        roadDark: '#52647a',
        rumbleLight: '#38bdf8',
        rumbleDark: '#ffffff',
        laneColor: '#e0f2fe',
        curbGlow: null,
        isNight: false,
        isBeach: false,
        isVolcano: false,
        isSnow: true
      }
    },
    {
      id: 'desert',
      name: 'サファリさばくロード',
      icon: '🏜️',
      level: 5,
      levelLabel: 'Lv.5',
      stars: 3,
      starText: '★★★☆☆ ちゅうきゅう',
      aiBonus: 1.14,
      roadWidth: 2550,
      desc: 'ピラミッドと サボテンの さばくコース！カーブを かけぬけろ！',
      theme: {
        skyTop: '#c2410c',
        skyBottom: '#fde68a',
        sunColor: '#fef08a',
        sunGlow: 'rgba(254, 240, 138, 0.55)',
        cloudColor: '#fef3c7',
        hillFar: '#d97706',
        hillNear: '#b45309',
        horizonAccent: '#fde68a',
        grassLight: '#f59e0b',
        grassDark: '#d97706',
        roadLight: '#78716c',
        roadDark: '#67605b',
        rumbleLight: '#ea580c',
        rumbleDark: '#fef3c7',
        laneColor: '#fef3c7',
        curbGlow: null,
        isNight: false,
        isBeach: false,
        isVolcano: false,
        isDesert: true
      }
    },
    {
      id: 'candy',
      name: 'おかしのくにパーク',
      icon: '🍬',
      level: 6,
      levelLabel: 'Lv.6',
      stars: 4,
      starText: '★★★★☆ じょうきゅう',
      aiBonus: 1.18,
      roadWidth: 2500,
      desc: 'カラフルな ペロペロキャンディの コース！ゆったり まがって かっ飛ばそう！',
      theme: {
        skyTop: '#f472b6',
        skyBottom: '#fbcfe8',
        sunColor: '#fef9c3',
        sunGlow: 'rgba(254, 249, 195, 0.65)',
        cloudColor: '#fff1f2',
        hillFar: '#f9a8d4',
        hillNear: '#a7f3d0',
        horizonAccent: '#fde68a',
        grassLight: '#a7f3d0',
        grassDark: '#6ee7b7',
        roadLight: '#6b4f4f',
        roadDark: '#5c4040',
        rumbleLight: '#ec4899',
        rumbleDark: '#ffffff',
        laneColor: '#fef08a',
        curbGlow: null,
        isNight: false,
        isBeach: false,
        isVolcano: false,
        isCandy: true
      }
    },
    {
      id: 'starlight',
      name: 'スターライトハイウェイ',
      icon: '🌈',
      level: 7,
      levelLabel: 'Lv.7',
      stars: 4,
      starText: '★★★★☆ じょうきゅう',
      aiBonus: 1.21,
      roadWidth: 2500,
      desc: 'ひろい ちょくせんと ながいカーブ！よるのハイウェイを かけぬけろ！',
      theme: {
        skyTop: '#1e1b4b',
        skyBottom: '#4c1d95',
        sunColor: '#f8fafc',
        sunGlow: 'rgba(192, 132, 252, 0.45)',
        cloudColor: '#6366f1',
        hillFar: '#312e81',
        hillNear: '#1e1b4b',
        horizonAccent: '#ec4899',
        grassLight: '#1e293b',
        grassDark: '#0f172a',
        roadLight: '#283548',
        roadDark: '#1f2937',
        rumbleLight: '#ec4899',
        rumbleDark: '#22d3ee',
        laneColor: '#a5f3fc',
        curbGlow: '#22d3ee',
        isNight: true,
        isBeach: false,
        isVolcano: false
      }
    },
    {
      id: 'volcano',
      name: 'ドラゴンマウンテン',
      icon: '🌋',
      level: 8,
      levelLabel: 'Lv.8',
      stars: 5,
      starText: '★★★★★ げきむず',
      aiBonus: 1.25,
      roadWidth: 2350,
      desc: 'マグマのやまを かけぬける さいきょうコース！おおきな カーブを せいはしよう！',
      theme: {
        skyTop: '#450a0a',
        skyBottom: '#ea580c',
        sunColor: '#fde047',
        sunGlow: 'rgba(251, 146, 60, 0.55)',
        cloudColor: '#7c2d12',
        hillFar: '#7c2d12',
        hillNear: '#431407',
        horizonAccent: '#fb923c',
        grassLight: '#44403c',
        grassDark: '#292524',
        roadLight: '#27272a',
        roadDark: '#1c1917',
        rumbleLight: '#f97316',
        rumbleDark: '#facc15',
        laneColor: '#fed7aa',
        curbGlow: '#f97316',
        isNight: false,
        isBeach: false,
        isVolcano: true
      }
    },
    {
      id: 'sky',
      name: 'てんくうスカイパレス',
      icon: '☁️',
      level: 9,
      levelLabel: 'Lv.9',
      stars: 5,
      starText: '★★★★★ げきむず',
      aiBonus: 1.29,
      roadWidth: 2450,
      desc: 'くものうえに うかぶ おしろのコース！そらを かけるように はしろう！',
      theme: {
        skyTop: '#0369a1',
        skyBottom: '#fef3c7',
        sunColor: '#fef08a',
        sunGlow: 'rgba(254, 240, 138, 0.65)',
        cloudColor: '#ffffff',
        hillFar: '#bae6fd',
        hillNear: '#f8fafc',
        horizonAccent: '#fde047',
        grassLight: '#f8fafc',
        grassDark: '#e0f2fe',
        roadLight: '#cbd5e1',
        roadDark: '#94a3b8',
        rumbleLight: '#facc15',
        rumbleDark: '#ffffff',
        laneColor: '#fef08a',
        curbGlow: '#facc15',
        isNight: false,
        isBeach: false,
        isVolcano: false,
        isSky: true
      }
    },
    {
      id: 'rainbow',
      name: 'レインボーうちゅうロード',
      icon: '🌌',
      level: 10,
      levelLabel: 'Lv.10',
      stars: 5,
      starText: '★★★★★ ちょうげきむず',
      aiBonus: 1.34,
      roadWidth: 2400,
      desc: 'にじいろに ひかる うちゅうのコース！さいきょうの スピードに ちょうせん！',
      theme: {
        skyTop: '#020617',
        skyBottom: '#1e1b4b',
        sunColor: '#fef08a',
        sunGlow: 'rgba(250, 204, 21, 0.55)',
        cloudColor: '#818cf8',
        hillFar: '#312e81',
        hillNear: '#1e1b4b',
        horizonAccent: '#22d3ee',
        grassLight: '#020617',
        grassDark: '#090d1f',
        roadLight: '#38bdf8',
        roadDark: '#ec4899',
        rumbleLight: '#facc15',
        rumbleDark: '#22d3ee',
        laneColor: '#ffffff',
        curbGlow: '#fde047',
        isNight: true,
        isBeach: false,
        isVolcano: false,
        isRainbow: true
      }
    },
    {
      id: 'fortnite',
      name: 'ビクロイバトル島',
      icon: '🪂',
      level: 11,
      levelLabel: 'Lv.11',
      stars: 5,
      starText: '★★★★★ ちょうげきむず',
      aiBonus: 1.37,
      roadWidth: 2380,
      desc: 'ストームを ぬけて ビクロイを ねらえ！ホキュウブッシや ラマが いっぱいの しまコース！',
      theme: {
        skyTop: '#1d4ed8',
        skyBottom: '#a855f7',
        sunColor: '#fef08a',
        sunGlow: 'rgba(192, 132, 252, 0.5)',
        cloudColor: '#e9d5ff',
        hillFar: '#16a34a',
        hillNear: '#15803d',
        horizonAccent: '#c084fc',
        grassLight: '#4ade80',
        grassDark: '#22c55e',
        roadLight: '#334155',
        roadDark: '#283548',
        rumbleLight: '#c084fc',
        rumbleDark: '#38bdf8',
        laneColor: '#fde047',
        curbGlow: '#c084fc',
        isNight: false,
        isBeach: false,
        isVolcano: false,
        isFortnite: true
      }
    },
    {
      id: 'christmas',
      name: 'キラキラクリスマス',
      icon: '🎄',
      level: 12,
      levelLabel: 'Lv.12',
      stars: 5,
      starText: '★★★★★ げきむず!!',
      aiBonus: 1.38,
      roadWidth: 2420,
      desc: 'サンタさんと トナカイの そらが キラキラ！プレゼントと ツリーの クリスマスコース！',
      theme: {
        skyTop: '#0f172a',
        skyBottom: '#1e3a8a',
        sunColor: '#fef08a',
        sunGlow: 'rgba(254, 240, 138, 0.6)',
        cloudColor: '#e0f2fe',
        hillFar: '#cbd5e1',
        hillNear: '#f1f5f9',
        horizonAccent: '#fde047',
        grassLight: '#f8fafc',
        grassDark: '#e2e8f0',
        roadLight: '#334155',
        roadDark: '#283548',
        rumbleLight: '#ef4444',
        rumbleDark: '#16a34a',
        laneColor: '#fef08a',
        curbGlow: '#fde047',
        isNight: true,
        isBeach: false,
        isVolcano: false,
        isChristmas: true
      }
    },
    {
      id: 'champion',
      name: 'ゴールデンチャンピオン',
      icon: '👑',
      level: 13,
      levelLabel: 'Lv.13',
      stars: 5,
      starText: '👑 さいしゅうボス!!',
      aiBonus: 1.42,
      roadWidth: 2400,
      desc: 'はなびが あがる さいしゅうスタジアム！Lv.13 チャンピオンを めざせ！',
      theme: {
        skyTop: '#0f172a',
        skyBottom: '#7e22ce',
        sunColor: '#fef08a',
        sunGlow: 'rgba(250, 204, 21, 0.6)',
        cloudColor: '#a855f7',
        hillFar: '#312e81',
        hillNear: '#1e1b4b',
        horizonAccent: '#facc15',
        grassLight: '#312e81',
        grassDark: '#1e1b4b',
        roadLight: '#334155',
        roadDark: '#1e293b',
        rumbleLight: '#facc15',
        rumbleDark: '#ef4444',
        laneColor: '#fef08a',
        curbGlow: '#facc15',
        isNight: true,
        isBeach: false,
        isVolcano: false,
        isChampion: true
      }
    }
  ];

  function easeInOut(a, b, t) {
    return a + (b - a) * ((-Math.cos(t * Math.PI) / 2) + 0.5);
  }

  function easeIn(a, b, t) {
    return a + (b - a) * (t * t);
  }

  function easeOut(a, b, t) {
    return a + (b - a) * (1 - (1 - t) * (1 - t));
  }

  function buildCourse(courseId) {
    const course = COURSES.find(c => c.id === courseId) || COURSES[0];
    const segLen = 200;
    const roadWidth = course.roadWidth || 2650;
    const rumbleLength = 3;
    const segments = [];

    function lastY() {
      return segments.length === 0 ? 0 : segments[segments.length - 1].p2.world.y;
    }

    function addSegment(curve, y) {
      const n = segments.length;
      segments.push({
        index: n,
        p1: { world: { x: 0, y: lastY(), z: n * segLen }, camera: {}, screen: {} },
        p2: { world: { x: 0, y: y, z: (n + 1) * segLen }, camera: {}, screen: {} },
        curve: curve,
        sprites: [],
        dashPads: [],
        itemBoxes: [],
        coins: [],
        obstacles: [],
        clip: 0
      });
    }

    function addRoad(enter, hold, leave, curve) {
      for (let n = 0; n < enter; n++) {
        addSegment(easeIn(0, curve, n / Math.max(1, enter)), 0);
      }
      for (let n = 0; n < hold; n++) {
        addSegment(curve, 0);
      }
      for (let n = 0; n < leave; n++) {
        addSegment(easeOut(curve, 0, n / Math.max(1, leave)), 0);
      }
    }

    function addSprite(index, type, offset, scale) {
      if (segments.length === 0) return;
      const idx = ((Math.floor(index) % segments.length) + segments.length) % segments.length;
      segments[idx].sprites.push({ type: type, offset: offset, scale: scale || 1 });
    }

    function addDashPad(index, offset) {
      const idx = ((Math.floor(index) % segments.length) + segments.length) % segments.length;
      segments[idx].dashPads.push({ offset: offset });
    }

    function addItemBoxRow(index) {
      const idx = ((Math.floor(index) % segments.length) + segments.length) % segments.length;
      const offsets = [-0.52, 0, 0.52];
      for (let i = 0; i < offsets.length; i++) {
        segments[idx].itemBoxes.push({ x: offsets[i], active: true, respawn: 0 });
      }
    }

    function addCoinLine(startIndex, count, step, offset) {
      for (let i = 0; i < count; i++) {
        const idx = ((Math.floor(startIndex + i * step) % segments.length) + segments.length) % segments.length;
        segments[idx].coins.push({ x: offset, active: true, respawn: 0 });
      }
    }

    function addObstacle(index, type, offset) {
      const idx = ((Math.floor(index) % segments.length) + segments.length) % segments.length;
      segments[idx].obstacles.push({ type: type, x: offset });
    }

    // Track geometry (clean circuits: long exhilarating straights & smooth sweeping corners, zero zigzags, flat y=0)
    if (course.id === 'synapushu') {
      addRoad(10, 52, 10, 0);             // 72 happy launch straight
      addRoad(20, 34, 20, 1.6);           // 74 super gentle cloud right
      addRoad(10, 46, 10, 0);             // 66 pastel balloon straight
      addRoad(20, 32, 20, 1.8);           // 72 soft sweeping right
      addRoad(10, 48, 10, 0);             // 68 sunny straight
      addRoad(20, 32, 20, 1.7);           // 72 smooth final right
      addRoad(10, 30, 10, 0);             // 50 finish (~476 total)
    } else if (course.id === 'sunny') {
      addRoad(10, 50, 10, 0);             // 70 launch straight
      addRoad(18, 36, 18, 2.0);           // 72 smooth sweeping right
      addRoad(10, 42, 10, 0);             // 62 straight
      addRoad(18, 34, 18, 2.2);           // 70 smooth sweeping right
      addRoad(10, 46, 10, 0);             // 66 back straight
      addRoad(18, 36, 18, 2.4);           // 72 final right
      addRoad(10, 26, 10, 0);             // 46 finish (~458 total)
    } else if (course.id === 'beach') {
      addRoad(10, 48, 10, 0);             // 68 launch straight
      addRoad(18, 34, 18, -2.4);          // 70 sweeping coastal left
      addRoad(10, 44, 10, 0);             // 64 long beach straight
      addRoad(18, 38, 18, -2.8);          // 74 wide ocean left
      addRoad(10, 48, 10, 0);             // 68 straight
      addRoad(18, 36, 18, -2.6);          // 72 final left
      addRoad(10, 34, 10, 0);             // 54 finish (~470 total)
    } else if (course.id === 'snow') {
      addRoad(10, 48, 10, 0);             // 68 frosty straight
      addRoad(20, 40, 20, 2.8);           // 80 wide glacier right
      addRoad(10, 42, 10, 0);             // 62 straight
      addRoad(18, 36, 18, 3.2);           // 72 icy stadium right
      addRoad(10, 48, 10, 0);             // 68 straight
      addRoad(20, 40, 20, 3.0);           // 80 sweeping snow right
      addRoad(10, 30, 10, 0);             // 50 finish (~480 total)
    } else if (course.id === 'desert') {
      addRoad(10, 50, 10, 0);             // 70 oasis straight
      addRoad(18, 34, 18, -3.2);          // 70 desert left
      addRoad(10, 50, 10, 0);             // 70 long pyramid straight
      addRoad(18, 38, 18, -3.6);          // 74 wide canyon left
      addRoad(10, 48, 10, 0);             // 68 straight
      addRoad(18, 36, 18, -3.4);          // 72 final desert left
      addRoad(10, 46, 10, 0);             // 66 finish (~490 total)
    } else if (course.id === 'candy') {
      addRoad(10, 52, 10, 0);             // 72 sweet straight
      addRoad(18, 36, 18, 3.4);           // 72 lollipop right
      addRoad(10, 48, 10, 0);             // 68 candy straight
      addRoad(18, 40, 18, 3.8);           // 76 swirl right
      addRoad(10, 48, 10, 0);             // 68 straight
      addRoad(18, 36, 18, 3.6);           // 72 cream right
      addRoad(10, 52, 10, 0);             // 72 finish (~500 total)
    } else if (course.id === 'starlight') {
      addRoad(10, 58, 10, 0);             // 78 neon turbo straight
      addRoad(18, 38, 18, -3.8);          // 74 highway left
      addRoad(10, 56, 10, 0);             // 76 long straight
      addRoad(18, 42, 18, -4.2);          // 78 sweeping night left
      addRoad(10, 56, 10, 0);             // 76 straight
      addRoad(18, 38, 18, -4.0);          // 74 final left
      addRoad(10, 44, 10, 0);             // 64 finish (~520 total)
    } else if (course.id === 'volcano') {
      addRoad(10, 58, 10, 0);             // 78 magma launch straight
      addRoad(20, 40, 20, 4.4);           // 80 bold volcano right
      addRoad(10, 56, 10, 0);             // 76 long straight
      addRoad(20, 42, 20, 4.8);           // 82 grand caldera right
      addRoad(10, 56, 10, 0);             // 76 straight
      addRoad(20, 40, 20, 4.6);           // 80 final magma right
      addRoad(10, 48, 10, 0);             // 68 finish (~540 total)
    } else if (course.id === 'sky') {
      // sky: Sky Palace (~550 segments, sweeping left curves & long cloud straights)
      addRoad(10, 62, 10, 0);             // 82 cloud launch straight
      addRoad(20, 40, 20, -5.0);          // 80 palace left
      addRoad(10, 56, 10, 0);             // 76 long straight
      addRoad(20, 42, 20, -5.6);          // 82 sky spire left
      addRoad(10, 58, 10, 0);             // 78 straight
      addRoad(20, 40, 20, -5.2);          // 80 final cloud left
      addRoad(10, 52, 10, 0);             // 72 sky finish (~550 total)
    } else if (course.id === 'fortnite') {
      // fortnite: Battle Island Circuit (~580 segments, blazing straights & bold sweeping left turns)
      addRoad(10, 70, 10, 0);             // 90 island drop launch straight
      addRoad(20, 42, 20, -5.4);          // 82 storm wall sweeping left
      addRoad(10, 64, 10, 0);             // 84 loot lake straight
      addRoad(20, 44, 20, -5.8);          // 84 battle sweeper left
      addRoad(10, 62, 10, 0);             // 82 straight
      addRoad(20, 42, 20, -5.6);          // 82 final victory left
      addRoad(10, 56, 10, 0);             // 76 victory finish (~580 total)
    } else if (course.id === 'christmas') {
      // christmas: Sparkling Christmas Circuit (~560 segments, joyful straights & smooth sweeping right turns)
      addRoad(10, 64, 10, 0);             // 84 jingle launch straight
      addRoad(20, 38, 20, 4.6);           // 78 tree lane right
      addRoad(10, 60, 10, 0);             // 80 starry straight
      addRoad(20, 40, 20, 5.2);           // 80 sleigh sweeper right
      addRoad(10, 58, 10, 0);             // 78 straight
      addRoad(20, 40, 20, 4.8);           // 80 final present right
      addRoad(10, 52, 10, 0);             // 72 snowy finish (~552 total)
    } else if (course.id === 'champion') {
      // champion: Golden Champion Circuit (~590 segments, blazing straights & bold sweeping right turns)
      addRoad(10, 74, 10, 0);             // 94 stadium launch straight
      addRoad(20, 42, 20, 5.6);           // 82 royal right
      addRoad(10, 66, 10, 0);             // 86 fireworks straight
      addRoad(20, 44, 20, 6.2);           // 84 champion sweeper right
      addRoad(10, 64, 10, 0);             // 84 straight
      addRoad(20, 42, 20, 5.8);           // 82 final crown right
      addRoad(10, 58, 10, 0);             // 78 gold finish (~590 total)
    } else {
      // rainbow: Grand Cosmic Circuit (~560 segments, blazing straights & bold sweeping turns)
      addRoad(10, 66, 10, 0);             // 86 blazing space straight
      addRoad(20, 40, 20, 4.8);           // 80 grand nebula right
      addRoad(10, 60, 10, 0);             // 80 cosmic straight
      addRoad(20, 42, 20, 5.4);           // 82 galaxy sweeper right
      addRoad(10, 60, 10, 0);             // 80 straight
      addRoad(20, 40, 20, 5.0);           // 80 final cosmic right
      addRoad(10, 52, 10, 0);             // 72 rainbow finish (~560 total)
    }

    // Force exact elevation closure at loop seam smoothly
    const nSeg = segments.length;
    const endOffset = segments[nSeg - 1].p2.world.y;
    if (Math.abs(endOffset) > 0.001) {
      const rampStart = Math.max(0, nSeg - 40);
      const rampLen = nSeg - rampStart;
      for (let i = rampStart; i < nSeg; i++) {
        const t1 = (i - rampStart) / rampLen;
        const t2 = (i + 1 - rampStart) / rampLen;
        segments[i].p1.world.y -= endOffset * easeInOut(0, 1, t1);
        segments[i].p2.world.y -= endOffset * easeInOut(0, 1, t2);
      }
    }
    segments[nSeg - 1].p2.world.y = segments[0].p1.world.y;

    // Roadside props
    addSprite(0, 'arch', 0, 1);

    if (course.id === 'synapushu') {
      for (let i = 4; i < 36; i += 8) {
        addSprite(i, 'pushu_balloon', -1.42, 1.05);
        addSprite(i, i === 12 ? 'pushu_buddy' : 'pushu_flower', 1.42, 1.02);
      }
      for (let i = 40; i < nSeg; i += 7) {
        const k = (i - 40) / 7;
        addSprite(i, k % 6 === 0 ? 'pushu_buddy' : 'pushu_balloon', -1.45 - (i % 3) * 0.22, 0.96 + (i % 3) * 0.14);
        addSprite(i + 3, k % 8 === 3 ? 'pushu_buddy' : 'pushu_flower', 1.46 + (i % 3) * 0.22, 0.95 + (i % 2) * 0.16);
      }
      for (let i = 28; i < nSeg; i += 58) {
        addSprite(i, 'pushu_arch', 0, 1);
      }
    } else if (course.id === 'sunny') {
      for (let i = 4; i < 40; i += 6) {
        addSprite(i, 'stand', -1.55, 1.0);
        addSprite(i, 'flag', 1.35, 1.0);
      }
      for (let i = 8; i < nSeg; i += 7) {
        if (i < 42) continue;
        addSprite(i, i % 14 === 0 ? 'flag' : 'tree', -1.45 - (i % 3) * 0.28, 0.95 + (i % 3) * 0.12);
        addSprite(i + 2, i % 21 === 0 ? 'stand' : 'tree', 1.48 + (i % 4) * 0.22, 0.9 + (i % 2) * 0.18);
      }
      for (let i = 20; i < nSeg; i += 55) {
        addSprite(i, 'arch_small', 0, 1);
      }
    } else if (course.id === 'beach') {
      for (let i = 5; i < 36; i += 6) {
        addSprite(i, 'flag', -1.35, 1.0);
        addSprite(i, 'stand', 1.6, 1.0);
      }
      for (let i = 6; i < nSeg; i += 6) {
        addSprite(i, i % 18 === 0 ? 'flag' : 'palm', -1.42 - (i % 3) * 0.25, 0.98 + (i % 3) * 0.1);
        addSprite(i + 3, i % 12 === 0 ? 'palm' : 'umbrella', 1.45 + (i % 3) * 0.22, 0.95 + (i % 2) * 0.14);
      }
    } else if (course.id === 'volcano') {
      for (let i = 4; i < nSeg; i += 6) {
        addSprite(i, i % 12 === 0 ? 'lava_lamp' : 'rock_pillar', -1.38 - (i % 3) * 0.16, 1.0 + (i % 2) * 0.16);
        addSprite(i + 2, i % 12 === 0 ? 'lava_lamp' : 'rock_pillar', 1.38 + (i % 3) * 0.16, 1.0 + (i % 2) * 0.16);
        if (i % 30 === 0) {
          addSprite(i, 'flag', i % 60 === 0 ? -1.28 : 1.28, 1.0);
        }
      }
      for (let i = 40; i < nSeg; i += 72) {
        addSprite(i, 'neon_arch', 0, 1);
      }
    } else if (course.id === 'snow') {
      for (let i = 6; i < nSeg; i += 7) {
        addSprite(i, i % 14 === 0 ? 'snowman' : 'snow_tree', -1.42 - (i % 3) * 0.2, 0.95 + (i % 3) * 0.12);
        addSprite(i + 3, i % 21 === 0 ? 'flag' : 'snow_tree', 1.44 + (i % 3) * 0.2, 0.92 + (i % 2) * 0.16);
      }
      for (let i = 36; i < nSeg; i += 68) {
        addSprite(i, 'arch_small', 0, 1);
      }
    } else if (course.id === 'desert') {
      for (let i = 6; i < nSeg; i += 7) {
        addSprite(i, i % 21 === 0 ? 'flag' : 'cactus', -1.42 - (i % 3) * 0.22, 0.95 + (i % 3) * 0.14);
        addSprite(i + 3, i % 28 === 0 ? 'stand' : 'cactus', 1.48 + (i % 3) * 0.2, 0.92 + (i % 2) * 0.15);
      }
    } else if (course.id === 'candy') {
      for (let i = 6; i < nSeg; i += 6) {
        addSprite(i, i % 18 === 0 ? 'flag' : 'lollipop', -1.42 - (i % 3) * 0.18, 0.96 + (i % 3) * 0.12);
        addSprite(i + 2, 'lollipop', 1.42 + (i % 3) * 0.18, 0.94 + (i % 2) * 0.14);
      }
      for (let i = 34; i < nSeg; i += 66) {
        addSprite(i, 'candy_arch', 0, 1);
      }
    } else if (course.id === 'rainbow') {
      for (let i = 6; i < nSeg; i += 7) {
        addSprite(i, 'crystal', -1.4 - (i % 3) * 0.18, 0.96 + (i % 2) * 0.16);
        addSprite(i + 3, 'crystal', 1.4 + (i % 3) * 0.18, 0.96 + (i % 2) * 0.16);
      }
      for (let i = 36; i < nSeg; i += 70) {
        addSprite(i, 'star_arch', 0, 1);
      }
    } else if (course.id === 'sky') {
      for (let i = 6; i < nSeg; i += 7) {
        addSprite(i, i % 21 === 0 ? 'flag' : 'sky_pillar', -1.42 - (i % 3) * 0.18, 0.96 + (i % 2) * 0.14);
        addSprite(i + 3, 'sky_pillar', 1.42 + (i % 3) * 0.18, 0.96 + (i % 2) * 0.14);
      }
      for (let i = 38; i < nSeg; i += 74) {
        addSprite(i, 'gold_arch', 0, 1);
      }
    } else if (course.id === 'fortnite') {
      for (let i = 6; i < nSeg; i += 7) {
        const k = (i - 6) / 7;
        addSprite(i, k % 3 === 0 ? 'fn_supply' : (k % 2 === 0 ? 'fn_shield' : 'tree'), -1.44 - (i % 3) * 0.18, 0.96 + (i % 2) * 0.14);
        addSprite(i + 3, k % 4 === 1 ? 'fn_llama' : (k % 3 === 0 ? 'fn_supply' : 'tree'), 1.44 + (i % 3) * 0.18, 0.96 + (i % 2) * 0.14);
      }
      for (let i = 34; i < nSeg; i += 68) {
        addSprite(i, 'fn_arch', 0, 1);
      }
    } else if (course.id === 'christmas') {
      for (let i = 6; i < nSeg; i += 7) {
        const k = (i - 6) / 7;
        addSprite(i, k % 3 === 0 ? 'xmas_gift' : (k % 2 === 0 ? 'xmas_tree' : 'xmas_candy'), -1.44 - (i % 3) * 0.18, 0.96 + (i % 2) * 0.16);
        addSprite(i + 3, k % 3 === 1 ? 'xmas_tree' : (k % 2 === 0 ? 'xmas_candy' : 'xmas_gift'), 1.44 + (i % 3) * 0.18, 0.96 + (i % 2) * 0.16);
      }
      for (let i = 36; i < nSeg; i += 68) {
        addSprite(i, 'xmas_arch', 0, 1);
      }
    } else if (course.id === 'champion') {
      for (let i = 6; i < nSeg; i += 6) {
        addSprite(i, i % 18 === 0 ? 'stand' : 'trophy_tower', -1.44 - (i % 3) * 0.18, 0.98 + (i % 2) * 0.14);
        addSprite(i + 2, i % 18 === 0 ? 'stand' : 'trophy_tower', 1.44 + (i % 3) * 0.18, 0.98 + (i % 2) * 0.14);
      }
      for (let i = 36; i < nSeg; i += 68) {
        addSprite(i, i % 136 === 0 ? 'star_arch' : 'gold_arch', 0, 1);
      }
    } else {
      for (let i = 4; i < nSeg; i += 6) {
        addSprite(i, 'lamp', -1.32, 1.0);
        addSprite(i, 'lamp', 1.32, 1.0);
        if (i % 18 === 0) {
          addSprite(i, 'stand', i % 36 === 0 ? -1.8 : 1.8, 1.0);
        }
      }
      for (let i = 32; i < nSeg; i += 64) {
        addSprite(i, 'neon_arch', 0, 1);
      }
    }

    // Automatic chevron curve warning signs on sharp bends
    for (let i = 0; i < nSeg; i += 5) {
      const cv = segments[i].curve;
      if (cv <= -3.2) {
        addSprite(i, 'sign_left', 1.28, 1.0);
      } else if (cv >= 3.2) {
        addSprite(i, 'sign_right', -1.28, 1.0);
      }
    }

    // Dash pads (apex-line risk-reward placement near corners)
    if (course.id === 'synapushu') {
      addDashPad(24, 0.0);
      addDashPad(104, 0.35);
      addDashPad(196, -0.30);
      addDashPad(286, 0.32);
      addDashPad(378, -0.25);
      addDashPad(446, 0.0);
    } else if (course.id === 'sunny') {
      addDashPad(26, 0.48);
      addDashPad(108, -0.52);
      addDashPad(205, 0.50);
      addDashPad(300, -0.48);
      addDashPad(402, 0.52);
    } else if (course.id === 'beach') {
      addDashPad(26, -0.50);
      addDashPad(100, 0.54);
      addDashPad(188, -0.52);
      addDashPad(268, 0.50);
      addDashPad(360, -0.54);
      addDashPad(464, 0.48);
    } else if (course.id === 'starlight') {
      addDashPad(24, 0.50);
      addDashPad(86, -0.56);
      addDashPad(158, 0.54);
      addDashPad(234, -0.50);
      addDashPad(312, 0.56);
      addDashPad(396, -0.54);
      addDashPad(490, 0.50);
    } else if (course.id === 'snow' || course.id === 'desert' || course.id === 'candy') {
      addDashPad(26, 0.48);
      addDashPad(96, -0.52);
      addDashPad(172, 0.52);
      addDashPad(250, -0.50);
      addDashPad(332, 0.54);
      addDashPad(416, -0.50);
      if (nSeg > 500) addDashPad(490, 0.48);
    } else if (course.id === 'rainbow') {
      addDashPad(22, 0.50);
      addDashPad(80, -0.56);
      addDashPad(142, 0.54);
      addDashPad(206, -0.52);
      addDashPad(276, 0.56);
      addDashPad(348, -0.56);
      addDashPad(422, 0.54);
      addDashPad(498, -0.52);
      addDashPad(574, 0.50);
    } else if (course.id === 'sky') {
      addDashPad(26, -0.48);
      addDashPad(100, 0.50);
      addDashPad(176, -0.52);
      addDashPad(254, 0.50);
      addDashPad(334, -0.52);
      addDashPad(416, 0.48);
      addDashPad(496, -0.48);
    } else if (course.id === 'fortnite') {
      addDashPad(24, -0.48);
      addDashPad(92, 0.50);
      addDashPad(168, -0.52);
      addDashPad(244, 0.52);
      addDashPad(320, -0.52);
      addDashPad(396, 0.50);
      addDashPad(472, -0.48);
      addDashPad(542, 0.0);
    } else if (course.id === 'christmas') {
      addDashPad(26, 0.45);
      addDashPad(98, -0.48);
      addDashPad(172, 0.50);
      addDashPad(248, -0.48);
      addDashPad(324, 0.50);
      addDashPad(402, -0.46);
      addDashPad(482, 0.0);
    } else if (course.id === 'champion') {
      addDashPad(24, 0.48);
      addDashPad(92, -0.50);
      addDashPad(164, 0.52);
      addDashPad(238, -0.52);
      addDashPad(312, 0.52);
      addDashPad(388, -0.50);
      addDashPad(462, 0.52);
      addDashPad(534, 0.0);
    } else {
      addDashPad(22, 0.52);
      addDashPad(82, -0.58);
      addDashPad(146, 0.56);
      addDashPad(218, -0.52);
      addDashPad(294, 0.58);
      addDashPad(374, -0.56);
      addDashPad(458, 0.54);
      addDashPad(540, -0.50);
    }

    // Item box rows (3-4 per lap)
    const itemPositions = course.id === 'synapushu'
      ? [60, 168, 286, 404]
      : course.id === 'sunny'
        ? [64, 178, 312]
      : course.id === 'beach'
        ? [56, 152, 272, 396]
        : course.id === 'starlight'
          ? [52, 168, 294, 404]
          : [48, 160, 290, 430];
    for (let i = 0; i < itemPositions.length; i++) {
      addItemBoxRow(itemPositions[i]);
    }

    // Coins in graceful lines along easy paths
    addCoinLine(16, 4, 3, 0);
    addCoinLine(88, 5, 3, 0.28);
    addCoinLine(146, 4, 3, -0.28);
    addCoinLine(228, 5, 3, 0.22);
    addCoinLine(324, 4, 3, -0.25);
    if (nSeg > 420) {
      addCoinLine(386, 4, 3, 0.2);
    }

    // Precompute closed-loop normalized minimap points by integrating segment heading
    const rawPts = [];
    let angle = -Math.PI / 2;
    let mx = 0;
    let my = 0;
    const curveScale = 0.0085;
    for (let i = 0; i < nSeg; i++) {
      rawPts.push({ x: mx, y: my });
      angle += segments[i].curve * curveScale;
      mx += Math.cos(angle);
      my += Math.sin(angle);
    }

    // Apply linear closure correction so start & end meet seamlessly
    const errX = mx;
    const errY = my;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    const closedPts = [];
    for (let i = 0; i < nSeg; i++) {
      const t = i / nSeg;
      const cx = rawPts[i].x - errX * t;
      const cy = rawPts[i].y - errY * t;
      closedPts.push({ x: cx, y: cy });
      if (cx < minX) minX = cx;
      if (cx > maxX) maxX = cx;
      if (cy < minY) minY = cy;
      if (cy > maxY) maxY = cy;
    }

    const spanX = Math.max(1, maxX - minX);
    const spanY = Math.max(1, maxY - minY);
    const span = Math.max(spanX, spanY);
    const pad = 0.14;
    const scale = (1 - pad * 2) / span;
    const offsetX = (1 - spanX * scale) / 2;
    const offsetY = (1 - spanY * scale) / 2;

    const minimapPoints = closedPts.map(p => ({
      x: offsetX + (p.x - minX) * scale,
      y: offsetY + (p.y - minY) * scale
    }));

    return {
      id: course.id,
      name: course.name,
      icon: course.icon,
      level: course.level,
      levelLabel: course.levelLabel,
      aiBonus: course.aiBonus,
      theme: course.theme,
      segLen: segLen,
      roadWidth: roadWidth,
      rumbleLength: rumbleLength,
      segments: segments,
      trackLength: nSeg * segLen,
      minimapPoints: minimapPoints
    };
  }

  window.KART_DATA = {
    CAR_MODELS,
    CAR_COLORS,
    CAR_DECALS,
    WHEEL_COLORS,
    CAR_NUMBERS,
    ITEMS,
    RIVALS,
    DIFFICULTIES,
    COURSES,
    EVOLUTION_STAGES,
    getEvolvedCarName,
    UPGRADE_TYPES,
    getUpgradedStats,
    buildCourse
  };
})();
