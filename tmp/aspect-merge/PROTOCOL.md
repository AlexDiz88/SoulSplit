# Протокол параллельного одобрения аспектов

## Задача
Одобрить ВСЕ черновики своего аспекта и полностью внедрить в бой (combat + premium VFX), как для Иллюзий.

## Обязательный чеклист на каждую способность
1. `status: "одобрено"` в дефе + INDEX.md
2. `AbilityId` в `src/types.ts`
3. Блок `combat` в дефе
4. `case` в `src/combat/Battle.ts` (+ телеграф hover / пустая клетка если нужно)
5. Статусы / `AbilityEffects` / `combatStatusMeta.ts` при новых kind
6. Иконка в `src/art/abilityIcons.ts` (файлы в `assets/art/skills/` уже есть)
7. Premium VFX в `src/vfx/premium/*Vfx.ts` + методы в `VfxManager.ts`
8. Шейпы в `src/abilities/shapes.ts` при новых зонах
9. Строка в таблице `.cursor/skills/ability-combat/SKILL.md`
10. Аудит тайминга по `.cursor/skills/ability-combat/SKILL.md`

## Эталоны
- Деф+combat: `src/abilities/abilityDefs/illusion/phantom_shot.ts`, `mirage_seal.ts`, `phantom_choir.ts`
- Бой: cases иллюзий в `Battle.ts` (phantom_shot … phantom_choir)
- VFX: `src/vfx/premium/PhantomShotVfx.ts`, `LieHaloVfx.ts`, `RiftSealVfx.ts`, `IceArrowVfx.ts`
- Каст: `runHeroCastPrep` + `castTime` в `combat.effects`
- Канал: как `arcane_missiles` (`channelStages` / `channelStageInterval`)
- Печать/клеймо: `rift_seal` / `mirage_seal` паттерн
- Поле с задержкой: `reaction_ring` / `charged_fissure` / `rockfall`

## Правила проекта
- Типографика: без `—` `–` `«»` (дефис и `"..."`)
- Курсоры: только `--cur-*`
- Без тостов без просьбы (кроме уже существующих ошибок вроде "Нужна пустая клетка")
- Текст игроку: % скорости атаки, не `×` интервала
- DoT: `scaleDotPotency`, `sourceAbilityId`
- Не коммитить

## Блокировка общих файлов (ОБЯЗАТЕЛЬНО)
Общие файлы: `src/types.ts`, `src/combat/Battle.ts`, `src/vfx/VfxManager.ts`, `src/art/abilityIcons.ts`, `src/effects/combatStatusMeta.ts`, `src/abilities/shapes.ts`, `design/abilities/INDEX.md`, `.cursor/skills/ability-combat/SKILL.md`

Перед правкой любого из них:
```
# PowerShell
$lock = "tmp/aspect-merge/SHARED.lock"
$me = "<aspectId>"
$waited = 0
while (Test-Path $lock) {
  Start-Sleep -Seconds 2
  $waited += 2
  if ($waited -gt 600) { throw "lock timeout" }
}
Set-Content $lock $me
```
После правок общих файлов:
```
Remove-Item $lock -Force -ErrorAction SilentlyContinue
```
Держи лок максимум на время пачки правок общих файлов (не на весь VFX).

## Итог агента
Запиши `tmp/aspect-merge/<aspectId>.done.md` со списком id, классами мгновенная/каст/канал, и заметками о проблемах.
Затем `npx tsc --noEmit` (под локом если трогаешь общие файлы после).
