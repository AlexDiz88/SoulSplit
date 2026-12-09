export type Team = "player" | "enemy";

/** Игровые аспекты героя (канон: 20 штук). Кластер врагов - не аспект. */
export type Aspect =
  | "alchemy"
  | "arcane"
  | "air"
  | "beast"
  | "earth"
  | "illusion"
  | "witchcraft"
  | "blood"
  | "ice"
  | "mechanics"
  | "lightning"
  | "necromancy"
  | "fire"
  | "nature"
  | "mind"
  | "light"
  | "might"
  | "stealth"
  | "hunt"
  | "dark";

export type AbilityId =
  | "ice_arrow"
  | "ice_shield"
  | "avalanche"
  | "frost_armor"
  | "crystal_cage"
  | "frost_breath"
  | "fireball"
  | "flame_cone"
  | "hammer_throw"
  | "titan_might"
  | "demoralizing_shout"
  | "sever_artery"
  | "shadow_strike"
  | "wind_gust"
  | "wind_speed"
  | "squall"
  | "dust_veil"
  | "air_veil"
  | "tornado"
  | "dark_arrow"
  | "behind_backs"
  | "living_bones"
  | "rejuvenation"
  | "root_grasp"
  | "poison_bush"
  | "arcane_missiles"
  | "beast_bite"
  | "claw_sweep"
  | "pounce"
  | "pack_roar"
  | "beast_hide"
  | "boar_spirit"
  | "acid_flask"
  | "vitality_elixir"
  | "resin_mire"
  | "somnolent_dust"
  | "catalyst"
  | "quicksilver_shell"
  | "salt_wedge"
  | "brittle_vial"
  | "reagent_burst"
  | "reaction_ring"
  | "mana_ward"
  | "skew_breach"
  | "space_collapse"
  | "unstable_charge"
  | "spatial_shift"
  | "rift_star"
  | "mana_overheat"
  | "charged_ring"
  | "rift_seal"
  | "wind_cloak"
  | "wind_pillar"
  | "wind_draw"
  | "dust_storm"
  | "rending_wound"
  | "frenzy"
  | "wolf_spirit"
  | "harrying"
  | "granite_shell"
  | "stone_spike"
  | "fault_line"
  | "earth_tremor"
  | "charged_fissure"
  | "crumble"
  | "stone_stance"
  | "stone_rampart"
  | "rockfall"
  | "stone_pillar"
  | "phantom_shot"
  | "image_reflect"
  | "ether_breach"
  | "mirage_ripple"
  | "blindside"
  | "mirage_seal"
  | "guise_shatter"
  | "lie_halo"
  | "deceit_veil"
  | "phantom_choir";

/** enemy - нужна живая цель-враг; cell - одна клетка (можно пустая); zone - форма из клеток; all_enemies - мгновенно по всем; passive - не кастуется. */
export type TargetMode =
  | "enemy"
  | "ally"
  | "self"
  | "cone"
  | "ally_aura"
  | "enemy_blast"
  | "zone"
  | "cell"
  | "all_enemies"
  | "passive";

export interface GridPos {
  col: number;
  row: number;
}

export interface StatusEffect {
  id: string;
  kind:
    | "stun"
    | "shield"
    | "bleed"
    | "burn"
    | "poison"
    | "regen"
    | "root"
    | "freeze"
    | "chill"
    | "fragile"
    | "frost_armor"
    | "atk_buff"
    | "atk_debuff"
    | "slow"
    | "haste"
    | "invuln"
    | "blind"
    | "prey_mark"
    | "beast_hide"
    | "acid"
    | "reagent"
    | "mana_regen"
    | "unstable"
    | "rift_seal"
    | "mana_overheat"
    | "wind_cloak"
    | "exposed"
    | "friable"
    | "granite_shell"
    | "next_auto_miss"
    | "mirage_seal"
    | "image_reflect"
    | "deceit_veil";
  remaining: number;
  potency: number;
  /** Способность-источник (для DoT / регена на экране статистики). */
  sourceAbilityId?: AbilityId;
}

export type WeaponKind = "melee" | "spear" | "bow" | "staff";

export interface UnitStats {
  maxHp: number;
  atk: number;
  autoAttackCd: number;
  range: "melee" | "ranged";
  /** Дальность в рядах от героя. 1 — ближний ряд. */
  reach?: number;
}

/** Числовые эффекты способности. Описания и бой читают отсюда, не из хардкода в тексте. */
export interface AbilityEffects {
  slowDuration?: number;
  /**
   * Прибавка к множителю интервала автоатаки.
   * Задавай из круглого % скорости: `attackSpeedReduceToSlowPotency(0.35)` для "-35%".
   */
  slowPotency?: number;
  shieldAmount?: number;
  shieldDuration?: number;
  burnPerSec?: number;
  burnDuration?: number;
  bleedPerSec?: number;
  bleedDuration?: number;
  stunDuration?: number;
  atkBuffDuration?: number;
  /** Прибавка к урону атаки (0.35 → +35%). В тексте игрока: урон атаки повышен на 35%. */
  atkBuffPotency?: number;
  atkDebuffDuration?: number;
  /** Множитель урона атаки врагов (0.7 → ×0.7). В тексте игрока: урон атаки снижен на 30%. */
  atkDebuffMult?: number;
  /** Доля урона вторичных клеток зоны от damage (0.55 → 55%). */
  zoneSecondaryRatio?: number;
  invulnerableDuringCast?: boolean;
  /**
   * Множитель интервала автоатаки героя.
   * Задавай из круглого % скорости: `attackSpeedIncreaseToHasteMult(0.25)` для "+25%".
   */
  hasteIntervalMult?: number;
  hasteDuration?: number;
  /** Урон смерча за тик (раз в секунду). */
  tornadoDps?: number;
  tornadoStaySec?: number;
  tornadoStays?: number;
  /** Время подготовки перед эффектом. Пока каст идет, автоатаки юнита стоят. */
  castTime?: number;
  /** Стадий канала (снаряды, тики). См. channelStageInterval. */
  channelStages?: number;
  /** Интервал между стадиями канала, сек (до castSpeed). */
  channelStageInterval?: number;
  /** Срывает подготовку цели (молчание, контрзаклинание). Обычный урон каст не срывает. */
  interruptsCast?: boolean;
  /** Удержание на клетке (блок перемещения, каст не блокирует). */
  rootDuration?: number;
  /** Полная заморозка: блок атак, кастов и перемещения. */
  freezeDuration?: number;
  /** Урон/с пока цель заморожена (0 = без DoT). */
  freezeDps?: number;
  /** Охлаждение после заморозки (длительность). */
  chillDuration?: number;
  /**
   * Замедление атаки/каста для chill: из % через `attackSpeedReduceToSlowPotency`.
   * Скорость каста врага тикает как `dt / (1 + potency)`.
   */
  chillSlowPotency?: number;
  /** Хрупкость: следующий удар сильнее на potency (0.35 = +35%), затем снимается. */
  fragileDuration?: number;
  fragilePotency?: number;
  /** Морозная броня на герое. */
  frostArmorDuration?: number;
  frostArmorSlowDuration?: number;
  frostArmorSlowPotency?: number;
  /** Плащ ветра: длительность баффа до первого удара. */
  windCloakDuration?: number;
  /** Бешенство: длительность tradeoff-баффа. */
  frenzyDuration?: number;
  /** Бешенство: прибавка к входящему урону (0.15 → +15%). */
  frenzyDamageTakenAmp?: number;
  /** Призыв: HP / урон автоатаки / интервал / reach. */
  summonHp?: number;
  summonAtk?: number;
  summonAutoCd?: number;
  summonReach?: number;
  /** Травля: доп. урон по цели с меткой добычи. */
  harryingPreyBonus?: number;
  /** Рыхлость: длительность метки Земли. */
  friableDuration?: number;
  /** Рыхлость: прибавка к урону способностей Земли (0.25 → +25%). */
  friableDamageAmp?: number;
  /** Обвал: доп. урон по цели с рыхлостью. */
  rockfallFriableBonus?: number;
  /** Заряженный разлом: задержка до срыва / DPS поля / длительность поля. */
  fissureDelay?: number;
  fissureDps?: number;
  fissureDuration?: number;
  poisonPerSec?: number;
  poisonDuration?: number;
  /** Кислота (DoT алхимии), урон/с. */
  acidPerSec?: number;
  acidDuration?: number;
  /** Метка Реагент (для Взрыва реагента / Кольца реакции). */
  reagentDuration?: number;
  /** Катализ: доп. урон при any_dot. */
  catalystBonusDamage?: number;
  /** Катализ: продление каждого DoT на цели, сек. */
  catalystDotExtendSec?: number;
  /** Взрыв реагента: урон при метке Реагент. */
  reagentMarkedDamage?: number;
  /** Взрыв реагента: урон при any_dot без метки. */
  reagentDotDamage?: number;
  /** Кольцо реакции: задержка до срыва, сек. */
  reactionDelay?: number;
  /** Кольцо реакции: доп. урон по цели с Реагентом. */
  reactionReagentBonus?: number;
  /** Смоляная заводь: длительность поля на клетке, сек. */
  mireDuration?: number;
  /** Восстановление маны /с (манащит и т.п.). */
  manaRegenPerSec?: number;
  manaRegenDuration?: number;
  /** Нестабильный DoT Аркана, урон/с. */
  unstablePerSec?: number;
  unstableDuration?: number;
  /** Печать разрыва: длительность метки. */
  riftSealDuration?: number;
  /** Косой разрыв: множитель урона по цели с Печатью (0.25 → +25%). */
  riftSealDamageAmp?: number;
  /** Заряженное кольцо: доп. урон по цели с Печатью. */
  chargedRingSealBonus?: number;
  /** Перегрев маны: прибавка к урону способностей Аркана (0.3 → +30%). */
  arcaneDamageAmp?: number;
  /** Перегрев маны: множитель стоимости маны способностей Аркана (1.4 → +40%). */
  arcaneManaCostMult?: number;
  manaOverheatDuration?: number;
  regenPerSec?: number;
  regenDuration?: number;
  /**
   * Множитель входящего урона, пока юнит не в ближнем ряду (дистанция > 1).
   * 0.5 → половина урона. В 1 ряду не применяется.
   */
  rearDamageTakenMult?: number;
  /** Длительность метки добычи / уязвимости (сек). */
  damageTakenAmpDuration?: number;
  /** Прибавка к входящему урону (0.25 → +25%). */
  damageTakenAmpPotency?: number;
  /** Длительность снижения входящего урона (сек). */
  damageTakenReduceDuration?: number;
  /** Множитель входящего урона (0.65 → -35%). */
  damageTakenReduceMult?: number;
  /** Доля возврата урона атакующему от величины до снижения (0.1 → 10%). */
  reflectFraction?: number;
  /** Ослепление: длительность и доля снижения точности автоатак (0.3 → −30 п.п.). */
  blindDuration?: number;
  blindPotency?: number;
  /** Печать миража: длительность метки. */
  mirageSealDuration?: number;
  /** Срыв облика: урон по цели с Печатью миража (абсолютный). */
  mirageSealMarkedDamage?: number;
  /** Ореол лжи: доп. урон по цели с Печатью миража. */
  lieHaloSealBonus?: number;
  /** Урон по второстепенной цели (Удар вслепую и т.п.). */
  splashDamage?: number;
  /** Отражение образа: окно до первого поглощённого удара. */
  imageReflectDuration?: number;
  /** Завеса обмана: длительность и штраф точности автоатак по носителю. */
  deceitVeilDuration?: number;
  deceitVeilPotency?: number;
  /** При старте боя способность сразу на полном кулдауне (не 70-100%). */
  startOnFullCooldown?: boolean;
}

export interface AbilityDef {
  id: AbilityId;
  name: string;
  aspect: Aspect;
  glyph: string;
  cooldown: number;
  damage: number;
  /** Стоимость маны. 0 - бесплатно. */
  manaCost?: number;
  targetMode: TargetMode;
  range: "melee" | "ranged" | "any";
  /** 0 — на себя. Иначе ряды от героя: 1 ближний … 4 дальний. */
  reach: number;
  effects?: AbilityEffects;
  /** Канал прямого урона способности. */
  damageChannel?: "physical" | "magical";
  /** Дальность удара для парирования / блока / уклонения. */
  attackRange?: "melee" | "ranged";
}
