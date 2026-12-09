import { Assets, Container, Graphics, Sprite, Text, Texture } from "pixi.js";
import { ABILITIES, ASPECT_COLOR } from "../abilities/definitions";
import { attackSpeedIncreaseToHasteMult } from "../abilities/attackSpeed";
import { GRID_SIZE } from "../abilities/shapes";
import { sharpenPortraitTexture } from "../art/portraits";
import {
  emptyCombatMods,
  type GlobalEffectCombatMods,
} from "../effects/globalEffects";
import type { EquipmentMap } from "../items/equipment";
import {
  computeHeroSheet,
  equippedWeapon,
  isBlockActive,
  isParryActive,
} from "../items/equipment";
import {
  cloneInventory,
  equipFromInventory,
  equipFromInventoryToSlot,
  swapEquipmentSlots,
  swapInventoryCells,
  unequipToInventory,
  unequipToInventoryAt,
  type InventoryBag,
  type GearChangeResult,
} from "../items/inventory";
import type { EquipSlotId } from "../items/slots";
import type { HeroStatSheet } from "../stats/sheet";
import { createBaseHeroSheet, getStat } from "../stats/sheet";
import {
  autoAttackHitChancePct,
  autoAttackInterval,
  BLOCK_DAMAGE_MITIGATION,
  DEFAULT_WEAPON_HIT_CHANCE,
  mitigateIncoming,
  resolveAvoidance,
  type AttackPacket,
  type AvoidanceOutcome,
  type DamageChannel,
} from "../stats/formulas";
import type { AbilityId, GridPos, Aspect, StatusEffect, Team, UnitStats } from "../types";
import type { SummonSlot } from "./board";
import type { StatusDisplayPackage } from "../effects/combatStatusMeta";
import { StatusIconStrip, statusStripLayoutForUnit } from "./StatusIconStrip";

const CROWN_ICON_COLOR = 0xe8c76a;
const SKULL_ICON_COLOR = 0xe85a4a;

export interface UnitCast {
  id: AbilityId;
  elapsed: number;
  duration: number;
}

export interface UnitChannel {
  id: AbilityId;
  elapsed: number;
  duration: number;
  stages: number;
  stagesFired: number;
  interval: number;
}

const CARD = 112;
const PORTRAIT_PAD = 3;
const FRAME_RADIUS = 1;
const FRAME_COLOR = 0xffffff;
const ELITE_FRAME_COLOR = 0xc4a35a;
/** Кружок уровня врага (слева сверху). */
const LEVEL_BADGE_R = 11;
const LEVEL_BADGE_PAD = 4;
const LEVEL_BADGE_GAP = 4;

export interface UnitInit {
  id: string;
  name: string;
  short: string;
  team: Team;
  pos: GridPos;
  aspect: Aspect;
  stats: UnitStats;
  /** Слоты навыков; `null` / дырки = пустой хоткей. */
  abilities: (AbilityId | null)[];
  /** URL портрета (после Assets.load) */
  portraitUrl?: string;
  /** Сторона карточки в пикселях. По умолчанию обычная клетка. */
  cardSize?: number;
  /** Подпись на карточке без портрета, например тип оружия. */
  subtitle?: string;
  /** Лист статов героя. У врагов - защита из EnemyDef. */
  sheet?: HeroStatSheet | null;
  /** Гейт блока (щит). Если не задан - выводится из экипа / false. */
  blockActive?: boolean;
  /** Гейт парирования (допустимое оружие). Если не задан - выводится из экипа / false. */
  parryActive?: boolean;
  equipment?: EquipmentMap;
  /** Рюкзак 5×5. Только у героя. */
  inventory?: InventoryBag;
  /** Заряды зелий на поясе (только герой). */
  beltHpPotions?: number;
  beltManaPotions?: number;
  /** Уровень героя или итоговый уровень врага в этом бою. */
  level?: number;
  /** Элитный враг - золотая рамка и корона на HP. */
  elite?: boolean;
  /** Босс локации - красный череп на HP. */
  boss?: boolean;
  /** Слот суммона у героя (0 - слева, 1 - справа). Только у призванных союзников. */
  summonSlot?: SummonSlot | null;
}

export class Unit {
  readonly id: string;
  readonly name: string;
  readonly short: string;
  readonly team: Team;
  readonly aspect: Aspect;
  readonly abilities: (AbilityId | null)[];
  readonly stats: UnitStats;
  readonly portraitUrl: string | null;
  readonly cardSize: number;
  pos: GridPos;
  hp: number;
  mana: number;
  /** Глобальный лист; null у простых врагов без защиты. */
  sheet: HeroStatSheet | null;
  /** База листа без экипа (уровень + levelBonuses). Экип накладывается сверху. */
  private sheetBase: HeroStatSheet;
  /** Блок активен (щит у героя / hasShield у врага). */
  blockActive: boolean;
  /** Парирование активно (допустимое MH у героя / melee у врага). */
  parryActive: boolean;
  equipment: EquipmentMap;
  /** Рюкзак 5×5 (один предмет = одна ячейка). */
  inventory: InventoryBag;
  /** Заряды зелий здоровья на поясе. */
  beltHpPotions: number;
  /** Заряды зелий маны на поясе. */
  beltManaPotions: number;
  /** Уровень героя или врага в этом бою. */
  level: number;
  readonly elite: boolean;
  readonly boss: boolean;
  /** Слот суммона у портрета героя; null у героя и врагов. */
  summonSlot: SummonSlot | null;
  /** Моды от глобальных эффектов (травма / баффы лекаря). */
  metaCombatMods: GlobalEffectCombatMods = emptyCombatMods();
  autoTimer: number;
  /** Таймер автоатаки оружия в левой руке (dual wield). */
  offhandAutoTimer = 0;
  abilityCd: Record<string, number> = {};
  statuses: StatusEffect[] = [];
  /** Дробный остаток DoT (урон/кадр < 1 иначе Math.round в applyDamage обнуляет тик). */
  private dotCarryPhysical = 0;
  private dotCarryMagical = 0;
  /** Сумма нанесённого DoT с прошлого всплывающего числа. */
  private dotFloatAcc = 0;
  /** Секунды до следующего всплывающего числа DoT. */
  private dotFloatTimer = 0;
  preferredTargetId: string | null = null;
  /** 0 - удар только что прошёл, 1 - автоатака готова. Во время каста врага - прогресс подготовки. */
  attackCharge = 0;
  /** Прогресс КД левой руки (0..1). Только герой при dual wield. */
  offhandAttackCharge = 0;
  /** Активная подготовка способности. null - не кастует. */
  cast: UnitCast | null = null;
  /** Поддержание канала (стадии). null - нет канала. */
  channel: UnitChannel | null = null;
  alive = true;

  readonly view = new Container();
  private frame: Graphics;
  private portrait: Sprite | null = null;
  private hpBarBg: Graphics;
  private hpBarFg: Graphics;
  private hpText: Text;
  private rankIcon: Graphics;
  /** Локальный прямоугольник иконки ранга для hit-test тултипа. */
  private rankIconHit: { x: number; y: number; w: number; h: number } | null = null;
  private manaBarBg: Graphics;
  private manaBarFg: Graphics;
  private manaText: Text;
  private nameText: Text;
  private levelBadge: Graphics;
  private levelText: Text;
  private statusStrip: StatusIconStrip;
  private subText: Text;
  private flashGfx: Graphics;
  private shieldGfx: Graphics;
  private cdBarGlow: Graphics;
  private cdBarBg: Graphics;
  private cdBarFg: Graphics;
  private castLabel: Text;

  constructor(init: UnitInit) {
    this.id = init.id;
    this.name = init.name;
    this.short = init.short;
    this.team = init.team;
    this.aspect = init.aspect;
    this.abilities = init.abilities;
    this.stats = init.stats;
    this.portraitUrl = init.portraitUrl ?? null;
    this.cardSize = init.cardSize ?? CARD;
    this.pos = { ...init.pos };
    this.equipment = init.equipment ?? {};
    this.inventory = cloneInventory(init.inventory);
    this.beltHpPotions = Math.max(0, Math.floor(init.beltHpPotions ?? 0));
    this.beltManaPotions = Math.max(0, Math.floor(init.beltManaPotions ?? 0));
    this.level = init.level ?? (init.team === "player" ? 1 : 0);
    this.elite = init.elite ?? false;
    this.boss = init.boss ?? false;
    this.summonSlot = init.summonSlot ?? null;
    this.sheetBase = createBaseHeroSheet();
    this.sheet =
      init.sheet === undefined
        ? init.team === "player"
          ? computeHeroSheet(this.equipment, this.sheetBase)
          : null
        : init.sheet;
    if (this.sheet) {
      this.stats.maxHp = getStat(this.sheet, "maxHp") || this.stats.maxHp;
    }
    this.blockActive =
      init.blockActive ?? (init.team === "player" ? isBlockActive(this.equipment) : false);
    this.parryActive =
      init.parryActive ?? (init.team === "player" ? isParryActive(this.equipment) : false);
    this.hp = this.stats.maxHp;
    this.mana = this.sheet ? getStat(this.sheet, "maxMana") : 0;
    this.autoTimer = Math.random() * init.stats.autoAttackCd * 0.5;
    this.offhandAutoTimer = Math.random() * (init.equipment?.offhand?.weapon?.baseCd ?? 0) * 0.5;
    this.attackCharge = init.stats.autoAttackCd > 0 ? this.autoTimer / init.stats.autoAttackCd : 0;

    for (const a of init.abilities) {
      if (!a) continue;
      if (init.team === "player") {
        this.abilityCd[a] = 0;
        continue;
      }
      const def = ABILITIES[a];
      const cd = def?.cooldown ?? 8;
      // Полный кд с старта (босс-призывы и т.п.) либо 70-100%, чтобы не били скиллом сразу.
      this.abilityCd[a] = def?.effects?.startOnFullCooldown
        ? cd
        : cd * (0.7 + Math.random() * 0.3);
    }

    this.view.eventMode = "none";

    this.frame = new Graphics();
    this.flashGfx = new Graphics();
    this.shieldGfx = new Graphics();
    this.shieldGfx.eventMode = "none";
    this.cdBarGlow = new Graphics();
    this.cdBarBg = new Graphics();
    this.cdBarFg = new Graphics();
    this.cdBarGlow.eventMode = "none";
    this.cdBarBg.eventMode = "none";
    this.cdBarFg.eventMode = "none";
    this.hpBarBg = new Graphics();
    this.hpBarFg = new Graphics();
    this.rankIcon = new Graphics();
    this.rankIcon.eventMode = "none";
    this.rankIcon.visible = false;
    // Как .hub-vital-label: белый + тень, без stroke (stroke ломает визуальный центр).
    const makeBarLabelStyle = () => ({
      fontFamily: "Exo 2, sans-serif",
      fontSize: 11,
      fontWeight: "800" as const,
      fill: 0xffffff,
      letterSpacing: 0.4,
      align: "center" as const,
      dropShadow: {
        color: 0x000000,
        alpha: 0.95,
        blur: 2,
        distance: 1,
        angle: Math.PI / 2,
      },
    });
    this.hpText = new Text({ text: "", style: makeBarLabelStyle() });
    this.hpText.anchor.set(0.5);
    this.manaBarBg = new Graphics();
    this.manaBarFg = new Graphics();
    this.manaText = new Text({ text: "", style: makeBarLabelStyle() });
    this.manaText.anchor.set(0.5);
    this.nameText = new Text({
      text: init.short,
      style: {
        fontFamily: "Exo 2, sans-serif",
        fontSize: 13,
        fontWeight: "800",
        fill: 0x111111,
      },
    });
    this.nameText.anchor.set(0.5);
    this.levelBadge = new Graphics();
    this.levelBadge.eventMode = "none";
    this.levelBadge.visible = false;
    this.levelText = new Text({
      text: "",
      style: {
        fontFamily: "Exo 2, sans-serif",
        fontSize: 12,
        fontWeight: "800",
        fill: 0xe8e2d4,
        stroke: { color: 0x0c0f0c, width: 3 },
      },
    });
    this.levelText.anchor.set(0.5);
    this.levelText.visible = false;
    this.statusStrip = new StatusIconStrip(
      statusStripLayoutForUnit({ team: this.team, summonSlot: this.summonSlot }),
    );
    this.subText = new Text({
      text: init.subtitle ?? "",
      style: {
        fontFamily: "Exo 2, sans-serif",
        fontSize: 12,
        fontWeight: "700",
        fill: 0xc4a35a,
      },
    });
    this.subText.anchor.set(0.5);
    this.castLabel = new Text({
      text: "",
      style: {
        fontFamily: "Exo 2, sans-serif",
        fontSize: 9,
        fontWeight: "800",
        fill: 0xf8ffff,
        stroke: { color: 0x041820, width: 2 },
      },
    });
    this.castLabel.anchor.set(0.5);
    this.castLabel.visible = false;
    this.castLabel.eventMode = "none";

    this.view.addChild(
      this.frame,
      this.flashGfx,
      this.shieldGfx,
      this.hpBarBg,
      this.hpBarFg,
      this.hpText,
      this.rankIcon,
      this.manaBarBg,
      this.manaBarFg,
      this.manaText,
      this.nameText,
      this.subText,
      this.statusStrip.view,
    );

    if (this.portraitUrl) {
      this.mountPortrait(this.portraitUrl);
    }
    this.view.addChild(
      this.cdBarGlow,
      this.cdBarBg,
      this.cdBarFg,
      this.castLabel,
      this.levelBadge,
      this.levelText,
    );

    this.redraw();
  }

  private mountPortrait(url: string): void {
    const texture = Assets.get<Texture>(url);
    if (!texture || texture === Texture.EMPTY) return;
    sharpenPortraitTexture(texture);

    const size = this.cardSize - PORTRAIT_PAD * 2;
    const sprite = new Sprite(texture);
    sprite.anchor.set(0.5);
    sprite.width = size;
    sprite.height = size;
    sprite.roundPixels = true;

    // Скругление без stencil-mask: маска через alpha часто мылит края
    const mask = new Graphics()
      .roundRect(-size / 2, -size / 2, size, size, FRAME_RADIUS)
      .fill(0xffffff);
    sprite.mask = mask;
    mask.eventMode = "none";

    this.portrait = sprite;
    // frame, portrait(+mask), flash, bars, texts
    this.view.addChildAt(mask, 1);
    this.view.addChildAt(sprite, 2);
    this.nameText.visible = false;
  }

  get center(): { x: number; y: number } {
    return { x: this.view.x, y: this.view.y };
  }

  private get half(): number {
    return this.cardSize / 2;
  }

  /** Центр кружка уровня в локальных координатах юнита (относительно view). */
  levelBadgeLocalCenter(): { x: number; y: number } | null {
    if (this.team !== "enemy" || this.level <= 0) return null;
    const half = this.half;
    return {
      x: -half + LEVEL_BADGE_PAD + LEVEL_BADGE_R,
      y: -half + LEVEL_BADGE_PAD + LEVEL_BADGE_R,
    };
  }

  /** Попадание в кружок уровня (координаты доски). */
  hitLevelBadge(boardX: number, boardY: number): boolean {
    const c = this.levelBadgeLocalCenter();
    if (!c) return false;
    const dx = boardX - (this.view.x + c.x);
    const dy = boardY - (this.view.y + c.y);
    const r = LEVEL_BADGE_R + 2;
    return dx * dx + dy * dy <= r * r;
  }

  /** "boss" / "elite" если на HP есть значок ранга. */
  rankKind(): "boss" | "elite" | null {
    if (this.boss) return "boss";
    if (this.elite) return "elite";
    return null;
  }

  /** Центр иконки ранга в локальных координатах юнита. */
  rankIconLocalCenter(): { x: number; y: number } | null {
    const r = this.rankIconHit;
    if (!r) return null;
    return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
  }

  /** Попадание в корону / череп на полосе HP (координаты доски). */
  hitRankIcon(boardX: number, boardY: number): boolean {
    const r = this.rankIconHit;
    if (!r || !this.rankIcon.visible) return false;
    const pad = 3;
    const lx = boardX - this.view.x;
    const ly = boardY - this.view.y;
    return (
      lx >= r.x - pad &&
      lx <= r.x + r.w + pad &&
      ly >= r.y - pad &&
      ly <= r.y + r.h + pad
    );
  }

  redraw(): void {
    const half = this.half;
    const barW = this.cardSize - 6;
    const sheet = this.sheet;
    const showMana = sheet !== null;
    // У героя бары на портрете чуть выше, у врагов оставляем компактные.
    const taller = this.team === "player" ? 8 : 0;
    const hpBarH = (showMana ? 10 : 12) + taller;
    const manaBarH = 8 + taller;
    const barGap = 1;
    const manaY = half - manaBarH - 1;
    const hpY = showMana ? manaY - barGap - hpBarH : half - hpBarH - 1;
    this.frame.clear();
    this.frame
      .roundRect(-half, -half, this.cardSize, this.cardSize, FRAME_RADIUS)
      .fill({ color: 0x1a2018, alpha: 0.95 });
    this.frame
      .roundRect(-half, -half, this.cardSize, this.cardSize, FRAME_RADIUS)
      .stroke({ color: this.elite ? ELITE_FRAME_COLOR : FRAME_COLOR, width: this.elite ? 3 : 2 });

    if (!this.portrait) {
      this.frame.roundRect(-22, -28, 44, 20, FRAME_RADIUS).fill({ color: 0x3a4534, alpha: 0.85 });
      this.nameText.position.set(0, -18);
      this.nameText.text = this.short;
      this.nameText.visible = true;
      this.subText.visible = this.subText.text.length > 0;
      this.subText.position.set(0, 8);
    } else {
      this.nameText.visible = false;
      this.subText.visible = false;
    }

    if (this.team === "enemy" && this.level > 0) {
      const cx = -half + LEVEL_BADGE_PAD + LEVEL_BADGE_R;
      const cy = -half + LEVEL_BADGE_PAD + LEVEL_BADGE_R;
      this.levelBadge
        .clear()
        .circle(cx, cy, LEVEL_BADGE_R)
        .fill({ color: 0x1a2018, alpha: 0.92 })
        .stroke({ color: this.elite ? ELITE_FRAME_COLOR : FRAME_COLOR, width: 1.5 });
      this.levelBadge.visible = true;
      this.levelText.text = String(this.level);
      this.levelText.visible = true;
      this.levelText.position.set(cx, cy);
    } else {
      this.levelBadge.clear();
      this.levelBadge.visible = false;
      this.levelText.visible = false;
    }

    this.hpBarBg.clear().roundRect(-barW / 2, hpY, barW, hpBarH, 2).fill({ color: 0x1a2018, alpha: 0.9 });
    const ratio = Math.max(0, this.hp / this.stats.maxHp);
    this.hpBarFg.clear().roundRect(-barW / 2, hpY, Math.max(0, barW * ratio), hpBarH, 2).fill({
      color: ratio > 0.35 ? 0x5a9e5a : 0xc45a4a,
    });
    this.hpText.text = `${Math.ceil(this.hp)}/${this.stats.maxHp}`;
    this.hpText.position.set(0, Math.round(hpY + hpBarH / 2));
    this.drawRankIcon(-barW / 2, hpY, hpBarH);

    this.manaBarBg.clear();
    this.manaBarFg.clear();
    if (sheet) {
      const maxMana = Math.max(1, getStat(sheet, "maxMana"));
      const manaRatio = Math.max(0, Math.min(1, this.mana / maxMana));
      this.manaBarBg.roundRect(-barW / 2, manaY, barW, manaBarH, 2).fill({ color: 0x1a2018, alpha: 0.9 });
      this.manaBarFg
        .roundRect(-barW / 2, manaY, Math.max(0, barW * manaRatio), manaBarH, 2)
        .fill({ color: 0x3a7ec8 });
      this.manaText.text = `${Math.ceil(this.mana)}/${Math.round(maxMana)}`;
      this.manaText.position.set(0, Math.round(manaY + manaBarH / 2));
      this.manaText.visible = true;
    } else {
      this.manaText.visible = false;
      this.manaText.text = "";
    }

    // hero: низ колонки баров; unit/enemy: верх HP - иконки эффектов над полоской внутри портрета
    const stripAsHero = statusStripLayoutForUnit({
      team: this.team,
      summonSlot: this.summonSlot,
    }) === "hero";
    this.statusStrip.sync(this.statuses, half, stripAsHero ? half : hpY);
    this.drawShieldAura();
    this.drawAttackCharge();
    if (!this.alive) this.view.visible = false;
  }

  /** Попадание в иконку пакета статуса (координаты доски). */
  hitStatusIcon(boardX: number, boardY: number): StatusDisplayPackage | null {
    return this.statusStrip.hitTest(boardX - this.view.x, boardY - this.view.y);
  }

  private drawShieldAura(): void {
    this.shieldGfx.clear();
    if (!this.hasStatus("shield")) return;
    const half = this.half;
    const w = half * 0.56;
    const h = half * 1.0;
    // heater-щит: плоский верх, остриё вниз
    const outline = [
      { x: -w * 0.92, y: -h * 0.52 },
      { x: -w * 0.35, y: -h * 0.58 },
      { x: w * 0.35, y: -h * 0.58 },
      { x: w * 0.92, y: -h * 0.52 },
      { x: w * 1.02, y: -h * 0.12 },
      { x: w * 0.88, y: h * 0.28 },
      { x: w * 0.42, y: h * 0.55 },
      { x: 0, y: h * 0.72 },
      { x: -w * 0.42, y: h * 0.55 },
      { x: -w * 0.88, y: h * 0.28 },
      { x: -w * 1.02, y: -h * 0.12 },
    ];
    const trace = (scale: number) => {
      const p0 = outline[0]!;
      this.shieldGfx.moveTo(p0.x * scale, p0.y * scale);
      for (let i = 1; i < outline.length; i++) {
        const p = outline[i]!;
        this.shieldGfx.lineTo(p.x * scale, p.y * scale);
      }
      return this.shieldGfx.closePath();
    };
    trace(1).fill({ color: 0x7ec8e8, alpha: 0.12 });
    trace(0.78).fill({ color: 0xd0f0ff, alpha: 0.08 });
    trace(1).stroke({ color: 0xa8e8ff, width: 2.6, alpha: 0.6 });
    trace(0.88).stroke({ color: 0xffffff, width: 1.2, alpha: 0.3 });
    // грани
    this.shieldGfx
      .moveTo(0, -h * 0.5)
      .lineTo(w * 0.32, -h * 0.12)
      .lineTo(0, h * 0.12)
      .lineTo(-w * 0.32, -h * 0.12)
      .closePath()
      .stroke({ color: 0xe8f8ff, width: 1.4, alpha: 0.45 });
    this.shieldGfx
      .moveTo(-w * 0.22, h * 0.02)
      .lineTo(w * 0.22, h * 0.02)
      .lineTo(0, h * 0.55)
      .closePath()
      .stroke({ color: 0x7ec8e8, width: 1.2, alpha: 0.4 });
    // кристаллики по контуру
    for (let i = 0; i < outline.length; i++) {
      if (i % 2 !== 0) continue;
      const p = outline[i]!;
      const len = Math.hypot(p.x, p.y) || 1;
      const nx = p.x / len;
      const ny = p.y / len;
      this.shieldGfx
        .moveTo(p.x + nx * 6, p.y + ny * 6)
        .lineTo(p.x - ny * 3.2, p.y + nx * 3.2)
        .lineTo(p.x + ny * 3.2, p.y - nx * 3.2)
        .closePath()
        .fill({ color: 0xd0f0ff, alpha: 0.7 });
    }
    // снежинки-точки внутри
    for (let i = 0; i < 5; i++) {
      const a = -0.6 + i * 0.35;
      this.shieldGfx.circle(Math.sin(a) * w * 0.35, -h * 0.05 + Math.cos(a) * h * 0.15, 1.5).fill({
        color: 0xffffff,
        alpha: 0.55,
      });
    }
    this.shieldGfx.ellipse(0, h * 0.48, w * 0.55, h * 0.12).fill({
      color: 0xa8d8f0,
      alpha: 0.14,
    });
  }

  /** Корона (элита) или красный череп (босс) слева на полосе HP. Без SVG - иначе Pixi ломает bounds/layout. */
  private drawRankIcon(barLeft: number, hpY: number, hpBarH: number): void {
    this.rankIcon.clear();
    const showBoss = this.boss;
    const showElite = !showBoss && this.elite;
    if (!showBoss && !showElite) {
      this.rankIcon.visible = false;
      this.rankIconHit = null;
      return;
    }
    const size = Math.max(11, hpBarH + 1);
    const x = barLeft + 1;
    const y = hpY + (hpBarH - size) / 2;
    this.rankIconHit = { x, y, w: size, h: size };
    this.rankIcon
      .roundRect(x - 0.5, y - 0.5, size + 1, size + 1, 2)
      .fill({ color: 0x0c0f0c, alpha: 0.72 });
    if (showBoss) this.drawSkullIcon(x, y, size);
    else this.drawCrownIcon(x, y, size);
    this.rankIcon.visible = true;
  }

  private drawCrownIcon(x: number, y: number, size: number): void {
    const s = size / 16;
    const g = this.rankIcon;
    const c = CROWN_ICON_COLOR;
    // Основание короны.
    g.rect(x + 3.2 * s, y + 13.2 * s, 9.6 * s, 1.2 * s).fill(c);
    // Зубцы: левый, центр, правый.
    g.poly([
      x + 3.8 * s, y + 11.6 * s,
      x + 4.9 * s, y + 6.4 * s,
      x + 7.0 * s, y + 8.8 * s,
      x + 8.0 * s, y + 4.4 * s,
      x + 9.0 * s, y + 8.8 * s,
      x + 11.1 * s, y + 6.4 * s,
      x + 12.2 * s, y + 11.6 * s,
    ]).fill(c);
    // Верхние пики.
    g.poly([
      x + 8.0 * s, y + 2.2 * s,
      x + 9.1 * s, y + 3.7 * s,
      x + 8.0 * s, y + 5.1 * s,
      x + 6.9 * s, y + 3.7 * s,
    ]).fill(c);
    g.poly([
      x + 3.6 * s, y + 3.8 * s,
      x + 4.5 * s, y + 5.4 * s,
      x + 4.1 * s, y + 7.2 * s,
      x + 2.5 * s, y + 6.0 * s,
    ]).fill(c);
    g.poly([
      x + 12.4 * s, y + 3.8 * s,
      x + 13.5 * s, y + 6.0 * s,
      x + 11.9 * s, y + 7.2 * s,
      x + 11.5 * s, y + 5.4 * s,
    ]).fill(c);
  }

  private drawSkullIcon(x: number, y: number, size: number): void {
    const s = size / 16;
    const g = this.rankIcon;
    const c = SKULL_ICON_COLOR;
    const cx = x + 8 * s;
    const cy = y + 7.2 * s;
    // Череп.
    g.ellipse(cx, cy, 5.8 * s, 5.4 * s).fill(c);
    // Челюсть.
    g.roundRect(x + 4.4 * s, y + 10.2 * s, 7.2 * s, 3.6 * s, 1.2 * s).fill(c);
    // Глазницы.
    g.circle(x + 5.55 * s, y + 7.0 * s, 1.45 * s).fill(0x0c0f0c);
    g.circle(x + 10.45 * s, y + 7.0 * s, 1.45 * s).fill(0x0c0f0c);
    // Нос.
    g.poly([
      cx, y + 8.4 * s,
      cx - 1.0 * s, y + 10.0 * s,
      cx + 1.0 * s, y + 10.0 * s,
    ]).fill(0x0c0f0c);
  }

  /** Левый край полосы КД: справа от кружка уровня, если он есть. */
  private attackChargeLeft(rightPad: number): { x: number; w: number } {
    const half = this.half;
    const right = half - rightPad;
    const left =
      this.level > 0
        ? -half + LEVEL_BADGE_PAD + LEVEL_BADGE_R * 2 + LEVEL_BADGE_GAP
        : -half + rightPad;
    return { x: left, w: Math.max(8, right - left) };
  }

  private drawAttackCharge(): void {
    this.cdBarGlow.clear();
    this.cdBarBg.clear();
    this.cdBarFg.clear();
    this.castLabel.visible = false;

    if (this.team === "player") {
      this.drawHeroAttackCharges();
      return;
    }
    if (this.team !== "enemy") return;

    const fill = Math.max(0, Math.min(1, this.attackCharge));
    if (this.cast) {
      const { x, w } = this.attackChargeLeft(4);
      const h = 12;
      const y = -this.half + 4;
      const pulse = 0.55 + 0.45 * Math.sin(performance.now() * 0.012);
      const neon = 0x1cf0ff;
      const neonHot = 0xa8ffff;
      // Внешнее неоновое свечение
      this.cdBarGlow
        .roundRect(x - 3, y - 3, w + 6, h + 6, 4)
        .fill({ color: neon, alpha: 0.18 + 0.14 * pulse });
      this.cdBarGlow
        .roundRect(x - 1, y - 1, w + 2, h + 2, 3)
        .stroke({ color: neon, width: 2, alpha: 0.55 + 0.35 * pulse });
      this.cdBarBg.roundRect(x, y, w, h, 2).fill({ color: 0x041820, alpha: 0.92 });
      if (fill > 0) {
        const fw = Math.max(4, w * fill);
        this.cdBarFg.roundRect(x, y, fw, h, 2).fill({ color: neon, alpha: 0.88 + 0.12 * pulse });
        this.cdBarFg.roundRect(x, y, fw, Math.max(2, h * 0.38), 2).fill({
          color: neonHot,
          alpha: 0.35 + 0.25 * pulse,
        });
      }
      const name = ABILITIES[this.cast.id]?.name ?? this.cast.id;
      this.castLabel.text = name;
      this.castLabel.position.set(x + w / 2, y + h / 2);
      this.castLabel.alpha = 0.85 + 0.15 * pulse;
      this.castLabel.visible = true;
      return;
    }

    const { x, w } = this.attackChargeLeft(9);
    const h = 3;
    const y = -this.half + 7;
    this.cdBarBg.roundRect(x, y, w, h, 1).fill({ color: 0x1a2018, alpha: 0.92 });
    if (fill > 0) {
      this.cdBarFg.roundRect(x, y, Math.max(2, w * fill), h, 1).fill({ color: 0xe8d7a2, alpha: 0.95 });
    }
  }

  /** Тонкие полосы КД автоатак на портрете героя (1 или 2 при dual wield). */
  private drawHeroAttackCharges(): void {
    const hasMain = Boolean(this.equipment.mainhand?.weapon);
    const hasOff = this.hasOffhandWeapon();
    if (!hasMain && !hasOff) return;

    const half = this.half;
    const pad = 6;
    const x = -half + pad;
    const w = this.cardSize - pad * 2;
    const h = 3;
    const gap = 2;
    const topY = -half + 5;

    type Bar = { fill: number; y: number; color: number };
    const bars: Bar[] = [];
    if (hasMain && hasOff) {
      bars.push({ fill: this.attackCharge, y: topY, color: 0xe8d7a2 });
      bars.push({ fill: this.offhandAttackCharge, y: topY + h + gap, color: 0xa8b4c4 });
    } else if (hasMain) {
      bars.push({ fill: this.attackCharge, y: topY, color: 0xe8d7a2 });
    } else {
      bars.push({ fill: this.offhandAttackCharge, y: topY, color: 0xe8d7a2 });
    }

    for (const bar of bars) {
      this.cdBarBg.roundRect(x, bar.y, w, h, 1).fill({ color: 0x1a2018, alpha: 0.92 });
      const fill = Math.max(0, Math.min(1, bar.fill));
      if (fill > 0) {
        this.cdBarFg
          .roundRect(x, bar.y, Math.max(2, w * fill), h, 1)
          .fill({ color: bar.color, alpha: 0.95 });
      }
    }

    if (this.channel) {
      const ch = this.channel;
      const progress =
        ch.duration > 0 ? Math.min(1, Math.max(0, ch.elapsed / ch.duration)) : 1;
      const drain = 1 - progress;
      const chH = 10;
      const chY = bars.length > 0 ? bars[bars.length - 1]!.y + h + 4 : topY;
      const pulse = 0.55 + 0.45 * Math.sin(performance.now() * 0.014);
      const aspect = ABILITIES[ch.id]?.aspect ?? this.aspect;
      const neon = ASPECT_COLOR[aspect];
      const neonHot = 0xffffff;
      this.cdBarGlow
        .roundRect(x - 2, chY - 2, w + 4, chH + 4, 3)
        .fill({ color: neon, alpha: 0.14 + 0.1 * pulse });
      this.cdBarBg.roundRect(x, chY, w, chH, 2).fill({ color: 0x120818, alpha: 0.92 });
      if (drain > 0) {
        const fw = Math.max(3, w * drain);
        this.cdBarFg.roundRect(x, chY, fw, chH, 2).fill({ color: neon, alpha: 0.92 });
        this.cdBarFg.roundRect(x, chY, fw, Math.max(2, chH * 0.38), 2).fill({
          color: neonHot,
          alpha: 0.28 + 0.16 * pulse,
        });
      }
      // Насечки стадий: на 1/N, 2/N, … N/N прогресса (полоса истощается → метка слева).
      if (ch.stages > 0) {
        for (let k = 1; k <= ch.stages; k++) {
          const stageProgress = k / ch.stages;
          const mx = x + w * (1 - stageProgress);
          const fired = ch.stagesFired >= k;
          this.cdBarFg
            .rect(mx - 1.5, chY - 2, 3, chH + 4)
            .fill({ color: 0x000000, alpha: 0.65 });
          this.cdBarFg
            .rect(mx - 0.75, chY - 1.5, 1.5, chH + 3)
            .fill({
              color: fired ? 0xfff0a8 : 0xf8f4ff,
              alpha: fired ? 0.98 : 0.72 + 0.1 * pulse,
            });
        }
      }
      const name = ABILITIES[ch.id]?.name ?? ch.id;
      this.castLabel.text = name;
      this.castLabel.position.set(x + w / 2, chY + chH / 2);
      this.castLabel.alpha = 0.88 + 0.12 * pulse;
      this.castLabel.visible = true;
    } else if (this.cast) {
      const castFill =
        this.cast.duration > 0 ? Math.min(1, this.cast.elapsed / this.cast.duration) : 1;
      const castH = 10;
      const castY = bars.length > 0 ? bars[bars.length - 1]!.y + h + 4 : topY;
      const pulse = 0.55 + 0.45 * Math.sin(performance.now() * 0.012);
      const neon = 0x7ec8e8;
      const neonHot = 0xc8f0ff;
      this.cdBarGlow
        .roundRect(x - 2, castY - 2, w + 4, castH + 4, 3)
        .fill({ color: neon, alpha: 0.14 + 0.1 * pulse });
      this.cdBarBg.roundRect(x, castY, w, castH, 2).fill({ color: 0x041820, alpha: 0.92 });
      if (castFill > 0) {
        const fw = Math.max(3, w * castFill);
        this.cdBarFg.roundRect(x, castY, fw, castH, 2).fill({ color: neon, alpha: 0.9 });
        this.cdBarFg.roundRect(x, castY, fw, Math.max(2, castH * 0.38), 2).fill({
          color: neonHot,
          alpha: 0.35 + 0.2 * pulse,
        });
      }
      const name = ABILITIES[this.cast.id]?.name ?? this.cast.id;
      this.castLabel.text = name;
      this.castLabel.position.set(x + w / 2, castY + castH / 2);
      this.castLabel.alpha = 0.88 + 0.12 * pulse;
      this.castLabel.visible = true;
    }
  }

  isCasting(): boolean {
    return this.cast !== null;
  }

  isChanneling(): boolean {
    return this.channel !== null;
  }

  beginCast(id: AbilityId, duration: number): void {
    this.cast = { id, elapsed: 0, duration };
    if (this.team === "enemy") this.attackCharge = 0;
    this.redraw();
  }

  beginChannel(id: AbilityId, duration: number, stages: number, interval: number): void {
    this.channel = { id, elapsed: 0, duration, stages, stagesFired: 0, interval };
    this.redraw();
  }

  /** Завершение подготовки без срыва. */
  clearCast(): void {
    if (!this.cast) return;
    this.cast = null;
    this.redraw();
  }

  clearChannel(): void {
    if (!this.channel) return;
    this.channel = null;
    this.redraw();
  }

  /** Срывает подготовку. true - каст был. */
  interruptCast(): boolean {
    if (!this.cast) return false;
    this.cast = null;
    this.redraw();
    return true;
  }

  /** Срыв канала. true - канал был. */
  interruptChannel(): boolean {
    if (!this.channel) return false;
    this.channel = null;
    this.redraw();
    return true;
  }

  /** Наложить глобальные моды и пересчитать лист (травма / баффы лекаря). */
  setMetaCombatMods(mods: GlobalEffectCombatMods): void {
    this.metaCombatMods = { ...mods };
    if (this.sheet || this.team === "player") {
      this.rebuildSheetFromEquipment();
    }
  }

  /** Пересчёт листа из экипировки (после смены предмета). */
  rebuildSheetFromEquipment(base?: HeroStatSheet): void {
    if (base) this.sheetBase = base;
    this.sheet = computeHeroSheet(this.equipment, this.sheetBase);
    this.applyMetaModsToSheet();
    this.blockActive = isBlockActive(this.equipment);
    this.parryActive = isParryActive(this.equipment);
    const maxHp = getStat(this.sheet, "maxHp");
    const ratio = this.stats.maxHp > 0 ? this.hp / this.stats.maxHp : 1;
    this.stats.maxHp = maxHp;
    this.hp = Math.min(maxHp, Math.max(1, Math.round(maxHp * ratio)));
    const maxMana = getStat(this.sheet, "maxMana");
    this.mana = Math.min(maxMana, this.mana);
    this.redraw();
  }

  /** Макс. HP / мана от глобальных баффов. */
  private applyMetaModsToSheet(): void {
    if (!this.sheet) return;
    const mods = this.metaCombatMods;
    if (mods.maxHpMult !== 1) {
      this.sheet.maxHp = Math.max(1, Math.round(this.sheet.maxHp * mods.maxHpMult));
    }
    if (mods.maxManaMult !== 1) {
      this.sheet.maxMana = Math.max(0, Math.round(this.sheet.maxMana * mods.maxManaMult));
    }
  }

  /** Синхронизация боевых stats оружия + пересчёт листа. */
  applyEquipmentChange(base?: HeroStatSheet): void {
    if (base) this.sheetBase = base;
    const main = this.equipment.mainhand?.weapon;
    const off = this.equipment.offhand?.weapon;
    const w = main ?? off ?? equippedWeapon(this.equipment)?.weapon;
    if (w) {
      this.stats.atk = w.damageMax;
      this.stats.autoAttackCd = w.baseCd;
      this.stats.reach = w.reach;
      this.stats.range = w.range;
    }
    if (!off) {
      this.offhandAutoTimer = 0;
      this.offhandAttackCharge = 0;
    }
    this.rebuildSheetFromEquipment();
  }

  equipInventoryItem(invIndex: number): GearChangeResult {
    const result = equipFromInventory(this.equipment, this.inventory, invIndex);
    if (result.ok) this.applyEquipmentChange();
    return result;
  }

  equipInventoryItemToSlot(invIndex: number, slot: EquipSlotId): GearChangeResult {
    const result = equipFromInventoryToSlot(this.equipment, this.inventory, invIndex, slot);
    if (result.ok) this.applyEquipmentChange();
    return result;
  }

  unequipSlot(slot: EquipSlotId): GearChangeResult {
    const result = unequipToInventory(this.equipment, this.inventory, slot);
    if (result.ok) this.applyEquipmentChange();
    return result;
  }

  unequipSlotToIndex(slot: EquipSlotId, invIndex: number): GearChangeResult {
    const result = unequipToInventoryAt(this.equipment, this.inventory, slot, invIndex);
    if (result.ok) this.applyEquipmentChange();
    return result;
  }

  moveInventoryItem(from: number, to: number): GearChangeResult {
    return swapInventoryCells(this.inventory, from, to);
  }

  swapEquipSlots(from: EquipSlotId, to: EquipSlotId): GearChangeResult {
    const result = swapEquipmentSlots(this.equipment, from, to);
    if (result.ok) this.applyEquipmentChange();
    return result;
  }

  /** Базовый CD автоатаки основной руки с учётом AS из листа (для героя) или сырого stats. */
  autoAttackNeed(): number {
    const baseCd = this.equipment.mainhand?.weapon?.baseCd ?? this.stats.autoAttackCd;
    if (!this.sheet) return baseCd * this.autoCdMultiplier();
    return autoAttackInterval(baseCd, getStat(this.sheet, "attackSpeed"), this.autoCdMultiplier());
  }

  /**
   * Точность автоатаки этим юнитом: база оружия (или 100%) минус ослепление на нём же.
   * potency у blind = доля снижения (0.3 → минус 30 п.п.).
   */
  autoAttackHitChance(hand: "mainhand" | "offhand" = "mainhand"): number {
    const w =
      hand === "mainhand"
        ? this.equipment.mainhand?.weapon
        : this.equipment.offhand?.weapon;
    const base = w?.hitChance ?? DEFAULT_WEAPON_HIT_CHANCE;
    let blindPotency = 0;
    for (const s of this.statuses) {
      if (s.kind === "blind") blindPotency += s.potency;
    }
    return autoAttackHitChancePct(base, blindPotency);
  }

  /** CD автоатаки левой руки (0 если там нет оружия). */
  offhandAutoAttackNeed(): number {
    const baseCd = this.equipment.offhand?.weapon?.baseCd ?? 0;
    if (baseCd <= 0) return 0;
    if (!this.sheet) return baseCd * this.autoCdMultiplier();
    return autoAttackInterval(baseCd, getStat(this.sheet, "attackSpeed"), this.autoCdMultiplier());
  }

  hasOffhandWeapon(): boolean {
    return Boolean(this.equipment.offhand?.weapon);
  }

  /** Возвращает фактически восстановленное HP от регена листа. */
  tickResourceRegen(dt: number): number {
    if (!this.alive || !this.sheet) return 0;
    const hpR = getStat(this.sheet, "hpRegen");
    const manaR = getStat(this.sheet, "manaRegen");
    let healed = 0;
    if (hpR > 0) healed = this.heal(hpR * dt);
    if (manaR > 0) {
      const maxMana = getStat(this.sheet, "maxMana");
      this.mana = Math.min(maxMana, this.mana + manaR * dt);
    }
    return healed;
  }

  /** Дистанция ряда: 1 - ближний у героя, 4 - дальний. */
  rowDistance(): number {
    return GRID_SIZE - this.pos.row;
  }

  /** Множитель входящего урона от пассивок, статусов и глобальных эффектов. */
  incomingDamageMult(opts?: { ignoreBeastHide?: boolean }): number {
    let m = this.metaCombatMods.damageTakenMult;
    for (const id of this.abilities) {
      if (!id) continue;
      const def = ABILITIES[id];
      const mult = def?.effects?.rearDamageTakenMult;
      if (mult == null || def.targetMode !== "passive") continue;
      if (this.rowDistance() > 1) m *= mult;
    }
    const prey = this.statuses.find((s) => s.kind === "prey_mark");
    if (prey) m *= 1 + prey.potency;
    const exposed = this.statuses.find((s) => s.kind === "exposed");
    if (exposed) m *= 1 + exposed.potency;
    const granite = this.statuses.find((s) => s.kind === "granite_shell");
    if (granite) m *= granite.potency;
    const carapace = this.statuses.find((s) => s.kind === "flame_carapace");
    if (carapace) m *= carapace.potency;
    const bastion = this.statuses.find((s) => s.kind === "iron_bastion");
    if (bastion) m *= bastion.potency;
    const incorporeal = this.statuses.find((s) => s.kind === "incorporeal");
    if (incorporeal) m *= incorporeal.potency;
    if (!opts?.ignoreBeastHide) {
      const hide = this.statuses.find((s) => s.kind === "beast_hide");
      if (hide) m *= hide.potency;
    }
    return m;
  }

  /**
   * Есть ли дебафф на цели.
   * По умолчанию без DoT; `includeDot: true` - любой дебафф включая кровотечение/горение/яд.
   */
  hasAnyDebuff(opts?: { includeDot?: boolean }): boolean {
    const includeDot = opts?.includeDot ?? false;
    for (const s of this.statuses) {
      const isDot =
        s.kind === "bleed" ||
        s.kind === "burn" ||
        s.kind === "poison" ||
        s.kind === "acid" ||
        s.kind === "unstable" ||
        s.kind === "decay" ||
        s.kind === "blight" ||
        (s.kind === "freeze" && s.potency > 0);
      if (isDot && !includeDot) continue;
      if (
        s.kind === "stun" ||
        s.kind === "root" ||
        s.kind === "freeze" ||
        s.kind === "chill" ||
        s.kind === "fragile" ||
        s.kind === "atk_debuff" ||
        s.kind === "slow" ||
        s.kind === "blind" ||
        s.kind === "prey_mark" ||
        s.kind === "reagent" ||
        s.kind === "rift_seal" ||
        s.kind === "friable" ||
        s.kind === "taint_brand" ||
        s.kind === "mirage_seal" ||
        s.kind === "shadow_mark" ||
        s.kind === "gloom_seal" ||
        s.kind === "blood_brand" ||
        s.kind === "rot_seal" ||
        s.kind === "twin_bonds" ||
        s.kind === "judgment_seal" ||
        s.kind === "exposed" ||
        s.kind === "will_seal" ||
        s.kind === "silence" ||
        s.kind === "fear" ||
        s.kind === "charm" ||
        isDot
      ) {
        return true;
      }
    }
    return false;
  }

  /** Снимает один дебафф (первый по списку статусов). */
  clearFirstDebuff(opts?: { includeDot?: boolean }): boolean {
    const includeDot = opts?.includeDot ?? true;
    for (const s of this.statuses) {
      const isDot =
        s.kind === "bleed" ||
        s.kind === "burn" ||
        s.kind === "poison" ||
        s.kind === "acid" ||
        s.kind === "unstable" ||
        s.kind === "decay" ||
        s.kind === "blight" ||
        (s.kind === "freeze" && s.potency > 0);
      if (isDot && !includeDot) continue;
      if (
        s.kind === "stun" ||
        s.kind === "root" ||
        s.kind === "freeze" ||
        s.kind === "chill" ||
        s.kind === "fragile" ||
        s.kind === "atk_debuff" ||
        s.kind === "slow" ||
        s.kind === "blind" ||
        s.kind === "prey_mark" ||
        s.kind === "reagent" ||
        s.kind === "rift_seal" ||
        s.kind === "friable" ||
        s.kind === "taint_brand" ||
        s.kind === "mirage_seal" ||
        s.kind === "shadow_mark" ||
        s.kind === "gloom_seal" ||
        s.kind === "blood_brand" ||
        s.kind === "rot_seal" ||
        s.kind === "twin_bonds" ||
        s.kind === "judgment_seal" ||
        s.kind === "exposed" ||
        s.kind === "will_seal" ||
        s.kind === "silence" ||
        s.kind === "fear" ||
        s.kind === "charm" ||
        s.kind === "next_auto_miss" ||
        isDot
      ) {
        this.clearStatus(s.kind);
        return true;
      }
    }
    return false;
  }

  /** Есть ли любой DoT на цели (`any_dot`). */
  hasAnyDot(): boolean {
    return this.statuses.some(
      (s) =>
        s.kind === "bleed" ||
        s.kind === "burn" ||
        s.kind === "poison" ||
        s.kind === "acid" ||
        s.kind === "unstable" ||
        s.kind === "decay" ||
        s.kind === "blight" ||
        (s.kind === "freeze" && s.potency > 0),
    );
  }

  applyDamage(
    raw: number,
    opts?: {
      channel?: DamageChannel;
      range?: AttackPacket["range"];
      isDot?: boolean;
      isRiposte?: boolean;
      packet?: AttackPacket;
    },
  ): {
    dealt: number;
    absorbed: number;
    castBroken: boolean;
    outcome: AvoidanceOutcome;
    evaded?: boolean;
    parried?: boolean;
    blocked?: boolean;
    blockedAmount?: number;
    /** Урон до снижения шкуры зверя (для возврата атакующему). */
    thornsBase?: number;
    /** Сработал Костяной отпор (фиксированный thorns). */
    boneRetortProc?: boolean;
    /** Первый удар поглощён Отражением образа. */
    imageReflected?: boolean;
  } {
    if (!this.alive) {
      return { dealt: 0, absorbed: 0, castBroken: false, outcome: "none" };
    }
    if (this.hasStatus("invuln")) {
      return { dealt: 0, absorbed: raw, castBroken: false, outcome: "none" };
    }
    if (this.hasStatus("image_reflect")) {
      this.clearStatus("image_reflect");
      return {
        dealt: 0,
        absorbed: raw,
        castBroken: false,
        outcome: "none",
        imageReflected: true,
      };
    }

    const packet: AttackPacket = opts?.packet ?? {
      channel: opts?.channel ?? "physical",
      range: opts?.range ?? "melee",
      isDot: opts?.isDot,
      isRiposte: opts?.isRiposte,
    };

    let blockChanceBonus = 0;
    if (this.hasStatus("iron_bastion")) {
      blockChanceBonus = ABILITIES.iron_bastion?.effects?.blockChanceBonus ?? 25;
    }
    let evasionBonus = 0;
    if (this.hasStatus("shadow_veil") && packet.channel === "physical" && !packet.isDot) {
      const veil = this.statuses.find((s) => s.kind === "shadow_veil");
      evasionBonus = (veil?.potency ?? ABILITIES.shadow_veil?.effects?.shadowVeilEvasionBonus ?? 0.35) * 100;
    }

    const outcome = resolveAvoidance({
      sheet: this.sheet,
      blockActive: this.blockActive,
      parryActive: this.parryActive,
      packet,
      blockChanceBonus,
      evasionBonus,
    });

    if (outcome === "parried" || outcome === "evaded") {
      this.redraw();
      return {
        dealt: 0,
        absorbed: 0,
        castBroken: false,
        outcome,
        evaded: outcome === "evaded",
        parried: outcome === "parried",
      };
    }

    let incoming = raw;
    let blockedAmount = 0;
    if (outcome === "blocked") {
      blockedAmount = Math.round(raw * BLOCK_DAMAGE_MITIGATION);
      incoming = Math.max(0, raw - blockedAmount);
    }

    const wasCasting = this.cast !== null || this.channel !== null;
    const hide = this.statuses.find((s) => s.kind === "beast_hide");
    let dmg = Math.round(
      mitigateIncoming(incoming, this.sheet, packet.channel) *
        this.incomingDamageMult({ ignoreBeastHide: !!hide }),
    );
    if (packet.channel === "physical") {
      const gear = this.statuses.find((s) => s.kind === "gear_carapace");
      if (gear) dmg = Math.round(dmg * gear.potency);
    }
    if (!packet.isDot) {
      const fragile = this.statuses.find((s) => s.kind === "fragile");
      if (fragile) {
        dmg = Math.round(dmg * (1 + fragile.potency));
        this.clearStatus("fragile");
      }
    }
    let thornsBase: number | undefined;
    if (hide && !packet.isDot && !packet.isRiposte) {
      thornsBase = dmg;
      dmg = Math.round(dmg * hide.potency);
    }
    const boneRetortProc =
      !packet.isDot &&
      !packet.isRiposte &&
      this.hasStatus("bone_retort") &&
      (outcome === "none" || outcome === "blocked");
    let absorbed = 0;
    const shield = this.statuses.find((s) => s.kind === "shield");
    if (shield) {
      absorbed = Math.min(shield.potency, dmg);
      shield.potency -= absorbed;
      dmg -= absorbed;
      if (shield.potency <= 0) {
        this.statuses = this.statuses.filter((s) => s !== shield);
      }
    }
    this.hp = Math.max(0, this.hp - dmg);
    if (this.hp <= 0) {
      this.alive = false;
      this.hp = 0;
      this.cast = null;
      this.channel = null;
    }
    this.redraw();
    return {
      dealt: dmg,
      absorbed,
      castBroken: wasCasting && !this.alive,
      outcome,
      blocked: outcome === "blocked",
      blockedAmount: blockedAmount > 0 ? blockedAmount : undefined,
      thornsBase,
      boneRetortProc,
    };
  }

  /** Фактически восстановленное HP (с учётом потолка). */
  heal(amount: number): number {
    if (!this.alive || amount <= 0) return 0;
    const suppress = this.statuses.find((s) => s.kind === "wound_suppress");
    let incoming = amount;
    if (suppress) incoming = amount * (1 - suppress.potency);
    if (incoming <= 0) return 0;
    const before = this.hp;
    this.hp = Math.min(this.stats.maxHp, this.hp + incoming);
    this.redraw();
    return this.hp - before;
  }

  addStatus(status: StatusEffect): void {
    let next = { ...status };
    const isControl =
      next.kind === "stun" ||
      next.kind === "freeze" ||
      next.kind === "root" ||
      next.kind === "fear" ||
      next.kind === "silence" ||
      next.kind === "charm";
    if (isControl && this.hasStatus("mind_ward")) {
      next.remaining *= 0.5;
      this.clearStatus("mind_ward");
    }
    const existing = this.statuses.find((s) => s.kind === next.kind);
    if (existing) {
      if (next.potency >= existing.potency) {
        existing.sourceAbilityId = next.sourceAbilityId ?? existing.sourceAbilityId;
      }
      existing.remaining = Math.max(existing.remaining, next.remaining);
      existing.potency = Math.max(existing.potency, next.potency);
      if (next.linkPartnerId) existing.linkPartnerId = next.linkPartnerId;
    } else {
      this.statuses.push(next);
    }
    this.redraw();
  }

  hasStatus(kind: StatusEffect["kind"]): boolean {
    return this.statuses.some((s) => s.kind === kind);
  }

  clearStatus(kind: StatusEffect["kind"]): void {
    const next = this.statuses.filter((s) => s.kind !== kind);
    if (next.length === this.statuses.length) return;
    this.statuses = next;
    this.redraw();
  }

  /** Снимает один дебафф (включая DoT по умолчанию). */
  clearOneDebuff(opts?: { includeDot?: boolean }): boolean {
    const includeDot = opts?.includeDot ?? true;
    for (let i = 0; i < this.statuses.length; i++) {
      const s = this.statuses[i]!;
      const isDot =
        s.kind === "bleed" ||
        s.kind === "burn" ||
        s.kind === "poison" ||
        s.kind === "acid" ||
        s.kind === "unstable" ||
        s.kind === "decay" ||
        s.kind === "blight" ||
        (s.kind === "freeze" && s.potency > 0);
      if (isDot && !includeDot) continue;
      if (
        s.kind === "stun" ||
        s.kind === "root" ||
        s.kind === "freeze" ||
        s.kind === "chill" ||
        s.kind === "fragile" ||
        s.kind === "atk_debuff" ||
        s.kind === "slow" ||
        s.kind === "blind" ||
        s.kind === "prey_mark" ||
        s.kind === "reagent" ||
        s.kind === "rift_seal" ||
        s.kind === "friable" ||
        s.kind === "taint_brand" ||
        s.kind === "mirage_seal" ||
        s.kind === "gloom_seal" ||
        s.kind === "blood_brand" ||
        s.kind === "rot_seal" ||
        s.kind === "twin_bonds" ||
        s.kind === "frost_brand" ||
        s.kind === "heat_brand" ||
        isDot
      ) {
        this.statuses.splice(i, 1);
        this.redraw();
        return true;
      }
    }
    return false;
  }

  atkMultiplier(): number {
    let m = this.metaCombatMods.damageDealtMult;
    const buff = this.statuses.find((s) => s.kind === "atk_buff");
    if (buff) m *= 1 + buff.potency;
    const debuff = this.statuses.find((s) => s.kind === "atk_debuff");
    /** potency = множитель урона (0.7 → ×0.7). */
    if (debuff) m *= debuff.potency;
    return m;
  }

  autoCdMultiplier(): number {
    let m = 1;
    const asBonus = this.metaCombatMods.attackSpeedBonus;
    if (asBonus > 0) m *= attackSpeedIncreaseToHasteMult(asBonus);
    const slow = this.statuses.find((s) => s.kind === "slow");
    if (slow) m *= 1 + slow.potency;
    const chill = this.statuses.find((s) => s.kind === "chill");
    if (chill) m *= 1 + chill.potency;
    const haste = this.statuses.find((s) => s.kind === "haste");
    if (haste) m *= haste.potency;
    return m;
  }

  /** Множитель скорости каста врага (1 = норма, 0.25 при -75% скорости каста). */
  castSpeedMult(): number {
    const chill = this.statuses.find((s) => s.kind === "chill");
    if (!chill) return 1;
    return 1 / (1 + chill.potency);
  }

  isHardCc(): boolean {
    return this.hasStatus("stun") || this.hasStatus("freeze");
  }

  isImmobile(): boolean {
    return this.hasStatus("root") || this.hasStatus("freeze");
  }

  /**
   * Тик статусов. DoT/реген атрибутируются по sourceAbilityId.
   * castBroken - каст сорван смертью от DoT.
   * dotPopup - сумма DoT за секунду (для плавающего текста).
   */
  tickStatuses(dt: number): {
    castBroken: boolean;
    dots: { dealt: number; absorbed: number; sourceAbilityId?: AbilityId }[];
    healed: { amount: number; sourceAbilityId?: AbilityId }[];
    ended: StatusEffect[];
    dotPopup?: number;
  } {
    type DotBucket = { amount: number; sourceAbilityId?: AbilityId };
    const bleed: DotBucket = { amount: 0 };
    const burn: DotBucket = { amount: 0 };
    const poison: DotBucket = { amount: 0 };
    const acid: DotBucket = { amount: 0 };
    const unstable: DotBucket = { amount: 0 };
    const decay: DotBucket = { amount: 0 };
    const blight: DotBucket = { amount: 0 };
    const freezeDot: DotBucket = { amount: 0 };
    const regenBuckets = new Map<string, DotBucket>();
    let manaRegenAcc = 0;
    const ended: StatusEffect[] = [];

    for (const s of this.statuses) {
      s.remaining -= dt;
      if (s.kind === "bleed") {
        bleed.amount += s.potency * dt;
        bleed.sourceAbilityId = s.sourceAbilityId ?? bleed.sourceAbilityId;
      } else if (s.kind === "burn") {
        burn.amount += s.potency * dt;
        burn.sourceAbilityId = s.sourceAbilityId ?? burn.sourceAbilityId;
      } else if (s.kind === "poison") {
        poison.amount += s.potency * dt;
        poison.sourceAbilityId = s.sourceAbilityId ?? poison.sourceAbilityId;
      } else if (s.kind === "acid") {
        acid.amount += s.potency * dt;
        acid.sourceAbilityId = s.sourceAbilityId ?? acid.sourceAbilityId;
      } else if (s.kind === "unstable") {
        unstable.amount += s.potency * dt;
        unstable.sourceAbilityId = s.sourceAbilityId ?? unstable.sourceAbilityId;
      } else if (s.kind === "decay") {
        decay.amount += s.potency * dt;
        decay.sourceAbilityId = s.sourceAbilityId ?? decay.sourceAbilityId;
      } else if (s.kind === "blight") {
        blight.amount += s.potency * dt;
        blight.sourceAbilityId = s.sourceAbilityId ?? blight.sourceAbilityId;
      } else if (s.kind === "freeze" && s.potency > 0) {
        freezeDot.amount += s.potency * dt;
        freezeDot.sourceAbilityId = s.sourceAbilityId ?? freezeDot.sourceAbilityId;
      } else if (s.kind === "regen") {
        const key = s.sourceAbilityId ?? "";
        const bucket = regenBuckets.get(key) ?? { amount: 0, sourceAbilityId: s.sourceAbilityId };
        bucket.amount += s.potency * dt;
        regenBuckets.set(key, bucket);
      } else if (s.kind === "mana_regen") {
        manaRegenAcc += s.potency * dt;
      }
    }
    for (const s of this.statuses) {
      if (s.remaining <= 0 || (s.kind === "shield" && s.potency <= 0)) {
        ended.push({ ...s });
      }
    }
    this.statuses = this.statuses.filter((s) => s.remaining > 0 && (s.kind !== "shield" || s.potency > 0));

    const dots: { dealt: number; absorbed: number; sourceAbilityId?: AbilityId }[] = [];
    let castBroken = false;

    const applyDot = (bucket: DotBucket, channel: "physical" | "magical") => {
      if (bucket.amount <= 0) return;
      const prevCarry = channel === "physical" ? this.dotCarryPhysical : this.dotCarryMagical;
      const total = prevCarry + bucket.amount;
      const whole = Math.floor(total + 1e-9);
      const nextCarry = total - whole;
      if (channel === "physical") this.dotCarryPhysical = nextCarry;
      else this.dotCarryMagical = nextCarry;
      if (whole <= 0) return;
      const result = this.applyDamage(whole, { channel, isDot: true, range: "melee" });
      castBroken = castBroken || result.castBroken;
      dots.push({
        dealt: result.dealt,
        absorbed: result.absorbed,
        sourceAbilityId: bucket.sourceAbilityId,
      });
    };

    applyDot(bleed, "physical");
    applyDot(burn, "magical");
    applyDot(poison, "magical");
    applyDot(acid, "magical");
    applyDot(unstable, "magical");
    applyDot(decay, "magical");
    applyDot(blight, "magical");
    applyDot(freezeDot, "magical");

    if (manaRegenAcc > 0 && this.sheet) {
      const maxMana = getStat(this.sheet, "maxMana");
      this.mana = Math.min(maxMana, this.mana + manaRegenAcc);
    }

    for (const dot of dots) this.dotFloatAcc += dot.dealt;

    const hasDot = this.statuses.some(
      (s) =>
        s.kind === "bleed" ||
        s.kind === "burn" ||
        s.kind === "poison" ||
        s.kind === "acid" ||
        s.kind === "unstable" ||
        s.kind === "decay" ||
        s.kind === "blight" ||
        (s.kind === "freeze" && s.potency > 0),
    );
    let dotPopup: number | undefined;
    if (hasDot || this.dotFloatAcc > 0) {
      this.dotFloatTimer += dt;
      if (this.dotFloatTimer >= 1) {
        this.dotFloatTimer -= Math.floor(this.dotFloatTimer);
        if (this.dotFloatAcc > 0) {
          dotPopup = this.dotFloatAcc;
          this.dotFloatAcc = 0;
        }
      }
    }
    if ((!hasDot || !this.alive) && this.dotFloatAcc > 0) {
      dotPopup = (dotPopup ?? 0) + this.dotFloatAcc;
      this.dotFloatAcc = 0;
      this.dotFloatTimer = 0;
    }
    if (!hasDot) this.dotFloatTimer = 0;

    const healed: { amount: number; sourceAbilityId?: AbilityId }[] = [];
    for (const bucket of regenBuckets.values()) {
      const amount = this.heal(bucket.amount);
      if (amount > 0) healed.push({ amount, sourceAbilityId: bucket.sourceAbilityId });
    }

    this.redraw();
    return { castBroken, dots, healed, ended, dotPopup };
  }

  flash(color: number): void {
    this.flashGfx
      .clear()
      .roundRect(-this.half, -this.half, this.cardSize, this.cardSize, FRAME_RADIUS)
      .fill({ color, alpha: 0.55 });
    window.setTimeout(() => this.flashGfx.clear(), 80);
  }

  setHidden(hidden: boolean): void {
    this.view.visible = this.alive && !hidden;
  }
}
