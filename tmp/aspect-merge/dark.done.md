# dark - done

Color: `0x8a74b0`

## Abilities

| id | class | delivery | notes |
|----|--------|----------|-------|
| dark_spike | мгновенная | projectile_impact | 40 тьмы |
| gloom_seal | мгновенная | projectile_impact | метка 6 с, без урона |
| gloom_rupture | мгновенная | projectile_impact | 26 / 52 + снятие печати |
| incorporeal | мгновенная | self_buff_sync | DR −35% 5 с |
| black_terror | каст 2.5 | multi_callback | 14 всем + atk −30% 4 с |
| gloom_veil | мгновенная | zone_after_vfx | пустой клик, ortho 4, slow −35% 4 с |
| eclipse_wedge | мгновенная | zone_after_vfx | клин 28/18; печать +8 без снятия |
| umbral_harvest | мгновенная | projectile_impact | 30 + heal 15 |
| void_mire | мгновенная | delayed column 1.5 с | 22 + root 1.2; печать +8 без снятия |
| dark_echo | мгновенная | self_buff_sync | first-hit: 26 + slow −25% 3 с |

## Status kinds added

- `gloom_seal`
- `incorporeal`
- `dark_echo`

## Shapes

- `gloomVeilCells` (ash ring / ortho 4)
- `eclipseWedgeCells`
- `voidMireCells` (3-cell column)

## Notes / issues

- `dark_arrow` / `behind_backs` не трогал (уже вражеские/одобренные).
- `npx tsc --noEmit`: ошибок по dark нет; сторонние ошибки mid-merge у stealth (`shadowMark*` и т.п.).
- Shared.lock взят и отпущен после hub-правок.
