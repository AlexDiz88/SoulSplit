# light done

## Approved + combat

| id | class | channel | notes |
|----|--------|---------|-------|
| hammer_throw | мгновенная | projectile_impact | уже было; не трогал |
| dawn_barrier | мгновенная | self_buff_sync | щит 62 + clearFirstDebuff |
| sanctifying_ray | мгновенная | projectile_impact | +20 при any_debuff |
| halo_ring | мгновенная | zone_after_vfx | пустой клик, асим. 30/24 + blind −30% |
| solar_requiem | каст 2.5 | multi_callback после волны | blind −35% всем |
| judgment_seal | мгновенная | projectile_impact | метка; next light dmg +30% в dealAbilityDamage |
| healing_light | мгновенная | self_buff_sync | heal 52 |
| radiant_pillar | мгновенная | zone_after_vfx | столбец 3 + blind −30% |
| blight_smite | мгновенная | projectile_impact | +22 vs necromancy/dark |
| martyr_oath | мгновенная | self_buff_sync | regen 12/с + exposed +15% (один пакет) |

## Shared mechanics

- status `judgment_seal`: amp +30% к следующему light-урону по цели, затем снятие в `dealAbilityDamage`
- blind: точность автоатак (уже в Unit)
- `Unit.clearFirstDebuff` для Барьера рассвета

## Notes

- Color VFX: 0xf0e2b0
- `npx tsc --noEmit`: ошибок по light нет; в репо есть чужие TS-ошибки (dark/might/stealth AbilityEffects и Unit iron_bastion)
