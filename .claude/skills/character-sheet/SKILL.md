---
name: character-sheet
description: >
  Auto-triggered character sheet generator. Takes a model/character concept and produces a
  high-end photorealistic live-action actor profile sheet image via codex-image.
  Trigger phrases — KO: 캐릭터 시트, 캐릭터 프로필, 배우 프로필, 배우 캐스팅 보드, 모델 시트, 인물 시트 /
  EN: character sheet, actor profile sheet, casting board, actor profile, model profile sheet /
  JA: キャラクターシート / ZH: 角色表, 角色设定.
  Wraps codex-image for photorealistic full-body + expression + pose grid output with Korean
  text annotations in-image. NOT for: plain single-shot portrait (use image-request),
  anime/cartoon character design, SVG character art.
allowed-tools: Bash, Read, AskUserQuestion, Skill
metadata:
  version: "1.0.0"
  category: "domain"
  status: "active"
  updated: "2026-04-23"
  tags: "character-sheet, actor-profile, casting-board, photorealistic, codex-image"
  argument-hint: "[--size <WxH>] [--quality low|medium|high] [--out <path>] [-n <count>] [--lang ko|en|ja|zh] <character concept>"

# MoAI Extension: Progressive Disclosure
progressive_disclosure:
  enabled: true
  level1_tokens: 120
  level2_tokens: 4800

# MoAI Extension: Triggers
triggers:
  keywords:
    - "캐릭터 시트"
    - "캐릭터 프로필"
    - "배우 프로필"
    - "배우 캐스팅 보드"
    - "모델 시트"
    - "인물 시트"
    - "character sheet"
    - "actor profile sheet"
    - "casting board"
    - "actor profile"
    - "model profile sheet"
    - "キャラクターシート"
    - "角色表"
    - "角色设定"
---

# character-sheet — Photorealistic Actor Profile Sheet Generator

Generates a high-end photorealistic live-action actor profile sheet image using a frozen
casting-director prompt template. Parses a character concept (Korean or English), composes
the final prompt, and delegates to `Skill("codex-image")`.

---

## Step 1 — Trigger Detection

This skill activates for any of the following user phrases (case-insensitive):

- KO: 캐릭터 시트, 캐릭터 프로필, 배우 프로필, 배우 캐스팅 보드, 모델 시트, 인물 시트
- EN: character sheet, actor profile sheet, casting board, actor profile, model profile sheet
- JA: キャラクターシート
- ZH: 角色表, 角色设定

Explicit `/character-sheet` invocations also route here.

---

## Step 2 — Concept Parsing

Parse `$ARGUMENTS` to extract the following fields. Infer missing fields using the casting logic rules below.

| Field | Description | Inference Rule |
|---|---|---|
| `gender` | 여성 / 남성 / 논바이너리 | Infer from archetype or cultural cues; default: 여성 |
| `age_range` | e.g., late 20s, 20대 후반 | Default: 20대 후반~30대 초반 |
| `archetype` | 형사, 빌런, 아이돌, 탐정, 의사, 학생, 전사, 귀족, 스파이, etc. | Required — must be stated or inferred |
| `vibe` | 냉철한, 따뜻한, 카리스마, 우울한, 에너지 넘치는, etc. | Default: 카리스마 있는 |
| `styling` | 한복, 정장, 스트리트웨어, 밀리터리, 캐주얼, etc. | Derive from archetype if absent |
| `mood` | 다크 누아르, 밝은 상업, 클래식 editorial, etc. | Derive from vibe and archetype |
| `ethnicity` | Korean, East Asian, etc. | See default ethnicity rule below |
| `target_language` | ko, en, ja, zh | Default: ko (see `--lang` flag) |

**Default ethnicity rule:**
- If the concept uses Korean text, Korean names, or Korean cultural markers (한복, K-pop, 조선, 한국) → `Korean`
- If the concept is in English with no cultural marker → `East Asian`
- Never invent an ethnicity that contradicts the user's concept

**Empty concept handling:**
If `$ARGUMENTS` contains no character subject after flag extraction, ask via AskUserQuestion:
> "어떤 캐릭터의 프로필 시트를 만들까요? 성별, 나이대, 역할, 분위기를 간단히 알려주세요."

---

## Step 3 — Flag Parsing

Extract these flags before concept parsing. Forward `--size`, `--quality`, `--out`, `-n` to `codex-image` as-is. The `--lang` flag is consumed here and NOT forwarded.

| Flag | Default | Description |
|---|---|---|
| `--size` | `1536x1024` | Wide grid layout for profile sheet |
| `--quality` | `high` | Generation quality |
| `--out` | (none) | Output directory |
| `-n` | `1` | Number of images |
| `--lang` | `ko` | In-image annotation language (NEW — not forwarded) |

**target_language_name mapping:**

| `--lang` | `target_language_name` |
|---|---|
| `ko` | `Korean (한국어)` |
| `en` | `English` |
| `ja` | `Japanese (日本語)` |
| `zh` | `Chinese (中文)` |

---

## Step 4 — Prompt Composition

Assemble the final prompt using the frozen casting-director template below.
Substitute `{...}` placeholders with parsed values. The structure is frozen — do NOT reorder
sections or remove `-- Section --` headers.

```
masterpiece, best quality, ultra detailed, 4k resolution,

photorealistic, cinematic lighting, high-end studio photography,
professional actor profile sheet, casting board, editorial layout,

-- Actor Identity --
realistic human subject, {age_range} {ethnicity} {gender}, {vibe}

-- Appearance --
{detailed facial features}, {hair description}, {skin tone}, natural proportions

-- Styling --
{outfit variations based on styling hints and archetype}

-- Role Concept --
{archetype} character, {cinematic tone}

-- Full Body --
front, side, back full body shots, neutral pose,
consistent proportions, clean stance

-- Expressions --
multiple facial expressions (neutral, smile, serious, angry, emotional, subtle variations)

-- Poses --
natural posing variations (standing, walking, gesture, relaxed stance)

-- Styling Breakdown --
outfit pieces separated (top, bottom, shoes, accessories)

-- Props --
{realistic props matching archetype, e.g., badge for detective, microphone for idol}

-- Color & Tone --
{cinematic color grading matching mood}, mood board style direction

-- Layout --
clean grid-based editorial layout,
white or soft neutral background,
magazine style composition,
ALL text annotations written in {target_language_name}
(actor name, profile/biography, role description, labels for expressions/outfits/poses, annotations)

ultra realistic skin texture, natural lighting,
sharp focus, depth of field,
no distortion, no uncanny face

--no cartoon, no illustration, no anime style, no CGI, no low resolution
```

---

## Step 5 — Delegation

Invoke codex-image with the composed prompt. Pass flags first, then the multi-line prompt as a single args string.

```
Skill("codex-image", args="--size 1536x1024 --quality high [optional: --out <dir>] [optional: -n <n>] [composed_final_prompt]")
```

[HARD] Always delegate to `Skill("codex-image")` — NEVER call `codex exec` directly from this skill.

---

## Step 6 — Hard Constraints

- [HARD] Always delegate to `Skill("codex-image")` — never call `codex exec` directly
- [HARD] Output MUST be photorealistic (real human). Never use cartoon / anime / CGI styles
- [HARD] In-image text annotations must be in the target language (default: Korean)
- [HARD] Preserve user-provided styling and archetype keywords verbatim in composition
- [HARD] Never invent a subject not described by the user
- [HARD] Template structure is frozen — do not reorder sections or remove `-- Section --` headers

---

## Reference Tables

### Archetype → Props Mapping

| Archetype | Suggested Props |
|---|---|
| 형사 / Detective | Detective badge, coffee cup, notebook, handcuffs |
| 빌런 / Villain | Cane, gloves, signet ring, cigarette holder |
| K-pop 아이돌 / Idol | Wireless earphone, microphone, light stick |
| 탐정 / Private Detective | Magnifying glass, trench coat, polaroid photos |
| 의사 / Doctor | Stethoscope, white coat, clipboard, pen light |
| 학생 / Student | Backpack, textbooks, laptop, earbuds |
| 전사 / Warrior | Sword hilt, shield emblem, armor piece, war paint |
| 귀족 / Noble | Fan, jeweled brooch, formal gloves, pocket watch |
| 스파이 / Spy | Earpiece, encrypted phone, sleek briefcase |
| 궁인 / Court Lady | Ornate hair pin, hanbok accessories, scroll |

### Mood → Color Grading

| Mood / Cinematic Tone | Color Grading Direction |
|---|---|
| 다크 누아르 / Dark Noir | Desaturated teal-orange, high contrast shadows |
| 밝은 상업 / Bright Commercial | Warm golden tones, soft fill light, pastel accents |
| 클래식 에디토리얼 / Classic Editorial | Neutral grey tones, clean whites, minimal saturation |
| 로맨틱 드라마 / Romantic Drama | Warm amber, soft bokeh, hazy golden hour |
| 사이버펑크 / Cyberpunk | Neon cyan-magenta, deep shadows, rain-slick surfaces |
| 시대극 / Period Drama | Muted earth tones, candlelit warmth, aged parchment |
| K-pop 비주얼 / K-pop Visual | Vibrant pastels, high-key lighting, gradient backgrounds |
| 액션 / Action | Cool steel tones, hard shadows, motion blur accents |

---

## Worked Examples

### Example 1 — Korean Female Detective

```
User input:  20대 후반 여성 형사, 냉철하고 지적인 분위기, 다크 트렌치코트

Parse:
  gender     = 여성
  age_range  = late 20s (20대 후반)
  archetype  = 형사 (detective)
  vibe       = 냉철한, 지적인 (sharp, intelligent, composed)
  styling    = 다크 트렌치코트
  mood       = 누아르 시네마틱 (neo-noir cinematic)
  ethnicity  = Korean (Korean-language input)
  lang       = ko  →  target_language_name = Korean (한국어)
  flags      = --size 1536x1024 --quality high (defaults)

Compose → Skill("codex-image", args="--size 1536x1024 --quality high
masterpiece, best quality, ultra detailed, 4k resolution,

photorealistic, cinematic lighting, high-end studio photography,
professional actor profile sheet, casting board, editorial layout,

-- Actor Identity --
realistic human subject, late 20s Korean female, sharp intelligent composed vibe

-- Appearance --
defined jawline, straight black shoulder-length hair, fair skin, natural proportions

-- Styling --
dark trench coat, tailored black turtleneck, slim trousers, leather ankle boots,
minimal silver jewelry

-- Role Concept --
hard-boiled detective character, neo-noir cinematic tone

-- Full Body --
front, side, back full body shots, neutral pose,
consistent proportions, clean stance

-- Expressions --
multiple facial expressions (neutral, smile, serious, angry, emotional, subtle variations)

-- Poses --
natural posing variations (standing, walking, gesture, relaxed stance)

-- Styling Breakdown --
outfit pieces separated (top, bottom, shoes, accessories)

-- Props --
detective badge, coffee cup, leather notebook

-- Color & Tone --
desaturated teal-orange grading, moody contrast, mood board style direction

-- Layout --
clean grid-based editorial layout,
white or soft neutral background,
magazine style composition,
ALL text annotations written in Korean (한국어)
(actor name, profile/biography, role description, labels for expressions/outfits/poses, annotations)

ultra realistic skin texture, natural lighting,
sharp focus, depth of field,
no distortion, no uncanny face

--no cartoon, no illustration, no anime style, no CGI, no low resolution")
```

---

### Example 2 — K-pop Idol

```
User input:  밝고 에너지 넘치는 20대 초반 K-pop 아이돌 여성, 파스텔 스트리트웨어

Parse:
  gender     = 여성
  age_range  = early 20s (20대 초반)
  archetype  = K-pop 아이돌
  vibe       = 밝은, 에너지 넘치는 (bright, energetic)
  styling    = 파스텔 스트리트웨어
  mood       = K-pop 비주얼, 밝은 상업
  ethnicity  = Korean
  lang       = ko  →  Korean (한국어)
  flags      = --size 1536x1024 --quality high (defaults)

Compose → Skill("codex-image", args="--size 1536x1024 --quality high
masterpiece, best quality, ultra detailed, 4k resolution,

photorealistic, cinematic lighting, high-end studio photography,
professional actor profile sheet, casting board, editorial layout,

-- Actor Identity --
realistic human subject, early 20s Korean female, bright energetic vibrant personality

-- Appearance --
round soft facial features, dyed pastel hair (lavender tips), clear luminous skin,
natural proportions

-- Styling --
pastel streetwear set (oversized hoodie, cargo joggers), white platform sneakers,
layered charm necklaces, small hoop earrings

-- Role Concept --
K-pop idol character, vibrant high-key commercial tone

-- Full Body --
front, side, back full body shots, neutral pose,
consistent proportions, clean stance

-- Expressions --
multiple facial expressions (neutral, smile, serious, angry, emotional, subtle variations)

-- Poses --
natural posing variations (standing, walking, gesture, relaxed stance)

-- Styling Breakdown --
outfit pieces separated (top, bottom, shoes, accessories)

-- Props --
wireless earphone, handheld microphone, lightstick

-- Color & Tone --
vibrant pastels, high-key fill lighting, gradient pastel background accents,
mood board style direction

-- Layout --
clean grid-based editorial layout,
white or soft neutral background,
magazine style composition,
ALL text annotations written in Korean (한국어)
(actor name, profile/biography, role description, labels for expressions/outfits/poses, annotations)

ultra realistic skin texture, natural lighting,
sharp focus, depth of field,
no distortion, no uncanny face

--no cartoon, no illustration, no anime style, no CGI, no low resolution")
```

---

### Example 3 — English Concept with Size Override

```
User input:  --size 1024x1536 gritty detective, late 30s male, worn leather jacket

Parse:
  --size flag = 1024x1536  (forwarded to codex-image)
  gender      = 남성 (male stated)
  age_range   = late 30s
  archetype   = detective
  vibe        = gritty, weathered
  styling     = worn leather jacket
  mood        = 다크 누아르 (implied by gritty detective)
  ethnicity   = East Asian (English concept, no cultural marker)
  lang        = ko (default, no --lang flag)  →  Korean (한국어)

Compose → Skill("codex-image", args="--size 1024x1536 --quality high
masterpiece, best quality, ultra detailed, 4k resolution,

photorealistic, cinematic lighting, high-end studio photography,
professional actor profile sheet, casting board, editorial layout,

-- Actor Identity --
realistic human subject, late 30s East Asian male, gritty weathered rugged presence

-- Appearance --
strong jaw with subtle stubble, short dark hair with salt-and-pepper temples,
tan weathered skin, natural proportions

-- Styling --
worn brown leather jacket, dark henley shirt, slim dark jeans, scuffed boots

-- Role Concept --
hard-boiled detective character, dark neo-noir cinematic tone

-- Full Body --
front, side, back full body shots, neutral pose,
consistent proportions, clean stance

-- Expressions --
multiple facial expressions (neutral, smile, serious, angry, emotional, subtle variations)

-- Poses --
natural posing variations (standing, walking, gesture, relaxed stance)

-- Styling Breakdown --
outfit pieces separated (top, bottom, shoes, accessories)

-- Props --
detective badge, cigarette, worn notebook

-- Color & Tone --
desaturated teal-orange grading, deep contrast shadows, rain-slick surface accents,
mood board style direction

-- Layout --
clean grid-based editorial layout,
white or soft neutral background,
magazine style composition,
ALL text annotations written in Korean (한국어)
(actor name, profile/biography, role description, labels for expressions/outfits/poses, annotations)

ultra realistic skin texture, natural lighting,
sharp focus, depth of field,
no distortion, no uncanny face

--no cartoon, no illustration, no anime style, no CGI, no low resolution")
```

Note: Even though the concept was in English, in-image text defaults to Korean because `--lang` was not specified.

---

## Non-Goals

- Does NOT generate images itself — always delegates to `codex-image`
- Does NOT handle single-portrait requests (use `image-request`)
- Does NOT handle anime / stylized / CGI character design (photorealistic only)
- Does NOT handle editing of existing images
- Does NOT produce story / biography text as separate output — annotations are IN-IMAGE only
