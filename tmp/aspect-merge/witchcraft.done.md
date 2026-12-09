# witchcraft done

Color: `0xa57ad4`

## Implemented (10)

| id | class | channel | notes |
|----|--------|---------|-------|
| evil_eye | мгновенная | projectile_impact | 38 + atk_debuff ×0.7 / 4 с |
| mana_offering | мгновенная | self_buff_sync | extraMana 30 + heal 45 (total mana check) |
| rot_seal | мгновенная | projectile_impact | метка 6 с, без урона |
| curse_rupture | мгновенная | projectile_impact | 26 / 52+снять печать / 36 any_debuff+DoT |
| skew_hex | мгновенная | zone_after_vfx | клин 36/24 + slow −25% 3 с |
| twin_bonds | каст 1.5 | projectile_impact | ortho-сосед, зеркало 40%, без рекурсии |
| blight_whisper | каст 2.5 | multi_callback | 14 всем + atk −25% 4 с |
| hex_field | мгновенная | delayed zone 1.5 с | 4 угла, пустой клик, blind −30% |
| plague_band | мгновенная | zone_after_vfx | ряд 30/20 + blight 6/с 3 с; печать +10 |
| blight_transfer | мгновенная | projectile_impact | перенос печати ≤2 +18 |

## Shared / infra

- Status kinds: `blight`, `rot_seal`, `twin_bonds` (+ `linkPartnerId`)
- Shapes: `skewHexCells`, `hexFieldCells`, `plagueBandCells`
- Premium VFX ×10 + `TEX.witchcraftGlow` / `witchcraftCore`
- INDEX + ability-combat table updated
- `npx tsc --noEmit` OK

## Blockers

- none
