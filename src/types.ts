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
  | "frost_brand"
  | "ice_shard"
  | "frost_wreath"
  | "bitter_chill"
  | "fireball"
  | "flame_cone"
  | "flame_carapace"
  | "heat_brand"
  | "heat_rupture"
  | "coal_trail"
  | "ash_ring"
  | "hellish_heat"
  | "twin_hearth"
  | "heat_fall"
  | "hammer_throw"
  | "dawn_barrier"
  | "sanctifying_ray"
  | "halo_ring"
  | "solar_requiem"
  | "judgment_seal"
  | "healing_light"
  | "radiant_pillar"
  | "blight_smite"
  | "martyr_oath"
  | "titan_might"
  | "demoralizing_shout"
  | "crushing_blow"
  | "shoulder_charge"
  | "titan_stomp"
  | "wound_suppress"
  | "iron_bastion"
  | "steel_mirror"
  | "stunning_roar"
  | "line_break"
  | "sever_artery"
  | "shadow_strike"
  | "shadow_mark"
  | "backstab"
  | "vanish"
  | "silent_blade"
  | "shadow_veil"
  | "dagger_fan"
  | "smoke_screen"
  | "blade_whisper"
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
  | "briar_sting"
  | "grove_totem"
  | "living_palisade"
  | "thorn_swarm"
  | "briar_growth"
  | "grove_gift"
  | "grove_warden"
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
  | "phantom_choir"
  | "thunder_strike"
  | "overload"
  | "arc_split"
  | "chain_lightning"
  | "thunder_pillar"
  | "spark_armor"
  | "sky_nail"
  | "shock_devour"
  | "static_field"
  | "deafening_peal"
  | "bone_servant"
  | "life_siphon"
  | "grave_dust"
  | "grave_whisper"
  | "devour_minion"
  | "taint_brand"
  | "ash_pillar"
  | "soul_reaper"
  | "bone_retort"
  | "rot_command"
  | "blood_tithe"
  | "open_vein"
  | "crimson_spray"
  | "blood_pulse"
  | "scarlet_reap"
  | "crimson_shell"
  | "blood_brand"
  | "sanguine_burst"
  | "scarlet_arc"
  | "blood_rite"
  | "bolt_strike"
  | "gear_carapace"
  | "assault_turret"
  | "spring_trap"
  | "clockwork_charge"
  | "sync_salvo"
  | "chamber_feed"
  | "saw_strip"
  | "magnetic_clamp"
  | "emp_pulse"
  | "evil_eye"
  | "mana_offering"
  | "rot_seal"
  | "curse_rupture"
  | "skew_hex"
  | "twin_bonds"
  | "blight_whisper"
  | "hex_field"
  | "plague_band"
  | "blight_transfer"
  | "true_shot"
  | "hunter_mark"
  | "quarry_break"
  | "steel_snare"
  | "hunting_hound"
  | "skew_hail"
  | "drive_call"
  | "hunter_fervor"
  | "silent_noose"
  | "counter_shot"
  | "will_strike"
  | "dominate"
  | "thought_silence"
  | "will_seal"
  | "mind_exchange"
  | "panic_ring"
  | "attention_rift"
  | "oblivion_field"
  | "mind_ward"
  | "terror_chorus"
  | "dark_spike"
  | "gloom_seal"
  | "gloom_rupture"
  | "incorporeal"
  | "black_terror"
  | "gloom_veil"
  | "eclipse_wedge"
  | "umbral_harvest"
  | "void_mire"
  | "dark_echo";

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
    | "deceit_veil"
    | "frost_brand"
    | "heat_brand"
    | "flame_carapace"
    | "shock"
    | "overload"
    | "spark_armor"
    | "decay"
    | "taint_brand"
    | "bone_retort"
    | "rot_command"
    | "blood_tithe"
    | "blood_brand"
    | "gear_carapace"
    | "blight"
    | "rot_seal"
    | "twin_bonds"
    | "hunter_mark"
    | "counter_shot"
    | "silence"
    | "fear"
    | "charm"
    | "will_seal"
    | "mind_ward"
    | "judgment_seal"
    | "wound_suppress"
    | "iron_bastion"
    | "steel_mirror"
    | "gloom_seal"
    | "incorporeal"
    | "dark_echo"
    | "shadow_mark"
    | "vanish"
    | "shadow_amp"
    | "shadow_veil";
  remaining: number;
  potency: number;
  /** Способность-источник (для DoT / регена на экране статистики). */
  sourceAbilityId?: AbilityId;
  /** Партнёр для Уз двоих (unit.id). */
  linkPartnerId?: string;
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
  /** Рой шипов: доп. урон по цели с ядом. */
  poisonBonusDamage?: number;
  /** Тотем рощи: длительность и интервал импульса. */
  totemDuration?: number;
  totemInterval?: number;
  /** Колючая поросль: длительность и DPS поля. */
  briarGrowthDuration?: number;
  briarGrowthDps?: number;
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
  /** Клеймо стужи: длительность метки. */
  frostBrandDuration?: number;
  /** Ледяной осколок: урон по цели с Клеймом стужи (абсолютный). */
  frostBrandMarkedDamage?: number;
  /** Морозный венец: доп. урон по цели с Клеймом стужи. */
  frostWreathBrandBonus?: number;
  /** Клеймо жара: длительность метки. */
  heatBrandDuration?: number;
  /** Срыв жара: урон по цели с Клеймом жара (абсолютный). */
  heatBrandMarkedDamage?: number;
  /** Срыв жара: горение/с при Клейме жара. */
  heatBrandBurnPerSec?: number;
  /** Срыв жара: длительность горения при Клейме жара. */
  heatBrandBurnDuration?: number;
  /** Пепельное кольцо: доп. урон по цели с Клеймом жара. */
  ashRingBrandBonus?: number;
  /** Падение жара: доп. урон по цели с Клеймом жара. */
  heatFallBrandBonus?: number;
  /** Адский зной: доп. урон по уже горящей цели. */
  hellishHeatBonusDamage?: number;
  /** Пламенный панцирь: фиксированный огненный ответ бьющему. */
  thornsFlat?: number;
  /** Урон по второстепенной цели (Удар вслепую и т.п.). */
  splashDamage?: number;
  /** Отражение образа: окно до первого поглощённого удара. */
  imageReflectDuration?: number;
  /** Завеса обмана: длительность и штраф точности автоатак по носителю. */
  deceitVeilDuration?: number;
  deceitVeilPotency?: number;
  /** При старте боя способность сразу на полном кулдауне (не 70-100%). */
  startOnFullCooldown?: boolean;
  /** Шок: длительность, добавка стаков, максимум, +% урона Молнии за стак. */
  shockDuration?: number;
  shockStacksAdd?: number;
  shockMaxStacks?: number;
  shockDamageAmpPerStack?: number;
  /** Перегрузка: длительность и +% к следующей молнии с уроном. */
  overloadDuration?: number;
  overloadDamageAmp?: number;
  /** Цепная молния: база / макс. целей / манхэттен прыжка. */
  chainBaseDamage?: number;
  chainMaxTargets?: number;
  chainJumpManhattan?: number;
  /** Искровая броня: длительность и урон ответа. */
  sparkArmorDuration?: number;
  sparkArmorReflectDamage?: number;
  /** Небесный гвоздь: задержка после каста. */
  skyNailDelay?: number;
  /** Пожиратель шока: доп. урон за снятый стак. */
  shockDevourBonusPerStack?: number;
  /** Статическое поле: длительность и DPS. */
  staticFieldDuration?: number;
  staticFieldDps?: number;
  /** Разложение (DoT Некромантии), урон/с. */
  decayPerSec?: number;
  decayDuration?: number;
  /** Вытягивание жизни: доля лечения от урона тика. */
  lifeSiphonHealRatio?: number;
  /** Клеймо тлена: длительность / лечение при смерти / усиленный урон Жнеца. */
  taintBrandDuration?: number;
  brandKillHeal?: number;
  taintBrandMarkedDamage?: number;
  /** Жнец душ: порог HP и урон добивания. */
  executeHpThreshold?: number;
  executeDamage?: number;
  /** Столб праха: доп. урон по клейму. */
  ashPillarBrandBonus?: number;
  /** Пожирание слуги: лечение. */
  devourHeal?: number;
  /** Костяной отпор: длительность баффа и фиксированный ответ. */
  boneRetortDuration?: number;
  boneRetortThorns?: number;
  /** Приказ гнили: длительность баффа на прислужниках. */
  rotCommandDuration?: number;
  /** Жертва доли текущего HP (Дань крови / Жатва / Оболочка). */
  hpSacrificeFraction?: number;
  /** Дань крови: длительность / +% урона способностей Крови / вампиризм. */
  bloodTitheDuration?: number;
  bloodDamageAmp?: number;
  lifestealFraction?: number;
  /** Метка крови: длительность. */
  bloodBrandDuration?: number;
  /** Кровавый срыв: урон с меткой / при кровотечении / лечение при метке. */
  sanguineBrandDamage?: number;
  sanguineBleedDamage?: number;
  sanguineBrandHeal?: number;
  /** Жатва алого: +% урона при кровотечении / лечение. */
  scarletReapBleedAmp?: number;
  scarletReapBleedHeal?: number;
  /** Алая дуга: доп. урон по Метке крови. */
  scarletArcBrandBonus?: number;
  /** Ритуал крови: лечение за каждого поражённого с кровотечением. */
  bloodRiteBleedHeal?: number;
  /** Болтовой удар: доп. урон, если на клетке цели устройство Механики. */
  boltDeviceBonus?: number;
  /** Шестерённый панцирь: снижение входящего физического урона. */
  physDamageReduceDuration?: number;
  /** Множитель физ. урона (0.75 → −25%). */
  physDamageReduceMult?: number;
  /** Штурмовая турель. */
  turretDuration?: number;
  turretInterval?: number;
  turretRange?: number;
  /** Пружинный капкан: срок на поле. */
  trapDuration?: number;
  /** Часовой заряд: задержка до срыва. */
  chargeDelay?: number;
  /** Досылка: сокращение КД способностей Механики, сек. */
  chamberFeedReduceSec?: number;
  /** Пильная полоса: длительность и DPS поля. */
  sawStripDuration?: number;
  sawStripDps?: number;
  /** Гнилая печать: длительность метки. */
  rotSealDuration?: number;
  /** Срыв порчи: урон по цели с Гнилой печатью (абсолютный). */
  rotSealMarkedDamage?: number;
  /** Срыв порчи: урон при any_debuff без печати. */
  anyDebuffDamage?: number;
  /** Чумная полоса / Ореол: доп. урон по Гнилой печати. */
  rotSealBonus?: number;
  /** Порча (DoT Колдовства), урон/с. */
  blightPerSec?: number;
  blightDuration?: number;
  /** Перенос порчи: доп. урон новому носителю печати. */
  blightTransferBonus?: number;
  /** Узы двоих: длительность связи и доля зеркала входящего. */
  twinBondDuration?: number;
  twinBondMirrorFraction?: number;
  /** Жертва маны: доп. расход сверх manaCost. */
  extraManaCost?: number;
  /** Мгновенное лечение (Жертва маны и т.п.). */
  healAmount?: number;
  /** Метка охотника: длительность. */
  hunterMarkDuration?: number;
  /** Срыв добычи: урон по цели с Меткой охотника (абсолютный). */
  hunterMarkMarkedDamage?: number;
  /** Косой град / Тихая петля: доп. урон по Метке охотника. */
  hunterMarkBonus?: number;
  /** Ответный выстрел: длительность готовности. */
  counterShotDuration?: number;
  /** Ответный выстрел: урон по бьющему. */
  counterShotReflectDamage?: number;
  /** Печать воли: длительность метки. */
  willSealDuration?: number;
  /** Удар воли / Хор ужаса: доп. урон по Печати воли. */
  willSealBonusDamage?: number;
  /** Удар воли: длительность оглушения при Печати воли. */
  willSealStunDuration?: number;
  /** Подчинение: очарование / усиленное по Печати. */
  charmDuration?: number;
  willSealCharmDuration?: number;
  /** Молчание мысли. */
  silenceDuration?: number;
  /** Страх: длительность / усиленный по Печати воли. */
  fearDuration?: number;
  willSealFearDuration?: number;
  /** Поле забытья: срок поля. */
  oblivionFieldDuration?: number;
  /** Щит рассудка: окно снижения первого контроля. */
  mindWardDuration?: number;
  /** Печать суда: длительность метки. */
  judgmentSealDuration?: number;
  /** Печать суда: +% урона следующей способности Света (0.3 → +30%). */
  judgmentSealDamageAmp?: number;
  /** Освящающий луч: доп. урон при any_debuff. */
  anyDebuffBonus?: number;
  /** Кара скверны: доп. урон по аспекту смерть/тьма. */
  aspectSmiteBonus?: number;
  /** Кольцо сияния: урон вторичных клеток (C/D). */
  haloRingSecondaryDamage?: number;
  /** Подавление ран: длительность и доля снижения получаемого лечения (0.5 → −50%). */
  healReduceDuration?: number;
  healReducePotency?: number;
  /** Бастион: бонус к шансу блока (процентные пункты). */
  blockChanceBonus?: number;
  /** Зеркало стали: длительность / снижение урона способности / ответ. */
  steelMirrorDuration?: number;
  steelMirrorMitigate?: number;
  steelMirrorRiposte?: number;
  /** Печать мрака: длительность метки. */
  gloomSealDuration?: number;
  /** Срыв мрака: урон по цели с Печатью мрака (абсолютный). */
  gloomSealMarkedDamage?: number;
  /** Клин затмения: доп. урон по Печати мрака. */
  eclipseWedgeSealBonus?: number;
  /** Трясина пустоты: доп. урон по Печати мрака. */
  voidMireSealBonus?: number;
  /** Отзвук тьмы: длительность готовности. */
  darkEchoDuration?: number;
  /** Метка тени: длительность. */
  shadowMarkDuration?: number;
  /** Удар в спину: урон по цели с Меткой тени (абсолютный). */
  shadowMarkMarkedDamage?: number;
  /** Исчезновение: длительность невидимости. */
  vanishDuration?: number;
  /** Исчезновение: окно усиления следующего удара. */
  shadowAmpDuration?: number;
  /** Исчезновение: +% урона следующего удара Скрытности / автоатаки (0.4 → +40%). */
  shadowAmpPotency?: number;
  /** Тихий клинок: доп. урон по Метке тени. */
  silentBladeMarkBonus?: number;
  /** Теневая завеса: длительность и бонус уклонения от физ. атак (0.35 → +35 п.п.). */
  shadowVeilDuration?: number;
  shadowVeilEvasionBonus?: number;
  /** Веер кинжалов: доп. урон по Метке тени. */
  daggerFanMarkBonus?: number;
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
