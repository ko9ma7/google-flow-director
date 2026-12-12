// Google Flow Director — 연출 카테고리 & 실전 멀티-씬 데이터베이스

const FLOW_MODES = [
  {
    id: 'frames',
    ko: '시작·끝 사진 연결',
    en: 'Frames to Video',
    guide:
      '시작 사진(Start Frame)과 끝 사진(End Frame)을 넣고 그 사이를 자연스럽게 연결합니다. 짧은 8초 클립의 마지막 프레임을 다음 씬의 시작 사진으로 넣으면 16~24초 영상으로 매끄럽게 이어집니다.'
  },
  {
    id: 'ingredients',
    ko: '재료 합성 (캐릭터·소품 고정)',
    en: 'Ingredients to Video',
    guide:
      '캐릭터 + 제품/소품 + 배경 사진을 최대 3장까지 재료로 올려두고, 장면이 바뀌어도 인물 얼굴과 제품 디자인을 일정하게 유지할 때 최적입니다.'
  },
  {
    id: 'text',
    ko: '텍스트로 첫 컷 생성',
    en: 'Text to Video',
    guide:
      '아무 이미지 없이 첫 도입부 설정샷(Establishing Shot)을 뽑을 때 사용합니다. 첫 컷이 잘 나오면 마지막 프레임을 캡처해 다음 씬으로 이어붙이세요.'
  },
  {
    id: 'extend',
    ko: '클립 끝에서 자연 연장',
    en: 'SceneBuilder Extend',
    guide:
      '이미 뽑아둔 8초 영상의 흐름을 그대로 이어서 3~8초를 덧붙입니다. 프롬프트에는 배경 반복 설명 대신 "이후에 벌어질 새로운 동작"만 간결히 적으세요.'
  },
  {
    id: 'jumpto',
    ko: '장면 전환 · 매치컷',
    en: 'SceneBuilder Jump To',
    guide:
      'SceneBuilder 타임라인에서 시점이나 앵글을 과감하게 바꿀 때 사용합니다. 와이드 샷에서 매크로 클로즈업으로 넘어가면 컷 전환이 영화처럼 깔끔해집니다.'
  }
];

const DIRECTOR_CATEGORIES = [
  {
    key: 'genre',
    step: '01 · GENRE',
    title: '장르 & 전체 분위기',
    desc: '영상 전체의 색감 톤과 영화적 결을 결정합니다.',
    options: [
      { id: 'cinema', ko: '시네마틱 드라마', en: 'Cinematic drama film still, understated realism' },
      { id: 'commercial', ko: '하이엔드 제품 광고', en: 'High-end minimalist commercial product film' },
      { id: 'cafe', ko: '감성 카페 · 푸드 필름', en: 'Cozy atmospheric lifestyle food cinematography' },
      { id: 'vlog', ko: '리얼 다큐 · 브이로그', en: 'Authentic documentary-style candid footage' },
      { id: 'noir', ko: '도시 야경 · 네오 누아르', en: 'Moody urban neo-noir night cinematography' },
      { id: 'scifi', ko: '미니멀 SF · 미래 감성', en: 'Clean grounded sci-fi cinema aesthetic' }
    ]
  },
  {
    key: 'shot',
    step: '02 · FRAMING',
    title: '샷 사이즈 & 카메라 앵글',
    desc: '프롬프트 맨 앞에 배치되어 구도를 결정하는 가장 중요한 요소입니다.',
    options: [
      { id: 'wide', ko: '와이드 설정샷', en: 'Wide establishing shot' },
      { id: 'medium', ko: '미디엄 샷 (상반신)', en: 'Medium shot at eye-level' },
      { id: 'closeup', ko: '인물 클로즈업', en: 'Intimate medium close-up portrait' },
      { id: 'macro', ko: '매크로 익스트림 클로즈업', en: 'Extreme macro close-up' },
      { id: 'low', ko: '로우 앵글 (웅장함)', en: 'Low-angle hero shot' },
      { id: 'high', ko: '하이 앵글 (부감)', en: 'High-angle overhead shot' },
      { id: 'ots', ko: '오버 더 숄더 (어깨 너머)', en: 'Over-the-shoulder perspective shot' },
      { id: 'dutch', ko: '더치 앵글 (긴장감)', en: 'Subtle Dutch-angle tilted frame' }
    ]
  },
  {
    key: 'camera',
    step: '03 · CAMERA MOVE',
    title: '카메라 무빙 (1컷 1동작 원칙)',
    desc: '선택하면 오른쪽 뷰파인더에서 움직임 방향을 미리 시뮬레이션할 수 있습니다.',
    options: [
      { id: 'dolly-in', ko: '슬로우 돌리 인 (집중)', en: 'slow smooth dolly-in push toward the subject', anim: 'anim-dolly-in' },
      { id: 'dolly-out', ko: '슬로우 돌리 아웃 (여운)', en: 'slow cinematic dolly-out reveal', anim: 'anim-dolly-out' },
      { id: 'tracking', ko: '측면 트래킹 (따라가기)', en: 'smooth lateral tracking shot following motion', anim: 'anim-tracking' },
      { id: 'pan-right', ko: '슬로우 팬 (수평 훑기)', en: 'gentle slow horizontal pan from left to right', anim: 'anim-pan-right' },
      { id: 'tilt-up', ko: '틸트 업 (아래→위)', en: 'controlled slow tilt-up reveal', anim: 'anim-tilt-up' },
      { id: 'orbit', ko: '오르빗 회전 (제품 강조)', en: 'smooth 90-degree orbital arc around the subject', anim: 'anim-orbit' },
      { id: 'handheld', ko: '미세 핸드헬드 (현장감)', en: 'subtle organic handheld camera movement', anim: 'anim-handheld' },
      { id: 'static', ko: '고정 트라이포드 (안정)', en: 'locked-off static tripod shot with internal motion only', anim: 'anim-static' }
    ]
  },
  {
    key: 'lighting',
    step: '04 · LIGHTING & LENS',
    title: '조명 & 렌즈 질감',
    desc: '막연한 "예쁜 빛" 대신 실제 촬영 조명과 렌즈를 지정합니다.',
    options: [
      { id: 'warm-rain', ko: '따뜻한 실내등 + 비 오는 창가', en: 'warm tungsten interior key light contrasting with cool blue rainy window light, 35mm film grain' },
      { id: 'golden', ko: '골든아워 역광', en: 'soft diffused golden-hour sunlight backlighting the subject, shallow depth of field at f/1.8' },
      { id: 'studio-key', ko: '스튜디오 측면 키라이트', en: 'soft directional studio key light with crisp rim highlights on dark matte surface, 85mm macro lens' },
      { id: 'neon-wet', ko: '비 젖은 아스팔트 네온 반사', en: 'wet asphalt reflecting warm amber shop signs and subtle cyan streetlights, anamorphic lens bokeh' },
      { id: 'morning-fog', ko: '새벽 안개 자연광', en: 'pale overcast morning daylight filtering through soft mist, natural muted color grade' },
      { id: 'chiaroscuro', ko: '강한 명암 (키아로스쿠로)', en: 'dramatic chiaroscuro side lighting casting deep sculptural shadows, 50mm cinema prime' }
    ]
  },
  {
    key: 'audio',
    step: '05 · NATIVE AUDIO',
    title: 'Veo 3.1 네이티브 오디오 (3중 레이어)',
    desc: '배경음 + 메인 효과음 + 미세 디테일을 함께 적으면 사운드 퀄리티가 올라갑니다.',
    options: [
      { id: 'cafe-rain', ko: '카페 빗소리 + 핸드드립', en: 'Audio: gentle rain tapping against glass, steady trickle of hot water pouring over coffee, faint cozy cafe ambience' },
      { id: 'product-asmr', ko: '제품 스튜디오 정적 + 디테일음', en: 'Audio: subtle deep studio room tone, crisp metallic click, soft warm bass swell' },
      { id: 'city-night', ko: '비 오는 밤 발소리 + 원경 도시음', en: 'Audio: rhythmic footsteps on wet pavement, light rain falling, distant muffled city traffic hum' },
      { id: 'nature-wind', ko: '숲속 바람 + 새소리 + 나뭇잎', en: 'Audio: soft breeze rustling leaves, distant morning birds chirping, quiet open air ambience' },
      { id: 'office-focus', ko: '키보드 타건음 + 조용한 숨소리', en: 'Audio: soft mechanical keyboard clicks, quiet room hum, a gentle relieved sigh' },
      { id: 'silent', ko: '오디오 없음 (후반 BGM용)', en: 'Audio: minimal clean ambient room tone, no dialogue, no background music' }
    ]
  },
  {
    key: 'stitch',
    step: '06 · CONTINUITY',
    title: '다음 씬 이어붙이기 연결 전략',
    desc: '8초 영상이 끝난 뒤 다음 클립과 어색하지 않게 연결하는 디렉팅 팁을 추가합니다.',
    options: [
      {
        id: 'last-frame',
        ko: '마지막 프레임 추출 → 다음 씬 시작 사진',
        en: 'Maintain consistent warm color palette and lighting direction to end on a clean hold frame.',
        tip: '💡 연결법: 이 컷이 끝나기 0.2초 전 프레임을 저장해 다음 씬의 Frames to Video 시작 사진으로 올리세요.'
      },
      {
        id: 'wide-to-macro',
        ko: '와이드 → 매크로 클로즈업 점프컷',
        en: 'Keep subject centered cleanly so the next shot can cut directly into a tight macro close-up.',
        tip: '💡 연결법: 같은 사물(예: 커피잔, 헤드폰)을 다음 씬에서 극단적 클로즈업으로 잡으면 컷 전환이 매우 프로페셔널해집니다.'
      },
      {
        id: 'sound-bridge',
        ko: '사운드 브릿지 (소리 먼저 넘기기)',
        en: 'Allow ambient audio to carry smoothly through the final second without abrupt cuts.',
        tip: '💡 연결법: 편집기(캡컷/프리미어)에서 다음 씬의 오디오를 0.5초 먼저 깔아주면 8초 경계가 전혀 티 나지 않습니다.'
      },
      {
        id: 'match-motion',
        ko: '동작 방향 일치 (매치컷)',
        en: 'Preserve left-to-right movement momentum for a seamless match-cut continuation.',
        tip: '💡 연결법: 앞 씬에서 카메라가 오른쪽으로 움직였다면, 다음 씬도 같은 방향의 움직임으로 이어 주세요.'
      }
    ]
  }
];

const SHOWCASE_SCENARIOS = [
  {
    id: 'cafe',
    title: '☕ 시나리오 A: 비 오는 카페 2컷 이어붙이기 (16초)',
    summary: '창가 와이드 샷(Scene 1)에서 핸드드립을 내린 뒤, 마지막 프레임의 따뜻한 조명 톤을 유지하며 커피 김 매크로 샷(Scene 2)으로 점프컷 연결하는 실전 루틴입니다.',
    scenes: [
      {
        label: 'SCENE 1 · 00:00 ~ 00:08',
        title: '비 오는 창가 핸드드립 설정샷',
        mode: 'text',
        img: './assets/images/scene-cafe-1.jpg',
        desc: '먼저 공간과 분위기를 보여주는 와이드 샷으로 시작합니다. 카메라를 천천히 앞으로 밀어(Slow Dolly In) 시선을 드리퍼로 모읍니다.',
        stitchNote: '연결 포인트: 마지막 프레임의 따뜻한 텅스텐 색감을 그대로 유지한 채 다음 매크로 샷으로 넘어갑니다.',
        preset: {
          mode: 'text',
          subject: 'A barista in a dark linen apron slowly pouring hot water from a gooseneck kettle over freshly ground coffee in a glass dripper inside a quiet rainy window cafe',
          genre: 'cafe',
          shot: 'wide',
          camera: 'dolly-in',
          lighting: 'warm-rain',
          audio: 'cafe-rain',
          stitch: 'wide-to-macro',
          img: './assets/images/scene-cafe-1.jpg'
        }
      },
      {
        label: 'SCENE 2 · 00:08 ~ 00:16',
        title: '갓 내린 커피 김 매크로 클로즈업',
        mode: 'frames',
        img: './assets/images/scene-cafe-2.jpg',
        desc: '커피잔 사진을 Start Frame으로 올려두고, 카메라를 아주 미세하게 측면 트래킹하며 김이 피어오르는 질감을 극대화합니다.',
        stitchNote: '연결 포인트: Scene 1의 빗소리 오디오를 그대로 이어가면 시청자는 두 컷이 한 공간의 연속 촬영처럼 느낍니다.',
        preset: {
          mode: 'frames',
          subject: 'Delicate white steam gently rising from freshly brewed dark coffee in a handmade ceramic cup on a walnut table, soft rain bokeh outside',
          genre: 'cafe',
          shot: 'macro',
          camera: 'tracking',
          lighting: 'warm-rain',
          audio: 'cafe-rain',
          stitch: 'sound-bridge',
          img: './assets/images/scene-cafe-2.jpg'
        }
      }
    ]
  },
  {
    id: 'product',
    title: '🎧 시나리오 B: 제품 사진 2장으로 광고 영상 뽑기 (16초)',
    summary: '실제 제품 사진(Ingredients / Frames)을 올려두고, 로우 앵글 오르빗 회전(Scene 1)에서 디테일 텍스처 매크로(Scene 2)로 이어붙이는 커머셜 연출입니다.',
    scenes: [
      {
        label: 'SCENE 1 · 00:00 ~ 00:08',
        title: '다크 스톤 테이블탑 오르빗 회전',
        mode: 'ingredients',
        img: './assets/images/scene-product-1.jpg',
        desc: '제품 정면 사진을 Ingredients로 등록해 로고와 실루엣 변형을 막고, 90도 오르빗 회전으로 입체감을 보여줍니다.',
        stitchNote: '연결 포인트: 측면 키라이트의 각도를 유지한 채 다음 씬에서 금속 힌지 디테일로 컷 전환합니다.',
        preset: {
          mode: 'ingredients',
          subject: 'Sleek matte-black minimalist wireless over-ear headphones resting on a dark textured slate stone surface',
          genre: 'commercial',
          shot: 'low',
          camera: 'orbit',
          lighting: 'studio-key',
          audio: 'product-asmr',
          stitch: 'wide-to-macro',
          img: './assets/images/scene-product-1.jpg'
        }
      },
      {
        label: 'SCENE 2 · 00:08 ~ 00:16',
        title: '브러시드 메탈 & 가죽 매크로 라이트 스윕',
        mode: 'frames',
        img: './assets/images/scene-product-2.jpg',
        desc: '확대 사진을 시작 프레임으로 넣고, 따뜻한 빛줄기가 메탈 표면을 천천히 훑고 지나가도록 슬로우 팬을 지시합니다.',
        stitchNote: '연결 포인트: 1컷의 오르빗 회전 방향(좌→우)과 2컷의 빛 이동 방향을 맞추면 광고 퀄리티가 확 올라갑니다.',
        preset: {
          mode: 'frames',
          subject: 'Warm directional light beam sweeping smoothly across the brushed metallic hinge and soft leather ear cushion of matte-black headphones',
          genre: 'commercial',
          shot: 'macro',
          camera: 'pan-right',
          lighting: 'studio-key',
          audio: 'product-asmr',
          stitch: 'match-motion',
          img: './assets/images/scene-product-2.jpg'
        }
      }
    ]
  },
  {
    id: 'city',
    title: '🌃 시나리오 C: 비 오는 밤 인물 추적 → 감정 클로즈업 (16초)',
    summary: '뒷모습 트래킹으로 호기심을 유발한 뒤(Scene 1), 창가 네온 반사 얼굴 클로즈업(Scene 2)으로 감정을 터뜨리는 영화적 시퀀스입니다.',
    scenes: [
      {
        label: 'SCENE 1 · 00:00 ~ 00:08',
        title: '비 젖은 서울 골목 뒷모습 트래킹',
        mode: 'text',
        img: './assets/images/scene-city-1.jpg',
        desc: '트렌치코트를 입은 인물의 뒷모습을 핸드헬드 느낌의 부드러운 트래킹으로 따라가며 서사를 시작합니다.',
        stitchNote: '연결 포인트: 빗방울과 네온 반사 색감(웜 앰버 + 시안)을 2컷에도 똑같이 반복 명시합니다.',
        preset: {
          mode: 'text',
          subject: 'A person in a beige trench coat walking away down a quiet rain-wet evening alley in Seoul with soft glowing reflections on the asphalt',
          genre: 'noir',
          shot: 'medium',
          camera: 'tracking',
          lighting: 'neon-wet',
          audio: 'city-night',
          stitch: 'last-frame',
          img: './assets/images/scene-city-1.jpg'
        }
      },
      {
        label: 'SCENE 2 · 00:08 ~ 00:16',
        title: '빗방울 창가 네온 반사 인물 클로즈업',
        mode: 'jumpto',
        img: './assets/images/scene-city-2.jpg',
        desc: 'Jump To 전환으로 인물의 정면 클로즈업을 보여주며, 슬로우 돌리 인으로 미세한 눈빛 변화를 포착합니다.',
        stitchNote: '연결 포인트: 뒷모습→정면 클로즈업 전환은 영화에서 가장 안정적이고 몰입감이 높은 2컷 공식입니다.',
        preset: {
          mode: 'jumpto',
          subject: 'A young Korean filmmaker standing beside a rain-streaked glass window at night, slowly turning eyes toward the camera with a calm contemplative expression',
          genre: 'noir',
          shot: 'closeup',
          camera: 'dolly-in',
          lighting: 'neon-wet',
          audio: 'city-night',
          stitch: 'sound-bridge',
          img: './assets/images/scene-city-2.jpg'
        }
      }
    ]
  }
];
