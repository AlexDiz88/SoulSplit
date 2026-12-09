# Fire aspect merge done

| id | Class | Channel | Notes |
|----|--------|---------|-------|
| flame_carapace | мгновенная | self_buff_sync | щит 58 + DR -15% (`flame_carapace`) + thorns 12 огня |
| heat_brand | мгновенная | projectile_impact | метка без урона, как mirage_seal |
| heat_rupture | мгновенная | projectile_impact | 24 / 48 с клеймом + burn 6/10; клеймо снимается |
| coal_trail | мгновенная | zone_after_vfx | диагональ 3 + поле DPS 6/с 4 с |
| ash_ring | мгновенная | delayed zone 1.5 с | ortho 4; бренд +10 без снятия |
| hellish_heat | каст 2.5 | multi_callback после волны | +8 и refresh burn если уже burning |
| twin_hearth | мгновенная | zone_after_vfx | пустой клик, клетки ±1 col |
| heat_fall | каст 2 | delayed cell 1 с | бренд +12 без снятия |

Уже одобрены (не трогал): `fireball`, `flame_cone`.

## Проблемы
- Нет блокеров по fire. `tsc` падает на чужих аспектах (blood/lightning/mechanics/necromancy/witchcraft AbilityEffects ещё не в types).
