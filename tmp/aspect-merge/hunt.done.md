# Hunt aspect merge - done

Color: `0xa3b56a`

## Abilities

| id | Class | Channel | Notes |
|----|--------|---------|-------|
| true_shot | мгновенная | projectile_impact | 42 физ |
| hunter_mark | мгновенная | projectile_impact | метка 6 с без урона (как mirage_seal) |
| quarry_break | мгновенная | projectile_impact | 26 / 52 с меткой + снятие |
| steel_snare | мгновенная | trap field | капкан 10 с; trigger on enter; root 1.5; не устройство Механики |
| hunting_hound | каст 1.5 | self_buff_sync (призыв) | HP 85, atk 14 / 1.6 с, reach 2 |
| skew_hail | мгновенная | zone_after_vfx | диагональ 3; метка +8 без снятия |
| drive_call | каст 2.5 | multi_callback после волны | 14 всем + slow −25% 3 с |
| hunter_fervor | мгновенная | self_buff_sync | atk +30% 5 с |
| silent_noose | мгновенная | delayed zone 2 с | 4 угла; slow −25% 3 с; метка +8 |
| counter_shot | мгновенная | self_buff_sync | первый удар - ответ 28 физ (как wind_cloak) |

## Shared hub

- AbilityId + AbilityEffects (`hunterMark*`, `counterShot*`) + StatusEffect kinds `hunter_mark`, `counter_shot`
- Battle cases, hunt trap field, silent noose delayed field, counter_shot proc on hit
- shapes: `skewHailCells`, `silentNooseCells`
- VfxManager + 10 premium VFX (+ textures huntGlow/huntCore)
- abilityIcons, combatStatusMeta, INDEX, ability-combat table

## Issues

- None blocking for hunt. `npx tsc --noEmit` still reports unrelated errors from incomplete parallel aspects (dark / light / might / mind / stealth).
