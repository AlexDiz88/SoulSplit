---
name: art-round-skill
description: >-
  Writes ready-to-paste Gemini prompts for Soul Split medallion ability icons
  (circular frame by default; diamond/rhombus frame for passives; thick black
  ink, jagged aspect-colored aura, painterly fill). Before drafting, fully reads
  the ability catalog def (INDEX + full abilityDefs TypeScript) so the
  subject matches description, application type, zone, and effect. Palette HARD:
  always Read+attach assets/art/aspects/{aspectId}.png and 1-3 existing
  same-aspect skill PNGs (approved or draft) - never paint from UI ASPECT_HEX
  alone when those files exist. Gold standard for same-aspect icon packs:
  Nature (природа / nature) - unified moss-olive family with small variation,
  diverse subjects, high detail/clarity, strong name fit (see Nature Aspect
  Icon Gold Standard). Passive abilities (user said "пассивное", or
  def/combat marks пассив / targetMode passive) must be drawn for a diamond
  medallion, not a circle. Aspect comes from the catalog def when the ability
  already exists - the user only needs the ability name (optional aspect
  override; optional parentheses = required visual motif that must not appear
  in Negatives). Enemy / враги abilities default to neutral accents from
  no_image.png, unless the ability name clearly shows an element (shadow, fire,
  cold, poison, etc.) - then use that element's palette. Use when the user
  invokes /art-round-skill or art-round-skill (e.g. /art-round-skill Приказ
  (тычок пальцем), /art-round-skill За спинами пассивное), or asks for
  round/circular/medallion/diamond skill icons - not the thin white sticker
  ability-icon canon from gemini-art-prompts.
disable-model-invocation: true
---

# Art Round Skill — Soul Split

## When to use

User wants Gemini prompts for **medallion** ability icons (circle for actives,
**diamond / rhombus** for passives). This skill is a **separate canon** from
`gemini-art-prompts` ability icons (thin white sticker + flat dark backdrop).
Do **not** mix the two styles.

## Invocation (user input)

User writes the skill name, then **ability name**. Aspect after a comma is
**optional** when the ability is already in the catalog. Optional
**parentheses** after the name are a required visual motif. Optional word
**пассивное** / **passive** marks a passive (diamond frame):

```
/art-round-skill {название способности}
/art-round-skill {название способности}, {аспект}
/art-round-skill {название способности} ({что увидеть на иконке})
/art-round-skill {название} пассивное
/art-round-skill {название} пассивное ({мотив})
```

Examples:

```
/art-round-skill дыхание дракона
/art-round-skill скорость ветра
/art-round-skill ледяной щит, лёд
/art-round-skill удар тени, тьма
/art-round-skill Приказ (тычок пальцем)
/art-round-skill За спинами пассивное
```

Parse rules:

1. Strip leading `/art-round-skill` or `art-round-skill` (with or without slash).
2. **Passive flag from invocation (optional):** if the remainder contains the
   standalone word `пассивное` / `пассивная` / `пассивный` / `passive` /
   `пассив` (case-insensitive, as its own token), set `passive = true` and
   **strip that word** from the remainder before further parsing. Do not treat
   it as part of the ability name / catalog lookup key.
3. **Parenthetical motif (optional):** if the remainder contains `(...)`, extract
   the text inside the **first** pair of parentheses as `motif`. Strip that
   `(...)` from the remainder before further parsing. The motif is a **required
   visual** the Subject must depict (translate to clear English silhouette).
   Motif overrides default bans when they conflict (e.g. finger / hand / face
   fragment) - see Motif override below.
4. If the remainder (after stripping parentheses / passive word) contains a
   comma, split on the **first comma**: param 1 = ability name, param 2 =
   optional aspect. If no comma - the whole remainder is the ability name;
   aspect is unset.
5. **Param 1** = ability name / lookup key (may be Russian). Resolve against the
   catalog **before** accents or Subject English. Do **not** treat the motif or
   the passive word as part of the catalog lookup key.
6. **Aspect resolution (catalog first):**
   - If the ability is found in INDEX / card: take aspect from the card
     (`aspect` / `aspect_id` / INDEX `аспект`). Do **not** ask the user for
     aspect.
   - Optional param 2 may be present; if it **conflicts** with the card, prefer
     the card's `aspect` / `aspect_id` for accents.
   - If the ability is **not** in the catalog and param 2 is missing or unknown -
     ask once for aspect; do not invent an aspect.
7. **Passive resolution (after catalog lookup)** - see Passive / diamond frame
   below. Invocation flag OR card/combat data can set `passive = true`.

### Motif override (parentheses)

When `motif` is set:

1. Put it in **Subject** as a concrete English visual (e.g. `тычок пальцем` →
   pointing finger jab / finger poke silhouette). Keep it readable at ~64px.
2. **Do not** put the motif or its English synonyms into **Negatives**.
3. If the motif needs a hand, finger, face fragment, or similar prop that the
   default locks ban: remove those bans from Style Lock, Framing Lock, and
   Negatives for **this prompt only**. Still forbid full characters, enemies,
   heroes, UI, text, and steampunk unless the motif explicitly asks for them.
4. Motif shapes the silhouette; the catalog card still wins for *which ability*
   (buff vs damage, ally vs foe, etc.). Do not replace the spell with a
   different effect.

## Passive / diamond frame

UI clips passives to a **rhombus** (diamond). The generated art must be drawn
**for that diamond**, not as a circle that later gets cut badly.

Set `passive = true` if **any** of these hold:

1. User added `пассивное` / `пассивная` / `пассивный` / `passive` / `пассив` in
   the invocation (already stripped from the lookup name).
2. Catalog card **Тип применения** contains `пассив` (e.g. `пассив`,
   `пассивная`).
3. INDEX column `тип` is `пассив` / `passive`.
4. Combat def (optional check) has `targetMode: "passive"` in
   `src/abilities/definitions.ts` / `src/types.ts`.

If none of the above: `passive = false` → **circular** medallion (default).

When `passive = true`:

- Use **Diamond Style Lock**, **Diamond Framing Lock**, and diamond wording in
  Layout / Subject / Panel brief / Negatives (below).
- Still the same ink / jagged aura / painterly fill language as the round
  example - only the **outer shape** changes to a diamond (point up).
- Compose the central effect so it stays readable **inside the diamond** (keep
  important silhouette away from the four sharp corners; leave margin for the
  jagged aura outside the diamond ring).
- Prefer attaching the same `ability_icon_round_example.png` for ink/aura
  language; the prompt must still demand a **diamond** frame, not a circle.
- Do **not** draw a circular medallion "to be cropped later".

## Aspect → accent colors (LOCKED primary per school)

**Pixels win over this table.** Real palette = `assets/art/aspects/{aspectId}.png`
+ existing `assets/art/skills/*.png` of that school (see Aspect Palette Lock).
The table is a **text fallback** when those files are missing, and a short
English hint for the prompt. Hex values often match UI `ASPECT_HEX` / `--aspect`
(list chips) - **UI list hex is NOT an icon lock** when art files exist (example:
necromancy UI `#8aaa78` olive vs purple skull chip). Bake English color words
from what you **saw** in the attached images, not hex digits as readable text.

| Aspect (RU / aliases / id) | Primary accent (must unify the aspect) |
|----------------------------|----------------------------------------|
| воздух, air, wind, ветер | soft silver-cyan / cool grey-blue / metallic white (`#a8c8dc`) - **desaturated silver-air**, NOT electric cyan, NOT ice-blue, NOT saturated sky blue |
| огонь, fire, flame | orange / gold / yellow-core fire (`#ff7a3d`) |
| лёд, ice, frost | cyan / teal / ice-blue (`#7ec8e8`) - more saturated than air; do not use air's silver-grey |
| тьма, dark, shadow | deep violet / shadow purple (`#8a74b0`) |
| природа, nature | olive / moss green (`#6aaa62`) |
| земля, earth | sand / stone amber (`#c4a06a`) |
| свет, holy, light | cream / honey-gold / sand-gold / warm white (`#f0e2b0`) |
| молния, lightning, storm | pale cream / eggshell bolt on deep navy (`#efe6c8` on navy) - **must match** `assets/art/aspects/lightning.png` (aspect chip). Skill refs `thunder_strike` / `chain_lightning` / `overload` only for medallion format if they match the chip; **not** cyan-ice, **not** brass-gold |
| кровь, blood | crimson / dark red (`#d45454`) |
| аркан, arcane, magic | magenta / arcane violet (`#c45ad4`) |
| алхимия, alchemy | **multi-potion craft** - NOT mono acid-green. Mix reagent colors by ability (amber oil, crimson tincture, cobalt salt, mercury silver, pale aqua elixir, soot-black powder, soft gold catalyst). Shared language: glass vials, cork, liquid splash, powders, reactions. Jagged aura may pick the motif's main reagent hue. UI chip `#8aaa55` is only a list accent, not an icon lock |
| яд, poison, toxic (не алхимия) | toxic olive / acid green / bilious yellow-green - только если способность именно **яд** (часто природа / враги), не школа Алхимии |
| зверь, beast | warm amber / tawny orange (`#d08a45`) |
| иллюзия, illusion | pale mist blue (`#8eb8d4`) |
| колдовство, witchcraft | muted violet (`#a57ad4`) |
| механика, mechanics | steel / iron / aluminum cool metal (`#a8b0bc`) - gunmetal, silver-grey plate, brushed steel; **not** brass-gold / bronze / warm amber |
| некромантия, necromancy, некро | **deep violet / royal purple** aura + cream bone - **must match** `assets/art/aspects/necromancy.png` and skills like `bone_servant` / `life_siphon` / `grave_dust`. UI list `#8aaa78` olive is **NOT** the icon lock - never paint sickly olive/bone-green as primary |
| разум, mind | soft rose / psychic pink (`#e0a0c4`) |
| мощь, might | parchment / warm steel beige (`#c9b896`) |
| скрытность, stealth | **black / grey / white** + **occasional red** for blood, cuts, punctures only (`#111` / `#888` / `#f2f2f2` + `#c43c3c`). **NOT** violet / purple / lavender. Aspect chip cream-on-charcoal is silhouette cue only - skill icons stay monochrome steel + red accents |
| охота, hunt | olive khaki (`#a3b56a`) |
| враги, enemies, enemy | **default neutral** - see Enemy accent resolution below |

### Aspect Palette Lock (CRITICAL - aspect cohesion)

Icons of the **same aspect** must read as one family in the grimoire list.

**Source of truth order (HARD - do this before GenerateImage):**

1. **`assets/art/aspects/{aspectId}.png`** (aspect chip) - **always** exists for
   hero aspects (`src/art/aspectIcons.ts`). **Read** the image (vision) and
   **attach** it as the **primary palette master**. Describe the hues you
   actually see (e.g. necromancy = dark purple mist + cream skull, not the UI
   olive hex).
2. **Existing skill icons** of the same `aspectId` under `assets/art/skills/` -
   **any status** (`одобрено`, `черновик`, `под вопросом`), as long as the file
   is real art (not byte-identical `no_image.png`). Prefer `"одобрено"` when
   present; if none approved yet, **still** use 1-3 draft icons of that school.
   **Read** them and **attach** them. They already lock the family look in the
   grimoire - matching only the hex table while drafts exist is a **failure**.
3. **Table row / UI hex** - **last resort only** when the aspect chip is missing
   **and** there are no real skill icons. Never let hex override pixels you can
   open.

If an old skill icon fights the aspect chip, **the aspect chip wins** for the
primary aura family. If skills already match the chip (usual case), match that
shared family.

Further rules:

1. **One primary hue family per aspect** (default). Saturation/value stay
   in-family with the chip + attached skills.
2. **Exception - Алхимия (`alchemy`):** cohesion is **craft language**, not one
   acid-green hue. Icons may (and should) use **different reagent / potion /
   material colors** per ability - oils, tinctures, salts, mercury, powders,
   catalysts. Do **not** force toxic olive / poison green on every alchemy
   icon. Keep shared framing (medallion, ink, glass/cork/reaction props) and
   Scale Lock; vary the liquid/material color to fit the card. Still **Read +
   attach** `aspects/alchemy.png` + existing alchemy skills for scale/craft.
3. **Secondary colors** (for mono-hue aspects): minority accents for motif
   (dust, blood flecks, leaf, ember spark). They must **not** steal the
   aspect primary. For alchemy, multiple reagent colors are the point - still
   avoid neon candy overload and keep one readable dominant color **per icon**.
4. **Never invent a brighter / more neon sibling** of the locked family
   (e.g. electric cyan for air; neon gold for light; sickly olive for
   necromancy when chip/skills are purple).
5. **Before drafting (NON-NEGOTIABLE checklist):**
   - `Read` `assets/art/aspects/{aspectId}.png`
   - `Read` 1-3 existing same-aspect skill PNGs (одобрено if any, else черновик)
   - `Read` 2–3 Nature gold-standard icons (quality bar; any aspect) - see
     Nature Aspect Icon Gold Standard; do **not** attach them as color masters
     unless the target aspect is Nature
   - Attach in GenerateImage: aspect chip + those **same-aspect** skills +
     `ability_icon_round_example_01.png` (frame/ink)
   - Prompt colors = what you saw on the **target** aspect files, not a hex guess
6. Bake into Subject: `aspect palette lock: match attached aspect chip AND
   attached same-aspect skill icons PIXEL-FOR-FAMILY - same primary accents as
   those files, not a brighter neon cousin or a different hue from the UI hex
   table; secondary motif colors minority only; quality bar: Nature aspect pack
   cohesion (unified family + diverse subjects + crisp detail + name-fit) -
   keep THIS aspect's palette`
   (alchemy: `alchemy craft lock: shared glass/reaction framing + scale;
   reagent color chosen for THIS ability, not mono acid-green`).
7. **Ice canon refs (одобрено):** `frostbolt.png`, `frost_shield.png`,
   `avalanche.png`, `frost_breath.png`, `frost_armor.png`, `crystal_cage.png`
   - soft pale cyan / ice-blue + white highlights on dark charcoal disc;
   **not** electric neon cyan, not purple-blue glow.

Air example (canon refs: `wind_speed.png`, `tornado.png`, `squall.png`): soft
silver-cyan / cool grey / metallic white sculpted wind - not electric cyan
energy blobs, not brown-as-primary dust.

Light example (canon ref pattern: `hammer_throw.png`): cream / honey-gold /
beige / charcoal - not neon yellow.

Necromancy example (chip `aspects/necromancy.png` + drafts `bone_servant` /
`life_siphon` / `grave_dust`): deep violet / royal purple energy + cream bone -
**not** sickly olive / bone-green from UI `#8aaa78`.

Stealth (**player palette lock**): black / grey / white steel and smoke; red
**only** for blood, cuts, punctures (`sever_artery`, backstab, bleed motifs).
**Not** muted violet / lavender (old drafts). Chip `aspects/stealth.png`
cream hood is shape cue only - do not paint skills violet or warm cream-gold.

Alchemy: mixture of materials and potions - amber oil, crimson tincture,
mercury silver shell, cobalt salt, pale aqua elixir - not "everything is acid
poison green".

### Nature Aspect Icon Gold Standard (HARD - bar for every aspect pack)

**Канон качества набора внутри одного аспекта:** школа **Природа** (`nature`).
Одобрено игроком как эталон. Любая новая пачка / одиночная иконка (любой
аспект, включая врагов с elemental cue) обязана тянуться к этому уровню
сплочённости и читаемости - **не** копируя зелёную палитру Природы на чужие
школы.

**Chip + refs (Read before judging / when locking Nature itself):**

- Chip: `assets/art/aspects/nature.png` (cream tree on deep forest green)
- Одобренные: `rejuvenation.png`, `root_grasp.png`, `poison_bush.png`
- Эталонная пачка (черновики, тот же бар): `briar_sting.png`,
  `grove_totem.png`, `living_palisade.png`, `thorn_swarm.png`,
  `briar_growth.png`, `grove_gift.png`, `grove_warden.png`

**Четыре критерия эталона (проверяй пачку аспекта по ним):**

1. **Единая цветовая семья** - одна primary hue family чипа/школы; внутри
   набора допустимы **небольшие** сдвиги (светлее лист / темнее кора /
   ядовитый акцент), без выпадения в чужой спектр и без neon-cousin.
2. **Разнообразие объектов** - у каждой иконки свой читаемый мотив (лист,
   корни, куст, шип, тотем, частокол, рой, цветок, страж…), не перекраска
   одного силуэта.
3. **Детализация и чёткость** - толстый ink, ясный силуэт на ~64px, painterly
   fill диска, без мыла и без edge-to-edge glow.
4. **Соответствие названию** - прямая метафора или **уместная абстракция**
   (лечение → мягкий свет/цветок; контроль → путы/частокол; AoE → рой), без
   сетки боя, цифр и UI.

**Как пользоваться эталоном для других аспектов:**

- Палитра GenerateImage: **только** чип + skills **целевого** `aspectId`
  (Огонь остаётся оранжевым и т.д.).
- Перед сдачей пачки: `Read` 2–3 иконки Природы выше как **quality bar**
  (сплочённость / разнообразие / чёткость / имя), не как color lock.
- В промпт можно явно: `quality bar: Nature aspect pack cohesion (unified
  family + diverse subjects + crisp detail + name-fit) - keep THIS aspect's
  palette`.
- Провал пачки: все иконки почти одинаковые; разный hue на каждую кнопку;
  мотив не читается из названия; деталь хуже эталона Природы при том же
  Scale Lock.

### Scale / Format Lock (CRITICAL - identical display size)

All medallion icons must look the **same size** in UI (grimoire list, skill bar).

1. **Output pixel size (HARD):** final file in `assets/art/skills/{id}.png` is
   **330×330** (канон / эталон). Allowed range **300×300 – 360×360** only if
   matching an existing approved ref of that size. **Never** leave
   512 / 1024 / other huge canvases in the skills folder - if GenerateImage
   returns a large square, **downscale to 330×330** (high-quality bicubic)
   before saving over `{id}.png`.
2. **Square canvas 1:1.** Circular medallion (or diamond for passives) centered.
3. **Medallion diameter** ~80-85% of the square - same across icons of an
   aspect; leave black/dark corners consistent with approved refs.
4. **Subject scale:** central effect occupies roughly **55-70%** of the
   medallion interior diameter - centered with a clear dark breathing margin
   between silhouette and the thick frame ring. Match approved icons of the
   same aspect when attached.
5. **Forbidden scale drift:** subject jammed edge-to-edge against the ring;
   oversized glow filling the whole disc; tiny lonely symbol in a huge empty
   circle; different ring thickness vs approved refs.
6. Thick dark frame ring + thin jagged aspect-colored outer aura - same visual
   weight language as `ability_icon_round_example.png` and the aspect masters.
7. Bake into Framing / Subject: `scale lock: same medallion size and subject
   padding as attached approved icons; subject not edge-to-edge`.

### Enemy accent resolution (`враги` / `enemies`)

Catalog aspect `враги` does **not** mean "always purple" and does **not** always
mean neutral. Resolve accents in this order:

1. **Element cue in the ability name** (param 1, card `name`, English aliases,
   and technical `id` / icon stem). If a clear element word is present, use that
   row from the accent table above - even though aspect_id is `enemies`.
2. Else **element cue in Описание** only when unmistakable as the spell's
   identity (e.g. "выпускает стрелу тьмы") - same mapping.
3. Else **neutral** matching `assets/art/skills/no_image.png`: off-white / pale
   ivory / light beige effect core; faint wispy light-gray / pale ash jagged
   outer aura; dark olive-gray weathered medallion fill. No purple, no
   elemental chroma, no neon.

Element cue → palette (same accents as the table; RU / EN / id stems):

| Cue examples | Use accents of |
|--------------|----------------|
| fire, flame, огонь, пламя, burn, жар | огонь |
| ice, frost, cold, лёд, лед, холод, freeze | лёд |
| shadow, dark, тьма, тёмн, темн, void, некро, shadowbolt | тьма |
| poison, venom, toxic, яд, отрава | яд |
| lightning, storm, thunder, молния, гроза | молния |
| nature, root, earth, природа, корень, земля | природа |
| holy, light, свет, sacred | свет |
| blood, кровь | кровь |
| arcane, magic, аркан | аркан |

Examples:

- `Стрела тьмы` / `dark-arrow` / Shadowbolt → **тьма** (violet / deep purple)
- `Приказ` (no element in name) → **neutral** `no_image.png`
- enemy fire breath named with огонь/fire → **огонь**

Do **not** invent an element from combat numbers alone. If the cue is ambiguous,
prefer neutral.

If the user names an aspect not in the table, derive a close non-neon accent pair and state it in the Subject line.

## Before writing prompts (CRITICAL - research first)

Do **not** draft the Gemini prompt until ability data is fully read. Guessing from the name alone causes mismatches (wrong shape, wrong effect, invented props).

1. Parse invocation → ability name (+ optional aspect override + optional
   parenthetical `motif` + optional passive word).
2. Open [`design/abilities/INDEX.md`](../../../design/abilities/INDEX.md). Find
   the row by **название** (param 1, without motif / without `пассивное`). Note
   `id`, `aspect_id`, `аспект`, `тип`, and `крючок`. Do not require the user to
   pass aspect for a catalog hit.
3. If no INDEX match: search `src/abilities/abilityDefs/**/*.ts` by `name` /
   Russian aliases. If still missing - ask once for ability (and for
   aspect if unset); do **not** invent a card or visual from the name alone.
4. Read the matched def **in full** (`src/abilities/abilityDefs/{aspect_id}/{id}.ts`):
   - fields: `id`, `icon`, `name`, `aspectId` ← **source of aspect for accents**
   - `description`, `application`, `zoneLabel`, `effect`, `numbers`, `extra` (if any)
   - for `зона`: the whole `zone` object (anchor, rows, notes) - use only as **visual metaphor** (direction, spread, focus), never draw a grid / UI / numbers
5. Resolve **Passive / diamond frame**: invocation flag, INDEX `тип`, def
   `application`, and optional `combat.targetMode: "passive"`. Choose
   circle vs diamond locks before drafting.
6. Map accents: for normal aspects use the table; for `враги` / `enemies` run
   **Enemy accent resolution** (element cue in name → elemental palette;
   otherwise neutral `no_image.png`).
7. **Aspect Palette Lock + Scale Lock + Nature quality bar:** find 1-3
   `status: "одобрено"` icons of the same `aspectId` in `assets/art/skills/`
   (INDEX / defs). Those are **palette and size masters** - attach them. If
   regenerating a draft that drifted, match the masters, not the drifted file.
   Also `Read` Nature gold-standard icons for cohesion/diversity/clarity/name-fit
   (do not recolor other aspects green).
8. If motif is set, plan Subject + Negatives per Motif override (never ban the
   requested motif).
9. If the def `icon` already points at a real file under `assets/art/skills/` (not `no_image.png`), glance at it so the new prompt stays consistent with an approved look when regenerating. For enemy skills on the **neutral** path, keep
   [`assets/art/skills/no_image.png`](../../../assets/art/skills/no_image.png) in
   mind as the color reference (attach in Gemini when useful).
10. Optionally cross-check combat wiring in `src/abilities/definitions.ts` / `src/abilities/catalog.ts` only if the def is ambiguous; **catalog def wins** for what the icon should depict.
11. Prefer attaching [`assets/art/approved/ability_icon_round_example.png`](../../../assets/art/approved/ability_icon_round_example.png) as style reference (framing / ink / medallion) **plus** the aspect palette masters from step 7. For enemy abilities on the **neutral** path, also attach `no_image.png` for palette. Passive prompts still attach the round example for ink language, but demand a **diamond** frame in the text.
12. Output path after approval: `assets/art/skills/{icon from def, or id}.png` (crop one panel from the sheet).

### Ground the Subject from the card (do not invent)

Build the English Subject from researched facts only:

| Card field | Use in Subject |
|------------|----------------|
| name / Описание | primary magical silhouette and action verb |
| Тип эффекта | damage → strike / blast / projectile; shield / buff → protective form; DoT / debuff → lingering mark / curse motif; stun / control → binding / impact freeze |
| Тип применения | `цель` → focused single-target symbol; `зона` → cone / area / directional burst matching the zone metaphor; `на себя` → self-aura / personal ward; `все враги` → wide / omnidirectional pulse; `пассив` → always-on aura / ward / stance mark (and forces **diamond** medallion) |
| Зона (if any) | direction and shape only (e.g. forward cone upward from source, ring around anchor) - no grid cells, no letters X/A/B |
| Аспект + accents | jagged aura + effect colors from the aspect table |
| Числа / Доп | intensity and secondary motifs only if they are **visible magic** (burn embers, ice shards, blood drops). Ignore cooldown, mana, and raw numbers. "Пассивная" in Доп reinforces diamond frame |

**Forbidden inventions (default):** full characters, full faces, hands, enemies,
heroes, UI, damage digits, aspect logos as text, steampunk / brass-gear props,
or a different spell than the card (e.g. do not draw a fireball for a breath
cone, or a weapon swing for a pure self-buff).

**Exception:** a parenthetical `motif` may require a hand, finger, face fragment,
or similar prop - then that prop is allowed and must appear. Still no full
character cast, no UI, no steampunk unless requested.

If the user name disagrees with the catalog card, **trust the catalog** and still
depict that ability. Aspect accents always come from the card's `aspect` /
`aspect_id` when the ability exists in the catalog (optional param 2 is ignored
on conflict).

## Hard rules

- English prompts only.
- **ONE single prompt** — style, setting, layout, framing, subject, diversity, negatives in one block.
- **Reply with ONLY the prompt** — nothing else outside one code fence.
- Always include Style Lock (Round **or** Diamond by passive) + matching negatives.
- Passives → diamond medallion; actives → circular medallion. Never draw a circle for a known passive.
- Always **3×3 contact sheet** of the **same** ability (composition / angle / intensity only).
- Even gutters; no labels, numbers, captions inside the image.
- **Magic-only visual.** No steampunk, brass gears, cogs, lenses, valves, or industrial machinery. If the ability is explicitly alchemy / engineer / bomb craft, use fantasy craft props only - still not steampunk.
- Do **not** use the thin white sticker outline from unit/portrait canon.
- Do **not** invent a competing slant that drifts from `ability_icon_round_example.png` ink language (shape may be diamond for passives).
- Do **not** write the prompt before completing the research steps above.

## Locked look (match round example ink; shape = circle or diamond)

Locked look ink/aura = `ability_icon_round_example.png` (circle reference). Shape
depends on `passive`:

- **Active (`passive = false`):** **Circular medallion** — thick dark circular
  ring + thin **jagged / sketchy aspect-colored outer aura**
- **Passive (`passive = true`):** **Diamond / rhombus medallion** (point up) —
  thick dark diamond frame ring + the same jagged aspect-colored outer aura
  outside the diamond edges. Same ink weight and painterly fill as the round
  canon; **not** a circle.
- Central magical effect large and readable, **heavy variable-width black ink outlines**
- **Painterly / textured** fill inside the medallion (subtle brush grain, radial vignette) — not flat solid void
- High-contrast aspect accent colors from the **Aspect Palette Lock** (one
  primary family per school; secondary motif colors minority only)
- Bright core / highlights stay **inside** that aspect family (no neon sibling hues)
- Subject scale matches **Scale / Format Lock** (same medallion size and
  breathing margin as approved siblings)
- Hand-drawn inked fantasy game skill icon (Hades / Darkest Dungeon adjacent punch) - not photoreal, not soft airbrush anime
- No full character, no full face, no text, no UI, no white sticker outer outline
- No hands by **default**; allow hand / finger / motif prop when user set a
  parenthetical motif that requires them
- Enemy (`враги`) accents: default neutral per `no_image.png`; if the ability
  name clearly shows an element (shadow / fire / cold / poison / …), use that
  element's palette from the accent table instead

## Setting (always weave in)

```
Setting: medieval fantasy dark-magic game world; pure magical effect only - no steampunk, no gears, no brass machinery.
```

## Round Style Lock (actives — `passive = false`)

Default (no hand/finger motif):

```
Style lock - ROUND MEDALLION ABILITY ICON CANON (must match attached ability_icon_round_example.png for frame/ink, attached assets/art/aspects/{aspectId}.png for primary palette, AND attached same-aspect skill icons - approved or draft - for palette + scale): stylized 2D dark-fantasy game SKILL ICONS as CIRCULAR medallions - thick dark circular frame ring, thin jagged sketchy aspect-colored energy/aura strokes outside the ring matching the LOCKED aspect primary accents from those attached files (not UI hex alone), central magical effect LARGE and readable but with consistent breathing margin (subject ~55-70% of interior, NOT edge-to-edge) with HEAVY variable-width BLACK ink outlines (chunky comic ink OK here), painterly textured dark fill inside the circle with subtle brush grain and soft radial vignette (NOT flat empty solid, NOT busy scene), RICH in-family aspect-accent color with bright luminous core/highlights ON that same family (no neon sibling hues, secondary motif colors minority only), high contrast for ~64px readability - no thin white sticker outline, no full character, no full face, no hands, no text, no watermark, no UI, no neon candy glow, no steampunk gears or brass machinery, no 3D render. Match circular framing, medallion diameter, subject padding, ink weight, jagged outer aura language, painterly medallion fill, and punch of the attached masters; only the ability subject changes.
```

## Diamond Style Lock (passives — `passive = true`)

Default (no hand/finger motif):

```
Style lock - DIAMOND MEDALLION PASSIVE ABILITY ICON CANON (same ink / aura / fill language as attached ability_icon_round_example.png, attached assets/art/aspects/{aspectId}.png for primary palette, AND attached same-aspect skill icons - approved or draft - for palette + scale, but OUTER SHAPE IS A DIAMOND / RHOMBUS, NOT A CIRCLE): stylized 2D dark-fantasy game SKILL ICONS as DIAMOND medallions (rhombus, point UP) - thick dark diamond frame ring, thin jagged sketchy aspect-colored energy/aura strokes outside the diamond edges matching the LOCKED aspect primary accents from those attached files (not UI hex alone), central magical effect LARGE and readable INSIDE the diamond with consistent breathing margin (subject ~55-70% of interior, NOT edge-to-edge) with HEAVY variable-width BLACK ink outlines (chunky comic ink OK here), keep silhouette clear of the four sharp corners, painterly textured dark fill inside the diamond with subtle brush grain and soft radial vignette (NOT flat empty solid, NOT busy scene), RICH in-family aspect-accent color with bright luminous core/highlights ON that same family (no neon sibling hues, secondary motif colors minority only), high contrast for ~64px readability - no circular medallion, no round frame, no thin white sticker outline, no full character, no full face, no hands, no text, no watermark, no UI, no neon candy glow, no steampunk gears or brass machinery, no 3D render. Match ink weight, subject padding, jagged outer aura language, painterly medallion fill, and punch of the attached masters; change only the frame to diamond and the ability subject.
```

When motif requires a hand / finger / similar prop, use the same lock (round or
diamond) but **drop** `no hands` (and any other ban that would block the motif).
Keep bans on full character cast, UI, text, steampunk, neon, 3D.

For enemy abilities on the **neutral** path, also bake in: accents match
attached `no_image.png` (off-white / pale ivory core, light-gray jagged aura,
dark olive-gray fill) - no purple, no violet, no elemental chroma. If Enemy
accent resolution picked an element from the name, bake that element's accents
instead (and do not force the neutral ban on that element's colors).

## Layout Lock

Active (`passive = false`):

```
Layout: single square image, clean 3x3 contact sheet of NINE equal panels with thin even dark gutters, no labels, no numbers, no captions. Each panel is one complete circular medallion skill icon that reads clearly at ~64px; leave a small safe margin so the jagged outer aura stays fully inside each panel (no clipping, no crossing gutters).
```

Passive (`passive = true`):

```
Layout: single square image, clean 3x3 contact sheet of NINE equal panels with thin even dark gutters, no labels, no numbers, no captions. Each panel is one complete DIAMOND / RHOMBUS medallion skill icon (point up) that reads clearly at ~64px; leave a small safe margin so the jagged outer aura stays fully inside each panel (no clipping, no crossing gutters).
```

## Framing Lock

Active default (`passive = false`):

```
Framing per panel: one circular medallion - thick dark ring, jagged aspect-colored outer aura in LOCKED aspect primary accents, one clear magical effect centered and large inside the circle (~55-70% of interior with breathing margin to the ring, match attached approved icons) on a painterly textured dark fill; no full character, no text, no gears, no brass gadgets, no steampunk props, no white sticker outline, no edge-to-edge subject.
```

Passive default (`passive = true`):

```
Framing per panel: one DIAMOND / RHOMBUS medallion (point up) - thick dark diamond ring, jagged aspect-colored outer aura outside the diamond edges in LOCKED aspect primary accents, one clear magical effect centered and large inside the diamond (~55-70% of interior with breathing margin, match attached approved icons) on a painterly textured dark fill, silhouette kept away from the four sharp corners; no circular frame, no full character, no text, no gears, no brass gadgets, no steampunk props, no white sticker outline, no edge-to-edge subject.
```

With hand/finger motif: same framing (circle or diamond), but explicitly allow
the motif prop (e.g. "a single pointing finger / finger-poke silhouette is
allowed and required").

## Diversity Lock

```
Diversity: same ability concept in every panel; only composition, angle, and effect intensity vary.
```

## Output format (CRITICAL)

Reply with **only** one prompt:

```
{Round Style Lock OR Diamond Style Lock — pick by passive; motif-adjusted if needed}

Setting: medieval fantasy dark-magic game world; pure magical effect only - no steampunk, no gears, no brass machinery.

{Layout Lock — circle or diamond by passive}

{Framing Lock — circle or diamond by passive; motif-adjusted if needed}

Subject / theme: {English name from card} - {1 short clause from Описание + Тип эффекта + visual metaphor from Тип применения / Зона}{; REQUIRED motif: … if parentheses were set}; same spell/effect in every panel; aspect {card aspect} with accents {colors seen on attached aspect chip + same-aspect skills} for jagged ring aura and effect; aspect palette lock: match attached aspect chip AND attached same-aspect skill icons PIXEL-FOR-FAMILY - same primary accents as those files (not UI hex alone), secondary motif colors minority only; quality bar: Nature aspect pack cohesion (unified family + diverse subjects + crisp detail + name-fit) - keep THIS aspect's palette; scale lock: same medallion size and subject padding as attached same-aspect icons - subject ~55-70% of interior, not edge-to-edge; silhouette inside the {circular|diamond} medallion{; PASSIVE diamond frame if passive}.

{Diversity Lock}

Panel brief: nine variations of the SAME {circular|diamond} medallion ability icon - composition, angle, and effect intensity only; keep palette and scale locked across all panels.

Negatives: {active OR passive negatives block below}
```

**Active negatives** (`passive = false`):

```
Negatives: photorealistic, semi-realistic, 3d, cgi, soft airbrush anime, missing circular frame, square icon without medallion ring, diamond frame, rhombus icon, thin white sticker outline, thick white outline, heavy white border, chunky white sticker stroke, flat solid empty void background, busy photo landscape, ornate baroque frames, full character, full body, different ability concepts across panels, wrong spell concept, mismatched ability effect, weak muddy silhouette, neon candy glow, electric neon cyan (unless ice), oversaturated wrong-aspect hues, dominant secondary color stealing aspect primary, subject edge-to-edge against ring, oversized fill touching frame, inconsistent medallion scale vs references, washed-out colors, muddy grey-brown palette as primary (unless earth/dust minority motif), steampunk, gears, cogs, brass machinery, valves, lenses, mechanical props, clockwork, text, watermark, UI, grid, damage numbers, blurry, uneven panel sizes, labels, numbers, captions, collage with white borders, aura clipped by panel edge, medallion crossing gutters
```

**Passive negatives** (`passive = true`):

```
Negatives: photorealistic, semi-realistic, 3d, cgi, soft airbrush anime, circular medallion, round frame, circular ring, missing diamond frame, square icon without diamond medallion ring, thin white sticker outline, thick white outline, heavy white border, chunky white sticker stroke, flat solid empty void background, busy photo landscape, ornate baroque frames, full character, full body, different ability concepts across panels, wrong spell concept, mismatched ability effect, weak muddy silhouette, neon candy glow, electric neon cyan (unless ice), oversaturated wrong-aspect hues, dominant secondary color stealing aspect primary, subject edge-to-edge against ring, oversized fill touching frame, inconsistent medallion scale vs references, washed-out colors, muddy grey-brown palette as primary (unless earth/dust minority motif), steampunk, gears, cogs, brass machinery, valves, lenses, mechanical props, clockwork, text, watermark, UI, grid, damage numbers, blurry, uneven panel sizes, labels, numbers, captions, collage with white borders, aura clipped by panel edge, medallion crossing gutters, silhouette crushed into diamond corners
```

**Negatives rules:**

- Default may still list `hands` / `face` when motif does **not** need them.
- If motif needs hand / finger / face fragment: **omit** `hands`, `finger`,
  `pointing hand`, `face`, and any synonym that would ban the motif.
- Never put the motif (or its English synonyms) in Negatives.
- For enemy / `враги` on the **neutral** path only: add to Negatives:
  `purple, violet, magenta, neon purple, elemental chroma, saturated fantasy element glow`.
- For enemy abilities with an **element cue**: do **not** ban that element's
  colors; still ban unrelated neon / wrong-element chroma if helpful.
- Never mix circle and diamond bans wrong-way: actives ban diamond; passives ban
  circle / round frame.

## Subject writing tips

- Research the catalog card first (INDEX + full `.md`). Param 1 is only a lookup key; aspect is taken from the card when present. The Subject must match the card, not a free reinterpretation of the name.
- Resolve passive early: user `пассивное` OR card/INDEX/combat пассив → **diamond** locks; else circle.
- Translate the card’s magical action into a clear English silhouette (projectile, cone breath, shield dome, hammer of light, shadow slash mark, etc.).
- If parentheses set a motif, weave it into Subject as required visual; do not abstract it away into a vague sigil.
- Keep **one** ability across all nine panels.
- Put accent colors on both the jagged outer aura and the central effect -
  **Aspect Palette Lock** primary family. Secondary motif colors minority only.
  For enemy skills: element-from-name if clear, else neutral `no_image.png`.
- Enforce **Scale / Format Lock**: same medallion size and subject padding as
  attached same-aspect skill icons.
- Enforce **Nature Aspect Icon Gold Standard** as quality bar (unified family,
  diverse subjects, crisp detail, name-fit) without stealing Nature green onto
  other aspects.
- Prefer verbs and nouns from **Описание** / **Тип эффекта**; skip mana, cooldown, and numeric values in the prompt.
- For passives, say diamond / rhombus medallion in Subject and Panel brief; keep
  the effect readable inside the diamond (not a round icon awaiting crop).
- After the user picks a panel: crop to square PNG → `assets/art/skills/{icon from card}.png` and wire via `src/art/abilityIcons.ts` if needed.
- Workflow note (NOT in the reply): **Read + attach** `assets/art/aspects/{aspectId}.png`
  (palette master), 1-3 existing same-aspect skill icons (одобрено if any, else
  черновики), and `ability_icon_round_example.png` (frame/ink). **Read** Nature
  gold-standard icons as quality bar. Do **not** skip chip/skills and paint from
  UI hex alone. For enemy skills on the neutral path also attach `no_image.png`;
  bake references into the prompt.

## After user approves / corrects style

1. Save under `assets/art/skills/{ability_id}.png` at **330×330** (range
   300–360 only when matching a ref). Downscale from GenerateImage output if needed.
2. If replacing the round-icon canon, update `approved/ability_icon_round_example*.png` + this skill together.
3. If the user elevates another aspect pack above Nature as the cohesion
   gold standard, update **Nature Aspect Icon Gold Standard** (or rename the
   section) in this skill and the cross-links in `create-ability` /
   `gemini-art-prompts` together.
4. Do not change `gemini-art-prompts` Style Bible / enemy portraits unless the
   user explicitly asks.
5. Do not mass-regenerate old assets unless asked.
