# mechanics - done

## Abilities

| id | class | channel | notes |
|----|--------|---------|-------|
| bolt_strike | мгновенная | projectile_impact | +16 if turret/trap/charge on cell |
| gear_carapace | мгновенная | self_buff_sync | shield 55 + phys DR −25% (`gear_carapace` status) |
| assault_turret | каст 1.5 | device field | one turret; shot every 1.5 s, manhattan ≤2 |
| spring_trap | мгновенная | device field | trigger on enemy enter; stun 1.2 |
| clockwork_charge | мгновенная | delayed cell 2 s | detonate on cell; sync_salvo early |
| sync_salvo | мгновенная | instant_frame | fires turret / detonates charges / traps if occupied |
| chamber_feed | мгновенная | self_buff_sync | −3 s CD all mechanics abilities |
| saw_strip | мгновенная | zone field DoT | 3-cell row, 7/s for 4 s |
| magnetic_clamp | мгновенная | projectile_impact | root 2.5 s |
| emp_pulse | каст 2.5 | multi_callback after wave | interrupt + blind −25% 3 s |

## Battlefield state

- `mechTurrets` / `mechTraps` / `mechCharges` / `mechSaws` on Battle
- Devices (turret/trap/charge) block shared cells; bolt bonus uses those three
- Color accent `0xa8b0bc` via `ASPECT_COLOR.mechanics` + `TEX.steelGlow`

## Issues

- `npx tsc --noEmit` still fails on parallel witchcraft defs (`blightTransferBonus` etc.) - not mechanics
- Saw strip is a ground field, not triggered by sync_salvo (card lists turret/charge/trap only)
