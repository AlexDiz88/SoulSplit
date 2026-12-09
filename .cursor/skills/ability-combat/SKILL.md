---
name: ability-combat
description: >-
  Soul Split: тайминг способностей в бою (мгновенные vs каст, доставка урона
  через VFX, полоса каста, автоатака). Обязательный аудит при одобрении способности,
  переносе в Battle.ts, смене castTime, переделке VFX или переработке урона/эффектов.
---

# Ability Combat - тайминг и доставка эффекта

Используй этот скилл **после** одобрения карточки (или при любом изменении боевой логики способности). Дизайн карточки делает `create-ability`; перенос статуса и VFX - `ability-approve.mdc`. Этот скилл - **строгий контракт боя**.

Канон: [ABILITY_COMBAT_TIMING.md](../../../design/meta/ABILITY_COMBAT_TIMING.md).

## Когда запускать

1. Пользователь одобрил способность героя - **последний шаг** перед «готово»: пройти чеклист ниже.
2. Меняется `castTime`, урон, зона, VFX, `case` в `Battle.ts` или premium-VFX способности.
3. Чинится баг: «урон раньше анимации», «промах не работает», «автоатака встала на мгновенной кнопке».

## Шаг 0. Прочитай карточку и код

- Деф: `src/abilities/abilityDefs/{aspect}/{id}.ts` - `application`, `castTime`, `combat`, `extra`.
- Бой: `src/combat/Battle.ts` - `performCast`, `resolveAbility`, `case "{id}"`.
- VFX: `src/vfx/VfxManager.ts` + `src/vfx/premium/*Vfx.ts`.
- Эталоны:
  - снаряд + промах: `ice_arrow` + `occupantAtImpact`
  - мгновенный удар: `sever_artery`
  - щит без задержки механики: `ice_shield`
  - враг с кастом: `dark_arrow` + `Unit.beginCast`

## Шаг 1. Класс активации

| Условие | Класс | Автоатака героя |
|---------|--------|------------------|
| Нет `castTime` / `null` / `0` и нет канала | **Мгновенная** | Не останавливается (цель; см. техдолг) |
| `castTime` > 0 в дефе и `combat.effects.castTime` | **Каст** | Стоит на время подготовки |
| `channelStages` > 0 в `combat.effects` | **Канал** | Стоит на `channelTime`; полоса **сливается**; стадии по таймеру |

Проверки:

- [ ] Значения `castTime` в корне дефа и в `combat.effects` **совпадают**.
- [ ] Для каста длительность в бою учитывает `castSpeed` через `castDuration(base, getStat(sheet, "castSpeed"))` (когда подключено к герою).
- [ ] На подготовке каста герой: `beginCast(id, duration)`, прогресс на **отдельной** полосе под портретом (как у врага, не путать с полосами автоатаки).
- [ ] Тяжёлые AoE / `все враги` с сильным дебаффом в карточке обычно имеют каст 1-3 с (баланс в `create-ability/format.md`).

## Шаг 2. Канал доставки

Выбери и зафиксируй в голове (при необходимости одной строкой в `extra` карточки):

- **`instant_frame`** - урон/статусы в кадр старта применения.
- **`projectile_impact`** - только в колбэке прилёта VFX.
- **`zone_after_vfx`** - после `await` зонального VFX, по `unitAtCell` на клетках узора.
- **`self_buff_sync`** - бафф герою до/в начале VFX.

Чеклист:

- [ ] Нет `dealAbilityDamage` / `addStatus` **до** `await` снаряда, если канал - `projectile_impact`.
- [ ] Для снаряда прицел `aimCell` берётся при старте фазы применения; на прилёте - `occupantAtImpact` или `sameEnemyOnCell`, иначе «ПРОМАХ».
- [ ] Для зоны с волной урон совпадает с обещанием карточки (часто - кто на клетке в конце волны).
- [ ] Самобаффы не ждут конца длинного VFX для механики щита/баффа.

## Шаг 3. Фазы `performCast` (целевой пайплайн)

Реализация должна стремиться к такому порядку:

```
подтверждение цели
  → оплата маны, КД, GCD
  → если castTime > 0: подготовка (beginCast, стоп автоатаки, полоса каста)
  → resolveAbility (старт VFX и доставка по каналу)
  → колбэки VFX применяют урон
```

В коде:

- `this.casting` - очередь/телеграф; автоатака паузится только на `hero.cast`.
- **Антипаттерн:** весь `castTime` только внутри premium-VFX без `runHeroCastPrep` / полосы каста.

## Шаг 4. VFX

- [ ] Premium-VFX принимает колбэк удара (`onImpact`, `onArrive`, аналог).
- [ ] Screen shake / вспышки на фазе удара, не на кадре клика (для снарядов).
- [ ] `VfxManager` пробрасывает колбэки; тяжёлая анимация в `premium/`, не голый `ring` как единственный эффект (см. `ability-approve.mdc`).
- [ ] Визуальный заряд у кастера **после** подготовки или как часть выпуска, не как единственный таймер каста.

## Шаг 5. Цели и телеграф

- [ ] `targetMode`, `reach`, телеграф в `performCast` / hover согласованы с `combat`.
- [ ] Для `enemy` - живая цель на клетке при ударе, где требуется.
- [ ] Зонные хелперы (`*Cells`) совпадают с карточкой и hover.

## Шаг 6. Статусы и прерывание

- [ ] DoT potency через `scaleDotPotency` где принято в соседних способностях аспекта.
- [ ] `sourceAbilityId: def.id` на статусах с кнопки.
- [ ] Если карточка бьёт по кастующему врагу: `interruptUnitCast` где уместно (`crystal_cage`, отброс).

## Шаг 7. Регрессия каталога

- [ ] `AbilityId` в `types.ts`, иконка, `ABILITY_BY_GRIMOIRE_ID`, статистика кастов.
- [ ] INDEX и `status: одобрено` согласованы.

## Таблица быстрой классификации (герой, одобрено)

| id | Класс | Канал | Заметка |
|----|--------|--------|---------|
| ice_arrow | мгновенная | projectile_impact | эталон промаха |
| fireball | мгновенная | projectile_impact | |
| hammer_throw | мгновенная | projectile_impact | |
| dawn_barrier | мгновенная | self_buff_sync | щит 62 + снятие одного дебаффа |
| sanctifying_ray | мгновенная | projectile_impact | +20 при any_debuff |
| halo_ring | мгновенная | zone_after_vfx | пустой клик, асим. кольцо 30/24 + blind −30% |
| solar_requiem | каст 2.5 | multi_callback после волны | blind −35% всем |
| judgment_seal | мгновенная | projectile_impact | метка без урона; next light +30% |
| healing_light | мгновенная | self_buff_sync | heal 52 |
| radiant_pillar | мгновенная | zone_after_vfx | столбец 3 + blind −30% |
| blight_smite | мгновенная | projectile_impact | +22 vs necromancy/dark |
| martyr_oath | мгновенная | self_buff_sync | regen 12/с + exposed +15% |
| sever_artery | мгновенная | instant_frame | |
| ice_shield | мгновенная | self_buff_sync | |
| shadow_strike | мгновенная | projectile_impact / рывок | sameEnemyOnCell |
| shadow_mark | мгновенная | projectile_impact | метка без урона |
| backstab | мгновенная | projectile_impact | 32 / 58 с меткой + forceCrit + снятие |
| vanish | мгновенная | self_buff_sync | hide 2.5 с + shadow_amp +40% |
| silent_blade | мгновенная | projectile_impact | silence 2.5 с; метка +10 |
| shadow_veil | мгновенная | self_buff_sync | физ. уклонение +35% 5 с |
| dagger_fan | мгновенная | zone_after_vfx | пустой клик, ±1 col; метка +8 |
| smoke_screen | мгновенная | zone_after_vfx | ortho 4; blind −35% 4 с |
| blade_whisper | каст 2 | multi_callback после волны | 12 всем + slow −25% 3 с |
| flame_cone | мгновенная | zone_after_vfx | |
| frost_breath | мгновенная | zone_after_vfx | ближний ряд |
| avalanche | каст 2.5 | multi_callback после волны | подготовка в бое, VFX без windup |
| arcane_missiles | канал 3×1 с | projectile_impact на стадию | стадии в тике боя, срыв на hard CC |
| titan_might, wind_speed, demoralizing_shout | мгновенная | instant_frame / self_buff_sync | |
| crushing_blow | мгновенная | projectile_impact (рывок) | ближний ряд, стан 1.8 с |
| shoulder_charge | мгновенная | projectile_impact | pull на 1 шаг к герою |
| titan_stomp | мгновенная | zone_after_vfx | ряд 3: 24+стан / 18 |
| wound_suppress | мгновенная | projectile_impact | heal −50% 6 с |
| iron_bastion | мгновенная | self_buff_sync | DR −25% + блок +25% |
| steel_mirror | мгновенная | self_buff_sync | первая ability −40% + riposte 22 |
| stunning_roar | каст 2.5 | multi_callback после волны | стан 1.2 с всем |
| line_break | мгновенная | zone_after_vfx | диагональ 3 + slow −25% 3 с |
| beast_bite | мгновенная | instant_frame | метка добычи +25% входящего |
| claw_sweep | мгновенная | zone_after_vfx | горизонталь 40/26 |
| pounce | мгновенная | projectile_impact (рывок) | стан 1.5 с при any_debuff+DoT |
| pack_roar | мгновенная | instant_frame | урон всем + atk −25% 3 с |
| beast_hide | мгновенная | self_buff_sync | −35% входящего + reflect 10% |
| boar_spirit | мгновенная | zone_after_vfx (по клеткам) | столбец, falloff −15%/цель |
| phantom_shot | мгновенная | projectile_impact | next_auto_miss |
| image_reflect | мгновенная | self_buff_sync | первый удар поглощён |
| ether_breach | мгновенная | zone_after_vfx | крест, пустой клик |
| mirage_ripple | мгновенная | multi_callback после волны | slow −25% 4 с |
| blindside | мгновенная | projectile_impact | цель + ortho-сосед |
| mirage_seal | мгновенная | projectile_impact | метка без урона |
| guise_shatter | мгновенная | projectile_impact | 26 / 50 с печатью |
| lie_halo | мгновенная | zone_after_vfx | кольцо + blind −30% |
| deceit_veil | мгновенная | self_buff_sync | точность по герою −35% |
| phantom_choir | каст 2.5 | multi_callback после волны | next_auto_miss всем |
| frost_brand | мгновенная | projectile_impact | метка без урона |
| ice_shard | мгновенная | projectile_impact | 26 / 50 с клеймом + хрупкость без |
| frost_wreath | мгновенная | delayed zone (1.5 с) | кольцо + slow −25%; бренд +10 без снятия |
| bitter_chill | каст 2 | multi_callback после волны | slow −30% всем |
| flame_carapace | мгновенная | self_buff_sync | щит + DR -15% + thorns 12 огня |
| heat_brand | мгновенная | projectile_impact | метка без урона |
| heat_rupture | мгновенная | projectile_impact | 24 / 48 с клеймом + burn |
| coal_trail | мгновенная | zone_after_vfx | диагональ 3 + поле 6/с 4 с |
| ash_ring | мгновенная | delayed zone (1.5 с) | ortho 4; бренд +10 без снятия |
| hellish_heat | каст 2.5 | multi_callback после волны | burn amp + refresh |
| twin_hearth | мгновенная | zone_after_vfx | пустой клик, ±1 col |
| heat_fall | каст 2 | delayed cell (1 с) | бренд +12 без снятия |
| thunder_strike | мгновенная | projectile_impact | шок +1 стак |
| overload | мгновенная | self_buff_sync | следующая молния +50% |
| arc_split | мгновенная | zone_after_vfx | 40/28/28 + шок |
| chain_lightning | мгновенная | multi_callback прыжки | манхэттен 1, 100/75/50/25% |
| thunder_pillar | мгновенная | zone_after_vfx | столбец 36/24 |
| spark_armor | мгновенная | self_buff_sync | мили-ответ 14 + шок |
| sky_nail | каст 1.5 | delayed zone 1.2 с | клетка на конец каста |
| shock_devour | мгновенная | projectile_impact | съедает стаки шока |
| static_field | мгновенная | zone field DoT | пустой клик, 4 угла |
| deafening_peal | каст 2.5 | multi_callback после волны | interrupt + stun 1.2 |
| evil_eye | мгновенная | projectile_impact | atk −30% 4 с |
| mana_offering | мгновенная | self_buff_sync | extraMana 30 + heal 45 |
| rot_seal | мгновенная | projectile_impact | метка без урона |
| curse_rupture | мгновенная | projectile_impact | 26 / 52 печать / 36 any_debuff |
| skew_hex | мгновенная | zone_after_vfx | клин 36/24 + slow −25% |
| twin_bonds | каст 1.5 | projectile_impact | связь ortho + зеркало 40% |
| blight_whisper | каст 2.5 | multi_callback после волны | atk −25% всем |
| hex_field | мгновенная | delayed zone 1.5 с | 4 угла + blind −30% |
| plague_band | мгновенная | zone_after_vfx | ряд 30/20 + blight DoT; печать +10 |
| blight_transfer | мгновенная | projectile_impact | перенос печати ≤2 +18 |
| bone_servant | мгновенная | self_buff_sync (призыв) | слот призыва как wolf_spirit |
| life_siphon | канал 5×0.5 с | projectile_impact на стадию | лечение 50% тика вверх |
| grave_dust | мгновенная | zone_after_vfx | decay 8/с 4 с, диагонали |
| grave_whisper | каст 2.5 | multi_callback после волны | atk −30% 4 с всем |
| devour_minion | мгновенная | self_buff_sync | съедает прислужника |
| taint_brand | мгновенная | projectile_impact | метка; heal 25 на kill |
| ash_pillar | мгновенная | delayed column 1.8 с | 28/18 + бренд +12 |
| soul_reaper | мгновенная | projectile_impact | 28 / 54 бренд / 48 execute |
| bone_retort | мгновенная | self_buff_sync | щит 55 + thorns 14 |
| rot_command | каст 1.5 | self_buff_sync | summons +40% atk + decay on hit |
| blood_tithe | мгновенная | self_buff_sync | жертва HP + amp Крови + вампиризм |
| open_vein | мгновенная | projectile_impact | bleed 10/с 5 с |
| crimson_spray | мгновенная | zone_after_vfx | клин к герою 38/26 + bleed |
| blood_pulse | каст 2.5 | multi_callback после волны | bleed всем |
| scarlet_reap | каст 1.8 | projectile_impact | жертва HP; bleed amp + heal |
| crimson_shell | мгновенная | self_buff_sync | жертва HP + щит 58 |
| blood_brand | мгновенная | projectile_impact | метка без урона |
| sanguine_burst | мгновенная | projectile_impact | 24 / 50 метка / 36 bleed |
| scarlet_arc | мгновенная | delayed zone (1.6 с) | кольцо; бренд +12 без снятия |
| blood_rite | каст 2 | multi_callback после волны | heal 10 за bleed-цель |
| bolt_strike | мгновенная | projectile_impact | бонус +16 при устройстве на клетке |
| gear_carapace | мгновенная | self_buff_sync | щит + физ DR −25% |
| assault_turret | каст 1.5 | device field | турель 6 с, тик 1.5 с |
| spring_trap | мгновенная | device field | мина; trigger on enter |
| clockwork_charge | мгновенная | delayed cell 2 с | срыв на клетке |
| sync_salvo | мгновенная | instant_frame | триггер всех устройств |
| chamber_feed | мгновенная | self_buff_sync | −3 с КД Механики |
| saw_strip | мгновенная | zone field DoT | ряд 3, 7/с 4 с |
| magnetic_clamp | мгновенная | projectile_impact | root 2.5 с |
| emp_pulse | каст 2.5 | multi_callback после волны | interrupt + blind −25% |
| briar_sting | мгновенная | projectile_impact | яд 7/с 4 с |
| grove_totem | мгновенная | device field | тотем 6 с, импульс 1.5 с крест |
| living_palisade | мгновенная | zone_after_vfx | столбец 3, только root 2.2 с |
| thorn_swarm | каст 2.5 | multi_callback после волны | яд: +8 и root 1.5 с |
| briar_growth | мгновенная | zone field DoT | 4 клетки, 6/с 4 с + slow −25% 3 с |
| grove_gift | мгновенная | self_buff_sync | heal 48 + один дебафф |
| grove_warden | мгновенная | self_buff_sync (призыв) | слот призыва как wolf_spirit |
| true_shot | мгновенная | projectile_impact | 42 физ |
| hunter_mark | мгновенная | projectile_impact | метка без урона |
| quarry_break | мгновенная | projectile_impact | 26 / 52 с меткой + снятие |
| steel_snare | мгновенная | trap field | капкан; trigger on enter; root 1.5 |
| hunting_hound | каст 1.5 | self_buff_sync (призыв) | слот призыва как wolf_spirit |
| skew_hail | мгновенная | zone_after_vfx | диагональ 3; метка +8 |
| drive_call | каст 2.5 | multi_callback после волны | slow −25% всем |
| hunter_fervor | мгновенная | self_buff_sync | atk +30% 5 с |
| silent_noose | мгновенная | delayed zone 2 с | 4 угла; slow −25%; метка +8 |
| counter_shot | мгновенная | self_buff_sync | первый удар - ответ 28 физ |
| will_strike | мгновенная | projectile_impact | stun 1.5 / 2.2 +10 по Печати воли |
| dominate | каст 1.5 | projectile_impact | charm 4 / 5.5 по печати |
| thought_silence | мгновенная | projectile_impact | silence 3 с |
| will_seal | мгновенная | projectile_impact | метка без урона |
| mind_exchange | мгновенная | zone_after_vfx (swap) | обмен с дальним + slow −25% |
| panic_ring | мгновенная | zone_after_vfx | пустой клик, fear + slow |
| attention_rift | мгновенная | zone_after_vfx | диагональ 18 + blind −35% |
| oblivion_field | мгновенная | zone field silence | пустой клик, молчание на клетках |
| mind_ward | мгновенная | self_buff_sync | щит 55 + первый CC −50% |
| terror_chorus | каст 2.5 | multi_callback после волны | fear 2 / 3 +8 по печати |
| dark_spike | мгновенная | projectile_impact | 40 тьмы |
| gloom_seal | мгновенная | projectile_impact | метка без урона |
| gloom_rupture | мгновенная | projectile_impact | 26 / 52 с печатью + снятие |
| incorporeal | мгновенная | self_buff_sync | DR −35% 5 с |
| black_terror | каст 2.5 | multi_callback после волны | atk −30% 4 с всем |
| gloom_veil | мгновенная | zone_after_vfx | пустой клик, slow −35% 4 с |
| eclipse_wedge | мгновенная | zone_after_vfx | клин 28/18; печать +8 |
| umbral_harvest | мгновенная | projectile_impact | 30 + heal 15 |
| void_mire | мгновенная | delayed column 1.5 с | 22 + root 1.2; печать +8 |
| dark_echo | мгновенная | self_buff_sync | первый удар - ответ 26 + slow −25% |

При добавлении строки - обнови таблицу в этом файле.

## Шаблон нового `case` (снаряд)

```typescript
case "my_bolt": {
  const aim = this.aimCell(cell, clicked);
  if (!aim) return;
  const to = this.cellCenter(aim);
  const slowDur = def.effects?.slowDuration ?? 3;
  const slowPot = def.effects?.slowPotency ?? 0.35;
  await this.vfx.myBolt(from, to, () => {
    const hit = this.occupantAtImpact(aim, to);
    if (!hit) return;
    this.dealAbilityDamage(caster, hit, def.damage, def);
    hit.addStatus({ id: "slow", kind: "slow", remaining: slowDur, potency: slowPot, sourceAbilityId: def.id });
  });
  break;
}
```

## Шаблон каста (целевой, герой)

Псевдокод - внедрять при рефакторе `performCast`:

```typescript
const baseCast = def.effects?.castTime ?? def.castTime ?? 0;
if (baseCast > 0) {
  const dur = castDuration(baseCast, getStat(caster.sheet!, "castSpeed"));
  caster.beginCast(def.id, dur);
  await this.waitHeroCast(caster); // тикает в update, автоатака на паузе
  caster.interruptCast(); // или завершение без срыва
}
// далее тот же resolve, что у мгновенной
```

До появления `waitHeroCast` в коде - для **новых** кастов минимум: не дублировать полный `castTime` только в VFX; синхронизировать урон с колбэком удара.

## Отчёт пользователю после аудита

Кратко, по-русски:

1. Класс: мгновенная / каст (N с).
2. Канал доставки.
3. Поведение автоатаки (ожидаемое; если техдолг - пометь).
4. Промах / задержка урона - как в игре.
5. Что сделано в коде или что осталось (полоса каста, рефактор `casting`).

## Не делать

- Урон в том же кадре, что клик, для снаряда «как ледяная стрела».
- `castTime` только в VFX без записи в `combat.effects` и деф.
- Блокировать автоатаку на всю длительность VFX **по задумке** для новой мгновенной кнопки.
- Пропускать аудит при одобрении («только статус в INDEX»).