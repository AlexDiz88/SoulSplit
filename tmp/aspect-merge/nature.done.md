# nature - done

## Abilities

| id | class | channel | notes |
|----|--------|---------|-------|
| rejuvenation | мгновенная | self_buff_sync | уже было одобрено, не трогал |
| root_grasp | мгновенная | projectile_impact | уже было одобрено, не трогал |
| poison_bush | мгновенная | zone_after_vfx | уже было одобрено, не трогал |
| briar_sting | мгновенная | projectile_impact | 36 + яд 7/с 4 с |
| grove_totem | мгновенная | device field | тотем 6 с, импульс каждые 1.5 с на клик + 4 орто |
| living_palisade | мгновенная | zone_after_vfx | столбец 3, только root 2.2 с |
| thorn_swarm | каст 2.5 | multi_callback после волны | всем 13; с ядом +8 и root 1.5 с |
| briar_growth | мгновенная | zone field DoT | 4 клетки, 6/с 4 с + slow −25% 3 с; пустой клик |
| grove_gift | мгновенная | self_buff_sync | heal 48 + clearOneDebuff |
| grove_warden | мгновенная | self_buff_sync (призыв) | слот как wolf_spirit / bone_servant |

## Battlefield state

- `groveTotems` / `briarGrowthFields` на Battle
- TEX.natureGlow / natureCore (цвет 0x6aaa62)
- Unit.clearOneDebuff для Дара рощи

## Issues

- `npx tsc --noEmit` падает на параллельных аспектах (dark/hunt/light/might/mind/stealth), не на nature
