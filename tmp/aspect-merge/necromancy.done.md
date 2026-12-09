# necromancy - done

Color: `0x8aaa78`

## Abilities

| id | class | delivery | notes |
|----|--------|----------|-------|
| bone_servant | мгновенная | summon slot | wolf_spirit pattern, 90 HP / 16 atk / 1.5 s / reach 3 |
| life_siphon | канал 5×0.5 с | projectile_impact per tick | heal ceil(50% dealt) per stage |
| grave_dust | мгновенная | zone_after_vfx | decay 8/s 4 s on diagonals |
| grave_whisper | каст 2.5 | multi_callback | 14 death all + atk −30% 4 s |
| devour_minion | мгновенная | self_buff_sync | needs summon; heal 45 + shield 40 |
| taint_brand | мгновенная | projectile_impact | mark 6 s; kill heal 25 |
| ash_pillar | мгновенная | delayed column 1.8 s | 28 / 18; brand +12 clears |
| soul_reaper | мгновенная | projectile_impact | 28 / 54 brand+decay / 48 execute ≤35% HP |
| bone_retort | мгновенная | self_buff_sync | shield 55 + flat thorns 14 death |
| rot_command | каст 1.5 | self_buff_sync | needs summon; +40% atk + decay on hit |

## Status kinds added

- `decay` (DoT necromancy)
- `taint_brand`
- `bone_retort`
- `rot_command`

## Notes / issues

- `npx tsc --noEmit` has unrelated errors from other aspects mid-merge (blood / mechanics / witchcraft AbilityEffects fields). No necromancy-specific TS errors.
- Shared.lock acquired and released after hub edits.
