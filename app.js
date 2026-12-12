// Google Flow Director — 인터랙티브 상태 관리, 뷰파인더 프리뷰, 타임라인 빌더

(function () {
  const state = {
    mode: 'frames',
    subject:
      'A barista in a dark linen apron slowly pouring hot water from a gooseneck kettle over freshly ground coffee in a glass dripper',
    genre: 'cafe',
    shot: 'wide',
    camera: 'dolly-in',
    lighting: 'warm-rain',
    audio: 'cafe-rain',
    stitch: 'wide-to-macro',
    aspect: '16-9',
    img: './assets/images/scene-cafe-1.jpg',
    motionPlaying: false,
    activeShowcaseId: 'cafe',
    timeline: []
  };

  // DOM 캐시
  const els = {
    modeChips: document.getElementById('modeChips'),
    modeGuideBox: document.getElementById('modeGuideBox'),
    categoryContainer: document.getElementById('categoryContainer'),
    subjectInput: document.getElementById('subjectInput'),
    vfStage: document.getElementById('vfStage'),
    vfImage: document.getElementById('vfImage'),
    vfModeLabel: document.getElementById('vfModeLabel'),
    vfCameraLabel: document.getElementById('vfCameraLabel'),
    vfShotBadge: document.getElementById('vfShotBadge'),
    vfLightBadge: document.getElementById('vfLightBadge'),
    btnToggleMotion: document.getElementById('btnToggleMotion'),
    imageUploadInput: document.getElementById('imageUploadInput'),
    outputPromptEn: document.getElementById('outputPromptEn'),
    outputPromptKo: document.getElementById('outputPromptKo'),
    promptWordCount: document.getElementById('promptWordCount'),
    continuityTipBox: document.getElementById('continuityTipBox'),
    btnCopyPrompt: document.getElementById('btnCopyPrompt'),
    btnAddToTimeline: document.getElementById('btnAddToTimeline'),
    btnRandomize: document.getElementById('btnRandomize'),
    showcaseTabs: document.getElementById('showcaseTabs'),
    showcaseContent: document.getElementById('showcaseContent'),
    timelineTrack: document.getElementById('timelineTrack'),
    timelineCount: document.getElementById('timelineCount'),
    btnCopyAllTimeline: document.getElementById('btnCopyAllTimeline'),
    btnClearTimeline: document.getElementById('btnClearTimeline'),
    toast: document.getElementById('toast')
  };

  function findOption(catKey, id) {
    const cat = DIRECTOR_CATEGORIES.find((c) => c.key === catKey);
    if (!cat) return null;
    return cat.options.find((o) => o.id === id) || cat.options[0];
  }

  function findMode(id) {
    return FLOW_MODES.find((m) => m.id === id) || FLOW_MODES[0];
  }

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => {
      els.toast.classList.remove('show');
    }, 2200);
  }

  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg || '클립보드에 복사되었습니다!');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast(successMsg || '클립보드에 복사되었습니다!');
    }
  }

  function buildPromptFromState(s) {
    const mode = findMode(s.mode);
    const genre = findOption('genre', s.genre);
    const shot = findOption('shot', s.shot);
    const camera = findOption('camera', s.camera);
    const lighting = findOption('lighting', s.lighting);
    const audio = findOption('audio', s.audio);
    const stitch = findOption('stitch', s.stitch);

    const subjectClean = (s.subject || 'A cinematic subject performing a subtle natural action').trim().replace(/\.$/, '');

    const en = [
      `${shot.en}, ${camera.en}.`,
      `${subjectClean}.`,
      `${genre.en}, ${lighting.en}.`,
      `${stitch.en}`,
      `${audio.en}.`
    ].join(' ');

    const ko = `[${mode.ko}] ${shot.ko} 구도로 "${camera.ko}" 움직임을 주며, ${genre.ko} 톤과 ${lighting.ko} 조명을 적용합니다. (${audio.ko} / ${stitch.ko})`;

    return { en, ko, mode, genre, shot, camera, lighting, audio, stitch };
  }

  // 렌더링: 제작 모드 칩
  function renderModes() {
    els.modeChips.innerHTML = FLOW_MODES.map(
      (m) => `
      <button type="button" class="chip ${state.mode === m.id ? 'active' : ''}" data-mode="${m.id}">
        <span class="chip-ko">${m.ko}</span>
        <span class="chip-en">${m.en}</span>
      </button>
    `
    ).join('');

    const cur = findMode(state.mode);
    els.modeGuideBox.innerHTML = `<strong>${cur.en} (${cur.ko})</strong> — ${cur.guide}`;
  }

  // 렌더링: 6대 카테고리 칩
  function renderCategories() {
    els.categoryContainer.innerHTML = DIRECTOR_CATEGORIES.map((cat) => {
      const chipsHtml = cat.options
        .map(
          (opt) => `
        <button type="button" class="chip ${state[cat.key] === opt.id ? 'active' : ''}" data-cat="${cat.key}" data-id="${opt.id}">
          <span class="chip-ko">${opt.ko}</span>
          <span class="chip-en">${opt.id}</span>
        </button>
      `
        )
        .join('');

      return `
        <div class="category-block">
          <div class="cat-title-row">
            <span class="cat-step">${cat.step}</span>
            <h3>${cat.title}</h3>
          </div>
          <p class="cat-desc">${cat.desc}</p>
          <div class="chip-grid">${chipsHtml}</div>
        </div>
      `;
    }).join('');
  }

  // 렌더링: 뷰파인더 & 프롬프트 출력
  function renderOutput() {
    const built = buildPromptFromState(state);

    els.vfModeLabel.textContent = built.mode.en.toUpperCase();
    els.vfCameraLabel.textContent = built.camera.ko;
    els.vfShotBadge.textContent = built.shot.en;
    els.vfLightBadge.textContent = built.lighting.ko;

    els.vfStage.className = `vf-stage aspect-${state.aspect}`;
    els.vfImage.src = state.img;

    // 카메라 모션 클래스 갱신
    els.vfImage.className = 'vf-image';
    if (state.motionPlaying && built.camera.anim) {
      els.vfImage.classList.add(built.camera.anim);
      els.btnToggleMotion.textContent = '⏸ 모션 미리보기 정지';
    } else {
      els.btnToggleMotion.textContent = '▶ 카메라 무빙 미리보기';
    }

    // 프롬프트 텍스트
    els.outputPromptEn.textContent = built.en;
    els.outputPromptKo.textContent = built.ko;
    els.continuityTipBox.textContent = built.stitch.tip;

    const words = built.en.split(/\s+/).filter(Boolean).length;
    els.promptWordCount.textContent = `${words} words`;

    // 썸네일 active 동기화
    document.querySelectorAll('.thumb-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.img === state.img);
    });
  }

  // 렌더링: 실전 3종 쇼케이스
  function renderShowcase() {
    els.showcaseTabs.innerHTML = SHOWCASE_SCENARIOS.map(
      (sc) => `
      <button type="button" class="tab-btn ${state.activeShowcaseId === sc.id ? 'active' : ''}" data-showcase="${sc.id}">
        ${sc.title}
      </button>
    `
    ).join('');

    const current = SHOWCASE_SCENARIOS.find((s) => s.id === state.activeShowcaseId) || SHOWCASE_SCENARIOS[0];
    const cardsHtml = current.scenes
      .map((scene, idx) => {
        const built = buildPromptFromState(scene.preset);
        return `
        <article class="scene-card">
          <div class="scene-card-media">
            <img src="${scene.img}" alt="${scene.title}" loading="lazy" />
            <span class="scene-badge-top">${scene.label}</span>
          </div>
          <div class="scene-card-body">
            <h3>${scene.title}</h3>
            <p class="scene-card-desc">${scene.desc}</p>
            <div class="scene-stitch-pill">${scene.stitchNote}</div>
            <pre class="scene-card-code">${built.en}</pre>
            <div class="scene-card-actions">
              <button type="button" class="btn btn-amber btn-sm" data-load-scene="${current.id}:${idx}">
                🎛 빌더에 불러오기
              </button>
              <button type="button" class="btn btn-outline btn-sm" data-copy-scene="${current.id}:${idx}">
                📋 프롬프트 복사
              </button>
            </div>
          </div>
        </article>
      `;
      })
      .join('');

    els.showcaseContent.innerHTML = `
      <p style="margin: 0 0 18px; color: var(--text-muted); font-size: 0.92rem;">${current.summary}</p>
      <div class="showcase-flow-grid">${cardsHtml}</div>
    `;
  }

  // 렌더링: 멀티-씬 이어붙이기 타임라인
  function renderTimeline() {
    els.timelineCount.textContent = String(state.timeline.length);

    if (state.timeline.length === 0) {
      els.timelineTrack.innerHTML = `
        <div class="timeline-empty">
          아직 추가된 씬이 없습니다. 위 빌더에서 장면을 조합한 뒤 <strong>[＋ 타임라인 씬으로 추가]</strong>를 누르거나,
          예시 프리셋을 불러와 나만의 16~24초 멀티-씬 스토리보드를 만들어 보세요.
        </div>
      `;
      return;
    }

    els.timelineTrack.innerHTML = state.timeline
      .map(
        (item, idx) => `
      <article class="tl-item">
        <div class="tl-head">
          <span class="tl-num">SCENE ${idx + 1} · ${item.modeEn}</span>
          <button type="button" class="btn btn-ghost btn-sm" data-remove-tl="${idx}">✕ 삭제</button>
        </div>
        <img src="${item.img}" alt="Scene ${idx + 1}" class="tl-thumb" />
        <div style="font-size: 0.82rem; color: #cbd5e1;">
          <strong>${item.shotKo}</strong> · ${item.cameraKo} · ${item.stitchKo}
        </div>
        <div class="tl-prompt">${item.promptEn}</div>
      </article>
    `
      )
      .join('');
  }

  function applyPreset(presetObj, autoPlay = true) {
    Object.assign(state, presetObj);
    els.subjectInput.value = state.subject;
    state.motionPlaying = autoPlay;
    renderModes();
    renderCategories();
    renderOutput();
  }

  function loadScenarioToTimeline(scenarioId) {
    const sc = SHOWCASE_SCENARIOS.find((s) => s.id === scenarioId);
    if (!sc) return;
    applyPreset(sc.scenes[0].preset, true);
    state.timeline = sc.scenes.map((scene) => {
      const built = buildPromptFromState(scene.preset);
      return {
        modeEn: built.mode.en,
        shotKo: built.shot.ko,
        cameraKo: built.camera.ko,
        stitchKo: built.stitch.ko,
        promptEn: built.en,
        img: scene.img
      };
    });
    renderTimeline();
    showToast(`${sc.title.split(':')[0]} 프리셋 & 2컷 타임라인 세팅 완료!`);
  }

  // 이벤트 바인딩
  els.modeChips.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-mode]');
    if (!btn) return;
    state.mode = btn.dataset.mode;
    renderModes();
    renderOutput();
  });

  els.categoryContainer.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    const { cat, id } = btn.dataset;
    state[cat] = id;
    if (cat === 'camera') {
      state.motionPlaying = true;
    }
    renderCategories();
    renderOutput();
  });

  els.subjectInput.addEventListener('input', (e) => {
    state.subject = e.target.value;
    renderOutput();
  });

  // 화면 비율
  document.querySelectorAll('.aspect-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.aspect-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.aspect = btn.dataset.aspect;
      renderOutput();
    });
  });

  // 모션 재생 토글
  els.btnToggleMotion.addEventListener('click', () => {
    state.motionPlaying = !state.motionPlaying;
    renderOutput();
  });

  // 예시 썸네일 클릭
  document.querySelectorAll('.thumb-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.img = btn.dataset.img;
      renderOutput();
    });
  });

  // 사용자 사진 직접 업로드
  els.imageUploadInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      state.img = reader.result;
      state.motionPlaying = true;
      renderOutput();
      showToast('내 사진이 뷰파인더에 올라갔습니다! 카메라 무빙을 확인해 보세요.');
    };
    reader.readAsDataURL(file);
  });

  // 프롬프트 복사
  els.btnCopyPrompt.addEventListener('click', () => {
    const built = buildPromptFromState(state);
    copyText(built.en, 'Google Flow 영문 프롬프트 복사 완료!');
  });

  // 타임라인 추가
  els.btnAddToTimeline.addEventListener('click', () => {
    const built = buildPromptFromState(state);
    state.timeline.push({
      modeEn: built.mode.en,
      shotKo: built.shot.ko,
      cameraKo: built.camera.ko,
      stitchKo: built.stitch.ko,
      promptEn: built.en,
      img: state.img
    });
    renderTimeline();
    showToast(`Scene ${state.timeline.length}이 타임라인에 추가되었습니다!`);
  });

  // 랜덤 조합
  els.btnRandomize.addEventListener('click', () => {
    DIRECTOR_CATEGORIES.forEach((cat) => {
      const rand = cat.options[Math.floor(Math.random() * cat.options.length)];
      state[cat.key] = rand.id;
    });
    state.motionPlaying = true;
    renderCategories();
    renderOutput();
    showToast('새로운 연출 조합이 적용되었습니다!');
  });

  // 상단 빠른 프리셋
  document.querySelectorAll('.preset-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      const p = pill.dataset.preset;
      if (p === 'reset') {
        state.timeline = [];
        applyPreset(SHOWCASE_SCENARIOS[0].scenes[0].preset, false);
        renderTimeline();
        showToast('초기 상태로 되돌렸습니다.');
        return;
      }
      state.activeShowcaseId = p;
      renderShowcase();
      loadScenarioToTimeline(p);
    });
  });

  // 쇼케이스 탭 & 버튼
  els.showcaseTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-showcase]');
    if (!btn) return;
    state.activeShowcaseId = btn.dataset.showcase;
    renderShowcase();
  });

  els.showcaseContent.addEventListener('click', (e) => {
    const loadBtn = e.target.closest('[data-load-scene]');
    if (loadBtn) {
      const [scId, idx] = loadBtn.dataset.loadScene.split(':');
      const sc = SHOWCASE_SCENARIOS.find((s) => s.id === scId);
      if (sc && sc.scenes[Number(idx)]) {
        applyPreset(sc.scenes[Number(idx)].preset, true);
        document.getElementById('builder').scrollIntoView({ behavior: 'smooth' });
        showToast(`${sc.scenes[Number(idx)].title} 연출을 빌더에 불러왔습니다!`);
      }
      return;
    }

    const copyBtn = e.target.closest('[data-copy-scene]');
    if (copyBtn) {
      const [scId, idx] = copyBtn.dataset.copyScene.split(':');
      const sc = SHOWCASE_SCENARIOS.find((s) => s.id === scId);
      if (sc && sc.scenes[Number(idx)]) {
        const built = buildPromptFromState(sc.scenes[Number(idx)].preset);
        copyText(built.en, '예시 씬 영문 프롬프트 복사 완료!');
      }
    }
  });

  // 타임라인 삭제 / 일괄 복사 / 비우기
  els.timelineTrack.addEventListener('click', (e) => {
    const delBtn = e.target.closest('[data-remove-tl]');
    if (!delBtn) return;
    state.timeline.splice(Number(delBtn.dataset.removeTl), 1);
    renderTimeline();
    showToast('씬이 타임라인에서 삭제되었습니다.');
  });

  els.btnCopyAllTimeline.addEventListener('click', () => {
    if (state.timeline.length === 0) {
      showToast('먼저 타임라인에 씬을 1개 이상 추가해 주세요.');
      return;
    }
    const script = state.timeline
      .map(
        (item, i) =>
          `=== SCENE ${i + 1} (${item.modeEn} | ${item.shotKo} · ${item.cameraKo}) ===\n${item.promptEn}`
      )
      .join('\n\n');
    copyText(script, `총 ${state.timeline.length}개 씬 전체 시퀀스 복사 완료!`);
  });

  els.btnClearTimeline.addEventListener('click', () => {
    state.timeline = [];
    renderTimeline();
    showToast('타임라인을 비웠습니다.');
  });

  // 초기 부팅: 기본 2컷 예시 타임라인 채워두기
  renderModes();
  renderCategories();
  renderOutput();
  renderShowcase();
  loadScenarioToTimeline('cafe');
})();
