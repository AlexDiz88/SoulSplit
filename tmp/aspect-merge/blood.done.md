# Blood aspect merge - done

Color: `0xd45454`

## Abilities

| id | Class | Channel | Notes |
|----|--------|---------|-------|
| blood_tithe | мгновенная | self_buff_sync | sacrifice 12% HP (floor 1); blood amp +25% + lifesteal 20% 6s |
| open_vein | мгновенная | projectile_impact | 36 + bleed 10/s 5s via scaleDotPotency |
| crimson_spray | мгновенная | zone_after_vfx | click 38 + toward-hero sides 26 + bleed 8/s 3s |
| blood_pulse | каст 2.5 | multi_callback | 13 all + bleed 6/s 3s; runHeroCastPrep |
| scarlet_reap | каст 1.8 | projectile_impact | sacrifice 8% HP; bleed → ×1.5 dmg + heal 30 |
| crimson_shell | мгновенная | self_buff_sync | sacrifice 10% HP; shield 58 / 5s |
| blood_brand | мгновенная | projectile_impact | mark 6s, no damage (mirage_seal pattern) |
| sanguine_burst | мгновенная | projectile_impact | 24 / 50+heal25 clear brand / else 36 on bleed |
| scarlet_arc | мгновенная | delayed zone 1.6s | empty click ring; brand +12 no consume |
| blood_rite | каст 2 | multi_callback | 10 all; heal 10 per bleeding hit |

## Shared hub

- AbilityId + AbilityEffects + StatusEffect kinds `blood_tithe`, `blood_brand`
- Battle cases, scarlet arc delayed field, HP sacrifice helper, blood amp + lifesteal in dealAbilityDamage
- shapes: `crimsonSprayCells`, `scarletArcCells`
- VfxManager + 10 premium VFX
- abilityIcons, combatStatusMeta, INDEX, ability-combat table

## Issues

- None blocking. `npx tsc --noEmit` has unrelated errors from other aspects (mechanics / witchcraft incomplete shared types), no blood errors.
