# might (Сила) - готово

Уже были одобрены (не трогал): `titan_might`, `demoralizing_shout`.

## Внедрено сейчас

| id | Класс | Канал | Заметка |
|----|--------|--------|---------|
| crushing_blow | мгновенная | projectile_impact (рывок) | reach 1, стан 1.8 с |
| shoulder_charge | мгновенная | projectile_impact | pull через `tryPullTowardHero` |
| titan_stomp | мгновенная | zone_after_vfx | ряд 3 (`clawSweepCells`): 24+стан / 18 |
| wound_suppress | мгновенная | projectile_impact | статус `wound_suppress`, heal ×0.5 |
| iron_bastion | мгновенная | self_buff_sync | DR 0.75 + `blockChanceBonus` 25 |
| steel_mirror | мгновенная | self_buff_sync | первая ability: −40% + riposte 22 |
| stunning_roar | каст 2.5 | multi_callback после волны | стан 1.2 с всем |
| line_break | мгновенная | zone_after_vfx | диагональ (`coalTrailCells`) + slow −25% 3 с |

## Новые статусы
- `wound_suppress` - снижение получаемого лечения
- `iron_bastion` - DR + бонус блока в `resolveAvoidance`
- `steel_mirror` - срабатывает в `dealAbilityDamage` только на ability врага

## VFX
`CrushingBlowVfx`, `ShoulderChargeVfx`, `TitanStompVfx`, `WoundSuppressVfx`, `IronBastionVfx`, `SteelMirrorVfx` (+ proc), `StunningRoarVfx`, `LineBreakVfx`. Цвет `0xc9b896`.

## Проблемы
- `npx tsc --noEmit`: ошибок по might нет; чужие аспекты (dark/stealth) ещё с незакрытыми полями `AbilityEffects`.
- Зоны переиспользуют `clawSweepCells` / `coalTrailCells` (отдельные шейпы не нужны).
