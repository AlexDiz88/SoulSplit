import { ABILITIES } from "../abilities/definitions";
import { pickRandomHeroPortraitUrl } from "../art/portraits";
import type { UnitInit } from "../combat/Unit";
import type { EquipmentMap } from "../items/equipment";
import {
  createStarterWeapon,
  DEFAULT_STARTER_WEAPON,
  type StarterWeaponId,
} from "../items/starterWeapons";
import {
  cloneInventory,
  cloneStash,
  createEmptyInventory,
  createEmptyStash,
  type InventoryBag,
} from "../items/inventory";
import {
  beltPotionCapacity,
  clampBeltToCapacity,
  returnOverflowPotions,
  type BeltPotionState,
} from "../items/potions";
import type { StatId } from "../stats/statIds";
import { createBaseHeroSheet, getStat, type HeroStatSheet } from "../stats/sheet";
import {
  cloneGlobalEffects,
  ensureDefaultGlobalEffects,
  syncGlobalEffectsPresence,
  type GlobalEffect,
} from "../effects/globalEffects";
import type { AbilityId, Aspect } from "../types";
import {
  arrangeAbilityLoadout,
  clonePendingLoadoutPicks,
  emptyAbilityLoadout,
  enqueueLoadoutPicksForLevelGain,
  enqueueSecondaryAbilityPicksAfterAspectUnlock,
  loadoutSlotCapsForLevel,
  reconcilePendingLoadoutPicks,
  secondaryAspectFromLearned,
  type PendingLoadoutPick,
} from "./abilityProgression";
import { applyXpGain, levelBonusesAsStatDelta, type AddXpResult } from "./progression";
import { placeAbilityOnLoadout } from "./tavern";

export const HERO_PROFILE_VERSION = 1 as const;

/** Стартовый лоадаут по первичному аспекту (до 4 слотов панели). */
export const STARTER_LOADOUT_BY_ASPECT: Record<Aspect, AbilityId[]> = {
  alchemy: [],
  arcane: [],
  air: ["wind_gust", "wind_speed", "squall", "tornado"],
  beast: ["beast_bite", "claw_sweep", "pounce", "beast_hide"],
  earth: [],
  illusion: [],
  witchcraft: [],
  blood: [],
  ice: ["ice_arrow", "ice_shield"],
  mechanics: [],
  lightning: [],
  necromancy: [],
  fire: ["fireball", "flame_cone"],
  nature: ["rejuvenation", "root_grasp", "poison_bush"],
  mind: [],
  light: ["hammer_throw"],
  might: ["titan_might", "demoralizing_shout"],
  stealth: ["sever_artery", "shadow_strike"],
  hunt: [],
  dark: [],
};

export interface NewHeroOptions {
  name: string;
  aspect: Aspect;
  portraitUrl: string;
  /** Стартовое оружие; экипируется в mainhand при создании. */
  starterWeapon?: StarterWeaponId;
  /** Стартовая способность аспекта; если задана - единственный слот лоадаута. */
  starterAbility?: AbilityId;
}

export const HERO_NAME_MIN_LENGTH = 2;
export const HERO_NAME_MAX_LENGTH = 15;

/**
 * Буквы, группы через -/_ , цифры только суффиксом.
 * Допустимо: Kai, Kai-Max, Kai13, Kai-13.
 */
const HERO_NAME_PATTERN =
  /^[A-Za-zА-Яа-яЁё]+(?:[-_][A-Za-zА-Яа-яЁё]+)*(?:[-_]\d+|\d*)$/;

/** null если имя ок, иначе текст ошибки для UI. */
export function validateHeroName(raw: string): string | null {
  const name = raw.trim();
  if (name.length < HERO_NAME_MIN_LENGTH || name.length > HERO_NAME_MAX_LENGTH) {
    return `Имя должно быть от ${HERO_NAME_MIN_LENGTH} до ${HERO_NAME_MAX_LENGTH} символов.`;
  }
  if (/[^A-Za-zА-Яа-яЁё0-9_-]/.test(name)) {
    return 'Разрешены буквы, цифры и символы "-" и "_".';
  }
  if (/^[-_]/.test(name)) {
    return 'Имя не может начинаться с "-" или "_".';
  }
  if (/[-_]$/.test(name)) {
    return 'Имя не может заканчиваться на "-" или "_".';
  }
  if (/[-_]{2,}/.test(name)) {
    return 'Нельзя ставить несколько символов "-" или "_" подряд.';
  }
  if (!HERO_NAME_PATTERN.test(name)) {
    return "Цифры допустимы только в конце имени.";
  }
  return null;
}

function shortFromName(name: string): string {
  const trimmed = name.trim();
  const letters = [...trimmed].filter((ch) => /\S/.test(ch));
  const take = letters.slice(0, 3).join("").toUpperCase();
  return take || "ГЕР";
}

function makeHeroId(): string {
  return `hero_${Date.now().toString(36)}_${Math.floor(Math.random() * 1e6).toString(36)}`;
}

export interface HeroProfile {
  version: typeof HERO_PROFILE_VERSION;
  id: string;
  name: string;
  short: string;
  level: number;
  /** XP внутри текущего уровня. */
  xp: number;
  /** Золото (скупщик в хабе). */
  gold: number;
  aspect: Aspect;
  learnedAspects: Aspect[];
  /** Панель навыков: 0..6 основной, 7..9 вторичный; `null` = пусто (позиция = хоткей). */
  abilityLoadout: (AbilityId | null)[];
  /** Очередь обязательных выборов после level-up (аспект / способность). */
  pendingLoadoutPicks: PendingLoadoutPick[];
  equipment: EquipmentMap;
  inventory: InventoryBag;
  /** Городской тайник 10×10 (не берётся в бой). */
  stash: InventoryBag;
  /** Накопленные бонусы от level-up (синхронизируются при повышении уровня). */
  levelBonuses: Partial<Record<StatId, number>>;
  /** URL портрета; фиксируется при создании, чтобы не прыгал между боями. */
  portraitUrl: string;
  /**
   * Текущее HP вне полного восстановления.
   * `null` / отсутствует - полный запас (maxHp).
   * После победы / отступления сохраняется; после поражения - 1 при "Очнуться".
   * В городе медленно восстанавливается (+1/сек).
   */
  currentHp?: number | null;
  /**
   * Текущая мана вне полного запаса.
   * `null` / отсутствует - полный запас (maxMana).
   * После поражения - 1 при "Очнуться". Иначе как у currentHp.
   */
  currentMana?: number | null;
  /** Заряды зелий здоровья на поясе. */
  beltHpPotions: number;
  /** Заряды зелий маны на поясе. */
  beltManaPotions: number;
  /** Глобальные эффекты вне боя (город; часть только в городе). */
  globalEffects: GlobalEffect[];
}

function cloneEquipment(src: EquipmentMap): EquipmentMap {
  const out: EquipmentMap = {};
  for (const [slot, item] of Object.entries(src)) {
    if (!item) continue;
    out[slot as keyof EquipmentMap] = structuredClone(item);
  }
  return out;
}

export function cloneHeroProfile(src: HeroProfile): HeroProfile {
  return {
    ...src,
    learnedAspects: [...src.learnedAspects],
    abilityLoadout: [...src.abilityLoadout],
    pendingLoadoutPicks: clonePendingLoadoutPicks(src.pendingLoadoutPicks),
    equipment: cloneEquipment(src.equipment),
    inventory: cloneInventory(src.inventory).map((cell) => (cell ? structuredClone(cell) : null)),
    stash: cloneStash(src.stash).map((cell) => (cell ? structuredClone(cell) : null)),
    levelBonuses: { ...src.levelBonuses },
    currentHp: src.currentHp ?? null,
    currentMana: src.currentMana ?? null,
    beltHpPotions: Math.max(0, Math.floor(src.beltHpPotions ?? 0)),
    beltManaPotions: Math.max(0, Math.floor(src.beltManaPotions ?? 0)),
    globalEffects: cloneGlobalEffects(src.globalEffects),
  };
}

/** База листа без экипа: createBaseHeroSheet + levelBonuses. */
export function sheetBaseFromProfile(profile: HeroProfile): HeroStatSheet {
  return createBaseHeroSheet(profile.levelBonuses);
}

export function createNewHeroProfile(opts?: Partial<NewHeroOptions>): HeroProfile {
  const starterId = opts?.starterWeapon ?? DEFAULT_STARTER_WEAPON;
  const weapon = createStarterWeapon(starterId, "mainhand");
  const name = (opts?.name?.trim() || "Айра").slice(0, HERO_NAME_MAX_LENGTH);
  const aspect = opts?.aspect ?? "air";
  const starterIds = opts?.starterAbility
    ? [opts.starterAbility]
    : STARTER_LOADOUT_BY_ASPECT[aspect].slice(0, 1);
  const caps = loadoutSlotCapsForLevel(1, false);
  const loadout = arrangeAbilityLoadout(
    starterIds,
    (id) => (id ? "primary" : "invalid"),
    caps,
  );
  return {
    version: HERO_PROFILE_VERSION,
    id: opts ? makeHeroId() : "aira",
    name,
    short: shortFromName(name),
    level: 1,
    xp: 0,
    gold: 0,
    aspect,
    learnedAspects: [aspect],
    abilityLoadout: loadout.length ? loadout : emptyAbilityLoadout(),
    pendingLoadoutPicks: [],
    equipment: { mainhand: weapon },
    inventory: createEmptyInventory(),
    stash: createEmptyStash(),
    levelBonuses: {},
    portraitUrl: opts?.portraitUrl || pickRandomHeroPortraitUrl(),
    currentHp: null,
    currentMana: null,
    beltHpPotions: 0,
    beltManaPotions: 0,
    globalEffects: ensureDefaultGlobalEffects([]),
  };
}

/** Дозаполнить stash у старых сейвов без поля. */
export function ensureHeroStash(profile: HeroProfile): void {
  profile.stash = cloneStash(profile.stash).map((cell) => (cell ? structuredClone(cell) : null));
}

/** Дозаполнить заряды пояса у старых сейвов. */
export function ensureHeroBeltPotions(profile: HeroProfile): void {
  profile.beltHpPotions = Math.max(0, Math.floor(profile.beltHpPotions ?? 0));
  profile.beltManaPotions = Math.max(0, Math.floor(profile.beltManaPotions ?? 0));
}

/**
 * Синхронизировать глобальные эффекты с местом героя.
 * `inHub: true` (по умолчанию) - для сейва / входа в город; на карте передавать false.
 */
export function ensureHeroGlobalEffects(profile: HeroProfile, inHub = true): void {
  profile.globalEffects = syncGlobalEffectsPresence(profile.globalEffects, { inHub });
}

/** Данные для `new Unit(...)` из профиля. Экип/инвентарь - глубокие копии. */
export function hydrateCombatUnit(profile: HeroProfile): UnitInit {
  const equipment = cloneEquipment(profile.equipment);
  const inventory = cloneInventory(profile.inventory).map((cell) =>
    cell ? structuredClone(cell) : null,
  );
  const weapon = equipment.mainhand?.weapon ?? equipment.offhand?.weapon;
  return {
    id: profile.id,
    name: profile.name,
    short: profile.short,
    team: "player",
    aspect: profile.aspect,
    pos: { col: 1, row: 0 },
    stats: {
      maxHp: 1,
      atk: weapon?.damageMax ?? 1,
      autoAttackCd: weapon?.baseCd ?? 1.5,
      range: weapon?.range ?? "melee",
      reach: weapon?.reach ?? 1,
    },
    abilities: profile.abilityLoadout.map((id) => id ?? null),
    portraitUrl: profile.portraitUrl,
    equipment,
    inventory,
    beltHpPotions: profile.beltHpPotions ?? 0,
    beltManaPotions: profile.beltManaPotions ?? 0,
    sheet: undefined,
    level: profile.level,
  };
}

/** Записать экип/инвентарь/пояс юнита обратно в профиль (после боя / хаба). */
export function syncProfileFromUnit(
  profile: HeroProfile,
  gear: {
    equipment: EquipmentMap;
    inventory: InventoryBag;
    beltHpPotions?: number;
    beltManaPotions?: number;
  },
): void {
  profile.equipment = cloneEquipment(gear.equipment);
  profile.inventory = cloneInventory(gear.inventory).map((cell) =>
    cell ? structuredClone(cell) : null,
  );
  if (gear.beltHpPotions !== undefined) {
    profile.beltHpPotions = Math.max(0, Math.floor(gear.beltHpPotions));
  }
  if (gear.beltManaPotions !== undefined) {
    profile.beltManaPotions = Math.max(0, Math.floor(gear.beltManaPotions));
  }
}

/**
 * Подрезать заряды пояса под ёмкость экипа; лишнее вернуть в инвентарь.
 * Мутирует unit (или profile-поля на unit) и inventory.
 */
export function clampUnitBeltToEquipment(unit: {
  equipment: EquipmentMap;
  inventory: InventoryBag;
  beltHpPotions: number;
  beltManaPotions: number;
}): { overflowReturned: number; overflowLost: number } {
  const capacity = beltPotionCapacity(unit.equipment);
  const clamped = clampBeltToCapacity(
    { beltHpPotions: unit.beltHpPotions, beltManaPotions: unit.beltManaPotions },
    capacity,
  );
  unit.beltHpPotions = clamped.belt.beltHpPotions;
  unit.beltManaPotions = clamped.belt.beltManaPotions;
  const result = returnOverflowPotions(
    unit.inventory,
    clamped.overflowHp,
    clamped.overflowMana,
  );
  return { overflowReturned: result.returned, overflowLost: result.lost };
}

export function beltStateFromUnit(unit: {
  beltHpPotions: number;
  beltManaPotions: number;
}): BeltPotionState {
  return {
    beltHpPotions: unit.beltHpPotions,
    beltManaPotions: unit.beltManaPotions,
  };
}

/** Записать текущее HP юнита в профиль (`null` = полный запас). */
export function syncProfileHp(
  profile: HeroProfile,
  unit: { hp: number; stats: { maxHp: number } },
): void {
  const hp = Math.ceil(unit.hp);
  profile.currentHp = hp >= unit.stats.maxHp ? null : Math.max(1, hp);
}

/** Наложить `currentHp` профиля на уже собранного юнита (после rebuild листа). */
export function applyProfileHp(
  unit: { hp: number; stats: { maxHp: number }; redraw: () => void },
  profile: HeroProfile,
): void {
  const saved = profile.currentHp;
  if (saved == null) return;
  unit.hp = Math.min(unit.stats.maxHp, Math.max(1, Math.ceil(saved)));
  unit.redraw();
}

/** Записать текущую ману юнита в профиль (`null` = полный запас). */
export function syncProfileMana(
  profile: HeroProfile,
  unit: { mana: number; sheet: HeroStatSheet | null | undefined },
): void {
  if (!unit.sheet) {
    profile.currentMana = null;
    return;
  }
  const maxMana = getStat(unit.sheet, "maxMana");
  const mana = Math.floor(unit.mana);
  profile.currentMana = mana >= maxMana ? null : Math.max(0, mana);
}

/** Наложить `currentMana` профиля на уже собранного юнита (после rebuild листа). */
export function applyProfileMana(
  unit: {
    mana: number;
    sheet: HeroStatSheet | null | undefined;
    redraw: () => void;
  },
  profile: HeroProfile,
): void {
  const saved = profile.currentMana;
  if (saved == null || !unit.sheet) return;
  const maxMana = getStat(unit.sheet, "maxMana");
  unit.mana = Math.min(maxMana, Math.max(0, Math.floor(saved)));
  unit.redraw();
}

/** Синхронизировать HP и ману юнита в профиль. */
export function syncProfileVitals(
  profile: HeroProfile,
  unit: {
    hp: number;
    mana: number;
    stats: { maxHp: number };
    sheet: HeroStatSheet | null | undefined;
  },
): void {
  syncProfileHp(profile, unit);
  syncProfileMana(profile, unit);
}

/** Наложить сохранённые HP и ману на юнита. */
export function applyProfileVitals(
  unit: {
    hp: number;
    mana: number;
    stats: { maxHp: number };
    sheet: HeroStatSheet | null | undefined;
    redraw: () => void;
  },
  profile: HeroProfile,
): void {
  applyProfileHp(unit, profile);
  applyProfileMana(unit, profile);
}

/** Добавить XP и обновить levelBonuses / очередь выбора навыков. Мутирует profile. */
export function addXpToProfile(profile: HeroProfile, amount: number): AddXpResult {
  const fromLevel = profile.level;
  const secondary = secondaryAspectFromLearned(profile.aspect, profile.learnedAspects);
  const result = applyXpGain(profile.level, profile.xp, amount);
  profile.level = result.level;
  profile.xp = result.xp;
  if (result.levelsGained > 0) {
    profile.levelBonuses = levelBonusesAsStatDelta(profile.level);
    profile.pendingLoadoutPicks = enqueueLoadoutPicksForLevelGain(
      clonePendingLoadoutPicks(profile.pendingLoadoutPicks),
      fromLevel,
      result.levelsGained,
      profile.aspect,
      secondary,
    );
    profile.pendingLoadoutPicks = reconcilePendingLoadoutPicks(profile);
  }
  return {
    leveled: result.leveled,
    levelsGained: result.levelsGained,
    overflowXp: result.overflowXp,
  };
}

/** Гарантировать поле очереди и починить миграцию ур.≥5 без вторичного. */
export function ensureHeroPendingLoadoutPicks(profile: HeroProfile): void {
  profile.pendingLoadoutPicks = reconcilePendingLoadoutPicks({
    ...profile,
    pendingLoadoutPicks: profile.pendingLoadoutPicks ?? [],
  });
}

export type ResolveLoadoutPickResult =
  | { ok: true; remaining: number }
  | { ok: false; reason: string };

/** Выбрать вторичный аспект (голова очереди `choose_secondary_aspect`). */
export function resolveSecondaryAspectPick(
  profile: HeroProfile,
  aspect: Aspect,
): ResolveLoadoutPickResult {
  ensureHeroPendingLoadoutPicks(profile);
  const head = profile.pendingLoadoutPicks[0];
  if (!head || head.kind !== "choose_secondary_aspect") {
    return { ok: false, reason: "Сейчас нельзя выбрать вторичный аспект" };
  }
  if (aspect === profile.aspect) {
    return { ok: false, reason: "Вторичный аспект должен отличаться от основного" };
  }
  if (secondaryAspectFromLearned(profile.aspect, profile.learnedAspects)) {
    return { ok: false, reason: "Вторичный аспект уже выбран" };
  }
  if (!profile.learnedAspects.includes(aspect)) {
    profile.learnedAspects = [...profile.learnedAspects, aspect];
  }
  profile.pendingLoadoutPicks = profile.pendingLoadoutPicks.slice(1);
  profile.pendingLoadoutPicks = enqueueSecondaryAbilityPicksAfterAspectUnlock(profile);
  profile.pendingLoadoutPicks = reconcilePendingLoadoutPicks(profile);
  return { ok: true, remaining: profile.pendingLoadoutPicks.length };
}

/** Выбрать способность (голова очереди `choose_ability`). */
export function resolveAbilityPick(
  profile: HeroProfile,
  abilityId: AbilityId,
): ResolveLoadoutPickResult {
  ensureHeroPendingLoadoutPicks(profile);
  const head = profile.pendingLoadoutPicks[0];
  if (!head || head.kind !== "choose_ability") {
    return { ok: false, reason: "Сейчас нельзя выбрать способность" };
  }
  const def = ABILITIES[abilityId];
  if (!def || def.aspect !== head.aspect) {
    return { ok: false, reason: "Нужна способность выбранного аспекта" };
  }
  const placed = placeAbilityOnLoadout(profile, abilityId);
  if (!placed.ok) return placed;
  profile.pendingLoadoutPicks = profile.pendingLoadoutPicks.slice(1);
  return { ok: true, remaining: profile.pendingLoadoutPicks.length };
}
