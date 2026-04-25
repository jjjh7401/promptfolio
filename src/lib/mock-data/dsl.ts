// DSL 목업 데이터 — S1 Generator v2 페이지용
// Pencil 스펙 OZzeP 기준 10개 섹션 스키마 및 빈 초기 값

export interface DslField {
  key: string;                 // 필드 식별자
  type: 'text' | 'textarea' | 'tags' | 'select' | 'colorRow' | 'image-grid' | 'lock-row';
  label: string;               // 표시 레이블
  placeholder?: string;
  options?: string[];          // select/tags용 선택지
}

export interface DslSection {
  id: 'task' | 'visual' | 'subject' | 'scene' | 'layout' | 'style' | 'lighting' | 'color' | 'text' | 'constraints';
  labelKey: string;            // i18n 키, e.g. 'generator.sections.task.label'
  fields: DslField[];
}

// @MX:ANCHOR: [AUTO] DSL_SECTIONS — Generator 10개 섹션 스키마 단일 출처
// @MX:REASON: GeneratorView + DslSectionCard + i18n 키에서 fan_in >= 3
export const DSL_SECTIONS: DslSection[] = [
  {
    id: 'task',
    labelKey: 'generator.sections.task.label',
    fields: [
      { key: 'type', type: 'text', label: 'type', placeholder: '고급 캐릭터 카드' },
      { key: 'purpose', type: 'text', label: 'purpose', placeholder: '패션 캐릭터 디자인 시트' },
    ],
  },
  {
    id: 'visual',
    labelKey: 'generator.sections.visual.label',
    fields: [
      { key: 'core_concept', type: 'text', label: 'core_concept', placeholder: '핵심 시각 컨셉' },
      { key: 'aesthetic_keywords', type: 'tags', label: 'aesthetic_keywords', placeholder: '키워드 추가' },
    ],
  },
  {
    id: 'subject',
    labelKey: 'generator.sections.subject.label',
    fields: [
      { key: 'main_subject', type: 'text', label: 'main_subject', placeholder: '주요 피사체' },
      { key: 'identity', type: 'text', label: 'identity', placeholder: '정체성 설명' },
      { key: 'wardrobe', type: 'text', label: 'wardrobe', placeholder: '의상 설명' },
      { key: 'props', type: 'tags', label: 'props · 5개', placeholder: '소품 추가' },
      { key: 'consistency_rule', type: 'lock-row', label: 'consistency_rule', placeholder: '' },
    ],
  },
  {
    id: 'scene',
    labelKey: 'generator.sections.scene.label',
    fields: [
      { key: 'location', type: 'text', label: 'location', placeholder: '촬영 장소' },
      { key: 'mood', type: 'text', label: 'mood', placeholder: '분위기' },
    ],
  },
  {
    id: 'layout',
    labelKey: 'generator.sections.layout.label',
    fields: [
      { key: 'canvas_type', type: 'text', label: 'canvas_type', placeholder: '캔버스 유형' },
      { key: 'sections_count', type: 'text', label: 'sections · count', placeholder: '3' },
    ],
  },
  {
    id: 'style',
    labelKey: 'generator.sections.style.label',
    fields: [
      { key: 'style_body', type: 'text', label: 'style', placeholder: '스타일 설명' },
    ],
  },
  {
    id: 'lighting',
    labelKey: 'generator.sections.lighting.label',
    fields: [
      { key: 'lighting_body', type: 'text', label: 'lighting', placeholder: '조명 설명' },
    ],
  },
  {
    id: 'color',
    labelKey: 'generator.sections.color.label',
    fields: [
      { key: 'color_palette', type: 'text', label: 'color_palette', placeholder: '색상 팔레트 설명' },
      { key: 'swatches', type: 'colorRow', label: 'swatches', placeholder: '' },
    ],
  },
  {
    id: 'text',
    labelKey: 'generator.sections.text.label',
    fields: [
      { key: 'title', type: 'text', label: 'title', placeholder: 'CHARACTER CARD' },
      { key: 'labels', type: 'textarea', label: 'labels', placeholder: 'FRONT VIEW, BACK VIEW, ...' },
    ],
  },
  {
    id: 'constraints',
    labelKey: 'generator.sections.constraints.label',
    fields: [
      { key: 'locks', type: 'lock-row', label: 'locks', placeholder: '' },
      { key: 'must_include', type: 'textarea', label: 'must_include', placeholder: '반드시 포함할 요소' },
      { key: 'negative', type: 'textarea', label: 'negative', placeholder: '제외할 요소' },
    ],
  },
];

// 빈 초기 DSL 값 — 모든 필드가 비어있는 상태
// Change 4: MOCK_DSL_VALUES → EMPTY_DSL_VALUES, 모든 값 초기화
export const EMPTY_DSL_VALUES: Record<string, string | string[]> = {
  // Task 섹션
  task_type: '',
  task_purpose: '',
  task_quality: '',

  // Visual 섹션
  visual_core_concept: '',
  visual_aesthetic_keywords: [],

  // Subject 섹션
  subject_main_subject: '',
  subject_identity: '',
  subject_wardrobe: '',
  subject_props: [],
  subject_consistency_rule: '',

  // Scene 섹션
  scene_location: '',
  scene_mood: '',

  // Layout 섹션
  layout_canvas_type: '',
  layout_sections_count: '',
  layout_sub_panels: [],

  // Style 섹션
  style_body: '',

  // Lighting 섹션
  lighting_body: '',

  // Color 섹션
  color_palette: '',
  color_swatches: [],

  // Text 섹션
  text_title: '',
  text_labels: '',

  // Constraints 섹션
  constraints_locks: [],
  constraints_must_include: '',
  constraints_negative: '',

  // 프롬프트 입력 (상단)
  prompt_input: '',

  // 비율
  aspect_ratio: '1:1',
};

// AI 제안 목업 — 버튼 클릭 후 표시용으로 유지
// Pencil AI-Review 카드 기반
export const MOCK_AI_SUGGESTION = {
  section: 'visual' as const,
  status: 'reviewed' as 'reviewed' | 'editing' | 'ignored',
  core_concept: '한 명의 캐릭터를 다양한 뷰·표정·액세서리로 정리한 고급 디자인 카드',
  aesthetic_keywords: ['clean studio catalog', 'pastel minimal', 'thin white dividers'],
  reflectedCount: 10,
  totalSections: 11,
  inProgress: 1,
  ignored: 1,
};

// AI 자동 생성이 채워 넣을 sample DSL 값 — "캐릭터 카드" 기본 템플릿
// 사용자가 ✦ 자동 생성 버튼을 누르면 모든 섹션이 이 값으로 채워짐
export const SAMPLE_DSL_VALUES: Record<string, string | string[]> = {
  // Task
  task_type: '고급 캐릭터 카드',
  task_purpose: '패션 캐릭터 디자인 시트',
  task_quality: 'high',

  // Visual
  visual_core_concept: '한 명의 캐릭터를 다양한 뷰·표정·액세서리로 정리한 고급 디자인 카드',
  visual_aesthetic_keywords: ['clean studio catalog', 'pastel minimal', 'thin white dividers'],

  // Subject
  subject_main_subject: '십 대 소녀 캐릭터',
  subject_identity: '얼굴 강조를 줄인 익명적 캐릭터',
  subject_wardrobe: '오버사이즈 파스텔 라벤더 후드티, 흰색 플리츠 스커트, 흰색 크루 삭스, 청키한 흰색 스니커즈',
  subject_props: ['라벤더 백팩', '흰색 스마트폰', '라벤더 스크런치'],
  subject_consistency_rule: '모든 패널에서 동일한 캐릭터·헤어·의상 유지',

  // Scene
  scene_location: '스튜디오 카탈로그 배경',
  scene_mood: '깨끗하고 부드럽고 정돈된 분위기',

  // Layout
  layout_canvas_type: 'single canvas character sheet',
  layout_sections_count: '3',
  layout_sub_panels: ['Turnaround · 4 패널', '표정 · 5 패널', '액세서리 · 5 컷아웃'],

  // Style · Lighting · Color
  style_body: '깔끔한 패션 캐릭터 디자인 시트 · 사실적 스튜디오 카탈로그',
  lighting_body: 'soft even studio · front soft · minimal shadow · low contrast',
  color_palette: 'pastel lavender minimal',
  color_swatches: ['#E6D7FA', '#F5EBFF', '#FFFFFF', '#1F1F1F'],

  // Text
  text_title: 'CHARACTER CARD',
  text_labels: 'FRONT VIEW, BACK VIEW, SIDE PROFILE, ACTION POSE, NEUTRAL, ANGRY, HAPPY, SAD, FOCUSED, SMILING',

  // Constraints
  constraints_locks: ['identity_lock', 'composition_lock', 'text_lock', 'reference_lock'],
  constraints_must_include: '업로드된 참조 이미지 피사체·스타일·구도 유지 · 4 turnaround · 5 expressions · 5 accessories',
  constraints_negative: 'low quality · distorted body · inconsistent character · different outfit · missing panel · watermark',

  // 프롬프트 입력 (상단)
  prompt_input:
    '파스텔 라벤더 후드티를 입은 십 대 소녀 캐릭터 카드를 만들어줘. 전신 턴어라운드 + 표정 + 액세서리 포함.',

  // 비율
  aspect_ratio: '16:9',
};
