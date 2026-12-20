(function () {
  'use strict';

  const DATA = window.KART_DATA;
  const SOUND = window.SoundManager;
  const CAR = window.CarRenderer;

  const PREFS_KEY = 'sports_kart_prefs_v1';
  const RECORDS_KEY = 'sports_kart_records_v1';
  const BEST_RANKS_KEY = 'sports_kart_best_ranks_v1';

  const DEFAULT_PREFS = {
    model: 'gt',
    color: 'red',
    subColor: 'yellow',
    decal: 'stripes',
    wheelColor: 'gold',
    number: '01',
    courseId: 'synapushu',
    laps: 3,
    difficulty: 'easy',
    twoPlayer: false,
    p2Model: 'cyber',
    p2Color: 'blue',
    p2SubColor: 'pink',
    autoAccel: true,
    smartSteer: false,
    upgrades: { engine: 2, tires: 2, nitro: 2 },
    evolution: 2,
    easyControlsV1: true,
    controlTuneV2: true,
    upgradeV1: true,
    evolveV1: true,
    muted: false
  };

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function saveJson(key, obj) {
    try {
      localStorage.setItem(key, JSON.stringify(obj));
    } catch (e) {
      // Ignore storage errors (private mode / file:// restrictions)
    }
  }

  const savedPrefs = loadJson(PREFS_KEY, {});
  const prefs = Object.assign({}, DEFAULT_PREFS, savedPrefs);
  if (!prefs.subColor) {
    prefs.subColor = prefs.color === 'yellow' ? 'blue' : 'yellow';
  }
  if (!savedPrefs.controlTuneV2) {
    prefs.smartSteer = false;
    prefs.controlTuneV2 = true;
    saveJson(PREFS_KEY, prefs);
  }
  function normalizeUpgrades(u) {
    const src = (u && typeof u === 'object') ? u : {};
    return {
      engine: Math.max(1, Math.min(3, Number(src.engine) || 2)),
      tires: Math.max(1, Math.min(3, Number(src.tires) || 2)),
      nitro: Math.max(1, Math.min(3, Number(src.nitro) || 2))
    };
  }
  if (!savedPrefs.upgradeV1) {
    prefs.upgrades = { engine: 2, tires: 2, nitro: 2 };
    prefs.upgradeV1 = true;
    saveJson(PREFS_KEY, prefs);
  } else {
    prefs.upgrades = normalizeUpgrades(prefs.upgrades);
  }
  if (!savedPrefs.evolveV1) {
    prefs.evolution = 2;
    prefs.evolveV1 = true;
    saveJson(PREFS_KEY, prefs);
  } else {
    prefs.evolution = Math.max(1, Math.min(3, Number(prefs.evolution) || 2));
  }
  const records = loadJson(RECORDS_KEY, {});
  const bestRanks = loadJson(BEST_RANKS_KEY, {});
  SOUND.setMuted(!!prefs.muted);

  function savePrefs() {
    saveJson(PREFS_KEY, prefs);
  }

  // ===== DOM Elements =====
  const el = {
    setupScreen: document.getElementById('setup-screen'),
    raceScreen: document.getElementById('race-screen'),
    resultScreen: document.getElementById('result-screen'),

    muteBtnSetup: document.getElementById('mute-btn-setup'),
    muteBtnRace: document.getElementById('mute-btn-race'),
    pauseBtn: document.getElementById('pause-btn'),

    garageCanvas: document.getElementById('garage-canvas'),
    previewCarBadge: document.getElementById('preview-car-badge'),
    previewCarName: document.getElementById('preview-car-name'),
    revBtn: document.getElementById('rev-btn'),

    statSpeed: document.getElementById('stat-speed'),
    statSpeedVal: document.getElementById('stat-speed-val'),
    statHandling: document.getElementById('stat-handling'),
    statHandlingVal: document.getElementById('stat-handling-val'),
    statAccel: document.getElementById('stat-accel'),
    statAccelVal: document.getElementById('stat-accel-val'),

    upgradeSelector: document.getElementById('upgrade-selector'),
    maxUpgradesBtn: document.getElementById('max-upgrades-btn'),
    evoSelector: document.getElementById('evo-selector'),
    evolveBtn: document.getElementById('evolve-btn'),

    modelSelector: document.getElementById('model-selector'),
    colorSelector: document.getElementById('color-selector'),
    subColorSelector: document.getElementById('sub-color-selector'),
    twoToneLabel: document.getElementById('two-tone-label'),
    decalSelector: document.getElementById('decal-selector'),
    wheelSelector: document.getElementById('wheel-selector'),
    numberSelector: document.getElementById('number-selector'),

    courseSelector: document.getElementById('course-selector'),
    lapSelector: document.getElementById('lap-selector'),
    difficultySelector: document.getElementById('difficulty-selector'),
    modeSelector: document.getElementById('mode-selector'),
    p2SetupBox: document.getElementById('p2-setup-box'),
    p2CarSummary: document.getElementById('p2-car-summary'),
    p2ModelSelector: document.getElementById('p2-model-selector'),
    p2ColorSelector: document.getElementById('p2-color-selector'),
    p2SubColorSelector: document.getElementById('p2-sub-color-selector'),
    p2ItemSlot: document.getElementById('p2-item-slot'),
    p2ItemIcon: document.getElementById('p2-item-icon'),
    p2ItemName: document.getElementById('p2-item-name'),
    p2ItemReveal: document.getElementById('p2-item-reveal'),
    p2ItemRevealIcon: document.getElementById('p2-item-reveal-icon'),
    p2ItemRevealText: document.getElementById('p2-item-reveal-text'),
    p2Lap: document.getElementById('p2-lap'),
    p2Rank: document.getElementById('p2-rank'),
    p2RankNum: document.getElementById('p2-rank-num'),
    p2Speed: document.getElementById('p2-speed'),
    autoAccelToggle: document.getElementById('auto-accel-toggle'),
    smartSteerToggle: document.getElementById('smart-steer-toggle'),
    startRaceBtn: document.getElementById('start-race-btn'),

    raceCanvas: document.getElementById('race-canvas'),
    minimapCanvas: document.getElementById('minimap-canvas'),

    hudItemSlot: document.getElementById('hud-item-slot'),
    hudItemIcon: document.getElementById('hud-item-icon'),
    hudItemName: document.getElementById('hud-item-name'),
    hudCourseLevel: document.getElementById('hud-course-level'),
    hudLap: document.getElementById('hud-lap'),
    hudTime: document.getElementById('hud-time'),
    hudCoins: document.getElementById('hud-coins'),
    hudRank: document.getElementById('hud-rank'),
    hudRankNum: document.getElementById('hud-rank-num'),
    hudRankTotal: document.getElementById('hud-rank-total'),
    hudSpeed: document.getElementById('hud-speed'),
    hudBoostBar: document.getElementById('hud-boost-bar'),
    curveWarning: document.getElementById('curve-warning'),
    raceBanner: document.getElementById('race-banner'),
    itemRevealPopup: document.getElementById('item-reveal-popup'),
    itemRevealBadge: document.getElementById('item-reveal-badge'),
    itemRevealIcon: document.getElementById('item-reveal-icon'),
    itemRevealName: document.getElementById('item-reveal-name'),
    itemRevealDesc: document.getElementById('item-reveal-desc'),

    btnLeft: document.getElementById('btn-left'),
    btnRight: document.getElementById('btn-right'),
    btnItem: document.getElementById('btn-item'),
    btnItemIcon: document.getElementById('btn-item-icon'),
    btnBrake: document.getElementById('btn-brake'),
    btnAccel: document.getElementById('btn-accel'),

    pauseOverlay: document.getElementById('pause-overlay'),
    resumeBtn: document.getElementById('resume-btn'),
    restartRaceBtn: document.getElementById('restart-race-btn'),
    quitGarageBtn: document.getElementById('quit-garage-btn'),

    confettiCanvas: document.getElementById('confetti-canvas'),
    resultTrophy: document.getElementById('result-trophy'),
    resultHeadline: document.getElementById('result-headline'),
    resultCourseTag: document.getElementById('result-course-tag'),
    resultPlayerTime: document.getElementById('result-player-time'),
    resultNewRecord: document.getElementById('result-new-record'),
    resultLeaderboard: document.getElementById('result-leaderboard'),
    nextLevelBtn: document.getElementById('next-level-btn'),
    retryRaceBtn: document.getElementById('retry-race-btn'),
    backGarageBtn: document.getElementById('back-garage-btn')
  };

  // ===== Helpers =====
  function formatTime(sec) {
    const safe = Math.max(0, sec || 0);
    const m = Math.floor(safe / 60);
    const s = Math.floor(safe % 60);
    const d = Math.floor((safe * 10) % 10);
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0') + '.' + d;
  }

  function getModel(id) {
    return DATA.CAR_MODELS.find(m => m.id === id) || DATA.CAR_MODELS[0];
  }

  function getDifficulty(id) {
    return DATA.DIFFICULTIES.find(d => d.id === id) || DATA.DIFFICULTIES[0];
  }

  function showScreen(name) {
    el.setupScreen.classList.toggle('active', name === 'setup');
    el.raceScreen.classList.toggle('active', name === 'race');
    el.resultScreen.classList.toggle('active', name === 'result');
  }

  function updateMuteUI() {
    const muted = SOUND.isMuted();
    el.muteBtnSetup.textContent = muted ? '🔇 おと OFF' : '🔊 おと ON';
    el.muteBtnRace.textContent = muted ? '🔇' : '🔊';
  }

  function toggleMute() {
    const next = !SOUND.isMuted();
    SOUND.setMuted(next);
    prefs.muted = next;
    savePrefs();
    updateMuteUI();
    if (!next) SOUND.playClick();
  }

  function resizeCanvasToDisplay(canvas, fallbackW, fallbackH) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(1, Math.round(rect.width || fallbackW || 400));
    const cssH = Math.max(1, Math.round(rect.height || fallbackH || 200));
    const targetW = Math.round(cssW * dpr);
    const targetH = Math.round(cssH * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const c = canvas.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: c, width: cssW, height: cssH };
  }

  // ===== Garage UI & Animation =====
  let garageRaf = null;
  let garageRevTimer = 0;
  let garageEvoFlash = 0;

  function renderGarageSelectors() {
    // Models
    el.modelSelector.innerHTML = '';
    DATA.CAR_MODELS.forEach(m => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'model-card' + (prefs.model === m.id ? ' selected' : '');
      btn.setAttribute('aria-pressed', String(prefs.model === m.id));
      btn.innerHTML = '<span class="model-name">' + m.name + '</span><span class="model-badge">' + m.badge + '</span>';
      btn.addEventListener('click', () => {
        SOUND.playClick();
        prefs.model = m.id;
        savePrefs();
        updateGarageUI();
      });
      el.modelSelector.appendChild(btn);
    });

    // Colors
    el.colorSelector.innerHTML = '';
    DATA.CAR_COLORS.forEach(c => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'color-swatch' + (prefs.color === c.id ? ' selected' : '');
      btn.title = c.name;
      btn.setAttribute('aria-label', c.name);
      btn.setAttribute('aria-pressed', String(prefs.color === c.id));
      btn.style.background = 'linear-gradient(145deg, ' + c.light + ' 0%, ' + c.main + ' 45%, ' + c.dark + ' 100%)';
      btn.addEventListener('click', () => {
        SOUND.playClick();
        prefs.color = c.id;
        savePrefs();
        updateGarageUI();
      });
      el.colorSelector.appendChild(btn);
    });

    // Sub Colors (Two-tone)
    if (el.subColorSelector) {
      el.subColorSelector.innerHTML = '';
      DATA.CAR_COLORS.forEach(c => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'color-swatch' + (prefs.subColor === c.id ? ' selected' : '');
        btn.title = c.name;
        btn.setAttribute('aria-label', 'サブカラー ' + c.name);
        btn.setAttribute('aria-pressed', String(prefs.subColor === c.id));
        btn.style.background = 'linear-gradient(145deg, ' + c.light + ' 0%, ' + c.main + ' 45%, ' + c.dark + ' 100%)';
        btn.addEventListener('click', () => {
          SOUND.playClick();
          prefs.subColor = c.id;
          savePrefs();
          updateGarageUI();
        });
        el.subColorSelector.appendChild(btn);
      });
    }

    if (el.twoToneLabel) {
      const mainC = CAR.getColorScheme(prefs.color);
      const subC = CAR.getColorScheme(prefs.subColor);
      el.twoToneLabel.textContent = (prefs.color === prefs.subColor)
        ? (mainC.name + '（1しょく）')
        : (mainC.name + ' × ' + subC.name);
    }

    // Decals
    el.decalSelector.innerHTML = '';
    DATA.CAR_DECALS.forEach(d => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill-btn' + (prefs.decal === d.id ? ' selected' : '');
      btn.setAttribute('aria-pressed', String(prefs.decal === d.id));
      btn.textContent = d.icon + ' ' + d.name;
      btn.addEventListener('click', () => {
        SOUND.playClick();
        prefs.decal = d.id;
        savePrefs();
        updateGarageUI();
      });
      el.decalSelector.appendChild(btn);
    });

    // Wheel Colors
    el.wheelSelector.innerHTML = '';
    DATA.WHEEL_COLORS.forEach(w => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill-btn' + (prefs.wheelColor === w.id ? ' selected' : '');
      btn.setAttribute('aria-pressed', String(prefs.wheelColor === w.id));
      const dot = document.createElement('span');
      dot.className = 'wheel-dot';
      dot.style.background = w.color;
      btn.appendChild(dot);
      btn.appendChild(document.createTextNode(w.name));
      btn.addEventListener('click', () => {
        SOUND.playClick();
        prefs.wheelColor = w.id;
        savePrefs();
        updateGarageUI();
      });
      el.wheelSelector.appendChild(btn);
    });

    // Numbers
    el.numberSelector.innerHTML = '';
    DATA.CAR_NUMBERS.forEach(num => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill-btn' + (prefs.number === num ? ' selected' : '');
      btn.setAttribute('aria-pressed', String(prefs.number === num));
      btn.textContent = '#' + num;
      btn.addEventListener('click', () => {
        SOUND.playClick();
        prefs.number = num;
        savePrefs();
        updateGarageUI();
      });
      el.numberSelector.appendChild(btn);
    });

    // Courses
    el.courseSelector.innerHTML = '';
    DATA.COURSES.forEach(c => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'course-card' + (prefs.courseId === c.id ? ' selected' : '');
      btn.setAttribute('aria-pressed', String(prefs.courseId === c.id));
      const rec = records[c.id];
      const bRank = bestRanks[c.id];
      let clearBadge = '';
      if (bRank === 1) {
        clearBadge = '<span class="course-clear-badge">🥇 1いクリア！</span>';
      } else if (typeof bRank === 'number') {
        clearBadge = '<span class="course-clear-badge">🏁 クリア（さいこう ' + bRank + 'い）</span>';
      }
      const recHtml = typeof rec === 'number'
        ? '<div class="course-record">' + clearBadge + '🏆 ベスト: ' + formatTime(rec) + '</div>'
        : '<div class="course-record">まだきろくがありません</div>';
      btn.innerHTML =
        '<div class="course-icon-box course-' + c.id + '">' + c.icon + '</div>' +
        '<div class="course-body">' +
          '<div class="course-top">' +
            '<span class="course-name"><span class="course-lv-badge lv-badge-' + c.level + '">' + c.levelLabel + '</span>' + c.name + '</span>' +
            '<span class="course-stars">' + c.starText + '</span>' +
          '</div>' +
          '<div class="course-desc">' + c.desc + '</div>' +
          recHtml +
        '</div>';
      btn.addEventListener('click', () => {
        SOUND.playClick();
        prefs.courseId = c.id;
        savePrefs();
        updateGarageUI();
      });
      el.courseSelector.appendChild(btn);
    });

    // Laps
    const lapButtons = el.lapSelector.querySelectorAll('button[data-laps]');
    lapButtons.forEach(btn => {
      const val = Number(btn.getAttribute('data-laps'));
      const sel = prefs.laps === val;
      btn.classList.toggle('selected', sel);
      btn.setAttribute('aria-pressed', String(sel));
    });

    // Difficulty
    el.difficultySelector.innerHTML = '';
    DATA.DIFFICULTIES.forEach(d => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill-btn' + (prefs.difficulty === d.id ? ' selected' : '');
      btn.setAttribute('aria-pressed', String(prefs.difficulty === d.id));
      btn.textContent = d.name;
      btn.title = d.desc;
      btn.addEventListener('click', () => {
        SOUND.playClick();
        prefs.difficulty = d.id;
        savePrefs();
        updateGarageUI();
      });
      el.difficultySelector.appendChild(btn);
    });

    el.autoAccelToggle.checked = !!prefs.autoAccel;
    if (el.smartSteerToggle) el.smartSteerToggle.checked = !!prefs.smartSteer;

    // 1P / 2P mode selector & 2P car picker
    if (el.modeSelector) {
      el.modeSelector.querySelectorAll('button[data-mode]').forEach(btn => {
        const is2p = btn.getAttribute('data-mode') === '2';
        const sel = !!prefs.twoPlayer === is2p;
        btn.classList.toggle('selected', sel);
        btn.setAttribute('aria-pressed', String(sel));
      });
    }
    if (el.p2SetupBox) {
      el.p2SetupBox.classList.toggle('hidden', !prefs.twoPlayer);
    }
    if (el.p2CarSummary) {
      const m2 = getModel(prefs.p2Model || 'cyber');
      const c2 = CAR.getColorScheme(prefs.p2Color || 'blue');
      const s2 = CAR.getColorScheme(prefs.p2SubColor || 'pink');
      el.p2CarSummary.textContent = m2.name + '（' + c2.name + ' × ' + s2.name + '）';
    }
    if (el.p2ModelSelector) {
      el.p2ModelSelector.innerHTML = '';
      DATA.CAR_MODELS.forEach(m => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pill-btn' + ((prefs.p2Model || 'cyber') === m.id ? ' selected' : '');
        btn.setAttribute('aria-pressed', String((prefs.p2Model || 'cyber') === m.id));
        btn.textContent = m.name;
        btn.addEventListener('click', () => {
          SOUND.playClick();
          prefs.p2Model = m.id;
          savePrefs();
          renderGarageSelectors();
        });
        el.p2ModelSelector.appendChild(btn);
      });
    }
    if (el.p2ColorSelector) {
      el.p2ColorSelector.innerHTML = '';
      DATA.CAR_COLORS.forEach(c => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'color-swatch' + ((prefs.p2Color || 'blue') === c.id ? ' selected' : '');
        btn.title = c.name;
        btn.setAttribute('aria-label', '2P メイン ' + c.name);
        btn.style.background = 'linear-gradient(145deg, ' + c.light + ' 0%, ' + c.main + ' 45%, ' + c.dark + ' 100%)';
        btn.addEventListener('click', () => {
          SOUND.playClick();
          prefs.p2Color = c.id;
          savePrefs();
          renderGarageSelectors();
        });
        el.p2ColorSelector.appendChild(btn);
      });
    }
    if (el.p2SubColorSelector) {
      el.p2SubColorSelector.innerHTML = '';
      DATA.CAR_COLORS.forEach(c => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'color-swatch' + ((prefs.p2SubColor || 'pink') === c.id ? ' selected' : '');
        btn.title = c.name;
        btn.setAttribute('aria-label', '2P サブ ' + c.name);
        btn.style.background = 'linear-gradient(145deg, ' + c.light + ' 0%, ' + c.main + ' 45%, ' + c.dark + ' 100%)';
        btn.addEventListener('click', () => {
          SOUND.playClick();
          prefs.p2SubColor = c.id;
          savePrefs();
          renderGarageSelectors();
        });
        el.p2SubColorSelector.appendChild(btn);
      });
    }

    // Evolution selector (Stage 1 Normal / Stage 2 Super / Stage 3 Legend)
    if (el.evoSelector && DATA.EVOLUTION_STAGES) {
      el.evoSelector.innerHTML = '';
      DATA.EVOLUTION_STAGES.forEach(st => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'evo-btn evo-stage-' + st.stage + (prefs.evolution === st.stage ? ' selected' : '');
        btn.setAttribute('aria-pressed', String(prefs.evolution === st.stage));
        btn.textContent = st.icon + ' ' + st.label;
        btn.addEventListener('click', () => {
          const prev = prefs.evolution || 1;
          prefs.evolution = st.stage;
          savePrefs();
          if (st.stage > prev) {
            garageEvoFlash = 1.0;
            garageRevTimer = 1.1;
            SOUND.playEvolve(st.stage);
          } else {
            SOUND.playClick();
          }
          updateGarageUI();
        });
        el.evoSelector.appendChild(btn);
      });
    }
    if (el.evolveBtn) {
      if (prefs.evolution >= 3) {
        el.evolveBtn.textContent = '👑 しんかMAX！';
        el.evolveBtn.disabled = true;
      } else if (prefs.evolution === 2) {
        el.evolveBtn.textContent = '👑 レジェンドしんかへ！';
        el.evolveBtn.disabled = false;
      } else {
        el.evolveBtn.textContent = '✨ スーパーしんかへ！';
        el.evolveBtn.disabled = false;
      }
    }

    // Upgrade selector (Engine / Tires / Nitro Lv.1-3 MAX)
    if (el.upgradeSelector && DATA.UPGRADE_TYPES) {
      el.upgradeSelector.innerHTML = '';
      ['engine', 'tires', 'nitro'].forEach(key => {
        const info = DATA.UPGRADE_TYPES[key];
        const curLv = prefs.upgrades[key] || 1;
        const row = document.createElement('div');
        row.className = 'upgrade-row';

        const meta = document.createElement('div');
        meta.className = 'upgrade-info';
        meta.innerHTML = '<span class="upgrade-name">' + info.name + '</span><span class="upgrade-desc">' + info.desc + '</span>';
        row.appendChild(meta);

        const group = document.createElement('div');
        group.className = 'upgrade-lv-group';
        [1, 2, 3].forEach(lv => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'lv-btn' + (lv === 3 ? ' lv-max' : '') + (curLv === lv ? ' selected' : '');
          btn.setAttribute('aria-pressed', String(curLv === lv));
          btn.textContent = lv === 3 ? 'Lv.3 MAX' : 'Lv.' + lv;
          btn.addEventListener('click', () => {
            const prev = prefs.upgrades[key] || 1;
            prefs.upgrades[key] = lv;
            savePrefs();
            garageRevTimer = 0.6;
            if (lv > prev) SOUND.playItemGet();
            else SOUND.playClick();
            updateGarageUI();
          });
          group.appendChild(btn);
        });
        row.appendChild(group);
        el.upgradeSelector.appendChild(row);
      });
    }
  }

  function updateGarageUI() {
    const model = getModel(prefs.model);
    const evoStage = Math.max(1, Math.min(3, prefs.evolution || 1));
    const evoInfo = DATA.EVOLUTION_STAGES ? DATA.EVOLUTION_STAGES[evoStage - 1] : null;
    const upg = DATA.getUpgradedStats(prefs.model, prefs.upgrades, evoStage);
    el.previewCarName.textContent = DATA.getEvolvedCarName ? DATA.getEvolvedCarName(prefs.model, evoStage) : model.name;
    el.previewCarBadge.textContent = evoInfo && evoStage >= 2 ? model.badge + ' / ' + evoInfo.badge : model.badge;
    el.statSpeed.style.width = Math.min(100, (upg.speedBar / 10) * 100) + '%';
    el.statSpeedVal.textContent = upg.speedBar >= 10 ? 'MAX!!' : upg.speedBar + '/10';
    el.statHandling.style.width = Math.min(100, (upg.handlingBar / 10) * 100) + '%';
    el.statHandlingVal.textContent = upg.handlingBar >= 10 ? 'MAX!!' : upg.handlingBar + '/10';
    el.statAccel.style.width = Math.min(100, (upg.accelBar / 10) * 100) + '%';
    el.statAccelVal.textContent = upg.accelBar >= 10 ? 'MAX!!' : upg.accelBar + '/10';
    renderGarageSelectors();
  }

  let garageLastTime = 0;
  function garageLoop(ts) {
    if (!el.setupScreen.classList.contains('active')) {
      garageRaf = null;
      return;
    }
    const now = ts * 0.001;
    const dt = garageLastTime ? Math.min(0.05, now - garageLastTime) : 0.016;
    garageLastTime = now;
    if (garageRevTimer > 0) garageRevTimer = Math.max(0, garageRevTimer - dt);
    if (garageEvoFlash > 0) garageEvoFlash = Math.max(0, garageEvoFlash - dt * 1.4);

    const view = resizeCanvasToDisplay(el.garageCanvas, 520, 215);
    CAR.drawShowcaseCar(view.ctx, view.width, view.height, {
      model: prefs.model,
      color: prefs.color,
      subColor: prefs.subColor,
      decal: prefs.decal,
      wheelColor: prefs.wheelColor,
      number: prefs.number,
      upgrades: prefs.upgrades,
      evolution: prefs.evolution,
      evoFlash: garageEvoFlash,
      revving: garageRevTimer > 0
    }, now);

    garageRaf = requestAnimationFrame(garageLoop);
  }

  function startGarageLoop() {
    if (garageRaf) return;
    garageLastTime = 0;
    garageRaf = requestAnimationFrame(garageLoop);
  }

  function stopGarageLoop() {
    if (garageRaf) {
      cancelAnimationFrame(garageRaf);
      garageRaf = null;
    }
  }

  // ===== Input State =====
  const keys = {
    left: false,
    right: false,
    up: false,
    down: false
  };
  const keys2 = {
    left: false,
    right: false,
    up: false,
    down: false
  };
  const touch = {
    left: false,
    right: false,
    accel: false,
    brake: false
  };

  function resetTouchInputs() {
    touch.left = false;
    touch.right = false;
    touch.accel = false;
    touch.brake = false;
    [el.btnLeft, el.btnRight, el.btnAccel, el.btnBrake].forEach(b => {
      if (b) {
        b.classList.remove('pressed');
        if (b._activePointers) b._activePointers.clear();
      }
    });
  }

  function bindTouchHold(button, prop) {
    if (!button) return;
    const activePointers = new Set();
    button._activePointers = activePointers;

    const start = (e) => {
      e.preventDefault();
      SOUND.unlock();
      if (typeof e.pointerId === 'number') {
        activePointers.add(e.pointerId);
        try { button.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      }
      touch[prop] = true;
      button.classList.add('pressed');
    };
    const end = (e) => {
      if (typeof e.pointerId === 'number') {
        activePointers.delete(e.pointerId);
      } else {
        activePointers.clear();
      }
      if (activePointers.size === 0) {
        touch[prop] = false;
        button.classList.remove('pressed');
      }
    };
    button.addEventListener('pointerdown', start);
    button.addEventListener('pointerup', end);
    button.addEventListener('pointercancel', end);
    button.addEventListener('lostpointercapture', end);
  }

  // ===== Race Engine State =====
  let raceRaf = null;
  let raceState = 'idle'; // idle | countdown | racing | paused | finished
  let course = null;
  let racers = [];
  let player = null;
  let player2 = null;
  let p2ItemRevealTimer = 0;
  let bananas = [];
  let rockets = [];
  let raceTime = 0;
  let worldTime = 0;
  let countdownTimer = 0;
  let lastCountdownNum = 4;
  let lastBannerTimer = 0;
  let itemRevealTimer = 0;
  let lastRank = 1;
  let skyOffset = 0;
  let lastStarNoteStep = -1;
  let bumpSoundCd = 0;
  let obstacleCd = 0;
  let raceLastTs = 0;
  let confettiRaf = null;
  let confettiParticles = [];

  const CAMERA_HEIGHT = 1050;
  const CAMERA_DEPTH = 0.84;
  const DRAW_DISTANCE = 210;

  function showBanner(text, mode, duration) {
    el.raceBanner.textContent = text;
    el.raceBanner.className = 'race-banner show';
    if (mode === 'go') el.raceBanner.classList.add('banner-go');
    if (mode === 'sub') el.raceBanner.classList.add('banner-sub');
    lastBannerTimer = duration || 1.2;
  }

  function clearBanner() {
    el.raceBanner.className = 'race-banner';
    lastBannerTimer = 0;
  }

  function showItemReveal(itemId, isRolling) {
    if (!el.itemRevealPopup) return;
    const info = DATA.ITEMS[itemId];
    if (!info) return;
    el.itemRevealIcon.textContent = info.icon;
    el.itemRevealName.textContent = info.name;
    if (isRolling) {
      el.itemRevealBadge.textContent = '🎲 えらびちゅう…';
      el.itemRevealDesc.textContent = 'なにが でるかな？';
      el.itemRevealPopup.className = 'item-reveal-popup show rolling';
    } else {
      el.itemRevealBadge.textContent = '🎉 ゲット！';
      el.itemRevealDesc.textContent = info.desc;
      el.itemRevealPopup.className = 'item-reveal-popup show got';
      itemRevealTimer = 1.9;
    }
  }

  function clearItemReveal() {
    if (!el.itemRevealPopup) return;
    el.itemRevealPopup.className = 'item-reveal-popup';
    itemRevealTimer = 0;
  }

  function showP2ItemReveal(itemId, isRolling) {
    if (!el.p2ItemReveal) return;
    const info = DATA.ITEMS[itemId];
    if (!info) return;
    el.p2ItemRevealIcon.textContent = info.icon;
    el.p2ItemRevealText.textContent = isRolling ? 'えらびちゅう…' : (info.name + ' ゲット！');
    el.p2ItemReveal.classList.add('show');
    if (!isRolling) p2ItemRevealTimer = 1.8;
  }

  function updatePlayer2ItemHUD() {
    if (!player2 || !el.p2ItemSlot) return;
    if (player2.rouletteTimer > 0) {
      el.p2ItemSlot.className = 'hud-item-slot rolling p2-item-slot';
      const ids = ['turbo', 'star', 'rocket', 'banana'];
      const pick = DATA.ITEMS[ids[Math.floor(worldTime * 12) % ids.length]];
      el.p2ItemIcon.textContent = pick.icon;
      el.p2ItemName.textContent = 'えらびちゅう…';
      showP2ItemReveal(pick.id, true);
      return;
    }
    if (player2.item && DATA.ITEMS[player2.item]) {
      const info = DATA.ITEMS[player2.item];
      el.p2ItemSlot.className = 'hud-item-slot p2-item-slot';
      el.p2ItemIcon.textContent = info.icon;
      el.p2ItemName.textContent = info.name;
    } else {
      el.p2ItemSlot.className = 'hud-item-slot empty p2-item-slot';
      el.p2ItemIcon.textContent = '？';
      el.p2ItemName.textContent = '2P アイテムなし';
    }
  }

  function usePlayer2Item() {
    if (raceState !== 'racing' || !player2 || !player2.item || player2.rouletteTimer > 0) return;
    const item = player2.item;
    player2.item = null;
    if (el.p2ItemReveal) el.p2ItemReveal.classList.remove('show');
    p2ItemRevealTimer = 0;
    updatePlayer2ItemHUD();

    if (item === 'turbo') {
      player2.boostTimer = Math.max(player2.boostTimer, 2.2 * player2.boostDurationMult);
      player2.speed = Math.min(player2.maxSpeed * player2.boostTopMult, player2.speed + 2000);
      SOUND.playDash();
    } else if (item === 'star') {
      player2.starTimer = Math.max(player2.starTimer, 6.2 * player2.boostDurationMult);
      player2.spinTimer = 0;
      SOUND.playDash();
    } else if (item === 'rocket') {
      const spawnZ = (player2.z + 180) % course.trackLength;
      rockets.push({
        ownerId: player2.id,
        x: player2.x,
        z: spawnZ,
        totalZ: player2.totalZ + 180,
        speed: player2.maxSpeed * 1.65,
        life: 6.5
      });
      SOUND.playRocket();
    } else if (item === 'banana') {
      const dropZ = (player2.z - 220 + course.trackLength) % course.trackLength;
      bananas.push({
        ownerId: player2.id,
        x: player2.x,
        z: dropZ,
        life: 35,
        grace: 0.7
      });
      SOUND.playBananaDrop();
    }
  }

  function updatePlayer2(dt) {
    if (!player2 || player2.finished) return;
    const p2Seg = findSegment(player2.z);
    if (p2ItemRevealTimer > 0 && player2.rouletteTimer <= 0) {
      p2ItemRevealTimer -= dt;
      if (p2ItemRevealTimer <= 0 && el.p2ItemReveal) {
        el.p2ItemReveal.classList.remove('show');
      }
    }
    if (player2.boostTimer > 0) player2.boostTimer = Math.max(0, player2.boostTimer - dt);
    if (player2.starTimer > 0) player2.starTimer = Math.max(0, player2.starTimer - dt);
    if (player2.spinTimer > 0) player2.spinTimer = Math.max(0, player2.spinTimer - dt);

    if (player2.rouletteTimer > 0) {
      player2.rouletteTimer -= dt;
      player2.rouletteTick -= dt;
      if (player2.rouletteTick <= 0) {
        player2.rouletteTick = 0.09;
        SOUND.playItemTick();
      }
      if (player2.rouletteTimer <= 0) {
        player2.item = player2.roulettePending || 'turbo';
        player2.roulettePending = null;
        SOUND.playItemGet();
        showP2ItemReveal(player2.item, false);
      }
      updatePlayer2ItemHUD();
    }

    const coinBonus2 = 1 + Math.min(10, player2.coins) * 0.01;
    let maxSpd2 = player2.maxSpeed * coinBonus2;
    if (player2.starTimer > 0) maxSpd2 *= player2.boostTopMult + 0.04;
    else if (player2.boostTimer > 0) maxSpd2 *= player2.boostTopMult;
    if (Math.abs(player2.x) > 1.02 && player2.starTimer <= 0 && player2.boostTimer <= 0) {
      maxSpd2 *= player2.offRoadMult;
    }

    const accel2 = keys2.up || (prefs.autoAccel && !keys2.down);
    player2.braking = false;
    if (player2.spinTimer > 0) {
      player2.speed *= Math.pow(0.25, dt);
    } else if (keys2.down) {
      player2.braking = true;
      player2.speed -= 6800 * dt;
    } else if (accel2 || player2.boostTimer > 0 || player2.starTimer > 0) {
      const accelMult2 = (player2.boostTimer > 0 || player2.starTimer > 0) ? 1.45 : 1.0;
      player2.speed += player2.accelRate * accelMult2 * dt;
    } else {
      player2.speed -= 2600 * dt;
    }
    player2.speed = Math.max(0, Math.min(maxSpd2, player2.speed));
    const speedRatio2 = player2.speed / player2.maxSpeed;

    let targetSteer2 = 0;
    if (keys2.left) targetSteer2 -= 1;
    if (keys2.right) targetSteer2 += 1;
    player2.steer += (targetSteer2 - player2.steer) * Math.min(1, dt * 11);

    if (player2.spinTimer <= 0) {
      const steerFactor2 = 0.35 + Math.min(1, speedRatio2) * 0.65;
      player2.x += player2.steer * player2.turnRate * steerFactor2 * dt * 1.05;
      player2.x -= (speedRatio2 * speedRatio2) * p2Seg.curve * dt * 0.38 * player2.gripMult;

      if (speedRatio2 > 0.55 && Math.abs(player2.steer) > 0.65) {
        player2.driftCharge = Math.min(1.2, player2.driftCharge + dt * (1 + (player2.upgrades.nitro - 1) * 0.25));
      } else if (Math.abs(player2.steer) < 0.35 && player2.driftCharge > 0) {
        if (player2.driftCharge >= 0.78) {
          player2.boostTimer = Math.max(player2.boostTimer, 0.95 * player2.boostDurationMult);
          player2.speed = Math.min(player2.maxSpeed * player2.boostTopMult, player2.speed + 1600);
          SOUND.playDash();
        }
        player2.driftCharge = 0;
      }

      if (prefs.smartSteer) {
        const assist2 = Math.max(-0.4, Math.min(0.4, p2Seg.curve * speedRatio2 * dt * 0.04));
        player2.x += assist2;
        if (Math.abs(player2.x) > 0.95) {
          player2.x += (player2.x > 0 ? -1 : 1) * (Math.abs(player2.x) - 0.95) * Math.min(1, dt * 3.2);
        }
      }
    } else {
      player2.driftCharge = 0;
    }

    if (player2.x < -1.62) { player2.x = -1.62; player2.speed *= 0.90; }
    else if (player2.x > 1.62) { player2.x = 1.62; player2.speed *= 0.90; }

    const prevLap2 = player2.lap;
    const dz2 = player2.speed * dt;
    player2.totalZ += dz2;
    player2.z = player2.totalZ % course.trackLength;
    player2.lap = Math.floor(player2.totalZ / course.trackLength) + 1;

    if (player2.lap > prevLap2) {
      if (player2.lap > prefs.laps) {
        player2.finished = true;
        player2.finishTime = raceTime;
        player2.lap = prefs.laps;
        finishRace();
        return;
      } else {
        SOUND.playLap(player2.lap === prefs.laps);
      }
    }

    const p2NewSeg = findSegment(player2.z);
    for (let i = 0; i < p2NewSeg.dashPads.length; i++) {
      const pad = p2NewSeg.dashPads[i];
      if (Math.abs(player2.x - pad.offset) < 0.32 && player2.boostTimer < 0.8) {
        player2.boostTimer = 1.55 * player2.boostDurationMult;
        player2.speed = Math.min(player2.maxSpeed * player2.boostTopMult, player2.speed + 2000);
        SOUND.playDash();
      }
    }
    for (let i = 0; i < p2NewSeg.coins.length; i++) {
      const coin = p2NewSeg.coins[i];
      if (coin.active && Math.abs(player2.x - coin.x) < 0.25) {
        coin.active = false;
        coin.respawn = 6.0;
        if (player2.coins < 10) player2.coins += 1;
        SOUND.playCoin();
      }
    }
    for (let i = 0; i < p2NewSeg.itemBoxes.length; i++) {
      const box = p2NewSeg.itemBoxes[i];
      if (box.active && Math.abs(player2.x - box.x) < 0.27) {
        box.active = false;
        box.respawn = 5.0;
        if (!player2.item && player2.rouletteTimer <= 0) {
          player2.rouletteTimer = 1.15;
          player2.rouletteTick = 0.02;
          player2.roulettePending = chooseItemForRank(player2.rank);
        } else {
          SOUND.playItemGet();
        }
      }
    }
  }

  function clearCurveWarning() {
    if (el.curveWarning) {
      el.curveWarning.className = 'curve-warning';
      el.curveWarning.textContent = '';
    }
  }

  function pickRivalColor(preferred, usedColors) {
    if (!usedColors.has(preferred)) return preferred;
    for (let i = 0; i < DATA.CAR_COLORS.length; i++) {
      const id = DATA.CAR_COLORS[i].id;
      if (!usedColors.has(id)) return id;
    }
    return preferred;
  }

  function createRacers() {
    const usedColors = new Set([prefs.color]);
    const list = [];

    const playerModel = getModel(prefs.model);
    const upgStats = DATA.getUpgradedStats(prefs.model, prefs.upgrades, prefs.evolution);
    player = {
      id: 'player',
      name: 'あなた',
      emoji: '⭐',
      isPlayer: true,
      model: prefs.model,
      color: prefs.color,
      subColor: prefs.subColor,
      decal: prefs.decal,
      wheelColor: prefs.wheelColor,
      number: prefs.number,
      upgrades: Object.assign({}, prefs.upgrades),
      evolution: prefs.evolution || 1,
      maxSpeed: upgStats.maxSpeed,
      accelRate: upgStats.accelRate,
      turnRate: upgStats.turnRate,
      gripMult: upgStats.gripMult,
      offRoadMult: upgStats.offRoadMult,
      boostDurationMult: upgStats.boostDurationMult,
      boostTopMult: upgStats.boostTopMult,
      driftCharge: 0,
      x: 0,
      z: 0,
      totalZ: 0,
      speed: 0,
      lap: 1,
      coins: 0,
      steer: 0,
      braking: false,
      boostTimer: 0,
      starTimer: 0,
      spinTimer: 0,
      item: null,
      rouletteTimer: 0,
      rouletteTick: 0,
      roulettePending: null,
      finished: false,
      finishTime: null,
      rank: 1,
      laneTarget: 0
    };

    // Dynamic 3-wide staggered starting grid ahead of player (top-skill rivals furthest ahead)
    const gridLanes = [-0.55, 0.0, 0.55];
    const diff = getDifficulty(prefs.difficulty);
    const rivalLv = diff.rivalLv || 2;
    const rivalUpg = { engine: rivalLv, tires: rivalLv, nitro: rivalLv };
    const totalRivals = prefs.twoPlayer ? Math.max(0, DATA.RIVALS.length - 1) : DATA.RIVALS.length;

    DATA.RIVALS.slice(0, totalRivals).forEach((rv, i) => {
      const col = pickRivalColor(rv.color, usedColors);
      usedColors.add(col);
      const rivalEvo = diff.id === 'master' ? 2 : 1;
      const rm = DATA.getUpgradedStats(rv.model, rivalUpg, rivalEvo);
      const rowFromFront = i;
      const orderFromBack = totalRivals - 1 - rowFromFront;
      const rowIdx = Math.floor(orderFromBack / 3);
      const laneIdx = orderFromBack % 3;
      const startLane = gridLanes[laneIdx] + (rowIdx % 2 === 1 ? (laneIdx === 1 ? 0.14 : -0.06) : 0);
      const startZ = 300 + rowIdx * 125 + laneIdx * 28;
      list.push({
        id: rv.id,
        name: rv.name,
        emoji: rv.emoji,
        isPlayer: false,
        model: rv.model,
        color: col,
        decal: rv.decal,
        wheelColor: rv.wheelColor,
        number: rv.number,
        upgrades: rivalUpg,
        evolution: rivalEvo,
        skill: rv.skill,
        preferredLane: rv.preferredLane,
        laneTarget: startLane,
        laneTimer: 1.5 + i * 0.3,
        maxSpeed: rm.maxSpeed,
        accelRate: rm.accelRate,
        turnRate: rm.turnRate,
        x: Math.max(-0.82, Math.min(0.82, startLane)),
        z: startZ,
        totalZ: startZ,
        speed: 0,
        lap: 1,
        coins: 0,
        steer: 0,
        braking: false,
        boostTimer: 0,
        starTimer: 0,
        spinTimer: 0,
        item: null,
        finished: false,
        finishTime: null,
        rank: i + 1
      });
    });

    if (prefs.twoPlayer) {
      const p2ModelId = prefs.p2Model || 'cyber';
      const p2Stats = DATA.getUpgradedStats(p2ModelId, prefs.upgrades, prefs.evolution);
      player2 = {
        id: 'player2',
        name: '2P',
        emoji: '💎',
        isPlayer: false,
        isPlayer2: true,
        isHuman: true,
        model: p2ModelId,
        color: prefs.p2Color || 'blue',
        subColor: prefs.p2SubColor || 'pink',
        decal: prefs.decal,
        wheelColor: 'cyan',
        number: '02',
        upgrades: Object.assign({}, prefs.upgrades),
        evolution: prefs.evolution || 1,
        maxSpeed: p2Stats.maxSpeed,
        accelRate: p2Stats.accelRate,
        turnRate: p2Stats.turnRate,
        gripMult: p2Stats.gripMult,
        offRoadMult: p2Stats.offRoadMult,
        boostDurationMult: p2Stats.boostDurationMult,
        boostTopMult: p2Stats.boostTopMult,
        driftCharge: 0,
        x: 0.34,
        z: 120,
        totalZ: 120,
        speed: 0,
        lap: 1,
        coins: 0,
        steer: 0,
        braking: false,
        boostTimer: 0,
        starTimer: 0,
        spinTimer: 0,
        item: null,
        rouletteTimer: 0,
        rouletteTick: 0,
        roulettePending: null,
        finished: false,
        finishTime: null,
        rank: list.length + 2,
        laneTarget: 0.34
      };
      player.name = '1P';
      player.x = -0.34;
      player.z = 120;
      player.totalZ = 120;
      player.rank = list.length + 1;
      list.push(player);
      list.push(player2);
    } else {
      player2 = null;
      player.name = 'あなた';
      player.x = 0;
      player.z = 120;
      player.totalZ = 120;
      player.rank = list.length + 1;
      list.push(player);
    }
    return list;
  }

  function startRace() {
    SOUND.unlock();
    stopGarageLoop();
    stopConfetti();
    el.pauseOverlay.classList.remove('open');

    course = DATA.buildCourse(prefs.courseId);
    racers = createRacers();
    bananas = [];
    rockets = [];
    raceTime = 0;
    worldTime = 0;
    skyOffset = 0;
    countdownTimer = 3.2;
    lastCountdownNum = 4;
    lastRank = racers.length;
    lastStarNoteStep = -1;
    bumpSoundCd = 0;
    obstacleCd = 0;
    raceState = 'countdown';

    if (el.hudRankTotal) {
      el.hudRankTotal.textContent = '/ ' + racers.length + 'だい';
    }
    if (el.hudCourseLevel) {
      el.hudCourseLevel.textContent = course.levelLabel + ' ' + course.icon;
    }
    updateItemHUD();
    updatePlayer2ItemHUD();
    updateRankAndStatsHUD(true);
    clearBanner();
    clearItemReveal();
    clearCurveWarning();
    p2ItemRevealTimer = 0;
    if (el.p2ItemReveal) el.p2ItemReveal.classList.remove('show');
    el.raceScreen.classList.toggle('two-player-mode', !!prefs.twoPlayer);
    showScreen('race');
    SOUND.startEngine();
    SOUND.updateEngine(0.1, false, false);

    if (raceRaf) cancelAnimationFrame(raceRaf);
    raceLastTs = 0;
    raceRaf = requestAnimationFrame(raceLoop);
  }

  function pauseRace() {
    if (raceState !== 'racing' && raceState !== 'countdown') return;
    raceState = 'paused';
    if (player) player.driftCharge = 0;
    resetTouchInputs();
    clearCurveWarning();
    SOUND.stopEngine();
    el.pauseOverlay.classList.add('open');
  }

  function resumeRace() {
    if (raceState !== 'paused') return;
    el.pauseOverlay.classList.remove('open');
    raceState = countdownTimer > 0 ? 'countdown' : 'racing';
    SOUND.startEngine();
    raceLastTs = 0;
  }

  function quitToGarage() {
    raceState = 'idle';
    if (raceRaf) {
      cancelAnimationFrame(raceRaf);
      raceRaf = null;
    }
    SOUND.stopEngine();
    stopConfetti();
    resetTouchInputs();
    clearCurveWarning();
    el.pauseOverlay.classList.remove('open');
    showScreen('setup');
    updateGarageUI();
    startGarageLoop();
  }

  // ===== Item Logic =====
  function chooseItemForRank(rank) {
    const r = Math.random();
    if (rank === 1) {
      if (r < 0.5) return 'banana';
      if (r < 0.85) return 'turbo';
      return 'rocket';
    }
    if (rank <= 5) {
      if (r < 0.42) return 'turbo';
      if (r < 0.72) return 'rocket';
      if (r < 0.9) return 'banana';
      return 'star';
    }
    // 6th–12th catch-up goodies!
    if (r < 0.38) return 'star';
    if (r < 0.72) return 'turbo';
    return 'rocket';
  }

  function updateItemHUD() {
    if (player && player.rouletteTimer > 0) {
      el.hudItemSlot.className = 'hud-item-slot rolling';
      const ids = ['turbo', 'star', 'rocket', 'banana'];
      const pick = DATA.ITEMS[ids[Math.floor(worldTime * 12) % ids.length]];
      el.hudItemIcon.textContent = pick.icon;
      el.hudItemName.textContent = 'えらびちゅう…';
      if (el.btnItem) el.btnItem.classList.remove('has-item');
      if (el.btnItemIcon) el.btnItemIcon.textContent = pick.icon;
      showItemReveal(pick.id, true);
      return;
    }
    if (player && player.item && DATA.ITEMS[player.item]) {
      const info = DATA.ITEMS[player.item];
      el.hudItemSlot.className = 'hud-item-slot';
      el.hudItemIcon.textContent = info.icon;
      el.hudItemName.textContent = info.name;
      if (el.btnItem) el.btnItem.classList.add('has-item');
      if (el.btnItemIcon) el.btnItemIcon.textContent = info.icon;
    } else {
      el.hudItemSlot.className = 'hud-item-slot empty';
      el.hudItemIcon.textContent = '？';
      el.hudItemName.textContent = 'アイテムなし';
      if (el.btnItem) el.btnItem.classList.remove('has-item');
      if (el.btnItemIcon) el.btnItemIcon.textContent = '🎁';
    }
  }

  function usePlayerItem() {
    if (raceState !== 'racing' || !player || !player.item || player.rouletteTimer > 0) return;
    const item = player.item;
    player.item = null;
    clearItemReveal();
    updateItemHUD();

    if (item === 'turbo') {
      player.boostTimer = Math.max(player.boostTimer, 2.2 * player.boostDurationMult);
      player.speed = Math.min(player.maxSpeed * player.boostTopMult, player.speed + 2000);
      SOUND.playDash();
      showBanner('🍄 ターボダッシュ！', 'sub', 1.0);
    } else if (item === 'star') {
      player.starTimer = Math.max(player.starTimer, 6.2 * player.boostDurationMult);
      player.spinTimer = 0;
      lastStarNoteStep = -1;
      SOUND.playDash();
      showBanner('⭐ レインボースター！', 'sub', 1.3);
    } else if (item === 'rocket') {
      const spawnZ = (player.z + 180) % course.trackLength;
      rockets.push({
        ownerId: player.id,
        x: player.x,
        z: spawnZ,
        totalZ: player.totalZ + 180,
        speed: player.maxSpeed * 1.65,
        life: 6.5
      });
      SOUND.playRocket();
      showBanner('🚀 ロケットはっしゃ！', 'sub', 0.9);
    } else if (item === 'banana') {
      const dropZ = (player.z - 220 + course.trackLength) % course.trackLength;
      bananas.push({
        ownerId: player.id,
        x: player.x,
        z: dropZ,
        life: 35,
        grace: 0.7
      });
      SOUND.playBananaDrop();
      showBanner('🍌 バナナをおいたよ！', 'sub', 0.8);
    }
  }

  // ===== Track Utilities =====
  function wrapIdx(idx) {
    const n = course.segments.length;
    return ((Math.floor(idx) % n) + n) % n;
  }

  function findSegment(z) {
    return course.segments[wrapIdx(z / course.segLen)];
  }

  function distAhead(fromZ, toZ) {
    const L = course.trackLength;
    let d = toZ - fromZ;
    while (d < -L / 2) d += L;
    while (d > L / 2) d -= L;
    return d;
  }

  // ===== Physics & AI Update =====
  function updateRace(dt) {
    worldTime += dt;

    if (lastBannerTimer > 0) {
      lastBannerTimer -= dt;
      if (lastBannerTimer <= 0) clearBanner();
    }
    if (itemRevealTimer > 0 && (!player || player.rouletteTimer <= 0)) {
      itemRevealTimer -= dt;
      if (itemRevealTimer <= 0) clearItemReveal();
    }

    // Respawn coins & item boxes
    for (let i = 0; i < course.segments.length; i++) {
      const seg = course.segments[i];
      for (let j = 0; j < seg.itemBoxes.length; j++) {
        const b = seg.itemBoxes[j];
        if (!b.active) {
          b.respawn -= dt;
          if (b.respawn <= 0) b.active = true;
        }
      }
      for (let j = 0; j < seg.coins.length; j++) {
        const c = seg.coins[j];
        if (!c.active) {
          c.respawn -= dt;
          if (c.respawn <= 0) c.active = true;
        }
      }
    }

    // Countdown sequence
    if (raceState === 'countdown') {
      clearCurveWarning();
      countdownTimer -= dt;
      const num = Math.ceil(countdownTimer);
      if (num < lastCountdownNum && num >= 1 && num <= 3) {
        lastCountdownNum = num;
        showBanner(String(num), '', 0.95);
        SOUND.playCountdown(false);
      }
      if (countdownTimer <= 0) {
        raceState = 'racing';
        SOUND.playCountdown(true);
        const holdingAccel = keys.up || touch.accel || prefs.autoAccel;
        if (holdingAccel) {
          player.boostTimer = 1.3 * player.boostDurationMult;
          player.speed = player.maxSpeed * 0.38;
          SOUND.playDash();
          showBanner('GO!! スタートダッシュ！', 'go', 1.25);
        } else {
          showBanner('GO!!', 'go', 0.95);
        }
      }
      SOUND.updateEngine(0.18 + ((keys.up || touch.accel) ? 0.35 : 0), false, false);
      return;
    }

    if (raceState !== 'racing') return;

    raceTime += dt;

    // --- Update Player ---
    const pSeg = findSegment(player.z);
    const inputLeft = keys.left || touch.left;
    const inputRight = keys.right || touch.right;
    const inputAccel = keys.up || touch.accel || prefs.autoAccel;
    const inputBrake = keys.down || touch.brake;
    const wScale = 1900 / course.roadWidth;

    if (player.boostTimer > 0) player.boostTimer = Math.max(0, player.boostTimer - dt);
    if (player.starTimer > 0) {
      player.starTimer = Math.max(0, player.starTimer - dt);
      const step = Math.floor(worldTime * 8);
      if (step !== lastStarNoteStep) {
        lastStarNoteStep = step;
        SOUND.playStarNote(step);
      }
    }
    if (player.spinTimer > 0) player.spinTimer = Math.max(0, player.spinTimer - dt);
    if (bumpSoundCd > 0) bumpSoundCd = Math.max(0, bumpSoundCd - dt);
    if (obstacleCd > 0) obstacleCd = Math.max(0, obstacleCd - dt);

    // Roulette animation
    if (player.rouletteTimer > 0) {
      player.rouletteTimer -= dt;
      player.rouletteTick -= dt;
      if (player.rouletteTick <= 0) {
        player.rouletteTick = 0.09;
        SOUND.playItemTick();
      }
      if (player.rouletteTimer <= 0) {
        player.item = player.roulettePending || 'turbo';
        player.roulettePending = null;
        SOUND.playItemGet();
        showItemReveal(player.item, false);
      }
      updateItemHUD();
    }

    const coinBonus = 1 + Math.min(10, player.coins) * 0.01;
    let maxSpd = player.maxSpeed * coinBonus;
    if (player.starTimer > 0) maxSpd *= player.boostTopMult + 0.04;
    else if (player.boostTimer > 0) maxSpd *= player.boostTopMult;

    const isOffRoad = Math.abs(player.x) > 1.02 && player.starTimer <= 0 && player.boostTimer <= 0;
    if (isOffRoad) {
      maxSpd *= player.offRoadMult;
    }

    player.braking = false;
    if (player.spinTimer > 0) {
      player.speed *= Math.pow(0.25, dt);
    } else if (inputBrake) {
      player.braking = true;
      player.speed -= 6800 * dt;
    } else if (inputAccel || player.boostTimer > 0 || player.starTimer > 0) {
      const accelMult = (player.boostTimer > 0 || player.starTimer > 0) ? 1.45 : 1.0;
      player.speed += player.accelRate * accelMult * dt;
    } else {
      player.speed -= 2600 * dt;
    }

    player.speed = Math.max(0, Math.min(maxSpd, player.speed));
    const speedRatio = player.speed / player.maxSpeed;

    // Steering & gentle centrifugal pull
    let targetSteer = 0;
    if (inputLeft) targetSteer -= 1;
    if (inputRight) targetSteer += 1;
    player.steer += (targetSteer - player.steer) * Math.min(1, dt * 11);

    if (player.spinTimer <= 0) {
      const steerFactor = 0.35 + Math.min(1, speedRatio) * 0.65;
      player.x += player.steer * player.turnRate * steerFactor * dt * 1.05;
      // Balanced centrifugal pull scaled by tire grip upgrade
      player.x -= (speedRatio * speedRatio) * pSeg.curve * dt * 0.38 * player.gripMult;

      // Drift Mini-Turbo charging on hard turns!
      if (speedRatio > 0.55 && Math.abs(player.steer) > 0.65) {
        player.driftCharge = Math.min(1.2, player.driftCharge + dt * (1 + (player.upgrades.nitro - 1) * 0.25));
      } else if (Math.abs(player.steer) < 0.35 && player.driftCharge > 0) {
        if (player.driftCharge >= 0.78) {
          player.boostTimer = Math.max(player.boostTimer, 0.95 * player.boostDurationMult);
          player.speed = Math.min(player.maxSpeed * player.boostTopMult, player.speed + 1600);
          SOUND.playDash();
          showBanner('⚡ ミニターボ！', 'sub', 0.75);
        }
        player.driftCharge = 0;
      }

      if (prefs.smartSteer) {
        const assist = Math.max(-0.4, Math.min(0.4, pSeg.curve * speedRatio * dt * 0.04));
        player.x += assist;
        if (Math.abs(player.x) > 0.95) {
          player.x += (player.x > 0 ? -1 : 1) * (Math.abs(player.x) - 0.95) * Math.min(1, dt * 3.2);
        }
      }
    } else {
      player.driftCharge = 0;
    }

    // Soft guardrail clamping with noticeable scrub slowdown & bump sound
    if (player.x < -1.62) {
      player.x = -1.62;
      player.speed *= 0.90;
      if (bumpSoundCd <= 0 && player.speed > 1800) {
        bumpSoundCd = 0.32;
        SOUND.playBump();
      }
    } else if (player.x > 1.62) {
      player.x = 1.62;
      player.speed *= 0.90;
      if (bumpSoundCd <= 0 && player.speed > 1800) {
        bumpSoundCd = 0.32;
        SOUND.playBump();
      }
    }

    // Advance player Z
    const prevPlayerLap = player.lap;
    const dz = player.speed * dt;
    player.totalZ += dz;
    player.z = player.totalZ % course.trackLength;
    player.lap = Math.floor(player.totalZ / course.trackLength) + 1;
    skyOffset += pSeg.curve * (dz / course.trackLength) * 1.8;

    // Lap check
    if (player.lap > prevPlayerLap) {
      if (player.lap > prefs.laps) {
        player.finished = true;
        player.finishTime = raceTime;
        player.lap = prefs.laps;
        finishRace();
        return;
      } else if (player.lap === prefs.laps) {
        SOUND.playLap(true);
        showBanner('🔥 ファイナルラップ！', 'sub', 1.5);
      } else {
        SOUND.playLap(false);
        showBanner('ラップ ' + player.lap + ' / ' + prefs.laps, 'sub', 1.2);
      }
    }

    const pNewSeg = findSegment(player.z);

    // Approaching sharp-curve HUD warning (look ahead 12..34 segments)
    let strongestCurve = 0;
    for (let k = 12; k <= 34; k++) {
      const aheadSeg = course.segments[wrapIdx(pNewSeg.index + k)];
      if (Math.abs(aheadSeg.curve) > Math.abs(strongestCurve)) {
        strongestCurve = aheadSeg.curve;
      }
    }
    if (Math.abs(strongestCurve) >= 4.0) {
      const warnText = strongestCurve < 0 ? '◀◀ きゅうカーブ！' : '▶▶ きゅうカーブ！';
      if (el.curveWarning.textContent !== warnText) {
        el.curveWarning.textContent = warnText;
      }
      el.curveWarning.classList.add('show');
    } else {
      clearCurveWarning();
    }

    // On-track obstacle collisions (oil slicks, cones, boulders)
    if (obstacleCd <= 0 && player.starTimer <= 0 && pNewSeg.obstacles && pNewSeg.obstacles.length) {
      for (let i = 0; i < pNewSeg.obstacles.length; i++) {
        const ob = pNewSeg.obstacles[i];
        if (ob.type === 'oil' && Math.abs(player.x - ob.x) < 0.24 * wScale) {
          player.spinTimer = 0.85;
          obstacleCd = 0.7;
          SOUND.playSpinOut();
          showBanner('🛢️ オイルでスリップ！', 'sub', 0.95);
          break;
        } else if ((ob.type === 'cone' || ob.type === 'rock') && Math.abs(player.x - ob.x) < 0.23 * wScale) {
          const isRock = ob.type === 'rock';
          player.speed *= isRock ? 0.32 : 0.45;
          const pushDir = player.x >= ob.x ? 1 : -1;
          player.x = Math.max(-1.55, Math.min(1.55, player.x + pushDir * 0.22 * wScale));
          player.spinTimer = isRock ? 0.65 : 0.35;
          obstacleCd = 0.7;
          SOUND.playBump();
          showBanner(isRock ? '🪨 いわにぶつかった！' : '🚧 しょうとつ！', 'sub', 0.9);
          break;
        }
      }
    }

    // Player dash pads, coins, item boxes
    for (let i = 0; i < pNewSeg.dashPads.length; i++) {
      const pad = pNewSeg.dashPads[i];
      if (Math.abs(player.x - pad.offset) < 0.32 && player.boostTimer < 0.8) {
        player.boostTimer = 1.55 * player.boostDurationMult;
        player.speed = Math.min(player.maxSpeed * player.boostTopMult, player.speed + 2000);
        SOUND.playDash();
      }
    }
    for (let i = 0; i < pNewSeg.coins.length; i++) {
      const coin = pNewSeg.coins[i];
      if (coin.active && Math.abs(player.x - coin.x) < 0.25) {
        coin.active = false;
        coin.respawn = 6.0;
        if (player.coins < 10) player.coins += 1;
        SOUND.playCoin();
      }
    }
    for (let i = 0; i < pNewSeg.itemBoxes.length; i++) {
      const box = pNewSeg.itemBoxes[i];
      if (box.active && Math.abs(player.x - box.x) < 0.26) {
        box.active = false;
        box.respawn = 4.5;
        if (!player.item && player.rouletteTimer <= 0) {
          player.rouletteTimer = 1.15;
          player.rouletteTick = 0.02;
          player.roulettePending = chooseItemForRank(player.rank);
          updateItemHUD();
        }
      }
    }

    // --- Update AI Rivals ---
    const diff = getDifficulty(prefs.difficulty);
    const totalRaceDist = prefs.laps * course.trackLength;

    for (let i = 0; i < racers.length; i++) {
      const r = racers[i];
      if (r.isPlayer || r.isPlayer2) continue;

      if (r.boostTimer > 0) r.boostTimer = Math.max(0, r.boostTimer - dt);
      if (r.starTimer > 0) r.starTimer = Math.max(0, r.starTimer - dt);
      if (r.spinTimer > 0) r.spinTimer = Math.max(0, r.spinTimer - dt);

      // Gentle lane wander so rivals weave cleanly
      r.laneTimer -= dt;
      if (r.laneTimer <= 0) {
        r.laneTimer = 1.8 + Math.random() * 2.2;
        r.laneTarget = Math.max(-0.78, Math.min(0.78, r.preferredLane + (Math.random() - 0.5) * 0.9));
      }

      // AI obstacle look-ahead avoidance + dash pad seeking (14 segments ahead)
      const aiBaseIdx = wrapIdx(r.z / course.segLen);
      for (let k = 2; k <= 14; k++) {
        const lookSeg = course.segments[wrapIdx(aiBaseIdx + k)];
        if (lookSeg.dashPads && lookSeg.dashPads.length) {
          r.laneTarget = Math.max(-0.85, Math.min(0.85, lookSeg.dashPads[0].offset));
          break;
        }
        if (k <= 10 && lookSeg.obstacles && lookSeg.obstacles.length) {
          for (let oi = 0; oi < lookSeg.obstacles.length; oi++) {
            const ob = lookSeg.obstacles[oi];
            if (Math.abs(r.laneTarget - ob.x) < 0.32) {
              r.laneTarget = ob.x >= 0 ? Math.max(-0.78, ob.x - 0.48) : Math.min(0.78, ob.x + 0.48);
            }
          }
        }
      }

      // Rubber-banding relative to player
      const gap = r.totalZ - player.totalZ; // positive = AI ahead
      let rubber = 1.0;
      if (gap > 2200) {
        rubber -= Math.min(diff.rubberBandAhead, ((gap - 2200) / 14000) * diff.rubberBandAhead);
      } else if (gap < -2400) {
        rubber += Math.min(diff.rubberBandBehind, ((-gap - 2400) / 12000) * diff.rubberBandBehind);
      }

      const aiSeg = findSegment(r.z);
      const curveSlow = 1 - Math.min(0.10, Math.abs(aiSeg.curve) * 0.032);
      let aiTargetSpeed = r.maxSpeed * diff.aiSpeed * r.skill * (course.aiBonus || 1) * rubber * curveSlow;
      if (r.starTimer > 0) aiTargetSpeed *= 1.38;
      else if (r.boostTimer > 0) aiTargetSpeed *= 1.32;

      if (r.spinTimer > 0) {
        r.speed *= Math.pow(0.28, dt);
      } else {
        const accel = r.speed < aiTargetSpeed ? r.accelRate * 1.45 : -2400;
        r.speed = Math.max(0, Math.min(r.maxSpeed * 1.55, r.speed + accel * dt));
      }

      // Steer toward lane
      const dx = r.laneTarget - r.x;
      r.steer = Math.max(-1, Math.min(1, dx * 2.4));
      r.x += dx * Math.min(1, dt * 2.8);
      r.x = Math.max(-0.92, Math.min(0.92, r.x));

      r.totalZ += r.speed * dt;
      r.z = r.totalZ % course.trackLength;
      r.lap = Math.min(prefs.laps, Math.floor(r.totalZ / course.trackLength) + 1);

      if (!r.finished && r.totalZ >= totalRaceDist) {
        r.finished = true;
        r.finishTime = raceTime;
      }

      // AI dash pad pickup & item box boosts
      const aiNewSeg = findSegment(r.z);
      for (let j = 0; j < aiNewSeg.dashPads.length; j++) {
        if (Math.abs(r.x - aiNewSeg.dashPads[j].offset) < 0.34 && r.boostTimer < 0.5) {
          r.boostTimer = 1.45;
        }
      }
      for (let j = 0; j < aiNewSeg.itemBoxes.length; j++) {
        const box = aiNewSeg.itemBoxes[j];
        if (box.active && Math.abs(r.x - box.x) < 0.28) {
          box.active = false;
          box.respawn = 4.5;
          if ((diff.id === 'hard' || diff.id === 'master') && gap < -1200 && Math.random() < 0.35) {
            r.starTimer = Math.max(r.starTimer, 3.2);
          } else {
            r.boostTimer = Math.max(r.boostTimer, 1.5);
          }
        }
      }
    }

    // --- Soft Car-to-Car Bump Separation ---
    for (let i = 0; i < racers.length; i++) {
      for (let j = i + 1; j < racers.length; j++) {
        const a = racers[i];
        const b = racers[j];
        const dzPair = distAhead(a.z, b.z);
        if (Math.abs(dzPair) < 160) {
          const dxPair = b.x - a.x;
          const minSep = 0.28 * wScale;
          if (Math.abs(dxPair) < minSep) {
            const push = (minSep - Math.abs(dxPair)) * 0.5;
            const dir = dxPair >= 0 ? 1 : -1;
            a.x -= dir * push;
            b.x += dir * push;
            // Star mode knocks rivals spinning!
            if (a.isPlayer && a.starTimer > 0 && b.spinTimer <= 0) {
              b.spinTimer = 1.05;
              SOUND.playSpinOut();
            } else if (b.isPlayer && b.starTimer > 0 && a.spinTimer <= 0) {
              a.spinTimer = 1.05;
              SOUND.playSpinOut();
            }
          }
        }
      }
    }

    // --- Update Bananas ---
    for (let i = bananas.length - 1; i >= 0; i--) {
      const ban = bananas[i];
      ban.life -= dt;
      if (ban.grace > 0) ban.grace -= dt;
      let hit = false;
      for (let j = 0; j < racers.length; j++) {
        const r = racers[j];
        if (ban.grace > 0 && r.id === ban.ownerId) continue;
        if (Math.abs(distAhead(ban.z, r.z)) < 130 && Math.abs(ban.x - r.x) < 0.22) {
          if (r.starTimer <= 0 && r.spinTimer <= 0) {
            r.spinTimer = 1.0;
            if (r.isPlayer) {
              SOUND.playSpinOut();
              showBanner('🍌 スリップ！', 'sub', 0.8);
            }
          }
          hit = true;
          break;
        }
      }
      if (hit || ban.life <= 0) bananas.splice(i, 1);
    }

    // --- Update Rockets ---
    for (let i = rockets.length - 1; i >= 0; i--) {
      const rk = rockets[i];
      rk.life -= dt;
      rk.totalZ += rk.speed * dt;
      rk.z = rk.totalZ % course.trackLength;

      // Gentle homing toward nearest rival ahead
      let target = null;
      let bestDist = 4200;
      for (let j = 0; j < racers.length; j++) {
        const r = racers[j];
        if (r.id === rk.ownerId || r.spinTimer > 0) continue;
        const d = distAhead(rk.z, r.z);
        if (d > 0 && d < bestDist) {
          bestDist = d;
          target = r;
        }
      }
      if (target) {
        rk.x += (target.x - rk.x) * Math.min(1, dt * 4.2);
      }

      let hit = false;
      for (let j = 0; j < racers.length; j++) {
        const r = racers[j];
        if (r.id === rk.ownerId) continue;
        if (Math.abs(distAhead(rk.z, r.z)) < 200 && Math.abs(rk.x - r.x) < 0.34) {
          r.spinTimer = 1.25;
          r.speed *= 0.45;
          SOUND.playSpinOut();
          hit = true;
          break;
        }
      }
      if (hit || rk.life <= 0) rockets.splice(i, 1);
    }

    if (player2) {
      updatePlayer2(dt);
      if (raceState === 'finished') return;
    }

    // --- Compute Rankings (monotonic totalZ) ---
    const sorted = racers.slice().sort((a, b) => {
      if (a.finished && b.finished) return a.finishTime - b.finishTime;
      if (a.finished) return -1;
      if (b.finished) return 1;
      return b.totalZ - a.totalZ;
    });
    sorted.forEach((r, idx) => {
      r.rank = idx + 1;
    });

    SOUND.updateEngine(speedRatio, player.boostTimer > 0, player.starTimer > 0);
    updateRankAndStatsHUD(false);
    if (player2 && el.p2Speed) {
      el.p2Lap.textContent = player2.lap + ' / ' + prefs.laps;
      el.p2Speed.textContent = String(Math.round((player2.speed / player2.maxSpeed) * 215));
      el.p2RankNum.textContent = String(player2.rank);
      el.p2Rank.className = 'rank-badge p2-rank-badge ' + (player2.rank <= 3 ? 'rank-' + player2.rank : 'rank-other');
    }
  }

  function updateRankAndStatsHUD(force) {
    if (!player) return;
    el.hudLap.textContent = player.lap + ' / ' + prefs.laps;
    el.hudTime.textContent = formatTime(raceTime);
    el.hudCoins.textContent = player.coins + ' / 10';
    el.hudSpeed.textContent = String(Math.round((player.speed / player.maxSpeed) * 215));
    const boostPct = player.starTimer > 0
      ? 100
      : Math.min(100, Math.round((player.boostTimer / 2.2) * 100));
    el.hudBoostBar.style.width = boostPct + '%';

    if (force || player.rank !== lastRank) {
      lastRank = player.rank;
      el.hudRankNum.textContent = String(player.rank);
      el.hudRank.className = 'rank-badge ' +
        (player.rank === 1 ? 'rank-1' : player.rank === 2 ? 'rank-2' : player.rank === 3 ? 'rank-3' : 'rank-other');
      if (!force) {
        void el.hudRank.offsetWidth;
        el.hudRank.classList.add('rank-pop');
      }
    }
  }

  // ===== Finish & Results =====
  function finishRace() {
    raceState = 'finished';
    const totalRaceDist = prefs.laps * course.trackLength;
    const diff = getDifficulty(prefs.difficulty);

    // Estimate finish times for any rivals still on track
    racers.forEach(r => {
      if (!r.finished) {
        const rem = Math.max(0, totalRaceDist - r.totalZ);
        const estSpeed = Math.max(4500, r.maxSpeed * diff.aiSpeed * r.skill * (course.aiBonus || 1) * 0.94);
        r.finishTime = raceTime + rem / estSpeed;
      }
    });

    const standings = racers.slice().sort((a, b) => a.finishTime - b.finishTime);
    standings.forEach((r, idx) => { r.rank = idx + 1; });

    const rank = player.rank;
    clearCurveWarning();
    SOUND.playFinish(rank);
    showBanner('🏁 GOAL!!', 'go', 1.4);

    // Save best time & best rank per course
    const prevRec = records[course.id];
    const isNewRecord = typeof prevRec !== 'number' || player.finishTime < prevRec;
    if (isNewRecord) {
      records[course.id] = player.finishTime;
      saveJson(RECORDS_KEY, records);
    }
    const prevBestRank = bestRanks[course.id];
    if (typeof prevBestRank !== 'number' || rank < prevBestRank) {
      bestRanks[course.id] = rank;
      saveJson(BEST_RANKS_KEY, bestRanks);
    }

    setTimeout(() => {
      if (raceState !== 'finished') return;
      renderResults(standings, isNewRecord);
      showScreen('result');
      if (rank <= 3) startConfetti();
    }, 950);
  }

  function renderResults(standings, isNewRecord) {
    const rank = player.rank;
    if (player2) {
      const winner = player.rank <= player2.rank ? '1P' : '2P';
      el.resultTrophy.textContent = '🏆';
      el.resultHeadline.textContent = winner + ' の かち！（1P: ' + player.rank + 'い ／ 2P: ' + player2.rank + 'い）';
    } else if (rank === 1) {
      el.resultTrophy.textContent = '🏆';
      el.resultHeadline.textContent = '1い ゴール！すごい！おめでとう！';
    } else if (rank === 2) {
      el.resultTrophy.textContent = '🥈';
      el.resultHeadline.textContent = '2い ゴール！とってもはやかったよ！';
    } else if (rank === 3) {
      el.resultTrophy.textContent = '🥉';
      el.resultHeadline.textContent = '3い ゴール！ひょうしょうだい おめでとう！';
    } else {
      el.resultTrophy.textContent = '🏁';
      el.resultHeadline.textContent = rank + 'い ゴール！よくがんばったね！';
    }

    el.resultCourseTag.textContent = course.levelLabel + ' ' + course.icon + ' ' + course.name;
    el.resultPlayerTime.textContent = formatTime(player.finishTime);
    el.resultNewRecord.classList.toggle('hidden', !isNewRecord);

    if (el.nextLevelBtn) {
      const nextCourse = DATA.COURSES.find(c => c.level === course.level + 1);
      if (nextCourse) {
        el.nextLevelBtn.textContent = '➡ つぎのレベルへ（' + nextCourse.levelLabel + ' ' + nextCourse.name + '）';
        el.nextLevelBtn.classList.remove('hidden');
      } else {
        el.nextLevelBtn.classList.add('hidden');
      }
    }

    el.resultLeaderboard.innerHTML = '';
    standings.forEach(r => {
      const tr = document.createElement('tr');
      if (r.isPlayer) tr.className = 'is-player';
      else if (r.isPlayer2) tr.className = 'is-player2';
      const medalCls = r.rank <= 3 ? 'lb-rank-' + r.rank : '';
      const carName = DATA.getEvolvedCarName ? DATA.getEvolvedCarName(r.model, r.evolution || 1) : getModel(r.model).name;
      const col = CAR.getColorScheme(r.color);
      const subCol = r.subColor ? CAR.getColorScheme(r.subColor) : null;
      const dotBg = (subCol && r.subColor !== r.color)
        ? ('linear-gradient(135deg, ' + col.main + ' 50%, ' + subCol.main + ' 50%)')
        : col.main;
      tr.innerHTML =
        '<td><span class="lb-rank-medal ' + medalCls + '">' + r.rank + 'い</span></td>' +
        '<td>' + r.emoji + ' ' + r.name + (r.isPlayer ? ' ★' : '') + '</td>' +
        '<td><span class="lb-color-dot" style="background:' + dotBg + '"></span>' + carName + '</td>' +
        '<td>' + formatTime(r.finishTime) + '</td>';
      el.resultLeaderboard.appendChild(tr);
    });
  }

  // ===== Confetti =====
  function startConfetti() {
    confettiParticles = [];
    const cols = ['#facc15', '#ef4444', '#38bdf8', '#4ade80', '#ec4899', '#a855f7'];
    for (let i = 0; i < 90; i++) {
      confettiParticles.push({
        x: Math.random(),
        y: Math.random() - 1,
        vy: 0.18 + Math.random() * 0.28,
        vx: (Math.random() - 0.5) * 0.08,
        size: 6 + Math.random() * 7,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 6,
        color: cols[i % cols.length]
      });
    }
    if (confettiRaf) cancelAnimationFrame(confettiRaf);
    let last = 0;
    function tick(ts) {
      if (!el.resultScreen.classList.contains('active')) {
        confettiRaf = null;
        return;
      }
      const now = ts * 0.001;
      const dt = last ? Math.min(0.05, now - last) : 0.016;
      last = now;

      const view = resizeCanvasToDisplay(el.confettiCanvas, window.innerWidth, window.innerHeight);
      const ctx = view.ctx;
      ctx.clearRect(0, 0, view.width, view.height);

      confettiParticles.forEach(p => {
        p.y += p.vy * dt;
        p.x += p.vx * dt;
        p.rot += p.vrot * dt;
        if (p.y > 1.08) {
          p.y = -0.05;
          p.x = Math.random();
        }
        ctx.save();
        ctx.translate(p.x * view.width, p.y * view.height);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
        ctx.restore();
      });

      confettiRaf = requestAnimationFrame(tick);
    }
    confettiRaf = requestAnimationFrame(tick);
  }

  function stopConfetti() {
    if (confettiRaf) {
      cancelAnimationFrame(confettiRaf);
      confettiRaf = null;
    }
  }

  // ===== Pseudo-3D Renderer =====
  function project(p, camX, camY, camZ, width, height, roadWidth) {
    const camZRel = p.world.z - camZ;
    p.camera.x = (p.world.x || 0) - camX;
    p.camera.y = (p.world.y || 0) - camY;
    p.camera.z = camZRel;
    const dz = camZRel <= 1 ? 1 : camZRel;
    p.screen.scale = CAMERA_DEPTH / dz;
    p.screen.x = Math.round((width / 2) + (p.screen.scale * p.camera.x * width / 2));
    p.screen.y = Math.round((height / 2) - (p.screen.scale * p.camera.y * height / 2));
    p.screen.w = Math.round((p.screen.scale * roadWidth * width / 2));
  }

  function drawPolygon(ctx, x1, y1, x2, y2, x3, y3, x4, y4, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.lineTo(x4, y4);
    ctx.closePath();
    ctx.fill();
  }

  function drawBackground(ctx, width, height, theme) {
    const horizon = height * 0.52;

    // Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, theme.skyTop);
    sky.addColorStop(1, theme.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, horizon + 12);

    // Sun / Moon
    const sunX = width * 0.78 - ((skyOffset * 60) % (width * 0.4));
    const sunY = horizon * 0.34;
    const glow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 105);
    glow.addColorStop(0, theme.sunGlow);
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 105, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = theme.sunColor;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
    ctx.fill();

    // Twinkling stars for night course
    if (theme.isNight) {
      for (let i = 0; i < 42; i++) {
        const sx = ((i * 197.3 + skyOffset * 25) % width + width) % width;
        const sy = (i * 53.7) % (horizon * 0.78);
        const tw = 0.45 + 0.55 * Math.sin(worldTime * 2.5 + i * 1.9);
        ctx.fillStyle = 'rgba(255,255,255,' + tw.toFixed(2) + ')';
        ctx.fillRect(sx, sy, i % 3 === 0 ? 3 : 2, i % 3 === 0 ? 3 : 2);
      }
    } else {
      // Fluffy clouds
      ctx.fillStyle = theme.cloudColor;
      ctx.globalAlpha = 0.85;
      for (let i = 0; i < 5; i++) {
        const cx = ((i * 290 - skyOffset * 90) % (width + 260) + (width + 260)) % (width + 260) - 130;
        const cy = horizon * (0.24 + (i % 3) * 0.14);
        ctx.beginPath();
        ctx.arc(cx, cy, 26, 0, Math.PI * 2);
        ctx.arc(cx + 26, cy - 8, 32, 0, Math.PI * 2);
        ctx.arc(cx + 58, cy, 24, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // Distant hills / ocean / city silhouette / new themes
    if (theme.isRainbow) {
      // Cosmic ringed planet (Saturn) & nebula glow
      const neb = ctx.createRadialGradient(width * 0.25, horizon * 0.45, 20, width * 0.25, horizon * 0.45, width * 0.42);
      neb.addColorStop(0, 'rgba(236, 72, 153, 0.34)');
      neb.addColorStop(0.5, 'rgba(56, 189, 248, 0.16)');
      neb.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = neb;
      ctx.fillRect(0, 0, width, horizon + 12);

      const px = width * 0.24 - ((skyOffset * 40) % (width * 0.3));
      const py = horizon * 0.44;
      ctx.save();
      ctx.translate(px, py);
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(0, 0, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.8)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(0, 0, 62, 14, -0.22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (theme.isNight) {
      ctx.fillStyle = theme.hillFar;
      for (let i = 0; i < 18; i++) {
        const bw = 72;
        const bx = ((i * 88 - skyOffset * 140) % (width + 180) + (width + 180)) % (width + 180) - 90;
        const bh = 55 + ((i * 37) % 95);
        ctx.fillRect(bx, horizon - bh, bw, bh + 20);
        ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#22d3ee';
        for (let r = 0; r < 3; r++) {
          ctx.fillRect(bx + 12 + r * 18, horizon - bh + 16, 8, 10);
          ctx.fillRect(bx + 12 + r * 18, horizon - bh + 38, 8, 10);
        }
        ctx.fillStyle = theme.hillFar;
      }
    } else if (theme.isChampion) {
      // Royal stadium silhouette + animated bursting fireworks!
      ctx.fillStyle = theme.hillFar;
      for (let i = 0; i < 16; i++) {
        const bw = 80;
        const bx = ((i * 96 - skyOffset * 130) % (width + 180) + (width + 180)) % (width + 180) - 90;
        const bh = 42 + ((i * 29) % 58);
        ctx.fillRect(bx, horizon - bh, bw, bh + 20);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(bx, horizon - bh, bw, 4);
        ctx.fillStyle = theme.hillFar;
      }
      const fwCols = ['#facc15', '#ec4899', '#22d3ee', '#4ade80', '#fb923c'];
      for (let f = 0; f < 5; f++) {
        const cycle = (worldTime * 0.55 + f * 0.37) % 1;
        const fx = ((f * 0.21 + 0.1) * width - (skyOffset * 40) % (width * 0.2) + width) % width;
        const fy = horizon * (0.2 + (f % 3) * 0.16);
        const r = cycle * 62;
        const alpha = Math.max(0, 1 - cycle);
        ctx.fillStyle = fwCols[f % fwCols.length];
        ctx.globalAlpha = alpha;
        for (let p = 0; p < 12; p++) {
          const ang = (p / 12) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(fx + Math.cos(ang) * r, fy + Math.sin(ang) * r, 3.2 * (1 - cycle * 0.5), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    } else if (theme.isSky) {
      // Billowy cloud sea + distant golden palace spires
      for (let i = 0; i < 6; i++) {
        const cx = ((i * 240 - skyOffset * 110) % (width + 240) + (width + 240)) % (width + 240) - 120;
        const cy = horizon - 8;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(cx, cy, 42, 0, Math.PI * 2);
        ctx.arc(cx + 42, cy - 14, 52, 0, Math.PI * 2);
        ctx.arc(cx + 96, cy, 40, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let s = 0; s < 3; s++) {
        const sx = ((s * 380 + 180 - skyOffset * 150) % (width + 280) + (width + 280)) % (width + 280) - 140;
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(sx - 24, horizon - 78, 48, 72);
        ctx.fillRect(sx - 10, horizon - 118, 20, 46);
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.moveTo(sx - 16, horizon - 118);
        ctx.lineTo(sx, horizon - 152);
        ctx.lineTo(sx + 16, horizon - 118);
        ctx.closePath();
        ctx.fill();
      }
    } else if (theme.isVolcano) {
      // Jagged volcanic peaks & glowing lava horizon
      ctx.fillStyle = theme.hillFar;
      ctx.beginPath();
      ctx.moveTo(0, horizon + 14);
      for (let x = 0; x <= width + 60; x += 60) {
        const phase = x + skyOffset * 150;
        const peak = Math.abs(Math.sin(phase * 0.007)) * 105 + ((Math.floor(phase / 120) % 2) * 18);
        ctx.lineTo(x, horizon - 18 - peak);
      }
      ctx.lineTo(width, horizon + 14);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = theme.hillNear;
      ctx.beginPath();
      ctx.moveTo(0, horizon + 14);
      for (let x = 0; x <= width + 50; x += 50) {
        const phase = x + skyOffset * 240;
        const peak = Math.abs(Math.cos(phase * 0.011)) * 56;
        ctx.lineTo(x, horizon - 6 - peak);
      }
      ctx.lineTo(width, horizon + 14);
      ctx.closePath();
      ctx.fill();

      // Glowing magma band at horizon
      const lavaGlow = ctx.createLinearGradient(0, horizon - 14, 0, horizon + 12);
      lavaGlow.addColorStop(0, 'rgba(249, 115, 22, 0)');
      lavaGlow.addColorStop(0.55, 'rgba(249, 115, 22, 0.72)');
      lavaGlow.addColorStop(1, 'rgba(250, 204, 21, 0.9)');
      ctx.fillStyle = lavaGlow;
      ctx.fillRect(0, horizon - 14, width, 26);
    } else if (theme.isSnow) {
      // Snow-capped alpine peaks + falling snow
      ctx.fillStyle = '#93c5fd';
      ctx.beginPath();
      ctx.moveTo(0, horizon + 14);
      for (let x = 0; x <= width + 60; x += 60) {
        const peak = Math.abs(Math.sin((x + skyOffset * 140) * 0.006)) * 96 + 18;
        ctx.lineTo(x, horizon - peak);
      }
      ctx.lineTo(width, horizon + 14);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 32; i++) {
        const fx = ((i * 97.3 + worldTime * 22 + Math.sin(worldTime + i) * 18) % width + width) % width;
        const fy = ((i * 41.7 + worldTime * (28 + (i % 3) * 12)) % (horizon + 20));
        ctx.beginPath();
        ctx.arc(fx, fy, 1.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (theme.isDesert) {
      // Warm dunes + golden pyramids
      ctx.fillStyle = theme.hillFar;
      ctx.beginPath();
      ctx.moveTo(0, horizon + 14);
      for (let x = 0; x <= width + 40; x += 40) {
        ctx.lineTo(x, horizon - 32 - Math.sin((x + skyOffset * 130) * 0.007) * 26);
      }
      ctx.lineTo(width, horizon + 14);
      ctx.closePath();
      ctx.fill();

      for (let p = 0; p < 3; p++) {
        const pBaseX = ((p * 340 + 180 - skyOffset * 180) % (width + 260) + (width + 260)) % (width + 260) - 130;
        const pH = 74 + (p % 2) * 32;
        ctx.fillStyle = '#d97706';
        ctx.beginPath();
        ctx.moveTo(pBaseX - pH, horizon + 4);
        ctx.lineTo(pBaseX, horizon - pH);
        ctx.lineTo(pBaseX + pH, horizon + 4);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.moveTo(pBaseX, horizon - pH);
        ctx.lineTo(pBaseX + pH, horizon + 4);
        ctx.lineTo(pBaseX + 10, horizon + 4);
        ctx.closePath();
        ctx.fill();
      }
    } else if (theme.isChristmas) {
      // Magical falling snowflakes
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      for (let i = 0; i < 28; i++) {
        const fx = ((i * 73 - skyOffset * 90 + Math.sin(worldTime * 1.4 + i) * 18) % width + width) % width;
        const fy = ((i * 41 + worldTime * (28 + (i % 4) * 10)) % horizon);
        ctx.beginPath();
        ctx.arc(fx, fy, 1.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      // Flying Santa sleigh silhouette with glowing red Rudolph nose!
      const sx = ((width * 0.25 + worldTime * 22 - skyOffset * 70) % (width + 200) + (width + 200)) % (width + 200) - 100;
      const sy = Math.max(44, horizon * 0.34) + Math.sin(worldTime * 2.5) * 6;
      ctx.save();
      ctx.translate(sx, sy);
      // Sleigh body
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-34, -4, 24, 10);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-38, 8); ctx.lineTo(-6, 8); ctx.stroke();
      // Santa hat dot
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-24, -10, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(-24, -13, 3.2, 0, Math.PI * 2); ctx.fill();
      // Reins & reindeer silhouette
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.75)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(18, -2); ctx.stroke();
      ctx.fillStyle = '#92400e';
      ctx.fillRect(14, -4, 14, 7);
      ctx.fillRect(24, -10, 5, 8);
      // Glowing red Rudolph nose!
      ctx.fillStyle = '#ff2a55';
      ctx.beginPath(); ctx.arc(31, -8, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255, 42, 85, 0.45)';
      ctx.beginPath(); ctx.arc(31, -8, 7, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Snowy hills
      ctx.fillStyle = theme.hillFar;
      ctx.beginPath();
      ctx.moveTo(0, horizon + 14);
      for (let x = 0; x <= width + 40; x += 40) {
        ctx.lineTo(x, horizon - 46 - Math.sin((x + skyOffset * 130) * 0.007) * 28);
      }
      ctx.lineTo(width, horizon + 14);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = theme.hillNear;
      ctx.beginPath();
      ctx.moveTo(0, horizon + 14);
      for (let x = 0; x <= width + 40; x += 40) {
        ctx.lineTo(x, horizon - 20 - Math.cos((x + skyOffset * 200) * 0.01) * 16);
      }
      ctx.lineTo(width, horizon + 14);
      ctx.closePath();
      ctx.fill();

      // Twinkling warm golden village lights along horizon
      for (let i = 0; i < 14; i++) {
        const lx = ((i * 105 - skyOffset * 160) % (width + 80) + (width + 80)) % (width + 80) - 40;
        const glow = 0.45 + 0.55 * Math.sin(worldTime * 4 + i * 1.7);
        ctx.fillStyle = 'rgba(254, 240, 138, ' + glow.toFixed(2) + ')';
        ctx.beginPath();
        ctx.arc(lx, horizon - 8 - (i % 2) * 8, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (theme.isFortnite) {
      // Glowing purple storm wall rising near the horizon
      const storm = ctx.createLinearGradient(0, horizon - 115, 0, horizon + 8);
      storm.addColorStop(0, 'rgba(168, 85, 247, 0)');
      storm.addColorStop(0.55, 'rgba(168, 85, 247, 0.35)');
      storm.addColorStop(1, 'rgba(126, 34, 206, 0.72)');
      ctx.fillStyle = storm;
      ctx.fillRect(0, horizon - 115, width, 123);

      // Subtle storm lightning flickers
      ctx.strokeStyle = 'rgba(233, 213, 255, 0.45)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const lx = ((i * 260 + Math.floor(worldTime * 0.8) * 90 - skyOffset * 80) % width + width) % width;
        if (Math.sin(worldTime * 5 + i * 2.1) > 0.75) {
          ctx.beginPath();
          ctx.moveTo(lx, horizon - 110);
          ctx.lineTo(lx - 14, horizon - 62);
          ctx.lineTo(lx + 10, horizon - 46);
          ctx.lineTo(lx - 6, horizon - 8);
          ctx.stroke();
        }
      }

      // Iconic Battle Bus silhouette gliding with blue balloon across the sky
      const busX = ((width * 0.55 + worldTime * 16 - skyOffset * 65) % (width + 180) + (width + 180)) % (width + 180) - 90;
      const busY = Math.max(46, horizon * 0.36) + Math.sin(worldTime * 2.2) * 6;
      ctx.save();
      ctx.translate(busX, busY);
      // Balloon
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.ellipse(0, -28, 22, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // Ropes
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-10, -14); ctx.lineTo(-8, -4);
      ctx.moveTo(10, -14); ctx.lineTo(8, -4);
      ctx.stroke();
      // Bus body
      ctx.fillStyle = '#1e3a8a';
      ctx.fillRect(-18, -6, 36, 13);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-14, -3, 6, 5);
      ctx.fillRect(-5, -3, 6, 5);
      ctx.fillRect(4, -3, 6, 5);
      ctx.fillRect(13, -3, 4, 5);
      // Flame thruster
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(-18, -2); ctx.lineTo(-27 - Math.sin(worldTime * 25) * 4, 1); ctx.lineTo(-18, 4);
      ctx.closePath(); ctx.fill();
      ctx.restore();

      // Vibrant green island hills
      ctx.fillStyle = theme.hillFar;
      ctx.beginPath();
      ctx.moveTo(0, horizon + 14);
      for (let x = 0; x <= width + 40; x += 40) {
        ctx.lineTo(x, horizon - 46 - Math.sin((x + skyOffset * 130) * 0.008) * 32);
      }
      ctx.lineTo(width, horizon + 14);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = theme.hillNear;
      ctx.beginPath();
      ctx.moveTo(0, horizon + 14);
      for (let x = 0; x <= width + 40; x += 40) {
        ctx.lineTo(x, horizon - 20 - Math.cos((x + skyOffset * 210) * 0.011) * 18);
      }
      ctx.lineTo(width, horizon + 14);
      ctx.closePath();
      ctx.fill();
    } else if (theme.isSynapushu) {
      // Soft floating pastel polka dots & bubbles in the sky
      const dotCols = ['rgba(255,255,255,0.6)', 'rgba(251,113,133,0.32)', 'rgba(167,243,208,0.45)', 'rgba(196,181,253,0.36)', 'rgba(253,224,71,0.42)'];
      for (let i = 0; i < 16; i++) {
        const dx = ((i * 115 - skyOffset * 70 + worldTime * (8 + (i % 3) * 4)) % (width + 120) + (width + 120)) % (width + 120) - 60;
        const dy = 24 + (i % 5) * (horizon * 0.16) + Math.sin(worldTime * 1.6 + i) * 7;
        const dr = 10 + (i % 4) * 6;
        ctx.fillStyle = dotCols[i % dotCols.length];
        ctx.beginPath();
        ctx.arc(dx, dy, dr, 0, Math.PI * 2);
        ctx.fill();
      }
      // Gentle pastel rainbow arc
      const pCols = ['#fb7185', '#fde047', '#6ee7b7', '#7dd3fc', '#c4b5fd'];
      pCols.forEach((col, idx) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = 11;
        ctx.globalAlpha = 0.5;
        ctx.beginPath();
        ctx.arc(width * 0.5, horizon + 10, Math.min(width, height) * 0.44 - idx * 11, Math.PI, 0);
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
      // Soft pink far hills
      ctx.fillStyle = theme.hillFar;
      ctx.beginPath();
      ctx.moveTo(0, horizon + 14);
      for (let x = 0; x <= width + 40; x += 40) {
        ctx.lineTo(x, horizon - 44 - Math.sin((x + skyOffset * 120) * 0.008) * 26);
      }
      ctx.lineTo(width, horizon + 14);
      ctx.closePath();
      ctx.fill();
      // Mint wavy near hills
      ctx.fillStyle = theme.hillNear;
      ctx.beginPath();
      ctx.moveTo(0, horizon + 14);
      for (let x = 0; x <= width + 40; x += 40) {
        ctx.lineTo(x, horizon - 20 - Math.cos((x + skyOffset * 200) * 0.011) * 16);
      }
      ctx.lineTo(width, horizon + 14);
      ctx.closePath();
      ctx.fill();
    } else if (theme.isCandy) {
      // Pastel rainbow arc & cotton-candy hills
      const rcCols = ['#f472b6', '#fbbf24', '#4ade80', '#38bdf8', '#a855f7'];
      rcCols.forEach((col, idx) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = 10;
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.arc(width * 0.5, horizon + 12, Math.min(width, height) * 0.42 - idx * 10, Math.PI, 0);
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
      ctx.fillStyle = theme.hillFar;
      ctx.beginPath();
      ctx.moveTo(0, horizon + 14);
      for (let x = 0; x <= width + 40; x += 40) {
        ctx.lineTo(x, horizon - 38 - Math.sin((x + skyOffset * 140) * 0.01) * 28);
      }
      ctx.lineTo(width, horizon + 14);
      ctx.closePath();
      ctx.fill();
    } else if (theme.isBeach) {
      // Sparkling ocean band
      const sea = ctx.createLinearGradient(0, horizon - 48, 0, horizon + 12);
      sea.addColorStop(0, '#0284c7');
      sea.addColorStop(1, '#38bdf8');
      ctx.fillStyle = sea;
      ctx.fillRect(0, horizon - 48, width, 60);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      for (let i = 0; i < 12; i++) {
        const wx = ((i * 120 - skyOffset * 120 + worldTime * 18) % (width + 100) + (width + 100)) % (width + 100) - 50;
        ctx.fillRect(wx, horizon - 32 + (i % 3) * 12, 34, 3);
      }
    } else {
      // Rolling sunny green hills
      ctx.fillStyle = theme.hillFar;
      ctx.beginPath();
      ctx.moveTo(0, horizon + 14);
      for (let x = 0; x <= width + 40; x += 40) {
        const y = horizon - 42 - Math.sin((x + skyOffset * 140) * 0.008) * 34;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, horizon + 14);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = theme.hillNear;
      ctx.beginPath();
      ctx.moveTo(0, horizon + 14);
      for (let x = 0; x <= width + 40; x += 40) {
        const y = horizon - 18 - Math.cos((x + skyOffset * 230) * 0.011) * 20;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, horizon + 14);
      ctx.closePath();
      ctx.fill();
    }

    // Ground base below horizon
    ctx.fillStyle = theme.grassDark;
    ctx.fillRect(0, horizon, width, height - horizon);
  }

  function drawRoadsideSprite(ctx, type, x, y, scale, width) {
    const w = 120 * scale * width * 0.0052;
    if (w < 3) return;
    ctx.save();
    ctx.translate(x, y);

    if (type === 'tree') {
      // Trunk
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-w * 0.12, -w * 0.65, w * 0.24, w * 0.68);
      // Foliage puffs
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.arc(0, -w * 0.95, w * 0.56, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.arc(-w * 0.14, -w * 1.12, w * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.arc(w * 0.12, -w * 1.24, w * 0.24, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'palm') {
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = Math.max(2, w * 0.16);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(w * 0.2, -w * 0.9, w * 0.05, -w * 1.75);
      ctx.stroke();
      ctx.fillStyle = '#16a34a';
      [-2.4, -1.7, -0.9, -0.2, 0.4].forEach(ang => {
        ctx.save();
        ctx.translate(w * 0.05, -w * 1.75);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.ellipse(w * 0.48, 0, w * 0.52, w * 0.14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    } else if (type === 'umbrella') {
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(-w * 0.05, -w * 0.95, w * 0.1, w * 0.95);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(0, -w * 0.9, w * 0.55, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(0, -w * 1.45);
      ctx.lineTo(-w * 0.22, -w * 0.9);
      ctx.lineTo(w * 0.22, -w * 0.9);
      ctx.closePath();
      ctx.fill();
    } else if (type === 'flag') {
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(-w * 0.04, -w * 1.45, w * 0.08, w * 1.45);
      const wave = Math.sin(worldTime * 5 + x * 0.05) * w * 0.08;
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(0, -w * 1.42);
      ctx.lineTo(w * 0.65, -w * 1.2 + wave);
      ctx.lineTo(0, -w * 0.95);
      ctx.closePath();
      ctx.fill();
    } else if (type === 'stand') {
      ctx.fillStyle = '#334155';
      ctx.fillRect(-w * 0.95, -w * 0.95, w * 1.9, w * 0.95);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-w * 1.0, -w * 1.15, w * 2.0, w * 0.26);
      // Colorful crowd dots
      const crowd = ['#facc15', '#38bdf8', '#f472b6', '#4ade80', '#ffffff'];
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 6; col++) {
          ctx.fillStyle = crowd[(row * 3 + col) % crowd.length];
          ctx.beginPath();
          ctx.arc(-w * 0.72 + col * w * 0.28, -w * (0.3 + row * 0.34), Math.max(1.5, w * 0.09), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (type === 'lamp') {
      ctx.fillStyle = '#64748b';
      ctx.fillRect(-w * 0.06, -w * 1.8, w * 0.12, w * 1.8);
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(0, -w * 1.82, w * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(34,211,238,0.28)';
      ctx.beginPath();
      ctx.arc(0, -w * 1.82, w * 0.52, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'sign_left' || type === 'sign_right') {
      // High-visibility chevron curve warning board
      ctx.fillStyle = '#475569';
      ctx.fillRect(-w * 0.06, -w * 0.95, w * 0.12, w * 0.95);
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = Math.max(1.5, w * 0.06);
      ctx.fillRect(-w * 0.42, -w * 1.38, w * 0.84, w * 0.58);
      ctx.strokeRect(-w * 0.42, -w * 1.38, w * 0.84, w * 0.58);
      // Chevron arrow
      const dir = type === 'sign_left' ? -1 : 1;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = Math.max(2, w * 0.12);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-dir * w * 0.18, -w * 1.26);
      ctx.lineTo(dir * w * 0.18, -w * 1.09);
      ctx.lineTo(-dir * w * 0.18, -w * 0.92);
      ctx.stroke();
    } else if (type === 'rock_pillar') {
      // Jagged volcanic spire
      ctx.fillStyle = '#292524';
      ctx.beginPath();
      ctx.moveTo(-w * 0.55, 0);
      ctx.lineTo(-w * 0.34, -w * 1.15);
      ctx.lineTo(0, -w * 1.65);
      ctx.lineTo(w * 0.38, -w * 1.02);
      ctx.lineTo(w * 0.58, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#57534e';
      ctx.beginPath();
      ctx.moveTo(-w * 0.34, -w * 1.15);
      ctx.lineTo(0, -w * 1.65);
      ctx.lineTo(w * 0.08, -w * 0.3);
      ctx.closePath();
      ctx.fill();
    } else if (type === 'lava_lamp') {
      // Glowing magma torch post
      ctx.fillStyle = '#1c1917';
      ctx.fillRect(-w * 0.09, -w * 1.55, w * 0.18, w * 1.55);
      ctx.fillStyle = 'rgba(249, 115, 22, 0.35)';
      ctx.beginPath();
      ctx.arc(0, -w * 1.68, w * 0.52, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(0, -w * 1.68, w * 0.26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(0, -w * 1.7, w * 0.13, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'snow_tree') {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-w * 0.1, -w * 0.5, w * 0.2, w * 0.52);
      ctx.fillStyle = '#0f766e';
      ctx.beginPath();
      ctx.moveTo(-w * 0.56, -w * 0.42);
      ctx.lineTo(0, -w * 1.38);
      ctx.lineTo(w * 0.56, -w * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-w * 0.34, -w * 0.92);
      ctx.lineTo(0, -w * 1.48);
      ctx.lineTo(w * 0.34, -w * 0.92);
      ctx.closePath();
      ctx.fill();
    } else if (type === 'snowman') {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, -w * 0.36, w * 0.38, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -w * 0.88, w * 0.27, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-w * 0.28, -w * 0.68, w * 0.56, w * 0.12);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-w * 0.18, -w * 1.32, w * 0.36, w * 0.24);
      ctx.fillRect(-w * 0.28, -w * 1.12, w * 0.56, w * 0.06);
    } else if (type === 'cactus') {
      ctx.fillStyle = '#15803d';
      ctx.fillRect(-w * 0.13, -w * 1.45, w * 0.26, w * 1.45);
      ctx.fillRect(-w * 0.44, -w * 0.95, w * 0.32, w * 0.18);
      ctx.fillRect(-w * 0.44, -w * 1.24, w * 0.16, w * 0.32);
      ctx.fillRect(w * 0.12, -w * 0.78, w * 0.32, w * 0.18);
      ctx.fillRect(w * 0.28, -w * 1.08, w * 0.16, w * 0.32);
    } else if (type === 'xmas_tree') {
      // Decorated Christmas tree with colorful ornaments & golden star
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-w * 0.1, -w * 0.36, w * 0.2, w * 0.36);
      ctx.fillStyle = '#15803d';
      ctx.beginPath(); ctx.moveTo(-w * 0.62, -w * 0.32); ctx.lineTo(0, -w * 1.02); ctx.lineTo(w * 0.62, -w * 0.32); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#16a34a';
      ctx.beginPath(); ctx.moveTo(-w * 0.48, -w * 0.72); ctx.lineTo(0, -w * 1.38); ctx.lineTo(w * 0.48, -w * 0.72); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#22c55e';
      ctx.beginPath(); ctx.moveTo(-w * 0.34, -w * 1.08); ctx.lineTo(0, -w * 1.68); ctx.lineTo(w * 0.34, -w * 1.08); ctx.closePath(); ctx.fill();
      // Ornaments
      const orn = ['#ef4444', '#facc15', '#38bdf8', '#ec4899'];
      [[-0.28, -0.48], [0.24, -0.56], [-0.14, -0.88], [0.18, -0.96], [0, -1.24]].forEach((pt, idx) => {
        ctx.fillStyle = orn[(idx + Math.floor(worldTime * 2)) % orn.length];
        ctx.beginPath();
        ctx.arc(pt[0] * w, pt[1] * w, Math.max(1.5, w * 0.085), 0, Math.PI * 2);
        ctx.fill();
      });
      // Golden star topper
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(0, -w * 1.72, Math.max(2, w * 0.14), 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'xmas_gift') {
      // Wrapped Christmas present box with bow
      const isRed = Math.abs(Math.floor(x)) % 2 === 0;
      ctx.fillStyle = isRed ? '#ef4444' : '#38bdf8';
      ctx.fillRect(-w * 0.36, -w * 0.68, w * 0.72, w * 0.68);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-w * 0.08, -w * 0.68, w * 0.16, w * 0.68);
      ctx.fillRect(-w * 0.36, -w * 0.4, w * 0.72, w * 0.14);
      // Bow loops
      ctx.beginPath();
      ctx.ellipse(-w * 0.14, -w * 0.78, w * 0.14, w * 0.1, -0.4, 0, Math.PI * 2);
      ctx.ellipse(w * 0.14, -w * 0.78, w * 0.14, w * 0.1, 0.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'xmas_candy') {
      // Classic red-and-white candy cane
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(3, w * 0.18);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -w * 1.15);
      ctx.arc(w * 0.22, -w * 1.15, w * 0.22, Math.PI, 0);
      ctx.stroke();
      ctx.strokeStyle = '#ef4444';
      ctx.setLineDash([Math.max(3, w * 0.16), Math.max(3, w * 0.16)]);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -w * 1.15);
      ctx.arc(w * 0.22, -w * 1.15, w * 0.22, Math.PI, 0);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (type === 'fn_llama') {
      // Colorful striped piñata llama (Fortnite-inspired original art)
      ctx.fillStyle = '#7c3aed';
      ctx.fillRect(-w * 0.24, -w * 0.42, w * 0.12, w * 0.42);
      ctx.fillRect(w * 0.12, -w * 0.42, w * 0.12, w * 0.42);
      // Striped body
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-w * 0.34, -w * 0.82, w * 0.68, w * 0.42);
      ctx.fillStyle = '#ec4899';
      ctx.fillRect(-w * 0.34, -w * 0.72, w * 0.68, w * 0.12);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-w * 0.34, -w * 0.52, w * 0.68, w * 0.1);
      // Neck & head
      ctx.fillStyle = '#a855f7';
      ctx.fillRect(w * 0.12, -w * 1.24, w * 0.22, w * 0.48);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(w * 0.1, -w * 1.38, w * 0.36, w * 0.22);
      // Ears
      ctx.fillStyle = '#ec4899';
      ctx.fillRect(w * 0.12, -w * 1.56, w * 0.08, w * 0.2);
      ctx.fillRect(w * 0.24, -w * 1.54, w * 0.08, w * 0.18);
      // Cute eye
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(w * 0.3, -w * 1.28, Math.max(1.4, w * 0.045), 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'fn_supply') {
      // Blue supply drop crate with yellow balloon
      const sway = Math.sin(worldTime * 3 + x * 0.04) * w * 0.06;
      // Crate
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(-w * 0.34, -w * 0.64, w * 0.68, w * 0.64);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = Math.max(1.5, w * 0.06);
      ctx.strokeRect(-w * 0.34, -w * 0.64, w * 0.68, w * 0.64);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(-w * 0.08, -w * 0.64, w * 0.16, w * 0.64);
      // Ropes & yellow balloon
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = Math.max(1, w * 0.03);
      ctx.beginPath();
      ctx.moveTo(-w * 0.22, -w * 0.64); ctx.lineTo(sway - w * 0.12, -w * 1.16);
      ctx.moveTo(w * 0.22, -w * 0.64); ctx.lineTo(sway + w * 0.12, -w * 1.16);
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.ellipse(sway, -w * 1.38, w * 0.34, w * 0.32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.ellipse(sway - w * 0.11, -w * 1.48, w * 0.09, w * 0.11, -0.35, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'fn_shield') {
      // Glowing cyan shield potion bottle
      ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
      ctx.beginPath();
      ctx.arc(0, -w * 0.48, w * 0.52, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath();
      ctx.arc(0, -w * 0.42, w * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.arc(-w * 0.1, -w * 0.52, w * 0.11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(-w * 0.12, -w * 0.88, w * 0.24, w * 0.18);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-w * 0.14, -w * 0.98, w * 0.28, w * 0.12);
    } else if (type === 'pushu_buddy') {
      // Cute fluffy cloud creature (Synapushu-inspired original mascot)
      const bob = Math.sin(worldTime * 4 + x * 0.05) * w * 0.06;
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.ellipse(-w * 0.16, -w * 0.08, w * 0.1, w * 0.07, 0, 0, Math.PI * 2);
      ctx.ellipse(w * 0.16, -w * 0.08, w * 0.1, w * 0.07, 0, 0, Math.PI * 2);
      ctx.fill();
      // Fluffy cloud puffs
      ctx.fillStyle = '#ffffff';
      const by = -w * 0.62 + bob;
      ctx.beginPath();
      ctx.arc(0, by, w * 0.42, 0, Math.PI * 2);
      ctx.arc(-w * 0.34, by + w * 0.08, w * 0.28, 0, Math.PI * 2);
      ctx.arc(w * 0.34, by + w * 0.08, w * 0.28, 0, Math.PI * 2);
      ctx.arc(-w * 0.18, by - w * 0.28, w * 0.24, 0, Math.PI * 2);
      ctx.arc(w * 0.18, by - w * 0.28, w * 0.24, 0, Math.PI * 2);
      ctx.fill();
      // Soft pastel outline
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = Math.max(1.2, w * 0.03);
      ctx.beginPath();
      ctx.arc(0, by, w * 0.42, 0.2, Math.PI - 0.2);
      ctx.stroke();
      // Rosy pink cheeks
      ctx.fillStyle = 'rgba(251, 113, 133, 0.55)';
      ctx.beginPath();
      ctx.ellipse(-w * 0.22, by + w * 0.06, w * 0.1, w * 0.065, 0, 0, Math.PI * 2);
      ctx.ellipse(w * 0.22, by + w * 0.06, w * 0.1, w * 0.065, 0, 0, Math.PI * 2);
      ctx.fill();
      // Cute dot eyes
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(-w * 0.14, by - w * 0.06, Math.max(1.4, w * 0.055), 0, Math.PI * 2);
      ctx.arc(w * 0.14, by - w * 0.06, Math.max(1.4, w * 0.055), 0, Math.PI * 2);
      ctx.fill();
      // Tiny smile
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = Math.max(1.2, w * 0.04);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, by - w * 0.01, w * 0.1, 0.2, Math.PI - 0.2);
      ctx.stroke();
    } else if (type === 'pushu_balloon') {
      const sway = Math.sin(worldTime * 3 + x * 0.04) * w * 0.08;
      const bCols = ['#fb7185', '#fde047', '#38bdf8', '#a7f3d0', '#c4b5fd'];
      const bCol = bCols[Math.abs(Math.floor(x * 0.3)) % bCols.length];
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = Math.max(1, w * 0.03);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(sway * 0.5, -w * 0.65, sway, -w * 1.15);
      ctx.stroke();
      ctx.fillStyle = bCol;
      ctx.beginPath();
      ctx.ellipse(sway, -w * 1.42, w * 0.34, w * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath();
      ctx.ellipse(sway - w * 0.11, -w * 1.56, w * 0.09, w * 0.14, -0.35, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'pushu_flower') {
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(-w * 0.06, -w * 0.92, w * 0.12, w * 0.92);
      const pCol = Math.floor(x) % 2 === 0 ? '#fb7185' : '#c4b5fd';
      ctx.fillStyle = pCol;
      for (let p = 0; p < 5; p++) {
        const ang = (p * Math.PI * 2) / 5 + worldTime * 0.4;
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * w * 0.24, -w * 1.0 + Math.sin(ang) * w * 0.24, w * 0.18, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(0, -w * 1.0, w * 0.18, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'lollipop') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-w * 0.06, -w * 1.15, w * 0.12, w * 1.15);
      const col = Math.floor(x) % 2 === 0 ? '#ec4899' : '#38bdf8';
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(0, -w * 1.32, w * 0.44, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1.5, w * 0.09);
      ctx.beginPath();
      ctx.arc(0, -w * 1.32, w * 0.24, 0, Math.PI * 1.5);
      ctx.stroke();
    } else if (type === 'crystal') {
      const hue = Math.floor((worldTime * 120 + x) % 360);
      ctx.fillStyle = 'hsla(' + hue + ', 92%, 65%, 0.85)';
      ctx.beginPath();
      ctx.moveTo(0, -w * 1.75);
      ctx.lineTo(w * 0.36, -w * 1.05);
      ctx.lineTo(0, -w * 0.32);
      ctx.lineTo(-w * 0.36, -w * 1.05);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath();
      ctx.moveTo(0, -w * 1.75);
      ctx.lineTo(w * 0.12, -w * 1.05);
      ctx.lineTo(0, -w * 0.32);
      ctx.lineTo(-w * 0.12, -w * 1.05);
      ctx.closePath();
      ctx.fill();
    } else if (type === 'sky_pillar') {
      // White marble column with gold capital & glowing orb
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-w * 0.18, -w * 1.48, w * 0.36, w * 1.48);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-w * 0.28, -w * 1.56, w * 0.56, w * 0.12);
      ctx.fillRect(-w * 0.26, -w * 0.12, w * 0.52, w * 0.12);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.beginPath();
      ctx.arc(0, -w * 1.72, w * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(0, -w * 1.72, w * 0.18, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'trophy_tower') {
      // Golden championship pillar topped with glowing trophy cup
      ctx.fillStyle = '#b45309';
      ctx.fillRect(-w * 0.18, -w * 1.28, w * 0.36, w * 1.28);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-w * 0.26, -w * 1.36, w * 0.52, w * 0.12);
      ctx.beginPath();
      ctx.moveTo(-w * 0.32, -w * 1.85);
      ctx.lineTo(w * 0.32, -w * 1.85);
      ctx.lineTo(w * 0.16, -w * 1.42);
      ctx.lineTo(-w * 0.16, -w * 1.42);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-w * 0.22, -w * 1.85, w * 0.44, w * 0.08);
    }

    ctx.restore();
  }

  function drawArch(ctx, centerX, groundY, roadW, type) {
    if (roadW < 40) return;
    const half = roadW * 1.08;
    const h = roadW * 0.58;
    ctx.save();

    if (type === 'arch') {
      // Main start/goal gantry
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(centerX - half, groundY - h, roadW * 0.12, h);
      ctx.fillRect(centerX + half - roadW * 0.12, groundY - h, roadW * 0.12, h);

      const bannerH = roadW * 0.17;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(centerX - half, groundY - h, half * 2, bannerH);

      // Checkers on gantry
      const cols = 12;
      const cellW = (half * 2) / cols;
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = c % 2 === 0 ? '#0f172a' : '#facc15';
        ctx.fillRect(centerX - half + c * cellW, groundY - h, cellW, bannerH * 0.35);
        ctx.fillStyle = c % 2 === 1 ? '#0f172a' : '#ef4444';
        ctx.fillRect(centerX - half + c * cellW, groundY - h + bannerH * 0.65, cellW, bannerH * 0.35);
      }

      if (roadW > 140) {
        ctx.fillStyle = '#0f172a';
        ctx.font = '900 ' + Math.round(bannerH * 0.42) + 'px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('START / GOAL', centerX, groundY - h + bannerH * 0.52);
      }
    } else if (type === 'xmas_arch') {
      // Red, green & twinkling golden Christmas arch
      ctx.strokeStyle = '#16a34a';
      ctx.lineWidth = Math.max(3.5, roadW * 0.058);
      ctx.beginPath();
      ctx.arc(centerX, groundY, half * 0.98, Math.PI, 0);
      ctx.stroke();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = Math.max(2, roadW * 0.026);
      ctx.beginPath();
      ctx.arc(centerX, groundY, half * 0.90, Math.PI, 0);
      ctx.stroke();
      const lCols = ['#fef08a', '#ef4444', '#38bdf8', '#facc15', '#ffffff'];
      for (let d = 0; d < 9; d++) {
        const ang = Math.PI + ((d + 0.5) / 9) * Math.PI;
        const lx = centerX + Math.cos(ang) * half * 0.94;
        const ly = groundY + Math.sin(ang) * half * 0.94;
        ctx.fillStyle = lCols[(d + Math.floor(worldTime * 3)) % lCols.length];
        ctx.beginPath();
        ctx.arc(lx, ly, Math.max(2.5, roadW * 0.032), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (type === 'fn_arch') {
      // Purple & cyan storm-shield battle arch
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = Math.max(3.5, roadW * 0.055);
      ctx.beginPath();
      ctx.arc(centerX, groundY, half * 0.98, Math.PI, 0);
      ctx.stroke();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = Math.max(2, roadW * 0.025);
      ctx.beginPath();
      ctx.arc(centerX, groundY, half * 0.90, Math.PI, 0);
      ctx.stroke();
    } else if (type === 'pushu_arch') {
      // Cheerful pastel double-arc with floating polka dots
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = Math.max(3, roadW * 0.055);
      ctx.beginPath();
      ctx.arc(centerX, groundY, half * 0.98, Math.PI, 0);
      ctx.stroke();
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = Math.max(2, roadW * 0.028);
      ctx.beginPath();
      ctx.arc(centerX, groundY, half * 0.90, Math.PI, 0);
      ctx.stroke();
      const dotColors = ['#fde047', '#ffffff', '#a7f3d0', '#c4b5fd', '#fb7185'];
      for (let d = 0; d < 7; d++) {
        const ang = Math.PI + ((d + 0.5) / 7) * Math.PI;
        const dx = centerX + Math.cos(ang) * half * 0.94;
        const dy = groundY + Math.sin(ang) * half * 0.94;
        ctx.fillStyle = dotColors[d % dotColors.length];
        ctx.beginPath();
        ctx.arc(dx, dy, Math.max(2.5, roadW * 0.036), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (type === 'candy_arch') {
      ctx.strokeStyle = '#ec4899';
      ctx.lineWidth = Math.max(3, roadW * 0.05);
      ctx.beginPath();
      ctx.arc(centerX, groundY, half * 0.98, Math.PI, 0);
      ctx.stroke();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = Math.max(2, roadW * 0.025);
      ctx.beginPath();
      ctx.arc(centerX, groundY, half * 0.91, Math.PI, 0);
      ctx.stroke();
    } else if (type === 'star_arch') {
      const hue = Math.floor((worldTime * 180) % 360);
      ctx.strokeStyle = 'hsl(' + hue + ', 95%, 65%)';
      ctx.lineWidth = Math.max(3, roadW * 0.05);
      ctx.beginPath();
      ctx.arc(centerX, groundY, half * 0.98, Math.PI, 0);
      ctx.stroke();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = Math.max(2, roadW * 0.022);
      ctx.beginPath();
      ctx.arc(centerX, groundY, half * 0.91, Math.PI, 0);
      ctx.stroke();
    } else if (type === 'gold_arch') {
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = Math.max(3.5, roadW * 0.055);
      ctx.beginPath();
      ctx.arc(centerX, groundY, half * 0.98, Math.PI, 0);
      ctx.stroke();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = Math.max(2, roadW * 0.024);
      ctx.beginPath();
      ctx.arc(centerX, groundY, half * 0.91, Math.PI, 0);
      ctx.stroke();
    } else {
      const col = type === 'neon_arch' ? '#ec4899' : '#38bdf8';
      ctx.strokeStyle = col;
      ctx.lineWidth = Math.max(3, roadW * 0.045);
      ctx.beginPath();
      ctx.arc(centerX, groundY, half * 0.98, Math.PI, 0);
      ctx.stroke();
      if (type === 'neon_arch') {
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = Math.max(2, roadW * 0.02);
        ctx.beginPath();
        ctx.arc(centerX, groundY, half * 0.92, Math.PI, 0);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  function renderRace() {
    const view = resizeCanvasToDisplay(el.raceCanvas, window.innerWidth, window.innerHeight);
    const ctx = view.ctx;
    const fullW = view.width;
    const fullH = view.height;
    if (player2) {
      const halfW = Math.floor(fullW / 2);
      renderViewport(ctx, 0, 0, halfW, fullH, player);
      renderViewport(ctx, halfW, 0, fullW - halfW, fullH, player2);
    } else {
      renderViewport(ctx, 0, 0, fullW, fullH, player);
    }
    renderMinimap();
  }

  function renderViewport(ctx, vpX, vpY, width, height, viewPlayer) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(vpX, vpY, width, height);
    ctx.clip();
    ctx.translate(vpX, vpY);
    const theme = course.theme;

    drawBackground(ctx, width, height, theme);

    const baseSeg = findSegment(viewPlayer.z);
    const basePercent = (viewPlayer.z % course.segLen) / course.segLen;
    const camY = CAMERA_HEIGHT + (baseSeg.p1.world.y + (baseSeg.p2.world.y - baseSeg.p1.world.y) * basePercent);
    const camX = viewPlayer.x * course.roadWidth * 0.92;
    const playerZ = viewPlayer.z;
    const nSeg = course.segments.length;

    let maxY = height;
    let dx = -(baseSeg.curve * basePercent);
    let x = 0;

    // Forward pass: project & draw road strips
    const drawQueue = [];
    for (let n = 0; n < DRAW_DISTANCE; n++) {
      const segIdx = (baseSeg.index + n) % nSeg;
      const seg = course.segments[segIdx];
      const looped = segIdx < baseSeg.index;
      const camZ = playerZ - (looped ? course.trackLength : 0);

      project(seg.p1, camX - x, camY, camZ, width, height, course.roadWidth);
      project(seg.p2, camX - x - dx, camY, camZ, width, height, course.roadWidth);

      x += dx;
      dx += seg.curve;
      seg.clip = maxY;

      if (seg.p1.camera.z <= 1 || seg.p2.screen.y >= seg.p1.screen.y || seg.p2.screen.y >= maxY) {
        continue;
      }

      const alt = Math.floor(seg.index / course.rumbleLength) % 2 === 0;
      const grassCol = alt ? theme.grassLight : theme.grassDark;
      const roadCol = theme.isRainbow
        ? 'hsl(' + Math.floor((seg.index * 14 + worldTime * 110) % 360) + ', 85%, 52%)'
        : (alt ? theme.roadLight : theme.roadDark);
      const rumbleCol = alt ? theme.rumbleLight : theme.rumbleDark;

      const y1 = seg.p1.screen.y;
      const y2 = seg.p2.screen.y;
      const x1 = seg.p1.screen.x;
      const x2 = seg.p2.screen.x;
      const w1 = seg.p1.screen.w;
      const w2 = seg.p2.screen.w;

      // Ground
      ctx.fillStyle = grassCol;
      ctx.fillRect(0, y2, width, y1 - y2 + 1);

      // Curbs / Rumble strips
      const r1 = w1 * 1.15;
      const r2 = w2 * 1.15;
      drawPolygon(ctx, x1 - r1, y1, x1 + r1, y1, x2 + r2, y2, x2 - r2, y2, rumbleCol);

      // Road asphalt
      drawPolygon(ctx, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, roadCol);

      // Neon edge line for night course
      if (theme.curbGlow) {
        drawPolygon(ctx, x1 - w1, y1, x1 - w1 * 0.96, y1, x2 - w2 * 0.96, y2, x2 - w2, y2, theme.curbGlow);
        drawPolygon(ctx, x1 + w1 * 0.96, y1, x1 + w1, y1, x2 + w2, y2, x2 + w2 * 0.96, y2, theme.curbGlow);
      }

      // Start / Finish checkered stripe
      if (seg.index === 0 || seg.index === 1) {
        const checks = 10;
        for (let c = 0; c < checks; c++) {
          const t1 = -1 + (c * 2) / checks;
          const t2 = -1 + ((c + 1) * 2) / checks;
          const isDark = (c + seg.index) % 2 === 0;
          drawPolygon(
            ctx,
            x1 + w1 * t1, y1,
            x1 + w1 * t2, y1,
            x2 + w2 * t2, y2,
            x2 + w2 * t1, y2,
            isDark ? '#0f172a' : '#ffffff'
          );
        }
      } else if (alt) {
        // Dashed center lane lines
        const l1 = w1 * 0.032;
        const l2 = w2 * 0.032;
        drawPolygon(ctx, x1 - l1, y1, x1 + l1, y1, x2 + l2, y2, x2 - l2, y2, theme.laneColor);
      }

      // Animated rainbow dash pads on road surface
      for (let d = 0; d < seg.dashPads.length; d++) {
        const off = seg.dashPads[d].offset;
        const pw1 = w1 * 0.24;
        const pw2 = w2 * 0.24;
        const px1 = x1 + w1 * off;
        const px2 = x2 + w2 * off;
        const hue = Math.floor((worldTime * 340 + d * 80) % 360);
        drawPolygon(
          ctx,
          px1 - pw1, y1,
          px1 + pw1, y1,
          px2 + pw2, y2,
          px2 - pw2, y2,
          'hsl(' + hue + ', 95%, 56%)'
        );
        // White forward chevron
        const cw1 = pw1 * 0.5;
        drawPolygon(
          ctx,
          px1 - cw1, y1,
          px1 + cw1, y1,
          px2, y2,
          px2, y2,
          '#ffffff'
        );
      }

      drawQueue.push({ seg: seg, n: n });
      maxY = y2;
    }

    // Group dynamic entities by segment index
    const rivalsBySeg = {};
    for (let i = 0; i < racers.length; i++) {
      const r = racers[i];
      if (r.id === viewPlayer.id) continue;
      const idx = findSegment(r.z).index;
      if (!rivalsBySeg[idx]) rivalsBySeg[idx] = [];
      rivalsBySeg[idx].push(r);
    }
    const bananasBySeg = {};
    for (let i = 0; i < bananas.length; i++) {
      const b = bananas[i];
      const idx = findSegment(b.z).index;
      if (!bananasBySeg[idx]) bananasBySeg[idx] = [];
      bananasBySeg[idx].push(b);
    }
    const rocketsBySeg = {};
    for (let i = 0; i < rockets.length; i++) {
      const rk = rockets[i];
      const idx = findSegment(rk.z).index;
      if (!rocketsBySeg[idx]) rocketsBySeg[idx] = [];
      rocketsBySeg[idx].push(rk);
    }

    // Back-to-front pass: sprites, coins, item boxes, hazards, rivals
    const wScale = 1900 / course.roadWidth;
    for (let q = drawQueue.length - 1; q >= 0; q--) {
      const seg = drawQueue[q].seg;
      const s = seg.p1.screen;
      const clipY = seg.clip;

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, width, clipY);
      ctx.clip();

      // Roadside props & arches
      for (let i = 0; i < seg.sprites.length; i++) {
        const sp = seg.sprites[i];
        if (sp.type === 'arch' || sp.type === 'arch_small' || sp.type === 'neon_arch' || sp.type === 'candy_arch' || sp.type === 'star_arch' || sp.type === 'gold_arch' || sp.type === 'pushu_arch' || sp.type === 'fn_arch' || sp.type === 'xmas_arch') {
          drawArch(ctx, s.x, s.y, s.w, sp.type);
        } else {
          const sx = s.x + sp.offset * s.w;
          drawRoadsideSprite(ctx, sp.type, sx, s.y, sp.scale * (s.w * wScale / 320), 280);
        }
      }

      // On-track obstacles (oil slicks, traffic cones, boulders)
      if (seg.obstacles && seg.obstacles.length) {
        for (let i = 0; i < seg.obstacles.length; i++) {
          const ob = seg.obstacles[i];
          const ox = s.x + ob.x * s.w;
          const size = Math.max(5, s.w * wScale * 0.16);
          if (ob.type === 'oil') {
            ctx.fillStyle = '#0f172a';
            ctx.beginPath();
            ctx.ellipse(ox, s.y - size * 0.12, size * 1.25, Math.max(2, size * 0.34), 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'rgba(168, 85, 247, 0.55)';
            ctx.beginPath();
            ctx.ellipse(ox - size * 0.28, s.y - size * 0.16, size * 0.55, Math.max(1.5, size * 0.15), -0.15, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'rgba(34, 211, 238, 0.45)';
            ctx.beginPath();
            ctx.ellipse(ox + size * 0.32, s.y - size * 0.08, size * 0.4, Math.max(1.2, size * 0.12), 0.1, 0, Math.PI * 2);
            ctx.fill();
          } else if (ob.type === 'cone') {
            // Shadow
            ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
            ctx.beginPath();
            ctx.ellipse(ox, s.y + 1, size * 0.65, Math.max(2, size * 0.18), 0, 0, Math.PI * 2);
            ctx.fill();
            // Base
            ctx.fillStyle = '#ea580c';
            ctx.fillRect(ox - size * 0.55, s.y - size * 0.18, size * 1.1, size * 0.2);
            // Cone body
            ctx.fillStyle = '#f97316';
            ctx.beginPath();
            ctx.moveTo(ox - size * 0.44, s.y - size * 0.14);
            ctx.lineTo(ox - size * 0.12, s.y - size * 1.22);
            ctx.lineTo(ox + size * 0.12, s.y - size * 1.22);
            ctx.lineTo(ox + size * 0.44, s.y - size * 0.14);
            ctx.closePath();
            ctx.fill();
            // White reflective stripe
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.moveTo(ox - size * 0.32, s.y - size * 0.52);
            ctx.lineTo(ox - size * 0.22, s.y - size * 0.82);
            ctx.lineTo(ox + size * 0.22, s.y - size * 0.82);
            ctx.lineTo(ox + size * 0.32, s.y - size * 0.52);
            ctx.closePath();
            ctx.fill();
          } else if (ob.type === 'rock') {
            // Shadow
            ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
            ctx.beginPath();
            ctx.ellipse(ox, s.y + 1, size * 0.9, Math.max(2, size * 0.22), 0, 0, Math.PI * 2);
            ctx.fill();
            // Boulder body
            ctx.fillStyle = '#44403c';
            ctx.beginPath();
            ctx.moveTo(ox - size * 0.82, s.y);
            ctx.lineTo(ox - size * 0.65, s.y - size * 0.78);
            ctx.lineTo(ox - size * 0.12, s.y - size * 1.12);
            ctx.lineTo(ox + size * 0.56, s.y - size * 0.86);
            ctx.lineTo(ox + size * 0.84, s.y);
            ctx.closePath();
            ctx.fill();
            // Highlight face
            ctx.fillStyle = '#78716c';
            ctx.beginPath();
            ctx.moveTo(ox - size * 0.65, s.y - size * 0.78);
            ctx.lineTo(ox - size * 0.12, s.y - size * 1.12);
            ctx.lineTo(ox + size * 0.14, s.y - size * 0.42);
            ctx.lineTo(ox - size * 0.42, s.y - size * 0.24);
            ctx.closePath();
            ctx.fill();
            // Magma crack glow
            ctx.strokeStyle = '#f97316';
            ctx.lineWidth = Math.max(1.2, size * 0.08);
            ctx.beginPath();
            ctx.moveTo(ox - size * 0.22, s.y - size * 0.75);
            ctx.lineTo(ox + size * 0.05, s.y - size * 0.48);
            ctx.lineTo(ox - size * 0.08, s.y - size * 0.18);
            ctx.stroke();
          }
        }
      }

      // Coins
      for (let i = 0; i < seg.coins.length; i++) {
        const c = seg.coins[i];
        if (!c.active) continue;
        const cx = s.x + c.x * s.w;
        const size = Math.max(4, s.w * 0.085);
        const bob = Math.sin(worldTime * 5 + seg.index * 0.3) * size * 0.25;
        const spinW = Math.max(0.28, Math.abs(Math.cos(worldTime * 4 + i))) * size;
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = Math.max(1, size * 0.14);
        ctx.beginPath();
        ctx.ellipse(cx, s.y - size * 1.2 + bob, spinW, size, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Item boxes
      for (let i = 0; i < seg.itemBoxes.length; i++) {
        const b = seg.itemBoxes[i];
        if (!b.active) continue;
        const bx = s.x + b.x * s.w;
        const size = Math.max(6, s.w * 0.17);
        const bob = Math.sin(worldTime * 4 + i * 1.3) * size * 0.18;
        const hue = Math.floor((worldTime * 180 + i * 90) % 360);
        ctx.save();
        ctx.translate(bx, s.y - size * 0.9 + bob);
        ctx.rotate(Math.sin(worldTime * 2.8 + i) * 0.14);
        ctx.fillStyle = 'hsla(' + hue + ', 92%, 62%, 0.9)';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(1.5, size * 0.1);
        ctx.fillRect(-size / 2, -size / 2, size, size);
        ctx.strokeRect(-size / 2, -size / 2, size, size);
        if (size > 14) {
          ctx.fillStyle = '#ffffff';
          ctx.font = '900 ' + Math.round(size * 0.65) + 'px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('?', 0, 2);
        }
        ctx.restore();
      }

      // Bananas
      const segBananas = bananasBySeg[seg.index];
      if (segBananas) {
        segBananas.forEach(b => {
          const bx = s.x + b.x * s.w;
          const size = Math.max(8, s.w * 0.16);
          ctx.font = Math.round(size * 1.3) + 'px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'bottom';
          ctx.fillText('🍌', bx, s.y + 4);
        });
      }

      // Rockets
      const segRockets = rocketsBySeg[seg.index];
      if (segRockets) {
        segRockets.forEach(rk => {
          const rx = s.x + rk.x * s.w;
          const size = Math.max(10, s.w * 0.22);
          ctx.font = Math.round(size * 1.25) + 'px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'bottom';
          ctx.fillText('🚀', rx, s.y - 2);
        });
      }

      // Rival cars
      const segRivals = rivalsBySeg[seg.index];
      if (segRivals) {
        segRivals.forEach(r => {
          const rx = s.x + r.x * s.w;
          const carW = Math.max(12, s.w * wScale * 0.48);
          CAR.drawRearCar(ctx, rx, s.y, carW, {
            model: r.model,
            color: r.color,
            subColor: r.subColor,
            decal: r.decal,
            wheelColor: r.wheelColor,
            number: r.number,
            steer: r.steer,
            boosting: r.boostTimer > 0,
            starMode: r.starTimer > 0,
            spinTimer: r.spinTimer,
            speedRatio: r.speed / r.maxSpeed,
            upgrades: r.upgrades,
            evolution: r.evolution || 1,
            time: worldTime
          });

          // Floating rival name tag when reasonably close
          if (carW > 38) {
            const tagY = s.y - carW * 0.56;
            const label = r.emoji + ' ' + r.name;
            ctx.font = '800 ' + Math.max(10, Math.round(carW * 0.12)) + 'px sans-serif';
            const tw = ctx.measureText(label).width + 12;
            const th = Math.max(15, Math.round(carW * 0.18));
            ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
            ctx.beginPath();
            ctx.roundRect ? ctx.roundRect(rx - tw / 2, tagY - th, tw, th, 8) : ctx.rect(rx - tw / 2, tagY - th, tw, th);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(label, rx, tagY - th / 2 + 1);
          }
        });
      }

      ctx.restore();
    }

    // Foreground Player Car
    const bounce = 0;
    const playerW = Math.min(240, Math.max(100, Math.min(width * 0.30, height * 0.23)));
    const playerX = width * 0.5 + viewPlayer.steer * (width < 640 ? 9 : 14);
    const isPortraitPhone = width <= 640 && height > width && !player2;
    const playerY = height - (isPortraitPhone ? Math.max(112, height * 0.14) : Math.max(38, height * 0.065)) + bounce;

    CAR.drawRearCar(ctx, playerX, playerY, playerW, {
      model: viewPlayer.model,
      color: viewPlayer.color,
      subColor: viewPlayer.subColor,
      decal: viewPlayer.decal,
      wheelColor: viewPlayer.wheelColor,
      number: viewPlayer.number,
      steer: viewPlayer.steer,
      braking: viewPlayer.braking,
      boosting: viewPlayer.boostTimer > 0,
      starMode: viewPlayer.starTimer > 0,
      spinTimer: viewPlayer.spinTimer,
      speedRatio: viewPlayer.speed / viewPlayer.maxSpeed,
      upgrades: viewPlayer.upgrades,
      evolution: viewPlayer.evolution || 1,
      driftCharge: viewPlayer.driftCharge,
      time: worldTime
    });

    // Screen-edge speed lines during boost / star
    if (viewPlayer.boostTimer > 0 || viewPlayer.starTimer > 0) {
      ctx.save();
      ctx.strokeStyle = viewPlayer.starTimer > 0
        ? 'hsla(' + Math.floor((worldTime * 360) % 360) + ', 95%, 70%, 0.55)'
        : 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2 + Math.sin(worldTime * 18 + i) * 0.08;
        const rIn = Math.min(width, height) * (0.38 + (Math.sin(worldTime * 22 + i * 3) + 1) * 0.06);
        const rOut = Math.max(width, height) * 0.72;
        ctx.beginPath();
        ctx.moveTo(width / 2 + Math.cos(ang) * rIn, height / 2 + Math.sin(ang) * rIn);
        ctx.lineTo(width / 2 + Math.cos(ang) * rOut, height / 2 + Math.sin(ang) * rOut);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  function renderMinimap() {
    const canvas = el.minimapCanvas;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const pts = course.minimapPoints;
    if (!pts || pts.length === 0) return;

    // Track outline
    ctx.strokeStyle = 'rgba(255,255,255,0.82)';
    ctx.lineWidth = 6;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    pts.forEach((p, i) => {
      if (i === 0) ctx.moveTo(p.x * w, p.y * h);
      else ctx.lineTo(p.x * w, p.y * h);
    });
    ctx.closePath();
    ctx.stroke();

    // Start mark
    const sp = pts[0];
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(sp.x * w, sp.y * h, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Rivals
    const nSeg = course.segments.length;
    racers.forEach(r => {
      if (r.isPlayer || r.isPlayer2) return;
      const idx = wrapIdx(r.z / course.segLen) % pts.length;
      const p = pts[idx];
      const col = CAR.getColorScheme(r.color);
      ctx.fillStyle = col.main;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(p.x * w, p.y * h, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Player 2 dot (highlighted in cyan on minimap)
    if (player2 && nSeg > 0) {
      const p2Idx = wrapIdx(player2.z / course.segLen) % pts.length;
      const p2p = pts[p2Idx];
      const p2Col = CAR.getColorScheme(player2.color);
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(p2p.x * w, p2p.y * h, 7.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = p2Col.main;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(p2p.x * w, p2p.y * h, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Player dot (highlighted on top)
    if (player && nSeg > 0) {
      const pIdx = wrapIdx(player.z / course.segLen) % pts.length;
      const pp = pts[pIdx];
      const pCol = CAR.getColorScheme(player.color);
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(pp.x * w, pp.y * h, 7.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pCol.main;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(pp.x * w, pp.y * h, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  function raceLoop(ts) {
    if (raceState === 'idle') {
      raceRaf = null;
      return;
    }
    const dt = raceLastTs ? Math.min(0.05, (ts - raceLastTs) / 1000) : 0.016;
    raceLastTs = ts;

    if (raceState !== 'paused') {
      updateRace(dt);
      renderRace();
    }
    raceRaf = requestAnimationFrame(raceLoop);
  }

  // ===== Event Wiring =====
  el.muteBtnSetup.addEventListener('click', toggleMute);
  el.muteBtnRace.addEventListener('click', toggleMute);

  el.revBtn.addEventListener('click', () => {
    garageRevTimer = 0.95;
    SOUND.playRev();
  });

  if (el.evolveBtn) {
    el.evolveBtn.addEventListener('click', () => {
      if ((prefs.evolution || 1) >= 3) return;
      prefs.evolution = (prefs.evolution || 1) + 1;
      savePrefs();
      garageEvoFlash = 1.0;
      garageRevTimer = 1.1;
      SOUND.playEvolve(prefs.evolution);
      updateGarageUI();
    });
  }

  if (el.maxUpgradesBtn) {
    el.maxUpgradesBtn.addEventListener('click', () => {
      prefs.upgrades = { engine: 3, tires: 3, nitro: 3 };
      savePrefs();
      garageRevTimer = 1.0;
      SOUND.playItemGet();
      SOUND.playRev();
      updateGarageUI();
    });
  }

  if (el.modeSelector) {
    el.modeSelector.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-mode]');
      if (!btn) return;
      SOUND.playClick();
      prefs.twoPlayer = btn.getAttribute('data-mode') === '2';
      savePrefs();
      renderGarageSelectors();
    });
  }

  el.lapSelector.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-laps]');
    if (!btn) return;
    SOUND.playClick();
    prefs.laps = Number(btn.getAttribute('data-laps'));
    savePrefs();
    renderGarageSelectors();
  });

  el.autoAccelToggle.addEventListener('change', () => {
    SOUND.playClick();
    prefs.autoAccel = el.autoAccelToggle.checked;
    savePrefs();
  });

  if (el.smartSteerToggle) {
    el.smartSteerToggle.addEventListener('change', () => {
      SOUND.playClick();
      prefs.smartSteer = el.smartSteerToggle.checked;
      savePrefs();
    });
  }

  el.hudItemSlot.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    SOUND.unlock();
    usePlayerItem();
  });

  el.startRaceBtn.addEventListener('click', startRace);
  el.pauseBtn.addEventListener('click', pauseRace);
  el.resumeBtn.addEventListener('click', resumeRace);
  el.restartRaceBtn.addEventListener('click', startRace);
  el.quitGarageBtn.addEventListener('click', quitToGarage);
  el.retryRaceBtn.addEventListener('click', startRace);
  if (el.nextLevelBtn) {
    el.nextLevelBtn.addEventListener('click', () => {
      if (!course) return;
      const nextCourse = DATA.COURSES.find(c => c.level === course.level + 1);
      if (!nextCourse) return;
      SOUND.playClick();
      prefs.courseId = nextCourse.id;
      savePrefs();
      startRace();
    });
  }
  el.backGarageBtn.addEventListener('click', quitToGarage);

  bindTouchHold(el.btnLeft, 'left');
  bindTouchHold(el.btnRight, 'right');
  bindTouchHold(el.btnBrake, 'brake');
  bindTouchHold(el.btnAccel, 'accel');
  el.btnItem.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    SOUND.unlock();
    usePlayerItem();
  });

  window.addEventListener('keydown', (e) => {
    const code = e.code;
    const isGameKey = code === 'ArrowUp' || code === 'ArrowDown' || code === 'ArrowLeft' || code === 'ArrowRight' || code === 'Space';
    if (isGameKey && el.raceScreen.classList.contains('active')) {
      e.preventDefault();
    }

    if (prefs.twoPlayer) {
      if (code === 'KeyA') keys.left = true;
      if (code === 'KeyD') keys.right = true;
      if (code === 'KeyW') keys.up = true;
      if (code === 'KeyS') keys.down = true;
      if (code === 'ArrowLeft') keys2.left = true;
      if (code === 'ArrowRight') keys2.right = true;
      if (code === 'ArrowUp') keys2.up = true;
      if (code === 'ArrowDown') keys2.down = true;
    } else {
      if (code === 'ArrowLeft' || code === 'KeyA') keys.left = true;
      if (code === 'ArrowRight' || code === 'KeyD') keys.right = true;
      if (code === 'ArrowUp' || code === 'KeyW') keys.up = true;
      if (code === 'ArrowDown' || code === 'KeyS') keys.down = true;
    }

    if (el.raceScreen.classList.contains('active')) {
      if (prefs.twoPlayer) {
        if (code === 'Space' || code === 'KeyE' || code === 'KeyZ') {
          usePlayerItem();
        } else if (code === 'Enter' || code === 'ShiftRight' || code === 'Slash') {
          usePlayer2Item();
        } else if (code === 'Escape' || code === 'KeyP') {
          if (raceState === 'paused') resumeRace();
          else pauseRace();
        }
      } else {
        if (code === 'Space' || code === 'Enter' || code === 'KeyZ') {
          usePlayerItem();
        } else if (code === 'Escape' || code === 'KeyP') {
          if (raceState === 'paused') resumeRace();
          else pauseRace();
        }
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    const code = e.code;
    if (prefs.twoPlayer) {
      if (code === 'KeyA') keys.left = false;
      if (code === 'KeyD') keys.right = false;
      if (code === 'KeyW') keys.up = false;
      if (code === 'KeyS') keys.down = false;
      if (code === 'ArrowLeft') keys2.left = false;
      if (code === 'ArrowRight') keys2.right = false;
      if (code === 'ArrowUp') keys2.up = false;
      if (code === 'ArrowDown') keys2.down = false;
    } else {
      if (code === 'ArrowLeft' || code === 'KeyA') keys.left = false;
      if (code === 'ArrowRight' || code === 'KeyD') keys.right = false;
      if (code === 'ArrowUp' || code === 'KeyW') keys.up = false;
      if (code === 'ArrowDown' || code === 'KeyS') keys.down = false;
    }
  });

  window.addEventListener('blur', () => {
    keys.left = keys.right = keys.up = keys.down = false;
    keys2.left = keys2.right = keys2.up = keys2.down = false;
    resetTouchInputs();
  });

  // ===== Boot =====
  updateMuteUI();
  updateGarageUI();
  showScreen('setup');
  startGarageLoop();
})();
