import type { WeaponKind } from "../types";
import type { ItemGrip } from "./grip";
import {
  rollTierIndex,
  sampleAffixQuality,
  TIER_COUNT,
  TIER_IDS,
  type AffixTierId,
} from "./tiers";

/**
 * Визуальный / предметный тип оружия (имя + арт + баланс).
 * Reach задаётся на типе (лук 3, арбалет/посох 4), не только через WeaponKind.
 *
 * Арт: `assets/art/items/{art}_{rarity}_{n}.png`
 * Двуручные мечи/булавы/топоры: префикс `2H_*`.
 * Лук и арбалет без `2H` (grip mainhand под колчан). Посох без `2H` (grip twoHand).
 */
export type WeaponTypeId =
  | "dagger"
  | "sword"
  | "mace"
  | "axe"
  | "wand"
  | "bow"
  | "crossbow"
  | "2H_sword"
  | "2H_mace"
  | "2H_axe"
  | "staff"
  | "spear";

/** Типы оружия, на которых роллится / работает парирование. */
export const PARRY_WEAPON_TYPE_IDS: ReadonlySet<WeaponTypeId> = new Set([
  "dagger",
  "sword",
  "mace",
  "axe",
  "2H_sword",
  "2H_mace",
  "2H_axe",
]);

export function isParryWeaponTypeId(typeId: WeaponTypeId | undefined | null): boolean {
  return Boolean(typeId && PARRY_WEAPON_TYPE_IDS.has(typeId));
}

export interface WeaponTypeDef {
  id: WeaponTypeId;
  name: string;
  /** Prefixe файла арта в lowercase (`2h_axe`, `wand`). */
  art: string;
  kind: WeaponKind;
  range: "melee" | "ranged";
  grip: ItemGrip;
  /** Дистанция атаки (ряды). */
  reach: number;
  /** Базовый КД на ilvl 1. */
  baseCd: number;
  /** Базовый урон на ilvl 1. */
  damageMin: number;
  damageMax: number;
}

/**
 * База ilvl 1 / common (и стартовое оружие).
 * DPS падает с reach: 1H ~9.5, 2H ~10, spear(2) ~8.5, bow(3) ~8, reach 4 ~7.
 * Разброс min-max: малый (кинжал/меч/жезл), средний (топор/булава/копье/лук/посох),
 * большой (2H меч/топор/булава, арбалет).
 */
export const WEAPON_TYPES: readonly WeaponTypeDef[] = [
  {
    id: "dagger",
    name: "Кинжал",
    art: "dagger",
    kind: "melee",
    range: "melee",
    grip: "either",
    reach: 1,
    baseCd: 1.2,
    damageMin: 10,
    damageMax: 13,
  },
  {
    id: "sword",
    name: "Меч",
    art: "sword",
    kind: "melee",
    range: "melee",
    grip: "either",
    reach: 1,
    baseCd: 1.6,
    damageMin: 13,
    damageMax: 17,
  },
  {
    id: "mace",
    name: "Булава",
    art: "mace",
    kind: "melee",
    range: "melee",
    grip: "either",
    reach: 1,
    baseCd: 1.8,
    damageMin: 13,
    damageMax: 21,
  },
  {
    id: "axe",
    name: "Топор",
    art: "axe",
    kind: "melee",
    range: "melee",
    grip: "either",
    reach: 1,
    baseCd: 1.7,
    damageMin: 12,
    damageMax: 20,
  },
  {
    id: "wand",
    name: "Жезл",
    art: "wand",
    kind: "staff",
    range: "ranged",
    grip: "either",
    reach: 4,
    baseCd: 1.5,
    damageMin: 9,
    damageMax: 12,
  },
  {
    id: "bow",
    name: "Лук",
    art: "bow",
    kind: "bow",
    range: "ranged",
    grip: "mainhand",
    reach: 3,
    baseCd: 2.5,
    damageMin: 15,
    damageMax: 25,
  },
  {
    id: "crossbow",
    name: "Арбалет",
    art: "crossbow",
    kind: "bow",
    range: "ranged",
    grip: "mainhand",
    reach: 4,
    baseCd: 2.8,
    damageMin: 13,
    damageMax: 27,
  },
  {
    id: "2H_sword",
    name: "Двуручный меч",
    art: "2h_sword",
    kind: "melee",
    range: "melee",
    grip: "twoHand",
    reach: 1,
    baseCd: 2.1,
    damageMin: 14,
    damageMax: 28,
  },
  {
    id: "2H_mace",
    name: "Двуручная булава",
    art: "2h_mace",
    kind: "melee",
    range: "melee",
    grip: "twoHand",
    reach: 1,
    baseCd: 2.3,
    damageMin: 15,
    damageMax: 31,
  },
  {
    id: "2H_axe",
    name: "Двуручный топор",
    art: "2h_axe",
    kind: "melee",
    range: "melee",
    grip: "twoHand",
    reach: 1,
    baseCd: 2.2,
    damageMin: 14,
    damageMax: 30,
  },
  {
    id: "staff",
    name: "Посох",
    art: "staff",
    kind: "staff",
    range: "ranged",
    grip: "twoHand",
    reach: 4,
    baseCd: 2.0,
    damageMin: 10,
    damageMax: 18,
  },
  {
    id: "spear",
    name: "Копьё",
    art: "spear",
    kind: "spear",
    range: "melee",
    grip: "twoHand",
    reach: 2,
    baseCd: 1.9,
    damageMin: 12,
    damageMax: 20,
  },
];

export const WEAPON_TYPE_BY_ID: Record<WeaponTypeId, WeaponTypeDef> = Object.fromEntries(
  WEAPON_TYPES.map((t) => [t.id, t]),
) as Record<WeaponTypeId, WeaponTypeDef>;

export function isWeaponTypeId(value: string): value is WeaponTypeId {
  return value in WEAPON_TYPE_BY_ID;
}

/** Одноручное оружие, которое можно надеть в указанный слот. */
export function weaponTypesForSlot(slot: "mainhand" | "offhand"): readonly WeaponTypeDef[] {
  if (slot === "offhand") {
    return WEAPON_TYPES.filter((t) => t.grip === "either");
  }
  return WEAPON_TYPES.filter((t) => t.grip === "mainhand" || t.grip === "either" || t.grip === "twoHand");
}

/** Старая линейная шкала - репрезентативный mid полосы тира (ilvl 1,3,…,19). */
function legacyScaleAtTier(tierIndex: number): number {
  const ilvl = 2 * Math.max(0, Math.min(TIER_COUNT - 1, tierIndex)) + 1;
  return 1 + (ilvl - 1) * 0.12;
}

export interface WeaponDamageTierRange {
  id: AffixTierId;
  /** Окно для damageMin. */
  minLo: number;
  minHi: number;
  /** Окно для damageMax. */
  maxLo: number;
  maxHi: number;
  /** КД: пока плоский (= baseCd типа). */
  cdLo: number;
  cdHi: number;
}

/** 10 тиров урона/КД из текущих чисел типа + старой формулы роста. */
export function weaponDamageTiers(def: WeaponTypeDef): WeaponDamageTierRange[] {
  const tiers: WeaponDamageTierRange[] = [];
  for (let i = 0; i < TIER_COUNT; i++) {
    const scale = legacyScaleAtTier(i);
    const nextScale = legacyScaleAtTier(Math.min(TIER_COUNT - 1, i + 1));
    const centerMin = Math.max(1, Math.round(def.damageMin * scale));
    const centerMax = Math.max(centerMin, Math.round(def.damageMax * scale));
    const stepMin = Math.max(1, Math.round(Math.abs(def.damageMin * nextScale - def.damageMin * scale) / 2));
    const stepMax = Math.max(1, Math.round(Math.abs(def.damageMax * nextScale - def.damageMax * scale) / 2));
    const minLo = Math.max(1, centerMin - stepMin);
    const minHi = Math.max(minLo, centerMin + stepMin);
    const maxLo = Math.max(minLo, centerMax - stepMax);
    const maxHi = Math.max(maxLo, centerMax + stepMax);
    tiers.push({
      id: TIER_IDS[i]!,
      minLo,
      minHi,
      maxLo,
      maxHi,
      cdLo: def.baseCd,
      cdHi: def.baseCd,
    });
  }
  return tiers;
}

/**
 * Детерминированный mid-roll без rng (стартеры / превью).
 * Тир = baseTierIndex(ilvl), quality = 0.5.
 */
export function scaleWeaponStats(
  def: WeaponTypeDef,
  itemLevel: number,
): { damageMin: number; damageMax: number; baseCd: number; reach: number; tierId: AffixTierId } {
  const tiers = weaponDamageTiers(def);
  const idx = Math.min(TIER_COUNT - 1, Math.max(0, Math.ceil(Math.max(1, itemLevel) / 2) - 1));
  const t = tiers[idx]!;
  const q = 0.5;
  const damageMin = Math.max(1, Math.round(t.minLo + q * (t.minHi - t.minLo)));
  const damageMax = Math.max(damageMin, Math.round(t.maxLo + q * (t.maxHi - t.maxLo)));
  return {
    damageMin,
    damageMax,
    baseCd: def.baseCd,
    reach: def.reach,
    tierId: t.id,
  };
}

/** Ролл урона/КД по схеме тиров F…A5 (как аффиксы). */
export function rollWeaponStats(
  def: WeaponTypeDef,
  itemLevel: number,
  rng: () => number,
): { damageMin: number; damageMax: number; baseCd: number; reach: number; tierId: AffixTierId } {
  const tiers = weaponDamageTiers(def);
  const tierIndex = rollTierIndex(itemLevel, rng);
  const t = tiers[tierIndex]!;
  const q = sampleAffixQuality(rng);
  const damageMin = Math.max(1, Math.round(t.minLo + q * (t.minHi - t.minLo)));
  const damageMax = Math.max(damageMin, Math.round(t.maxLo + q * (t.maxHi - t.maxLo)));
  const baseCd =
    t.cdHi <= t.cdLo ? t.cdLo : Number((t.cdLo + q * (t.cdHi - t.cdLo)).toFixed(2));
  return {
    damageMin,
    damageMax,
    baseCd,
    reach: def.reach,
    tierId: t.id,
  };
}
