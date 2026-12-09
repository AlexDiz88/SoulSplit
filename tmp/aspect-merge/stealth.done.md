# stealth - done

## Approved + combat

| id | class | channel | notes |
|----|--------|---------|-------|
| shadow_mark | мгновенная | projectile_impact | метка без урона, 6 с; паттерн mirage_seal |
| backstab | мгновенная | projectile_impact | 32 / 58 с меткой; forceCrit + снятие метки |
| vanish | мгновенная | self_buff_sync | hide 2.5 с (автоатаки врагов пропускают) + shadow_amp +40%; срыв при уроне |
| silent_blade | мгновенная | projectile_impact | 24 + silence 2.5 с + interrupt; метка +10 без снятия |
| shadow_veil | мгновенная | self_buff_sync | физ. уклонение +35 п.п. на 5 с |
| dagger_fan | мгновенная | zone_after_vfx | пустой клик, ±1 col (twinHearthCells); метка +8 |
| smoke_screen | мгновенная | zone_after_vfx | пустой клик, ortho 4 (ashRingCells); blind −35% 4 с |
| blade_whisper | каст 2 с | multi_callback после волны | 12 всем + slow −25% 3 с; prep через runHeroCastPrep |

## Already approved (not reworked)

sever_artery, shadow_strike

## Shared edits

types (AbilityId + StatusEffect + AbilityEffects), Battle, VfxManager, abilityIcons, combatStatusMeta, formulas (evasionBonus), Unit (shadow_veil + shadow_mark in debuff lists), INDEX, SKILL table

## VFX

ShadowMarkVfx, BackstabVfx, VanishVfx, SilentBladeVfx, ShadowVeilVfx, DaggerFanVfx, SmokeScreenVfx, BladeWhisperVfx - color 0x9b7bb8

## Notes

- silence kind уже был от mind; silent_blade переиспользует его
- зоны dagger_fan / smoke_screen без новых shapes (reuse twinHearthCells / ashRingCells)

## tsc

`npx tsc --noEmit` exit 0
