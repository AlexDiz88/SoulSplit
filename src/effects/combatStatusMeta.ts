import frostboltIconUrl from "../../assets/art/skills/frostbolt.png";
import frostShieldIconUrl from "../../assets/art/skills/frost_shield.png";
import avalancheIconUrl from "../../assets/art/skills/avalanche.png";
import frostArmorIconUrl from "../../assets/art/skills/frost_armor.png";
import crystalCageIconUrl from "../../assets/art/skills/crystal_cage.png";
import fireballIconUrl from "../../assets/art/skills/fireball.png";
import hammerThrowIconUrl from "../../assets/art/skills/hammer_throw.png";
import severArteryIconUrl from "../../assets/art/skills/sever_artery.png";
import rejuvenationIconUrl from "../../assets/art/skills/rejuvenation.png";
import rootGraspIconUrl from "../../assets/art/skills/root_grasp.png";
import titanMightIconUrl from "../../assets/art/skills/titan_might.png";
import demoralizingShoutIconUrl from "../../assets/art/skills/demoralizing_shout.png";
import windSpeedIconUrl from "../../assets/art/skills/wind_speed.png";
import shadowStrikeIconUrl from "../../assets/art/skills/shadow_strike.png";
import shadowMarkIconUrl from "../../assets/art/skills/shadow_mark.png";
import vanishIconUrl from "../../assets/art/skills/vanish.png";
import shadowVeilIconUrl from "../../assets/art/skills/shadow_veil.png";
import haloRingIconUrl from "../../assets/art/skills/halo_ring.png";
import beastBiteIconUrl from "../../assets/art/skills/beast_bite.png";
import beastHideIconUrl from "../../assets/art/skills/beast_hide.png";
import acidFlaskIconUrl from "../../assets/art/skills/acid_flask.png";
import brittleVialIconUrl from "../../assets/art/skills/brittle_vial.png";
import manaWardIconUrl from "../../assets/art/skills/mana_ward.png";
import unstableChargeIconUrl from "../../assets/art/skills/unstable_charge.png";
import riftSealIconUrl from "../../assets/art/skills/rift_seal.png";
import manaOverheatIconUrl from "../../assets/art/skills/mana_overheat.png";
import windCloakIconUrl from "../../assets/art/skills/wind_cloak.png";
import frenzyIconUrl from "../../assets/art/skills/frenzy.png";
import crumbleIconUrl from "../../assets/art/skills/crumble.png";
import graniteShellIconUrl from "../../assets/art/skills/granite_shell.png";
import phantomShotIconUrl from "../../assets/art/skills/phantom_shot.png";
import mirageSealIconUrl from "../../assets/art/skills/mirage_seal.png";
import judgmentSealIconUrl from "../../assets/art/skills/judgment_seal.png";
import woundSuppressIconUrl from "../../assets/art/skills/wound_suppress.png";
import ironBastionIconUrl from "../../assets/art/skills/iron_bastion.png";
import steelMirrorIconUrl from "../../assets/art/skills/steel_mirror.png";
import imageReflectIconUrl from "../../assets/art/skills/image_reflect.png";
import deceitVeilIconUrl from "../../assets/art/skills/deceit_veil.png";
import frostBrandIconUrl from "../../assets/art/skills/frost_brand.png";
import heatBrandIconUrl from "../../assets/art/skills/heat_brand.png";
import flameCarapaceIconUrl from "../../assets/art/skills/flame_carapace.png";
import thunderStrikeIconUrl from "../../assets/art/skills/thunder_strike.png";
import overloadIconUrl from "../../assets/art/skills/overload.png";
import sparkArmorIconUrl from "../../assets/art/skills/spark_armor.png";
import graveDustIconUrl from "../../assets/art/skills/grave_dust.png";
import taintBrandIconUrl from "../../assets/art/skills/taint_brand.png";
import boneRetortIconUrl from "../../assets/art/skills/bone_retort.png";
import rotCommandIconUrl from "../../assets/art/skills/rot_command.png";
import bloodTitheIconUrl from "../../assets/art/skills/blood_tithe.png";
import bloodBrandIconUrl from "../../assets/art/skills/blood_brand.png";
import gearCarapaceIconUrl from "../../assets/art/skills/gear_carapace.png";
import plagueBandIconUrl from "../../assets/art/skills/plague_band.png";
import rotSealIconUrl from "../../assets/art/skills/rot_seal.png";
import twinBondsIconUrl from "../../assets/art/skills/twin_bonds.png";
import hunterMarkIconUrl from "../../assets/art/skills/hunter_mark.png";
import counterShotIconUrl from "../../assets/art/skills/counter_shot.png";
import thoughtSilenceIconUrl from "../../assets/art/skills/thought_silence.png";
import panicRingIconUrl from "../../assets/art/skills/panic_ring.png";
import dominateIconUrl from "../../assets/art/skills/dominate.png";
import willSealIconUrl from "../../assets/art/skills/will_seal.png";
import mindWardIconUrl from "../../assets/art/skills/mind_ward.png";
import gloomSealIconUrl from "../../assets/art/skills/gloom_seal.png";
import incorporealIconUrl from "../../assets/art/skills/incorporeal.png";
import darkEchoIconUrl from "../../assets/art/skills/dark_echo.png";
import { ABILITIES, describeAbility } from "../abilities/definitions";
import { ABILITY_ICON_URLS } from "../art/abilityIcons";
import type { AbilityId, StatusEffect } from "../types";

/** Полярность kind или итогового UI-пакета. `mixed` - усиление и ослабление в одном пакете. */
export type StatusPolarity = "buff" | "debuff" | "mixed";

export interface CombatStatusMeta {
  kind: StatusEffect["kind"];
  /** У kind только buff|debuff; mixed бывает у пакета. */
  polarity: "buff" | "debuff";
  name: string;
  /** Краткое описание для тултипа. */
  description: string;
  /** Иконка, если нет sourceAbilityId. */
  fallbackIconUrl: string;
}

/** Один UI-пакет баффа/дебаффа (канон: 1 способность = 1 иконка). */
export interface StatusDisplayPackage {
  key: string;
  polarity: StatusPolarity;
  remaining: number;
  /** Представитель для иконки / hit-test. */
  representative: StatusEffect;
  members: StatusEffect[];
}

const META: Record<StatusEffect["kind"], CombatStatusMeta> = {
  stun: {
    kind: "stun",
    polarity: "debuff",
    name: "Оглушение",
    description: "Цель не может атаковать и применять способности.",
    fallbackIconUrl: hammerThrowIconUrl,
  },
  shield: {
    kind: "shield",
    polarity: "buff",
    name: "Щит",
    description: "Поглощает входящий урон, пока запас щита не иссякнет.",
    fallbackIconUrl: frostShieldIconUrl,
  },
  bleed: {
    kind: "bleed",
    polarity: "debuff",
    name: "Кровотечение",
    description: "Периодический физический урон.",
    fallbackIconUrl: severArteryIconUrl,
  },
  burn: {
    kind: "burn",
    polarity: "debuff",
    name: "Горение",
    description: "Периодический магический урон огнём.",
    fallbackIconUrl: fireballIconUrl,
  },
  poison: {
    kind: "poison",
    polarity: "debuff",
    name: "Яд",
    description: "Периодический магический урон природы.",
    fallbackIconUrl: rootGraspIconUrl,
  },
  regen: {
    kind: "regen",
    polarity: "buff",
    name: "Регенерация",
    description: "Восстановление здоровья со временем.",
    fallbackIconUrl: rejuvenationIconUrl,
  },
  root: {
    kind: "root",
    polarity: "debuff",
    name: "Удержание",
    description: "Цель не может сменить клетку.",
    fallbackIconUrl: rootGraspIconUrl,
  },
  freeze: {
    kind: "freeze",
    polarity: "debuff",
    name: "Заморозка",
    description: "Цель не может атаковать, кастовать и перемещаться.",
    fallbackIconUrl: crystalCageIconUrl,
  },
  chill: {
    kind: "chill",
    polarity: "debuff",
    name: "Охлаждение",
    description: "Снижает скорость атаки и каста.",
    fallbackIconUrl: frostboltIconUrl,
  },
  fragile: {
    kind: "fragile",
    polarity: "debuff",
    name: "Хрупкость",
    description: "Следующий удар по цели наносит больше урона.",
    fallbackIconUrl: avalancheIconUrl,
  },
  frost_armor: {
    kind: "frost_armor",
    polarity: "buff",
    name: "Морозная броня",
    description: "Атаки ближнего боя по герою замедляют атакующего.",
    fallbackIconUrl: frostArmorIconUrl,
  },
  atk_buff: {
    kind: "atk_buff",
    polarity: "buff",
    name: "Усиление атаки",
    description: "Повышает наносимый урон.",
    fallbackIconUrl: titanMightIconUrl,
  },
  atk_debuff: {
    kind: "atk_debuff",
    polarity: "debuff",
    name: "Ослабление атаки",
    description: "Снижает наносимый урон.",
    fallbackIconUrl: demoralizingShoutIconUrl,
  },
  slow: {
    kind: "slow",
    polarity: "debuff",
    name: "Замедление",
    description: "Снижает скорость атаки.",
    fallbackIconUrl: frostboltIconUrl,
  },
  haste: {
    kind: "haste",
    polarity: "buff",
    name: "Ускорение",
    description: "Повышает скорость атаки.",
    fallbackIconUrl: windSpeedIconUrl,
  },
  invuln: {
    kind: "invuln",
    polarity: "buff",
    name: "Неуязвимость",
    description: "Блокирует входящий урон.",
    fallbackIconUrl: shadowStrikeIconUrl,
  },
  blind: {
    kind: "blind",
    polarity: "debuff",
    name: "Ослепление",
    description: "Снижает точность автоатак.",
    fallbackIconUrl: haloRingIconUrl,
  },
  prey_mark: {
    kind: "prey_mark",
    polarity: "debuff",
    name: "Метка добычи",
    description: "Входящий урон по цели повышен.",
    fallbackIconUrl: beastBiteIconUrl,
  },
  beast_hide: {
    kind: "beast_hide",
    polarity: "buff",
    name: "Шкура зверя",
    description: "Входящий урон снижен, часть ударов возвращается атакующему.",
    fallbackIconUrl: beastHideIconUrl,
  },
  acid: {
    kind: "acid",
    polarity: "debuff",
    name: "Кислота",
    description: "Периодический магический урон кислотой.",
    fallbackIconUrl: acidFlaskIconUrl,
  },
  reagent: {
    kind: "reagent",
    polarity: "debuff",
    name: "Реагент",
    description: "Нестабильная метка: усиливает Взрыв реагента и Кольцо реакции.",
    fallbackIconUrl: brittleVialIconUrl,
  },
  mana_regen: {
    kind: "mana_regen",
    polarity: "buff",
    name: "Восстановление маны",
    description: "Восстановление маны со временем.",
    fallbackIconUrl: manaWardIconUrl,
  },
  unstable: {
    kind: "unstable",
    polarity: "debuff",
    name: "Нестабильный заряд",
    description: "Периодический магический урон арканом.",
    fallbackIconUrl: unstableChargeIconUrl,
  },
  rift_seal: {
    kind: "rift_seal",
    polarity: "debuff",
    name: "Печать разрыва",
    description: "Усиливает Косой разрыв и Заряженное кольцо по цели.",
    fallbackIconUrl: riftSealIconUrl,
  },
  mana_overheat: {
    kind: "mana_overheat",
    polarity: "buff",
    name: "Перегрев маны",
    description: "Урон способностей Аркана повышен, стоимость маны этих способностей выше.",
    fallbackIconUrl: manaOverheatIconUrl,
  },
  wind_cloak: {
    kind: "wind_cloak",
    polarity: "buff",
    name: "Плащ ветра",
    description: "Первый удар по герою отбрасывает бьющего и снижает его скорость атаки.",
    fallbackIconUrl: windCloakIconUrl,
  },
  exposed: {
    kind: "exposed",
    polarity: "debuff",
    name: "Уязвимость",
    description: "Входящий урон повышен.",
    fallbackIconUrl: frenzyIconUrl,
  },
  friable: {
    kind: "friable",
    polarity: "debuff",
    name: "Рыхлость",
    description: "Способности Земли наносят этой цели больше урона.",
    fallbackIconUrl: crumbleIconUrl,
  },
  granite_shell: {
    kind: "granite_shell",
    polarity: "buff",
    name: "Гранитная оболочка",
    description: "Входящий урон снижен.",
    fallbackIconUrl: graniteShellIconUrl,
  },
  next_auto_miss: {
    kind: "next_auto_miss",
    polarity: "debuff",
    name: "Ложный след",
    description: "Следующая автоатака промахивается.",
    fallbackIconUrl: phantomShotIconUrl,
  },
  mirage_seal: {
    kind: "mirage_seal",
    polarity: "debuff",
    name: "Печать миража",
    description: "Усиливает Срыв облика и Ореол лжи по цели.",
    fallbackIconUrl: mirageSealIconUrl,
  },
  frost_brand: {
    kind: "frost_brand",
    polarity: "debuff",
    name: "Клеймо стужи",
    description: "Усиливает Ледяной осколок и Морозный венец по цели.",
    fallbackIconUrl: frostBrandIconUrl,
  },
  heat_brand: {
    kind: "heat_brand",
    polarity: "debuff",
    name: "Клеймо жара",
    description: "Усиливает Срыв жара, Пепельное кольцо и Падение жара по цели.",
    fallbackIconUrl: heatBrandIconUrl,
  },
  flame_carapace: {
    kind: "flame_carapace",
    polarity: "buff",
    name: "Пламенный панцирь",
    description: "Входящий урон снижен, удары по герою возвращают огонь атакующему.",
    fallbackIconUrl: flameCarapaceIconUrl,
  },
  image_reflect: {
    kind: "image_reflect",
    polarity: "buff",
    name: "Отражение образа",
    description: "Первый удар по герою не наносит урона и не накладывает эффекты.",
    fallbackIconUrl: imageReflectIconUrl,
  },
  deceit_veil: {
    kind: "deceit_veil",
    polarity: "buff",
    name: "Завеса обмана",
    description: "Точность автоатак по носителю снижена.",
    fallbackIconUrl: deceitVeilIconUrl,
  },
  shock: {
    kind: "shock",
    polarity: "debuff",
    name: "Шок",
    description: "Урон способностей Молнии по цели повышен за каждый стак (до 3).",
    fallbackIconUrl: thunderStrikeIconUrl,
  },
  overload: {
    kind: "overload",
    polarity: "buff",
    name: "Перегрузка",
    description: "Следующая способность молнии с прямым уроном наносит больше урона.",
    fallbackIconUrl: overloadIconUrl,
  },
  spark_armor: {
    kind: "spark_armor",
    polarity: "buff",
    name: "Искровая броня",
    description: "Мили-удары по герою отвечают разрядом молнии и шоком.",
    fallbackIconUrl: sparkArmorIconUrl,
  },
  decay: {
    kind: "decay",
    polarity: "debuff",
    name: "Разложение",
    description: "Периодический магический урон смерти.",
    fallbackIconUrl: graveDustIconUrl,
  },
  taint_brand: {
    kind: "taint_brand",
    polarity: "debuff",
    name: "Клеймо тлена",
    description: "Усиливает Жнеца душ и Столб праха по цели. При смерти цели герой получает лечение.",
    fallbackIconUrl: taintBrandIconUrl,
  },
  bone_retort: {
    kind: "bone_retort",
    polarity: "buff",
    name: "Костяной отпор",
    description: "Каждый удар по герою наносит атакующему урон смерти.",
    fallbackIconUrl: boneRetortIconUrl,
  },
  rot_command: {
    kind: "rot_command",
    polarity: "buff",
    name: "Приказ гнили",
    description: "Удары прислужника сильнее и вешают разложение.",
    fallbackIconUrl: rotCommandIconUrl,
  },
  blood_tithe: {
    kind: "blood_tithe",
    polarity: "buff",
    name: "Дань крови",
    description: "Урон способностей Крови повышен, часть урона возвращается здоровьем.",
    fallbackIconUrl: bloodTitheIconUrl,
  },
  blood_brand: {
    kind: "blood_brand",
    polarity: "debuff",
    name: "Метка крови",
    description: "Усиливает Кровавый срыв и Алую дугу по цели.",
    fallbackIconUrl: bloodBrandIconUrl,
  },
  gear_carapace: {
    kind: "gear_carapace",
    polarity: "buff",
    name: "Шестерённый панцирь",
    description: "Входящий физический урон снижен.",
    fallbackIconUrl: gearCarapaceIconUrl,
  },
  blight: {
    kind: "blight",
    polarity: "debuff",
    name: "Порча",
    description: "Периодический магический урон порчи.",
    fallbackIconUrl: plagueBandIconUrl,
  },
  rot_seal: {
    kind: "rot_seal",
    polarity: "debuff",
    name: "Гнилая печать",
    description: "Усиливает Срыв порчи, Перенос порчи и Чумную полосу по цели.",
    fallbackIconUrl: rotSealIconUrl,
  },
  twin_bonds: {
    kind: "twin_bonds",
    polarity: "debuff",
    name: "Узы двоих",
    description: "Часть входящего урона зеркалится на связанного врага.",
    fallbackIconUrl: twinBondsIconUrl,
  },
  hunter_mark: {
    kind: "hunter_mark",
    polarity: "debuff",
    name: "Метка охотника",
    description: "Усиливает Срыв добычи, Косой град и Тихую петлю по цели.",
    fallbackIconUrl: hunterMarkIconUrl,
  },
  counter_shot: {
    kind: "counter_shot",
    polarity: "buff",
    name: "Ответный выстрел",
    description: "Первый удар по герою вызывает ответную стрелу по бьющему.",
    fallbackIconUrl: counterShotIconUrl,
  },
  silence: {
    kind: "silence",
    polarity: "debuff",
    name: "Молчание",
    description: "Не применяет способности.",
    fallbackIconUrl: thoughtSilenceIconUrl,
  },
  shadow_mark: {
    kind: "shadow_mark",
    polarity: "debuff",
    name: "Метка тени",
    description: "Усиливает Удар в спину, Тихий клинок и Веер кинжалов по цели.",
    fallbackIconUrl: shadowMarkIconUrl,
  },
  vanish: {
    kind: "vanish",
    polarity: "buff",
    name: "Исчезновение",
    description: "Враги не выбирают героя целью автоатакой.",
    fallbackIconUrl: vanishIconUrl,
  },
  shadow_amp: {
    kind: "shadow_amp",
    polarity: "buff",
    name: "Теневой удар",
    description: "Следующий удар Скрытности или автоатака усилены.",
    fallbackIconUrl: vanishIconUrl,
  },
  shadow_veil: {
    kind: "shadow_veil",
    polarity: "buff",
    name: "Теневая завеса",
    description: "Уклонение от физических атак повышено.",
    fallbackIconUrl: shadowVeilIconUrl,
  },
  fear: {
    kind: "fear",
    polarity: "debuff",
    name: "Страх",
    description: "Не атакует героя.",
    fallbackIconUrl: panicRingIconUrl,
  },
  charm: {
    kind: "charm",
    polarity: "debuff",
    name: "Очарование",
    description: "Атакует ближайшего союзника-врага вместо героя.",
    fallbackIconUrl: dominateIconUrl,
  },
  will_seal: {
    kind: "will_seal",
    polarity: "debuff",
    name: "Печать воли",
    description: "Усиливает Удар воли, Подчинение и Хор ужаса по цели.",
    fallbackIconUrl: willSealIconUrl,
  },
  mind_ward: {
    kind: "mind_ward",
    polarity: "buff",
    name: "Щит рассудка",
    description: "Первый контроль по герою короче на 50%.",
    fallbackIconUrl: mindWardIconUrl,
  },
  judgment_seal: {
    kind: "judgment_seal",
    polarity: "debuff",
    name: "Печать суда",
    description: "Следующая способность Света по цели наносит на 30% больше урона.",
    fallbackIconUrl: judgmentSealIconUrl,
  },
  wound_suppress: {
    kind: "wound_suppress",
    polarity: "debuff",
    name: "Подавление ран",
    description: "Получаемое лечение снижено на 50%.",
    fallbackIconUrl: woundSuppressIconUrl,
  },
  iron_bastion: {
    kind: "iron_bastion",
    polarity: "buff",
    name: "Глухой бастион",
    description: "Входящий урон снижен, шанс блока повышен.",
    fallbackIconUrl: ironBastionIconUrl,
  },
  steel_mirror: {
    kind: "steel_mirror",
    polarity: "buff",
    name: "Зеркало стали",
    description: "Первая способность врага по герою слабее и отвечает уроном кастеру.",
    fallbackIconUrl: steelMirrorIconUrl,
  },
  gloom_seal: {
    kind: "gloom_seal",
    polarity: "debuff",
    name: "Печать мрака",
    description: "Усиливает Срыв мрака, Клин затмения и Трясину пустоты по цели.",
    fallbackIconUrl: gloomSealIconUrl,
  },
  incorporeal: {
    kind: "incorporeal",
    polarity: "buff",
    name: "Бестелесность",
    description: "Входящий урон снижен на 35%.",
    fallbackIconUrl: incorporealIconUrl,
  },
  dark_echo: {
    kind: "dark_echo",
    polarity: "buff",
    name: "Отзвук тьмы",
    description: "Первый удар по герою отвечает тьмой и замедляет атакующего.",
    fallbackIconUrl: darkEchoIconUrl,
  },
};

export const STATUS_BUFF_FRAME = 0x5a9e5a;
export const STATUS_DEBUFF_FRAME = 0xc45a4a;
/** Усиление + ослабление в одном пакете. */
export const STATUS_MIXED_FRAME = 0xd4a84a;
export const STATUS_ICON_MAX_VISIBLE = 4;

export function combatStatusMeta(kind: StatusEffect["kind"]): CombatStatusMeta {
  return META[kind];
}

export function statusPolarity(kind: StatusEffect["kind"]): "buff" | "debuff" {
  return META[kind].polarity;
}

export function frameColorForPolarity(polarity: StatusPolarity): number {
  if (polarity === "buff") return STATUS_BUFF_FRAME;
  if (polarity === "debuff") return STATUS_DEBUFF_FRAME;
  return STATUS_MIXED_FRAME;
}

export function packagePolarity(members: StatusEffect[]): StatusPolarity {
  let hasBuff = false;
  let hasDebuff = false;
  for (const m of members) {
    if (statusPolarity(m.kind) === "buff") hasBuff = true;
    else hasDebuff = true;
  }
  if (hasBuff && hasDebuff) return "mixed";
  return hasDebuff ? "debuff" : "buff";
}

export function resolveStatusIconUrl(status: StatusEffect): string {
  if (status.sourceAbilityId) {
    const fromAbility = ABILITY_ICON_URLS[status.sourceAbilityId as AbilityId];
    if (fromAbility) return fromAbility;
  }
  return META[status.kind].fallbackIconUrl;
}

/**
 * Свернуть внутренние kind в пакеты для UI.
 * С одним `sourceAbilityId` - один пакет (даже если kind несколько: root+poison+slow).
 */
export function groupStatusesForDisplay(statuses: StatusEffect[]): StatusDisplayPackage[] {
  const buckets = new Map<string, StatusEffect[]>();
  for (const s of statuses) {
    const key = s.sourceAbilityId ? `ability:${s.sourceAbilityId}` : `kind:${s.kind}`;
    const list = buckets.get(key);
    if (list) list.push(s);
    else buckets.set(key, [s]);
  }

  const packages: StatusDisplayPackage[] = [];
  for (const [key, members] of buckets) {
    const polarity = packagePolarity(members);
    let remaining = 0;
    for (const m of members) remaining = Math.max(remaining, m.remaining);
    // Предпочитаем запись с DoT / контролем, иначе первую.
    const representative =
      members.find(
        (m) =>
          m.kind === "poison" ||
          m.kind === "bleed" ||
          m.kind === "burn" ||
          m.kind === "acid" ||
          m.kind === "unstable" ||
          m.kind === "decay" ||
          m.kind === "blight",
      ) ??
      members.find((m) => m.kind === "freeze" || m.kind === "root" || m.kind === "stun" || m.kind === "blind") ??
      members.find(
        (m) =>
          m.kind === "chill" ||
          m.kind === "fragile" ||
          m.kind === "reagent" ||
          m.kind === "rift_seal" ||
          m.kind === "friable" ||
          m.kind === "mirage_seal" ||
          m.kind === "shadow_mark" ||
          m.kind === "gloom_seal" ||
          m.kind === "rot_seal" ||
          m.kind === "twin_bonds" ||
          m.kind === "taint_brand" ||
          m.kind === "blood_brand" ||
          m.kind === "frost_brand" ||
          m.kind === "heat_brand" ||
          m.kind === "will_seal" ||
          m.kind === "judgment_seal" ||
          m.kind === "silence" ||
          m.kind === "fear" ||
          m.kind === "charm" ||
          m.kind === "next_auto_miss",
      ) ??
      members.find((m) => statusPolarity(m.kind) === "buff") ??
      members[0]!;
    packages.push({ key, polarity, remaining, representative, members });
  }

  const polarityRank = (p: StatusPolarity): number =>
    p === "debuff" ? 0 : p === "mixed" ? 1 : 2;

  packages.sort((a, b) => {
    const ra = polarityRank(a.polarity);
    const rb = polarityRank(b.polarity);
    if (ra !== rb) return ra - rb;
    return a.remaining - b.remaining;
  });
  return packages;
}

export function statusTooltipTitle(status: StatusEffect): string {
  if (status.sourceAbilityId) {
    const def = ABILITIES[status.sourceAbilityId as AbilityId];
    if (def) return def.name;
  }
  return META[status.kind].name;
}

export function statusTooltipDesc(status: StatusEffect): string {
  const time = Math.max(0, Math.ceil(status.remaining));
  if (status.kind === "blind") {
    const pct = Math.round(status.potency * 100);
    return `Точность автоатак снижена на ${pct}%. Осталось ${time} с.`;
  }
  if (status.kind === "deceit_veil") {
    const pct = Math.round(status.potency * 100);
    return `Точность автоатак по герою снижена на ${pct}%. Осталось ${time} с.`;
  }
  if (status.kind === "shadow_veil") {
    const pct = Math.round(status.potency * 100);
    return `Уклонение от физических атак повышено на ${pct}%. Осталось ${time} с.`;
  }
  if (status.kind === "vanish") {
    return `Враги не выбирают героя целью автоатакой. Осталось ${time} с.`;
  }
  if (status.kind === "shadow_amp") {
    const pct = Math.round(status.potency * 100);
    return `Следующий удар Скрытности или автоатака: урон повышен на ${pct}%. Осталось ${time} с.`;
  }
  if (status.kind === "shadow_mark") {
    return `Усиливает Удар в спину, Тихий клинок и Веер кинжалов. Осталось ${time} с.`;
  }
  if (status.kind === "next_auto_miss") {
    return `Следующая автоатака промахивается. Осталось ${time} с.`;
  }
  if (status.kind === "silence") {
    return `Не применяет способности. Осталось ${time} с.`;
  }
  if (status.kind === "fear") {
    return `Не атакует героя. Осталось ${time} с.`;
  }
  if (status.kind === "charm") {
    return `Атакует ближайшего союзника-врага. Осталось ${time} с.`;
  }
  if (status.kind === "will_seal") {
    return `Печать воли. Осталось ${time} с.`;
  }
  if (status.kind === "mind_ward") {
    return `Первый контроль короче на 50%. Осталось ${time} с.`;
  }
  if (status.kind === "shock") {
    const stacks = Math.max(1, Math.round(status.potency));
    const amp = Math.round(stacks * 15);
    return `Шок ${stacks}/3: урон способностей Молнии по цели повышен на ${amp}%. Осталось ${time} с.`;
  }
  if (status.kind === "overload") {
    const pct = Math.round(status.potency * 100);
    return `Следующая способность молнии с уроном усилена на ${pct}%. Осталось ${time} с.`;
  }
  if (status.kind === "judgment_seal") {
    return `Следующая способность Света по цели наносит на 30% больше урона. Осталось ${time} с.`;
  }
  if (status.kind === "spark_armor") {
    return `Мили-удары по герою отвечают 14 урона молнии и шоком. Осталось ${time} с.`;
  }
  if (status.sourceAbilityId) {
    const def = ABILITIES[status.sourceAbilityId as AbilityId];
    if (def) return `${describeAbility(def)} Осталось ${time} с.`;
  }
  const meta = META[status.kind];
  return `${meta.description} Осталось ${time} с.`;
}

export function packageTooltipTitle(pkg: StatusDisplayPackage): string {
  return statusTooltipTitle(pkg.representative);
}

export function packageTooltipDesc(pkg: StatusDisplayPackage): string {
  const time = Math.max(0, Math.ceil(pkg.remaining));
  const id = pkg.representative.sourceAbilityId;
  if (id) {
    const def = ABILITIES[id as AbilityId];
    if (def) return `${describeAbility(def)} Осталось ${time} с.`;
  }
  const meta = META[pkg.representative.kind];
  return `${meta.description} Осталось ${time} с.`;
}

export function formatStatusTimer(remaining: number): string {
  return String(Math.max(0, Math.ceil(remaining)));
}
