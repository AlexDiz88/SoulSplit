import { Application, Container, Graphics, Sprite, Text } from "pixi.js";
import {
  ABILITIES,
  ASPECT_COLOR,
  attackSpeedIncreaseToHasteMult,
  attackSpeedReduceToSlowPotency,
} from "../abilities/definitions";
import {
  airVeilCells,
  arcSplitCells,
  ashPillarCells,
  ashRingCells,
  attentionRiftCells,
  boarSpiritColumn,
  briarGrowthCells,
  graveDustCells,
  groveTotemCells,
  livingPalisadeCells,
  chargedFissureCells,
  clawSweepCells,
  coalTrailCells,
  crimsonSprayCells,
  dragonBreathCells,
  etherBreachCells,
  faultLineCells,
  frostBreathCells,
  frostWreathCells,
  gloomVeilCells,
  GRID_SIZE,
  haloRingCells,
  hexFieldCells,
  inBounds,
  lieHaloCells,
  eclipseWedgeCells,
  oblivionFieldCells,
  orthoNeighbors,
  panicRingCells,
  chargedRingCells,
  harryingCells,
  plagueBandCells,
  poisonBushCells,
  radiantPillarCells,
  reactionRingCells,
  riftStarCells,
  rockfallCells,
  saltWedgeCells,
  sawStripCells,
  scarletArcCells,
  skewBreachCells,
  skewHailCells,
  skewHexCells,
  silentNooseCells,
  squallCells,
  staticFieldCells,
  stonePillarCells,
  stoneRampartCells,
  thunderPillarCells,
  twinHearthCells,
  voidMireCells,
  windPillarCells,
} from "../abilities/shapes";
import { ABILITY_ICON_URLS } from "../art/abilityIcons";
import { getBackgroundTexture, pickRandomBackgroundUrl } from "../art/backgrounds";
import type { AbilityDef, AbilityId, GridPos, Aspect, WeaponKind } from "../types";
import {
  abilityCooldown,
  abilityPacketDamage,
  autoAttackDamage,
  autoAttackHitChancePct,
  castDuration,
  critMultiplier,
  manaCost,
  PARRY_RIPOSTE_FRACTION,
  rollAttackHit,
  rollCrit,
  rollWeaponDamage,
  type AttackPacket,
  type AttackRange,
  type DamageChannel,
} from "../stats/formulas";
import { getStat } from "../stats/sheet";
import {
  combatModsFromGlobalEffects,
  type GlobalEffect,
} from "../effects/globalEffects";
import {
  applyProfileVitals,
  clampUnitBeltToEquipment,
  hydrateCombatUnit,
  sheetBaseFromProfile,
} from "../meta/heroProfile";
import { cloneInventory } from "../items/inventory";
import type { EquipmentMap } from "../items/equipment";
import { OFFHAND_WEAPON_DAMAGE_MULT } from "../items/grip";
import { getEnemyDef } from "./enemyDefs";
import { buildEnemyDefenseSheet, enemyDefenseGates } from "./enemyDefense";
import {
  POTION_HEAL_PCT,
  POTION_SHARED_CD,
  type PotionId,
} from "../items/potions";
import type { WeaponImplicit } from "../items/types";
import { WEAPON_TYPE_BY_ID } from "../items/weaponTypes";
import { easeInOutQuad, TweenManager } from "../util/tween";
import { playMeleeHit, unlockAudio } from "../audio/sfx";
import { VfxManager } from "../vfx/VfxManager";
import { CELL, GAP, SUMMON_SLOT_COUNT, type SummonSlot } from "./board";
import type { BattleConfig, BattleKill, BattleResult } from "./battleTypes";
import { BattleStatsTracker } from "./battleStats";
import { Unit } from "./Unit";
import { WEAPON_LABEL, WEAPON_REACH } from "./weapons";
import {
  distToGridRow,
  ENEMY_CRIT_DAMAGE,
  enemyAutoAttackDamage,
  getEnemyKind,
  orderedSpawnDists,
  rollEnemyCrit,
  scaleEnemyStats,
} from "./enemies";
import {
  packageTooltipDesc,
  packageTooltipTitle,
  resolveStatusIconUrl,
} from "../effects/combatStatusMeta";
import { SKILL_HOTKEY_CODES, type BattleHudApi } from "../ui/BattleHud";

type AutoHand = "mainhand" | "offhand";

export type { BattleConfig, BattleResult, BattleKill } from "./battleTypes";

const PITCH = CELL + GAP;
const HERO_SIZE = CELL * 2 + GAP;
const STACK_GAP = 28;
const DROP_SEC = 0.4;
const ABILITY_GCD = 1;
/** Дальность способности - нейтральный тон, не цвет аспекта. */
const TELEGRAPH_REACH = 0xc8c4b8;
/** Клетки урона/воздействия - одинаковый бледно-красный для всех аспектов. */
const TELEGRAPH_IMPACT = 0xe07070;

interface Motion {
  u: Unit;
  x0: number;
  y0: number;
  toX: number;
  toY: number;
  elapsed: number;
}

interface PendingCast {
  def: AbilityDef;
  clicked: Unit | null;
  cell: GridPos | null;
}

interface TornadoField {
  pos: GridPos;
  stayElapsed: number;
  stayIndex: number;
  lastTick: number;
  dps: number;
  staySec: number;
  stays: number;
  gfx: Graphics;
}

interface ResinMireField {
  pos: GridPos;
  remaining: number;
  slowPotency: number;
  slowRefresh: number;
  gfx: Graphics;
}

interface ReactionRingField {
  pos: GridPos;
  remaining: number;
  delay: number;
  damage: number;
  reagentBonus: number;
  gfx: Graphics;
}

interface ChargedRingField {
  pos: GridPos;
  remaining: number;
  delay: number;
  damage: number;
  sealBonus: number;
  gfx: Graphics;
}

interface HarryingField {
  pos: GridPos;
  remaining: number;
  delay: number;
  damage: number;
  preyBonus: number;
  slowDuration: number;
  slowPotency: number;
  gfx: Graphics;
}

interface FrostWreathField {
  pos: GridPos;
  remaining: number;
  delay: number;
  damage: number;
  brandBonus: number;
  slowDuration: number;
  slowPotency: number;
  gfx: Graphics;
}

interface ChargedFissureArm {
  pos: GridPos;
  remaining: number;
  delay: number;
  dps: number;
  duration: number;
  slowDuration: number;
  slowPotency: number;
  gfx: Graphics;
}

interface FissureGroundField {
  pos: GridPos;
  remaining: number;
  duration: number;
  dps: number;
  lastTick: number;
  elapsed: number;
  slowDuration: number;
  slowPotency: number;
  gfx: Graphics;
}

interface RockfallField {
  pos: GridPos;
  remaining: number;
  delay: number;
  damage: number;
  friableBonus: number;
  gfx: Graphics;
}

interface HexFieldArm {
  pos: GridPos;
  remaining: number;
  delay: number;
  damage: number;
  blindDuration: number;
  blindPotency: number;
  gfx: Graphics;
}

interface AshRingField {
  pos: GridPos;
  remaining: number;
  delay: number;
  damage: number;
  brandBonus: number;
  gfx: Graphics;
}

interface CoalTrailField {
  pos: GridPos;
  remaining: number;
  duration: number;
  dps: number;
  lastTick: number;
  elapsed: number;
  gfx: Graphics;
}

interface HeatFallField {
  pos: GridPos;
  remaining: number;
  delay: number;
  damage: number;
  brandBonus: number;
  gfx: Graphics;
}

interface SkyNailField {
  pos: GridPos;
  remaining: number;
  delay: number;
  damage: number;
  overloadMult: number;
  gfx: Graphics;
}

interface AshPillarField {
  pos: GridPos;
  remaining: number;
  delay: number;
  damage: number;
  secondaryRatio: number;
  brandBonus: number;
  gfx: Graphics;
}

interface ScarletArcField {
  pos: GridPos;
  remaining: number;
  delay: number;
  damage: number;
  brandBonus: number;
  gfx: Graphics;
}

interface StaticFieldGround {
  anchor: GridPos;
  remaining: number;
  duration: number;
  dps: number;
  lastTick: number;
  elapsed: number;
  overloadMult: number;
  shockedIds: Set<string>;
  gfx: Graphics;
}

interface MechTurretField {
  pos: GridPos;
  remaining: number;
  interval: number;
  shotCd: number;
  damage: number;
  range: number;
  gfx: Graphics;
}

interface MechTrapField {
  pos: GridPos;
  remaining: number;
  damage: number;
  stunDuration: number;
  gfx: Graphics;
}

interface MechChargeField {
  pos: GridPos;
  remaining: number;
  delay: number;
  damage: number;
  gfx: Graphics;
}

interface MechSawField {
  origin: GridPos;
  cells: GridPos[];
  remaining: number;
  duration: number;
  dps: number;
  lastTick: number;
  elapsed: number;
  gfx: Graphics;
}

interface GroveTotemField {
  pos: GridPos;
  remaining: number;
  interval: number;
  shotCd: number;
  damage: number;
  gfx: Graphics;
}

interface BriarGrowthField {
  pos: GridPos;
  remaining: number;
  duration: number;
  dps: number;
  slowDuration: number;
  slowPotency: number;
  lastTick: number;
  elapsed: number;
  gfx: Graphics;
}

interface HuntTrapField {
  pos: GridPos;
  remaining: number;
  damage: number;
  rootDuration: number;
  gfx: Graphics;
}

interface OblivionFieldCell {
  pos: GridPos;
  remaining: number;
  gfx: Graphics;
}

interface SilentNooseField {
  pos: GridPos;
  remaining: number;
  delay: number;
  damage: number;
  slowDuration: number;
  slowPotency: number;
  markBonus: number;
  gfx: Graphics;
}

interface VoidMireField {
  pos: GridPos;
  remaining: number;
  delay: number;
  damage: number;
  rootDuration: number;
  sealBonus: number;
  gfx: Graphics;
}

/** Один герой снизу, враги на сетке 4×4. Ближний ряд зачищен — остальные опускаются. */
export class Battle {
  readonly app: Application;
  readonly root = new Container();
  readonly board = new Container();
  readonly unitsLayer = new Container();
  readonly markLayer = new Container();
  readonly telegraphLayer = new Container();
  readonly tweens = new TweenManager();
  readonly vfx: VfxManager;

  units: Unit[] = [];
  selectedAbility: AbilityId | null = null;
  paused = false;
  timeScale = 1;
  /** Способность в канале: очередь кликов, телеграф. Не замораживает автоатаку на мгновенных. */
  casting = false;
  weapon: WeaponKind = "melee";

  private destroyed = false;
  private heroCastWaiter: (() => void) | null = null;
  private heroChannelWaiter: (() => void) | null = null;
  private channelStrikeContext: { clicked: Unit } | null = null;
  /** ПКМ во время полосы каста (до эффекта). */
  private heroPrepUserCancelled = false;
  private started = false;
  private ended = false;
  private hero!: Unit;
  private gcdRemaining = 0;
  private potionCdRemaining = 0;
  private pendingCast: PendingCast | null = null;
  private gridOrigin = { x: 0, y: 0 };
  private heroAnchor = { x: 0, y: 0 };
  /** Центры ячеек суммонов: [слева, справа], верх по линии с портретом героя. */
  private summonAnchors: Array<{ x: number; y: number }> = Array.from(
    { length: SUMMON_SLOT_COUNT },
    () => ({ x: 0, y: 0 }),
  );
  private baseBoardX = 0;
  private baseBoardY = 0;
  private rangeGfx = new Graphics();
  private abilityGfx: Graphics | null = null;
  private hoverGfx: Graphics | null = null;
  private hoverCell: GridPos | null = null;
  private mark = new Graphics();
  private motions: Motion[] = [];
  /** Пока ряд доезжает, следующий сдвиг не стартует. */
  private collapsing = false;
  private tornados: TornadoField[] = [];
  private resinMires: ResinMireField[] = [];
  private reactionRings: ReactionRingField[] = [];
  private chargedRings: ChargedRingField[] = [];
  private harryingFields: HarryingField[] = [];
  private frostWreaths: FrostWreathField[] = [];
  private chargedFissureArms: ChargedFissureArm[] = [];
  private fissureFields: FissureGroundField[] = [];
  private rockfallFields: RockfallField[] = [];
  private hexFields: HexFieldArm[] = [];
  private twinBondMirroring = false;
  private ashRings: AshRingField[] = [];
  private coalTrailFields: CoalTrailField[] = [];
  private heatFallFields: HeatFallField[] = [];
  private skyNailFields: SkyNailField[] = [];
  private staticFields: StaticFieldGround[] = [];
  private ashPillarFields: AshPillarField[] = [];
  private scarletArcs: ScarletArcField[] = [];
  private mechTurrets: MechTurretField[] = [];
  private mechTraps: MechTrapField[] = [];
  private mechCharges: MechChargeField[] = [];
  private mechSaws: MechSawField[] = [];
  private groveTotems: GroveTotemField[] = [];
  private briarGrowthFields: BriarGrowthField[] = [];
  private huntTraps: HuntTrapField[] = [];
  private silentNooses: SilentNooseField[] = [];
  private voidMireFields: VoidMireField[] = [];
  private oblivionFields: OblivionFieldCell[] = [];
  /** Множитель Перегрузки на текущий каст молнии (все хиты одного resolve). */
  private overloadCastMult = 1;
  private allySummonSeq = 0;
  private readonly hud: BattleHudApi;
  private readonly background: Sprite;
  private readonly config: BattleConfig;
  private readonly killed: BattleKill[] = [];
  private readonly killLogged = new Set<string>();
  private readonly statsTracker = new BattleStatsTracker();
  private battleElapsed = 0;
  private completed = false;
  private boardTipKey: string | null = null;
  /** Секунды до экрана победы после смерти последнего врага; null = нет отсчёта. */
  private victoryDelaySec: number | null = null;
  private static readonly VICTORY_DELAY_SEC = 2;
  /** Счётчик id для призывов врагов посреди боя. */
  private enemySummonSeq = 0;

  constructor(app: Application, hud: BattleHudApi, config: BattleConfig) {
    this.app = app;
    this.hud = hud;
    this.config = config;
    this.vfx = new VfxManager(this.tweens);
    this.vfx.setShakeTarget(this.board);

    this.background = new Sprite(getBackgroundTexture(pickRandomBackgroundUrl()));
    this.background.anchor.set(0.5);
    this.background.eventMode = "none";

    this.root.addChild(this.background);
    this.root.addChild(this.board);
    this.board.addChild(this.drawArena());
    this.board.addChild(this.unitsLayer);
    this.markLayer.eventMode = "none";
    this.markLayer.addChild(this.mark);
    this.board.addChild(this.markLayer);
    this.telegraphLayer.eventMode = "none";
    this.rangeGfx.eventMode = "none";
    this.telegraphLayer.addChild(this.rangeGfx);
    this.board.addChild(this.telegraphLayer);
    this.board.addChild(this.vfx.layer);
    app.stage.addChild(this.root);

    this.spawnCrowd();
    this.layout();
    this.hud.setPause(false);
    this.hud.setSpeed(1);
    this.hud.setBattleBanner("start");
    this.syncWeaponFromEquipment();
    this.selectHero(this.hero.id);
    this.bindHud();
    this.app.canvas.addEventListener("pointerdown", this.onPointer);
    this.app.canvas.addEventListener("pointermove", this.onPointerMove);
    this.app.canvas.addEventListener("pointerleave", this.onPointerLeave);
    this.app.ticker.add(this.onTick);
    window.addEventListener("resize", this.onResize);
  }

  private readonly onTick = (ticker: { deltaMS: number }): void => {
    if (this.destroyed) return;
    this.update(ticker.deltaMS / 1000);
  };

  private readonly onResize = (): void => {
    this.layout();
  };

  private readonly onPointer = (ev: PointerEvent): void => {
    unlockAudio();
    if (ev.button === 2) {
      ev.preventDefault();
      this.cancelAbilityTargeting();
      return;
    }
    if (ev.button !== 0) return;
    this.onCanvasPointer(ev);
  };

  private readonly onPointerMove = (ev: PointerEvent): void => {
    this.updateAbilityHover(ev);
    this.updateBoardHoverTip(ev);
  };

  private readonly onPointerLeave = (): void => {
    this.clearHoverTelegraph();
    this.hideBoardHoverTip();
  };

  private pointerLocal(ev: PointerEvent): { x: number; y: number } {
    const bounds = this.app.canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - bounds.left - this.board.x) / this.board.scale.x,
      y: (ev.clientY - bounds.top - this.board.y) / this.board.scale.y,
    };
  }

  private boardToClient(x: number, y: number): { x: number; y: number } {
    const bounds = this.app.canvas.getBoundingClientRect();
    return {
      x: bounds.left + this.board.x + x * this.board.scale.x,
      y: bounds.top + this.board.y + y * this.board.scale.y,
    };
  }

  private static readonly LEVEL_TIP_TITLE = "Уровень юнита";
  private static readonly LEVEL_TIP_DESC =
    "Чем выше - тем лучше его показатели атаки, защиты, здоровья и других параметров.";
  private static readonly BOSS_TIP_TITLE = "Босс";
  private static readonly ELITE_TIP_TITLE = "Элита";

  private hideBoardHoverTip(): void {
    if (this.boardTipKey == null) return;
    this.boardTipKey = null;
    this.hud.hideScreenTooltip();
  }

  private showBoardHoverTip(
    key: string,
    boardX: number,
    boardY: number,
    title: string,
    desc: string,
    opts?: {
      iconUrl?: string;
      aspectId?: string;
      compact?: boolean;
      rank?: "boss" | "elite";
    },
  ): void {
    if (this.boardTipKey === key) return;
    this.boardTipKey = key;
    const screen = this.boardToClient(boardX, boardY);
    this.hud.showScreenTooltip(screen.x, screen.y, title, desc, opts);
  }

  private updateBoardHoverTip(ev: PointerEvent): void {
    const local = this.pointerLocal(ev);
    for (let i = this.units.length - 1; i >= 0; i--) {
      const u = this.units[i]!;
      if (!u.alive || !u.view.visible) continue;

      const statusPkg = u.hitStatusIcon(local.x, local.y);
      if (statusPkg) {
        const srcId = statusPkg.representative.sourceAbilityId;
        const aspectId = srcId ? ABILITIES[srcId as AbilityId]?.aspect : undefined;
        this.showBoardHoverTip(
          `status:${u.id}:${statusPkg.key}`,
          local.x,
          local.y,
          packageTooltipTitle(statusPkg),
          packageTooltipDesc(statusPkg),
          {
            iconUrl: resolveStatusIconUrl(statusPkg.representative),
            aspectId,
          },
        );
        return;
      }

      if (u.hitRankIcon(local.x, local.y)) {
        const kind = u.rankKind();
        const c = u.rankIconLocalCenter();
        if (kind && c) {
          this.showBoardHoverTip(
            `rank:${u.id}:${kind}`,
            u.view.x + c.x,
            u.view.y + c.y,
            kind === "boss" ? Battle.BOSS_TIP_TITLE : Battle.ELITE_TIP_TITLE,
            "",
            { compact: true, rank: kind },
          );
          return;
        }
      }

      if (!u.hitLevelBadge(local.x, local.y)) continue;
      const c = u.levelBadgeLocalCenter();
      if (!c) continue;
      this.showBoardHoverTip(
        `level:${u.id}`,
        u.view.x + c.x,
        u.view.y + c.y,
        Battle.LEVEL_TIP_TITLE,
        Battle.LEVEL_TIP_DESC,
      );
      return;
    }
    this.hideBoardHoverTip();
  }

  private readonly onContextMenu = (ev: MouseEvent): void => {
    ev.preventDefault();
  };

  private readonly onDocPointer = (ev: PointerEvent): void => {
    if (ev.button !== 2) return;
    ev.preventDefault();
    // ПКМ вне канваса тоже сбрасывает выбор цели.
    if (ev.target === this.app.canvas) return;
    this.cancelAbilityTargeting();
  };

  private readonly onStartClick = (): void => {
    unlockAudio();
    if (this.destroyed || this.started || this.ended) return;
    this.started = true;
    this.paused = false;
    this.hud.setPause(false);
    this.syncBattleBanner();
    this.hud.setHint(this.idleHint());
    this.hud.setHero(this.hero);
  };

  private readonly onPauseClick = (): void => {
    if (!this.started || this.ended) return;
    this.applyPause(!this.paused);
    this.hud.setHint(this.paused ? "Пауза. Пробел - продолжить." : this.idleHint());
  };

  private readonly onFleeClick = (): void => {
    this.flee();
  };

  private readonly onSpeedClick = (): void => {
    this.timeScale = this.timeScale === 1 ? 2 : 1;
    this.hud.setSpeed(this.timeScale);
  };

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.hideBoardHoverTip();
    this.clearTornados();
    this.clearResinMires();
    this.clearReactionRings();
    this.clearChargedRings();
    this.clearHarryingFields();
    this.clearFrostWreaths();
    this.clearChargedFissureArms();
    this.clearFissureFields();
    this.clearRockfallFields();
    this.clearHexFields();
    this.clearAshRings();
    this.clearCoalTrailFields();
    this.clearHeatFallFields();
    this.clearSkyNailFields();
    this.clearStaticFields();
    this.clearAshPillarFields();
    this.clearScarletArcs();
    this.clearMechDevices();
    this.clearGroveTotems();
    this.clearBriarGrowthFields();
    this.clearHuntTraps();
    this.clearSilentNooses();
    this.clearVoidMireFields();
    this.clearOblivionFields();
    this.app.ticker.remove(this.onTick);
    this.app.canvas.removeEventListener("pointerdown", this.onPointer);
    this.app.canvas.removeEventListener("pointermove", this.onPointerMove);
    this.app.canvas.removeEventListener("pointerleave", this.onPointerLeave);
    window.removeEventListener("resize", this.onResize);
    document.getElementById("btn-flee")?.removeEventListener("click", this.onFleeClick);
    document.getElementById("btn-pause")?.removeEventListener("click", this.onPauseClick);
    document.getElementById("btn-speed")?.removeEventListener("click", this.onSpeedClick);
    window.removeEventListener("keydown", this.onKey);
    window.removeEventListener("keyup", this.onKeyUp);
    document.removeEventListener("contextmenu", this.onContextMenu);
    document.removeEventListener("pointerdown", this.onDocPointer);
    this.hud.setOnUsePotion(null);
    this.root.destroy({ children: true });
  }

  private readonly onKey = (ev: KeyboardEvent): void => {
    if (ev.key === "Alt" || ev.code === "AltLeft" || ev.code === "AltRight") {
      ev.preventDefault();
      return;
    }
    const target = ev.target;
    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return;
    if (ev.repeat) return;

    if (ev.code === "Space" || ev.code === "Enter") {
      ev.preventDefault();
      if (!this.started && !this.ended) {
        this.onStartClick();
      } else if (ev.code === "Space") {
        this.onPauseClick();
      }
      return;
    }

    // Нет элемента в DOM - не блокируем (иначе null?.hidden даёт вечный return).
    // Сумка: id="inventory" на внутреннем root, hidden держит .inv-bag-overlay.
    const overlayOpen = (id: string): boolean => {
      const el = document.getElementById(id);
      if (el == null) return false;
      if (id === "inventory") {
        const gate = el.closest(".inv-bag-overlay") ?? el.parentElement ?? el;
        if (!(gate instanceof HTMLElement)) return false;
        return !gate.hidden;
      }
      return !el.hidden;
    };
    if (overlayOpen("character")) return;
    if (overlayOpen("inventory")) return;
    if (overlayOpen("item-generator")) return;
    if (overlayOpen("side-menu")) return;

    if (ev.code === "KeyF") {
      ev.preventDefault();
      this.tryUsePotion("healing_potion");
      return;
    }
    if (ev.code === "KeyG") {
      ev.preventDefault();
      this.tryUsePotion("mana_potion");
      return;
    }

    const slot = (SKILL_HOTKEY_CODES as readonly string[]).indexOf(ev.code);
    if (slot < 0) return;

    const id = this.hero?.abilities[slot];
    if (!id) return;
    ev.preventDefault();
    this.selectAbility(id);
  };

  private readonly onKeyUp = (ev: KeyboardEvent): void => {
    if (ev.key === "Alt" || ev.code === "AltLeft" || ev.code === "AltRight") {
      ev.preventDefault();
    }
  };

  private bindHud(): void {
    this.hud.onStart(this.onStartClick);
    document.getElementById("btn-flee")?.addEventListener("click", this.onFleeClick);
    document.getElementById("btn-pause")?.addEventListener("click", this.onPauseClick);
    document.getElementById("btn-speed")?.addEventListener("click", this.onSpeedClick);
    this.hud.setCanChangeEquipment(() => this.canChangeEquipment());
    this.hud.setOnEquipmentChanged(() => this.onHeroEquipmentChanged());
    this.hud.setOnUsePotion((id) => this.tryUsePotion(id));
    window.addEventListener("keydown", this.onKey);
    window.addEventListener("keyup", this.onKeyUp);
    document.addEventListener("contextmenu", this.onContextMenu);
    document.addEventListener("pointerdown", this.onDocPointer);
  }

  /** Экипировка только до старта, на паузе или после боя. */
  private canChangeEquipment(): boolean {
    return !this.started || this.paused || this.ended;
  }

  private onHeroEquipmentChanged(): void {
    const clamp = clampUnitBeltToEquipment(this.hero);
    if (clamp.overflowLost > 0) {
      this.hud.showToast("Часть зелий потеряна: сумка полна");
    } else if (clamp.overflowReturned > 0) {
      this.hud.showToast("Лишние зелья сняты с пояса в сумку");
    }
    this.syncWeaponFromEquipment();
    this.hud.setHero(this.hero);
    this.refreshPotionBar();
  }

  private potionBarState() {
    return {
      hpCount: this.hero.beltHpPotions,
      manaCount: this.hero.beltManaPotions,
      cdRemaining: this.potionCdRemaining,
      cdDuration: POTION_SHARED_CD,
    };
  }

  private refreshPotionBar(rebuild = false): void {
    if (rebuild) this.hud.renderPotions(this.potionBarState());
    else this.hud.syncPotions(this.potionBarState());
  }

  tryUsePotion(id: PotionId): void {
    if (!this.started || this.paused || this.ended || !this.hero.alive) return;
    if (this.potionCdRemaining > 0) {
      this.hud.showToast("Зелья на перезарядке");
      return;
    }
    if (id === "healing_potion") {
      if (this.hero.beltHpPotions <= 0) {
        this.hud.showToast("Нет зелий здоровья");
        return;
      }
      const maxHp = this.hero.sheet
        ? getStat(this.hero.sheet, "maxHp")
        : this.hero.stats.maxHp;
      const amount = Math.floor(maxHp * POTION_HEAL_PCT);
      const healed = this.hero.heal(amount);
      this.hero.beltHpPotions -= 1;
      if (healed > 0) {
        this.vfx.floatingText(
          this.hero.center.x,
          this.hero.center.y - 24,
          `+${Math.ceil(healed)}`,
          0x6fcf6a,
        );
        this.statsTracker.notePassiveHeal(healed);
      }
    } else {
      if (this.hero.beltManaPotions <= 0) {
        this.hud.showToast("Нет зелий маны");
        return;
      }
      if (!this.hero.sheet) return;
      const maxMana = getStat(this.hero.sheet, "maxMana");
      const before = this.hero.mana;
      const amount = Math.floor(maxMana * POTION_HEAL_PCT);
      this.hero.mana = Math.min(maxMana, this.hero.mana + amount);
      this.hero.beltManaPotions -= 1;
      const gained = this.hero.mana - before;
      this.hero.redraw();
      if (gained > 0) {
        this.vfx.floatingText(
          this.hero.center.x,
          this.hero.center.y - 24,
          `+${Math.ceil(gained)}`,
          0x6aa8e8,
        );
      }
    }
    this.potionCdRemaining = POTION_SHARED_CD;
    this.refreshPotionBar();
  }

  /** Подтянуть kind/reach/КД из реального оружия. Не переписывает item.name. */
  private syncWeaponFromEquipment(): void {
    const w = this.hero.equipment.mainhand?.weapon ?? this.hero.equipment.offhand?.weapon;
    if (w) {
      this.weapon = w.kind;
      this.hero.stats.reach = w.reach;
      this.hero.stats.range = w.range;
      this.hero.stats.autoAttackCd = w.baseCd;
    }
    this.drawWeaponRange();
    if (!this.selectedAbility) this.hud.setHint(this.idleHint());
  }

  /** ПКМ: отмена прицела, подготовки каста или прерывание канала. */
  cancelAbilityTargeting(): void {
    if (this.hero.channel) {
      this.cancelHeroChannelByPlayer();
      return;
    }
    if (this.hero.cast) {
      this.cancelHeroCastByPlayer();
      return;
    }
    if (!this.selectedAbility && !this.pendingCast) return;
    this.selectedAbility = null;
    this.pendingCast = null;
    this.clearAbilityTelegraph();
    this.refreshSkillBar();
    this.hud.setHint(this.idleHint());
  }

  private cancelHeroCastByPlayer(): void {
    if (!this.hero.cast || this.hero.channel) return;
    this.heroPrepUserCancelled = true;
    this.hero.interruptCast();
    const waiter = this.heroCastWaiter;
    this.heroCastWaiter = null;
    waiter?.();
  }

  private cancelHeroChannelByPlayer(): void {
    if (!this.hero.channel) return;
    this.abortHeroChannel(false);
    this.refreshSkillBar();
    this.hud.setHint(this.idleHint());
  }

  /** Возврат маны и сброс КД/GCD при отмене подготовки каста. */
  private refundAbilityPayment(def: AbilityDef, manaPaid: number): void {
    if (manaPaid > 0) {
      const cap = this.hero.sheet ? getStat(this.hero.sheet, "maxMana") : this.hero.mana;
      this.hero.mana = Math.min(cap, this.hero.mana + manaPaid);
      this.hero.redraw();
    }
    this.hero.abilityCd[def.id] = 0;
    this.gcdRemaining = 0;
    this.statsTracker.rollbackAbilityCast(def.id);
    this.refreshSkillBar();
  }

  private equippedWeapon(): WeaponImplicit | undefined {
    return this.hero.equipment.mainhand?.weapon ?? this.hero.equipment.offhand?.weapon;
  }

  private weaponLabel(): string {
    const w = this.equippedWeapon();
    if (w?.typeId && WEAPON_TYPE_BY_ID[w.typeId]) return WEAPON_TYPE_BY_ID[w.typeId].name;
    return WEAPON_LABEL[this.weapon];
  }

  private weaponReach(): number {
    return this.equippedWeapon()?.reach ?? WEAPON_REACH[this.weapon];
  }

  private idleHint(): string {
    const reach = this.weaponReach();
    return `${this.weaponLabel()} достаёт ${reach} ${this.rowsWord(reach)} снизу. Клик по врагу в дальности задаёт цель автоатаки.`;
  }

  private rowsWord(n: number): string {
    if (n === 1) return "ряд";
    return "ряда";
  }

  /** 1 — нижний ряд у героя, 4 — верхний. */
  private distanceOf(row: number): number {
    return GRID_SIZE - row;
  }

  private drawArena(): Container {
    const gridW = GRID_SIZE * PITCH - GAP;
    const gridH = GRID_SIZE * PITCH - GAP;
    const totalH = gridH + STACK_GAP + HERO_SIZE;
    this.gridOrigin = { x: -gridW / 2, y: -totalH / 2 };
    this.heroAnchor = {
      x: 0,
      y: -totalH / 2 + gridH + STACK_GAP + HERO_SIZE / 2,
    };
    this.layoutSummonAnchors();

    const c = new Container();

    const grid = new Graphics();
    for (let col = 0; col < GRID_SIZE; col++) {
      for (let row = 0; row < GRID_SIZE; row++) {
        const x = this.gridOrigin.x + col * PITCH;
        const y = this.gridOrigin.y + row * PITCH;
        this.paintBoardCell(grid, x, y);
      }
    }
    for (let slot = 0; slot < SUMMON_SLOT_COUNT; slot++) {
      const anchor = this.summonAnchors[slot]!;
      this.paintBoardCell(grid, anchor.x - CELL / 2, anchor.y - CELL / 2);
    }
    c.addChild(grid);

    for (let row = 0; row < GRID_SIZE; row++) {
      const label = new Text({
        text: String(this.distanceOf(row)),
        style: {
          fontFamily: "Exo 2, sans-serif",
          fontSize: 13,
          fontWeight: "800",
          fill: 0x7a6840,
        },
      });
      label.anchor.set(1, 0.5);
      label.position.set(
        this.gridOrigin.x - 10,
        this.gridOrigin.y + row * PITCH + CELL / 2,
      );
      c.addChild(label);
    }

    const shadow = new Graphics();
    shadow.ellipse(this.heroAnchor.x, this.heroAnchor.y + 8, HERO_SIZE * 0.42, 18).fill({
      color: 0x000000,
      alpha: 0.35,
    });
    c.addChild(shadow);
    return c;
  }

  /** Ячейка сетки врагов и слотов суммонов - один размер и стиль. */
  private paintBoardCell(gfx: Graphics, x: number, y: number): void {
    gfx.roundRect(x, y, CELL, CELL, 6).fill({ color: 0x141a14, alpha: 0.9 });
    gfx.roundRect(x, y, CELL, CELL, 6).stroke({ color: 0x5a3a3a, width: 1.5, alpha: 0.55 });
  }

  /**
   * Слоты суммонов: CELL×CELL, верх вровень с верхом портрета героя.
   * Внешние края совпадают с краями сетки 4×4 (HERO_SIZE + 2·GAP + 2·CELL = gridW).
   */
  private layoutSummonAnchors(): void {
    const heroHalf = HERO_SIZE / 2;
    const top = this.heroAnchor.y - heroHalf;
    const cy = top + CELL / 2;
    this.summonAnchors[0] = {
      x: this.heroAnchor.x - heroHalf - GAP - CELL / 2,
      y: cy,
    };
    this.summonAnchors[1] = {
      x: this.heroAnchor.x + heroHalf + GAP + CELL / 2,
      y: cy,
    };
  }

  private cellCenter(pos: GridPos): { x: number; y: number } {
    return {
      x: this.gridOrigin.x + pos.col * PITCH + CELL / 2,
      y: this.gridOrigin.y + pos.row * PITCH + CELL / 2,
    };
  }

  /** Центр слота суммона (0 - слева, 1 - справа). */
  summonSlotCenter(slot: SummonSlot): { x: number; y: number } {
    const anchor = this.summonAnchors[slot];
    return anchor ? { x: anchor.x, y: anchor.y } : { x: 0, y: 0 };
  }

  private layout(): void {
    this.commitDrop();
    const w = this.app.screen.width;
    const h = this.app.screen.height;
    this.fitBackground(w, h);
    const gridW = GRID_SIZE * PITCH - GAP;
    const gridH = GRID_SIZE * PITCH - GAP;
    const totalH = gridH + STACK_GAP + HERO_SIZE;
    const portrait = w <= 520 && h > w;
    const phoneLandscape = h <= 450 && w > h && w <= 960;
    const side = portrait ? 4 : phoneLandscape ? 48 : 120;
    const topInset = portrait ? 58 : phoneLandscape ? 36 : 78;
    const portraitBoardShift = portrait ? 26 : 0;
    const bottomInset = portrait
      ? Math.round(Math.min(h * 0.26, 220))
      : phoneLandscape
        ? Math.round(Math.min(h * 0.34, 140))
        : 168;
    const pad = portrait || phoneLandscape ? 6 : 28;
    const scale = Math.min(1, (w - side * 2) / (gridW + pad), (h - topInset - bottomInset) / (totalH + 20));
    this.baseBoardX = w / 2;
    this.baseBoardY = topInset + (h - topInset - bottomInset) / 2 + portraitBoardShift;
    this.board.position.set(this.baseBoardX, this.baseBoardY);
    this.board.scale.set(Math.floor(scale * 100) / 100);
    this.placeAll();
    this.drawWeaponRange();
    this.syncBannerPosition();
  }

  private syncBannerPosition(): void {
    const scale = this.board.scale.x;
    const gridTop = this.baseBoardY + this.gridOrigin.y * scale;
    const w = this.app.screen.width;
    const h = this.app.screen.height;
    const portrait = w <= 520 && h > w;
    const bannerY = portrait ? gridTop - 6 : gridTop - 12;
    this.hud.setBattleBannerPosition(this.baseBoardX, bannerY);
  }

  private syncBattleBanner(): void {
    if (!this.started) {
      this.hud.setBattleBanner("start");
      return;
    }
    if (this.paused && !this.ended) {
      this.hud.setBattleBanner("pause");
      return;
    }
    this.hud.setBattleBanner("hidden");
  }

  /** Cover-скейл фона под размер окна. */
  private fitBackground(w: number, h: number): void {
    const tex = this.background.texture;
    const tw = tex.width || 1;
    const th = tex.height || 1;
    const scale = Math.max(w / tw, h / th);
    this.background.scale.set(scale);
    this.background.position.set(w / 2, h / 2);
  }

  private placeAll(): void {
    for (const u of this.units) {
      if (u === this.hero) {
        u.view.position.set(this.heroAnchor.x, this.heroAnchor.y);
      } else if (u.team === "player") {
        const slot = u.summonSlot;
        if (slot == null) continue;
        const c = this.summonSlotCenter(slot);
        u.view.position.set(c.x, c.y);
      } else if (u.alive) {
        const c = this.cellCenter(u.pos);
        u.view.position.set(c.x, c.y);
      }
    }
  }

  /** Обновить моды героя от глобальных эффектов (тик таймеров вне юнита). */
  syncHeroGlobalEffects(effects: GlobalEffect[]): void {
    if (!this.hero) return;
    this.hero.setMetaCombatMods(combatModsFromGlobalEffects(effects));
    this.hud.setHero(this.hero);
  }

  private spawnCrowd(): void {
    const heroProfile = this.config.hero;
    const init = hydrateCombatUnit(heroProfile);
    init.cardSize = HERO_SIZE;
    this.hero = new Unit(init);
    this.hero.metaCombatMods = combatModsFromGlobalEffects(heroProfile.globalEffects);
    this.hero.rebuildSheetFromEquipment(sheetBaseFromProfile(heroProfile));
    applyProfileVitals(this.hero, heroProfile);
    const w = this.hero.equipment.mainhand?.weapon ?? this.hero.equipment.offhand?.weapon;
    this.weapon = w?.kind ?? "melee";
    this.unitsLayer.addChild(this.hero.view);
    this.units.push(this.hero);
    this.hud.setHero(this.hero);

    this.config.encounter.forEach((spawn, index) => {
      const kind = spawn.kind;
      const elite = spawn.elite === true;
      const boss = kind.boss === true;
      const defense = kind.defense ?? getEnemyDef(kind.id)?.defense;
      const gates = enemyDefenseGates(kind.weapon, defense);
      const u = new Unit({
        id: `${kind.id}-${index}`,
        name: elite ? `Элита: ${kind.name}` : kind.name,
        short: kind.short,
        team: "enemy",
        aspect: kind.aspect,
        pos: { col: spawn.col, row: spawn.row },
        stats: {
          maxHp: spawn.hp,
          atk: spawn.atk,
          autoAttackCd: kind.cd,
          range: kind.reach <= 2 ? "melee" : "ranged",
          reach: kind.reach,
        },
        abilities: kind.abilities ?? [],
        portraitUrl: kind.portraitUrl,
        level: spawn.level,
        elite,
        boss,
        sheet: buildEnemyDefenseSheet(defense),
        blockActive: gates.blockActive,
        parryActive: gates.parryActive,
      });
      this.unitsLayer.addChild(u.view);
      this.units.push(u);
    });
  }

  /** Добровольный выход: без лута, с текущим HP. */
  flee(): void {
    if (this.destroyed || this.completed || this.ended) return;
    if (!this.started) {
      this.hud.showToast("Сначала начни бой");
      return;
    }
    if (!this.hero?.alive) return;
    this.finish("flee");
  }

  private noteKill(u: Unit): void {
    if (u.team !== "enemy" || this.killLogged.has(u.id)) return;
    this.killLogged.add(u.id);
    const kindId = u.id.replace(/-\d+$/, "") || u.id;
    this.killed.push({
      enemyId: u.id,
      kindId,
      level: u.level > 0 ? u.level : 1,
      elite: u.elite,
    });
    this.statsTracker.noteKill(kindId);
    this.config.onEnemyKilled?.(kindId);
    if (u.hasStatus("taint_brand") && this.hero.alive) {
      const healAmt = ABILITIES.taint_brand?.effects?.brandKillHeal ?? 25;
      const healed = this.hero.heal(healAmt);
      if (healed > 0) {
        this.vfx.floatingText(
          this.hero.center.x,
          this.hero.center.y - 24,
          `+${Math.ceil(healed)}`,
          0x6fcf6a,
        );
        this.statsTracker.noteHeroAbilityHeal("taint_brand", healed);
      }
    }
  }

  /** Сразу после смерти (не ждать обвала рядов) - иначе квест-трекер отстаёт до конца боя. */
  private flushEnemyKills(): void {
    for (const u of this.units) {
      if (u.team === "enemy" && !u.alive) this.noteKill(u);
    }
  }

  private cloneGear(): { equipment: EquipmentMap; inventory: ReturnType<typeof cloneInventory> } {
    const equipment: EquipmentMap = {};
    for (const [slot, item] of Object.entries(this.hero.equipment)) {
      if (!item) continue;
      equipment[slot as keyof EquipmentMap] = structuredClone(item);
    }
    return {
      equipment,
      inventory: cloneInventory(this.hero.inventory).map((cell) =>
        cell ? structuredClone(cell) : null,
      ),
    };
  }

  private finish(outcome: BattleResult["outcome"]): void {
    if (this.completed || this.destroyed) return;
    this.completed = true;
    this.ended = true;
    this.applyPause(true);
    for (const u of this.units) {
      if (u.team === "enemy" && !u.alive) this.noteKill(u);
    }
    const gear = this.cloneGear();
    const result: BattleResult = {
      outcome,
      regionId: this.config.region.id,
      locationId: this.config.locationId,
      killed: [...this.killed],
      survivingEnemyCount: this.livingEnemies().length,
      durationSec: this.battleElapsed,
      heroHp: Math.max(0, Math.ceil(this.hero.hp)),
      heroMana: Math.max(0, Math.floor(this.hero.mana)),
      equipment: gear.equipment,
      inventory: gear.inventory,
      beltHpPotions: this.hero.beltHpPotions,
      beltManaPotions: this.hero.beltManaPotions,
      stats: this.statsTracker.finalize(this.battleElapsed),
    };
    this.victoryDelaySec = null;
    if (outcome === "flee") {
      this.hud.showToast("Отступление");
      this.hud.setHint("Герой сбежал. Лут не получен.");
    }
    this.config.onComplete(result);
  }

  private skillBarState(): { selectedAbility: AbilityId | null; gcdRemaining: number; gcdDuration: number } {
    return {
      selectedAbility: this.selectedAbility,
      gcdRemaining: this.gcdRemaining,
      gcdDuration: ABILITY_GCD,
    };
  }

  private refreshSkillBar(rebuild = false): void {
    if (rebuild) this.hud.renderSkills(this.hero, this.skillBarState());
    else this.hud.syncSkills(this.hero, this.skillBarState());
    this.refreshPotionBar(rebuild);
    this.syncCanvasCursor();
  }

  private syncCanvasCursor(): void {
    // Способность с выбором цели/клетки - курсор-мишень.
    this.app.canvas.style.cursor = this.selectedAbility
      ? "var(--cur-target)"
      : "var(--cur-default)";
  }

  selectHero(id: string | null): void {
    if (id !== this.hero.id) return;
    this.selectedAbility = null;
    this.clearAbilityTelegraph();
    this.refreshSkillBar(true);
    this.hud.setHint(this.idleHint());
  }

  selectAbility(id: AbilityId): void {
    if (!this.started) {
      this.hud.showToast("Сначала нажми Старт");
      return;
    }
    if (this.paused) {
      this.hud.showToast("На паузе способности недоступны");
      return;
    }
    if (!this.hero.alive) return;
    if (this.gcdRemaining > 0) {
      this.hud.showToast("Глобальная перезарядка");
      return;
    }
    if ((this.hero.abilityCd[id] ?? 0) > 0) {
      this.hud.showToast("Способность на перезарядке");
      return;
    }
    this.pendingCast = null;
    const def = ABILITIES[id];
    if (!this.canPayMana(def)) {
      this.hud.showToast("Недостаточно маны");
      return;
    }
    if (def.reach <= 0 || def.targetMode === "all_enemies") {
      void this.performCast(def, this.hero, null);
      return;
    }
    this.selectedAbility = id;
    this.refreshSkillBar();
    this.hud.setHint(this.abilityAimHint(def));
    this.drawAbilityTelegraph(def);
  }

  private abilityAimHint(def: AbilityDef): string {
    if (def.targetMode === "zone") {
      return `${def.name}: зона, ряд ${def.reach}. ЛКМ - клетка, ПКМ - отмена.`;
    }
    if (def.targetMode === "cell") {
      return `${def.name}: клетка, ряд ${def.reach}. ЛКМ - клетка (можно пустая), ПКМ - отмена.`;
    }
    return `${def.name}: радиус ${def.reach}. ЛКМ - враг, ПКМ - отмена.`;
  }

  private isGroundTarget(mode: AbilityDef["targetMode"]): boolean {
    return mode === "zone" || mode === "cell" || mode === "enemy_blast" || mode === "cone";
  }

  private onCanvasPointer(ev: PointerEvent): void {
    const { x: localX, y: localY } = this.pointerLocal(ev);
    const hit = this.unitAtLocal(localX, localY);
    if (hit) {
      this.onUnitClick(hit);
      return;
    }
    if (!this.selectedAbility) return;
    if (this.paused) {
      this.hud.showToast("На паузе способности недоступны");
      return;
    }
    const cell = this.cellAtLocal(localX, localY);
    if (!cell) return;
    const def = ABILITIES[this.selectedAbility];
    if (this.distanceOf(cell.row) > def.reach) {
      this.hud.showToast("Клетка вне радиуса");
      return;
    }
    if (this.isGroundTarget(def.targetMode)) {
      if (def.id === "frost_breath" && this.distanceOf(cell.row) !== 1) {
        this.hud.showToast("Только 1-й ряд");
        return;
      }
      if (
        (def.id === "reaction_ring" ||
          def.id === "charged_ring" ||
          def.id === "rift_star" ||
          def.id === "harrying" ||
          def.id === "frost_wreath" ||
          def.id === "ash_ring" ||
          def.id === "twin_hearth" ||
          def.id === "dagger_fan" ||
          def.id === "smoke_screen" ||
          def.id === "static_field" ||
          def.id === "scarlet_arc" ||
          def.id === "hex_field" ||
          def.id === "assault_turret" ||
          def.id === "spring_trap" ||
          def.id === "steel_snare" ||
          def.id === "silent_noose" ||
          def.id === "panic_ring" ||
          def.id === "oblivion_field" ||
          def.id === "halo_ring" ||
          def.id === "gloom_veil") &&
        this.unitAtCell(cell)
      ) {
        this.hud.showToast("Нужна пустая клетка");
        return;
      }
      void this.performCast(def, this.unitAtCell(cell), cell);
      return;
    }
    this.hud.showToast("Нужна цель-враг");
  }

  private onUnitClick(u: Unit): void {
    if (u.team === "player") {
      if (!this.selectedAbility) this.selectHero(u.id);
      else this.hud.showToast("Это способность по врагам");
      return;
    }
    if (this.selectedAbility) {
      if (this.paused) {
        this.hud.showToast("На паузе способности недоступны");
        return;
      }
      const def = ABILITIES[this.selectedAbility];
      if (this.distanceOf(u.pos.row) > def.reach) {
        this.hud.showToast("Цель вне радиуса способности");
        return;
      }
      if (
        def.id === "reaction_ring" ||
        def.id === "charged_ring" ||
        def.id === "rift_star" ||
        def.id === "harrying" ||
        def.id === "ether_breach" ||
        def.id === "lie_halo" ||
        def.id === "frost_wreath" ||
        def.id === "ash_ring" ||
        def.id === "twin_hearth" ||
        def.id === "dagger_fan" ||
        def.id === "smoke_screen" ||
        def.id === "static_field" ||
        def.id === "scarlet_arc" ||
        def.id === "hex_field" ||
        def.id === "assault_turret" ||
        def.id === "spring_trap" ||
        def.id === "steel_snare" ||
        def.id === "silent_noose" ||
        def.id === "panic_ring" ||
        def.id === "oblivion_field" ||
        def.id === "halo_ring" ||
        def.id === "gloom_veil"
      ) {
        this.hud.showToast("Нужна пустая клетка");
        return;
      }
      void this.performCast(def, u, u.pos);
      return;
    }
    if (this.distanceOf(u.pos.row) > this.weaponReach()) {
      this.hud.showToast(`Вне дальности: ${this.weaponLabel().toLowerCase()}`);
      return;
    }
    this.hero.preferredTargetId = u.id;
  }

  private unitAtLocal(x: number, y: number): Unit | null {
    for (let i = this.units.length - 1; i >= 0; i--) {
      const u = this.units[i]!;
      if (!u.alive || !u.view.visible) continue;
      const half = u.cardSize / 2;
      if (Math.abs(u.view.x - x) <= half && Math.abs(u.view.y - y) <= half) return u;
    }
    return null;
  }

  private cellAtLocal(x: number, y: number): GridPos | null {
    const col = Math.floor((x - this.gridOrigin.x) / PITCH);
    const row = Math.floor((y - this.gridOrigin.y) / PITCH);
    if (col < 0 || col >= GRID_SIZE || row < 0 || row >= GRID_SIZE) return null;
    return { col, row };
  }

  private unitAtCell(pos: GridPos): Unit | null {
    return (
      this.units.find((u) => u.team === "enemy" && u.alive && u.pos.col === pos.col && u.pos.row === pos.row) ??
      null
    );
  }

  private cellsInReach(reach: number): GridPos[] {
    const cells: GridPos[] = [];
    for (let row = 0; row < GRID_SIZE; row++) {
      if (this.distanceOf(row) > reach) continue;
      for (let col = 0; col < GRID_SIZE; col++) cells.push({ col, row });
    }
    return cells;
  }

  private drawWeaponRange(): void {
    this.rangeGfx.clear();
  }

  private drawAbilityTelegraph(def: AbilityDef): void {
    this.clearAbilityTelegraph();
    const cells = this.cellsInReach(def.reach);
    this.abilityGfx = this.vfx.highlightCells(
      cells.map((pos) => {
        const c = this.cellCenter(pos);
        return { x: c.x, y: c.y, size: CELL - 8 };
      }),
      TELEGRAPH_REACH,
      { fillAlpha: 0.08, strokeAlpha: 0.32, strokeWidth: 1.5 },
    );
    this.telegraphLayer.addChild(this.abilityGfx);
  }

  private updateAbilityHover(ev: PointerEvent): void {
    if (this.destroyed || !this.selectedAbility || this.paused || this.casting) {
      this.clearHoverTelegraph();
      return;
    }
    const def = ABILITIES[this.selectedAbility];
    if (!this.isGroundTarget(def.targetMode)) {
      this.clearHoverTelegraph();
      return;
    }
    const local = this.pointerLocal(ev);
    const unit = this.unitAtLocal(local.x, local.y);
    let cell: GridPos | null = null;
    if (unit && unit.team === "enemy" && this.distanceOf(unit.pos.row) <= def.reach) {
      cell = { ...unit.pos };
    } else {
      cell = this.cellAtLocal(local.x, local.y);
      if (cell && this.distanceOf(cell.row) > def.reach) cell = null;
    }
    if (!cell) {
      this.clearHoverTelegraph();
      return;
    }
    if (this.hoverCell && this.hoverCell.col === cell.col && this.hoverCell.row === cell.row) return;
    this.drawHoverImpact(def, cell);
  }

  private drawHoverImpact(def: AbilityDef, cell: GridPos): void {
    this.hoverGfx?.destroy();
    this.hoverGfx = null;
    this.hoverCell = cell;
    const hits =
      def.id === "flame_cone"
        ? dragonBreathCells(cell).map((h) => h.pos)
        : def.id === "claw_sweep" || def.id === "stone_rampart" || def.id === "titan_stomp"
          ? (def.id === "stone_rampart" ? stoneRampartCells(cell) : clawSweepCells(cell)).map(
              (h) => h.pos,
            )
          : def.id === "boar_spirit"
            ? boarSpiritColumn(cell.col)
            : def.id === "squall"
              ? squallCells(cell)
              : def.id === "air_veil"
                ? airVeilCells(cell)
                : def.id === "poison_bush" || def.id === "grave_dust"
                  ? (def.id === "grave_dust" ? graveDustCells(cell) : poisonBushCells(cell))
                  : def.id === "grove_totem"
                    ? groveTotemCells(cell)
                    : def.id === "living_palisade" || def.id === "radiant_pillar"
                      ? (def.id === "radiant_pillar"
                          ? radiantPillarCells(cell)
                          : livingPalisadeCells(cell))
                      : def.id === "briar_growth"
                        ? briarGrowthCells(cell)
                        : def.id === "frost_breath"
                    ? frostBreathCells(cell)
                    : def.id === "salt_wedge" || def.id === "skew_breach" || def.id === "fault_line"
                      ? (def.id === "skew_breach"
                          ? skewBreachCells(cell)
                          : def.id === "fault_line"
                            ? faultLineCells(cell)
                            : saltWedgeCells(cell)
                        ).map((h) => h.pos)
                      : def.id === "reaction_ring" ||
                          def.id === "charged_ring" ||
                          def.id === "lie_halo" ||
                          def.id === "frost_wreath" ||
                          def.id === "scarlet_arc"
                        ? (def.id === "charged_ring"
                            ? chargedRingCells(cell)
                            : def.id === "lie_halo"
                              ? lieHaloCells(cell)
                              : def.id === "frost_wreath"
                                ? frostWreathCells(cell)
                                : def.id === "scarlet_arc"
                                  ? scarletArcCells(cell)
                                  : reactionRingCells(cell))
                        : def.id === "charged_fissure"
                          ? chargedFissureCells(cell)
                          : def.id === "rockfall"
                            ? rockfallCells(cell)
                            : def.id === "rift_star"
                              ? riftStarCells(cell)
                              : def.id === "wind_pillar" ||
                                  def.id === "stone_pillar" ||
                                  def.id === "ash_pillar"
                                ? (def.id === "stone_pillar"
                                    ? stonePillarCells(cell)
                                    : def.id === "ash_pillar"
                                      ? ashPillarCells(cell)
                                      : windPillarCells(cell)
                                  ).map((h) => h.pos)
                                : def.id === "harrying"
                                  ? harryingCells(cell)
                                  : def.id === "ether_breach"
                                    ? etherBreachCells(cell)
                                    : def.id === "ash_ring"
                                      ? ashRingCells(cell)
                                      : def.id === "coal_trail" ||
                                          def.id === "skew_hail" ||
                                          def.id === "line_break"
                                        ? (def.id === "skew_hail"
                                            ? skewHailCells(cell)
                                            : coalTrailCells(cell))
                                        : def.id === "twin_hearth" || def.id === "dagger_fan"
                                          ? twinHearthCells(cell)
                                          : def.id === "smoke_screen"
                                            ? ashRingCells(cell)
                                            : def.id === "arc_split"
                                              ? arcSplitCells(cell).map((h) => h.pos)
                                            : def.id === "thunder_pillar"
                                              ? thunderPillarCells(cell).map((h) => h.pos)
                                              : def.id === "static_field"
                                                ? staticFieldCells(cell)
                                                : def.id === "crimson_spray"
                                                  ? crimsonSprayCells(cell).map((h) => h.pos)
                                                  : def.id === "saw_strip"
                                                    ? sawStripCells(cell)
                                                    : def.id === "skew_hex"
                                                      ? skewHexCells(cell).map((h) => h.pos)
                                                      : def.id === "plague_band"
                                                        ? plagueBandCells(cell).map((h) => h.pos)
                                                        : def.id === "hex_field" ||
                                                            def.id === "silent_noose"
                                                          ? (def.id === "silent_noose"
                                                              ? silentNooseCells(cell)
                                                              : hexFieldCells(cell))
                                                          : def.id === "panic_ring"
                                                            ? panicRingCells(cell)
                                                            : def.id === "attention_rift"
                                                              ? attentionRiftCells(cell)
                                                              : def.id === "oblivion_field"
                                                                ? oblivionFieldCells(cell)
                                                                : def.id === "halo_ring"
                                                                  ? haloRingCells(cell).map(
                                                                      (h) => h.pos,
                                                                    )
                                                                  : def.id === "gloom_veil"
                                                                    ? gloomVeilCells(cell)
                                                                    : def.id === "eclipse_wedge"
                                                                      ? eclipseWedgeCells(cell).map(
                                                                          (h) => h.pos,
                                                                        )
                                                                      : def.id === "void_mire"
                                                                        ? voidMireCells(cell)
                                                                        : [cell];
    const centers = hits.map((pos) => {
      const c = this.cellCenter(pos);
      return { x: c.x, y: c.y, size: CELL - 6 };
    });
    this.hoverGfx = this.vfx.highlightCells(centers, TELEGRAPH_IMPACT, {
      fillAlpha: 0.34,
      strokeAlpha: 0.95,
      strokeWidth: 2.5,
    });
    this.telegraphLayer.addChild(this.hoverGfx);
  }

  private clearHoverTelegraph(): void {
    this.hoverGfx?.destroy();
    this.hoverGfx = null;
    this.hoverCell = null;
  }

  private clearAbilityTelegraph(): void {
    this.abilityGfx?.destroy();
    this.abilityGfx = null;
    this.clearHoverTelegraph();
  }

  private async performCast(def: AbilityDef, clicked: Unit | null, cell: GridPos | null): Promise<void> {
    if (this.destroyed || !this.started || this.paused) return;
    if (def.targetMode === "enemy" && (!clicked || clicked.team !== "enemy" || !clicked.alive)) {
      this.hud.showToast("Нужна цель-враг");
      return;
    }
    if (this.isGroundTarget(def.targetMode) && !cell && !clicked) {
      this.hud.showToast("Нужна клетка");
      return;
    }
    if (
      def.id === "reaction_ring" ||
      def.id === "charged_ring" ||
      def.id === "rift_star" ||
      def.id === "harrying" ||
      def.id === "charged_fissure" ||
      def.id === "rockfall" ||
      def.id === "ether_breach" ||
      def.id === "lie_halo" ||
      def.id === "frost_wreath" ||
      def.id === "ash_ring" ||
      def.id === "twin_hearth" ||
      def.id === "dagger_fan" ||
      def.id === "smoke_screen" ||
      def.id === "static_field" ||
      def.id === "scarlet_arc" ||
      def.id === "hex_field" ||
      def.id === "assault_turret" ||
      def.id === "spring_trap" ||
      def.id === "briar_growth" ||
      def.id === "steel_snare" ||
      def.id === "silent_noose" ||
      def.id === "halo_ring" ||
      def.id === "gloom_veil"
    ) {
      const aim = this.aimCell(cell, clicked);
      if (!aim || this.unitAtCell(aim)) {
        this.hud.showToast("Нужна пустая клетка");
        return;
      }
    }
    if (
      (def.id === "wolf_spirit" ||
        def.id === "bone_servant" ||
        def.id === "grove_warden" ||
        def.id === "hunting_hound") &&
      this.firstFreeSummonSlot() == null
    ) {
      this.hud.showToast("Нет свободного слота призыва");
      return;
    }
    if (
      (def.id === "devour_minion" || def.id === "rot_command") &&
      !this.livingAllySummons().length
    ) {
      this.hud.showToast("Нужен прислужник");
      return;
    }
    if (this.casting) {
      // Не глотаем клик во время VFX предыдущего каста — ставим в очередь.
      this.pendingCast = { def, clicked, cell };
      this.selectedAbility = null;
      this.clearAbilityTelegraph();
      this.refreshSkillBar();
      this.hud.setHint(`Ожидание: ${def.name}…`);
      return;
    }
    if (this.gcdRemaining > 0) {
      this.hud.showToast("Глобальная перезарядка");
      return;
    }
    if (!this.canPayMana(def)) {
      this.hud.showToast("Недостаточно маны");
      return;
    }
    const manaPaid = this.abilityManaCost(def);
    this.spendMana(def);
    this.casting = true;
    this.gcdRemaining = ABILITY_GCD;
    this.pendingCast = null;
    this.selectedAbility = null;
    this.clearAbilityTelegraph();
    this.statsTracker.noteAbilityCast(def.id);
    const cdr = this.hero.sheet ? getStat(this.hero.sheet, "cooldownReduction") : 0;
    this.hero.abilityCd[def.id] = abilityCooldown(def.cooldown, cdr);
    this.refreshSkillBar();
    this.hud.setHint(`${def.name}…`);
    let prepCancelled = false;
    try {
      this.heroPrepUserCancelled = false;
      await this.runHeroCastPrep(def);
      if (this.heroPrepUserCancelled) {
        prepCancelled = true;
        this.refundAbilityPayment(def, manaPaid);
        return;
      }
      if (this.destroyed || !this.hero.alive) return;
      this.hud.setHint(`${def.name}…`);
      await this.resolveAbility(def, clicked, cell);
    } finally {
      if (!this.destroyed) {
        this.heroCastWaiter = null;
        this.heroChannelWaiter = null;
        this.heroPrepUserCancelled = false;
        this.hero.interruptCast();
        this.hero.interruptChannel();
        this.channelStrikeContext = null;
        if (!this.hero.hasStatus("vanish")) this.hero.setHidden(false);
        this.hero.view.position.set(this.heroAnchor.x, this.heroAnchor.y);
        this.casting = false;
        this.refreshSkillBar();
        if (prepCancelled) {
          this.hud.setHint(this.idleHint());
        } else {
          this.hud.setHint(this.hero.alive ? "Способность применена" : "Айра пала");
        }
        this.checkEnd();
        this.tryFlushPendingCast();
      }
    }
  }

  private abilityPrepCastTime(def: AbilityDef): number {
    return def.effects?.castTime ?? 0;
  }

  private abilityChannelParams(def: AbilityDef): { stages: number; interval: number; total: number } | null {
    const stages = def.effects?.channelStages ?? 0;
    const interval = def.effects?.channelStageInterval ?? 0;
    if (stages <= 0 || interval <= 0) return null;
    const cs = this.hero.sheet ? getStat(this.hero.sheet, "castSpeed") : 0;
    const intervalScaled = castDuration(interval, cs);
    return { stages, interval: intervalScaled, total: stages * intervalScaled };
  }

  private finishHeroChannel(): void {
    const waiter = this.heroChannelWaiter;
    this.heroChannelWaiter = null;
    waiter?.();
  }

  private abortHeroChannel(show = true): void {
    if (!this.hero.interruptChannel()) return;
    if (show) this.showCastInterrupted(this.hero);
    this.finishHeroChannel();
  }

  /** Канал: полоса истощается, стадии по таймеру боя. */
  private async runHeroChannel(def: AbilityDef): Promise<void> {
    const params = this.abilityChannelParams(def);
    if (!params) return;
    this.hero.beginChannel(def.id, params.total, params.stages, params.interval);
    this.hud.setHint(`Канал: ${def.name}… ПКМ - прервать.`);
    await new Promise<void>((resolve) => {
      this.heroChannelWaiter = () => resolve();
    });
    this.hero.clearChannel();
  }

  private fireChannelStage(def: AbilityDef): void {
    const from = { x: this.heroAnchor.x, y: this.heroAnchor.y };
    const caster = this.hero;
    switch (def.id) {
      case "arcane_missiles": {
        const clicked = this.channelStrikeContext?.clicked;
        if (!clicked?.alive) return;
        const to = { x: clicked.view.x, y: clicked.view.y };
        void this.vfx.arcaneMissile(from, to, () => {
          if (!clicked.alive) return;
          this.dealAbilityDamage(caster, clicked, def.damage, def);
        });
        break;
      }
      case "life_siphon": {
        const clicked = this.channelStrikeContext?.clicked;
        if (!clicked?.alive) return;
        const to = { x: clicked.view.x, y: clicked.view.y };
        const healRatio = def.effects?.lifeSiphonHealRatio ?? 0.5;
        void this.vfx.lifeSiphon(from, to, () => {
          if (!clicked.alive) return;
          const before = clicked.hp;
          this.dealAbilityDamage(caster, clicked, def.damage, def);
          const dealt = Math.max(0, before - clicked.hp);
          const healAmt = Math.ceil(dealt * healRatio);
          if (healAmt > 0 && caster.alive) {
            const healed = caster.heal(healAmt);
            if (healed > 0) {
              this.vfx.floatingText(
                caster.center.x,
                caster.center.y - 24,
                `+${Math.ceil(healed)}`,
                0x6fcf6a,
              );
              this.statsTracker.noteHeroAbilityHeal(def.id, healed);
            }
          }
        });
        break;
      }
      default:
        break;
    }
  }

  /** Подготовка героя: полоса каста, пауза автоатаки. После - resolve как у мгновенной. */
  private async runHeroCastPrep(def: AbilityDef): Promise<void> {
    const base = this.abilityPrepCastTime(def);
    if (base <= 0) return;
    const cs = this.hero.sheet ? getStat(this.hero.sheet, "castSpeed") : 0;
    const duration = castDuration(base, cs);
    this.hero.beginCast(def.id, duration);
    this.hud.setHint(`Подготовка: ${def.name}… ПКМ - отмена.`);
    await new Promise<void>((resolve) => {
      this.heroCastWaiter = () => resolve();
    });
    this.hero.clearCast();
  }

  private tryFlushPendingCast(): void {
    if (this.destroyed || this.casting || this.paused || !this.pendingCast) return;
    if (this.gcdRemaining > 0) return;
    if (!this.hero.alive) {
      this.pendingCast = null;
      return;
    }
    const next = this.pendingCast;
    this.pendingCast = null;
    void this.performCast(next.def, next.clicked, next.cell);
  }

  private async resolveAbility(def: AbilityDef, clicked: Unit | null, cell: GridPos | null): Promise<void> {
    const caster = this.hero;
    const from = { x: this.heroAnchor.x, y: this.heroAnchor.y };
    caster.flash(ASPECT_COLOR[def.aspect]);

    switch (def.id) {
      case "ice_arrow": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const to = this.cellCenter(aim);
        const slowDur = def.effects?.slowDuration ?? 3;
        const slowPot = def.effects?.slowPotency ?? attackSpeedReduceToSlowPotency(0.35);
        await this.vfx.iceArrow(from, to, () => {
          const hit = this.occupantAtImpact(aim, to);
          if (!hit) return;
          this.dealAbilityDamage(caster, hit, def.damage, def);
          hit.addStatus({ id: "slow", kind: "slow", remaining: slowDur, potency: slowPot });
        });
        break;
      }
      case "ice_shield": {
        // Щит сразу: VFX только визуал (как sever_artery), иначе ~2 с без поглощения.
        const shieldAmt = def.effects?.shieldAmount ?? 55;
        const shieldDur = def.effects?.shieldDuration ?? 6;
        caster.addStatus({
          id: "shield",
          kind: "shield",
          remaining: shieldDur,
          potency: shieldAmt,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "ЩИТ", 0x7ec8e8);
        await this.vfx.iceShieldAura(
          caster.center.x,
          caster.center.y,
          caster.cardSize * 0.58,
        );
        break;
      }
      case "fireball": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const to = this.cellCenter(aim);
        const burnDur = def.effects?.burnDuration ?? 4;
        const burnPot = this.scaleDotPotency(caster, def.aspect, def.effects?.burnPerSec ?? 8);
        await this.vfx.fireball(from, to, [to], () => {
          const hit = this.occupantAtImpact(aim, to);
          if (!hit) return;
          this.dealAbilityDamage(caster, hit, def.damage, def);
          hit.addStatus({
            id: "burn",
            kind: "burn",
            remaining: burnDur,
            potency: burnPot,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(hit.center.x, hit.center.y - 20, "ГОРЕНИЕ", 0xff7a3d);
        });
        break;
      }
      case "flame_cone": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const hits = dragonBreathCells(aim);
        const centers = hits.map((h) => this.cellCenter(h.pos));
        const secondaryRatio = def.effects?.zoneSecondaryRatio ?? 0.55;
        await this.vfx.flameCone(from, centers, CELL);
        for (const hit of hits) {
          const u = this.unitAtCell(hit.pos);
          if (!u) continue;
          this.dealAbilityDamage(caster, u, hit.full ? def.damage : def.damage * secondaryRatio, def);
        }
        break;
      }
      case "flame_carapace": {
        const shieldAmt = def.effects?.shieldAmount ?? 58;
        const shieldDur = def.effects?.shieldDuration ?? 6;
        const hideDur = def.effects?.damageTakenReduceDuration ?? 6;
        const hideMult = def.effects?.damageTakenReduceMult ?? 0.85;
        caster.addStatus({
          id: "shield",
          kind: "shield",
          remaining: shieldDur,
          potency: shieldAmt,
          sourceAbilityId: def.id,
        });
        caster.addStatus({
          id: "flame_carapace",
          kind: "flame_carapace",
          remaining: hideDur,
          potency: hideMult,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "ПАНЦИРЬ", ASPECT_COLOR.fire);
        await this.vfx.flameCarapace(caster.center.x, caster.center.y, caster.cardSize * 0.58);
        break;
      }
      case "heat_brand": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const brandDur = def.effects?.heatBrandDuration ?? 6;
        await this.vfx.heatBrand(from, to, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          clicked.addStatus({
            id: "heat_brand",
            kind: "heat_brand",
            remaining: brandDur,
            potency: 1,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(clicked.center.x, clicked.center.y - 20, "КЛЕЙМО", ASPECT_COLOR.fire);
        });
        break;
      }
      case "heat_rupture": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const branded = clicked.hasStatus("heat_brand");
        const markedDmg = def.effects?.heatBrandMarkedDamage ?? 48;
        const baseBurn = this.scaleDotPotency(caster, def.aspect, def.effects?.burnPerSec ?? 6);
        const markedBurn = this.scaleDotPotency(
          caster,
          def.aspect,
          def.effects?.heatBrandBurnPerSec ?? 10,
        );
        const baseBurnDur = def.effects?.burnDuration ?? 3;
        const markedBurnDur = def.effects?.heatBrandBurnDuration ?? 3;
        await this.vfx.heatRupture(from, to, branded, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          const stillBranded = clicked.hasStatus("heat_brand");
          const dmg = stillBranded ? markedDmg : def.damage;
          this.dealAbilityDamage(caster, clicked, dmg, def);
          clicked.addStatus({
            id: "burn",
            kind: "burn",
            remaining: stillBranded ? markedBurnDur : baseBurnDur,
            potency: stillBranded ? markedBurn : baseBurn,
            sourceAbilityId: def.id,
          });
          if (stillBranded) {
            clicked.clearStatus("heat_brand");
            this.vfx.floatingText(clicked.center.x, clicked.center.y - 28, "СРЫВ", ASPECT_COLOR.fire);
          } else {
            this.vfx.floatingText(clicked.center.x, clicked.center.y - 20, "ГОРЕНИЕ", ASPECT_COLOR.fire);
          }
        });
        break;
      }
      case "coal_trail": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const hits = coalTrailCells(aim);
        const centers = hits.map((pos) => this.cellCenter(pos));
        await this.vfx.coalTrail(centers, CELL, () => {
          for (const pos of hits) {
            const u = this.unitAtCell(pos);
            if (u) this.dealAbilityDamage(caster, u, def.damage, def);
            this.spawnCoalTrailField(pos, def);
          }
        });
        break;
      }
      case "ash_ring": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        if (this.unitAtCell(aim)) {
          this.hud.showToast("Нужна пустая клетка");
          return;
        }
        this.spawnAshRing(aim, def);
        const ring = ashRingCells(aim).map((pos) => this.cellCenter(pos));
        await this.vfx.ashRingArm(this.cellCenter(aim), ring, CELL);
        break;
      }
      case "hellish_heat": {
        const bonus = def.effects?.hellishHeatBonusDamage ?? 8;
        const burnDur = def.effects?.burnDuration ?? 4;
        const burnPot = this.scaleDotPotency(caster, def.aspect, def.effects?.burnPerSec ?? 8);
        const enemies = this.livingEnemies();
        const centers = enemies.map((u) => ({ ...u.center }));
        await this.vfx.hellishHeat(from, centers, () => {
          for (const u of this.livingEnemies()) {
            const burning = u.hasStatus("burn");
            let dmg = def.damage;
            if (burning) dmg += bonus;
            this.dealAbilityDamage(caster, u, dmg, def);
            if (burning) {
              u.addStatus({
                id: "burn",
                kind: "burn",
                remaining: burnDur,
                potency: burnPot,
                sourceAbilityId: def.id,
              });
              this.vfx.floatingText(u.center.x, u.center.y - 28, "ЗНОЙ", ASPECT_COLOR.fire);
            }
          }
        });
        break;
      }
      case "twin_hearth": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        if (this.unitAtCell(aim)) {
          this.hud.showToast("Нужна пустая клетка");
          return;
        }
        const hits = twinHearthCells(aim);
        const centers = hits.map((pos) => this.cellCenter(pos));
        await this.vfx.twinHearth(this.cellCenter(aim), centers, CELL, () => {
          for (const pos of hits) {
            const u = this.unitAtCell(pos);
            if (!u) continue;
            this.dealAbilityDamage(caster, u, def.damage, def);
          }
        });
        break;
      }
      case "heat_fall": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        this.spawnHeatFall(aim, def);
        await this.vfx.heatFallArm(this.cellCenter(aim), CELL);
        break;
      }
      case "hammer_throw": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const to = this.cellCenter(aim);
        const home = { ...from };
        const stunDur = def.effects?.stunDuration ?? 2.2;
        await this.vfx.hammerThrow(
          from,
          to,
          (t) => {
            caster.view.x = home.x + (to.x - home.x) * 0.2 * t;
            caster.view.y = home.y + (to.y - home.y) * 0.2 * t;
          },
          () => {
            const hit = this.occupantAtImpact(aim, to);
            if (!hit) return;
            this.dealAbilityDamage(caster, hit, def.damage, def);
            hit.addStatus({ id: "stun", kind: "stun", remaining: stunDur, potency: 1 });
            this.vfx.floatingText(hit.center.x, hit.center.y - 24, "ОГЛУШЕНИЕ", 0xc9b896);
          },
        );
        caster.view.position.set(home.x, home.y);
        break;
      }
      case "dawn_barrier": {
        const shieldAmt = def.effects?.shieldAmount ?? 62;
        const shieldDur = def.effects?.shieldDuration ?? 6;
        caster.addStatus({
          id: "shield",
          kind: "shield",
          remaining: shieldDur,
          potency: shieldAmt,
          sourceAbilityId: def.id,
        });
        const cleansed = caster.clearFirstDebuff({ includeDot: true });
        this.vfx.floatingText(
          caster.center.x,
          caster.center.y - 20,
          cleansed ? "РАССВЕТ" : "ЩИТ",
          ASPECT_COLOR.light,
        );
        await this.vfx.dawnBarrier(caster.center.x, caster.center.y, caster.cardSize * 0.58);
        break;
      }
      case "sanctifying_ray": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const bonus = def.effects?.anyDebuffBonus ?? 20;
        await this.vfx.sanctifyingRay(from, to, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          let dmg = def.damage;
          if (clicked.hasAnyDebuff({ includeDot: true })) dmg += bonus;
          this.dealAbilityDamage(caster, clicked, dmg, def);
          this.vfx.floatingText(clicked.center.x, clicked.center.y - 20, "ЛУЧ", ASPECT_COLOR.light);
        });
        break;
      }
      case "halo_ring": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        if (this.unitAtCell(aim)) {
          this.hud.showToast("Нужна пустая клетка");
          return;
        }
        const hits = haloRingCells(aim);
        const centers = hits.map((h) => this.cellCenter(h.pos));
        const blindDur = def.effects?.blindDuration ?? 3;
        const blindPot = def.effects?.blindPotency ?? 0.3;
        const secondary = def.effects?.haloRingSecondaryDamage ?? 24;
        await this.vfx.haloRing(this.cellCenter(aim), centers, CELL, () => {
          for (const hit of hits) {
            const u = this.unitAtCell(hit.pos);
            if (!u) continue;
            this.dealAbilityDamage(caster, u, hit.full ? def.damage : secondary, def);
            u.addStatus({
              id: "blind",
              kind: "blind",
              remaining: blindDur,
              potency: blindPot,
              sourceAbilityId: def.id,
            });
            this.vfx.floatingText(u.center.x, u.center.y - 20, "СИЯНИЕ", ASPECT_COLOR.light);
          }
        });
        break;
      }
      case "solar_requiem": {
        const enemies = this.livingEnemies();
        const centers = enemies.map((u) => ({ ...u.center }));
        const blindDur = def.effects?.blindDuration ?? 3;
        const blindPot = def.effects?.blindPotency ?? 0.35;
        await this.vfx.solarRequiem(from, centers, () => {
          for (const u of this.livingEnemies()) {
            this.dealAbilityDamage(caster, u, def.damage, def);
            u.addStatus({
              id: "blind",
              kind: "blind",
              remaining: blindDur,
              potency: blindPot,
              sourceAbilityId: def.id,
            });
            this.vfx.floatingText(u.center.x, u.center.y - 20, "РЕКВИЕМ", ASPECT_COLOR.light);
          }
        });
        break;
      }
      case "judgment_seal": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const sealDur = def.effects?.judgmentSealDuration ?? 6;
        await this.vfx.judgmentSeal(from, to, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          clicked.addStatus({
            id: "judgment_seal",
            kind: "judgment_seal",
            remaining: sealDur,
            potency: 1,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(clicked.center.x, clicked.center.y - 20, "ПЕЧАТЬ", ASPECT_COLOR.light);
        });
        break;
      }
      case "healing_light": {
        const healAmt = def.effects?.healAmount ?? 52;
        const healed = caster.heal(healAmt);
        if (healed > 0) {
          this.vfx.floatingText(
            caster.center.x,
            caster.center.y - 28,
            `+${Math.ceil(healed)}`,
            0x6fcf6a,
          );
          this.statsTracker.noteHeroAbilityHeal(def.id, healed);
        }
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "СВЕТ", ASPECT_COLOR.light);
        await this.vfx.healingLight(caster.center.x, caster.center.y, caster.cardSize * 0.7);
        break;
      }
      case "radiant_pillar": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const hits = radiantPillarCells(aim);
        const centers = hits.map((pos) => this.cellCenter(pos));
        const blindDur = def.effects?.blindDuration ?? 3;
        const blindPot = def.effects?.blindPotency ?? 0.3;
        await this.vfx.radiantPillar(centers, CELL, () => {
          for (const pos of hits) {
            const u = this.unitAtCell(pos);
            if (!u) continue;
            this.dealAbilityDamage(caster, u, def.damage, def);
            u.addStatus({
              id: "blind",
              kind: "blind",
              remaining: blindDur,
              potency: blindPot,
              sourceAbilityId: def.id,
            });
            this.vfx.floatingText(u.center.x, u.center.y - 20, "СТОЛБ", ASPECT_COLOR.light);
          }
        });
        break;
      }
      case "blight_smite": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const bonus = def.effects?.aspectSmiteBonus ?? 22;
        const empowered =
          clicked.aspect === "necromancy" || clicked.aspect === "dark";
        await this.vfx.blightSmite(from, to, empowered, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          let dmg = def.damage;
          if (clicked.aspect === "necromancy" || clicked.aspect === "dark") dmg += bonus;
          this.dealAbilityDamage(caster, clicked, dmg, def);
          this.vfx.floatingText(
            clicked.center.x,
            clicked.center.y - 20,
            empowered ? "КАРА" : "УДАР",
            ASPECT_COLOR.light,
          );
        });
        break;
      }
      case "martyr_oath": {
        const regenPerSec = def.effects?.regenPerSec ?? 12;
        const regenDur = def.effects?.regenDuration ?? 5;
        const vulnDur = def.effects?.damageTakenAmpDuration ?? 5;
        const vulnPot = def.effects?.damageTakenAmpPotency ?? 0.15;
        caster.addStatus({
          id: "regen",
          kind: "regen",
          remaining: regenDur,
          potency: regenPerSec,
          sourceAbilityId: def.id,
        });
        caster.addStatus({
          id: "exposed",
          kind: "exposed",
          remaining: vulnDur,
          potency: vulnPot,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "КЛЯТВА", ASPECT_COLOR.light);
        await this.vfx.martyrOath(caster.center.x, caster.center.y, caster.cardSize * 0.65);
        break;
      }
      case "titan_might": {
        const buffDur = def.effects?.atkBuffDuration ?? 5;
        const buffPot = def.effects?.atkBuffPotency ?? 0.35;
        caster.addStatus({
          id: "atk_buff",
          kind: "atk_buff",
          remaining: buffDur,
          potency: buffPot,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "СИЛА", 0xc9b896);
        await this.vfx.titanMight(from, [caster.center]);
        break;
      }
      case "demoralizing_shout": {
        const debuffDur = def.effects?.atkDebuffDuration ?? 5;
        const debuffMult = def.effects?.atkDebuffMult ?? 0.7;
        for (const u of this.livingEnemies()) {
          u.addStatus({
            id: "atk_debuff",
            kind: "atk_debuff",
            remaining: debuffDur,
            potency: debuffMult,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(u.center.x, u.center.y - 20, "СТРАХ", 0xc9b896);
        }
        void this.vfx.ring(caster.center.x, caster.center.y, ASPECT_COLOR.might, caster.cardSize * 1.1, 0.45);
        break;
      }
      case "crushing_blow": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const home = { ...from };
        const stunDur = def.effects?.stunDuration ?? 1.8;
        await this.vfx.crushingBlow(
          from,
          to,
          (t) => {
            caster.view.x = home.x + (to.x - home.x) * 0.2 * t;
            caster.view.y = home.y + (to.y - home.y) * 0.2 * t;
          },
          () => {
            if (!this.sameEnemyOnCell(clicked, aim, to)) return;
            this.dealAbilityDamage(caster, clicked, def.damage, def);
            if (!clicked.alive) return;
            clicked.addStatus({
              id: "stun",
              kind: "stun",
              remaining: stunDur,
              potency: 1,
              sourceAbilityId: def.id,
            });
            this.vfx.floatingText(clicked.center.x, clicked.center.y - 24, "ОГЛУШЕНИЕ", 0xc9b896);
          },
        );
        caster.view.position.set(home.x, home.y);
        break;
      }
      case "shoulder_charge": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        await this.vfx.shoulderCharge(from, to, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          this.dealAbilityDamage(caster, clicked, def.damage, def);
          this.tryPullTowardHero(clicked);
        });
        break;
      }
      case "titan_stomp": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const hits = clawSweepCells(aim);
        const centers = hits.map((h) => this.cellCenter(h.pos));
        const secondaryRatio = def.effects?.zoneSecondaryRatio ?? 0.75;
        const stunDur = def.effects?.stunDuration ?? 1.2;
        await this.vfx.titanStomp(from, centers, CELL, () => {
          for (const hit of hits) {
            const u = this.unitAtCell(hit.pos);
            if (!u) continue;
            this.dealAbilityDamage(
              caster,
              u,
              hit.full ? def.damage : def.damage * secondaryRatio,
              def,
            );
            if (hit.full && u.alive) {
              u.addStatus({
                id: "stun",
                kind: "stun",
                remaining: stunDur,
                potency: 1,
                sourceAbilityId: def.id,
              });
              this.vfx.floatingText(u.center.x, u.center.y - 24, "ОГЛУШЕНИЕ", 0xc9b896);
            }
          }
        });
        break;
      }
      case "wound_suppress": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const reduceDur = def.effects?.healReduceDuration ?? 6;
        const reducePot = def.effects?.healReducePotency ?? 0.5;
        await this.vfx.woundSuppress(from, to, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          this.dealAbilityDamage(caster, clicked, def.damage, def);
          if (!clicked.alive) return;
          clicked.addStatus({
            id: "wound_suppress",
            kind: "wound_suppress",
            remaining: reduceDur,
            potency: reducePot,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(clicked.center.x, clicked.center.y - 20, "РАНЫ", 0xc9b896);
        });
        break;
      }
      case "iron_bastion": {
        const hideDur = def.effects?.damageTakenReduceDuration ?? 6;
        const hideMult = def.effects?.damageTakenReduceMult ?? 0.75;
        caster.addStatus({
          id: "iron_bastion",
          kind: "iron_bastion",
          remaining: hideDur,
          potency: hideMult,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "БАСТИОН", 0xc9b896);
        await this.vfx.ironBastion(caster.center.x, caster.center.y, caster.cardSize * 0.58);
        break;
      }
      case "steel_mirror": {
        const mirrorDur = def.effects?.steelMirrorDuration ?? 6;
        caster.addStatus({
          id: "steel_mirror",
          kind: "steel_mirror",
          remaining: mirrorDur,
          potency: def.effects?.steelMirrorMitigate ?? 0.4,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "ЗЕРКАЛО", 0xc9b896);
        await this.vfx.steelMirror(caster.center.x, caster.center.y, caster.cardSize * 0.58);
        break;
      }
      case "stunning_roar": {
        const stunDur = def.effects?.stunDuration ?? 1.2;
        const enemies = this.livingEnemies();
        const centers = enemies.map((u) => ({ ...u.center }));
        await this.vfx.stunningRoar(from, centers, () => {
          for (const u of this.livingEnemies()) {
            this.dealAbilityDamage(caster, u, def.damage, def);
            u.addStatus({
              id: "stun",
              kind: "stun",
              remaining: stunDur,
              potency: 1,
              sourceAbilityId: def.id,
            });
            this.vfx.floatingText(u.center.x, u.center.y - 20, "РЁВ", 0xc9b896);
          }
        });
        break;
      }
      case "line_break": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const hits = coalTrailCells(aim);
        const centers = hits.map((pos) => this.cellCenter(pos));
        const slowDur = def.effects?.slowDuration ?? 3;
        const slowPot = def.effects?.slowPotency ?? attackSpeedReduceToSlowPotency(0.25);
        await this.vfx.lineBreak(centers, CELL, () => {
          for (const pos of hits) {
            const u = this.unitAtCell(pos);
            if (!u) continue;
            this.dealAbilityDamage(caster, u, def.damage, def);
            u.addStatus({
              id: "slow",
              kind: "slow",
              remaining: slowDur,
              potency: slowPot,
              sourceAbilityId: def.id,
            });
            this.vfx.floatingText(u.center.x, u.center.y - 20, "РАСКОЛ", 0xc9b896);
          }
        });
        break;
      }
      case "sever_artery": {
        if (!clicked || !clicked.alive) return;
        // Мгновенно: урон и кровотечение в кадр каста, VFX только визуал.
        const bleedDur = def.effects?.bleedDuration ?? 5;
        const bleedPot = this.scaleDotPotency(caster, def.aspect, def.effects?.bleedPerSec ?? 12);
        this.dealAbilityDamage(caster, clicked, def.damage, def);
        clicked.addStatus({
          id: "bleed",
          kind: "bleed",
          remaining: bleedDur,
          potency: bleedPot,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(clicked.center.x, clicked.center.y - 20, "КРОВОТЕЧЕНИЕ", 0xc45a4a);
        await this.vfx.severArtery(clicked.center.x, clicked.center.y);
        break;
      }
      case "shadow_strike": {
        if (!clicked) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        caster.addStatus({
          id: "invuln",
          kind: "invuln",
          remaining: 99,
          potency: 1,
          sourceAbilityId: def.id,
        });
        caster.setHidden(true);
        try {
          await this.vfx.shadowDash(from, to, () => {
            if (!this.sameEnemyOnCell(clicked, aim, to)) return;
            this.dealAbilityDamage(caster, clicked, def.damage, def);
          });
        } finally {
          caster.clearStatus("invuln");
          if (!caster.hasStatus("vanish")) caster.setHidden(false);
          caster.view.position.set(from.x, from.y);
        }
        break;
      }
      case "shadow_mark": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const markDur = def.effects?.shadowMarkDuration ?? 6;
        await this.vfx.shadowMark(from, to, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          clicked.addStatus({
            id: "shadow_mark",
            kind: "shadow_mark",
            remaining: markDur,
            potency: 1,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(clicked.center.x, clicked.center.y - 20, "МЕТКА", ASPECT_COLOR.stealth);
        });
        break;
      }
      case "backstab": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const marked = clicked.hasStatus("shadow_mark");
        const markedDmg = def.effects?.shadowMarkMarkedDamage ?? 58;
        await this.vfx.backstab(from, to, marked, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          const stillMarked = clicked.hasStatus("shadow_mark");
          const dmg = stillMarked ? markedDmg : def.damage;
          this.dealAbilityDamage(caster, clicked, dmg, def, { forceCrit: stillMarked });
          if (stillMarked) {
            clicked.clearStatus("shadow_mark");
            this.vfx.floatingText(clicked.center.x, clicked.center.y - 28, "В СПИНУ", ASPECT_COLOR.stealth);
          }
        });
        break;
      }
      case "vanish": {
        const hideDur = def.effects?.vanishDuration ?? 2.5;
        const ampDur = def.effects?.shadowAmpDuration ?? 12;
        const ampPot = def.effects?.shadowAmpPotency ?? 0.4;
        caster.addStatus({
          id: "vanish",
          kind: "vanish",
          remaining: hideDur,
          potency: 1,
          sourceAbilityId: def.id,
        });
        caster.addStatus({
          id: "shadow_amp",
          kind: "shadow_amp",
          remaining: ampDur,
          potency: ampPot,
          sourceAbilityId: def.id,
        });
        caster.setHidden(true);
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "ТЕНЬ", ASPECT_COLOR.stealth);
        await this.vfx.vanish(caster.center.x, caster.center.y, caster.cardSize * 0.62);
        break;
      }
      case "silent_blade": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const silenceDur = def.effects?.silenceDuration ?? 2.5;
        const markBonus = def.effects?.silentBladeMarkBonus ?? 10;
        await this.vfx.silentBlade(from, to, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          let dmg = def.damage;
          if (clicked.hasStatus("shadow_mark")) dmg += markBonus;
          this.dealAbilityDamage(caster, clicked, dmg, def);
          clicked.addStatus({
            id: "silence",
            kind: "silence",
            remaining: silenceDur,
            potency: 1,
            sourceAbilityId: def.id,
          });
          this.interruptUnitCast(clicked);
          this.vfx.floatingText(clicked.center.x, clicked.center.y - 20, "МОЛЧАНИЕ", ASPECT_COLOR.stealth);
        });
        break;
      }
      case "shadow_veil": {
        const dur = def.effects?.shadowVeilDuration ?? 5;
        const pot = def.effects?.shadowVeilEvasionBonus ?? 0.35;
        caster.addStatus({
          id: "shadow_veil",
          kind: "shadow_veil",
          remaining: dur,
          potency: pot,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "ЗАВЕСА", ASPECT_COLOR.stealth);
        await this.vfx.shadowVeil(caster.center.x, caster.center.y, caster.cardSize * 0.62);
        break;
      }
      case "dagger_fan": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        if (this.unitAtCell(aim)) {
          this.hud.showToast("Нужна пустая клетка");
          return;
        }
        const hits = twinHearthCells(aim);
        const centers = hits.map((pos) => this.cellCenter(pos));
        const markBonus = def.effects?.daggerFanMarkBonus ?? 8;
        await this.vfx.daggerFan(this.cellCenter(aim), centers, CELL, () => {
          for (const pos of hits) {
            const u = this.unitAtCell(pos);
            if (!u) continue;
            let dmg = def.damage;
            if (u.hasStatus("shadow_mark")) dmg += markBonus;
            this.dealAbilityDamage(caster, u, dmg, def);
          }
        });
        break;
      }
      case "smoke_screen": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        if (this.unitAtCell(aim)) {
          this.hud.showToast("Нужна пустая клетка");
          return;
        }
        const hits = ashRingCells(aim);
        const centers = hits.map((pos) => this.cellCenter(pos));
        const blindDur = def.effects?.blindDuration ?? 4;
        const blindPot = def.effects?.blindPotency ?? 0.35;
        await this.vfx.smokeScreen(this.cellCenter(aim), centers, CELL, () => {
          for (const pos of hits) {
            const u = this.unitAtCell(pos);
            if (!u) continue;
            u.addStatus({
              id: "blind",
              kind: "blind",
              remaining: blindDur,
              potency: blindPot,
              sourceAbilityId: def.id,
            });
            this.vfx.floatingText(u.center.x, u.center.y - 20, "ДЫМ", ASPECT_COLOR.stealth);
          }
        });
        break;
      }
      case "blade_whisper": {
        const slowDur = def.effects?.slowDuration ?? 3;
        const slowPot = def.effects?.slowPotency ?? attackSpeedReduceToSlowPotency(0.25);
        const enemies = this.livingEnemies();
        const centers = enemies.map((u) => ({ ...u.center }));
        await this.vfx.bladeWhisper(from, centers, () => {
          for (const u of this.livingEnemies()) {
            this.dealAbilityDamage(caster, u, def.damage, def);
            u.addStatus({
              id: "slow",
              kind: "slow",
              remaining: slowDur,
              potency: slowPot,
              sourceAbilityId: def.id,
            });
            this.vfx.floatingText(u.center.x, u.center.y - 20, "ШЁПОТ", ASPECT_COLOR.stealth);
          }
        });
        break;
      }
      case "wind_gust": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const target = clicked;
        const to = this.cellCenter(aim);
        await this.vfx.projectile(from, to, ASPECT_COLOR.air, {
          size: 12,
          trail: true,
          arc: 18,
          duration: 0.32,
          // Попадание в том же кадре, до сдвига ряда. Иначе снаряд и промахивается, и отбрасывает.
          onArrive: () => {
            if (this.destroyed) return;
            if (!this.sameEnemyOnCell(target, aim, to)) return;
            this.dealAbilityDamage(caster, target, def.damage, def);
            this.tryKnockbackAway(target);
          },
        });
        break;
      }
      case "wind_speed": {
        const hasteMult = def.effects?.hasteIntervalMult ?? attackSpeedIncreaseToHasteMult(0.25);
        const hasteDur = def.effects?.hasteDuration ?? 5;
        caster.addStatus({
          id: "haste",
          kind: "haste",
          remaining: hasteDur,
          potency: hasteMult,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "ВЕТЕР", 0xa8c8dc);
        void this.vfx.ring(caster.center.x, caster.center.y, ASPECT_COLOR.air, caster.cardSize * 0.7, 0.4);
        break;
      }
      case "squall": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const hits = squallCells(aim);
        const centers = hits.map((pos) => this.cellCenter(pos));
        await this.vfx.flashCircle(this.cellCenter(aim).x, this.cellCenter(aim).y, ASPECT_COLOR.air, CELL * 0.55, 0.28);
        for (const c of centers) {
          void this.vfx.ring(c.x, c.y, ASPECT_COLOR.air, CELL * 0.42, 0.35);
        }
        for (const pos of hits) {
          const u = this.unitAtCell(pos);
          if (!u) continue;
          this.dealAbilityDamage(caster, u, def.damage, def);
        }
        break;
      }
      case "dust_veil": {
        await this.vfx.ring(caster.center.x, caster.center.y, ASPECT_COLOR.air, caster.cardSize * 1.2, 0.5);
        const slowDur = def.effects?.slowDuration ?? 4;
        const slowPot = def.effects?.slowPotency ?? attackSpeedReduceToSlowPotency(0.3);
        for (const u of this.livingEnemies()) {
          u.addStatus({ id: "slow", kind: "slow", remaining: slowDur, potency: slowPot });
          this.vfx.floatingText(u.center.x, u.center.y - 20, "ПЫЛЬ", 0xa8c8dc);
        }
        break;
      }
      case "air_veil": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const hits = airVeilCells(aim);
        const centers = hits.map((pos) => this.cellCenter(pos));
        const slowDur = def.effects?.slowDuration ?? 5;
        const slowPot = def.effects?.slowPotency ?? attackSpeedReduceToSlowPotency(0.35);
        await this.vfx.airVeil(centers, CELL);
        for (const pos of hits) {
          const u = this.unitAtCell(pos);
          if (!u) continue;
          u.addStatus({
            id: "slow",
            kind: "slow",
            remaining: slowDur,
            potency: slowPot,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(u.center.x, u.center.y - 20, "ЗАВЕСА", ASPECT_COLOR.air);
        }
        break;
      }
      case "wind_cloak": {
        const dur = def.effects?.windCloakDuration ?? 6;
        caster.addStatus({
          id: "wind_cloak",
          kind: "wind_cloak",
          remaining: dur,
          potency: 1,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "ПЛАЩ", ASPECT_COLOR.air);
        await this.vfx.windCloak(caster.center.x, caster.center.y, caster.cardSize * 0.62);
        break;
      }
      case "wind_pillar": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const hits = windPillarCells(aim);
        const centers = hits.map((h) => ({
          x: this.cellCenter(h.pos).x,
          y: this.cellCenter(h.pos).y,
          full: h.full,
        }));
        const secondaryRatio = def.effects?.zoneSecondaryRatio ?? 24 / 36;
        await this.vfx.windPillar(centers, CELL);
        for (const hit of hits) {
          const u = this.unitAtCell(hit.pos);
          if (!u) continue;
          this.dealAbilityDamage(
            caster,
            u,
            hit.full ? def.damage : def.damage * secondaryRatio,
            def,
          );
        }
        break;
      }
      case "wind_draw": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        await this.vfx.windDraw(from, to, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          this.dealAbilityDamage(caster, clicked, def.damage, def);
          this.tryPullTowardHero(clicked);
        });
        break;
      }
      case "dust_storm": {
        const slowDur = def.effects?.slowDuration ?? 3;
        const slowPot = def.effects?.slowPotency ?? attackSpeedReduceToSlowPotency(0.3);
        const targets = this.livingEnemies();
        for (const u of targets) {
          this.dealAbilityDamage(caster, u, def.damage, def);
          u.addStatus({
            id: "slow",
            kind: "slow",
            remaining: slowDur,
            potency: slowPot,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(u.center.x, u.center.y - 20, "БУРЯ", ASPECT_COLOR.air);
        }
        await this.vfx.dustStorm(
          from,
          targets.map((u) => ({ x: u.center.x, y: u.center.y })),
        );
        break;
      }
      case "rending_wound": {
        if (!clicked || !clicked.alive) return;
        const bleedDur = def.effects?.bleedDuration ?? 5;
        const bleedPot = this.scaleDotPotency(caster, def.aspect, def.effects?.bleedPerSec ?? 8);
        this.dealAbilityDamage(caster, clicked, def.damage, def);
        clicked.addStatus({
          id: "bleed",
          kind: "bleed",
          remaining: bleedDur,
          potency: bleedPot,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(clicked.center.x, clicked.center.y - 20, "КРОВОТЕЧЕНИЕ", 0xc45a4a);
        await this.vfx.rendingWound(clicked.center.x, clicked.center.y);
        break;
      }
      case "frenzy": {
        const dur = def.effects?.frenzyDuration ?? def.effects?.hasteDuration ?? 5;
        const hasteMult = def.effects?.hasteIntervalMult ?? attackSpeedIncreaseToHasteMult(0.35);
        const vuln = def.effects?.frenzyDamageTakenAmp ?? 0.15;
        caster.addStatus({
          id: "haste",
          kind: "haste",
          remaining: dur,
          potency: hasteMult,
          sourceAbilityId: def.id,
        });
        caster.addStatus({
          id: "exposed",
          kind: "exposed",
          remaining: dur,
          potency: vuln,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "БЕШЕНСТВО", ASPECT_COLOR.beast);
        await this.vfx.frenzy(caster.center.x, caster.center.y, caster.cardSize * 0.65);
        break;
      }
      case "wolf_spirit": {
        const slot = this.firstFreeSummonSlot();
        if (slot == null) {
          this.hud.showToast("Нет свободного слота призыва");
          return;
        }
        const wolf = this.spawnAllySummon(slot, def);
        if (!wolf) return;
        this.vfx.floatingText(wolf.view.x, wolf.view.y - 28, "ВОЛК", ASPECT_COLOR.beast);
        await this.vfx.wolfSpirit(from, { x: wolf.view.x, y: wolf.view.y });
        break;
      }
      case "harrying": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        if (this.unitAtCell(aim)) {
          this.hud.showToast("Нужна пустая клетка");
          return;
        }
        this.spawnHarrying(aim, def);
        const corners = harryingCells(aim).map((pos) => this.cellCenter(pos));
        await this.vfx.harryingArm(this.cellCenter(aim), corners, CELL);
        break;
      }
      case "tornado": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        this.spawnTornado(aim, def);
        await this.vfx.ring(this.cellCenter(aim).x, this.cellCenter(aim).y, ASPECT_COLOR.air, CELL * 0.55, 0.4);
        break;
      }
      case "rejuvenation": {
        const regenPerSec = def.effects?.regenPerSec ?? 10;
        const regenDur = def.effects?.regenDuration ?? 5;
        caster.addStatus({
          id: "regen",
          kind: "regen",
          remaining: regenDur,
          potency: regenPerSec,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "ОМОЛОЖЕНИЕ", ASPECT_COLOR.nature);
        void this.vfx.ring(caster.center.x, caster.center.y, ASPECT_COLOR.nature, caster.cardSize * 0.7, 0.4);
        break;
      }
      case "root_grasp": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const target = clicked;
        const to = this.cellCenter(aim);
        const rootDur = def.effects?.rootDuration ?? 5;
        const poisonDur = def.effects?.poisonDuration ?? 5;
        const poisonPot = this.scaleDotPotency(caster, def.aspect, def.effects?.poisonPerSec ?? 8);
        const slowDur = def.effects?.slowDuration ?? 5;
        const slowPot = def.effects?.slowPotency ?? attackSpeedReduceToSlowPotency(0.5);
        await this.vfx.projectile(from, to, ASPECT_COLOR.nature, {
          size: 10,
          trail: true,
          arc: 12,
          duration: 0.28,
          onArrive: () => {
            if (this.destroyed) return;
            if (!this.sameEnemyOnCell(target, aim, to)) return;
            target.addStatus({
              id: "root",
              kind: "root",
              remaining: rootDur,
              potency: 1,
              sourceAbilityId: def.id,
            });
            target.addStatus({
              id: "poison",
              kind: "poison",
              remaining: poisonDur,
              potency: poisonPot,
              sourceAbilityId: def.id,
            });
            target.addStatus({
              id: "slow",
              kind: "slow",
              remaining: slowDur,
              potency: slowPot,
              sourceAbilityId: def.id,
            });
            this.vfx.floatingText(target.center.x, target.center.y - 20, "КОРНИ", ASPECT_COLOR.nature);
          },
        });
        break;
      }
      case "poison_bush": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const hits = poisonBushCells(aim);
        await this.vfx.flashCircle(this.cellCenter(aim).x, this.cellCenter(aim).y, ASPECT_COLOR.nature, CELL * 0.45, 0.28);
        const poisonDur = def.effects?.poisonDuration ?? 4;
        const poisonBase = def.effects?.poisonPerSec ?? 8;
        for (const pos of hits) {
          const c = this.cellCenter(pos);
          void this.vfx.ring(c.x, c.y, ASPECT_COLOR.nature, CELL * 0.38, 0.35);
          const u = this.unitAtCell(pos);
          if (!u) continue;
          const poisonPot = this.scaleDotPotency(caster, def.aspect, poisonBase);
          u.addStatus({
            id: "poison",
            kind: "poison",
            remaining: poisonDur,
            potency: poisonPot,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(u.center.x, u.center.y - 20, "ЯД", ASPECT_COLOR.nature);
        }
        break;
      }
      case "briar_sting": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const poisonDur = def.effects?.poisonDuration ?? 4;
        const poisonPot = this.scaleDotPotency(caster, def.aspect, def.effects?.poisonPerSec ?? 7);
        await this.vfx.briarSting(from, to, () => {
          const hit = this.occupantAtImpact(aim, to);
          if (!hit) return;
          this.dealAbilityDamage(caster, hit, def.damage, def);
          hit.addStatus({
            id: "poison",
            kind: "poison",
            remaining: poisonDur,
            potency: poisonPot,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(hit.center.x, hit.center.y - 20, "ЯД", ASPECT_COLOR.nature);
        });
        break;
      }
      case "grove_totem": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        this.spawnGroveTotem(aim, def);
        await this.vfx.groveTotemPlace(this.cellCenter(aim), CELL);
        break;
      }
      case "living_palisade": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const hits = livingPalisadeCells(aim);
        const centers = hits.map((pos) => this.cellCenter(pos));
        const rootDur = def.effects?.rootDuration ?? 2.2;
        await this.vfx.livingPalisade(centers, CELL, () => {
          for (const pos of hits) {
            const u = this.unitAtCell(pos);
            if (!u) continue;
            u.addStatus({
              id: "root",
              kind: "root",
              remaining: rootDur,
              potency: 1,
              sourceAbilityId: def.id,
            });
            this.vfx.floatingText(u.center.x, u.center.y - 20, "ЧАСТОКОЛ", ASPECT_COLOR.nature);
          }
        });
        break;
      }
      case "thorn_swarm": {
        const poisonBonus = def.effects?.poisonBonusDamage ?? 8;
        const rootDur = def.effects?.rootDuration ?? 1.5;
        const enemies = this.livingEnemies();
        const centers = enemies.map((u) => ({ ...u.center }));
        await this.vfx.thornSwarm(from, centers, () => {
          for (const u of this.livingEnemies()) {
            const poisoned = u.hasStatus("poison");
            this.dealAbilityDamage(caster, u, def.damage + (poisoned ? poisonBonus : 0), def);
            if (poisoned && u.alive) {
              u.addStatus({
                id: "root",
                kind: "root",
                remaining: rootDur,
                potency: 1,
                sourceAbilityId: def.id,
              });
              this.vfx.floatingText(u.center.x, u.center.y - 20, "ШИПЫ", ASPECT_COLOR.nature);
            }
          }
        });
        break;
      }
      case "briar_growth": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        if (this.unitAtCell(aim)) {
          this.hud.showToast("Нужна пустая клетка");
          return;
        }
        const hits = briarGrowthCells(aim);
        const centers = hits.map((pos) => this.cellCenter(pos));
        await this.vfx.briarGrowth(this.cellCenter(aim), centers, CELL, () => {
          for (const pos of hits) this.spawnBriarGrowthField(pos, def);
        });
        break;
      }
      case "grove_gift": {
        const healAmt = def.effects?.healAmount ?? 48;
        const healed = caster.heal(healAmt);
        if (healed > 0) {
          this.vfx.floatingText(
            caster.center.x,
            caster.center.y - 28,
            `+${Math.ceil(healed)}`,
            0x6fcf6a,
          );
          this.statsTracker.noteHeroAbilityHeal(def.id, healed);
        }
        if (caster.clearOneDebuff({ includeDot: true })) {
          this.vfx.floatingText(caster.center.x, caster.center.y - 44, "ОЧИЩЕНИЕ", ASPECT_COLOR.nature);
        }
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "ДАР", ASPECT_COLOR.nature);
        await this.vfx.groveGift(caster.center.x, caster.center.y, caster.cardSize * 0.7);
        break;
      }
      case "grove_warden": {
        const slot = this.firstFreeSummonSlot();
        if (slot == null) {
          this.hud.showToast("Нет свободного слота призыва");
          return;
        }
        const warden = this.spawnAllySummon(slot, def);
        if (!warden) return;
        this.vfx.floatingText(warden.view.x, warden.view.y - 28, "СТРАЖ", ASPECT_COLOR.nature);
        await this.vfx.groveWarden(from, { x: warden.view.x, y: warden.view.y });
        break;
      }
      case "beast_bite": {
        if (!clicked || !clicked.alive) return;
        const ampDur = def.effects?.damageTakenAmpDuration ?? 6;
        const ampPot = def.effects?.damageTakenAmpPotency ?? 0.25;
        this.dealAbilityDamage(caster, clicked, def.damage, def);
        clicked.addStatus({
          id: "prey_mark",
          kind: "prey_mark",
          remaining: ampDur,
          potency: ampPot,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(clicked.center.x, clicked.center.y - 20, "ДОБЫЧА", 0xd08a45);
        await this.vfx.beastBite(clicked.center.x, clicked.center.y);
        break;
      }
      case "claw_sweep": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const hits = clawSweepCells(aim);
        const centers = hits.map((h) => this.cellCenter(h.pos));
        const secondaryRatio = def.effects?.zoneSecondaryRatio ?? 0.65;
        await this.vfx.clawSweep(from, centers, CELL);
        for (const hit of hits) {
          const u = this.unitAtCell(hit.pos);
          if (!u) continue;
          this.dealAbilityDamage(caster, u, hit.full ? def.damage : def.damage * secondaryRatio, def);
        }
        break;
      }
      case "pounce": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const stunDur = def.effects?.stunDuration ?? 1.5;
        const home = { ...from };
        await this.vfx.pounce(from, to, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          // Проверка до удара: хрупкость снимается входящим уроном.
          const shouldStun = clicked.hasAnyDebuff({ includeDot: true });
          this.dealAbilityDamage(caster, clicked, def.damage, def);
          if (shouldStun && clicked.alive) {
            clicked.addStatus({
              id: "stun",
              kind: "stun",
              remaining: stunDur,
              potency: 1,
              sourceAbilityId: def.id,
            });
            this.vfx.floatingText(clicked.center.x, clicked.center.y - 24, "ОГЛУШЕНИЕ", 0xd08a45);
          }
        });
        caster.view.position.set(home.x, home.y);
        break;
      }
      case "pack_roar": {
        const debuffDur = def.effects?.atkDebuffDuration ?? 3;
        const debuffMult = def.effects?.atkDebuffMult ?? 0.75;
        const enemies = this.livingEnemies();
        const centers = enemies.map((u) => ({ ...u.center }));
        for (const u of enemies) {
          this.dealAbilityDamage(caster, u, def.damage, def);
          u.addStatus({
            id: "atk_debuff",
            kind: "atk_debuff",
            remaining: debuffDur,
            potency: debuffMult,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(u.center.x, u.center.y - 20, "РЕВ", 0xd08a45);
        }
        await this.vfx.packRoar(from, centers);
        break;
      }
      case "beast_hide": {
        const hideDur = def.effects?.damageTakenReduceDuration ?? 5;
        const hideMult = def.effects?.damageTakenReduceMult ?? 0.65;
        caster.addStatus({
          id: "beast_hide",
          kind: "beast_hide",
          remaining: hideDur,
          potency: hideMult,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "ШКУРА", 0xd08a45);
        await this.vfx.beastHideAura(caster.center.x, caster.center.y, caster.cardSize * 0.58);
        break;
      }
      case "boar_spirit": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const path = boarSpiritColumn(aim.col);
        const centers = path.map((pos) => this.cellCenter(pos));
        let hitIndex = 0;
        await this.vfx.boarSpirit(centers, (cellIndex) => {
          const pos = path[cellIndex];
          if (!pos) return;
          const u = this.unitAtCell(pos);
          if (!u) return;
          const ratio = Math.max(0, 1 - 0.15 * hitIndex);
          hitIndex += 1;
          this.dealAbilityDamage(caster, u, def.damage * ratio, def);
        });
        break;
      }
      case "avalanche": {
        const fragileDur = def.effects?.fragileDuration ?? 4;
        const fragilePot = def.effects?.fragilePotency ?? 0.35;
        const enemies = this.livingEnemies();
        const centers = enemies.map((u) => ({ ...u.center }));
        await this.vfx.avalanche(from, centers, 0, () => {
          for (const u of this.livingEnemies()) {
            this.dealAbilityDamage(caster, u, def.damage, def);
            u.addStatus({
              id: "fragile",
              kind: "fragile",
              remaining: fragileDur,
              potency: fragilePot,
              sourceAbilityId: def.id,
            });
            this.vfx.floatingText(u.center.x, u.center.y - 22, "ХРУПКОСТЬ", 0xa8e6ff);
          }
        });
        break;
      }
      case "frost_armor": {
        const armorDur = def.effects?.frostArmorDuration ?? 6;
        caster.addStatus({
          id: "frost_armor",
          kind: "frost_armor",
          remaining: armorDur,
          potency: 1,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "БРОНЯ", 0xa8e6ff);
        await this.vfx.frostArmorAura(caster.center.x, caster.center.y, caster.cardSize * 0.58);
        break;
      }
      case "crystal_cage": {
        if (!clicked || !clicked.alive) return;
        const freezeDur = def.effects?.freezeDuration ?? 3;
        const freezeDps = this.scaleDotPotency(caster, def.aspect, def.effects?.freezeDps ?? 8);
        await this.vfx.crystalCage(clicked.center.x, clicked.center.y, () => {
          if (!clicked.alive) return;
          this.interruptUnitCast(clicked);
          clicked.addStatus({
            id: "freeze",
            kind: "freeze",
            remaining: freezeDur,
            potency: freezeDps,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(clicked.center.x, clicked.center.y - 22, "КЛЕТКА", 0xa8e6ff);
        });
        break;
      }
      case "frost_breath": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        if (this.distanceOf(aim.row) !== 1) {
          this.hud.showToast("Только 1-й ряд");
          return;
        }
        const hits = frostBreathCells(aim);
        const centers = hits.map((pos) => this.cellCenter(pos));
        const freezeDur = def.effects?.freezeDuration ?? 1.5;
        await this.vfx.frostBreath(from, centers, CELL);
        for (const pos of hits) {
          const u = this.unitAtCell(pos);
          if (!u) continue;
          this.dealAbilityDamage(caster, u, def.damage, def);
          this.interruptUnitCast(u);
          u.addStatus({
            id: "freeze",
            kind: "freeze",
            remaining: freezeDur,
            potency: 0,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(u.center.x, u.center.y - 20, "МОРОЗ", 0xa8e6ff);
        }
        break;
      }
      case "frost_brand": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const brandDur = def.effects?.frostBrandDuration ?? 6;
        await this.vfx.frostBrand(from, to, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          clicked.addStatus({
            id: "frost_brand",
            kind: "frost_brand",
            remaining: brandDur,
            potency: 1,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(clicked.center.x, clicked.center.y - 20, "КЛЕЙМО", ASPECT_COLOR.ice);
        });
        break;
      }
      case "ice_shard": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const branded = clicked.hasStatus("frost_brand");
        const markedDmg = def.effects?.frostBrandMarkedDamage ?? 50;
        const fragileDur = def.effects?.fragileDuration ?? 4;
        const fragilePot = def.effects?.fragilePotency ?? 0.35;
        await this.vfx.iceShard(from, to, branded, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          const stillBranded = clicked.hasStatus("frost_brand");
          const dmg = stillBranded ? markedDmg : def.damage;
          this.dealAbilityDamage(caster, clicked, dmg, def);
          if (stillBranded) {
            clicked.clearStatus("frost_brand");
            this.vfx.floatingText(clicked.center.x, clicked.center.y - 28, "СРЫВ", ASPECT_COLOR.ice);
          } else {
            clicked.addStatus({
              id: "fragile",
              kind: "fragile",
              remaining: fragileDur,
              potency: fragilePot,
              sourceAbilityId: def.id,
            });
            this.vfx.floatingText(clicked.center.x, clicked.center.y - 22, "ХРУПКОСТЬ", 0xa8e6ff);
          }
        });
        break;
      }
      case "frost_wreath": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        if (this.unitAtCell(aim)) {
          this.hud.showToast("Нужна пустая клетка");
          return;
        }
        this.spawnFrostWreath(aim, def);
        const ring = frostWreathCells(aim).map((pos) => this.cellCenter(pos));
        await this.vfx.frostWreathArm(this.cellCenter(aim), ring, CELL);
        break;
      }
      case "bitter_chill": {
        const slowDur = def.effects?.slowDuration ?? 3;
        const slowPot = def.effects?.slowPotency ?? attackSpeedReduceToSlowPotency(0.3);
        const enemies = this.livingEnemies();
        const centers = enemies.map((u) => ({ ...u.center }));
        await this.vfx.bitterChill(from, centers, () => {
          for (const u of this.livingEnemies()) {
            this.dealAbilityDamage(caster, u, def.damage, def);
            u.addStatus({
              id: "slow",
              kind: "slow",
              remaining: slowDur,
              potency: slowPot,
              sourceAbilityId: def.id,
            });
            this.vfx.floatingText(u.center.x, u.center.y - 20, "СТУЖА", ASPECT_COLOR.ice);
          }
        });
        break;
      }
      case "arcane_missiles": {
        if (!clicked?.alive) return;
        this.channelStrikeContext = { clicked };
        try {
          await this.runHeroChannel(def);
        } finally {
          this.channelStrikeContext = null;
        }
        break;
      }
      case "acid_flask": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const to = this.cellCenter(aim);
        const acidDur = def.effects?.acidDuration ?? 4;
        const acidPot = this.scaleDotPotency(caster, def.aspect, def.effects?.acidPerSec ?? 8);
        await this.vfx.acidFlask(from, to, () => {
          const hit = this.occupantAtImpact(aim, to);
          if (!hit) return;
          this.dealAbilityDamage(caster, hit, def.damage, def);
          hit.addStatus({
            id: "acid",
            kind: "acid",
            remaining: acidDur,
            potency: acidPot,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(hit.center.x, hit.center.y - 20, "КИСЛОТА", ASPECT_COLOR.alchemy);
        });
        break;
      }
      case "vitality_elixir": {
        const regenPerSec = def.effects?.regenPerSec ?? 10;
        const regenDur = def.effects?.regenDuration ?? 5;
        caster.addStatus({
          id: "regen",
          kind: "regen",
          remaining: regenDur,
          potency: regenPerSec,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "ЭЛИКСИР", ASPECT_COLOR.alchemy);
        await this.vfx.vitalityElixir(caster.center.x, caster.center.y, caster.cardSize * 0.7);
        break;
      }
      case "resin_mire": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        this.spawnResinMire(aim, def);
        await this.vfx.resinMire(this.cellCenter(aim).x, this.cellCenter(aim).y, CELL);
        break;
      }
      case "somnolent_dust": {
        const debuffDur = def.effects?.atkDebuffDuration ?? 4;
        const debuffMult = def.effects?.atkDebuffMult ?? 0.75;
        const targets = this.livingEnemies();
        for (const u of targets) {
          u.addStatus({
            id: "atk_debuff",
            kind: "atk_debuff",
            remaining: debuffDur,
            potency: debuffMult,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(u.center.x, u.center.y - 20, "ДРЕМОТА", ASPECT_COLOR.alchemy);
        }
        await this.vfx.somnolentDust(
          from,
          targets.map((u) => ({ x: u.center.x, y: u.center.y })),
        );
        break;
      }
      case "catalyst": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const to = this.cellCenter(aim);
        const bonus = def.effects?.catalystBonusDamage ?? 22;
        const extend = def.effects?.catalystDotExtendSec ?? 2;
        await this.vfx.catalyst(from, to, () => {
          const hit = this.occupantAtImpact(aim, to);
          if (!hit) return;
          let dmg = def.damage;
          if (hit.hasAnyDot()) {
            dmg += bonus;
            for (const s of hit.statuses) {
              if (
                s.kind === "bleed" ||
                s.kind === "burn" ||
                s.kind === "poison" ||
                s.kind === "acid" ||
                s.kind === "unstable" ||
                s.kind === "decay" ||
                s.kind === "blight" ||
                (s.kind === "freeze" && s.potency > 0)
              ) {
                s.remaining += extend;
              }
            }
            this.vfx.floatingText(hit.center.x, hit.center.y - 28, "КАТАЛИЗ", ASPECT_COLOR.alchemy);
          }
          this.dealAbilityDamage(caster, hit, dmg, def);
        });
        break;
      }
      case "quicksilver_shell": {
        const shieldAmt = def.effects?.shieldAmount ?? 58;
        const shieldDur = def.effects?.shieldDuration ?? 6;
        caster.addStatus({
          id: "shield",
          kind: "shield",
          remaining: shieldDur,
          potency: shieldAmt,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "РТУТЬ", 0xc8d4dc);
        await this.vfx.quicksilverShell(
          caster.center.x,
          caster.center.y,
          caster.cardSize * 0.58,
        );
        break;
      }
      case "salt_wedge": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const hits = saltWedgeCells(aim);
        const centers = hits.map((h) => ({
          x: this.cellCenter(h.pos).x,
          y: this.cellCenter(h.pos).y,
          full: h.full,
        }));
        const secondaryRatio = def.effects?.zoneSecondaryRatio ?? 22 / 34;
        const slowDur = def.effects?.slowDuration ?? 3;
        const slowPot = def.effects?.slowPotency ?? attackSpeedReduceToSlowPotency(0.25);
        await this.vfx.saltWedge(this.cellCenter(aim), centers, CELL);
        for (const hit of hits) {
          const u = this.unitAtCell(hit.pos);
          if (!u) continue;
          this.dealAbilityDamage(
            caster,
            u,
            hit.full ? def.damage : def.damage * secondaryRatio,
            def,
          );
          u.addStatus({
            id: "slow",
            kind: "slow",
            remaining: slowDur,
            potency: slowPot,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(u.center.x, u.center.y - 20, "СОЛЬ", ASPECT_COLOR.alchemy);
        }
        break;
      }
      case "brittle_vial": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const to = this.cellCenter(aim);
        const reagentDur = def.effects?.reagentDuration ?? 6;
        await this.vfx.brittleVial(from, to, () => {
          const hit = this.occupantAtImpact(aim, to);
          if (!hit) return;
          this.dealAbilityDamage(caster, hit, def.damage, def);
          hit.addStatus({
            id: "reagent",
            kind: "reagent",
            remaining: reagentDur,
            potency: 1,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(hit.center.x, hit.center.y - 20, "РЕАГЕНТ", ASPECT_COLOR.alchemy);
        });
        break;
      }
      case "reagent_burst": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const to = this.cellCenter(aim);
        const markedDmg = def.effects?.reagentMarkedDamage ?? 48;
        const dotDmg = def.effects?.reagentDotDamage ?? 40;
        let boosted = false;
        const preview = this.unitAtCell(aim);
        if (preview?.hasStatus("reagent") || preview?.hasAnyDot()) boosted = true;
        await this.vfx.reagentBurst(to.x, to.y, boosted, () => {
          const hit = this.occupantAtImpact(aim, to);
          if (!hit) return;
          let dmg = def.damage;
          if (hit.hasStatus("reagent")) {
            dmg = markedDmg;
            hit.clearStatus("reagent");
            this.vfx.floatingText(hit.center.x, hit.center.y - 28, "ВЗРЫВ", 0xffc060);
          } else if (hit.hasAnyDot()) {
            dmg = dotDmg;
            this.vfx.floatingText(hit.center.x, hit.center.y - 28, "РЕАКЦИЯ", ASPECT_COLOR.alchemy);
          }
          this.dealAbilityDamage(caster, hit, dmg, def);
        });
        break;
      }
      case "reaction_ring": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        if (this.unitAtCell(aim)) {
          this.hud.showToast("Нужна пустая клетка");
          return;
        }
        this.spawnReactionRing(aim, def);
        const ring = reactionRingCells(aim).map((pos) => this.cellCenter(pos));
        await this.vfx.reactionRingArm(this.cellCenter(aim), ring, CELL);
        break;
      }
      case "mana_ward": {
        const shieldAmt = def.effects?.shieldAmount ?? 58;
        const shieldDur = def.effects?.shieldDuration ?? 6;
        const manaPerSec = def.effects?.manaRegenPerSec ?? 4;
        const manaDur = def.effects?.manaRegenDuration ?? 6;
        caster.addStatus({
          id: "shield",
          kind: "shield",
          remaining: shieldDur,
          potency: shieldAmt,
          sourceAbilityId: def.id,
        });
        caster.addStatus({
          id: "mana_regen",
          kind: "mana_regen",
          remaining: manaDur,
          potency: manaPerSec,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "МАНАЩИТ", ASPECT_COLOR.arcane);
        await this.vfx.manaWard(caster.center.x, caster.center.y, caster.cardSize * 0.58);
        break;
      }
      case "skew_breach": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const hits = skewBreachCells(aim);
        const centers = hits.map((h) => ({
          x: this.cellCenter(h.pos).x,
          y: this.cellCenter(h.pos).y,
          full: h.full,
        }));
        const secondaryRatio = def.effects?.zoneSecondaryRatio ?? 28 / 40;
        const sealAmp = def.effects?.riftSealDamageAmp ?? 0.25;
        await this.vfx.skewBreach(this.cellCenter(aim), centers, CELL);
        for (const hit of hits) {
          const u = this.unitAtCell(hit.pos);
          if (!u) continue;
          let dmg = hit.full ? def.damage : def.damage * secondaryRatio;
          if (u.hasStatus("rift_seal")) dmg *= 1 + sealAmp;
          this.dealAbilityDamage(caster, u, dmg, def);
        }
        break;
      }
      case "space_collapse": {
        const targets = this.livingEnemies().slice().sort((a, b) => b.pos.row - a.pos.row);
        for (const u of targets) {
          this.dealAbilityDamage(caster, u, def.damage, def);
          this.tryPullTowardHero(u);
        }
        await this.vfx.spaceCollapse(
          from,
          targets.map((u) => ({ x: u.center.x, y: u.center.y })),
        );
        break;
      }
      case "unstable_charge": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const to = this.cellCenter(aim);
        const unstableDur = def.effects?.unstableDuration ?? 5;
        const unstablePot = this.scaleDotPotency(
          caster,
          def.aspect,
          def.effects?.unstablePerSec ?? 8,
        );
        await this.vfx.unstableCharge(from, to, () => {
          const hit = this.occupantAtImpact(aim, to);
          if (!hit) return;
          this.dealAbilityDamage(caster, hit, def.damage, def);
          hit.addStatus({
            id: "unstable",
            kind: "unstable",
            remaining: unstableDur,
            potency: unstablePot,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(hit.center.x, hit.center.y - 20, "ЗАРЯД", ASPECT_COLOR.arcane);
        });
        break;
      }
      case "spatial_shift": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        await this.vfx.spatialShift(from, to, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          this.dealAbilityDamage(caster, clicked, def.damage, def);
          this.tryPullTowardHero(clicked);
        });
        break;
      }
      case "rift_star": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        if (this.unitAtCell(aim)) {
          this.hud.showToast("Нужна пустая клетка");
          return;
        }
        const hits = riftStarCells(aim);
        const centers = hits.map((pos) => this.cellCenter(pos));
        await this.vfx.riftStar(this.cellCenter(aim), centers, CELL);
        for (const pos of hits) {
          const u = this.unitAtCell(pos);
          if (!u) continue;
          this.dealAbilityDamage(caster, u, def.damage, def);
          this.interruptUnitCast(u);
          this.vfx.floatingText(u.center.x, u.center.y - 20, "РАЗЛОМ", ASPECT_COLOR.arcane);
        }
        break;
      }
      case "mana_overheat": {
        const dur = def.effects?.manaOverheatDuration ?? 6;
        const amp = def.effects?.arcaneDamageAmp ?? 0.3;
        caster.addStatus({
          id: "mana_overheat",
          kind: "mana_overheat",
          remaining: dur,
          potency: amp,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "ПЕРЕГРЕВ", ASPECT_COLOR.arcane);
        await this.vfx.manaOverheat(caster.center.x, caster.center.y, caster.cardSize * 0.7);
        break;
      }
      case "charged_ring": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        if (this.unitAtCell(aim)) {
          this.hud.showToast("Нужна пустая клетка");
          return;
        }
        this.spawnChargedRing(aim, def);
        const ring = chargedRingCells(aim).map((pos) => this.cellCenter(pos));
        await this.vfx.chargedRingArm(this.cellCenter(aim), ring, CELL);
        break;
      }
      case "rift_seal": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const sealDur = def.effects?.riftSealDuration ?? 6;
        await this.vfx.riftSeal(from, to, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          clicked.addStatus({
            id: "rift_seal",
            kind: "rift_seal",
            remaining: sealDur,
            potency: 1,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(clicked.center.x, clicked.center.y - 20, "ПЕЧАТЬ", ASPECT_COLOR.arcane);
        });
        break;
      }
      case "granite_shell": {
        const shieldAmt = def.effects?.shieldAmount ?? 60;
        const shieldDur = def.effects?.shieldDuration ?? 6;
        const hideDur = def.effects?.damageTakenReduceDuration ?? 6;
        const hideMult = def.effects?.damageTakenReduceMult ?? 0.75;
        caster.addStatus({
          id: "shield",
          kind: "shield",
          remaining: shieldDur,
          potency: shieldAmt,
          sourceAbilityId: def.id,
        });
        caster.addStatus({
          id: "granite_shell",
          kind: "granite_shell",
          remaining: hideDur,
          potency: hideMult,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "ГРАНИТ", ASPECT_COLOR.earth);
        await this.vfx.graniteShell(caster.center.x, caster.center.y, caster.cardSize * 0.58);
        break;
      }
      case "stone_spike": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const slowDur = def.effects?.slowDuration ?? 4;
        const slowPot = def.effects?.slowPotency ?? attackSpeedReduceToSlowPotency(0.3);
        await this.vfx.stoneSpike(to.x, to.y, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          this.dealAbilityDamage(caster, clicked, def.damage, def);
          clicked.addStatus({
            id: "slow",
            kind: "slow",
            remaining: slowDur,
            potency: slowPot,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(clicked.center.x, clicked.center.y - 20, "ШИП", ASPECT_COLOR.earth);
        });
        break;
      }
      case "fault_line": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const hits = faultLineCells(aim);
        const centers = hits.map((h) => ({
          x: this.cellCenter(h.pos).x,
          y: this.cellCenter(h.pos).y,
          full: h.full,
        }));
        const secondaryRatio = def.effects?.zoneSecondaryRatio ?? 28 / 38;
        const friableDur = def.effects?.friableDuration ?? 5;
        await this.vfx.faultLine(this.cellCenter(aim), centers, CELL, () => {
          for (const hit of hits) {
            const u = this.unitAtCell(hit.pos);
            if (!u) continue;
            this.dealAbilityDamage(
              caster,
              u,
              hit.full ? def.damage : def.damage * secondaryRatio,
              def,
            );
            u.addStatus({
              id: "friable",
              kind: "friable",
              remaining: friableDur,
              potency: 1,
              sourceAbilityId: def.id,
            });
            this.vfx.floatingText(u.center.x, u.center.y - 20, "РЫХЛОСТЬ", ASPECT_COLOR.earth);
          }
        });
        break;
      }
      case "earth_tremor": {
        const stunDur = def.effects?.stunDuration ?? 1.4;
        const enemies = this.livingEnemies();
        const centers = enemies.map((u) => ({ ...u.center }));
        await this.vfx.earthTremor(from, centers, () => {
          for (const u of this.livingEnemies()) {
            this.dealAbilityDamage(caster, u, def.damage, def);
            u.addStatus({
              id: "stun",
              kind: "stun",
              remaining: stunDur,
              potency: 1,
              sourceAbilityId: def.id,
            });
            this.vfx.floatingText(u.center.x, u.center.y - 20, "СОТРЯСЕНИЕ", ASPECT_COLOR.earth);
          }
        });
        break;
      }
      case "charged_fissure": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        if (this.unitAtCell(aim)) {
          this.hud.showToast("Нужна пустая клетка");
          return;
        }
        this.spawnChargedFissure(aim, def);
        const ring = chargedFissureCells(aim).map((pos) => this.cellCenter(pos));
        await this.vfx.chargedFissureArm(this.cellCenter(aim), ring, CELL);
        break;
      }
      case "crumble": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const friableDur = def.effects?.friableDuration ?? 6;
        await this.vfx.crumble(from, to, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          this.dealAbilityDamage(caster, clicked, def.damage, def);
          clicked.addStatus({
            id: "friable",
            kind: "friable",
            remaining: friableDur,
            potency: 1,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(clicked.center.x, clicked.center.y - 20, "РЫХЛОСТЬ", ASPECT_COLOR.earth);
        });
        break;
      }
      case "stone_stance": {
        const buffDur = def.effects?.atkBuffDuration ?? 6;
        const buffPot = def.effects?.atkBuffPotency ?? 0.3;
        const slowDur = def.effects?.slowDuration ?? 6;
        const slowPot = def.effects?.slowPotency ?? attackSpeedReduceToSlowPotency(0.25);
        caster.addStatus({
          id: "atk_buff",
          kind: "atk_buff",
          remaining: buffDur,
          potency: buffPot,
          sourceAbilityId: def.id,
        });
        caster.addStatus({
          id: "slow",
          kind: "slow",
          remaining: slowDur,
          potency: slowPot,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "СТОЙКА", ASPECT_COLOR.earth);
        await this.vfx.stoneStance(caster.center.x, caster.center.y, caster.cardSize * 0.62);
        break;
      }
      case "stone_rampart": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const hits = stoneRampartCells(aim);
        const centers = hits.map((h) => ({
          x: this.cellCenter(h.pos).x,
          y: this.cellCenter(h.pos).y,
          full: h.full,
        }));
        const secondaryRatio = def.effects?.zoneSecondaryRatio ?? 28 / 40;
        const stunDur = def.effects?.stunDuration ?? 1.2;
        await this.vfx.stoneRampart(this.cellCenter(aim), centers, CELL, () => {
          for (const hit of hits) {
            const u = this.unitAtCell(hit.pos);
            if (!u) continue;
            this.dealAbilityDamage(
              caster,
              u,
              hit.full ? def.damage : def.damage * secondaryRatio,
              def,
            );
            if (hit.full) {
              u.addStatus({
                id: "stun",
                kind: "stun",
                remaining: stunDur,
                potency: 1,
                sourceAbilityId: def.id,
              });
              this.vfx.floatingText(u.center.x, u.center.y - 20, "ВАЛ", ASPECT_COLOR.earth);
            }
          }
        });
        break;
      }
      case "rockfall": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        if (this.unitAtCell(aim)) {
          this.hud.showToast("Нужна пустая клетка");
          return;
        }
        this.spawnRockfall(aim, def);
        const packs = rockfallCells(aim).map((pos) => this.cellCenter(pos));
        await this.vfx.rockfallArm(this.cellCenter(aim), packs, CELL);
        break;
      }
      case "stone_pillar": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const hits = stonePillarCells(aim);
        const centers = hits.map((h) => ({
          x: this.cellCenter(h.pos).x,
          y: this.cellCenter(h.pos).y,
          full: h.full,
        }));
        const secondaryRatio = def.effects?.zoneSecondaryRatio ?? 24 / 36;
        await this.vfx.stonePillar(centers, CELL);
        for (const hit of hits) {
          const u = this.unitAtCell(hit.pos);
          if (!u) continue;
          this.dealAbilityDamage(
            caster,
            u,
            hit.full ? def.damage : def.damage * secondaryRatio,
            def,
          );
        }
        break;
      }
      case "phantom_shot": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const to = this.cellCenter(aim);
        await this.vfx.phantomShot(from, to, () => {
          const hit = this.occupantAtImpact(aim, to);
          if (!hit) return;
          this.dealAbilityDamage(caster, hit, def.damage, def);
          hit.addStatus({
            id: "next_auto_miss",
            kind: "next_auto_miss",
            remaining: 12,
            potency: 1,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(hit.center.x, hit.center.y - 20, "СЛЕД", ASPECT_COLOR.illusion);
        });
        break;
      }
      case "image_reflect": {
        const dur = def.effects?.imageReflectDuration ?? 5;
        caster.addStatus({
          id: "image_reflect",
          kind: "image_reflect",
          remaining: dur,
          potency: 1,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "ОБРАЗ", ASPECT_COLOR.illusion);
        await this.vfx.imageReflectAura(caster.center.x, caster.center.y, caster.cardSize * 0.58);
        break;
      }
      case "ether_breach": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        if (this.unitAtCell(aim)) {
          this.hud.showToast("Нужна пустая клетка");
          return;
        }
        const hits = etherBreachCells(aim);
        const centers = hits.map((pos) => this.cellCenter(pos));
        await this.vfx.etherBreach(this.cellCenter(aim), centers, CELL, () => {
          for (const pos of hits) {
            const u = this.unitAtCell(pos);
            if (!u) continue;
            this.dealAbilityDamage(caster, u, def.damage, def);
          }
        });
        break;
      }
      case "mirage_ripple": {
        const slowDur = def.effects?.slowDuration ?? 4;
        const slowPot = def.effects?.slowPotency ?? attackSpeedReduceToSlowPotency(0.25);
        const enemies = this.livingEnemies();
        const centers = enemies.map((u) => ({ ...u.center }));
        await this.vfx.mirageRipple(from, centers, () => {
          for (const u of this.livingEnemies()) {
            this.dealAbilityDamage(caster, u, def.damage, def);
            u.addStatus({
              id: "slow",
              kind: "slow",
              remaining: slowDur,
              potency: slowPot,
              sourceAbilityId: def.id,
            });
            this.vfx.floatingText(u.center.x, u.center.y - 20, "ЗЫБЬ", ASPECT_COLOR.illusion);
          }
        });
        break;
      }
      case "blindside": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const splash = def.effects?.splashDamage ?? 22;
        const neighbor =
          orthoNeighbors(aim)
            .map((pos) => this.unitAtCell(pos))
            .find((u) => u && u !== clicked) ?? null;
        const secondaryPt = neighbor ? { ...neighbor.center } : null;
        await this.vfx.blindside(
          from,
          to,
          secondaryPt,
          () => {
            if (!this.sameEnemyOnCell(clicked, aim, to)) return;
            this.dealAbilityDamage(caster, clicked, def.damage, def);
          },
          () => {
            if (!neighbor || !neighbor.alive) return;
            this.dealAbilityDamage(caster, neighbor, splash, def);
          },
        );
        break;
      }
      case "mirage_seal": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const sealDur = def.effects?.mirageSealDuration ?? 6;
        await this.vfx.mirageSeal(from, to, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          clicked.addStatus({
            id: "mirage_seal",
            kind: "mirage_seal",
            remaining: sealDur,
            potency: 1,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(clicked.center.x, clicked.center.y - 20, "ПЕЧАТЬ", ASPECT_COLOR.illusion);
        });
        break;
      }
      case "guise_shatter": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const sealed = clicked.hasStatus("mirage_seal");
        const markedDmg = def.effects?.mirageSealMarkedDamage ?? 50;
        await this.vfx.guiseShatter(from, to, sealed, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          const stillSealed = clicked.hasStatus("mirage_seal");
          const dmg = stillSealed ? markedDmg : def.damage;
          this.dealAbilityDamage(caster, clicked, dmg, def);
          if (stillSealed) {
            clicked.clearStatus("mirage_seal");
            this.vfx.floatingText(clicked.center.x, clicked.center.y - 28, "СРЫВ", ASPECT_COLOR.illusion);
          }
        });
        break;
      }
      case "lie_halo": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        if (this.unitAtCell(aim)) {
          this.hud.showToast("Нужна пустая клетка");
          return;
        }
        const hits = lieHaloCells(aim);
        const centers = hits.map((pos) => this.cellCenter(pos));
        const blindDur = def.effects?.blindDuration ?? 3;
        const blindPot = def.effects?.blindPotency ?? 0.3;
        const sealBonus = def.effects?.lieHaloSealBonus ?? 10;
        await this.vfx.lieHalo(this.cellCenter(aim), centers, CELL, () => {
          for (const pos of hits) {
            const u = this.unitAtCell(pos);
            if (!u) continue;
            let dmg = def.damage;
            if (u.hasStatus("mirage_seal")) dmg += sealBonus;
            this.dealAbilityDamage(caster, u, dmg, def);
            u.addStatus({
              id: "blind",
              kind: "blind",
              remaining: blindDur,
              potency: blindPot,
              sourceAbilityId: def.id,
            });
            this.vfx.floatingText(u.center.x, u.center.y - 20, "ЛОЖЬ", ASPECT_COLOR.illusion);
          }
        });
        break;
      }
      case "deceit_veil": {
        const dur = def.effects?.deceitVeilDuration ?? 5;
        const pot = def.effects?.deceitVeilPotency ?? 0.35;
        caster.addStatus({
          id: "deceit_veil",
          kind: "deceit_veil",
          remaining: dur,
          potency: pot,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "ЗАВЕСА", ASPECT_COLOR.illusion);
        await this.vfx.deceitVeil(caster.center.x, caster.center.y, caster.cardSize * 0.62);
        break;
      }
      case "phantom_choir": {
        const enemies = this.livingEnemies();
        const centers = enemies.map((u) => ({ ...u.center }));
        await this.vfx.phantomChoir(from, centers, () => {
          for (const u of this.livingEnemies()) {
            this.dealAbilityDamage(caster, u, def.damage, def);
            u.addStatus({
              id: "next_auto_miss",
              kind: "next_auto_miss",
              remaining: 12,
              potency: 1,
              sourceAbilityId: def.id,
            });
            this.vfx.floatingText(u.center.x, u.center.y - 20, "ХОР", ASPECT_COLOR.illusion);
          }
        });
        break;
      }
      case "thunder_strike": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const to = this.cellCenter(aim);
        this.armOverloadCast(caster);
        try {
          await this.vfx.thunderStrike(from, to, () => {
            const hit = this.occupantAtImpact(aim, to);
            if (!hit) return;
            this.dealAbilityDamage(caster, hit, def.damage, def);
            this.applyShock(hit, def.id);
            this.vfx.floatingText(hit.center.x, hit.center.y - 20, "ШОК", ASPECT_COLOR.lightning);
          });
        } finally {
          this.clearOverloadCast();
        }
        break;
      }
      case "overload": {
        const dur = def.effects?.overloadDuration ?? 6;
        const amp = def.effects?.overloadDamageAmp ?? 0.5;
        caster.addStatus({
          id: "overload",
          kind: "overload",
          remaining: dur,
          potency: amp,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "ПЕРЕГРУЗКА", ASPECT_COLOR.lightning);
        await this.vfx.overload(caster.center.x, caster.center.y, caster.cardSize * 0.7);
        break;
      }
      case "arc_split": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const hits = arcSplitCells(aim);
        const centers = hits.map((h) => ({
          x: this.cellCenter(h.pos).x,
          y: this.cellCenter(h.pos).y,
          full: h.full,
        }));
        const secondaryRatio = def.effects?.zoneSecondaryRatio ?? 28 / 40;
        this.armOverloadCast(caster);
        try {
          await this.vfx.arcSplit(this.cellCenter(aim), centers, CELL, () => {
            for (const hit of hits) {
              const u = this.unitAtCell(hit.pos);
              if (!u) continue;
              this.dealAbilityDamage(
                caster,
                u,
                hit.full ? def.damage : def.damage * secondaryRatio,
                def,
              );
              this.applyShock(u, def.id);
              this.vfx.floatingText(u.center.x, u.center.y - 20, "ДУГА", ASPECT_COLOR.lightning);
            }
          });
        } finally {
          this.clearOverloadCast();
        }
        break;
      }
      case "chain_lightning": {
        if (!clicked || !clicked.alive) return;
        const base = def.effects?.chainBaseDamage ?? def.damage ?? 36;
        const maxTargets = def.effects?.chainMaxTargets ?? 4;
        const jumpDist = def.effects?.chainJumpManhattan ?? 1;
        const ratios = [1, 0.75, 0.5, 0.25];
        const chain: Unit[] = [clicked];
        const used = new Set<string>([clicked.id]);
        let cursor = clicked;
        while (chain.length < maxTargets) {
          const next =
            this.livingEnemies()
              .filter((u) => !used.has(u.id))
              .filter(
                (u) =>
                  Math.abs(u.pos.col - cursor.pos.col) + Math.abs(u.pos.row - cursor.pos.row) ===
                  jumpDist,
              )
              .sort(
                (a, b) =>
                  this.distanceOf(a.pos.row) - this.distanceOf(b.pos.row) ||
                  a.pos.col - b.pos.col,
              )[0] ?? null;
          if (!next) break;
          chain.push(next);
          used.add(next.id);
          cursor = next;
        }
        const hops = chain.map((u) => ({ ...u.center }));
        this.armOverloadCast(caster);
        try {
          await this.vfx.chainLightning(from, hops, (index) => {
            const u = chain[index];
            if (!u?.alive) return;
            const ratio = ratios[index] ?? 0.25;
            this.dealAbilityDamage(caster, u, base * ratio, def);
            this.vfx.floatingText(u.center.x, u.center.y - 20, "ЦЕПЬ", ASPECT_COLOR.lightning);
          });
        } finally {
          this.clearOverloadCast();
        }
        break;
      }
      case "thunder_pillar": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const hits = thunderPillarCells(aim);
        const centers = hits.map((h) => ({
          x: this.cellCenter(h.pos).x,
          y: this.cellCenter(h.pos).y,
          full: h.full,
        }));
        const secondaryRatio = def.effects?.zoneSecondaryRatio ?? 24 / 36;
        this.armOverloadCast(caster);
        try {
          await this.vfx.thunderPillar(centers, CELL, () => {
            for (const hit of hits) {
              const u = this.unitAtCell(hit.pos);
              if (!u) continue;
              this.dealAbilityDamage(
                caster,
                u,
                hit.full ? def.damage : def.damage * secondaryRatio,
                def,
              );
              this.applyShock(u, def.id);
              this.vfx.floatingText(u.center.x, u.center.y - 20, "СТОЛБ", ASPECT_COLOR.lightning);
            }
          });
        } finally {
          this.clearOverloadCast();
        }
        break;
      }
      case "spark_armor": {
        const dur = def.effects?.sparkArmorDuration ?? 6;
        caster.addStatus({
          id: "spark_armor",
          kind: "spark_armor",
          remaining: dur,
          potency: 1,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "ИСКРЫ", ASPECT_COLOR.lightning);
        await this.vfx.sparkArmorAura(caster.center.x, caster.center.y, caster.cardSize * 0.58);
        break;
      }
      case "sky_nail": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        this.armOverloadCast(caster);
        const overloadMult = this.overloadCastMult;
        this.clearOverloadCast();
        this.spawnSkyNail(aim, def, overloadMult);
        await this.vfx.skyNailArm(this.cellCenter(aim));
        break;
      }
      case "shock_devour": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const bonusPer = def.effects?.shockDevourBonusPerStack ?? 18;
        const shock = clicked.statuses.find((s) => s.kind === "shock");
        const stacks = shock ? Math.max(0, Math.round(shock.potency)) : 0;
        this.armOverloadCast(caster);
        try {
          await this.vfx.shockDevour(from, to, stacks > 0, () => {
            if (!this.sameEnemyOnCell(clicked, aim, to)) return;
            const still = clicked.statuses.find((s) => s.kind === "shock");
            const got = still ? Math.max(0, Math.round(still.potency)) : 0;
            if (got > 0) clicked.clearStatus("shock");
            const dmg = def.damage + got * bonusPer;
            this.dealAbilityDamage(caster, clicked, dmg, def);
            if (got > 0) {
              this.vfx.floatingText(
                clicked.center.x,
                clicked.center.y - 28,
                `ШОК x${got}`,
                ASPECT_COLOR.lightning,
              );
            }
          });
        } finally {
          this.clearOverloadCast();
        }
        break;
      }
      case "static_field": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        if (this.unitAtCell(aim)) {
          this.hud.showToast("Нужна пустая клетка");
          return;
        }
        this.armOverloadCast(caster);
        const overloadMult = this.overloadCastMult;
        this.clearOverloadCast();
        this.spawnStaticField(aim, def, overloadMult);
        const corners = staticFieldCells(aim).map((pos) => this.cellCenter(pos));
        await this.vfx.staticFieldArm(this.cellCenter(aim), corners, CELL);
        break;
      }
      case "deafening_peal": {
        const stunDur = def.effects?.stunDuration ?? 1.2;
        const enemies = this.livingEnemies();
        const centers = enemies.map((u) => ({ ...u.center }));
        this.armOverloadCast(caster);
        try {
          await this.vfx.deafeningPeal(from, centers, () => {
            for (const u of this.livingEnemies()) {
              this.dealAbilityDamage(caster, u, def.damage, def);
              this.interruptUnitCast(u);
              u.addStatus({
                id: "stun",
                kind: "stun",
                remaining: stunDur,
                potency: 1,
                sourceAbilityId: def.id,
              });
              this.vfx.floatingText(u.center.x, u.center.y - 20, "РАСКАТ", ASPECT_COLOR.lightning);
            }
          });
        } finally {
          this.clearOverloadCast();
        }
        break;
      }
      case "bone_servant": {
        const slot = this.firstFreeSummonSlot();
        if (slot == null) {
          this.hud.showToast("Нет свободного слота призыва");
          return;
        }
        const servant = this.spawnAllySummon(slot, def);
        if (!servant) return;
        this.vfx.floatingText(servant.view.x, servant.view.y - 28, "СЛУГА", ASPECT_COLOR.necromancy);
        await this.vfx.boneServant(from, { x: servant.view.x, y: servant.view.y });
        break;
      }
      case "life_siphon": {
        if (!clicked?.alive) return;
        this.channelStrikeContext = { clicked };
        try {
          await this.runHeroChannel(def);
        } finally {
          this.channelStrikeContext = null;
        }
        break;
      }
      case "grave_dust": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const hits = graveDustCells(aim);
        const centers = hits.map((pos) => this.cellCenter(pos));
        const decayDur = def.effects?.decayDuration ?? 4;
        const decayBase = def.effects?.decayPerSec ?? 8;
        await this.vfx.graveDust(this.cellCenter(aim), centers, CELL, () => {
          for (const pos of hits) {
            const u = this.unitAtCell(pos);
            if (!u) continue;
            const decayPot = this.scaleDotPotency(caster, def.aspect, decayBase);
            u.addStatus({
              id: "decay",
              kind: "decay",
              remaining: decayDur,
              potency: decayPot,
              sourceAbilityId: def.id,
            });
            this.vfx.floatingText(u.center.x, u.center.y - 20, "ТЛЕН", ASPECT_COLOR.necromancy);
          }
        });
        break;
      }
      case "grave_whisper": {
        const debuffDur = def.effects?.atkDebuffDuration ?? 4;
        const debuffMult = def.effects?.atkDebuffMult ?? 0.7;
        const enemies = this.livingEnemies();
        const centers = enemies.map((u) => ({ ...u.center }));
        await this.vfx.graveWhisper(from, centers, () => {
          for (const u of this.livingEnemies()) {
            this.dealAbilityDamage(caster, u, def.damage, def);
            u.addStatus({
              id: "atk_debuff",
              kind: "atk_debuff",
              remaining: debuffDur,
              potency: debuffMult,
              sourceAbilityId: def.id,
            });
            this.vfx.floatingText(u.center.x, u.center.y - 20, "ШЁПОТ", ASPECT_COLOR.necromancy);
          }
        });
        break;
      }
      case "devour_minion": {
        const minion = this.livingAllySummons()[0];
        if (!minion) {
          this.hud.showToast("Нужен прислужник");
          return;
        }
        const fromMinion = { x: minion.view.x, y: minion.view.y };
        minion.alive = false;
        minion.hp = 0;
        minion.view.visible = false;
        const healAmt = def.effects?.devourHeal ?? 45;
        const shieldAmt = def.effects?.shieldAmount ?? 40;
        const shieldDur = def.effects?.shieldDuration ?? 5;
        const healed = caster.heal(healAmt);
        if (healed > 0) {
          this.vfx.floatingText(
            caster.center.x,
            caster.center.y - 24,
            `+${Math.ceil(healed)}`,
            0x6fcf6a,
          );
          this.statsTracker.noteHeroAbilityHeal(def.id, healed);
        }
        caster.addStatus({
          id: "shield",
          kind: "shield",
          remaining: shieldDur,
          potency: shieldAmt,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(caster.center.x, caster.center.y - 40, "ПОЖИРАНИЕ", ASPECT_COLOR.necromancy);
        await this.vfx.devourMinion(fromMinion, caster.center);
        break;
      }
      case "taint_brand": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const brandDur = def.effects?.taintBrandDuration ?? 6;
        await this.vfx.taintBrand(from, to, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          clicked.addStatus({
            id: "taint_brand",
            kind: "taint_brand",
            remaining: brandDur,
            potency: 1,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(clicked.center.x, clicked.center.y - 20, "КЛЕЙМО", ASPECT_COLOR.necromancy);
        });
        break;
      }
      case "ash_pillar": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        this.spawnAshPillar(aim, def);
        const packs = ashPillarCells(aim).map((h) => ({
          ...this.cellCenter(h.pos),
          full: h.full,
        }));
        await this.vfx.ashPillarArm(packs, CELL);
        break;
      }
      case "soul_reaper": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const branded = clicked.hasStatus("taint_brand");
        const markedDmg = def.effects?.taintBrandMarkedDamage ?? 54;
        const execThreshold = def.effects?.executeHpThreshold ?? 0.35;
        const execDmg = def.effects?.executeDamage ?? 48;
        const decayDur = def.effects?.decayDuration ?? 3;
        const decayBase = def.effects?.decayPerSec ?? 8;
        const hpRatio = clicked.stats.maxHp > 0 ? clicked.hp / clicked.stats.maxHp : 1;
        const empowered = branded || hpRatio <= execThreshold;
        await this.vfx.soulReaper(from, to, empowered, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          const stillBranded = clicked.hasStatus("taint_brand");
          let dmg = def.damage;
          if (stillBranded) dmg = markedDmg;
          else if (clicked.stats.maxHp > 0 && clicked.hp / clicked.stats.maxHp <= execThreshold) {
            dmg = execDmg;
          }
          this.dealAbilityDamage(caster, clicked, dmg, def);
          if (stillBranded) {
            clicked.clearStatus("taint_brand");
            const decayPot = this.scaleDotPotency(caster, def.aspect, decayBase);
            clicked.addStatus({
              id: "decay",
              kind: "decay",
              remaining: decayDur,
              potency: decayPot,
              sourceAbilityId: def.id,
            });
            this.vfx.floatingText(clicked.center.x, clicked.center.y - 28, "ЖНЕЦ", ASPECT_COLOR.necromancy);
          }
        });
        break;
      }
      case "bone_retort": {
        const shieldAmt = def.effects?.shieldAmount ?? 55;
        const shieldDur = def.effects?.shieldDuration ?? 5;
        const retortDur = def.effects?.boneRetortDuration ?? 5;
        caster.addStatus({
          id: "shield",
          kind: "shield",
          remaining: shieldDur,
          potency: shieldAmt,
          sourceAbilityId: def.id,
        });
        caster.addStatus({
          id: "bone_retort",
          kind: "bone_retort",
          remaining: retortDur,
          potency: def.effects?.boneRetortThorns ?? 14,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "ОТПОР", ASPECT_COLOR.necromancy);
        await this.vfx.boneRetortAura(caster.center.x, caster.center.y, caster.cardSize * 0.58);
        break;
      }
      case "rot_command": {
        const summons = this.livingAllySummons();
        if (!summons.length) {
          this.hud.showToast("Нужен прислужник");
          return;
        }
        const buffDur = def.effects?.rotCommandDuration ?? def.effects?.atkBuffDuration ?? 6;
        const buffPot = def.effects?.atkBuffPotency ?? 0.4;
        for (const s of summons) {
          s.addStatus({
            id: "atk_buff",
            kind: "atk_buff",
            remaining: buffDur,
            potency: buffPot,
            sourceAbilityId: def.id,
          });
          s.addStatus({
            id: "rot_command",
            kind: "rot_command",
            remaining: buffDur,
            potency: 1,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(s.center.x, s.center.y - 20, "ГНИЛЬ", ASPECT_COLOR.necromancy);
        }
        await this.vfx.rotCommand(
          caster.center,
          summons.map((s) => ({ x: s.center.x, y: s.center.y })),
        );
        break;
      }
      case "blood_tithe": {
        this.sacrificeCurrentHp(def.effects?.hpSacrificeFraction ?? 0.12);
        const dur = def.effects?.bloodTitheDuration ?? 6;
        const amp = def.effects?.bloodDamageAmp ?? 0.25;
        caster.addStatus({
          id: "blood_tithe",
          kind: "blood_tithe",
          remaining: dur,
          potency: amp,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "ДАНЬ", ASPECT_COLOR.blood);
        await this.vfx.bloodTithe(caster.center.x, caster.center.y, caster.cardSize * 0.7);
        break;
      }
      case "open_vein": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const bleedDur = def.effects?.bleedDuration ?? 5;
        const bleedPot = this.scaleDotPotency(caster, def.aspect, def.effects?.bleedPerSec ?? 10);
        await this.vfx.openVein(from, to, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          this.dealAbilityDamage(caster, clicked, def.damage, def);
          clicked.addStatus({
            id: "bleed",
            kind: "bleed",
            remaining: bleedDur,
            potency: bleedPot,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(clicked.center.x, clicked.center.y - 20, "КРОВОТЕЧЕНИЕ", ASPECT_COLOR.blood);
        });
        break;
      }
      case "crimson_spray": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const hits = crimsonSprayCells(aim);
        const centers = hits.map((h) => ({
          x: this.cellCenter(h.pos).x,
          y: this.cellCenter(h.pos).y,
          full: h.full,
        }));
        const secondaryRatio = def.effects?.zoneSecondaryRatio ?? 26 / 38;
        const bleedDur = def.effects?.bleedDuration ?? 3;
        const bleedPot = this.scaleDotPotency(caster, def.aspect, def.effects?.bleedPerSec ?? 8);
        await this.vfx.crimsonSpray(this.cellCenter(aim), centers, CELL, () => {
          for (const hit of hits) {
            const u = this.unitAtCell(hit.pos);
            if (!u) continue;
            this.dealAbilityDamage(
              caster,
              u,
              hit.full ? def.damage : def.damage * secondaryRatio,
              def,
            );
            u.addStatus({
              id: "bleed",
              kind: "bleed",
              remaining: bleedDur,
              potency: bleedPot,
              sourceAbilityId: def.id,
            });
            this.vfx.floatingText(u.center.x, u.center.y - 20, "КРОВОТЕЧЕНИЕ", ASPECT_COLOR.blood);
          }
        });
        break;
      }
      case "blood_pulse": {
        const enemies = this.livingEnemies();
        const centers = enemies.map((u) => ({ ...u.center }));
        const bleedDur = def.effects?.bleedDuration ?? 3;
        const bleedPot = this.scaleDotPotency(caster, def.aspect, def.effects?.bleedPerSec ?? 6);
        await this.vfx.bloodPulse(from, centers, () => {
          for (const u of this.livingEnemies()) {
            this.dealAbilityDamage(caster, u, def.damage, def);
            u.addStatus({
              id: "bleed",
              kind: "bleed",
              remaining: bleedDur,
              potency: bleedPot,
              sourceAbilityId: def.id,
            });
            this.vfx.floatingText(u.center.x, u.center.y - 20, "ПУЛЬС", ASPECT_COLOR.blood);
          }
        });
        break;
      }
      case "scarlet_reap": {
        if (!clicked || !clicked.alive) return;
        this.sacrificeCurrentHp(def.effects?.hpSacrificeFraction ?? 0.08);
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const bleeding = clicked.hasStatus("bleed");
        const bleedAmp = def.effects?.scarletReapBleedAmp ?? 0.5;
        const bleedHeal = def.effects?.scarletReapBleedHeal ?? 30;
        await this.vfx.scarletReap(from, to, bleeding, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          const stillBleed = clicked.hasStatus("bleed");
          const dmg = stillBleed ? def.damage * (1 + bleedAmp) : def.damage;
          this.dealAbilityDamage(caster, clicked, dmg, def);
          if (stillBleed) {
            this.healHero(bleedHeal);
            this.vfx.floatingText(clicked.center.x, clicked.center.y - 28, "ЖАТВА", ASPECT_COLOR.blood);
          }
        });
        break;
      }
      case "crimson_shell": {
        this.sacrificeCurrentHp(def.effects?.hpSacrificeFraction ?? 0.1);
        const shieldAmt = def.effects?.shieldAmount ?? 58;
        const shieldDur = def.effects?.shieldDuration ?? 5;
        caster.addStatus({
          id: "shield",
          kind: "shield",
          remaining: shieldDur,
          potency: shieldAmt,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "ОБОЛОЧКА", ASPECT_COLOR.blood);
        await this.vfx.crimsonShell(caster.center.x, caster.center.y, caster.cardSize * 0.58);
        break;
      }
      case "blood_brand": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const sealDur = def.effects?.bloodBrandDuration ?? 6;
        await this.vfx.bloodBrand(from, to, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          clicked.addStatus({
            id: "blood_brand",
            kind: "blood_brand",
            remaining: sealDur,
            potency: 1,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(clicked.center.x, clicked.center.y - 20, "МЕТКА", ASPECT_COLOR.blood);
        });
        break;
      }
      case "sanguine_burst": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const branded = clicked.hasStatus("blood_brand");
        const markedDmg = def.effects?.sanguineBrandDamage ?? 50;
        const bleedDmg = def.effects?.sanguineBleedDamage ?? 36;
        const brandHeal = def.effects?.sanguineBrandHeal ?? 25;
        await this.vfx.sanguineBurst(from, to, branded, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          const stillBrand = clicked.hasStatus("blood_brand");
          let dmg = def.damage;
          if (stillBrand) {
            dmg = markedDmg;
            clicked.clearStatus("blood_brand");
            this.healHero(brandHeal);
            this.vfx.floatingText(clicked.center.x, clicked.center.y - 28, "СРЫВ", ASPECT_COLOR.blood);
          } else if (clicked.hasStatus("bleed")) {
            dmg = bleedDmg;
            this.vfx.floatingText(clicked.center.x, clicked.center.y - 28, "КРОВЬ", ASPECT_COLOR.blood);
          }
          this.dealAbilityDamage(caster, clicked, dmg, def);
        });
        break;
      }
      case "scarlet_arc": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        if (this.unitAtCell(aim)) {
          this.hud.showToast("Нужна пустая клетка");
          return;
        }
        this.spawnScarletArc(aim, def);
        const ring = scarletArcCells(aim).map((pos) => this.cellCenter(pos));
        await this.vfx.scarletArcArm(this.cellCenter(aim), ring, CELL);
        break;
      }
      case "blood_rite": {
        const enemies = this.livingEnemies();
        const centers = enemies.map((u) => ({ ...u.center }));
        const healPer = def.effects?.bloodRiteBleedHeal ?? 10;
        await this.vfx.bloodRite(from, centers, () => {
          let healTotal = 0;
          for (const u of this.livingEnemies()) {
            const hadBleed = u.hasStatus("bleed");
            this.dealAbilityDamage(caster, u, def.damage, def);
            if (hadBleed) healTotal += healPer;
            this.vfx.floatingText(u.center.x, u.center.y - 20, "РИТУАЛ", ASPECT_COLOR.blood);
          }
          if (healTotal > 0) this.healHero(healTotal);
        });
        break;
      }
      case "bolt_strike": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const to = this.cellCenter(aim);
        const bonus = def.effects?.boltDeviceBonus ?? 16;
        await this.vfx.boltStrike(from, to, () => {
          const hit = this.occupantAtImpact(aim, to);
          if (!hit) return;
          let dmg = def.damage;
          if (this.mechDeviceOnCell(aim)) {
            dmg += bonus;
            this.vfx.floatingText(hit.center.x, hit.center.y - 28, "МЕХАНИЗМ", ASPECT_COLOR.mechanics);
          }
          this.dealAbilityDamage(caster, hit, dmg, def);
        });
        break;
      }
      case "gear_carapace": {
        const shieldAmt = def.effects?.shieldAmount ?? 55;
        const shieldDur = def.effects?.shieldDuration ?? 5;
        const hideDur = def.effects?.physDamageReduceDuration ?? 5;
        const hideMult = def.effects?.physDamageReduceMult ?? 0.75;
        caster.addStatus({
          id: "shield",
          kind: "shield",
          remaining: shieldDur,
          potency: shieldAmt,
          sourceAbilityId: def.id,
        });
        caster.addStatus({
          id: "gear_carapace",
          kind: "gear_carapace",
          remaining: hideDur,
          potency: hideMult,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "ПАНЦИРЬ", ASPECT_COLOR.mechanics);
        await this.vfx.gearCarapace(caster.center.x, caster.center.y, caster.cardSize * 0.58);
        break;
      }
      case "assault_turret": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        if (this.unitAtCell(aim)) {
          this.hud.showToast("Нужна пустая клетка");
          return;
        }
        if (this.mechDeviceOnCell(aim)) {
          this.hud.showToast("Клетка занята устройством");
          return;
        }
        this.spawnMechTurret(aim, def);
        await this.vfx.assaultTurretPlace(this.cellCenter(aim), CELL);
        break;
      }
      case "spring_trap": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        if (this.unitAtCell(aim)) {
          this.hud.showToast("Нужна пустая клетка");
          return;
        }
        if (this.mechDeviceOnCell(aim, "trap")) {
          this.hud.showToast("Клетка занята устройством");
          return;
        }
        this.spawnMechTrap(aim, def);
        await this.vfx.springTrapPlace(this.cellCenter(aim));
        break;
      }
      case "clockwork_charge": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        if (this.mechDeviceOnCell(aim, "charge")) {
          this.hud.showToast("Клетка занята устройством");
          return;
        }
        this.spawnMechCharge(aim, def);
        await this.vfx.clockworkChargeArm(this.cellCenter(aim));
        break;
      }
      case "sync_salvo": {
        const devicePts = this.mechDeviceCenters();
        await this.vfx.syncSalvo(from, devicePts, () => {
          this.triggerMechSalvo();
        });
        break;
      }
      case "chamber_feed": {
        const reduce = def.effects?.chamberFeedReduceSec ?? 3;
        for (const ab of Object.values(ABILITIES)) {
          if (ab.aspect !== "mechanics") continue;
          const id = ab.id;
          this.hero.abilityCd[id] = Math.max(0, (this.hero.abilityCd[id] ?? 0) - reduce);
        }
        this.refreshSkillBar();
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "ДОСЫЛКА", ASPECT_COLOR.mechanics);
        await this.vfx.chamberFeed(caster.center.x, caster.center.y, caster.cardSize * 0.55);
        break;
      }
      case "saw_strip": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        this.spawnMechSaw(aim, def);
        const centers = sawStripCells(aim).map((pos) => this.cellCenter(pos));
        await this.vfx.sawStrip(centers, CELL);
        break;
      }
      case "magnetic_clamp": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const to = this.cellCenter(aim);
        const rootDur = def.effects?.rootDuration ?? 2.5;
        await this.vfx.magneticClamp(from, to, () => {
          const hit = this.occupantAtImpact(aim, to);
          if (!hit) return;
          this.dealAbilityDamage(caster, hit, def.damage, def);
          hit.addStatus({
            id: "root",
            kind: "root",
            remaining: rootDur,
            potency: 1,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(hit.center.x, hit.center.y - 20, "КЛЕШНЯ", ASPECT_COLOR.mechanics);
        });
        break;
      }
      case "emp_pulse": {
        const enemies = this.livingEnemies();
        const centers = enemies.map((u) => ({ ...u.center }));
        const blindDur = def.effects?.blindDuration ?? 3;
        const blindPot = def.effects?.blindPotency ?? 0.25;
        await this.vfx.empPulse(from, centers, () => {
          for (const u of this.livingEnemies()) {
            this.dealAbilityDamage(caster, u, def.damage, def);
            this.interruptUnitCast(u);
            u.addStatus({
              id: "blind",
              kind: "blind",
              remaining: blindDur,
              potency: blindPot,
              sourceAbilityId: def.id,
            });
            this.vfx.floatingText(u.center.x, u.center.y - 20, "РАЗРЯД", ASPECT_COLOR.mechanics);
          }
        });
        break;
      }
      case "evil_eye": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const debuffDur = def.effects?.atkDebuffDuration ?? 4;
        const debuffMult = def.effects?.atkDebuffMult ?? 0.7;
        await this.vfx.evilEye(from, to, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          this.dealAbilityDamage(caster, clicked, def.damage, def);
          clicked.addStatus({
            id: "atk_debuff",
            kind: "atk_debuff",
            remaining: debuffDur,
            potency: debuffMult,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(clicked.center.x, clicked.center.y - 20, "СГЛАЗ", ASPECT_COLOR.witchcraft);
        });
        break;
      }
      case "mana_offering": {
        const healAmt = def.effects?.healAmount ?? 45;
        const healed = caster.heal(healAmt);
        if (healed > 0) {
          this.vfx.floatingText(
            caster.center.x,
            caster.center.y - 28,
            `+${Math.ceil(healed)}`,
            0x6fcf6a,
          );
          this.statsTracker.noteHeroAbilityHeal(def.id, healed);
        }
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "ЖЕРТВА", ASPECT_COLOR.witchcraft);
        await this.vfx.manaOffering(caster.center.x, caster.center.y, caster.cardSize * 0.7);
        break;
      }
      case "rot_seal": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const sealDur = def.effects?.rotSealDuration ?? 6;
        await this.vfx.rotSeal(from, to, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          clicked.addStatus({
            id: "rot_seal",
            kind: "rot_seal",
            remaining: sealDur,
            potency: 1,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(clicked.center.x, clicked.center.y - 20, "ПЕЧАТЬ", ASPECT_COLOR.witchcraft);
        });
        break;
      }
      case "curse_rupture": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const sealed = clicked.hasStatus("rot_seal");
        const markedDmg = def.effects?.rotSealMarkedDamage ?? 52;
        const debuffDmg = def.effects?.anyDebuffDamage ?? 36;
        await this.vfx.curseRupture(from, to, sealed, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          const stillSealed = clicked.hasStatus("rot_seal");
          let dmg = def.damage;
          if (stillSealed) {
            dmg = markedDmg;
            clicked.clearStatus("rot_seal");
            this.vfx.floatingText(clicked.center.x, clicked.center.y - 28, "СРЫВ", ASPECT_COLOR.witchcraft);
          } else if (clicked.hasAnyDebuff({ includeDot: true })) {
            dmg = debuffDmg;
          }
          this.dealAbilityDamage(caster, clicked, dmg, def);
        });
        break;
      }
      case "skew_hex": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const hits = skewHexCells(aim);
        const centers = hits.map((h) => ({
          x: this.cellCenter(h.pos).x,
          y: this.cellCenter(h.pos).y,
          full: h.full,
        }));
        const secondaryRatio = def.effects?.zoneSecondaryRatio ?? 24 / 36;
        const slowDur = def.effects?.slowDuration ?? 3;
        const slowPot = def.effects?.slowPotency ?? attackSpeedReduceToSlowPotency(0.25);
        await this.vfx.skewHex(this.cellCenter(aim), centers, CELL, () => {
          for (const hit of hits) {
            const u = this.unitAtCell(hit.pos);
            if (!u) continue;
            this.dealAbilityDamage(
              caster,
              u,
              hit.full ? def.damage : def.damage * secondaryRatio,
              def,
            );
            u.addStatus({
              id: "slow",
              kind: "slow",
              remaining: slowDur,
              potency: slowPot,
              sourceAbilityId: def.id,
            });
            this.vfx.floatingText(u.center.x, u.center.y - 20, "ПРОКЛЯТИЕ", ASPECT_COLOR.witchcraft);
          }
        });
        break;
      }
      case "twin_bonds": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const bondDur = def.effects?.twinBondDuration ?? 5;
        const partner =
          orthoNeighbors(aim)
            .map((pos) => this.unitAtCell(pos))
            .find((u) => u && u !== clicked && u.alive) ?? null;
        const secondaryPt = partner ? { ...partner.center } : null;
        await this.vfx.twinBonds(from, to, secondaryPt, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          this.dealAbilityDamage(caster, clicked, def.damage, def);
          if (!partner || !partner.alive) return;
          this.clearAllTwinBonds();
          clicked.addStatus({
            id: "twin_bonds",
            kind: "twin_bonds",
            remaining: bondDur,
            potency: def.effects?.twinBondMirrorFraction ?? 0.4,
            sourceAbilityId: def.id,
            linkPartnerId: partner.id,
          });
          partner.addStatus({
            id: "twin_bonds",
            kind: "twin_bonds",
            remaining: bondDur,
            potency: def.effects?.twinBondMirrorFraction ?? 0.4,
            sourceAbilityId: def.id,
            linkPartnerId: clicked.id,
          });
          this.vfx.floatingText(clicked.center.x, clicked.center.y - 20, "УЗЫ", ASPECT_COLOR.witchcraft);
          this.vfx.floatingText(partner.center.x, partner.center.y - 20, "УЗЫ", ASPECT_COLOR.witchcraft);
        });
        break;
      }
      case "blight_whisper": {
        const debuffDur = def.effects?.atkDebuffDuration ?? 4;
        const debuffMult = def.effects?.atkDebuffMult ?? 0.75;
        const enemies = this.livingEnemies();
        const centers = enemies.map((u) => ({ ...u.center }));
        await this.vfx.blightWhisper(from, centers, () => {
          for (const u of this.livingEnemies()) {
            this.dealAbilityDamage(caster, u, def.damage, def);
            u.addStatus({
              id: "atk_debuff",
              kind: "atk_debuff",
              remaining: debuffDur,
              potency: debuffMult,
              sourceAbilityId: def.id,
            });
            this.vfx.floatingText(u.center.x, u.center.y - 20, "ШЕПОТ", ASPECT_COLOR.witchcraft);
          }
        });
        break;
      }
      case "hex_field": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        if (this.unitAtCell(aim)) {
          this.hud.showToast("Нужна пустая клетка");
          return;
        }
        this.spawnHexField(aim, def);
        const corners = hexFieldCells(aim).map((pos) => this.cellCenter(pos));
        await this.vfx.hexFieldArm(this.cellCenter(aim), corners, CELL);
        break;
      }
      case "plague_band": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const hits = plagueBandCells(aim);
        const centers = hits.map((h) => ({
          x: this.cellCenter(h.pos).x,
          y: this.cellCenter(h.pos).y,
          full: h.full,
        }));
        const secondaryRatio = def.effects?.zoneSecondaryRatio ?? 20 / 30;
        const blightDur = def.effects?.blightDuration ?? 3;
        const blightBase = def.effects?.blightPerSec ?? 6;
        const sealBonus = def.effects?.rotSealBonus ?? 10;
        await this.vfx.plagueBand(from, centers, CELL, () => {
          const blightPot = this.scaleDotPotency(caster, def.aspect, blightBase);
          for (const hit of hits) {
            const u = this.unitAtCell(hit.pos);
            if (!u) continue;
            let dmg = hit.full ? def.damage : def.damage * secondaryRatio;
            if (u.hasStatus("rot_seal")) dmg += sealBonus;
            this.dealAbilityDamage(caster, u, dmg, def);
            u.addStatus({
              id: "blight",
              kind: "blight",
              remaining: blightDur,
              potency: blightPot,
              sourceAbilityId: def.id,
            });
            this.vfx.floatingText(u.center.x, u.center.y - 20, "ЧУМА", ASPECT_COLOR.witchcraft);
          }
        });
        break;
      }
      case "blight_transfer": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const transferBonus = def.effects?.blightTransferBonus ?? 18;
        const seal = clicked.statuses.find((s) => s.kind === "rot_seal");
        const transferTarget = seal ? this.findBlightTransferTarget(clicked) : null;
        const secondaryPt = transferTarget ? { ...transferTarget.center } : null;
        await this.vfx.blightTransfer(
          from,
          to,
          secondaryPt,
          () => {
            if (!this.sameEnemyOnCell(clicked, aim, to)) return;
            this.dealAbilityDamage(caster, clicked, def.damage, def);
          },
          () => {
            if (!seal || !transferTarget || !transferTarget.alive) return;
            const remaining = Math.max(0.1, seal.remaining);
            clicked.clearStatus("rot_seal");
            transferTarget.addStatus({
              id: "rot_seal",
              kind: "rot_seal",
              remaining,
              potency: 1,
              sourceAbilityId: "rot_seal",
            });
            this.dealAbilityDamage(caster, transferTarget, transferBonus, def);
            this.vfx.floatingText(
              transferTarget.center.x,
              transferTarget.center.y - 28,
              "ПЕРЕНОС",
              ASPECT_COLOR.witchcraft,
            );
          },
        );
        break;
      }
      case "true_shot": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const to = this.cellCenter(aim);
        await this.vfx.trueShot(from, to, () => {
          const hit = this.occupantAtImpact(aim, to);
          if (!hit) return;
          this.dealAbilityDamage(caster, hit, def.damage, def);
        });
        break;
      }
      case "hunter_mark": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const sealDur = def.effects?.hunterMarkDuration ?? 6;
        await this.vfx.hunterMark(from, to, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          clicked.addStatus({
            id: "hunter_mark",
            kind: "hunter_mark",
            remaining: sealDur,
            potency: 1,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(clicked.center.x, clicked.center.y - 20, "МЕТКА", ASPECT_COLOR.hunt);
        });
        break;
      }
      case "quarry_break": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const marked = clicked.hasStatus("hunter_mark");
        const markedDmg = def.effects?.hunterMarkMarkedDamage ?? 52;
        await this.vfx.quarryBreak(from, to, marked, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          const stillMarked = clicked.hasStatus("hunter_mark");
          const dmg = stillMarked ? markedDmg : def.damage;
          this.dealAbilityDamage(caster, clicked, dmg, def);
          if (stillMarked) {
            clicked.clearStatus("hunter_mark");
            this.vfx.floatingText(clicked.center.x, clicked.center.y - 28, "СРЫВ", ASPECT_COLOR.hunt);
          }
        });
        break;
      }
      case "steel_snare": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        if (this.unitAtCell(aim)) {
          this.hud.showToast("Нужна пустая клетка");
          return;
        }
        this.spawnHuntTrap(aim, def);
        await this.vfx.steelSnarePlace(this.cellCenter(aim));
        break;
      }
      case "hunting_hound": {
        const slot = this.firstFreeSummonSlot();
        if (slot == null) {
          this.hud.showToast("Нет свободного слота призыва");
          return;
        }
        const hound = this.spawnAllySummon(slot, def);
        if (!hound) return;
        this.vfx.floatingText(hound.view.x, hound.view.y - 28, "ГОНЧАЯ", ASPECT_COLOR.hunt);
        await this.vfx.huntingHound(from, { x: hound.view.x, y: hound.view.y });
        break;
      }
      case "skew_hail": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const hits = skewHailCells(aim);
        const centers = hits.map((pos) => this.cellCenter(pos));
        const markBonus = def.effects?.hunterMarkBonus ?? 8;
        await this.vfx.skewHail(centers, CELL, () => {
          for (const pos of hits) {
            const u = this.unitAtCell(pos);
            if (!u) continue;
            let dmg = def.damage;
            if (u.hasStatus("hunter_mark")) dmg += markBonus;
            this.dealAbilityDamage(caster, u, dmg, def);
          }
        });
        break;
      }
      case "drive_call": {
        const enemies = this.livingEnemies();
        const centers = enemies.map((u) => ({ ...u.center }));
        const slowDur = def.effects?.slowDuration ?? 3;
        const slowPot = def.effects?.slowPotency ?? attackSpeedReduceToSlowPotency(0.25);
        await this.vfx.driveCall(from, centers, () => {
          for (const u of this.livingEnemies()) {
            this.dealAbilityDamage(caster, u, def.damage, def);
            u.addStatus({
              id: "slow",
              kind: "slow",
              remaining: slowDur,
              potency: slowPot,
              sourceAbilityId: def.id,
            });
            this.vfx.floatingText(u.center.x, u.center.y - 20, "ЗАГОН", ASPECT_COLOR.hunt);
          }
        });
        break;
      }
      case "hunter_fervor": {
        const buffDur = def.effects?.atkBuffDuration ?? 5;
        const buffPot = def.effects?.atkBuffPotency ?? 0.3;
        caster.addStatus({
          id: "atk_buff",
          kind: "atk_buff",
          remaining: buffDur,
          potency: buffPot,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "ЖАР", ASPECT_COLOR.hunt);
        await this.vfx.hunterFervor(caster.center.x, caster.center.y, caster.cardSize * 0.62);
        break;
      }
      case "silent_noose": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        if (this.unitAtCell(aim)) {
          this.hud.showToast("Нужна пустая клетка");
          return;
        }
        this.spawnSilentNoose(aim, def);
        const corners = silentNooseCells(aim).map((pos) => this.cellCenter(pos));
        await this.vfx.silentNooseArm(this.cellCenter(aim), corners, CELL);
        break;
      }
      case "counter_shot": {
        const dur = def.effects?.counterShotDuration ?? 6;
        caster.addStatus({
          id: "counter_shot",
          kind: "counter_shot",
          remaining: dur,
          potency: 1,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "ОТВЕТ", ASPECT_COLOR.hunt);
        await this.vfx.counterShot(caster.center.x, caster.center.y, caster.cardSize * 0.62);
        break;
      }
      case "will_strike": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const to = this.cellCenter(aim);
        const baseStun = def.effects?.stunDuration ?? 1.5;
        const sealStun = def.effects?.willSealStunDuration ?? 2.2;
        const sealBonus = def.effects?.willSealBonusDamage ?? 10;
        await this.vfx.willStrike(from, to, () => {
          const hit = this.occupantAtImpact(aim, to);
          if (!hit) return;
          const sealed = hit.hasStatus("will_seal");
          let dmg = def.damage;
          if (sealed) dmg += sealBonus;
          this.dealAbilityDamage(caster, hit, dmg, def);
          const stunDur = sealed ? sealStun : baseStun;
          hit.addStatus({
            id: "stun",
            kind: "stun",
            remaining: stunDur,
            potency: 1,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(
            hit.center.x,
            hit.center.y - 20,
            sealed ? "ВОЛЯ+" : "ВОЛЯ",
            ASPECT_COLOR.mind,
          );
        });
        break;
      }
      case "dominate": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const baseCharm = def.effects?.charmDuration ?? 4;
        const sealCharm = def.effects?.willSealCharmDuration ?? 5.5;
        await this.vfx.dominate(from, to, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          const sealed = clicked.hasStatus("will_seal");
          const charmDur = sealed ? sealCharm : baseCharm;
          clicked.addStatus({
            id: "charm",
            kind: "charm",
            remaining: charmDur,
            potency: 1,
            sourceAbilityId: def.id,
          });
          this.interruptUnitCast(clicked);
          this.vfx.floatingText(clicked.center.x, clicked.center.y - 20, "ПОДЧИНЕНИЕ", ASPECT_COLOR.mind);
        });
        break;
      }
      case "thought_silence": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const silenceDur = def.effects?.silenceDuration ?? 3;
        await this.vfx.thoughtSilence(from, to, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          clicked.addStatus({
            id: "silence",
            kind: "silence",
            remaining: silenceDur,
            potency: 1,
            sourceAbilityId: def.id,
          });
          this.interruptUnitCast(clicked);
          this.vfx.floatingText(clicked.center.x, clicked.center.y - 20, "МОЛЧАНИЕ", ASPECT_COLOR.mind);
        });
        break;
      }
      case "will_seal": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const sealDur = def.effects?.willSealDuration ?? 6;
        await this.vfx.willSeal(from, to, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          clicked.addStatus({
            id: "will_seal",
            kind: "will_seal",
            remaining: sealDur,
            potency: 1,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(clicked.center.x, clicked.center.y - 20, "ПЕЧАТЬ", ASPECT_COLOR.mind);
        });
        break;
      }
      case "mind_exchange": {
        if (!clicked || !clicked.alive) return;
        const others = this.livingEnemies().filter((u) => u !== clicked);
        if (!others.length) {
          this.hud.showToast("Нужен второй враг");
          return;
        }
        others.sort(
          (a, b) =>
            this.distanceOf(b.pos.row) - this.distanceOf(a.pos.row) ||
            b.pos.col - a.pos.col,
        );
        const partner = others[0]!;
        const aPos = { ...clicked.pos };
        const bPos = { ...partner.pos };
        const aCenter = this.cellCenter(aPos);
        const bCenter = this.cellCenter(bPos);
        const slowDur = def.effects?.slowDuration ?? 3;
        const slowPot = def.effects?.slowPotency ?? attackSpeedReduceToSlowPotency(0.25);
        await this.vfx.mindExchange(from, aCenter, bCenter, () => {
          if (!clicked.alive || !partner.alive) return;
          clicked.pos = { ...bPos };
          partner.pos = { ...aPos };
          this.retargetMotion(clicked);
          this.retargetMotion(partner);
          this.interruptUnitCast(clicked);
          this.interruptUnitCast(partner);
          for (const u of [clicked, partner]) {
            u.addStatus({
              id: "slow",
              kind: "slow",
              remaining: slowDur,
              potency: slowPot,
              sourceAbilityId: def.id,
            });
            this.vfx.floatingText(u.center.x, u.center.y - 20, "ОБМЕН", ASPECT_COLOR.mind);
          }
        });
        break;
      }
      case "panic_ring": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        if (this.unitAtCell(aim)) {
          this.hud.showToast("Нужна пустая клетка");
          return;
        }
        const hits = panicRingCells(aim);
        const centers = hits.map((pos) => this.cellCenter(pos));
        const fearDur = def.effects?.fearDuration ?? 2.5;
        const slowDur = def.effects?.slowDuration ?? 3;
        const slowPot = def.effects?.slowPotency ?? attackSpeedReduceToSlowPotency(0.25);
        await this.vfx.panicRing(this.cellCenter(aim), centers, CELL, () => {
          for (const pos of hits) {
            const u = this.unitAtCell(pos);
            if (!u) continue;
            u.addStatus({
              id: "fear",
              kind: "fear",
              remaining: fearDur,
              potency: 1,
              sourceAbilityId: def.id,
            });
            u.addStatus({
              id: "slow",
              kind: "slow",
              remaining: slowDur,
              potency: slowPot,
              sourceAbilityId: def.id,
            });
            this.interruptUnitCast(u);
            this.vfx.floatingText(u.center.x, u.center.y - 20, "ПАНИКА", ASPECT_COLOR.mind);
          }
        });
        break;
      }
      case "attention_rift": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const hits = attentionRiftCells(aim);
        const centers = hits.map((pos) => this.cellCenter(pos));
        const blindDur = def.effects?.blindDuration ?? 4;
        const blindPot = def.effects?.blindPotency ?? 0.35;
        await this.vfx.attentionRift(centers, CELL, () => {
          for (const pos of hits) {
            const u = this.unitAtCell(pos);
            if (!u) continue;
            this.dealAbilityDamage(caster, u, def.damage, def);
            u.addStatus({
              id: "blind",
              kind: "blind",
              remaining: blindDur,
              potency: blindPot,
              sourceAbilityId: def.id,
            });
            this.vfx.floatingText(u.center.x, u.center.y - 20, "РАСКОЛ", ASPECT_COLOR.mind);
          }
        });
        break;
      }
      case "oblivion_field": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        if (this.unitAtCell(aim)) {
          this.hud.showToast("Нужна пустая клетка");
          return;
        }
        const hits = oblivionFieldCells(aim);
        const centers = hits.map((pos) => this.cellCenter(pos));
        for (const pos of hits) this.spawnOblivionField(pos, def);
        await this.vfx.oblivionField(this.cellCenter(aim), centers, CELL);
        break;
      }
      case "mind_ward": {
        const shieldAmt = def.effects?.shieldAmount ?? 55;
        const shieldDur = def.effects?.shieldDuration ?? 6;
        const wardDur = def.effects?.mindWardDuration ?? 6;
        caster.addStatus({
          id: "shield",
          kind: "shield",
          remaining: shieldDur,
          potency: shieldAmt,
          sourceAbilityId: def.id,
        });
        caster.addStatus({
          id: "mind_ward",
          kind: "mind_ward",
          remaining: wardDur,
          potency: 1,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "РАССУДОК", ASPECT_COLOR.mind);
        await this.vfx.mindWard(caster.center.x, caster.center.y, caster.cardSize * 0.6);
        break;
      }
      case "terror_chorus": {
        const fearDur = def.effects?.fearDuration ?? 2;
        const sealFear = def.effects?.willSealFearDuration ?? 3;
        const sealBonus = def.effects?.willSealBonusDamage ?? 8;
        const enemies = this.livingEnemies();
        const centers = enemies.map((u) => ({ ...u.center }));
        await this.vfx.terrorChorus(from, centers, () => {
          for (const u of this.livingEnemies()) {
            const sealed = u.hasStatus("will_seal");
            let dmg = def.damage;
            if (sealed) dmg += sealBonus;
            this.dealAbilityDamage(caster, u, dmg, def);
            u.addStatus({
              id: "fear",
              kind: "fear",
              remaining: sealed ? sealFear : fearDur,
              potency: 1,
              sourceAbilityId: def.id,
            });
            this.interruptUnitCast(u);
            this.vfx.floatingText(
              u.center.x,
              u.center.y - 20,
              sealed ? "УЖАС+" : "УЖАС",
              ASPECT_COLOR.mind,
            );
          }
        });
        break;
      }
      case "dark_spike": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const to = this.cellCenter(aim);
        await this.vfx.darkSpike(from, to, () => {
          const hit = this.occupantAtImpact(aim, to);
          if (!hit) return;
          this.dealAbilityDamage(caster, hit, def.damage, def);
        });
        break;
      }
      case "gloom_seal": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const sealDur = def.effects?.gloomSealDuration ?? 6;
        await this.vfx.gloomSeal(from, to, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          clicked.addStatus({
            id: "gloom_seal",
            kind: "gloom_seal",
            remaining: sealDur,
            potency: 1,
            sourceAbilityId: def.id,
          });
          this.vfx.floatingText(clicked.center.x, clicked.center.y - 20, "ПЕЧАТЬ", ASPECT_COLOR.dark);
        });
        break;
      }
      case "gloom_rupture": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const sealed = clicked.hasStatus("gloom_seal");
        const markedDmg = def.effects?.gloomSealMarkedDamage ?? 52;
        await this.vfx.gloomRupture(from, to, sealed, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          const stillSealed = clicked.hasStatus("gloom_seal");
          const dmg = stillSealed ? markedDmg : def.damage;
          this.dealAbilityDamage(caster, clicked, dmg, def);
          if (stillSealed) {
            clicked.clearStatus("gloom_seal");
            this.vfx.floatingText(clicked.center.x, clicked.center.y - 28, "СРЫВ", ASPECT_COLOR.dark);
          }
        });
        break;
      }
      case "incorporeal": {
        const hideDur = def.effects?.damageTakenReduceDuration ?? 5;
        const hideMult = def.effects?.damageTakenReduceMult ?? 0.65;
        caster.addStatus({
          id: "incorporeal",
          kind: "incorporeal",
          remaining: hideDur,
          potency: hideMult,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "ТЕНЬ", ASPECT_COLOR.dark);
        await this.vfx.incorporeal(caster.center.x, caster.center.y, caster.cardSize * 0.58);
        break;
      }
      case "black_terror": {
        const debuffDur = def.effects?.atkDebuffDuration ?? 4;
        const debuffMult = def.effects?.atkDebuffMult ?? 0.7;
        const enemies = this.livingEnemies();
        const centers = enemies.map((u) => ({ ...u.center }));
        await this.vfx.blackTerror(from, centers, () => {
          for (const u of this.livingEnemies()) {
            this.dealAbilityDamage(caster, u, def.damage, def);
            u.addStatus({
              id: "atk_debuff",
              kind: "atk_debuff",
              remaining: debuffDur,
              potency: debuffMult,
              sourceAbilityId: def.id,
            });
            this.vfx.floatingText(u.center.x, u.center.y - 20, "УЖАС", ASPECT_COLOR.dark);
          }
        });
        break;
      }
      case "gloom_veil": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        if (this.unitAtCell(aim)) {
          this.hud.showToast("Нужна пустая клетка");
          return;
        }
        const hits = gloomVeilCells(aim);
        const centers = hits.map((pos) => this.cellCenter(pos));
        const slowDur = def.effects?.slowDuration ?? 4;
        const slowPot = def.effects?.slowPotency ?? attackSpeedReduceToSlowPotency(0.35);
        await this.vfx.gloomVeil(this.cellCenter(aim), centers, CELL, () => {
          for (const pos of hits) {
            const u = this.unitAtCell(pos);
            if (!u) continue;
            u.addStatus({
              id: "slow",
              kind: "slow",
              remaining: slowDur,
              potency: slowPot,
              sourceAbilityId: def.id,
            });
            this.vfx.floatingText(u.center.x, u.center.y - 20, "ПЕЛЕНА", ASPECT_COLOR.dark);
          }
        });
        break;
      }
      case "eclipse_wedge": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        const hits = eclipseWedgeCells(aim);
        const centers = hits.map((h) => ({
          x: this.cellCenter(h.pos).x,
          y: this.cellCenter(h.pos).y,
          full: h.full,
        }));
        const secondaryRatio = def.effects?.zoneSecondaryRatio ?? 18 / 28;
        const sealBonus = def.effects?.eclipseWedgeSealBonus ?? 8;
        await this.vfx.eclipseWedge(this.cellCenter(aim), centers, CELL, () => {
          for (const hit of hits) {
            const u = this.unitAtCell(hit.pos);
            if (!u) continue;
            let dmg = hit.full ? def.damage : def.damage * secondaryRatio;
            if (u.hasStatus("gloom_seal")) dmg += sealBonus;
            this.dealAbilityDamage(caster, u, dmg, def);
            this.vfx.floatingText(u.center.x, u.center.y - 20, "КЛИН", ASPECT_COLOR.dark);
          }
        });
        break;
      }
      case "umbral_harvest": {
        if (!clicked || !clicked.alive) return;
        const aim = { ...clicked.pos };
        const to = this.cellCenter(aim);
        const healAmt = def.effects?.healAmount ?? 15;
        await this.vfx.umbralHarvest(from, to, () => {
          if (!this.sameEnemyOnCell(clicked, aim, to)) return;
          this.dealAbilityDamage(caster, clicked, def.damage, def);
          const healed = caster.heal(healAmt);
          if (healed > 0) {
            this.vfx.floatingText(
              caster.center.x,
              caster.center.y - 24,
              `+${Math.ceil(healed)}`,
              0x6fcf6a,
            );
            this.statsTracker.noteHeroAbilityHeal(def.id, healed);
          }
        });
        break;
      }
      case "void_mire": {
        const aim = this.aimCell(cell, clicked);
        if (!aim) return;
        this.spawnVoidMire(aim, def);
        const cells = voidMireCells(aim).map((pos) => this.cellCenter(pos));
        await this.vfx.voidMireArm(cells, CELL);
        break;
      }
      case "dark_echo": {
        const dur = def.effects?.darkEchoDuration ?? 6;
        caster.addStatus({
          id: "dark_echo",
          kind: "dark_echo",
          remaining: dur,
          potency: 1,
          sourceAbilityId: def.id,
        });
        this.vfx.floatingText(caster.center.x, caster.center.y - 20, "ОТЗВУК", ASPECT_COLOR.dark);
        await this.vfx.darkEcho(caster.center.x, caster.center.y, caster.cardSize * 0.58);
        break;
      }
      default:
        break;
    }
  }

  private clearAllTwinBonds(): void {
    for (const u of this.units) {
      if (u.hasStatus("twin_bonds")) u.clearStatus("twin_bonds");
    }
  }

  private findBlightTransferTarget(from: Unit): Unit | null {
    const candidates = this.livingEnemies()
      .filter((u) => u !== from)
      .map((u) => ({
        u,
        dist: Math.abs(u.pos.col - from.pos.col) + Math.abs(u.pos.row - from.pos.row),
      }))
      .filter((c) => c.dist >= 1 && c.dist <= 2);
    if (!candidates.length) return null;
    candidates.sort((a, b) => a.dist - b.dist || b.u.hp - a.u.hp);
    return candidates[0]!.u;
  }

  private maybeMirrorTwinBondDamage(victim: Unit, dealt: number): void {
    if (this.twinBondMirroring || dealt <= 0 || !victim.alive) return;
    const bond = victim.statuses.find((s) => s.kind === "twin_bonds");
    if (!bond?.linkPartnerId) return;
    const partner = this.units.find((u) => u.id === bond.linkPartnerId && u.alive) ?? null;
    if (!partner) {
      victim.clearStatus("twin_bonds");
      return;
    }
    const frac = bond.potency > 0 ? bond.potency : 0.4;
    const mirror = Math.round(dealt * frac);
    if (mirror <= 0) return;
    this.twinBondMirroring = true;
    try {
      const result = partner.applyDamage(mirror, {
        packet: { channel: "magical", range: "ranged", isRiposte: true },
      });
      partner.flash(ASPECT_COLOR.witchcraft);
      if (result.dealt > 0) {
        this.vfx.floatingText(
          partner.center.x,
          partner.center.y - 18,
          `${result.dealt}`,
          ASPECT_COLOR.witchcraft,
        );
      }
      if (!partner.alive) {
        this.vfx.floatingText(partner.center.x, partner.center.y, "ПАЛ", 0xc45a4a);
        victim.clearStatus("twin_bonds");
      }
      if (result.castBroken) this.showCastInterrupted(partner);
    } finally {
      this.twinBondMirroring = false;
    }
  }

  private spawnHexField(pos: GridPos, def: AbilityDef): void {
    const delay = def.effects?.reactionDelay ?? 1.5;
    const damage = def.damage;
    const blindDuration = def.effects?.blindDuration ?? 3;
    const blindPotency = def.effects?.blindPotency ?? 0.3;
    const existing = this.hexFields.find((f) => f.pos.col === pos.col && f.pos.row === pos.row);
    if (existing) {
      existing.remaining = delay;
      existing.delay = delay;
      existing.damage = damage;
      existing.blindDuration = blindDuration;
      existing.blindPotency = blindPotency;
      return;
    }
    const gfx = new Graphics();
    this.drawHexFieldGfx(gfx, pos, 0);
    this.telegraphLayer.addChild(gfx);
    this.hexFields.push({
      pos: { ...pos },
      remaining: delay,
      delay,
      damage,
      blindDuration,
      blindPotency,
      gfx,
    });
  }

  private drawHexFieldGfx(gfx: Graphics, origin: GridPos, progress: number): void {
    gfx.clear();
    const anchor = this.cellCenter(origin);
    const cells = hexFieldCells(origin);
    const pulse = 0.55 + Math.sin(progress * Math.PI * 6) * 0.2;
    gfx.circle(anchor.x, anchor.y, CELL * 0.16).stroke({
      color: 0xa57ad4,
      width: 2,
      alpha: 0.45 + progress * 0.4,
    });
    for (const pos of cells) {
      const c = this.cellCenter(pos);
      gfx.circle(c.x, c.y, CELL * 0.28).stroke({
        color: 0x7a4aa8,
        width: 2,
        alpha: (0.35 + progress * 0.5) * pulse,
      });
      gfx.moveTo(anchor.x, anchor.y).lineTo(c.x, c.y).stroke({
        color: 0x7a4aa8,
        width: 1,
        alpha: 0.2 + progress * 0.35,
      });
    }
  }

  private updateHexFields(dt: number): void {
    if (!this.hexFields.length) return;
    const keep: HexFieldArm[] = [];
    for (const field of this.hexFields) {
      field.remaining -= dt;
      const progress = 1 - Math.max(0, field.remaining) / field.delay;
      this.drawHexFieldGfx(field.gfx, field.pos, progress);
      if (field.remaining > 0) {
        keep.push(field);
        continue;
      }
      field.gfx.destroy();
      const corners = hexFieldCells(field.pos);
      const centers = corners.map((pos) => this.cellCenter(pos));
      const anchor = this.cellCenter(field.pos);
      const damage = field.damage;
      const blindDur = field.blindDuration;
      const blindPot = field.blindPotency;
      void this.vfx.hexFieldDetonate(anchor, centers, CELL, () => {
        for (const pos of corners) {
          const u = this.unitAtCell(pos);
          if (!u) continue;
          this.dealAbilityDamage(this.hero, u, damage, ABILITIES.hex_field);
          u.addStatus({
            id: "blind",
            kind: "blind",
            remaining: blindDur,
            potency: blindPot,
            sourceAbilityId: "hex_field",
          });
          this.vfx.floatingText(u.center.x, u.center.y - 20, "СГЛАЗ", ASPECT_COLOR.witchcraft);
        }
      });
    }
    this.hexFields = keep;
  }

  private clearHexFields(): void {
    for (const field of this.hexFields) field.gfx.destroy();
    this.hexFields = [];
  }

  private spawnHuntTrap(pos: GridPos, def: AbilityDef): void {
    const duration = def.effects?.trapDuration ?? 10;
    const root = def.effects?.rootDuration ?? 1.5;
    const existing = this.huntTraps.find((f) => f.pos.col === pos.col && f.pos.row === pos.row);
    if (existing) {
      existing.remaining = duration;
      existing.damage = def.damage;
      existing.rootDuration = root;
      return;
    }
    const gfx = new Graphics();
    this.drawHuntTrapGfx(gfx, pos);
    this.telegraphLayer.addChild(gfx);
    this.huntTraps.push({
      pos: { ...pos },
      remaining: duration,
      damage: def.damage,
      rootDuration: root,
      gfx,
    });
  }

  private drawHuntTrapGfx(gfx: Graphics, pos: GridPos): void {
    gfx.clear();
    const c = this.cellCenter(pos);
    gfx.circle(c.x, c.y, CELL * 0.2).stroke({ color: 0xa3b56a, width: 2.5, alpha: 0.75 });
    gfx.circle(c.x, c.y, CELL * 0.08).fill({ color: 0x708050, alpha: 0.65 });
  }

  private triggerHuntTrap(field: HuntTrapField, target: Unit): void {
    field.gfx.destroy();
    this.huntTraps = this.huntTraps.filter((f) => f !== field);
    const at = this.cellCenter(field.pos);
    const dmg = field.damage;
    const rootDur = field.rootDuration;
    void this.vfx.steelSnareTrigger(at, () => {
      if (!target.alive) return;
      this.dealAbilityDamage(this.hero, target, dmg, ABILITIES.steel_snare);
      target.addStatus({
        id: "root",
        kind: "root",
        remaining: rootDur,
        potency: 1,
        sourceAbilityId: "steel_snare",
      });
      this.vfx.floatingText(target.center.x, target.center.y - 20, "КАПКАН", ASPECT_COLOR.hunt);
    });
  }

  private updateHuntTraps(dt: number): void {
    if (!this.huntTraps.length) return;
    const keep: HuntTrapField[] = [];
    for (const field of this.huntTraps) {
      field.remaining -= dt;
      const u = this.unitAtCell(field.pos);
      if (u?.alive && u.team === "enemy") {
        this.triggerHuntTrap(field, u);
        continue;
      }
      const pulse = 0.85 + Math.sin(field.remaining * 4) * 0.15;
      field.gfx.alpha = Math.min(1, field.remaining / 0.4) * pulse;
      this.drawHuntTrapGfx(field.gfx, field.pos);
      if (field.remaining > 0) keep.push(field);
      else field.gfx.destroy();
    }
    this.huntTraps = keep;
  }

  private clearHuntTraps(): void {
    for (const field of this.huntTraps) field.gfx.destroy();
    this.huntTraps = [];
  }

  private spawnSilentNoose(pos: GridPos, def: AbilityDef): void {
    const delay = def.effects?.reactionDelay ?? 2;
    const damage = def.damage;
    const slowDuration = def.effects?.slowDuration ?? 3;
    const slowPotency = def.effects?.slowPotency ?? attackSpeedReduceToSlowPotency(0.25);
    const markBonus = def.effects?.hunterMarkBonus ?? 8;
    const existing = this.silentNooses.find((f) => f.pos.col === pos.col && f.pos.row === pos.row);
    if (existing) {
      existing.remaining = delay;
      existing.delay = delay;
      existing.damage = damage;
      existing.slowDuration = slowDuration;
      existing.slowPotency = slowPotency;
      existing.markBonus = markBonus;
      return;
    }
    const gfx = new Graphics();
    this.drawSilentNooseGfx(gfx, pos, 0);
    this.telegraphLayer.addChild(gfx);
    this.silentNooses.push({
      pos: { ...pos },
      remaining: delay,
      delay,
      damage,
      slowDuration,
      slowPotency,
      markBonus,
      gfx,
    });
  }

  private drawSilentNooseGfx(gfx: Graphics, origin: GridPos, progress: number): void {
    gfx.clear();
    const anchor = this.cellCenter(origin);
    const cells = silentNooseCells(origin);
    const pulse = 0.55 + Math.sin(progress * Math.PI * 6) * 0.2;
    gfx.circle(anchor.x, anchor.y, CELL * 0.16).stroke({
      color: 0xa3b56a,
      width: 2,
      alpha: 0.45 + progress * 0.4,
    });
    for (const pos of cells) {
      const c = this.cellCenter(pos);
      gfx.circle(c.x, c.y, CELL * 0.28).stroke({
        color: 0x7a8a50,
        width: 2,
        alpha: (0.35 + progress * 0.5) * pulse,
      });
      gfx.moveTo(anchor.x, anchor.y).lineTo(c.x, c.y).stroke({
        color: 0x7a8a50,
        width: 1,
        alpha: 0.2 + progress * 0.35,
      });
    }
  }

  private updateSilentNooses(dt: number): void {
    if (!this.silentNooses.length) return;
    const keep: SilentNooseField[] = [];
    for (const field of this.silentNooses) {
      field.remaining -= dt;
      const progress = 1 - Math.max(0, field.remaining) / field.delay;
      this.drawSilentNooseGfx(field.gfx, field.pos, progress);
      if (field.remaining > 0) {
        keep.push(field);
        continue;
      }
      field.gfx.destroy();
      const corners = silentNooseCells(field.pos);
      const centers = corners.map((pos) => this.cellCenter(pos));
      const anchor = this.cellCenter(field.pos);
      const damage = field.damage;
      const slowDur = field.slowDuration;
      const slowPot = field.slowPotency;
      const markBonus = field.markBonus;
      void this.vfx.silentNooseDetonate(anchor, centers, CELL, () => {
        for (const pos of corners) {
          const u = this.unitAtCell(pos);
          if (!u) continue;
          let dmg = damage;
          if (u.hasStatus("hunter_mark")) dmg += markBonus;
          this.dealAbilityDamage(this.hero, u, dmg, ABILITIES.silent_noose);
          u.addStatus({
            id: "slow",
            kind: "slow",
            remaining: slowDur,
            potency: slowPot,
            sourceAbilityId: "silent_noose",
          });
          this.vfx.floatingText(u.center.x, u.center.y - 20, "ПЕТЛЯ", ASPECT_COLOR.hunt);
        }
      });
    }
    this.silentNooses = keep;
  }

  private clearSilentNooses(): void {
    for (const field of this.silentNooses) field.gfx.destroy();
    this.silentNooses = [];
  }

  private spawnVoidMire(pos: GridPos, def: AbilityDef): void {
    const delay = def.effects?.reactionDelay ?? 1.5;
    const damage = def.damage;
    const rootDuration = def.effects?.rootDuration ?? 1.2;
    const sealBonus = def.effects?.voidMireSealBonus ?? 8;
    const existing = this.voidMireFields.find((f) => f.pos.col === pos.col && f.pos.row === pos.row);
    if (existing) {
      existing.remaining = delay;
      existing.delay = delay;
      existing.damage = damage;
      existing.rootDuration = rootDuration;
      existing.sealBonus = sealBonus;
      return;
    }
    const gfx = new Graphics();
    this.drawVoidMireGfx(gfx, pos, 0);
    this.telegraphLayer.addChild(gfx);
    this.voidMireFields.push({
      pos: { ...pos },
      remaining: delay,
      delay,
      damage,
      rootDuration,
      sealBonus,
      gfx,
    });
  }

  private drawVoidMireGfx(gfx: Graphics, origin: GridPos, progress: number): void {
    gfx.clear();
    const packs = voidMireCells(origin);
    const pulse = 0.55 + Math.sin(progress * Math.PI * 6) * 0.2;
    for (const pos of packs) {
      const c = this.cellCenter(pos);
      gfx.ellipse(c.x, c.y, CELL * 0.2, CELL * 0.12).stroke({
        color: 0x8a74b0,
        width: 2,
        alpha: (0.35 + progress * 0.5) * pulse,
      });
      gfx.ellipse(c.x, c.y + 4, CELL * 0.12, CELL * 0.07).fill({
        color: 0x2a1e3a,
        alpha: (0.2 + progress * 0.35) * pulse,
      });
    }
  }

  private updateVoidMireFields(dt: number): void {
    if (!this.voidMireFields.length) return;
    const keep: VoidMireField[] = [];
    for (const field of this.voidMireFields) {
      field.remaining -= dt;
      const progress = 1 - Math.max(0, field.remaining) / field.delay;
      this.drawVoidMireGfx(field.gfx, field.pos, progress);
      if (field.remaining > 0) {
        keep.push(field);
        continue;
      }
      field.gfx.destroy();
      const packs = voidMireCells(field.pos);
      const centers = packs.map((pos) => this.cellCenter(pos));
      const damage = field.damage;
      const rootDur = field.rootDuration;
      const sealBonus = field.sealBonus;
      void this.vfx.voidMireDetonate(centers, CELL, () => {
        for (const pos of packs) {
          const u = this.unitAtCell(pos);
          if (!u) continue;
          let dmg = damage;
          if (u.hasStatus("gloom_seal")) dmg += sealBonus;
          this.dealAbilityDamage(this.hero, u, dmg, ABILITIES.void_mire);
          u.addStatus({
            id: "root",
            kind: "root",
            remaining: rootDur,
            potency: 1,
            sourceAbilityId: "void_mire",
          });
          this.vfx.floatingText(u.center.x, u.center.y - 20, "ТРЯСИНА", ASPECT_COLOR.dark);
        }
      });
    }
    this.voidMireFields = keep;
  }

  private clearVoidMireFields(): void {
    for (const field of this.voidMireFields) field.gfx.destroy();
    this.voidMireFields = [];
  }

  private mechDeviceOnCell(pos: GridPos, allowKind?: "trap" | "charge"): boolean {
    const same = (p: GridPos) => p.col === pos.col && p.row === pos.row;
    if (this.mechTurrets.some((f) => same(f.pos))) return true;
    if (allowKind !== "trap" && this.mechTraps.some((f) => same(f.pos))) return true;
    if (allowKind !== "charge" && this.mechCharges.some((f) => same(f.pos))) return true;
    return false;
  }

  private mechDeviceCenters(): { x: number; y: number }[] {
    const out: { x: number; y: number }[] = [];
    for (const f of this.mechTurrets) out.push(this.cellCenter(f.pos));
    for (const f of this.mechTraps) out.push(this.cellCenter(f.pos));
    for (const f of this.mechCharges) out.push(this.cellCenter(f.pos));
    return out;
  }

  private spawnMechTurret(pos: GridPos, def: AbilityDef): void {
    this.clearMechTurrets();
    const duration = def.effects?.turretDuration ?? 6;
    const interval = def.effects?.turretInterval ?? 1.5;
    const range = def.effects?.turretRange ?? 2;
    const gfx = new Graphics();
    this.drawMechTurretGfx(gfx, pos);
    this.telegraphLayer.addChild(gfx);
    this.mechTurrets.push({
      pos: { ...pos },
      remaining: duration,
      interval,
      shotCd: 0,
      damage: def.damage,
      range,
      gfx,
    });
  }

  private drawMechTurretGfx(gfx: Graphics, pos: GridPos): void {
    gfx.clear();
    const c = this.cellCenter(pos);
    gfx.roundRect(c.x - CELL * 0.22, c.y - CELL * 0.22, CELL * 0.44, CELL * 0.44, 5).fill({
      color: 0x4a5560,
      alpha: 0.55,
    });
    gfx.roundRect(c.x - CELL * 0.22, c.y - CELL * 0.22, CELL * 0.44, CELL * 0.44, 5).stroke({
      color: 0xa8b0bc,
      width: 2,
      alpha: 0.9,
    });
    gfx.circle(c.x, c.y, CELL * 0.1).fill({ color: 0xd8dee8, alpha: 0.7 });
  }

  private nearestEnemyInManhattan(origin: GridPos, range: number): Unit | null {
    let best: Unit | null = null;
    let bestDist = Infinity;
    for (const u of this.livingEnemies()) {
      const d = Math.abs(u.pos.col - origin.col) + Math.abs(u.pos.row - origin.row);
      if (d > range) continue;
      if (d < bestDist || (d === bestDist && (!best || u.pos.col < best.pos.col))) {
        best = u;
        bestDist = d;
      }
    }
    return best;
  }

  private fireMechTurret(field: MechTurretField): void {
    const target = this.nearestEnemyInManhattan(field.pos, field.range);
    if (!target) return;
    const from = this.cellCenter(field.pos);
    const to = { ...target.center };
    const dmg = field.damage;
    void this.vfx.assaultTurretShot(from, to, () => {
      if (!target.alive) return;
      this.dealAbilityDamage(this.hero, target, dmg, ABILITIES.assault_turret);
    });
  }

  private updateMechTurrets(dt: number): void {
    if (!this.mechTurrets.length) return;
    const keep: MechTurretField[] = [];
    for (const field of this.mechTurrets) {
      field.remaining -= dt;
      field.shotCd -= dt;
      const pulse = 0.85 + Math.sin(field.remaining * 5) * 0.15;
      field.gfx.alpha = Math.min(1, field.remaining / 0.35) * pulse;
      this.drawMechTurretGfx(field.gfx, field.pos);
      if (field.shotCd <= 0 && field.remaining > 0) {
        field.shotCd = field.interval;
        this.fireMechTurret(field);
      }
      if (field.remaining > 0) keep.push(field);
      else field.gfx.destroy();
    }
    this.mechTurrets = keep;
  }

  private clearMechTurrets(): void {
    for (const field of this.mechTurrets) field.gfx.destroy();
    this.mechTurrets = [];
  }

  private spawnMechTrap(pos: GridPos, def: AbilityDef): void {
    const duration = def.effects?.trapDuration ?? 10;
    const stun = def.effects?.stunDuration ?? 1.2;
    const existing = this.mechTraps.find((f) => f.pos.col === pos.col && f.pos.row === pos.row);
    if (existing) {
      existing.remaining = duration;
      existing.damage = def.damage;
      existing.stunDuration = stun;
      return;
    }
    if (this.mechDeviceOnCell(pos)) {
      this.removeMechDevicesAt(pos);
    }
    const gfx = new Graphics();
    this.drawMechTrapGfx(gfx, pos);
    this.telegraphLayer.addChild(gfx);
    this.mechTraps.push({
      pos: { ...pos },
      remaining: duration,
      damage: def.damage,
      stunDuration: stun,
      gfx,
    });
  }

  private drawMechTrapGfx(gfx: Graphics, pos: GridPos): void {
    gfx.clear();
    const c = this.cellCenter(pos);
    gfx.circle(c.x, c.y, CELL * 0.2).stroke({ color: 0xa8b0bc, width: 2.5, alpha: 0.75 });
    gfx.circle(c.x, c.y, CELL * 0.08).fill({ color: 0x708090, alpha: 0.65 });
  }

  private triggerMechTrap(field: MechTrapField, target: Unit): void {
    field.gfx.destroy();
    this.mechTraps = this.mechTraps.filter((f) => f !== field);
    const at = this.cellCenter(field.pos);
    const dmg = field.damage;
    const stunDur = field.stunDuration;
    void this.vfx.springTrapTrigger(at, () => {
      if (!target.alive) return;
      this.dealAbilityDamage(this.hero, target, dmg, ABILITIES.spring_trap);
      target.addStatus({
        id: "stun",
        kind: "stun",
        remaining: stunDur,
        potency: 1,
        sourceAbilityId: "spring_trap",
      });
      this.vfx.floatingText(target.center.x, target.center.y - 20, "КАПКАН", ASPECT_COLOR.mechanics);
    });
  }

  private updateMechTraps(dt: number): void {
    if (!this.mechTraps.length) return;
    const keep: MechTrapField[] = [];
    for (const field of this.mechTraps) {
      field.remaining -= dt;
      const u = this.unitAtCell(field.pos);
      if (u?.alive && u.team === "enemy") {
        this.triggerMechTrap(field, u);
        continue;
      }
      const pulse = 0.85 + Math.sin(field.remaining * 4) * 0.15;
      field.gfx.alpha = Math.min(1, field.remaining / 0.4) * pulse;
      this.drawMechTrapGfx(field.gfx, field.pos);
      if (field.remaining > 0) keep.push(field);
      else field.gfx.destroy();
    }
    this.mechTraps = keep;
  }

  private clearMechTraps(): void {
    for (const field of this.mechTraps) field.gfx.destroy();
    this.mechTraps = [];
  }

  private spawnMechCharge(pos: GridPos, def: AbilityDef): void {
    const delay = def.effects?.chargeDelay ?? 2;
    const existing = this.mechCharges.find((f) => f.pos.col === pos.col && f.pos.row === pos.row);
    if (existing) {
      existing.remaining = delay;
      existing.delay = delay;
      existing.damage = def.damage;
      return;
    }
    if (this.mechDeviceOnCell(pos)) this.removeMechDevicesAt(pos);
    const gfx = new Graphics();
    this.drawMechChargeGfx(gfx, pos, 0);
    this.telegraphLayer.addChild(gfx);
    this.mechCharges.push({
      pos: { ...pos },
      remaining: delay,
      delay,
      damage: def.damage,
      gfx,
    });
  }

  private drawMechChargeGfx(gfx: Graphics, pos: GridPos, progress: number): void {
    gfx.clear();
    const c = this.cellCenter(pos);
    const pulse = 0.55 + Math.sin(progress * Math.PI * 8) * 0.25;
    gfx.circle(c.x, c.y, CELL * 0.18).stroke({
      color: 0xa8b0bc,
      width: 2.5,
      alpha: 0.45 + progress * 0.45,
    });
    gfx.circle(c.x, c.y, CELL * 0.08).fill({ color: 0xffd080, alpha: 0.4 + pulse * 0.4 });
  }

  private detonateMechCharge(field: MechChargeField): void {
    field.gfx.destroy();
    const at = this.cellCenter(field.pos);
    const pos = { ...field.pos };
    const dmg = field.damage;
    void this.vfx.clockworkChargeDetonate(at, () => {
      const u = this.unitAtCell(pos);
      if (!u) return;
      this.dealAbilityDamage(this.hero, u, dmg, ABILITIES.clockwork_charge);
    });
  }

  private updateMechCharges(dt: number): void {
    if (!this.mechCharges.length) return;
    const keep: MechChargeField[] = [];
    for (const field of this.mechCharges) {
      field.remaining -= dt;
      const progress = 1 - Math.max(0, field.remaining) / field.delay;
      this.drawMechChargeGfx(field.gfx, field.pos, progress);
      if (field.remaining > 0) {
        keep.push(field);
        continue;
      }
      this.detonateMechCharge(field);
    }
    this.mechCharges = keep;
  }

  private clearMechCharges(): void {
    for (const field of this.mechCharges) field.gfx.destroy();
    this.mechCharges = [];
  }

  private spawnGroveTotem(pos: GridPos, def: AbilityDef): void {
    this.clearGroveTotems();
    const duration = def.effects?.totemDuration ?? 6;
    const interval = def.effects?.totemInterval ?? 1.5;
    const gfx = new Graphics();
    this.drawGroveTotemGfx(gfx, pos);
    this.telegraphLayer.addChild(gfx);
    this.groveTotems.push({
      pos: { ...pos },
      remaining: duration,
      interval,
      shotCd: 0,
      damage: def.damage,
      gfx,
    });
  }

  private drawGroveTotemGfx(gfx: Graphics, pos: GridPos): void {
    gfx.clear();
    const c = this.cellCenter(pos);
    gfx.roundRect(c.x - CELL * 0.12, c.y - CELL * 0.32, CELL * 0.24, CELL * 0.48, 4).fill({
      color: 0x5a4030,
      alpha: 0.55,
    });
    gfx.roundRect(c.x - CELL * 0.12, c.y - CELL * 0.32, CELL * 0.24, CELL * 0.48, 4).stroke({
      color: ASPECT_COLOR.nature,
      width: 2,
      alpha: 0.9,
    });
    gfx.circle(c.x, c.y - CELL * 0.32, CELL * 0.14).fill({ color: 0x6aaa62, alpha: 0.7 });
  }

  private fireGroveTotem(field: GroveTotemField): void {
    const cells = groveTotemCells(field.pos);
    const origin = this.cellCenter(field.pos);
    const centers = cells.map((pos) => this.cellCenter(pos));
    const dmg = field.damage;
    void this.vfx.groveTotemPulse(origin, centers, () => {
      for (const pos of cells) {
        const u = this.unitAtCell(pos);
        if (!u) continue;
        this.dealAbilityDamage(this.hero, u, dmg, ABILITIES.grove_totem);
      }
    });
  }

  private updateGroveTotems(dt: number): void {
    if (!this.groveTotems.length) return;
    const keep: GroveTotemField[] = [];
    for (const field of this.groveTotems) {
      field.remaining -= dt;
      field.shotCd -= dt;
      const pulse = 0.85 + Math.sin(field.remaining * 5) * 0.15;
      field.gfx.alpha = Math.min(1, field.remaining / 0.35) * pulse;
      this.drawGroveTotemGfx(field.gfx, field.pos);
      if (field.shotCd <= 0 && field.remaining > 0) {
        field.shotCd = field.interval;
        this.fireGroveTotem(field);
      }
      if (field.remaining > 0) keep.push(field);
      else field.gfx.destroy();
    }
    this.groveTotems = keep;
  }

  private clearGroveTotems(): void {
    for (const field of this.groveTotems) field.gfx.destroy();
    this.groveTotems = [];
  }

  private spawnBriarGrowthField(pos: GridPos, def: AbilityDef): void {
    const duration = def.effects?.briarGrowthDuration ?? 4;
    const dps = def.effects?.briarGrowthDps ?? 6;
    const slowDuration = def.effects?.slowDuration ?? 3;
    const slowPotency = def.effects?.slowPotency ?? attackSpeedReduceToSlowPotency(0.25);
    const existing = this.briarGrowthFields.find((f) => f.pos.col === pos.col && f.pos.row === pos.row);
    if (existing) {
      existing.remaining = duration;
      existing.duration = duration;
      existing.dps = dps;
      existing.slowDuration = slowDuration;
      existing.slowPotency = slowPotency;
      existing.elapsed = 0;
      existing.lastTick = -1;
      this.briarGrowthTick(existing);
      existing.lastTick = 0;
      return;
    }
    const c = this.cellCenter(pos);
    const gfx = new Graphics();
    this.drawBriarGrowthGfx(gfx, c.x, c.y);
    this.telegraphLayer.addChild(gfx);
    const field: BriarGrowthField = {
      pos: { ...pos },
      remaining: duration,
      duration,
      dps,
      slowDuration,
      slowPotency,
      lastTick: -1,
      elapsed: 0,
      gfx,
    };
    this.briarGrowthFields.push(field);
    this.briarGrowthTick(field);
    field.lastTick = 0;
  }

  private drawBriarGrowthGfx(gfx: Graphics, x: number, y: number): void {
    gfx.clear();
    gfx.ellipse(x, y + 6, CELL * 0.34, CELL * 0.18).fill({ color: 0x2a4a28, alpha: 0.55 });
    gfx.ellipse(x, y + 6, CELL * 0.34, CELL * 0.18).stroke({
      color: ASPECT_COLOR.nature,
      width: 2,
      alpha: 0.85,
    });
    for (const a of [0.4, 1.6, 2.8, 4.2]) {
      gfx
        .moveTo(x, y)
        .lineTo(x + Math.cos(a) * CELL * 0.22, y + Math.sin(a) * CELL * 0.22)
        .stroke({ color: 0xb8e0a0, width: 1.6, alpha: 0.7 });
    }
  }

  private briarGrowthTick(field: BriarGrowthField): void {
    const u = this.unitAtCell(field.pos);
    if (!u?.alive || u.team !== "enemy") return;
    this.dealAbilityDamage(this.hero, u, field.dps, ABILITIES.briar_growth);
    u.addStatus({
      id: "slow",
      kind: "slow",
      remaining: field.slowDuration,
      potency: field.slowPotency,
      sourceAbilityId: "briar_growth",
    });
  }

  private updateBriarGrowthFields(dt: number): void {
    if (!this.briarGrowthFields.length) return;
    const keep: BriarGrowthField[] = [];
    for (const field of this.briarGrowthFields) {
      field.remaining -= dt;
      field.elapsed += dt;
      const tickIndex = Math.floor(field.elapsed);
      if (tickIndex > field.lastTick) {
        const upto = Math.min(field.duration - 1, tickIndex);
        for (let t = field.lastTick + 1; t <= upto; t++) this.briarGrowthTick(field);
        field.lastTick = upto;
      }
      const c = this.cellCenter(field.pos);
      const pulse = 0.9 + Math.sin(field.remaining * 6) * 0.1;
      field.gfx.alpha = Math.min(1, field.remaining / 0.4) * pulse;
      this.drawBriarGrowthGfx(field.gfx, c.x, c.y);
      if (field.remaining > 0) keep.push(field);
      else field.gfx.destroy();
    }
    this.briarGrowthFields = keep;
  }

  private clearBriarGrowthFields(): void {
    for (const field of this.briarGrowthFields) field.gfx.destroy();
    this.briarGrowthFields = [];
  }

  private spawnOblivionField(pos: GridPos, def: AbilityDef): void {
    const duration = def.effects?.oblivionFieldDuration ?? 5;
    const existing = this.oblivionFields.find(
      (f) => f.pos.col === pos.col && f.pos.row === pos.row,
    );
    if (existing) {
      existing.remaining = duration;
      return;
    }
    const c = this.cellCenter(pos);
    const gfx = new Graphics();
    this.drawOblivionFieldGfx(gfx, c.x, c.y);
    this.telegraphLayer.addChild(gfx);
    this.oblivionFields.push({
      pos: { ...pos },
      remaining: duration,
      gfx,
    });
  }

  private drawOblivionFieldGfx(gfx: Graphics, x: number, y: number): void {
    gfx.clear();
    gfx.circle(x, y, CELL * 0.28).stroke({ color: ASPECT_COLOR.mind, width: 2, alpha: 0.75 });
    gfx.circle(x, y, CELL * 0.14).fill({ color: 0xe0a0c4, alpha: 0.22 });
    gfx
      .moveTo(x - CELL * 0.16, y)
      .lineTo(x + CELL * 0.16, y)
      .stroke({ color: 0xffd0e8, width: 1.8, alpha: 0.7 });
  }

  private updateOblivionFields(dt: number): void {
    if (!this.oblivionFields.length) return;
    const keep: OblivionFieldCell[] = [];
    for (const field of this.oblivionFields) {
      field.remaining -= dt;
      const u = this.unitAtCell(field.pos);
      if (u?.alive && u.team === "enemy") {
        const wasSilent = u.hasStatus("silence");
        u.addStatus({
          id: "silence",
          kind: "silence",
          remaining: 0.4,
          potency: 1,
          sourceAbilityId: "oblivion_field",
        });
        if (!wasSilent) this.interruptUnitCast(u);
      }
      const c = this.cellCenter(field.pos);
      const pulse = 0.9 + Math.sin(field.remaining * 5) * 0.1;
      field.gfx.alpha = Math.min(1, field.remaining / 0.4) * pulse;
      this.drawOblivionFieldGfx(field.gfx, c.x, c.y);
      if (field.remaining > 0) keep.push(field);
      else field.gfx.destroy();
    }
    this.oblivionFields = keep;
  }

  private clearOblivionFields(): void {
    for (const field of this.oblivionFields) field.gfx.destroy();
    this.oblivionFields = [];
  }

  private spawnMechSaw(origin: GridPos, def: AbilityDef): void {
    const duration = def.effects?.sawStripDuration ?? 4;
    const dps = def.effects?.sawStripDps ?? def.damage;
    const cells = sawStripCells(origin);
    const existing = this.mechSaws.find(
      (f) => f.origin.col === origin.col && f.origin.row === origin.row,
    );
    if (existing) {
      existing.remaining = duration;
      existing.duration = duration;
      existing.dps = dps;
      existing.cells = cells;
      existing.elapsed = 0;
      existing.lastTick = -1;
      this.mechSawTick(existing);
      existing.lastTick = 0;
      return;
    }
    const gfx = new Graphics();
    this.drawMechSawGfx(gfx, cells);
    this.telegraphLayer.addChild(gfx);
    const field: MechSawField = {
      origin: { ...origin },
      cells,
      remaining: duration,
      duration,
      dps,
      lastTick: -1,
      elapsed: 0,
      gfx,
    };
    this.mechSaws.push(field);
    this.mechSawTick(field);
    field.lastTick = 0;
  }

  private drawMechSawGfx(gfx: Graphics, cells: GridPos[]): void {
    gfx.clear();
    for (const pos of cells) {
      const c = this.cellCenter(pos);
      gfx.ellipse(c.x, c.y + 4, CELL * 0.36, CELL * 0.16).fill({ color: 0x3a424c, alpha: 0.5 });
      gfx
        .moveTo(c.x - CELL * 0.28, c.y)
        .lineTo(c.x + CELL * 0.28, c.y)
        .stroke({ color: 0xa8b0bc, width: 3, alpha: 0.85 });
    }
  }

  private mechSawTick(field: MechSawField): void {
    for (const pos of field.cells) {
      const u = this.unitAtCell(pos);
      if (!u?.alive || u.team !== "enemy") continue;
      this.dealAbilityDamage(this.hero, u, field.dps, ABILITIES.saw_strip);
    }
  }

  private updateMechSaws(dt: number): void {
    if (!this.mechSaws.length) return;
    const keep: MechSawField[] = [];
    for (const field of this.mechSaws) {
      field.remaining -= dt;
      field.elapsed += dt;
      const tickIndex = Math.floor(field.elapsed);
      if (tickIndex > field.lastTick) {
        const upto = Math.min(field.duration - 1, tickIndex);
        for (let t = field.lastTick + 1; t <= upto; t++) this.mechSawTick(field);
        field.lastTick = upto;
      }
      const pulse = 0.9 + Math.sin(field.remaining * 8) * 0.1;
      field.gfx.alpha = Math.min(1, field.remaining / 0.35) * pulse;
      this.drawMechSawGfx(field.gfx, field.cells);
      if (field.remaining > 0) keep.push(field);
      else field.gfx.destroy();
    }
    this.mechSaws = keep;
  }

  private clearMechSaws(): void {
    for (const field of this.mechSaws) field.gfx.destroy();
    this.mechSaws = [];
  }

  private removeMechDevicesAt(pos: GridPos): void {
    const same = (p: GridPos) => p.col === pos.col && p.row === pos.row;
    for (const f of this.mechTurrets.filter((x) => same(x.pos))) f.gfx.destroy();
    this.mechTurrets = this.mechTurrets.filter((f) => !same(f.pos));
    for (const f of this.mechTraps.filter((x) => same(x.pos))) f.gfx.destroy();
    this.mechTraps = this.mechTraps.filter((f) => !same(f.pos));
    for (const f of this.mechCharges.filter((x) => same(x.pos))) f.gfx.destroy();
    this.mechCharges = this.mechCharges.filter((f) => !same(f.pos));
  }

  private triggerMechSalvo(): void {
    for (const turret of [...this.mechTurrets]) this.fireMechTurret(turret);
    for (const charge of [...this.mechCharges]) {
      this.mechCharges = this.mechCharges.filter((f) => f !== charge);
      this.detonateMechCharge(charge);
    }
    for (const trap of [...this.mechTraps]) {
      const u = this.unitAtCell(trap.pos);
      if (u?.alive && u.team === "enemy") this.triggerMechTrap(trap, u);
    }
  }

  private clearMechDevices(): void {
    this.clearMechTurrets();
    this.clearMechTraps();
    this.clearMechCharges();
    this.clearMechSaws();
  }

  /** Сдвиг на 1 клетку ближе к герою. Если занято или за краем - без сдвига. */
  private tryPullTowardHero(u: Unit): void {
    if (!u.alive || u.isImmobile()) return;
    const next = { col: u.pos.col, row: u.pos.row + 1 };
    if (!inBounds(next) || this.unitAtCell(next)) return;
    u.pos = next;
    this.retargetMotion(u);
    this.vfx.floatingText(u.center.x, u.center.y - 28, "СДВИГ", 0xc8c4b8);
    this.interruptUnitCast(u);
  }

  /** Отброс на 1 клетку дальше от героя. Если занято или за краем - без сдвига. */
  private tryKnockbackAway(u: Unit): void {
    if (!u.alive || u.isImmobile()) return;
    const next = { col: u.pos.col, row: u.pos.row - 1 };
    if (!inBounds(next) || this.unitAtCell(next)) return;
    u.pos = next;
    this.retargetMotion(u);
    this.vfx.floatingText(u.center.x, u.center.y - 28, "ОТБРОШЕН", 0xa8c8dc);
    this.interruptUnitCast(u);
  }

  /** Срыв подготовки: спец-способность или сдвиг с клетки. Обычный урон не срывает. */
  private interruptUnitCast(u: Unit): void {
    if (u.team === "player" && u.channel) {
      this.abortHeroChannel();
      return;
    }
    if (!u.interruptCast()) return;
    this.showCastInterrupted(u);
  }

  private showCastInterrupted(u: Unit): void {
    this.vfx.floatingText(u.center.x, u.center.y - 28, "ПРЕРВАНО", 0xe8dc9a);
  }

  private tryStartEnemyCast(u: Unit): void {
    if (!u.alive || u.cast || u.isHardCc() || !u.abilities.length) return;
    if (u.hasStatus("silence") || u.hasStatus("fear") || u.hasStatus("charm")) return;
    if (!this.findAutoTarget(u)) return;
    for (const id of u.abilities) {
      if (!id) continue;
      if ((u.abilityCd[id] ?? 0) > 0) continue;
      const def = ABILITIES[id];
      if (!def || def.targetMode === "passive") continue;
      u.abilityCd[id] = def.cooldown;
      const castTime = def.effects?.castTime ?? 0;
      if (castTime <= 0) {
        void this.resolveEnemyAbility(u, id);
        return;
      }
      u.beginCast(id, castTime);
      u.flash(0x1cf0ff);
      return;
    }
  }

  private async resolveEnemyAbility(caster: Unit, id: AbilityId): Promise<void> {
    if (!caster.alive || this.destroyed) return;
    const def = ABILITIES[id];
    if (!def) return;
    switch (id) {
      case "dark_arrow": {
        const target = this.hero;
        if (!target.alive) return;
        const from = caster.center;
        const to = target.center;
        await this.vfx.projectile(from, to, 0x6a4a8a, { size: 10, trail: true, arc: 14, duration: 0.36 });
        if (!caster.alive || !target.alive || this.destroyed) return;
        this.dealAbilityDamage(caster, target, def.damage, def);
        break;
      }
      case "living_bones": {
        const level = caster.level > 0 ? caster.level : 1;
        this.spawnEnemyMidFight("skeleton_guard", [1], level);
        this.spawnEnemyMidFight("skeleton_archer", [2, 3], level);
        this.vfx.floatingText(caster.center.x, caster.center.y - 36, "ЖИВЫЕ КОСТИ", 0xc8b89a);
        break;
      }
      default:
        break;
    }
  }

  /**
   * Призыв врага посреди боя в свободную клетку (желаемые ряды, иначе ближайшие).
   * Нет места - null.
   */
  private spawnEnemyMidFight(
    kindId: string,
    preferredRows: number[],
    level: number,
  ): Unit | null {
    const kind = getEnemyKind(kindId);
    if (!kind) return null;

    const taken = new Set<string>();
    for (const u of this.units) {
      if (u.team !== "enemy" || !u.alive) continue;
      taken.add(`${u.pos.col}:${u.pos.row}`);
    }

    let cell: GridPos | null = null;
    for (const dist of orderedSpawnDists(preferredRows.length ? preferredRows : kind.spawnRows)) {
      const row = distToGridRow(dist);
      const open: number[] = [];
      for (let col = 0; col < GRID_SIZE; col++) {
        if (!taken.has(`${col}:${row}`)) open.push(col);
      }
      if (!open.length) continue;
      cell = { col: open[Math.floor(Math.random() * open.length)]!, row };
      break;
    }
    if (!cell) return null;

    const scaled = scaleEnemyStats(kind, level, false);
    const seq = this.enemySummonSeq++;
    const defense = kind.defense ?? getEnemyDef(kind.id)?.defense;
    const gates = enemyDefenseGates(kind.weapon, defense);
    const u = new Unit({
      // Суффикс только цифры: noteKill снимает `-\d+$` и получает kind.id.
      id: `${kind.id}-${9000 + seq}`,
      name: kind.name,
      short: kind.short,
      team: "enemy",
      aspect: kind.aspect,
      pos: { ...cell },
      stats: {
        maxHp: scaled.hp,
        atk: scaled.atk,
        autoAttackCd: kind.cd,
        range: kind.reach <= 2 ? "melee" : "ranged",
        reach: kind.reach,
      },
      abilities: kind.abilities ?? [],
      portraitUrl: kind.portraitUrl,
      level,
      sheet: buildEnemyDefenseSheet(defense),
      blockActive: gates.blockActive,
      parryActive: gates.parryActive,
    });
    this.unitsLayer.addChild(u.view);
    this.units.push(u);
    const c = this.cellCenter(u.pos);
    u.view.position.set(c.x, c.y);
    return u;
  }

  private spawnTornado(pos: GridPos, def: AbilityDef): void {
    const c = this.cellCenter(pos);
    const gfx = new Graphics();
    this.drawTornadoGfx(gfx, c.x, c.y);
    this.telegraphLayer.addChild(gfx);
    const field: TornadoField = {
      pos: { ...pos },
      stayElapsed: 0,
      stayIndex: 0,
      lastTick: -1,
      dps: def.effects?.tornadoDps ?? def.damage,
      staySec: def.effects?.tornadoStaySec ?? 3,
      stays: def.effects?.tornadoStays ?? 3,
      gfx,
    };
    this.tornados.push(field);
    this.tornadoTick(field);
    field.lastTick = 0;
  }

  private drawTornadoGfx(gfx: Graphics, x: number, y: number): void {
    gfx.clear();
    gfx.circle(x, y, CELL * 0.38).fill({ color: 0xa8c8dc, alpha: 0.28 });
    gfx.circle(x, y, CELL * 0.38).stroke({ color: 0xd5e6f0, width: 2, alpha: 0.85 });
    gfx.circle(x, y, CELL * 0.18).fill({ color: 0xffffff, alpha: 0.22 });
  }

  private tornadoTick(field: TornadoField): void {
    const u = this.unitAtCell(field.pos);
    if (!u) return;
    this.dealAbilityDamage(this.hero, u, field.dps, ABILITIES.tornado);
  }

  private updateTornados(dt: number): void {
    if (!this.tornados.length) return;
    const keep: TornadoField[] = [];
    for (const field of this.tornados) {
      field.stayElapsed += dt;
      const tickIndex = Math.floor(field.stayElapsed);
      if (tickIndex > field.lastTick) {
        const upto = Math.min(field.staySec - 1, tickIndex);
        for (let t = field.lastTick + 1; t <= upto; t++) this.tornadoTick(field);
        field.lastTick = upto;
      }
      if (field.stayElapsed < field.staySec) {
        keep.push(field);
        continue;
      }
      field.stayIndex += 1;
      if (field.stayIndex >= field.stays) {
        field.gfx.destroy();
        continue;
      }
      const options = orthoNeighbors(field.pos);
      if (options.length) {
        field.pos = { ...options[Math.floor(Math.random() * options.length)]! };
        const c = this.cellCenter(field.pos);
        this.drawTornadoGfx(field.gfx, c.x, c.y);
      }
      field.stayElapsed = 0;
      field.lastTick = -1;
      this.tornadoTick(field);
      field.lastTick = 0;
      keep.push(field);
    }
    this.tornados = keep;
  }

  private clearTornados(): void {
    for (const field of this.tornados) field.gfx.destroy();
    this.tornados = [];
  }

  private spawnResinMire(pos: GridPos, def: AbilityDef): void {
    const existing = this.resinMires.find((f) => f.pos.col === pos.col && f.pos.row === pos.row);
    const duration = def.effects?.mireDuration ?? 5;
    const slowPot = def.effects?.slowPotency ?? attackSpeedReduceToSlowPotency(0.35);
    const slowRefresh = def.effects?.slowDuration ?? 0.35;
    if (existing) {
      existing.remaining = duration;
      existing.slowPotency = slowPot;
      existing.slowRefresh = slowRefresh;
      return;
    }
    const c = this.cellCenter(pos);
    const gfx = new Graphics();
    this.drawResinMireGfx(gfx, c.x, c.y);
    this.telegraphLayer.addChild(gfx);
    this.resinMires.push({
      pos: { ...pos },
      remaining: duration,
      slowPotency: slowPot,
      slowRefresh,
      gfx,
    });
  }

  private drawResinMireGfx(gfx: Graphics, x: number, y: number): void {
    gfx.clear();
    gfx.ellipse(x, y + 6, CELL * 0.4, CELL * 0.26).fill({ color: 0x3a1e08, alpha: 0.55 });
    gfx.ellipse(x, y + 6, CELL * 0.4, CELL * 0.26).stroke({ color: 0x8a5520, width: 2, alpha: 0.8 });
    gfx.ellipse(x - 8, y + 2, CELL * 0.14, CELL * 0.08).fill({ color: 0x6a3a12, alpha: 0.35 });
  }

  private updateResinMires(dt: number): void {
    if (!this.resinMires.length) return;
    const keep: ResinMireField[] = [];
    for (const field of this.resinMires) {
      field.remaining -= dt;
      const u = this.unitAtCell(field.pos);
      if (u?.alive && u.team === "enemy") {
        u.addStatus({
          id: "slow",
          kind: "slow",
          remaining: field.slowRefresh,
          potency: field.slowPotency,
          sourceAbilityId: "resin_mire",
        });
      }
      const c = this.cellCenter(field.pos);
      const pulse = 0.9 + Math.sin(field.remaining * 6) * 0.1;
      field.gfx.alpha = Math.min(1, field.remaining / 0.4) * pulse;
      this.drawResinMireGfx(field.gfx, c.x, c.y);
      if (field.remaining > 0) keep.push(field);
      else field.gfx.destroy();
    }
    this.resinMires = keep;
  }

  private clearResinMires(): void {
    for (const field of this.resinMires) field.gfx.destroy();
    this.resinMires = [];
  }

  private spawnReactionRing(pos: GridPos, def: AbilityDef): void {
    const delay = def.effects?.reactionDelay ?? 1.6;
    const damage = def.damage;
    const reagentBonus = def.effects?.reactionReagentBonus ?? 14;
    const existing = this.reactionRings.find((f) => f.pos.col === pos.col && f.pos.row === pos.row);
    if (existing) {
      existing.remaining = delay;
      existing.delay = delay;
      existing.damage = damage;
      existing.reagentBonus = reagentBonus;
      return;
    }
    const c = this.cellCenter(pos);
    const gfx = new Graphics();
    this.drawReactionRingGfx(gfx, pos, 0);
    this.telegraphLayer.addChild(gfx);
    this.reactionRings.push({
      pos: { ...pos },
      remaining: delay,
      delay,
      damage,
      reagentBonus,
      gfx,
    });
    void c;
  }

  private drawReactionRingGfx(gfx: Graphics, origin: GridPos, progress: number): void {
    gfx.clear();
    const anchor = this.cellCenter(origin);
    const cells = reactionRingCells(origin);
    const pulse = 0.55 + Math.sin(progress * Math.PI * 6) * 0.2;
    gfx.circle(anchor.x, anchor.y, CELL * 0.16).stroke({
      color: 0xc8e86a,
      width: 2,
      alpha: 0.45 + progress * 0.4,
    });
    for (const pos of cells) {
      const c = this.cellCenter(pos);
      gfx.circle(c.x, c.y, CELL * 0.28).stroke({
        color: 0x8aaa55,
        width: 2,
        alpha: (0.35 + progress * 0.5) * pulse,
      });
      gfx.moveTo(anchor.x, anchor.y).lineTo(c.x, c.y).stroke({
        color: 0x8aaa55,
        width: 1,
        alpha: 0.2 + progress * 0.35,
      });
    }
  }

  private updateReactionRings(dt: number): void {
    if (!this.reactionRings.length) return;
    const keep: ReactionRingField[] = [];
    for (const field of this.reactionRings) {
      field.remaining -= dt;
      const progress = 1 - Math.max(0, field.remaining) / field.delay;
      this.drawReactionRingGfx(field.gfx, field.pos, progress);
      if (field.remaining > 0) {
        keep.push(field);
        continue;
      }
      field.gfx.destroy();
      const ring = reactionRingCells(field.pos);
      const centers = ring.map((pos) => this.cellCenter(pos));
      const anchor = this.cellCenter(field.pos);
      const damage = field.damage;
      const bonus = field.reagentBonus;
      void this.vfx.reactionRingDetonate(anchor, centers, CELL, () => {
        for (const pos of ring) {
          const u = this.unitAtCell(pos);
          if (!u) continue;
          let dmg = damage;
          if (u.hasStatus("reagent")) {
            dmg += bonus;
            u.clearStatus("reagent");
            this.vfx.floatingText(u.center.x, u.center.y - 28, "РЕАГЕНТ", ASPECT_COLOR.alchemy);
          }
          this.dealAbilityDamage(this.hero, u, dmg, ABILITIES.reaction_ring);
        }
      });
    }
    this.reactionRings = keep;
  }

  private clearReactionRings(): void {
    for (const field of this.reactionRings) field.gfx.destroy();
    this.reactionRings = [];
  }

  private spawnChargedRing(pos: GridPos, def: AbilityDef): void {
    const delay = def.effects?.reactionDelay ?? 1.8;
    const damage = def.damage;
    const sealBonus = def.effects?.chargedRingSealBonus ?? 12;
    const existing = this.chargedRings.find((f) => f.pos.col === pos.col && f.pos.row === pos.row);
    if (existing) {
      existing.remaining = delay;
      existing.delay = delay;
      existing.damage = damage;
      existing.sealBonus = sealBonus;
      return;
    }
    const gfx = new Graphics();
    this.drawChargedRingGfx(gfx, pos, 0);
    this.telegraphLayer.addChild(gfx);
    this.chargedRings.push({
      pos: { ...pos },
      remaining: delay,
      delay,
      damage,
      sealBonus,
      gfx,
    });
  }

  private drawChargedRingGfx(gfx: Graphics, origin: GridPos, progress: number): void {
    gfx.clear();
    const anchor = this.cellCenter(origin);
    const cells = chargedRingCells(origin);
    const pulse = 0.55 + Math.sin(progress * Math.PI * 6) * 0.2;
    gfx.circle(anchor.x, anchor.y, CELL * 0.16).stroke({
      color: 0xe8c0ff,
      width: 2,
      alpha: 0.45 + progress * 0.4,
    });
    for (const pos of cells) {
      const c = this.cellCenter(pos);
      gfx.circle(c.x, c.y, CELL * 0.28).stroke({
        color: 0xc45ad4,
        width: 2,
        alpha: (0.35 + progress * 0.5) * pulse,
      });
      gfx.moveTo(anchor.x, anchor.y).lineTo(c.x, c.y).stroke({
        color: 0xc45ad4,
        width: 1,
        alpha: 0.2 + progress * 0.35,
      });
    }
  }

  private updateChargedRings(dt: number): void {
    if (!this.chargedRings.length) return;
    const keep: ChargedRingField[] = [];
    for (const field of this.chargedRings) {
      field.remaining -= dt;
      const progress = 1 - Math.max(0, field.remaining) / field.delay;
      this.drawChargedRingGfx(field.gfx, field.pos, progress);
      if (field.remaining > 0) {
        keep.push(field);
        continue;
      }
      field.gfx.destroy();
      const ring = chargedRingCells(field.pos);
      const centers = ring.map((pos) => this.cellCenter(pos));
      const anchor = this.cellCenter(field.pos);
      const damage = field.damage;
      const bonus = field.sealBonus;
      void this.vfx.chargedRingDetonate(anchor, centers, CELL, () => {
        for (const pos of ring) {
          const u = this.unitAtCell(pos);
          if (!u) continue;
          let dmg = damage;
          if (u.hasStatus("rift_seal")) {
            dmg += bonus;
            u.clearStatus("rift_seal");
            this.vfx.floatingText(u.center.x, u.center.y - 28, "ПЕЧАТЬ", ASPECT_COLOR.arcane);
          }
          this.dealAbilityDamage(this.hero, u, dmg, ABILITIES.charged_ring);
        }
      });
    }
    this.chargedRings = keep;
  }

  private clearChargedRings(): void {
    for (const field of this.chargedRings) field.gfx.destroy();
    this.chargedRings = [];
  }

  private firstFreeSummonSlot(): SummonSlot | null {
    const taken = new Set<number>();
    for (const u of this.units) {
      if (u.team !== "player" || !u.alive || u.summonSlot == null) continue;
      taken.add(u.summonSlot);
    }
    for (let slot = 0; slot < SUMMON_SLOT_COUNT; slot++) {
      if (!taken.has(slot)) return slot as SummonSlot;
    }
    return null;
  }

  private spawnAllySummon(slot: SummonSlot, def: AbilityDef): Unit | null {
    const hp = def.effects?.summonHp ?? 90;
    const atk = def.effects?.summonAtk ?? 16;
    const cd = def.effects?.summonAutoCd ?? 1.5;
    const reach = def.effects?.summonReach ?? 3;
    const seq = this.allySummonSeq++;
    const portraitUrl = ABILITY_ICON_URLS[def.id];
    const u = new Unit({
      id: `${def.id}-ally-${seq}`,
      name: def.name,
      short: def.glyph,
      team: "player",
      aspect: def.aspect,
      pos: { col: 0, row: 0 },
      stats: {
        maxHp: hp,
        atk,
        autoAttackCd: cd,
        range: reach <= 2 ? "melee" : "ranged",
        reach,
      },
      abilities: [],
      portraitUrl: portraitUrl || undefined,
      level: this.hero.level,
      sheet: null,
      cardSize: CELL,
      summonSlot: slot,
    });
    this.unitsLayer.addChild(u.view);
    this.units.push(u);
    const c = this.summonSlotCenter(slot);
    u.view.position.set(c.x, c.y);
    return u;
  }

  private spawnHarrying(pos: GridPos, def: AbilityDef): void {
    const delay = def.effects?.reactionDelay ?? 1.5;
    const damage = def.damage;
    const preyBonus = def.effects?.harryingPreyBonus ?? 10;
    const slowDuration = def.effects?.slowDuration ?? 3;
    const slowPotency = def.effects?.slowPotency ?? attackSpeedReduceToSlowPotency(0.25);
    const existing = this.harryingFields.find((f) => f.pos.col === pos.col && f.pos.row === pos.row);
    if (existing) {
      existing.remaining = delay;
      existing.delay = delay;
      existing.damage = damage;
      existing.preyBonus = preyBonus;
      existing.slowDuration = slowDuration;
      existing.slowPotency = slowPotency;
      return;
    }
    const gfx = new Graphics();
    this.drawHarryingGfx(gfx, pos, 0);
    this.telegraphLayer.addChild(gfx);
    this.harryingFields.push({
      pos: { ...pos },
      remaining: delay,
      delay,
      damage,
      preyBonus,
      slowDuration,
      slowPotency,
      gfx,
    });
  }

  private drawHarryingGfx(gfx: Graphics, origin: GridPos, progress: number): void {
    gfx.clear();
    const anchor = this.cellCenter(origin);
    const cells = harryingCells(origin);
    const pulse = 0.55 + Math.sin(progress * Math.PI * 6) * 0.2;
    gfx.circle(anchor.x, anchor.y, CELL * 0.14).stroke({
      color: 0xd08a45,
      width: 2,
      alpha: 0.4 + progress * 0.4,
    });
    for (const pos of cells) {
      const c = this.cellCenter(pos);
      gfx.circle(c.x, c.y, CELL * 0.26).stroke({
        color: 0xd08a45,
        width: 2,
        alpha: (0.35 + progress * 0.5) * pulse,
      });
      gfx.moveTo(anchor.x, anchor.y).lineTo(c.x, c.y).stroke({
        color: 0xd08a45,
        width: 1,
        alpha: 0.2 + progress * 0.35,
      });
    }
  }

  private updateHarryingFields(dt: number): void {
    if (!this.harryingFields.length) return;
    const keep: HarryingField[] = [];
    for (const field of this.harryingFields) {
      field.remaining -= dt;
      const progress = 1 - Math.max(0, field.remaining) / field.delay;
      this.drawHarryingGfx(field.gfx, field.pos, progress);
      if (field.remaining > 0) {
        keep.push(field);
        continue;
      }
      field.gfx.destroy();
      const corners = harryingCells(field.pos);
      const centers = corners.map((pos) => this.cellCenter(pos));
      const anchor = this.cellCenter(field.pos);
      const damage = field.damage;
      const bonus = field.preyBonus;
      const slowDur = field.slowDuration;
      const slowPot = field.slowPotency;
      void this.vfx.harryingDetonate(anchor, centers, CELL, () => {
        for (const pos of corners) {
          const u = this.unitAtCell(pos);
          if (!u) continue;
          let dmg = damage;
          if (u.hasStatus("prey_mark")) {
            dmg += bonus;
            this.vfx.floatingText(u.center.x, u.center.y - 28, "ДОБЫЧА", ASPECT_COLOR.beast);
          }
          this.dealAbilityDamage(this.hero, u, dmg, ABILITIES.harrying);
          u.addStatus({
            id: "slow",
            kind: "slow",
            remaining: slowDur,
            potency: slowPot,
            sourceAbilityId: "harrying",
          });
        }
      });
    }
    this.harryingFields = keep;
  }

  private clearHarryingFields(): void {
    for (const field of this.harryingFields) field.gfx.destroy();
    this.harryingFields = [];
  }

  private spawnFrostWreath(pos: GridPos, def: AbilityDef): void {
    const delay = def.effects?.reactionDelay ?? 1.5;
    const damage = def.damage;
    const brandBonus = def.effects?.frostWreathBrandBonus ?? 10;
    const slowDuration = def.effects?.slowDuration ?? 3;
    const slowPotency = def.effects?.slowPotency ?? attackSpeedReduceToSlowPotency(0.25);
    const existing = this.frostWreaths.find((f) => f.pos.col === pos.col && f.pos.row === pos.row);
    if (existing) {
      existing.remaining = delay;
      existing.delay = delay;
      existing.damage = damage;
      existing.brandBonus = brandBonus;
      existing.slowDuration = slowDuration;
      existing.slowPotency = slowPotency;
      return;
    }
    const gfx = new Graphics();
    this.drawFrostWreathGfx(gfx, pos, 0);
    this.telegraphLayer.addChild(gfx);
    this.frostWreaths.push({
      pos: { ...pos },
      remaining: delay,
      delay,
      damage,
      brandBonus,
      slowDuration,
      slowPotency,
      gfx,
    });
  }

  private drawFrostWreathGfx(gfx: Graphics, origin: GridPos, progress: number): void {
    gfx.clear();
    const anchor = this.cellCenter(origin);
    const cells = frostWreathCells(origin);
    const pulse = 0.55 + Math.sin(progress * Math.PI * 6) * 0.2;
    gfx.circle(anchor.x, anchor.y, CELL * 0.16).stroke({
      color: 0xe8f7ff,
      width: 2,
      alpha: 0.45 + progress * 0.4,
    });
    for (const pos of cells) {
      const c = this.cellCenter(pos);
      gfx.circle(c.x, c.y, CELL * 0.28).stroke({
        color: ASPECT_COLOR.ice,
        width: 2,
        alpha: (0.35 + progress * 0.5) * pulse,
      });
      gfx.moveTo(anchor.x, anchor.y).lineTo(c.x, c.y).stroke({
        color: ASPECT_COLOR.ice,
        width: 1,
        alpha: 0.2 + progress * 0.35,
      });
    }
  }

  private updateFrostWreaths(dt: number): void {
    if (!this.frostWreaths.length) return;
    const keep: FrostWreathField[] = [];
    for (const field of this.frostWreaths) {
      field.remaining -= dt;
      const progress = 1 - Math.max(0, field.remaining) / field.delay;
      this.drawFrostWreathGfx(field.gfx, field.pos, progress);
      if (field.remaining > 0) {
        keep.push(field);
        continue;
      }
      field.gfx.destroy();
      const ring = frostWreathCells(field.pos);
      const centers = ring.map((pos) => this.cellCenter(pos));
      const anchor = this.cellCenter(field.pos);
      const damage = field.damage;
      const bonus = field.brandBonus;
      const slowDur = field.slowDuration;
      const slowPot = field.slowPotency;
      void this.vfx.frostWreathDetonate(anchor, centers, CELL, () => {
        for (const pos of ring) {
          const u = this.unitAtCell(pos);
          if (!u) continue;
          let dmg = damage;
          if (u.hasStatus("frost_brand")) {
            dmg += bonus;
            this.vfx.floatingText(u.center.x, u.center.y - 28, "КЛЕЙМО", ASPECT_COLOR.ice);
          }
          this.dealAbilityDamage(this.hero, u, dmg, ABILITIES.frost_wreath);
          u.addStatus({
            id: "slow",
            kind: "slow",
            remaining: slowDur,
            potency: slowPot,
            sourceAbilityId: "frost_wreath",
          });
        }
      });
    }
    this.frostWreaths = keep;
  }

  private clearFrostWreaths(): void {
    for (const field of this.frostWreaths) field.gfx.destroy();
    this.frostWreaths = [];
  }

  private spawnAshRing(pos: GridPos, def: AbilityDef): void {
    const delay = def.effects?.reactionDelay ?? 1.5;
    const damage = def.damage;
    const brandBonus = def.effects?.ashRingBrandBonus ?? 10;
    const existing = this.ashRings.find((f) => f.pos.col === pos.col && f.pos.row === pos.row);
    if (existing) {
      existing.remaining = delay;
      existing.delay = delay;
      existing.damage = damage;
      existing.brandBonus = brandBonus;
      return;
    }
    const gfx = new Graphics();
    this.drawAshRingGfx(gfx, pos, 0);
    this.telegraphLayer.addChild(gfx);
    this.ashRings.push({
      pos: { ...pos },
      remaining: delay,
      delay,
      damage,
      brandBonus,
      gfx,
    });
  }

  private drawAshRingGfx(gfx: Graphics, origin: GridPos, progress: number): void {
    gfx.clear();
    const anchor = this.cellCenter(origin);
    const cells = ashRingCells(origin);
    const pulse = 0.55 + Math.sin(progress * Math.PI * 6) * 0.2;
    gfx.circle(anchor.x, anchor.y, CELL * 0.16).stroke({
      color: 0xffc090,
      width: 2,
      alpha: 0.45 + progress * 0.4,
    });
    for (const pos of cells) {
      const c = this.cellCenter(pos);
      gfx.circle(c.x, c.y, CELL * 0.28).stroke({
        color: ASPECT_COLOR.fire,
        width: 2,
        alpha: (0.35 + progress * 0.5) * pulse,
      });
      gfx.moveTo(anchor.x, anchor.y).lineTo(c.x, c.y).stroke({
        color: ASPECT_COLOR.fire,
        width: 1,
        alpha: 0.2 + progress * 0.35,
      });
    }
  }

  private updateAshRings(dt: number): void {
    if (!this.ashRings.length) return;
    const keep: AshRingField[] = [];
    for (const field of this.ashRings) {
      field.remaining -= dt;
      const progress = 1 - Math.max(0, field.remaining) / field.delay;
      this.drawAshRingGfx(field.gfx, field.pos, progress);
      if (field.remaining > 0) {
        keep.push(field);
        continue;
      }
      field.gfx.destroy();
      const ring = ashRingCells(field.pos);
      const centers = ring.map((pos) => this.cellCenter(pos));
      const anchor = this.cellCenter(field.pos);
      const damage = field.damage;
      const bonus = field.brandBonus;
      void this.vfx.ashRingDetonate(anchor, centers, CELL, () => {
        for (const pos of ring) {
          const u = this.unitAtCell(pos);
          if (!u) continue;
          let dmg = damage;
          if (u.hasStatus("heat_brand")) {
            dmg += bonus;
            this.vfx.floatingText(u.center.x, u.center.y - 28, "КЛЕЙМО", ASPECT_COLOR.fire);
          }
          this.dealAbilityDamage(this.hero, u, dmg, ABILITIES.ash_ring);
        }
      });
    }
    this.ashRings = keep;
  }

  private clearAshRings(): void {
    for (const field of this.ashRings) field.gfx.destroy();
    this.ashRings = [];
  }

  private spawnScarletArc(pos: GridPos, def: AbilityDef): void {
    const delay = def.effects?.reactionDelay ?? 1.6;
    const damage = def.damage;
    const brandBonus = def.effects?.scarletArcBrandBonus ?? 12;
    const existing = this.scarletArcs.find((f) => f.pos.col === pos.col && f.pos.row === pos.row);
    if (existing) {
      existing.remaining = delay;
      existing.delay = delay;
      existing.damage = damage;
      existing.brandBonus = brandBonus;
      return;
    }
    const gfx = new Graphics();
    this.drawScarletArcGfx(gfx, pos, 0);
    this.telegraphLayer.addChild(gfx);
    this.scarletArcs.push({
      pos: { ...pos },
      remaining: delay,
      delay,
      damage,
      brandBonus,
      gfx,
    });
  }

  private drawScarletArcGfx(gfx: Graphics, origin: GridPos, progress: number): void {
    gfx.clear();
    const anchor = this.cellCenter(origin);
    const cells = scarletArcCells(origin);
    const pulse = 0.55 + Math.sin(progress * Math.PI * 6) * 0.2;
    gfx.circle(anchor.x, anchor.y, CELL * 0.16).stroke({
      color: 0xff9090,
      width: 2,
      alpha: 0.45 + progress * 0.4,
    });
    for (const pos of cells) {
      const c = this.cellCenter(pos);
      gfx.circle(c.x, c.y, CELL * 0.28).stroke({
        color: ASPECT_COLOR.blood,
        width: 2,
        alpha: (0.35 + progress * 0.5) * pulse,
      });
      gfx.moveTo(anchor.x, anchor.y).lineTo(c.x, c.y).stroke({
        color: ASPECT_COLOR.blood,
        width: 1,
        alpha: 0.2 + progress * 0.35,
      });
    }
  }

  private updateScarletArcs(dt: number): void {
    if (!this.scarletArcs.length) return;
    const keep: ScarletArcField[] = [];
    for (const field of this.scarletArcs) {
      field.remaining -= dt;
      const progress = 1 - Math.max(0, field.remaining) / field.delay;
      this.drawScarletArcGfx(field.gfx, field.pos, progress);
      if (field.remaining > 0) {
        keep.push(field);
        continue;
      }
      field.gfx.destroy();
      const ring = scarletArcCells(field.pos);
      const centers = ring.map((pos) => this.cellCenter(pos));
      const anchor = this.cellCenter(field.pos);
      const damage = field.damage;
      const bonus = field.brandBonus;
      void this.vfx.scarletArcDetonate(anchor, centers, CELL, () => {
        for (const pos of ring) {
          const u = this.unitAtCell(pos);
          if (!u) continue;
          let dmg = damage;
          if (u.hasStatus("blood_brand")) {
            dmg += bonus;
            this.vfx.floatingText(u.center.x, u.center.y - 28, "МЕТКА", ASPECT_COLOR.blood);
          }
          this.dealAbilityDamage(this.hero, u, dmg, ABILITIES.scarlet_arc);
        }
      });
    }
    this.scarletArcs = keep;
  }

  private clearScarletArcs(): void {
    for (const field of this.scarletArcs) field.gfx.destroy();
    this.scarletArcs = [];
  }

  private spawnCoalTrailField(pos: GridPos, def: AbilityDef): void {
    const duration = def.effects?.fissureDuration ?? 4;
    const dps = def.effects?.fissureDps ?? 6;
    const existing = this.coalTrailFields.find((f) => f.pos.col === pos.col && f.pos.row === pos.row);
    if (existing) {
      existing.remaining = duration;
      existing.duration = duration;
      existing.dps = dps;
      existing.elapsed = 0;
      existing.lastTick = -1;
      this.coalTrailTick(existing);
      existing.lastTick = 0;
      return;
    }
    const c = this.cellCenter(pos);
    const gfx = new Graphics();
    this.drawCoalTrailGfx(gfx, c.x, c.y);
    this.telegraphLayer.addChild(gfx);
    const field: CoalTrailField = {
      pos: { ...pos },
      remaining: duration,
      duration,
      dps,
      lastTick: -1,
      elapsed: 0,
      gfx,
    };
    this.coalTrailFields.push(field);
    this.coalTrailTick(field);
    field.lastTick = 0;
  }

  private drawCoalTrailGfx(gfx: Graphics, x: number, y: number): void {
    gfx.clear();
    gfx.ellipse(x, y + 6, CELL * 0.36, CELL * 0.2).fill({ color: 0x4a2010, alpha: 0.55 });
    gfx.ellipse(x, y + 6, CELL * 0.36, CELL * 0.2).stroke({ color: ASPECT_COLOR.fire, width: 2, alpha: 0.85 });
    gfx.ellipse(x - 4, y + 2, CELL * 0.1, CELL * 0.06).fill({ color: 0xff7a3d, alpha: 0.45 });
  }

  private coalTrailTick(field: CoalTrailField): void {
    const u = this.unitAtCell(field.pos);
    if (!u?.alive || u.team !== "enemy") return;
    this.dealAbilityDamage(this.hero, u, field.dps, ABILITIES.coal_trail);
  }

  private updateCoalTrailFields(dt: number): void {
    if (!this.coalTrailFields.length) return;
    const keep: CoalTrailField[] = [];
    for (const field of this.coalTrailFields) {
      field.remaining -= dt;
      field.elapsed += dt;
      const tickIndex = Math.floor(field.elapsed);
      if (tickIndex > field.lastTick) {
        const upto = Math.min(field.duration - 1, tickIndex);
        for (let t = field.lastTick + 1; t <= upto; t++) this.coalTrailTick(field);
        field.lastTick = upto;
      }
      const c = this.cellCenter(field.pos);
      const pulse = 0.9 + Math.sin(field.remaining * 6) * 0.1;
      field.gfx.alpha = Math.min(1, field.remaining / 0.4) * pulse;
      this.drawCoalTrailGfx(field.gfx, c.x, c.y);
      if (field.remaining > 0) keep.push(field);
      else field.gfx.destroy();
    }
    this.coalTrailFields = keep;
  }

  private clearCoalTrailFields(): void {
    for (const field of this.coalTrailFields) field.gfx.destroy();
    this.coalTrailFields = [];
  }

  private spawnHeatFall(pos: GridPos, def: AbilityDef): void {
    const delay = def.effects?.reactionDelay ?? 1;
    const damage = def.damage;
    const brandBonus = def.effects?.heatFallBrandBonus ?? 12;
    const existing = this.heatFallFields.find((f) => f.pos.col === pos.col && f.pos.row === pos.row);
    if (existing) {
      existing.remaining = delay;
      existing.delay = delay;
      existing.damage = damage;
      existing.brandBonus = brandBonus;
      return;
    }
    const gfx = new Graphics();
    this.drawHeatFallGfx(gfx, pos, 0);
    this.telegraphLayer.addChild(gfx);
    this.heatFallFields.push({
      pos: { ...pos },
      remaining: delay,
      delay,
      damage,
      brandBonus,
      gfx,
    });
  }

  private drawHeatFallGfx(gfx: Graphics, origin: GridPos, progress: number): void {
    gfx.clear();
    const c = this.cellCenter(origin);
    const pulse = 0.55 + Math.sin(progress * Math.PI * 6) * 0.2;
    gfx.circle(c.x, c.y, CELL * 0.2).stroke({
      color: ASPECT_COLOR.fire,
      width: 2.5,
      alpha: (0.4 + progress * 0.5) * pulse,
    });
    gfx
      .moveTo(c.x - 10, c.y - 28)
      .lineTo(c.x, c.y - 14)
      .lineTo(c.x + 10, c.y - 28)
      .stroke({ color: 0xffc090, width: 2, alpha: 0.5 + progress * 0.4 });
  }

  private updateHeatFallFields(dt: number): void {
    if (!this.heatFallFields.length) return;
    const keep: HeatFallField[] = [];
    for (const field of this.heatFallFields) {
      field.remaining -= dt;
      const progress = 1 - Math.max(0, field.remaining) / field.delay;
      this.drawHeatFallGfx(field.gfx, field.pos, progress);
      if (field.remaining > 0) {
        keep.push(field);
        continue;
      }
      field.gfx.destroy();
      const pos = field.pos;
      const center = this.cellCenter(pos);
      const damage = field.damage;
      const bonus = field.brandBonus;
      void this.vfx.heatFallDetonate(center, CELL, () => {
        const u = this.unitAtCell(pos);
        if (!u) return;
        let dmg = damage;
        if (u.hasStatus("heat_brand")) {
          dmg += bonus;
          this.vfx.floatingText(u.center.x, u.center.y - 28, "КЛЕЙМО", ASPECT_COLOR.fire);
        }
        this.dealAbilityDamage(this.hero, u, dmg, ABILITIES.heat_fall);
      });
    }
    this.heatFallFields = keep;
  }

  private clearHeatFallFields(): void {
    for (const field of this.heatFallFields) field.gfx.destroy();
    this.heatFallFields = [];
  }

  private spawnChargedFissure(pos: GridPos, def: AbilityDef): void {
    const delay = def.effects?.fissureDelay ?? 1.5;
    const dps = def.effects?.fissureDps ?? 7;
    const duration = def.effects?.fissureDuration ?? 4;
    const slowDuration = def.effects?.slowDuration ?? 4;
    const slowPotency = def.effects?.slowPotency ?? attackSpeedReduceToSlowPotency(0.2);
    const existing = this.chargedFissureArms.find(
      (f) => f.pos.col === pos.col && f.pos.row === pos.row,
    );
    if (existing) {
      existing.remaining = delay;
      existing.delay = delay;
      existing.dps = dps;
      existing.duration = duration;
      existing.slowDuration = slowDuration;
      existing.slowPotency = slowPotency;
      return;
    }
    const gfx = new Graphics();
    this.drawChargedFissureArmGfx(gfx, pos, 0);
    this.telegraphLayer.addChild(gfx);
    this.chargedFissureArms.push({
      pos: { ...pos },
      remaining: delay,
      delay,
      dps,
      duration,
      slowDuration,
      slowPotency,
      gfx,
    });
  }

  private drawChargedFissureArmGfx(gfx: Graphics, origin: GridPos, progress: number): void {
    gfx.clear();
    const anchor = this.cellCenter(origin);
    const cells = chargedFissureCells(origin);
    const pulse = 0.55 + Math.sin(progress * Math.PI * 6) * 0.2;
    gfx.circle(anchor.x, anchor.y, CELL * 0.16).stroke({
      color: 0xc4a06a,
      width: 2,
      alpha: 0.45 + progress * 0.4,
    });
    for (const pos of cells) {
      const c = this.cellCenter(pos);
      gfx.ellipse(c.x, c.y + 4, CELL * 0.28, CELL * 0.16).stroke({
        color: 0x8a6a3a,
        width: 2,
        alpha: (0.35 + progress * 0.5) * pulse,
      });
      gfx.moveTo(anchor.x, anchor.y).lineTo(c.x, c.y).stroke({
        color: 0xc4a06a,
        width: 1,
        alpha: 0.2 + progress * 0.35,
      });
    }
  }

  private updateChargedFissureArms(dt: number): void {
    if (!this.chargedFissureArms.length) return;
    const keep: ChargedFissureArm[] = [];
    for (const field of this.chargedFissureArms) {
      field.remaining -= dt;
      const progress = 1 - Math.max(0, field.remaining) / field.delay;
      this.drawChargedFissureArmGfx(field.gfx, field.pos, progress);
      if (field.remaining > 0) {
        keep.push(field);
        continue;
      }
      field.gfx.destroy();
      const ring = chargedFissureCells(field.pos);
      const centers = ring.map((pos) => this.cellCenter(pos));
      const anchor = this.cellCenter(field.pos);
      const dps = field.dps;
      const duration = field.duration;
      const slowDur = field.slowDuration;
      const slowPot = field.slowPotency;
      void this.vfx.chargedFissureDetonate(anchor, centers, CELL, () => {
        for (const pos of ring) {
          this.spawnFissureGround(pos, dps, duration, slowDur, slowPot);
        }
      });
    }
    this.chargedFissureArms = keep;
  }

  private clearChargedFissureArms(): void {
    for (const field of this.chargedFissureArms) field.gfx.destroy();
    this.chargedFissureArms = [];
  }

  private spawnFissureGround(
    pos: GridPos,
    dps: number,
    duration: number,
    slowDuration: number,
    slowPotency: number,
  ): void {
    const existing = this.fissureFields.find((f) => f.pos.col === pos.col && f.pos.row === pos.row);
    if (existing) {
      existing.remaining = duration;
      existing.duration = duration;
      existing.dps = dps;
      existing.elapsed = 0;
      existing.lastTick = -1;
      existing.slowDuration = slowDuration;
      existing.slowPotency = slowPotency;
      this.fissureTick(existing);
      existing.lastTick = 0;
      return;
    }
    const c = this.cellCenter(pos);
    const gfx = new Graphics();
    this.drawFissureGroundGfx(gfx, c.x, c.y);
    this.telegraphLayer.addChild(gfx);
    const field: FissureGroundField = {
      pos: { ...pos },
      remaining: duration,
      duration,
      dps,
      lastTick: -1,
      elapsed: 0,
      slowDuration,
      slowPotency,
      gfx,
    };
    this.fissureFields.push(field);
    this.fissureTick(field);
    field.lastTick = 0;
  }

  private drawFissureGroundGfx(gfx: Graphics, x: number, y: number): void {
    gfx.clear();
    gfx.ellipse(x, y + 6, CELL * 0.38, CELL * 0.22).fill({ color: 0x4a3218, alpha: 0.5 });
    gfx.ellipse(x, y + 6, CELL * 0.38, CELL * 0.22).stroke({ color: 0xc4a06a, width: 2, alpha: 0.85 });
    gfx.ellipse(x - 6, y + 2, CELL * 0.12, CELL * 0.07).fill({ color: 0x8a6a3a, alpha: 0.4 });
  }

  private fissureTick(field: FissureGroundField): void {
    const u = this.unitAtCell(field.pos);
    if (!u?.alive || u.team !== "enemy") return;
    this.dealAbilityDamage(this.hero, u, field.dps, ABILITIES.charged_fissure);
    u.addStatus({
      id: "slow",
      kind: "slow",
      remaining: field.slowDuration,
      potency: field.slowPotency,
      sourceAbilityId: "charged_fissure",
    });
  }

  private updateFissureFields(dt: number): void {
    if (!this.fissureFields.length) return;
    const keep: FissureGroundField[] = [];
    for (const field of this.fissureFields) {
      field.remaining -= dt;
      field.elapsed += dt;
      const tickIndex = Math.floor(field.elapsed);
      if (tickIndex > field.lastTick) {
        const upto = Math.min(field.duration - 1, tickIndex);
        for (let t = field.lastTick + 1; t <= upto; t++) this.fissureTick(field);
        field.lastTick = upto;
      }
      const c = this.cellCenter(field.pos);
      const pulse = 0.9 + Math.sin(field.remaining * 6) * 0.1;
      field.gfx.alpha = Math.min(1, field.remaining / 0.4) * pulse;
      this.drawFissureGroundGfx(field.gfx, c.x, c.y);
      if (field.remaining > 0) keep.push(field);
      else field.gfx.destroy();
    }
    this.fissureFields = keep;
  }

  private clearFissureFields(): void {
    for (const field of this.fissureFields) field.gfx.destroy();
    this.fissureFields = [];
  }

  private spawnRockfall(pos: GridPos, def: AbilityDef): void {
    const delay = def.effects?.reactionDelay ?? 1.8;
    const damage = def.damage;
    const friableBonus = def.effects?.rockfallFriableBonus ?? 12;
    const existing = this.rockfallFields.find((f) => f.pos.col === pos.col && f.pos.row === pos.row);
    if (existing) {
      existing.remaining = delay;
      existing.delay = delay;
      existing.damage = damage;
      existing.friableBonus = friableBonus;
      return;
    }
    const gfx = new Graphics();
    this.drawRockfallGfx(gfx, pos, 0);
    this.telegraphLayer.addChild(gfx);
    this.rockfallFields.push({
      pos: { ...pos },
      remaining: delay,
      delay,
      damage,
      friableBonus,
      gfx,
    });
  }

  private drawRockfallGfx(gfx: Graphics, origin: GridPos, progress: number): void {
    gfx.clear();
    const anchor = this.cellCenter(origin);
    const cells = rockfallCells(origin);
    const pulse = 0.55 + Math.sin(progress * Math.PI * 6) * 0.2;
    gfx.circle(anchor.x, anchor.y, CELL * 0.14).stroke({
      color: 0xc4a06a,
      width: 2,
      alpha: 0.4 + progress * 0.4,
    });
    for (const pos of cells) {
      const c = this.cellCenter(pos);
      gfx.ellipse(c.x, c.y - 10, CELL * 0.22, CELL * 0.14).stroke({
        color: 0x8a6a3a,
        width: 2,
        alpha: (0.35 + progress * 0.5) * pulse,
      });
      gfx.moveTo(anchor.x, anchor.y).lineTo(c.x, c.y).stroke({
        color: 0xc4a06a,
        width: 1,
        alpha: 0.18 + progress * 0.3,
      });
    }
  }

  private updateRockfallFields(dt: number): void {
    if (!this.rockfallFields.length) return;
    const keep: RockfallField[] = [];
    for (const field of this.rockfallFields) {
      field.remaining -= dt;
      const progress = 1 - Math.max(0, field.remaining) / field.delay;
      this.drawRockfallGfx(field.gfx, field.pos, progress);
      if (field.remaining > 0) {
        keep.push(field);
        continue;
      }
      field.gfx.destroy();
      const packs = rockfallCells(field.pos);
      const centers = packs.map((pos) => this.cellCenter(pos));
      const anchor = this.cellCenter(field.pos);
      const damage = field.damage;
      const bonus = field.friableBonus;
      void this.vfx.rockfallDetonate(anchor, centers, CELL, () => {
        for (const pos of packs) {
          const u = this.unitAtCell(pos);
          if (!u) continue;
          let dmg = damage;
          if (u.hasStatus("friable")) {
            dmg += bonus;
            this.vfx.floatingText(u.center.x, u.center.y - 28, "РЫХЛОСТЬ", ASPECT_COLOR.earth);
          }
          this.dealAbilityDamage(this.hero, u, dmg, ABILITIES.rockfall);
        }
      });
    }
    this.rockfallFields = keep;
  }

  private clearRockfallFields(): void {
    for (const field of this.rockfallFields) field.gfx.destroy();
    this.rockfallFields = [];
  }

  private spawnAshPillar(pos: GridPos, def: AbilityDef): void {
    const delay = def.effects?.reactionDelay ?? 1.8;
    const damage = def.damage;
    const secondaryRatio = def.effects?.zoneSecondaryRatio ?? 18 / 28;
    const brandBonus = def.effects?.ashPillarBrandBonus ?? 12;
    const existing = this.ashPillarFields.find((f) => f.pos.col === pos.col && f.pos.row === pos.row);
    if (existing) {
      existing.remaining = delay;
      existing.delay = delay;
      existing.damage = damage;
      existing.secondaryRatio = secondaryRatio;
      existing.brandBonus = brandBonus;
      return;
    }
    const gfx = new Graphics();
    this.drawAshPillarGfx(gfx, pos, 0);
    this.telegraphLayer.addChild(gfx);
    this.ashPillarFields.push({
      pos: { ...pos },
      remaining: delay,
      delay,
      damage,
      secondaryRatio,
      brandBonus,
      gfx,
    });
  }

  private drawAshPillarGfx(gfx: Graphics, origin: GridPos, progress: number): void {
    gfx.clear();
    const packs = ashPillarCells(origin);
    const pulse = 0.55 + Math.sin(progress * Math.PI * 6) * 0.2;
    for (const hit of packs) {
      const c = this.cellCenter(hit.pos);
      const r = CELL * (hit.full ? 0.22 : 0.16);
      gfx.ellipse(c.x, c.y, r, r * 0.7).stroke({
        color: 0x8aaa78,
        width: 2,
        alpha: (0.35 + progress * 0.5) * pulse,
      });
    }
  }

  private updateAshPillarFields(dt: number): void {
    if (!this.ashPillarFields.length) return;
    const keep: AshPillarField[] = [];
    for (const field of this.ashPillarFields) {
      field.remaining -= dt;
      const progress = 1 - Math.max(0, field.remaining) / field.delay;
      this.drawAshPillarGfx(field.gfx, field.pos, progress);
      if (field.remaining > 0) {
        keep.push(field);
        continue;
      }
      field.gfx.destroy();
      const packs = ashPillarCells(field.pos);
      const centers = packs.map((h) => ({
        ...this.cellCenter(h.pos),
        full: h.full,
      }));
      const damage = field.damage;
      const secondaryRatio = field.secondaryRatio;
      const brandBonus = field.brandBonus;
      void this.vfx.ashPillarDetonate(centers, CELL, () => {
        for (const hit of packs) {
          const u = this.unitAtCell(hit.pos);
          if (!u) continue;
          let dmg = hit.full ? damage : damage * secondaryRatio;
          if (u.hasStatus("taint_brand")) {
            dmg += brandBonus;
            u.clearStatus("taint_brand");
            this.vfx.floatingText(u.center.x, u.center.y - 28, "КЛЕЙМО", ASPECT_COLOR.necromancy);
          }
          this.dealAbilityDamage(this.hero, u, dmg, ABILITIES.ash_pillar);
        }
      });
    }
    this.ashPillarFields = keep;
  }

  private clearAshPillarFields(): void {
    for (const field of this.ashPillarFields) field.gfx.destroy();
    this.ashPillarFields = [];
  }

  private spawnSkyNail(pos: GridPos, def: AbilityDef, overloadMult: number): void {
    const delay = def.effects?.skyNailDelay ?? 1.2;
    const damage = def.damage;
    const existing = this.skyNailFields.find((f) => f.pos.col === pos.col && f.pos.row === pos.row);
    if (existing) {
      existing.remaining = delay;
      existing.delay = delay;
      existing.damage = damage;
      existing.overloadMult = overloadMult;
      return;
    }
    const gfx = new Graphics();
    this.drawSkyNailGfx(gfx, pos, 0);
    this.telegraphLayer.addChild(gfx);
    this.skyNailFields.push({
      pos: { ...pos },
      remaining: delay,
      delay,
      damage,
      overloadMult,
      gfx,
    });
  }

  private drawSkyNailGfx(gfx: Graphics, origin: GridPos, progress: number): void {
    gfx.clear();
    const c = this.cellCenter(origin);
    const pulse = 0.55 + Math.sin(progress * Math.PI * 6) * 0.2;
    gfx.circle(c.x, c.y, CELL * 0.18).stroke({
      color: ASPECT_COLOR.lightning,
      width: 2,
      alpha: (0.4 + progress * 0.45) * pulse,
    });
    gfx.moveTo(c.x, c.y - CELL * 0.55).lineTo(c.x, c.y - CELL * 0.15).stroke({
      color: ASPECT_COLOR.lightning,
      width: 2,
      alpha: 0.35 + progress * 0.4,
    });
  }

  private updateSkyNailFields(dt: number): void {
    if (!this.skyNailFields.length) return;
    const keep: SkyNailField[] = [];
    for (const field of this.skyNailFields) {
      field.remaining -= dt;
      const progress = 1 - Math.max(0, field.remaining) / field.delay;
      this.drawSkyNailGfx(field.gfx, field.pos, progress);
      if (field.remaining > 0) {
        keep.push(field);
        continue;
      }
      field.gfx.destroy();
      const aim = { ...field.pos };
      const to = this.cellCenter(aim);
      const damage = field.damage;
      const ov = field.overloadMult;
      void this.vfx.skyNailStrike(to, () => {
        const prev = this.overloadCastMult;
        this.overloadCastMult = ov;
        try {
          const hit = this.occupantAtImpact(aim, to);
          if (!hit) return;
          this.dealAbilityDamage(this.hero, hit, damage, ABILITIES.sky_nail);
          this.applyShock(hit, "sky_nail");
          this.vfx.floatingText(hit.center.x, hit.center.y - 20, "ГВОЗДЬ", ASPECT_COLOR.lightning);
        } finally {
          this.overloadCastMult = prev;
        }
      });
    }
    this.skyNailFields = keep;
  }

  private clearSkyNailFields(): void {
    for (const field of this.skyNailFields) field.gfx.destroy();
    this.skyNailFields = [];
  }

  private spawnStaticField(pos: GridPos, def: AbilityDef, overloadMult: number): void {
    const duration = def.effects?.staticFieldDuration ?? 4;
    const dps = def.effects?.staticFieldDps ?? def.damage;
    const existing = this.staticFields.find(
      (f) => f.anchor.col === pos.col && f.anchor.row === pos.row,
    );
    if (existing) {
      existing.remaining = duration;
      existing.duration = duration;
      existing.dps = dps;
      existing.elapsed = 0;
      existing.lastTick = -1;
      existing.overloadMult = overloadMult;
      existing.shockedIds = new Set();
      this.staticFieldTick(existing);
      existing.lastTick = 0;
      return;
    }
    const gfx = new Graphics();
    this.drawStaticFieldGfx(gfx, pos);
    this.telegraphLayer.addChild(gfx);
    const field: StaticFieldGround = {
      anchor: { ...pos },
      remaining: duration,
      duration,
      dps,
      lastTick: -1,
      elapsed: 0,
      overloadMult,
      shockedIds: new Set(),
      gfx,
    };
    this.staticFields.push(field);
    this.staticFieldTick(field);
    field.lastTick = 0;
  }

  private drawStaticFieldGfx(gfx: Graphics, origin: GridPos): void {
    gfx.clear();
    const anchor = this.cellCenter(origin);
    const cells = staticFieldCells(origin);
    gfx.circle(anchor.x, anchor.y, CELL * 0.12).stroke({
      color: ASPECT_COLOR.lightning,
      width: 1.5,
      alpha: 0.4,
    });
    for (const pos of cells) {
      const c = this.cellCenter(pos);
      gfx.circle(c.x, c.y, CELL * 0.26).stroke({
        color: ASPECT_COLOR.lightning,
        width: 2,
        alpha: 0.7,
      });
      gfx.moveTo(anchor.x, anchor.y).lineTo(c.x, c.y).stroke({
        color: ASPECT_COLOR.lightning,
        width: 1,
        alpha: 0.35,
      });
    }
  }

  private staticFieldTick(field: StaticFieldGround): void {
    const corners = staticFieldCells(field.anchor);
    const prev = this.overloadCastMult;
    this.overloadCastMult = field.overloadMult;
    try {
      for (const pos of corners) {
        const u = this.unitAtCell(pos);
        if (!u?.alive || u.team !== "enemy") continue;
        this.dealAbilityDamage(this.hero, u, field.dps, ABILITIES.static_field);
        void this.vfx.staticFieldTick(this.cellCenter(pos));
        if (!field.shockedIds.has(u.id)) {
          field.shockedIds.add(u.id);
          this.applyShock(u, "static_field");
          this.vfx.floatingText(u.center.x, u.center.y - 20, "ШОК", ASPECT_COLOR.lightning);
        }
      }
    } finally {
      this.overloadCastMult = prev;
    }
  }

  private updateStaticFields(dt: number): void {
    if (!this.staticFields.length) return;
    const keep: StaticFieldGround[] = [];
    for (const field of this.staticFields) {
      field.remaining -= dt;
      field.elapsed += dt;
      const tickIndex = Math.floor(field.elapsed);
      if (tickIndex > field.lastTick) {
        const upto = Math.min(field.duration - 1, tickIndex);
        for (let t = field.lastTick + 1; t <= upto; t++) this.staticFieldTick(field);
        field.lastTick = upto;
      }
      this.drawStaticFieldGfx(field.gfx, field.anchor);
      const pulse = 0.85 + Math.sin(field.remaining * 7) * 0.15;
      field.gfx.alpha = Math.min(1, field.remaining / 0.35) * pulse;
      if (field.remaining > 0) keep.push(field);
      else field.gfx.destroy();
    }
    this.staticFields = keep;
  }

  private clearStaticFields(): void {
    for (const field of this.staticFields) field.gfx.destroy();
    this.staticFields = [];
  }

  private aimCell(cell: GridPos | null, clicked: Unit | null): GridPos | null {
    if (cell) return { ...cell };
    if (clicked) return { ...clicked.pos };
    return null;
  }

  /** Урон по клетке: кто стоит в момент удара (или промах, если пусто). */
  private occupantAtImpact(aim: GridPos, impact: { x: number; y: number }): Unit | null {
    const u = this.unitAtCell(aim);
    if (u) return u;
    this.vfx.floatingText(impact.x, impact.y - 10, "ПРОМАХ", 0x9aa3a0);
    return null;
  }

  /** Способности с targetMode "enemy": нужна та же цель на клетке прицеливания. */
  private sameEnemyOnCell(target: Unit, aim: GridPos, impact: { x: number; y: number }): boolean {
    if (target.alive && target.pos.col === aim.col && target.pos.row === aim.row) return true;
    this.vfx.floatingText(impact.x, impact.y - 10, "ПРОМАХ", 0x9aa3a0);
    return false;
  }

  private canPayMana(def: AbilityDef): boolean {
    const cost = this.abilityManaCost(def);
    return cost <= 0 || this.hero.mana >= cost;
  }

  private abilityManaCost(def: AbilityDef): number {
    const base = def.manaCost ?? 0;
    const extra = def.effects?.extraManaCost ?? 0;
    if (base <= 0 && extra <= 0) return 0;
    let cost =
      base <= 0
        ? 0
        : this.hero.sheet
          ? manaCost(base, getStat(this.hero.sheet, "manaCostReduction"))
          : base;
    if (def.aspect === "arcane" && this.hero.hasStatus("mana_overheat") && cost > 0) {
      const mult = ABILITIES.mana_overheat?.effects?.arcaneManaCostMult ?? 1.4;
      cost = Math.round(cost * mult);
    }
    return cost + extra;
  }

  private spendMana(def: AbilityDef): void {
    const cost = this.abilityManaCost(def);
    if (cost <= 0) return;
    this.hero.mana = Math.max(0, this.hero.mana - cost);
    this.hero.redraw();
  }

  /** Урон/DoT-пакет способности с плоским ability% + aspect%. */
  private scaleAbilityPacket(
    attacker: Unit,
    aspect: Aspect,
    base: number,
    forceCrit = false,
  ): { dmg: number; crit: boolean } {
    if (!attacker.sheet) {
      const crit = forceCrit || rollEnemyCrit();
      let dmg = base * attacker.atkMultiplier();
      if (crit) dmg *= ENEMY_CRIT_DAMAGE / 100;
      return { dmg: Math.max(0, Math.round(dmg)), crit };
    }
    const crit = forceCrit || rollCrit(attacker.sheet);
    const dmg = abilityPacketDamage(base, attacker.sheet, aspect, attacker.atkMultiplier(), crit);
    return { dmg, crit };
  }

  private abilityAttackPacket(def?: AbilityDef): AttackPacket {
    return {
      channel: (def?.damageChannel ?? "magical") as DamageChannel,
      range: (def?.attackRange ?? (def?.range === "melee" ? "melee" : "ranged")) as AttackRange,
    };
  }

  /** Теги автоатаки: посох/жезл = magical; лук/арбалет = physical ranged. */
  private autoAttackPacket(attacker: Unit, hand: AutoHand): AttackPacket {
    if (attacker.team === "player") {
      const w =
        hand === "mainhand"
          ? attacker.equipment.mainhand?.weapon
          : attacker.equipment.offhand?.weapon;
      return {
        channel: w?.kind === "staff" ? "magical" : "physical",
        range: w?.range === "ranged" ? "ranged" : "melee",
      };
    }
    const kindId = attacker.id.replace(/-\d+$/, "");
    const kind = getEnemyKind(kindId) ?? getEnemyDef(kindId);
    const weapon = kind && "weapon" in kind ? kind.weapon : undefined;
    return {
      channel: weapon === "staff" ? "magical" : "physical",
      range: attacker.stats.range === "ranged" ? "ranged" : "melee",
    };
  }

  /**
   * Floating text + battleStats для avoidance / попадания.
   * Промах по точности - до applyDamage, над атакующим. Уклонение / блок / парирование - на цели.
   */
  private resolveHitFeedback(
    attacker: Unit,
    target: Unit,
    result: ReturnType<Unit["applyDamage"]>,
    opts: {
      crit: boolean;
      source: "auto" | "ability";
      abilityId?: AbilityId;
      floatY: number;
      hitColor: number;
      playMelee?: boolean;
    },
  ): void {
    if (result.outcome === "evaded") {
      this.vfx.floatingText(target.center.x, target.center.y - opts.floatY, "Уклонение", 0x9aa3a0);
      if (attacker.team === "player") {
        if (opts.source === "auto") this.statsTracker.noteHeroAutoDodged();
        else this.statsTracker.noteHeroAbilityDodged();
      } else if (target.team === "player") {
        this.statsTracker.noteHeroDodged();
      }
      return;
    }

    if (result.outcome === "parried") {
      this.vfx.floatingText(target.center.x, target.center.y - opts.floatY, "Парирование", 0xc8e0ff);
      if (target.team === "player") this.statsTracker.noteHeroParried();
      return;
    }

    if (result.outcome === "blocked") {
      this.vfx.floatingText(target.center.x, target.center.y - opts.floatY - 14, "Блок", 0xa8c4e8);
      if (target.team === "player") {
        this.statsTracker.noteHeroBlocked(result.blockedAmount ?? 0);
      }
    }

    if (opts.playMelee && (result.outcome === "none" || result.outcome === "blocked")) {
      playMeleeHit(attacker.team === "player" ? "hero" : "enemy");
    }

    if (attacker.team === "player") {
      if (opts.source === "auto") this.statsTracker.noteHeroAutoHit(result.dealt, opts.crit);
      else if (opts.abilityId) {
        this.statsTracker.noteHeroAbilityHit(opts.abilityId, result.dealt, opts.crit);
      }
    }
    if (target.team === "player") {
      this.statsTracker.noteHeroDamageTaken(result.dealt, result.absorbed);
    }
    if (result.absorbed > 0) {
      target.flash(0x7ec8e8);
      this.vfx.floatingText(
        target.center.x,
        target.center.y - opts.floatY - (result.dealt > 0 ? 16 : 0),
        `${Math.round(result.absorbed)}`,
        0x7ec8e8,
      );
    }
    if (result.dealt > 0) {
      if (opts.playMelee) target.flash(0xffffff);
      const label = opts.crit ? `${result.dealt}!` : `${result.dealt}`;
      this.vfx.floatingText(
        target.center.x,
        target.center.y - opts.floatY,
        label,
        opts.hitColor,
        { crit: opts.crit },
      );
      if (target.team === "player" && target.hasStatus("vanish")) {
        target.clearStatus("vanish");
        target.setHidden(false);
        this.vfx.floatingText(target.center.x, target.center.y - opts.floatY - 18, "СРЫВ", ASPECT_COLOR.stealth);
      }
    }
  }

  /** Ответка 25% среднего mainhand; крит ок; без повторного парирования. */
  private applyParryRiposte(defender: Unit, originalAttacker: Unit): void {
    if (!defender.alive || !originalAttacker.alive || this.destroyed) return;

    let base = 0;
    let crit = false;
    if (defender.team === "player" && defender.sheet) {
      const w = defender.equipment.mainhand?.weapon;
      const avg = w ? (w.damageMin + w.damageMax) / 2 : defender.stats.atk;
      crit = rollCrit(defender.sheet);
      let dmg =
        (avg + getStat(defender.sheet, "weaponAttackBonus")) *
        PARRY_RIPOSTE_FRACTION *
        defender.atkMultiplier();
      if (crit) dmg *= critMultiplier(defender.sheet);
      base = Math.max(0, Math.round(dmg));
    } else {
      crit = rollEnemyCrit();
      let dmg = defender.stats.atk * PARRY_RIPOSTE_FRACTION * defender.atkMultiplier();
      if (crit) dmg *= ENEMY_CRIT_DAMAGE / 100;
      base = Math.max(0, Math.round(dmg));
    }

    if (base <= 0) return;

    const result = originalAttacker.applyDamage(base, {
      packet: { channel: "physical", range: "melee", isRiposte: true },
    });

    if (result.outcome === "evaded") {
      this.vfx.floatingText(
        originalAttacker.center.x,
        originalAttacker.center.y - 18,
        "Уклонение",
        0x9aa3a0,
      );
      return;
    }
    if (result.outcome === "blocked") {
      this.vfx.floatingText(
        originalAttacker.center.x,
        originalAttacker.center.y - 18,
        "Блок",
        0xa8c4e8,
      );
      if (originalAttacker.team === "player") {
        this.statsTracker.noteHeroBlocked(result.blockedAmount ?? 0);
      }
    }

    if (defender.team === "player") {
      this.statsTracker.noteHeroParryDamage(result.dealt, crit);
    }
    if (originalAttacker.team === "player") {
      this.statsTracker.noteHeroDamageTaken(result.dealt, result.absorbed);
    }
    if (result.absorbed > 0) {
      originalAttacker.flash(0x7ec8e8);
      this.vfx.floatingText(
        originalAttacker.center.x,
        originalAttacker.center.y - (result.dealt > 0 ? 38 : 22),
        `${Math.round(result.absorbed)}`,
        0x7ec8e8,
      );
    }
    if (result.dealt > 0) {
      originalAttacker.flash(0xc8e0ff);
      const label = crit ? `${result.dealt}!` : `${result.dealt}`;
      this.vfx.floatingText(
        originalAttacker.center.x,
        originalAttacker.center.y - 22,
        label,
        crit ? 0xffb060 : 0xc8e0ff,
        { crit },
      );
    }
    if (!originalAttacker.alive) {
      this.vfx.floatingText(originalAttacker.center.x, originalAttacker.center.y, "ПАЛ", 0xc45a4a);
    }
    if (result.castBroken) this.showCastInterrupted(originalAttacker);
  }

  private armOverloadCast(caster: Unit): void {
    this.overloadCastMult = 1;
    const ov = caster.statuses.find((s) => s.kind === "overload");
    if (!ov) return;
    this.overloadCastMult = 1 + ov.potency;
    caster.clearStatus("overload");
  }

  private clearOverloadCast(): void {
    this.overloadCastMult = 1;
  }

  private applyShock(target: Unit, sourceAbilityId: AbilityId): void {
    const max = ABILITIES.thunder_strike?.effects?.shockMaxStacks ?? 3;
    const dur = ABILITIES.thunder_strike?.effects?.shockDuration ?? 5;
    const existing = target.statuses.find((s) => s.kind === "shock");
    const stacks = Math.min(max, (existing?.potency ?? 0) + 1);
    target.addStatus({
      id: "shock",
      kind: "shock",
      remaining: dur,
      potency: stacks,
      sourceAbilityId,
    });
  }

  /** Жертва доли текущего HP: не опускает ниже 1. */
  private sacrificeCurrentHp(fraction: number): number {
    if (!this.hero.alive || fraction <= 0) return 0;
    const lose = Math.floor(this.hero.hp * fraction);
    const actual = Math.min(lose, Math.max(0, this.hero.hp - 1));
    if (actual <= 0) return 0;
    this.hero.hp -= actual;
    this.hero.redraw();
    this.vfx.floatingText(
      this.hero.center.x,
      this.hero.center.y - 36,
      `-${actual}`,
      ASPECT_COLOR.blood,
    );
    return actual;
  }

  private healHero(amount: number): number {
    if (!this.hero.alive || amount <= 0) return 0;
    const healed = this.hero.heal(amount);
    if (healed > 0) {
      this.vfx.floatingText(
        this.hero.center.x,
        this.hero.center.y - 24,
        `+${Math.ceil(healed)}`,
        0x6fcf6a,
      );
      this.statsTracker.notePassiveHeal(healed);
    }
    return healed;
  }

  private dealAbilityDamage(
    attacker: Unit,
    target: Unit,
    base: number,
    def?: AbilityDef,
    opts?: { forceCrit?: boolean },
  ): void {
    const aspect = def?.aspect ?? attacker.aspect;
    let packetBase = base;
    if (def?.aspect === "arcane") {
      const overheat = attacker.statuses.find((s) => s.kind === "mana_overheat");
      if (overheat) packetBase = base * (1 + overheat.potency);
    }
    if (def?.aspect === "blood") {
      const tithe = attacker.statuses.find((s) => s.kind === "blood_tithe");
      if (tithe) packetBase = packetBase * (1 + tithe.potency);
    }
    if (def?.aspect === "earth" && target.hasStatus("friable")) {
      const amp =
        ABILITIES.crumble?.effects?.friableDamageAmp ??
        ABILITIES.fault_line?.effects?.friableDamageAmp ??
        0.25;
      packetBase *= 1 + amp;
    }
    if (def?.aspect === "light" && base > 0 && target.hasStatus("judgment_seal")) {
      const amp =
        ABILITIES.judgment_seal?.effects?.judgmentSealDamageAmp ?? 0.3;
      packetBase *= 1 + amp;
      target.clearStatus("judgment_seal");
    }
    if (def?.aspect === "lightning") {
      const shock = target.statuses.find((s) => s.kind === "shock");
      if (shock) {
        const per = ABILITIES.thunder_strike?.effects?.shockDamageAmpPerStack ?? 0.15;
        packetBase *= 1 + shock.potency * per;
      }
      if (this.overloadCastMult > 1 && base > 0 && def.id !== "spark_armor") {
        packetBase *= this.overloadCastMult;
      }
    }
    if (def?.aspect === "stealth" && attacker.hasStatus("shadow_amp") && base > 0) {
      const amp = attacker.statuses.find((s) => s.kind === "shadow_amp");
      if (amp) {
        packetBase *= 1 + amp.potency;
        attacker.clearStatus("shadow_amp");
      }
    }
    let { dmg, crit } = this.scaleAbilityPacket(attacker, aspect, packetBase, opts?.forceCrit);
    let steelMirrorProc = false;
    if (
      target.hasStatus("steel_mirror") &&
      attacker.team === "enemy" &&
      target.team === "player" &&
      dmg > 0
    ) {
      const mit = ABILITIES.steel_mirror?.effects?.steelMirrorMitigate ?? 0.4;
      dmg = Math.round(dmg * (1 - mit));
      target.clearStatus("steel_mirror");
      steelMirrorProc = true;
    }
    const packet = this.abilityAttackPacket(def);
    const result = target.applyDamage(dmg, { packet });
    if (result.imageReflected) {
      this.vfx.floatingText(target.center.x, target.center.y - 20, "ОБРАЗ", ASPECT_COLOR.illusion);
      void this.vfx.imageReflectProc(target.center.x, target.center.y);
      return;
    }
    if (steelMirrorProc) {
      this.vfx.floatingText(target.center.x, target.center.y - 20, "ЗЕРКАЛО", 0xc9b896);
      void this.vfx.steelMirrorProc(target.center.x, target.center.y, {
        x: attacker.center.x,
        y: attacker.center.y,
      });
      const riposte = ABILITIES.steel_mirror?.effects?.steelMirrorRiposte ?? 22;
      if (attacker.alive && riposte > 0) {
        const riposteResult = attacker.applyDamage(riposte, {
          packet: { channel: "physical", range: "melee", isRiposte: true },
        });
        this.resolveHitFeedback(target, attacker, riposteResult, {
          crit: false,
          source: "ability",
          abilityId: "steel_mirror",
          floatY: 10,
          hitColor: 0xc9b896,
        });
      }
    }
    target.flash(0xffffff);
    this.resolveHitFeedback(attacker, target, result, {
      crit,
      source: "ability",
      abilityId: def?.id,
      floatY: 10,
      hitColor: crit ? 0xffb060 : 0xffe6a0,
    });
    if (
      def?.aspect === "blood" &&
      attacker.hasStatus("blood_tithe") &&
      attacker.alive &&
      result.dealt > 0
    ) {
      const frac = ABILITIES.blood_tithe?.effects?.lifestealFraction ?? 0.2;
      const healed = attacker.heal(Math.round(result.dealt * frac));
      if (healed > 0) {
        this.vfx.floatingText(
          attacker.center.x,
          attacker.center.y - 24,
          `+${Math.ceil(healed)}`,
          0x6fcf6a,
        );
        if (attacker.team === "player") this.statsTracker.notePassiveHeal(healed);
      }
    }
    if (result.thornsBase && result.thornsBase > 0) {
      this.applyBeastHideThorns(target, attacker, result.thornsBase);
    }
    if (result.boneRetortProc) {
      this.applyBoneRetortThorns(target, attacker);
    }
    if (
      (result.outcome === "none" || result.outcome === "blocked") &&
      target.hasStatus("flame_carapace")
    ) {
      this.applyFlameCarapaceThorns(target, attacker);
    }
    if (result.outcome === "parried") {
      this.applyParryRiposte(target, attacker);
    }
    if (result.outcome === "none" || result.outcome === "blocked") {
      if (!target.alive) {
        this.vfx.floatingText(target.center.x, target.center.y, "ПАЛ", 0xc45a4a);
        if (target.hasStatus("twin_bonds")) {
          const partnerId = target.statuses.find((s) => s.kind === "twin_bonds")?.linkPartnerId;
          target.clearStatus("twin_bonds");
          if (partnerId) {
            const partner = this.units.find((u) => u.id === partnerId);
            partner?.clearStatus("twin_bonds");
          }
        }
      }
      if (result.castBroken) this.showCastInterrupted(target);
      else if (def?.effects?.interruptsCast) this.interruptUnitCast(target);
    }
    if (result.dealt > 0) this.maybeMirrorTwinBondDamage(target, result.dealt);
  }

  /** Возврат урона шкуры зверя: доля от урона до снижения шкурой. */
  private applyBeastHideThorns(defender: Unit, attacker: Unit, thornsBase: number): void {
    if (!defender.alive || !attacker.alive || !defender.hasStatus("beast_hide")) return;
    if (attacker === defender) return;
    const frac = ABILITIES.beast_hide?.effects?.reflectFraction ?? 0.1;
    const thorns = Math.round(thornsBase * frac);
    if (thorns <= 0) return;
    const result = attacker.applyDamage(thorns, {
      packet: { channel: "physical", range: "melee", isRiposte: true },
    });
    attacker.flash(0xd08a45);
    void this.vfx.beastHideThorns(attacker.center.x, attacker.center.y);
    if (result.dealt > 0) {
      this.vfx.floatingText(
        attacker.center.x,
        attacker.center.y - 18,
        `${result.dealt}`,
        0xd08a45,
      );
    }
    if (!attacker.alive) {
      this.vfx.floatingText(attacker.center.x, attacker.center.y, "ПАЛ", 0xc45a4a);
    }
    if (result.castBroken) this.showCastInterrupted(attacker);
  }

  /** Костяной отпор: фиксированный урон смерти атакующему. */
  private applyBoneRetortThorns(defender: Unit, attacker: Unit): void {
    if (!defender.alive || !attacker.alive || !defender.hasStatus("bone_retort")) return;
    if (attacker === defender) return;
    const retort = defender.statuses.find((s) => s.kind === "bone_retort");
    const thorns =
      retort?.potency ??
      ABILITIES.bone_retort?.effects?.boneRetortThorns ??
      14;
    if (thorns <= 0) return;
    const result = attacker.applyDamage(thorns, {
      packet: { channel: "magical", range: "melee", isRiposte: true },
    });
    attacker.flash(ASPECT_COLOR.necromancy);
    void this.vfx.boneRetortThorns(attacker.center.x, attacker.center.y);
    if (result.dealt > 0) {
      this.vfx.floatingText(
        attacker.center.x,
        attacker.center.y - 18,
        `${result.dealt}`,
        ASPECT_COLOR.necromancy,
      );
    }
    if (!attacker.alive) {
      this.vfx.floatingText(attacker.center.x, attacker.center.y, "ПАЛ", 0xc45a4a);
    }
    if (result.castBroken) this.showCastInterrupted(attacker);
  }

  /** Огненный ответ пламенного панциря: фиксированный урон огня. */
  private applyFlameCarapaceThorns(defender: Unit, attacker: Unit): void {
    if (!defender.alive || !attacker.alive || !defender.hasStatus("flame_carapace")) return;
    if (attacker === defender) return;
    const thorns = ABILITIES.flame_carapace?.effects?.thornsFlat ?? 12;
    if (thorns <= 0) return;
    const result = attacker.applyDamage(thorns, {
      packet: { channel: "magical", range: "melee", isRiposte: true },
    });
    attacker.flash(ASPECT_COLOR.fire);
    void this.vfx.flameCarapaceThorns(attacker.center.x, attacker.center.y);
    if (result.dealt > 0) {
      this.vfx.floatingText(
        attacker.center.x,
        attacker.center.y - 18,
        `${result.dealt}`,
        ASPECT_COLOR.fire,
      );
    }
    if (!attacker.alive) {
      this.vfx.floatingText(attacker.center.x, attacker.center.y, "ПАЛ", 0xc45a4a);
    }
    if (result.castBroken) this.showCastInterrupted(attacker);
  }

  /** DoT potency (урон/сек): плоский ability% + aspect%, без крита на наложении. */
  private scaleDotPotency(attacker: Unit, aspect: Aspect, perSec: number): number {
    if (!attacker.sheet) return Math.round(perSec * attacker.atkMultiplier());
    return abilityPacketDamage(perSec, attacker.sheet, aspect, attacker.atkMultiplier(), false);
  }

  private livingEnemies(): Unit[] {
    return this.units.filter((u) => u.team === "enemy" && u.alive);
  }

  private livingAllySummons(): Unit[] {
    return this.units.filter((u) => u.team === "player" && u.alive && u.summonSlot != null);
  }

  private weaponReachForHand(attacker: Unit, hand: AutoHand): number {
    if (attacker.summonSlot != null) return attacker.stats.reach ?? 3;
    if (attacker.team !== "player") return attacker.stats.reach ?? 1;
    const w =
      hand === "mainhand"
        ? attacker.equipment.mainhand?.weapon
        : attacker.equipment.offhand?.weapon;
    if (w) return w.reach;
    return WEAPON_REACH[this.weapon];
  }

  private findAutoTarget(attacker: Unit, hand: AutoHand = "mainhand"): Unit | null {
    if (attacker.team === "enemy") {
      if (attacker.hasStatus("fear")) return null;
      if (attacker.hasStatus("charm")) {
        const others = this.livingEnemies().filter((e) => e !== attacker);
        if (!others.length) return null;
        others.sort((a, b) => {
          const da =
            Math.abs(a.pos.col - attacker.pos.col) + Math.abs(a.pos.row - attacker.pos.row);
          const db =
            Math.abs(b.pos.col - attacker.pos.col) + Math.abs(b.pos.row - attacker.pos.row);
          return da - db || a.pos.col - b.pos.col;
        });
        return others[0] ?? null;
      }
      const reach = attacker.stats.reach ?? 1;
      if (!this.hero.alive || this.hero.hasStatus("vanish") || this.distanceOf(attacker.pos.row) > reach) {
        return null;
      }
      return this.hero;
    }
    const reach = this.weaponReachForHand(attacker, hand);
    const pool = this.livingEnemies().filter((e) => this.distanceOf(e.pos.row) <= reach);
    if (!pool.length) return null;
    const pref = pool.find((e) => e.id === attacker.preferredTargetId);
    if (pref) return pref;
    pool.sort((a, b) => this.distanceOf(a.pos.row) - this.distanceOf(b.pos.row) || a.pos.col - b.pos.col);
    return pool[0] ?? null;
  }

  private async doAutoAttack(attacker: Unit, hand: AutoHand = "mainhand"): Promise<void> {
    if (!attacker.alive || attacker.isHardCc() || this.destroyed) return;
    const target = this.findAutoTarget(attacker, hand);
    if (!target) return;
    const reach = this.weaponReachForHand(attacker, hand);
    const melee = reach <= 2;
    const from = { x: attacker.view.x, y: attacker.view.y };
    const to = { x: target.view.x, y: target.view.y };
    const home = { ...from };
    let applied = false;
    const applyHit = () => {
      if (applied || !attacker.alive || !target.alive || this.destroyed) return;
      applied = true;

      if (attacker.hasStatus("next_auto_miss")) {
        attacker.clearStatus("next_auto_miss");
        this.vfx.floatingText(attacker.center.x, attacker.center.y - 8, "Промах", 0x9aa3a0);
        if (attacker.team === "player") this.statsTracker.noteHeroAutoMissed();
        return;
      }

      let hitChance = attacker.autoAttackHitChance(hand);
      const veil = target.statuses.find((s) => s.kind === "deceit_veil");
      if (veil) {
        hitChance = autoAttackHitChancePct(hitChance, veil.potency);
      }
      if (!rollAttackHit(hitChance)) {
        this.vfx.floatingText(attacker.center.x, attacker.center.y - 8, "Промах", 0x9aa3a0);
        if (attacker.team === "player") this.statsTracker.noteHeroAutoMissed();
        return;
      }

      let dmg: number;
      let crit = false;
      if (attacker.team === "player" && attacker.sheet) {
        const w: WeaponImplicit | undefined =
          hand === "mainhand"
            ? attacker.equipment.mainhand?.weapon
            : attacker.equipment.offhand?.weapon;
        const roll = w
          ? rollWeaponDamage(w.damageMin, w.damageMax)
          : attacker.stats.atk;
        crit = rollCrit(attacker.sheet);
        dmg = autoAttackDamage(roll, attacker.sheet, attacker.atkMultiplier(), crit);
        if (hand === "offhand") {
          dmg = Math.max(0, Math.round(dmg * OFFHAND_WEAPON_DAMAGE_MULT));
        }
        if (attacker.hasStatus("shadow_amp")) {
          const amp = attacker.statuses.find((s) => s.kind === "shadow_amp");
          if (amp) {
            dmg = Math.max(0, Math.round(dmg * (1 + amp.potency)));
            attacker.clearStatus("shadow_amp");
          }
        }
      } else if (attacker.team === "player" && attacker.summonSlot != null) {
        crit = rollEnemyCrit();
        dmg = enemyAutoAttackDamage(attacker.stats.atk, attacker.atkMultiplier(), crit);
      } else {
        crit = rollEnemyCrit();
        dmg = enemyAutoAttackDamage(attacker.stats.atk, attacker.atkMultiplier(), crit);
      }

      const packet = this.autoAttackPacket(attacker, hand);
      const result = target.applyDamage(dmg, { packet });
      if (result.imageReflected) {
        this.vfx.floatingText(target.center.x, target.center.y - 20, "ОБРАЗ", ASPECT_COLOR.illusion);
        void this.vfx.imageReflectProc(target.center.x, target.center.y);
        return;
      }
      this.resolveHitFeedback(attacker, target, result, {
        crit,
        source: "auto",
        floatY: 8,
        hitColor: crit ? 0xffb060 : 0xe8e2d4,
        playMelee: melee,
      });
      if (
        melee &&
        target.team === "player" &&
        target.hasStatus("frost_armor") &&
        attacker.team === "enemy" &&
        attacker.alive &&
        (result.outcome === "none" || result.outcome === "blocked")
      ) {
        const armor = ABILITIES.frost_armor;
        const slowDur = armor.effects?.frostArmorSlowDuration ?? 3;
        const slowPot = armor.effects?.frostArmorSlowPotency ?? attackSpeedReduceToSlowPotency(0.6);
        attacker.addStatus({
          id: "slow",
          kind: "slow",
          remaining: slowDur,
          potency: slowPot,
          sourceAbilityId: "frost_armor",
        });
        this.vfx.floatingText(attacker.center.x, attacker.center.y - 24, "ИНЕЙ", 0xa8e6ff);
        void this.vfx.frostArmorProc(attacker.center.x, attacker.center.y);
      }
      if (
        melee &&
        target.team === "player" &&
        target.hasStatus("spark_armor") &&
        attacker.team === "enemy" &&
        attacker.alive &&
        (result.outcome === "none" || result.outcome === "blocked")
      ) {
        const armor = ABILITIES.spark_armor;
        const reflect = armor?.effects?.sparkArmorReflectDamage ?? armor?.damage ?? 14;
        this.dealAbilityDamage(target, attacker, reflect, armor);
        this.applyShock(attacker, "spark_armor");
        this.vfx.floatingText(attacker.center.x, attacker.center.y - 24, "ИСКРА", ASPECT_COLOR.lightning);
        void this.vfx.sparkArmorProc(attacker.center.x, attacker.center.y);
      }
      if (
        target.team === "player" &&
        target.hasStatus("wind_cloak") &&
        attacker.team === "enemy" &&
        attacker.alive &&
        (result.outcome === "none" || result.outcome === "blocked")
      ) {
        const cloak = ABILITIES.wind_cloak;
        const slowDur = cloak.effects?.slowDuration ?? 3;
        const slowPot = cloak.effects?.slowPotency ?? attackSpeedReduceToSlowPotency(0.25);
        target.clearStatus("wind_cloak");
        this.tryKnockbackAway(attacker);
        attacker.addStatus({
          id: "slow",
          kind: "slow",
          remaining: slowDur,
          potency: slowPot,
          sourceAbilityId: "wind_cloak",
        });
        this.vfx.floatingText(attacker.center.x, attacker.center.y - 24, "ПОРЫВ", ASPECT_COLOR.air);
        void this.vfx.windCloakProc(attacker.center.x, attacker.center.y);
      }
      if (
        target.team === "player" &&
        target.hasStatus("counter_shot") &&
        attacker.team === "enemy" &&
        attacker.alive &&
        (result.outcome === "none" || result.outcome === "blocked")
      ) {
        const shot = ABILITIES.counter_shot;
        const reflect = shot?.effects?.counterShotReflectDamage ?? shot?.damage ?? 28;
        target.clearStatus("counter_shot");
        this.dealAbilityDamage(target, attacker, reflect, shot);
        this.vfx.floatingText(attacker.center.x, attacker.center.y - 24, "ОТВЕТ", ASPECT_COLOR.hunt);
        void this.vfx.counterShotProc(attacker.center.x, attacker.center.y);
      }
      if (
        target.team === "player" &&
        target.hasStatus("dark_echo") &&
        attacker.team === "enemy" &&
        attacker.alive &&
        (result.outcome === "none" || result.outcome === "blocked")
      ) {
        const echo = ABILITIES.dark_echo;
        const reflect = echo?.damage ?? 26;
        const slowDur = echo?.effects?.slowDuration ?? 3;
        const slowPot = echo?.effects?.slowPotency ?? attackSpeedReduceToSlowPotency(0.25);
        target.clearStatus("dark_echo");
        this.dealAbilityDamage(target, attacker, reflect, echo);
        attacker.addStatus({
          id: "slow",
          kind: "slow",
          remaining: slowDur,
          potency: slowPot,
          sourceAbilityId: "dark_echo",
        });
        this.vfx.floatingText(attacker.center.x, attacker.center.y - 24, "ОТЗВУК", ASPECT_COLOR.dark);
        void this.vfx.darkEchoProc(attacker.center.x, attacker.center.y);
      }
      if (result.thornsBase && result.thornsBase > 0) {
        this.applyBeastHideThorns(target, attacker, result.thornsBase);
      }
      if (result.boneRetortProc) {
        this.applyBoneRetortThorns(target, attacker);
      }
      if (result.dealt > 0) this.maybeMirrorTwinBondDamage(target, result.dealt);
      if (
        (result.outcome === "none" || result.outcome === "blocked") &&
        target.hasStatus("flame_carapace")
      ) {
        this.applyFlameCarapaceThorns(target, attacker);
      }
      if (
        attacker.team === "player" &&
        attacker.summonSlot != null &&
        attacker.hasStatus("rot_command") &&
        target.team === "enemy" &&
        target.alive &&
        (result.outcome === "none" || result.outcome === "blocked")
      ) {
        const rotDef = ABILITIES.rot_command;
        const decayDur = rotDef?.effects?.decayDuration ?? 3;
        const decayBase = rotDef?.effects?.decayPerSec ?? 6;
        const decayPot = this.scaleDotPotency(this.hero, "necromancy", decayBase);
        target.addStatus({
          id: "decay",
          kind: "decay",
          remaining: decayDur,
          potency: decayPot,
          sourceAbilityId: "rot_command",
        });
        this.vfx.floatingText(target.center.x, target.center.y - 20, "ГНИЛЬ", ASPECT_COLOR.necromancy);
      }
      if (result.outcome === "parried") {
        this.applyParryRiposte(target, attacker);
      }
      if (
        (result.outcome === "none" || result.outcome === "blocked") &&
        result.castBroken
      ) {
        this.showCastInterrupted(target);
      }
    };

    const lunge = melee
      ? (t: number) => {
          const ox0 = (to.x - home.x) * 0.28;
          const oy0 = (to.y - home.y) * 0.28;
          const len = Math.hypot(ox0, oy0) || 1;
          const cap = 38;
          const scale = len > cap ? cap / len : 1;
          attacker.view.x = home.x + ox0 * scale * t;
          attacker.view.y = home.y + oy0 * scale * t;
        }
      : undefined;

    try {
      await this.vfx.autoAttackBolt(from, to, melee, applyHit, lunge);
    } finally {
      if (melee) attacker.view.position.set(home.x, home.y);
    }
    applyHit();
  }

  private frontClear(): boolean {
    const living = this.livingEnemies();
    if (!living.length) return false;
    const onFront = living.some((u) => u.pos.row === GRID_SIZE - 1);
    const above = living.some((u) => u.pos.row < GRID_SIZE - 1);
    return !onFront && above;
  }

  private maybeStartDrop(depth = 0): void {
    if (depth > GRID_SIZE || this.collapsing || !this.frontClear()) return;
    const living = this.livingEnemies();
    const reserved = new Set<string>();
    for (const u of living) {
      if (u.isImmobile() || u.pos.row === GRID_SIZE - 1) {
        reserved.add(`${u.pos.col},${u.pos.row}`);
      }
    }
    const movers: Unit[] = [];
    const candidates = living
      .filter((u) => u.pos.row < GRID_SIZE - 1 && !u.isImmobile())
      .sort((a, b) => b.pos.row - a.pos.row);
    for (const u of candidates) {
      const destKey = `${u.pos.col},${u.pos.row + 1}`;
      if (reserved.has(destKey)) continue;
      movers.push(u);
      reserved.add(destKey);
    }
    if (!movers.length) return;
    for (const u of this.units) {
      if (u.team === "enemy" && !u.alive) u.view.visible = false;
    }
    // Логическую клетку освобождаем сразу: снаряд в старую клетку = промах, даже пока идёт анимация.
    this.collapsing = true;
    for (const u of movers) {
      u.pos = { col: u.pos.col, row: u.pos.row + 1 };
      this.interruptUnitCast(u);
      this.retargetMotion(u);
    }
    if (this.motions.length === 0) {
      this.collapsing = false;
      this.maybeStartDrop(depth + 1);
    }
  }

  /** Один слайд к текущей логической клетке. Смена клетки перенацеливает, а не добавляет второй рывок. */
  private retargetMotion(u: Unit): void {
    if (!u.alive) return;
    const goal = this.cellCenter(u.pos);
    const dx = u.view.x - goal.x;
    const dy = u.view.y - goal.y;
    if (dx * dx + dy * dy < 0.25) {
      u.view.position.set(goal.x, goal.y);
      this.motions = this.motions.filter((m) => m.u !== u);
      return;
    }
    const existing = this.motions.find((m) => m.u === u);
    if (!existing) {
      this.motions.push({ u, x0: u.view.x, y0: u.view.y, toX: goal.x, toY: goal.y, elapsed: 0 });
      return;
    }
    if (existing.toX === goal.x && existing.toY === goal.y) return;
    existing.x0 = u.view.x;
    existing.y0 = u.view.y;
    existing.toX = goal.x;
    existing.toY = goal.y;
    existing.elapsed = 0;
  }

  private advanceMotion(dt: number): void {
    const keep: Motion[] = [];
    for (const m of this.motions) {
      if (!m.u.alive) continue;
      const goal = this.cellCenter(m.u.pos);
      if (m.toX !== goal.x || m.toY !== goal.y) {
        m.x0 = m.u.view.x;
        m.y0 = m.u.view.y;
        m.toX = goal.x;
        m.toY = goal.y;
        m.elapsed = 0;
      }
      m.elapsed += dt;
      const t = Math.min(1, m.elapsed / DROP_SEC);
      const e = easeInOutQuad(t);
      m.u.view.x = m.x0 + (m.toX - m.x0) * e;
      m.u.view.y = m.y0 + (m.toY - m.y0) * e;
      if (t < 1) keep.push(m);
      else m.u.view.position.set(m.toX, m.toY);
    }
    this.motions = keep;
    if (this.collapsing && this.motions.length === 0) {
      this.collapsing = false;
      this.maybeStartDrop();
    }
  }

  private commitDrop(): void {
    this.motions = [];
    this.collapsing = false;
  }

  private update(rawDt: number): void {
    const tweenDt = rawDt * this.timeScale;
    const combatDt = !this.started || this.paused ? 0 : rawDt * this.timeScale;
    if (combatDt > 0) this.advanceMotion(combatDt);
    this.tweens.update(tweenDt);
    this.board.position.set(this.baseBoardX, this.baseBoardY);
    this.vfx.update(rawDt);
    this.drawMark();

    if (this.victoryDelaySec != null) {
      this.victoryDelaySec -= rawDt;
      if (this.victoryDelaySec <= 0) {
        this.victoryDelaySec = null;
        this.finish("victory");
      }
    }

    if (combatDt <= 0) return;
    this.battleElapsed += combatDt;
    this.updateTornados(combatDt);
    this.updateResinMires(combatDt);
    this.updateReactionRings(combatDt);
    this.updateChargedRings(combatDt);
    this.updateHarryingFields(combatDt);
    this.updateFrostWreaths(combatDt);
    this.updateChargedFissureArms(combatDt);
    this.updateFissureFields(combatDt);
    this.updateRockfallFields(combatDt);
    this.updateHexFields(combatDt);
    this.updateAshRings(combatDt);
    this.updateCoalTrailFields(combatDt);
    this.updateHeatFallFields(combatDt);
    this.updateSkyNailFields(combatDt);
    this.updateStaticFields(combatDt);
    this.updateAshPillarFields(combatDt);
    this.updateScarletArcs(combatDt);
    this.updateMechTurrets(combatDt);
    this.updateMechTraps(combatDt);
    this.updateMechCharges(combatDt);
    this.updateMechSaws(combatDt);
    this.updateGroveTotems(combatDt);
    this.updateBriarGrowthFields(combatDt);
    this.updateHuntTraps(combatDt);
    this.updateSilentNooses(combatDt);
    this.updateVoidMireFields(combatDt);
    this.updateOblivionFields(combatDt);
    this.gcdRemaining = Math.max(0, this.gcdRemaining - combatDt);
    const potionCdBefore = this.potionCdRemaining;
    this.potionCdRemaining = Math.max(0, this.potionCdRemaining - combatDt);
    if (potionCdBefore > 0 || this.potionCdRemaining > 0) this.refreshPotionBar();

    for (const u of this.units) {
      if (!u.alive) continue;
      const passiveHeal = u.tickResourceRegen(combatDt);
      if (u.team === "player" && passiveHeal > 0) this.statsTracker.notePassiveHeal(passiveHeal);
      const needPreview = u.autoAttackNeed();
      if (u.team === "player") {
        if (u.summonSlot != null) {
          u.attackCharge = needPreview > 0 ? Math.min(1, u.autoTimer / needPreview) : 1;
          u.offhandAttackCharge = 0;
        } else {
          const hasMain = Boolean(u.equipment.mainhand?.weapon);
          u.attackCharge =
            hasMain && needPreview > 0 ? Math.min(1, u.autoTimer / needPreview) : hasMain ? 1 : 0;
          const offNeed = u.offhandAutoAttackNeed();
          u.offhandAttackCharge =
            offNeed > 0 ? Math.min(1, u.offhandAutoTimer / offNeed) : 0;
        }
      } else if (!u.cast) {
        u.attackCharge = needPreview > 0 ? Math.min(1, u.autoTimer / needPreview) : 1;
      }
      const statusTick = u.tickStatuses(combatDt);
      if (statusTick.castBroken) this.showCastInterrupted(u);
      for (const ended of statusTick.ended) {
        if (ended.kind === "freeze" && ended.sourceAbilityId === "crystal_cage" && u.alive) {
          const cage = ABILITIES.crystal_cage;
          const chillDur = cage.effects?.chillDuration ?? 5;
          const chillPot = cage.effects?.chillSlowPotency ?? attackSpeedReduceToSlowPotency(0.75);
          u.addStatus({
            id: "chill",
            kind: "chill",
            remaining: chillDur,
            potency: chillPot,
            sourceAbilityId: "crystal_cage",
          });
          this.vfx.floatingText(u.center.x, u.center.y - 20, "ОХЛАЖДЕНИЕ", 0xa8e6ff);
        }
        if (ended.kind === "twin_bonds" && ended.linkPartnerId) {
          const partner = this.units.find((x) => x.id === ended.linkPartnerId);
          partner?.clearStatus("twin_bonds");
        }
        if (ended.kind === "vanish" && u.team === "player" && !u.hasStatus("vanish")) {
          u.setHidden(false);
        }
      }
      if (u.team === "player") {
        for (const heal of statusTick.healed) {
          if (heal.sourceAbilityId) this.statsTracker.noteHeroAbilityHeal(heal.sourceAbilityId, heal.amount);
          else this.statsTracker.notePassiveHeal(heal.amount);
        }
        for (const dot of statusTick.dots) {
          this.statsTracker.noteHeroDamageTaken(dot.dealt, dot.absorbed);
        }
      } else {
        for (const dot of statusTick.dots) {
          if (dot.sourceAbilityId) this.statsTracker.noteHeroAbilityDot(dot.sourceAbilityId, dot.dealt);
          else this.statsTracker.noteHeroDamage(dot.dealt);
          if (dot.dealt > 0) this.maybeMirrorTwinBondDamage(u, dot.dealt);
        }
      }
      if (statusTick.dotPopup && statusTick.dotPopup > 0) {
        this.vfx.floatingText(u.center.x, u.center.y - 10, `${statusTick.dotPopup}`, 0xffe6a0);
      }
      for (const key of Object.keys(u.abilityCd)) {
        u.abilityCd[key] = Math.max(0, (u.abilityCd[key] ?? 0) - combatDt);
      }
      if (u.isHardCc()) continue;

      if (u.team === "player" && u.channel) {
        if (!u.alive || u.isHardCc()) {
          this.abortHeroChannel();
        } else {
          const ch = u.channel;
          ch.elapsed += combatDt * u.castSpeedMult();
          const def = ABILITIES[ch.id];
          // Те же доли, что насечки на полосе: 1/N, 2/N, … N/N от duration (3 стадии → 33/66/100).
          while (ch.stagesFired < ch.stages && ch.duration > 0) {
            const stageAt = (ch.duration * (ch.stagesFired + 1)) / ch.stages;
            if (ch.elapsed < stageAt) break;
            this.fireChannelStage(def);
            ch.stagesFired += 1;
          }
          u.redraw();
          if (ch.elapsed >= ch.duration) {
            while (ch.stagesFired < ch.stages) {
              this.fireChannelStage(def);
              ch.stagesFired += 1;
            }
            this.finishHeroChannel();
          }
        }
        continue;
      }

      if (u.team === "player" && u.cast) {
        if (!u.alive) {
          u.interruptCast();
          const abort = this.heroCastWaiter;
          this.heroCastWaiter = null;
          abort?.();
        } else if (u.isHardCc()) {
          u.interruptCast();
          const abort = this.heroCastWaiter;
          this.heroCastWaiter = null;
          this.showCastInterrupted(u);
          abort?.();
        } else {
          u.cast.elapsed += combatDt * u.castSpeedMult();
          u.redraw();
          if (u.cast.elapsed >= u.cast.duration) {
            u.cast = null;
            u.redraw();
            const waiter = this.heroCastWaiter;
            this.heroCastWaiter = null;
            waiter?.();
          }
        }
        continue;
      }

      if (u.team === "enemy" && u.cast) {
        u.cast.elapsed += combatDt * u.castSpeedMult();
        u.attackCharge = u.cast.duration > 0 ? Math.min(1, u.cast.elapsed / u.cast.duration) : 1;
        u.redraw();
        if (u.cast.elapsed >= u.cast.duration) {
          const castId = u.cast.id;
          u.cast = null;
          u.autoTimer = 0;
          u.attackCharge = 0;
          u.redraw();
          void this.resolveEnemyAbility(u, castId);
        }
        continue;
      }

      if (u.team === "enemy") {
        this.tryStartEnemyCast(u);
        if (u.cast) continue;
      }

      const heroChargingAbility =
        u.team === "player" && u.summonSlot == null && (u.cast || u.channel);
      if (heroChargingAbility) continue;

      const canAutoAttack =
        u.team !== "player" || u.summonSlot != null || Boolean(u.equipment.mainhand?.weapon);
      if (canAutoAttack) {
        u.autoTimer += combatDt;
        const need = u.autoAttackNeed();
        if (u.autoTimer >= need) {
          if (!this.findAutoTarget(u, "mainhand")) {
            u.autoTimer = need;
          } else {
            u.autoTimer -= need;
            void this.doAutoAttack(u, "mainhand");
          }
        }
      }

      if (u.team === "player" && u.hasOffhandWeapon()) {
        u.offhandAutoTimer += combatDt;
        const offNeed = u.offhandAutoAttackNeed();
        if (offNeed > 0 && u.offhandAutoTimer >= offNeed) {
          if (!this.findAutoTarget(u, "offhand")) {
            u.offhandAutoTimer = offNeed;
          } else {
            u.offhandAutoTimer -= offNeed;
            void this.doAutoAttack(u, "offhand");
          }
        }
      }
    }

    this.flushEnemyKills();
    this.maybeStartDrop();
    this.tryFlushPendingCast();
    this.refreshSkillBar();
    this.checkEnd();
  }

  private drawMark(): void {
    this.mark.clear();
    const target = this.findAutoTarget(this.hero);
    if (!target) return;
    const cx = target.view.x;
    const cy = target.view.y;
    // Отступ от рамки, полосы HP и КД автоатаки.
    const r = target.cardSize / 2 - 18;
    const color = 0xc45a4a;
    this.mark.circle(cx, cy, r).stroke({ color, width: 2.5, alpha: 0.95 });
    // Черточки мишени на 12 / 3 / 6 / 9 (только внутрь круга).
    const tickLen = 8;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      this.mark
        .moveTo(cx + cos * r, cy + sin * r)
        .lineTo(cx + cos * (r - tickLen), cy + sin * (r - tickLen))
        .stroke({ color, width: 2.5, alpha: 0.95 });
    }
  }

  private applyPause(paused: boolean): void {
    this.paused = paused;
    if (paused && this.selectedAbility) {
      this.selectedAbility = null;
      this.clearAbilityTelegraph();
    }
    if (paused) this.pendingCast = null;
    this.hud.setPause(paused);
    this.syncBattleBanner();
    this.refreshSkillBar();
    this.hud.setHero(this.hero);
  }

  private checkEnd(): void {
    if (this.ended || this.completed || !this.started) return;
    if (this.paused && !this.hero.alive) return;
    const enemies = this.livingEnemies().length > 0;
    if (!enemies) {
      this.beginVictoryDelay();
    } else if (!this.hero.alive) {
      this.finish("defeat");
    }
  }

  /** Пауза и короткая задержка, чтобы доиграть смерть / VFX до экрана награды. */
  private beginVictoryDelay(): void {
    if (this.ended || this.completed || this.destroyed) return;
    this.ended = true;
    this.victoryDelaySec = Battle.VICTORY_DELAY_SEC;
    this.applyPause(true);
    this.hud.showToast("Победа!");
    this.hud.setHint("Враги повержены.");
  }
}
