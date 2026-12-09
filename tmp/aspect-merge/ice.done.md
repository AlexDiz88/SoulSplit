# ice - done

## Approved + combat

| id | class | channel | notes |
|----|--------|---------|-------|
| frost_brand | мгновенная | projectile_impact | метка без урона, 6 с; паттерн mirage_seal |
| ice_shard | мгновенная | projectile_impact | 26 / 50 с клеймом + снятие; иначе хрупкость 4 с +35% |
| frost_wreath | мгновенная | delayed zone 1.5 с | кольцо 6 клеток; slow −25% 3 с; бренд +10 без снятия |
| bitter_chill | каст 2 с | multi_callback после волны | 12 всем + slow −30% 3 с; prep через runHeroCastPrep |

## Already approved (not reworked)

ice_arrow, ice_shield, avalanche, frost_armor, crystal_cage, frost_breath

## Shared edits

types, Battle, VfxManager, abilityIcons, combatStatusMeta, shapes (frostWreathCells), INDEX, SKILL table

## VFX

FrostBrandVfx, IceShardVfx, FrostWreathVfx (arm+detonate), BitterChillVfx - color 0x7ec8e8

## tsc

No ice-specific errors. Parallel aspect drafts still fail on their missing AbilityEffects / textures.
