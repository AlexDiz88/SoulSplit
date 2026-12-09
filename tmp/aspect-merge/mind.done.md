# mind done

Color: `0xe0a0c4`

## Implemented (10)

| id | class | channel | notes |
|----|--------|---------|-------|
| will_strike | мгновенная | projectile_impact | 30 + stun 1.5; печать +10 и stun 2.2 (метка не снимается) |
| dominate | каст 1.5 | projectile_impact | charm 4 / 5.5 по печати; бьёт ближайшего врага-союзника |
| thought_silence | мгновенная | projectile_impact | silence 3 с, автоатака ок |
| will_seal | мгновенная | projectile_impact | метка 6 с, без урона |
| mind_exchange | мгновенная | swap after VFX | обмен с дальним + slow −25% 3 с |
| panic_ring | мгновенная | zone_after_vfx | пустой клик, fear 2.5 + slow −25% 3 с |
| attention_rift | мгновенная | zone_after_vfx | диагональ 18 + blind −35% 4 с |
| oblivion_field | мгновенная | zone field silence | пустой клик, 5 с молчание на клетках |
| mind_ward | мгновенная | self_buff_sync | щит 55 + первый CC −50% |
| terror_chorus | каст 2.5 | multi_callback после волны | 12 + fear 2; печать +8 и fear 3 |

## Shared / infra

- Status kinds: `silence`, `fear`, `charm`, `will_seal`, `mind_ward`
- Shapes: `panicRingCells`, `attentionRiftCells`, `oblivionFieldCells`
- Premium VFX ×10 + `TEX.mindGlow` / `mindCore`
- Charm: `findAutoTarget` → nearest other enemy; fear skips autos; silence/fear/charm block enemy casts
- INDEX + ability-combat table updated

## Blockers

- `npx tsc --noEmit` ещё падает на чужих аспектах (dark/light/might/stealth: неполные `AbilityEffects` / статусы вроде `judgment_seal`, `iron_bastion`, `wound_suppress`). Ошибок по mind нет.
