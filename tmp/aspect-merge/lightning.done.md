# lightning done

## Approved + combat

| id | class | channel | notes |
|----|--------|---------|-------|
| thunder_strike | мгновенная | projectile_impact | шок +1 |
| overload | мгновенная | self_buff_sync | следующая молния +50%, снимается на касте с уроном |
| arc_split | мгновенная | zone_after_vfx | 40/28/28, раскол по ряду |
| chain_lightning | мгновенная | multi_callback | до 4, манхэттен 1, 100/75/50/25% |
| thunder_pillar | мгновенная | zone_after_vfx | столбец 36/24 + шок |
| spark_armor | мгновенная | self_buff_sync | мили-ответ 14 + шок (не жрёт overload) |
| sky_nail | каст 1.5 | delayed 1.2 с | клетка на конец каста (после prep) |
| shock_devour | мгновенная | projectile_impact | съедает стаки шока, +18/стак |
| static_field | мгновенная | zone field DoT | пустой клик, 4 угла, 7/с 4 с, шок на первом тике |
| deafening_peal | каст 2.5 | multi_callback | interrupt + stun 1.2 |

## Skipped

- storm_front - отказ

## Shared mechanics

- status `shock` (potency = stacks, max 3): +15%/stack к урону lightning в `dealAbilityDamage`
- status `overload`: arm на каст (`overloadCastMult`), clear после resolve; snapshot на sky_nail / static_field
- status `spark_armor`: мили-прок как frost_armor

## Notes

- Color VFX: 0xefe6c8
- `npx tsc --noEmit`: ошибок по молнии нет; в репо есть чужие TS-ошибки (blood/mechanics/necromancy/witchcraft AbilityEffects и Unit decay)
