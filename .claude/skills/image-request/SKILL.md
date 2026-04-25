---
name: image-request
description: >
  Detects natural language image generation requests (Korean/English/Japanese/Chinese) and
  enriches the prompt before delegating to codex-image.
  Triggers on: "이미지 생성", "이미지 만들어", "사진 생성", "그림 생성", "그림 그려줘",
  "이미지 만들어줘", "generate image", "create image", "make a picture", "make an image",
  "draw me", "画像生成", "生成图像", "이미지를 생성해줘", "~의 이미지", "드론 샷".
  Wraps codex-image with tasteful prompt enrichment (lighting, mood, composition, color).
  NOT for: image editing, video generation, SVG/vector output, direct /codex-image calls.
allowed-tools: AskUserQuestion
metadata:
  version: "1.0.0"
  category: "domain"
  status: "active"
  updated: "2026-04-23"
  tags: "image, generation, prompt, enrichment, korean, english, codex-image"
  argument-hint: "<natural language image description>"

progressive_disclosure:
  enabled: true
  level1_tokens: 120
  level2_tokens: 4000

triggers:
  keywords:
    - "이미지 생성"
    - "이미지 만들어"
    - "이미지 만들어줘"
    - "사진 생성"
    - "사진 만들어"
    - "그림 생성"
    - "그림 그려줘"
    - "이미지를 생성해줘"
    - "의 이미지"
    - "드론 샷"
    - "generate image"
    - "create image"
    - "make a picture"
    - "make an image"
    - "draw me"
    - "画像生成"
    - "生成图像"
---

# image-request — Natural Language Image Generation Router

사용자의 자연어 이미지 생성 요청을 감지하고, 프롬프트를 보강한 뒤 `codex-image` 스킬에 위임한다.

Detects natural language image generation requests, enriches the prompt with complementary
visual details, and delegates to `Skill("codex-image")`.

---

## Step 1 — Trigger Detection / 트리거 감지

이 스킬은 다음과 같은 자연어 패턴이 감지될 때 자동으로 로드된다.

**Korean triggers:**
- "이미지 생성해", "이미지 만들어줘", "그림 그려줘", "사진 만들어줘"
- "드론 샷", "~의 이미지", "이미지를 생성해줘", "사진 생성해줘"

**English triggers:**
- "generate an image of", "create a picture", "make an image", "draw me"
- "generate image", "create image", "make a picture"

**Japanese triggers:** "画像生成", "画像を作って"

**Chinese triggers:** "生成图像", "创建图像"

**Not in scope (do not invoke this skill):**
- User explicitly calls `/codex-image` — they already have direct access
- Image editing requests ("이미지 수정", "edit this image")
- Video or audio generation
- SVG / vector graphics tasks

---

## Step 2 — Argument Parsing / 인자 파싱

`$ARGUMENTS` 또는 사용자 메시지에서 다음을 추출한다.

**Flags (forward as-is to codex-image):**

| Flag | Example | Action |
|------|---------|--------|
| `--size` | `--size 1536x1024` | Forward verbatim |
| `--quality` | `--quality high` | Forward verbatim |
| `--out` | `--out ./images` | Forward verbatim |
| `-n` | `-n 3` | Forward verbatim |

**Subject/Theme:** Everything that is not a flag is the image subject.

**Style hints:** If the user already included style keywords (e.g., "watercolor", "포토리얼리스틱"),
note them — they must be preserved verbatim in Step 3.

**Ambiguity rule:** If the user prompt is too vague to identify a concrete subject
(e.g., single word "이미지" with no other context), ask via AskUserQuestion before proceeding:
> "어떤 이미지를 만들고 싶으신가요? 주제나 장면을 간단히 설명해주세요."
> "What image would you like? Please describe the subject or scene."

---

## Step 3 — Prompt Enrichment / 프롬프트 보강

**Rule: preserve user intent first.**

- If user prompt already contains >= 3 visual attributes (style, lighting, composition, color, mood):
  **preserve as-is** — do not add anything.
- If user prompt is brief or generic (< 3 visual attributes):
  append 2–4 complementary details from the enrichment categories below.

**Hard constraints:**
- [HARD] NEVER add brand names, logos, slogans, or text overlays
- [HARD] NEVER contradict user-stated constraints (e.g., if user said "흑백", keep it monochrome)
- [HARD] NEVER invent a new subject or scene — only enhance the one the user described
- [HARD] Preserve user-provided style keywords verbatim
- [HARD] Korean subject → enrichment may mix Korean + English style terms (use whichever is more natural)

### Enrichment Category Reference

| Category | Example phrases |
|----------|----------------|
| Lighting | golden hour, soft studio light, overcast diffused, cinematic rim light, blue hour, natural window light |
| Composition | wide aerial shot, close-up portrait, rule of thirds, centered symmetric, top-down flatlay, cinematic wide |
| Style / Medium | photorealistic, editorial photography, oil painting, watercolor, 3D render, anime illustration, digital art |
| Mood | serene, dramatic, melancholic, vibrant, moody, dreamy, ethereal |
| Color | warm earth tones, pastel palette, monochrome, high contrast, muted tones, neon |
| Detail | sharp focus, shallow depth of field, detailed textures, HDR, bokeh |

### Worked Example

```
User input:  제주 해안선 드론 샷 이미지를 생성해줘

Extract:
  subject  = "제주 해안선 드론 샷"
  flags    = (none)
  style    = (none provided by user)

Enrich:
  + 황금빛 노을
  + 에메랄드 바다
  + 현무암 절벽
  + 시네마틱 와이드 구도

Final prompt:
  "제주 해안선 드론 샷, 황금빛 노을과 에메랄드 바다, 현무암 절벽, 시네마틱 와이드 구도"
```

---

## Step 4 — Delegation / 위임

Invoke `Skill("codex-image")` with the enriched prompt as arguments.

**Flag ordering:** Flags come first, then the enriched prompt text.

```
Skill("codex-image", args="[flags] [enriched prompt]")
```

**Never call `codex exec` directly.** Always delegate to `Skill("codex-image")`.

---

## Example Invocations / 호출 예시

### Example 1 — Brief Korean subject

```
User:    한국 여성 모델 사진 만들어줘
Extract: subject="한국 여성 모델", style=photography implied
Enrich:  + 자연스러운 스튜디오 조명, 에디토리얼 패션 포토그래피, 깔끔한 배경, 포토리얼리스틱
Invoke:  Skill("codex-image", args="한국 여성 모델 포트레이트, 자연스러운 스튜디오 조명, 에디토리얼 패션 포토그래피, 깔끔한 배경, 포토리얼리스틱")
```

### Example 2 — English subject

```
User:    cyberpunk city at night 이미지 생성
Extract: subject="cyberpunk city at night"
Enrich:  + neon reflections on wet streets, dramatic rim lighting, cinematic wide shot, high contrast color palette
Invoke:  Skill("codex-image", args="cyberpunk city at night, neon reflections on wet streets, dramatic rim lighting, cinematic wide shot, high contrast color palette")
```

### Example 3 — Flags present

```
User:    --size 1536x1024 --quality high 우주 고양이 생성해
Extract: flags="--size 1536x1024 --quality high", subject="우주 고양이"
Enrich:  + 성운과 별빛 배경, 꿈같은 몽환적 분위기, 디지털 아트
Invoke:  Skill("codex-image", args="--size 1536x1024 --quality high 우주를 떠다니는 고양이, 성운과 별빛 배경, 꿈같은 몽환적 분위기, 디지털 아트")
```

### Example 4 — Jeju drone shot (canonical example)

```
User:    제주 바다 드론 샷
Extract: subject="제주 바다 드론 샷"
Enrich:  + 황금빛 노을, 에메랄드 바다, 현무암 해안선, 시네마틱 와이드 구도
Invoke:  Skill("codex-image", args="제주 바다 드론 샷, 황금빛 노을, 에메랄드 바다, 현무암 해안선, 시네마틱 와이드 구도")
```

---

## Non-Goals / 비목표

- Does NOT generate images itself — delegates entirely to `codex-image`
- Does NOT edit existing images (use codex-image with an edit-specific prompt)
- Does NOT handle SVG or vector output (use `moai-tool-svg`)
- Does NOT create video or audio content
- Does NOT manage Codex CLI installation or authentication (handled by `codex-image`)
