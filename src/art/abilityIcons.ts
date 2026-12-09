import titanMightIconUrl from "../../assets/art/skills/titan_might.png";
import dragonBreathIconUrl from "../../assets/art/skills/dragon_breath.png";
import fireballIconUrl from "../../assets/art/skills/fireball.png";
import frostShieldIconUrl from "../../assets/art/skills/frost_shield.png";
import frostboltIconUrl from "../../assets/art/skills/frostbolt.png";
import avalancheIconUrl from "../../assets/art/skills/avalanche.png";
import frostArmorIconUrl from "../../assets/art/skills/frost_armor.png";
import crystalCageIconUrl from "../../assets/art/skills/crystal_cage.png";
import frostBreathIconUrl from "../../assets/art/skills/frost_breath.png";
import hammerThrowIconUrl from "../../assets/art/skills/hammer_throw.png";
import emptySkillIconUrl from "../../assets/art/skills/no_image.png";
import severArteryIconUrl from "../../assets/art/skills/sever_artery.png";
import shadowStrikeIconUrl from "../../assets/art/skills/shadow_strike.png";
import windGustIconUrl from "../../assets/art/skills/wind_gust.png";
import windSpeedIconUrl from "../../assets/art/skills/wind_speed.png";
import squallIconUrl from "../../assets/art/skills/squall.png";
import dustVeilIconUrl from "../../assets/art/skills/dust_veil.png";
import airVeilIconUrl from "../../assets/art/skills/air_veil.png";
import tornadoIconUrl from "../../assets/art/skills/tornado.png";
import darkArrowIconUrl from "../../assets/art/skills/dark_arrow.png";
import behindBacksIconUrl from "../../assets/art/skills/behind_backs.png";
import livingBonesIconUrl from "../../assets/art/skills/living_bones.png";
import demoralizingShoutIconUrl from "../../assets/art/skills/demoralizing_shout.png";
import rejuvenationIconUrl from "../../assets/art/skills/rejuvenation.png";
import rootGraspIconUrl from "../../assets/art/skills/root_grasp.png";
import poisonBushIconUrl from "../../assets/art/skills/poison_bush.png";
import arcaneMissilesIconUrl from "../../assets/art/skills/arcane_missiles.png";
import beastBiteIconUrl from "../../assets/art/skills/beast_bite.png";
import clawSweepIconUrl from "../../assets/art/skills/claw_sweep.png";
import pounceIconUrl from "../../assets/art/skills/pounce.png";
import packRoarIconUrl from "../../assets/art/skills/pack_roar.png";
import beastHideIconUrl from "../../assets/art/skills/beast_hide.png";
import boarSpiritIconUrl from "../../assets/art/skills/boar_spirit.png";
import acidFlaskIconUrl from "../../assets/art/skills/acid_flask.png";
import vitalityElixirIconUrl from "../../assets/art/skills/vitality_elixir.png";
import resinMireIconUrl from "../../assets/art/skills/resin_mire.png";
import somnolentDustIconUrl from "../../assets/art/skills/somnolent_dust.png";
import catalystIconUrl from "../../assets/art/skills/catalyst.png";
import quicksilverShellIconUrl from "../../assets/art/skills/quicksilver_shell.png";
import saltWedgeIconUrl from "../../assets/art/skills/salt_wedge.png";
import brittleVialIconUrl from "../../assets/art/skills/brittle_vial.png";
import reagentBurstIconUrl from "../../assets/art/skills/reagent_burst.png";
import reactionRingIconUrl from "../../assets/art/skills/reaction_ring.png";
import manaWardIconUrl from "../../assets/art/skills/mana_ward.png";
import skewBreachIconUrl from "../../assets/art/skills/skew_breach.png";
import spaceCollapseIconUrl from "../../assets/art/skills/space_collapse.png";
import unstableChargeIconUrl from "../../assets/art/skills/unstable_charge.png";
import spatialShiftIconUrl from "../../assets/art/skills/spatial_shift.png";
import riftStarIconUrl from "../../assets/art/skills/rift_star.png";
import manaOverheatIconUrl from "../../assets/art/skills/mana_overheat.png";
import chargedRingIconUrl from "../../assets/art/skills/charged_ring.png";
import riftSealIconUrl from "../../assets/art/skills/rift_seal.png";
import windCloakIconUrl from "../../assets/art/skills/wind_cloak.png";
import windPillarIconUrl from "../../assets/art/skills/wind_pillar.png";
import windDrawIconUrl from "../../assets/art/skills/wind_draw.png";
import dustStormIconUrl from "../../assets/art/skills/dust_storm.png";
import rendingWoundIconUrl from "../../assets/art/skills/rending_wound.png";
import frenzyIconUrl from "../../assets/art/skills/frenzy.png";
import wolfSpiritIconUrl from "../../assets/art/skills/wolf_spirit.png";
import harryingIconUrl from "../../assets/art/skills/harrying.png";
import graniteShellIconUrl from "../../assets/art/skills/granite_shell.png";
import stoneSpikeIconUrl from "../../assets/art/skills/stone_spike.png";
import faultLineIconUrl from "../../assets/art/skills/fault_line.png";
import earthTremorIconUrl from "../../assets/art/skills/earth_tremor.png";
import chargedFissureIconUrl from "../../assets/art/skills/charged_fissure.png";
import crumbleIconUrl from "../../assets/art/skills/crumble.png";
import stoneStanceIconUrl from "../../assets/art/skills/stone_stance.png";
import stoneRampartIconUrl from "../../assets/art/skills/stone_rampart.png";
import rockfallIconUrl from "../../assets/art/skills/rockfall.png";
import stonePillarIconUrl from "../../assets/art/skills/stone_pillar.png";
import phantomShotIconUrl from "../../assets/art/skills/phantom_shot.png";
import imageReflectIconUrl from "../../assets/art/skills/image_reflect.png";
import etherBreachIconUrl from "../../assets/art/skills/ether_breach.png";
import mirageRippleIconUrl from "../../assets/art/skills/mirage_ripple.png";
import blindsideIconUrl from "../../assets/art/skills/blindside.png";
import mirageSealIconUrl from "../../assets/art/skills/mirage_seal.png";
import guiseShatterIconUrl from "../../assets/art/skills/guise_shatter.png";
import lieHaloIconUrl from "../../assets/art/skills/lie_halo.png";
import deceitVeilIconUrl from "../../assets/art/skills/deceit_veil.png";
import phantomChoirIconUrl from "../../assets/art/skills/phantom_choir.png";
import type { AbilityId } from "../types";

/** Круглый плейсхолдер пустого слота панели способностей. */
export const EMPTY_SKILL_ICON_URL = emptySkillIconUrl;

/** URL иконок способностей (ключи = AbilityId) */
export const ABILITY_ICON_URLS: Partial<Record<AbilityId, string>> = {
  ice_arrow: frostboltIconUrl,
  ice_shield: frostShieldIconUrl,
  avalanche: avalancheIconUrl,
  frost_armor: frostArmorIconUrl,
  crystal_cage: crystalCageIconUrl,
  frost_breath: frostBreathIconUrl,
  fireball: fireballIconUrl,
  flame_cone: dragonBreathIconUrl,
  hammer_throw: hammerThrowIconUrl,
  titan_might: titanMightIconUrl,
  demoralizing_shout: demoralizingShoutIconUrl,
  sever_artery: severArteryIconUrl,
  shadow_strike: shadowStrikeIconUrl,
  wind_gust: windGustIconUrl,
  wind_speed: windSpeedIconUrl,
  squall: squallIconUrl,
  dust_veil: dustVeilIconUrl,
  air_veil: airVeilIconUrl,
  tornado: tornadoIconUrl,
  dark_arrow: darkArrowIconUrl,
  behind_backs: behindBacksIconUrl,
  living_bones: livingBonesIconUrl,
  rejuvenation: rejuvenationIconUrl,
  root_grasp: rootGraspIconUrl,
  poison_bush: poisonBushIconUrl,
  arcane_missiles: arcaneMissilesIconUrl,
  beast_bite: beastBiteIconUrl,
  claw_sweep: clawSweepIconUrl,
  pounce: pounceIconUrl,
  pack_roar: packRoarIconUrl,
  beast_hide: beastHideIconUrl,
  boar_spirit: boarSpiritIconUrl,
  acid_flask: acidFlaskIconUrl,
  vitality_elixir: vitalityElixirIconUrl,
  resin_mire: resinMireIconUrl,
  somnolent_dust: somnolentDustIconUrl,
  catalyst: catalystIconUrl,
  quicksilver_shell: quicksilverShellIconUrl,
  salt_wedge: saltWedgeIconUrl,
  brittle_vial: brittleVialIconUrl,
  reagent_burst: reagentBurstIconUrl,
  reaction_ring: reactionRingIconUrl,
  mana_ward: manaWardIconUrl,
  skew_breach: skewBreachIconUrl,
  space_collapse: spaceCollapseIconUrl,
  unstable_charge: unstableChargeIconUrl,
  spatial_shift: spatialShiftIconUrl,
  rift_star: riftStarIconUrl,
  mana_overheat: manaOverheatIconUrl,
  charged_ring: chargedRingIconUrl,
  rift_seal: riftSealIconUrl,
  wind_cloak: windCloakIconUrl,
  wind_pillar: windPillarIconUrl,
  wind_draw: windDrawIconUrl,
  dust_storm: dustStormIconUrl,
  rending_wound: rendingWoundIconUrl,
  frenzy: frenzyIconUrl,
  wolf_spirit: wolfSpiritIconUrl,
  harrying: harryingIconUrl,
  granite_shell: graniteShellIconUrl,
  stone_spike: stoneSpikeIconUrl,
  fault_line: faultLineIconUrl,
  earth_tremor: earthTremorIconUrl,
  charged_fissure: chargedFissureIconUrl,
  crumble: crumbleIconUrl,
  stone_stance: stoneStanceIconUrl,
  stone_rampart: stoneRampartIconUrl,
  rockfall: rockfallIconUrl,
  stone_pillar: stonePillarIconUrl,
  phantom_shot: phantomShotIconUrl,
  image_reflect: imageReflectIconUrl,
  ether_breach: etherBreachIconUrl,
  mirage_ripple: mirageRippleIconUrl,
  blindside: blindsideIconUrl,
  mirage_seal: mirageSealIconUrl,
  guise_shatter: guiseShatterIconUrl,
  lie_halo: lieHaloIconUrl,
  deceit_veil: deceitVeilIconUrl,
  phantom_choir: phantomChoirIconUrl,
};
