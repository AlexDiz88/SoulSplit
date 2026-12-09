import { Container, Graphics, Text } from "pixi.js";
import type { TweenManager } from "../util/tween";
import { easeOutCubic } from "../util/tween";
import { playTitanMightVfx } from "./premium/TitanMightVfx";
import { playFireballVfx } from "./premium/FireballVfx";
import { playFlameConeVfx } from "./premium/FlameConeVfx";
import { playIceArrowVfx } from "./premium/IceArrowVfx";
import { playIceShieldVfx } from "./premium/IceShieldVfx";
import { playAvalancheVfx } from "./premium/AvalancheVfx";
import { playFrostArmorVfx, playFrostArmorProcVfx } from "./premium/FrostArmorVfx";
import { playCrystalCageVfx } from "./premium/CrystalCageVfx";
import { playFrostBreathVfx } from "./premium/FrostBreathVfx";
import { playShadowStrikeVfx } from "./premium/ShadowStrikeVfx";
import { playSeverArteryVfx } from "./premium/SeverArteryVfx";
import { playHammerThrowVfx } from "./premium/HammerThrowVfx";
import { playCrushingBlowVfx } from "./premium/CrushingBlowVfx";
import { playShoulderChargeVfx } from "./premium/ShoulderChargeVfx";
import { playTitanStompVfx } from "./premium/TitanStompVfx";
import { playWoundSuppressVfx } from "./premium/WoundSuppressVfx";
import { playIronBastionVfx } from "./premium/IronBastionVfx";
import { playSteelMirrorVfx, playSteelMirrorProcVfx } from "./premium/SteelMirrorVfx";
import { playStunningRoarVfx } from "./premium/StunningRoarVfx";
import { playLineBreakVfx } from "./premium/LineBreakVfx";
import { playArcaneMissileVfx } from "./premium/ArcaneMissileVfx";
import { playMeleeStrikeVfx } from "./premium/MeleeStrikeVfx";
import { playBeastBiteVfx } from "./premium/BeastBiteVfx";
import { playClawSweepVfx } from "./premium/ClawSweepVfx";
import { playPounceVfx } from "./premium/PounceVfx";
import { playPackRoarVfx } from "./premium/PackRoarVfx";
import { playBeastHideVfx, playBeastHideThornsVfx } from "./premium/BeastHideVfx";
import { playBoarSpiritVfx } from "./premium/BoarSpiritVfx";
import { playAcidFlaskVfx } from "./premium/AcidFlaskVfx";
import { playVitalityElixirVfx } from "./premium/VitalityElixirVfx";
import { playResinMireVfx } from "./premium/ResinMireVfx";
import { playSomnolentDustVfx } from "./premium/SomnolentDustVfx";
import { playCatalystVfx } from "./premium/CatalystVfx";
import { playQuicksilverShellVfx } from "./premium/QuicksilverShellVfx";
import { playSaltWedgeVfx } from "./premium/SaltWedgeVfx";
import { playBrittleVialVfx } from "./premium/BrittleVialVfx";
import { playReagentBurstVfx } from "./premium/ReagentBurstVfx";
import { playReactionRingArmVfx, playReactionRingDetonateVfx } from "./premium/ReactionRingVfx";
import { playManaWardVfx } from "./premium/ManaWardVfx";
import { playSkewBreachVfx } from "./premium/SkewBreachVfx";
import { playSpaceCollapseVfx } from "./premium/SpaceCollapseVfx";
import { playUnstableChargeVfx } from "./premium/UnstableChargeVfx";
import { playSpatialShiftVfx } from "./premium/SpatialShiftVfx";
import { playRiftStarVfx } from "./premium/RiftStarVfx";
import { playManaOverheatVfx } from "./premium/ManaOverheatVfx";
import { playChargedRingArmVfx, playChargedRingDetonateVfx } from "./premium/ChargedRingVfx";
import { playRiftSealVfx } from "./premium/RiftSealVfx";
import { playAirVeilVfx } from "./premium/AirVeilVfx";
import { playWindCloakVfx, playWindCloakProcVfx } from "./premium/WindCloakVfx";
import { playWindPillarVfx } from "./premium/WindPillarVfx";
import { playWindDrawVfx } from "./premium/WindDrawVfx";
import { playDustStormVfx } from "./premium/DustStormVfx";
import { playRendingWoundVfx } from "./premium/RendingWoundVfx";
import { playFrenzyVfx } from "./premium/FrenzyVfx";
import { playWolfSpiritVfx } from "./premium/WolfSpiritVfx";
import { playHarryingArmVfx, playHarryingDetonateVfx } from "./premium/HarryingVfx";
import { playGraniteShellVfx } from "./premium/GraniteShellVfx";
import { playStoneSpikeVfx } from "./premium/StoneSpikeVfx";
import { playFaultLineVfx } from "./premium/FaultLineVfx";
import { playEarthTremorVfx } from "./premium/EarthTremorVfx";
import {
  playChargedFissureArmVfx,
  playChargedFissureDetonateVfx,
} from "./premium/ChargedFissureVfx";
import { playCrumbleVfx } from "./premium/CrumbleVfx";
import { playStoneStanceVfx } from "./premium/StoneStanceVfx";
import { playStoneRampartVfx } from "./premium/StoneRampartVfx";
import { playRockfallArmVfx, playRockfallDetonateVfx } from "./premium/RockfallVfx";
import { playStonePillarVfx } from "./premium/StonePillarVfx";
import { playPhantomShotVfx } from "./premium/PhantomShotVfx";
import { playImageReflectVfx, playImageReflectProcVfx } from "./premium/ImageReflectVfx";
import { playEtherBreachVfx } from "./premium/EtherBreachVfx";
import { playMirageRippleVfx } from "./premium/MirageRippleVfx";
import { playBlindsideVfx } from "./premium/BlindsideVfx";
import { playMirageSealVfx } from "./premium/MirageSealVfx";
import { playGuiseShatterVfx } from "./premium/GuiseShatterVfx";
import { playLieHaloVfx } from "./premium/LieHaloVfx";
import { playDeceitVeilVfx } from "./premium/DeceitVeilVfx";
import { playPhantomChoirVfx } from "./premium/PhantomChoirVfx";
import { playBoltStrikeVfx } from "./premium/BoltStrikeVfx";
import { playGearCarapaceVfx } from "./premium/GearCarapaceVfx";
import { playAssaultTurretPlaceVfx, playAssaultTurretShotVfx } from "./premium/AssaultTurretVfx";
import { playSpringTrapPlaceVfx, playSpringTrapTriggerVfx } from "./premium/SpringTrapVfx";
import {
  playClockworkChargeArmVfx,
  playClockworkChargeDetonateVfx,
} from "./premium/ClockworkChargeVfx";
import { playSyncSalvoVfx } from "./premium/SyncSalvoVfx";
import { playChamberFeedVfx } from "./premium/ChamberFeedVfx";
import { playSawStripVfx } from "./premium/SawStripVfx";
import { playMagneticClampVfx } from "./premium/MagneticClampVfx";
import { playEmpPulseVfx } from "./premium/EmpPulseVfx";
import { playEvilEyeVfx } from "./premium/EvilEyeVfx";
import { playManaOfferingVfx } from "./premium/ManaOfferingVfx";
import { playRotSealVfx } from "./premium/RotSealVfx";
import { playCurseRuptureVfx } from "./premium/CurseRuptureVfx";
import { playSkewHexVfx } from "./premium/SkewHexVfx";
import { playTwinBondsVfx } from "./premium/TwinBondsVfx";
import { playBlightWhisperVfx } from "./premium/BlightWhisperVfx";
import { playHexFieldArmVfx, playHexFieldDetonateVfx } from "./premium/HexFieldVfx";
import { playPlagueBandVfx } from "./premium/PlagueBandVfx";
import { playBlightTransferVfx } from "./premium/BlightTransferVfx";
import { playFlameCarapaceVfx, playFlameCarapaceThornsVfx } from "./premium/FlameCarapaceVfx";
import { playHeatBrandVfx } from "./premium/HeatBrandVfx";
import { playHeatRuptureVfx } from "./premium/HeatRuptureVfx";
import { playCoalTrailVfx } from "./premium/CoalTrailVfx";
import { playAshRingArmVfx, playAshRingDetonateVfx } from "./premium/AshRingVfx";
import { playHellishHeatVfx } from "./premium/HellishHeatVfx";
import { playTwinHearthVfx } from "./premium/TwinHearthVfx";
import { playHeatFallArmVfx, playHeatFallDetonateVfx } from "./premium/HeatFallVfx";
import { playFrostBrandVfx } from "./premium/FrostBrandVfx";
import { playIceShardVfx } from "./premium/IceShardVfx";
import { playFrostWreathArmVfx, playFrostWreathDetonateVfx } from "./premium/FrostWreathVfx";
import { playBitterChillVfx } from "./premium/BitterChillVfx";
import { playShadowMarkVfx } from "./premium/ShadowMarkVfx";
import { playBackstabVfx } from "./premium/BackstabVfx";
import { playVanishVfx } from "./premium/VanishVfx";
import { playSilentBladeVfx } from "./premium/SilentBladeVfx";
import { playShadowVeilVfx } from "./premium/ShadowVeilVfx";
import { playDaggerFanVfx } from "./premium/DaggerFanVfx";
import { playSmokeScreenVfx } from "./premium/SmokeScreenVfx";
import { playBladeWhisperVfx } from "./premium/BladeWhisperVfx";
import { playThunderStrikeVfx } from "./premium/ThunderStrikeVfx";
import { playOverloadVfx } from "./premium/OverloadVfx";
import { playArcSplitVfx } from "./premium/ArcSplitVfx";
import { playChainLightningVfx } from "./premium/ChainLightningVfx";
import { playThunderPillarVfx } from "./premium/ThunderPillarVfx";
import { playSparkArmorVfx, playSparkArmorProcVfx } from "./premium/SparkArmorVfx";
import { playSkyNailArmVfx, playSkyNailStrikeVfx } from "./premium/SkyNailVfx";
import { playShockDevourVfx } from "./premium/ShockDevourVfx";
import { playStaticFieldArmVfx, playStaticFieldTickVfx } from "./premium/StaticFieldVfx";
import { playDeafeningPealVfx } from "./premium/DeafeningPealVfx";
import { playBoneServantVfx } from "./premium/BoneServantVfx";
import { playLifeSiphonVfx } from "./premium/LifeSiphonVfx";
import { playGraveDustVfx } from "./premium/GraveDustVfx";
import { playGraveWhisperVfx } from "./premium/GraveWhisperVfx";
import { playDevourMinionVfx } from "./premium/DevourMinionVfx";
import { playTaintBrandVfx } from "./premium/TaintBrandVfx";
import { playAshPillarArmVfx, playAshPillarDetonateVfx } from "./premium/AshPillarVfx";
import { playSoulReaperVfx } from "./premium/SoulReaperVfx";
import { playBoneRetortVfx, playBoneRetortThornsVfx } from "./premium/BoneRetortVfx";
import { playRotCommandVfx } from "./premium/RotCommandVfx";
import { playBloodTitheVfx } from "./premium/BloodTitheVfx";
import { playOpenVeinVfx } from "./premium/OpenVeinVfx";
import { playCrimsonSprayVfx } from "./premium/CrimsonSprayVfx";
import { playBloodPulseVfx } from "./premium/BloodPulseVfx";
import { playScarletReapVfx } from "./premium/ScarletReapVfx";
import { playCrimsonShellVfx } from "./premium/CrimsonShellVfx";
import { playBloodBrandVfx } from "./premium/BloodBrandVfx";
import { playSanguineBurstVfx } from "./premium/SanguineBurstVfx";
import { playScarletArcArmVfx, playScarletArcDetonateVfx } from "./premium/ScarletArcVfx";
import { playBloodRiteVfx } from "./premium/BloodRiteVfx";
import { playBriarStingVfx } from "./premium/BriarStingVfx";
import { playGroveTotemPlaceVfx, playGroveTotemPulseVfx } from "./premium/GroveTotemVfx";
import { playLivingPalisadeVfx } from "./premium/LivingPalisadeVfx";
import { playThornSwarmVfx } from "./premium/ThornSwarmVfx";
import { playBriarGrowthVfx } from "./premium/BriarGrowthVfx";
import { playGroveGiftVfx } from "./premium/GroveGiftVfx";
import { playGroveWardenVfx } from "./premium/GroveWardenVfx";
import { playTrueShotVfx } from "./premium/TrueShotVfx";
import { playHunterMarkVfx } from "./premium/HunterMarkVfx";
import { playQuarryBreakVfx } from "./premium/QuarryBreakVfx";
import { playSteelSnarePlaceVfx, playSteelSnareTriggerVfx } from "./premium/SteelSnareVfx";
import { playHuntingHoundVfx } from "./premium/HuntingHoundVfx";
import { playSkewHailVfx } from "./premium/SkewHailVfx";
import { playDriveCallVfx } from "./premium/DriveCallVfx";
import { playHunterFervorVfx } from "./premium/HunterFervorVfx";
import { playSilentNooseArmVfx, playSilentNooseDetonateVfx } from "./premium/SilentNooseVfx";
import { playCounterShotVfx, playCounterShotProcVfx } from "./premium/CounterShotVfx";
import { playWillStrikeVfx } from "./premium/WillStrikeVfx";
import { playDominateVfx } from "./premium/DominateVfx";
import { playThoughtSilenceVfx } from "./premium/ThoughtSilenceVfx";
import { playWillSealVfx } from "./premium/WillSealVfx";
import { playMindExchangeVfx } from "./premium/MindExchangeVfx";
import { playPanicRingVfx } from "./premium/PanicRingVfx";
import { playAttentionRiftVfx } from "./premium/AttentionRiftVfx";
import { playOblivionFieldVfx } from "./premium/OblivionFieldVfx";
import { playMindWardVfx } from "./premium/MindWardVfx";
import { playTerrorChorusVfx } from "./premium/TerrorChorusVfx";
import { playDawnBarrierVfx } from "./premium/DawnBarrierVfx";
import { playSanctifyingRayVfx } from "./premium/SanctifyingRayVfx";
import { playHaloRingVfx } from "./premium/HaloRingVfx";
import { playSolarRequiemVfx } from "./premium/SolarRequiemVfx";
import { playJudgmentSealVfx } from "./premium/JudgmentSealVfx";
import { playHealingLightVfx } from "./premium/HealingLightVfx";
import { playRadiantPillarVfx } from "./premium/RadiantPillarVfx";
import { playBlightSmiteVfx } from "./premium/BlightSmiteVfx";
import { playMartyrOathVfx } from "./premium/MartyrOathVfx";
import { playDarkSpikeVfx } from "./premium/DarkSpikeVfx";
import { playGloomSealVfx } from "./premium/GloomSealVfx";
import { playGloomRuptureVfx } from "./premium/GloomRuptureVfx";
import { playIncorporealVfx } from "./premium/IncorporealVfx";
import { playBlackTerrorVfx } from "./premium/BlackTerrorVfx";
import { playGloomVeilVfx } from "./premium/GloomVeilVfx";
import { playEclipseWedgeVfx } from "./premium/EclipseWedgeVfx";
import { playUmbralHarvestVfx } from "./premium/UmbralHarvestVfx";
import { playVoidMireArmVfx, playVoidMireDetonateVfx } from "./premium/VoidMireVfx";
import { playDarkEchoAuraVfx, playDarkEchoProcVfx } from "./premium/DarkEchoVfx";

export class VfxManager {
  readonly layer = new Container();
  private shakeTarget: Container | null = null;
  private shakeTime = 0;
  private shakeAmp = 0;
  private tweens: TweenManager;

  constructor(tweens: TweenManager) {
    this.tweens = tweens;
    this.layer.eventMode = "none";
  }

  setShakeTarget(container: Container): void {
    this.shakeTarget = container;
  }

  update(dt: number): void {
    if (!this.shakeTarget) return;
    if (this.shakeTime > 0) {
      this.shakeTime -= dt;
      const a = this.shakeAmp * (this.shakeTime > 0 ? 1 : 0);
      this.shakeTarget.x += (Math.random() - 0.5) * a;
      this.shakeTarget.y += (Math.random() - 0.5) * a;
    }
  }

  screenShake(amp = 6, duration = 0.12): void {
    this.shakeAmp = amp;
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  async flashCircle(x: number, y: number, color: number, radius: number, duration = 0.35): Promise<void> {
    const g = new Graphics();
    this.layer.addChild(g);
    await this.tweens.to(duration, (t) => {
      const r = radius * (0.4 + t * 0.8);
      const alpha = 1 - t;
      g.clear();
      g.circle(x, y, r).fill({ color, alpha: alpha * 0.55 });
      g.circle(x, y, r * 0.55).stroke({ color: 0xffffff, width: 2, alpha: alpha });
    });
    g.destroy();
  }

  async ring(x: number, y: number, color: number, maxR: number, duration = 0.45): Promise<void> {
    const g = new Graphics();
    this.layer.addChild(g);
    await this.tweens.to(
      duration,
      (t) => {
        g.clear();
        g.circle(x, y, maxR * t).stroke({ color, width: 4 * (1 - t) + 1, alpha: 1 - t });
      },
      { ease: easeOutCubic },
    );
    g.destroy();
  }

  async projectile(
    from: { x: number; y: number },
    to: { x: number; y: number },
    color: number,
    opts?: { size?: number; trail?: boolean; arc?: number; duration?: number; onArrive?: () => void },
  ): Promise<void> {
    const size = opts?.size ?? 10;
    const duration = opts?.duration ?? 0.35;
    const arc = opts?.arc ?? 0;
    const g = new Graphics();
    this.layer.addChild(g);
    const trail: Graphics[] = [];

    await this.tweens.to(duration, (t) => {
      const x = from.x + (to.x - from.x) * t;
      const y = from.y + (to.y - from.y) * t - Math.sin(Math.PI * t) * arc;
      g.clear();
      g.circle(x, y, size).fill({ color, alpha: 0.95 });
      g.circle(x, y, size * 0.45).fill({ color: 0xffffff, alpha: 0.7 });

      if (opts?.trail && t > 0.05) {
        const tg = new Graphics();
        tg.circle(x, y, size * 0.55).fill({ color, alpha: 0.35 });
        this.layer.addChild(tg);
        trail.push(tg);
        if (trail.length > 8) {
          const old = trail.shift();
          old?.destroy();
        }
      }
    }, { complete: opts?.onArrive });

    g.destroy();
    for (const t of trail) t.destroy();
  }

  /** Премиум: заряд → кристалл → иней → shatter */
  async iceArrow(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onImpact?: () => void,
  ): Promise<void> {
    await playIceArrowVfx(
      this.layer,
      this.tweens,
      from,
      to,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async arcaneMissile(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onImpact?: () => void,
  ): Promise<void> {
    await playArcaneMissileVfx(
      this.layer,
      this.tweens,
      from,
      to,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async iceShatter(x: number, y: number): Promise<void> {
    // fallback / legacy — упрощённый shatter
    const shards: { g: Graphics; vx: number; vy: number; rot: number }[] = [];
    for (let i = 0; i < 14; i++) {
      const g = new Graphics();
      const ang = (Math.PI * 2 * i) / 14 + Math.random() * 0.3;
      const len = 8 + Math.random() * 14;
      g.moveTo(0, 0)
        .lineTo(Math.cos(ang) * len, Math.sin(ang) * len)
        .lineTo(Math.cos(ang + 0.2) * (len * 0.4), Math.sin(ang + 0.2) * (len * 0.4))
        .fill({ color: 0xa8e6ff, alpha: 0.95 });
      g.position.set(x, y);
      this.layer.addChild(g);
      shards.push({
        g,
        vx: Math.cos(ang) * (80 + Math.random() * 120),
        vy: Math.sin(ang) * (80 + Math.random() * 120),
        rot: (Math.random() - 0.5) * 8,
      });
    }
    await this.tweens.to(0.45, (t) => {
      for (const s of shards) {
        s.g.x = x + s.vx * t;
        s.g.y = y + s.vy * t + 40 * t * t;
        s.g.rotation = s.rot * t;
        s.g.alpha = 1 - t;
      }
    });
    for (const s of shards) s.g.destroy();
  }

  /** Премиум: огненный шар по прямой + взрыв */
  async fireball(
    from: { x: number; y: number },
    to: { x: number; y: number },
    aoeCenters: { x: number; y: number }[],
    onImpact?: () => void,
  ): Promise<void> {
    await playFireballVfx(
      this.layer,
      this.tweens,
      from,
      to,
      aoeCenters,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  /** Премиум: telegraph → турбулентный конус → угли/дым → ожоги */
  async flameCone(
    origin: { x: number; y: number },
    targets: { x: number; y: number }[],
    cellSize = 124,
  ): Promise<void> {
    await playFlameConeVfx(
      this.layer,
      this.tweens,
      origin,
      targets,
      (amp, dur) => this.screenShake(amp, dur),
      cellSize,
    );
  }

  async hammerThrow(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onCasterLunge?: (t: number) => void,
    onImpact?: () => void,
  ): Promise<void> {
    await playHammerThrowVfx(
      this.layer,
      this.tweens,
      from,
      to,
      onCasterLunge,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async titanMight(origin: { x: number; y: number }, allies: { x: number; y: number }[]): Promise<void> {
    await playTitanMightVfx(this.layer, this.tweens, origin, allies, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async crushingBlow(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onCasterLunge?: (t: number) => void,
    onImpact?: () => void,
  ): Promise<void> {
    await playCrushingBlowVfx(
      this.layer,
      this.tweens,
      from,
      to,
      onCasterLunge,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async shoulderCharge(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onHit?: () => void,
  ): Promise<void> {
    await playShoulderChargeVfx(this.layer, this.tweens, from, to, onHit, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async titanStomp(
    origin: { x: number; y: number },
    targets: { x: number; y: number }[],
    cellSize = 124,
    onImpact?: () => void,
  ): Promise<void> {
    await playTitanStompVfx(
      this.layer,
      this.tweens,
      origin,
      targets,
      cellSize,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async woundSuppress(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onHit?: () => void,
  ): Promise<void> {
    await playWoundSuppressVfx(this.layer, this.tweens, from, to, onHit, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async ironBastion(x: number, y: number, radius?: number): Promise<void> {
    await playIronBastionVfx(this.layer, this.tweens, x, y, radius, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async steelMirror(x: number, y: number, radius?: number): Promise<void> {
    await playSteelMirrorVfx(this.layer, this.tweens, x, y, radius, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async steelMirrorProc(
    x: number,
    y: number,
    to?: { x: number; y: number },
  ): Promise<void> {
    await playSteelMirrorProcVfx(this.layer, this.tweens, x, y, to);
  }

  async stunningRoar(
    origin: { x: number; y: number },
    targets: { x: number; y: number }[],
    onImpact?: () => void,
  ): Promise<void> {
    await playStunningRoarVfx(this.layer, this.tweens, origin, targets, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async lineBreak(
    cells: { x: number; y: number }[],
    cellSize = 124,
    onImpact?: () => void,
  ): Promise<void> {
    await playLineBreakVfx(this.layer, this.tweens, cells, cellSize, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async severArtery(
    x: number,
    y: number,
    onHit?: () => void,
  ): Promise<void> {
    await playSeverArteryVfx(this.layer, this.tweens, x, y, onHit, (amp, dur) => this.screenShake(amp, dur));
  }

  async shadowDash(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onArrive?: () => void,
  ): Promise<void> {
    await playShadowStrikeVfx(
      this.layer,
      this.tweens,
      from,
      to,
      onArrive,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async iceShieldAura(x: number, y: number, radius?: number): Promise<void> {
    await playIceShieldVfx(this.layer, this.tweens, x, y, radius);
  }

  async avalanche(
    from: { x: number; y: number },
    targets: { x: number; y: number }[],
    castTime: number,
    onImpact?: () => void,
  ): Promise<void> {
    await playAvalancheVfx(
      this.layer,
      this.tweens,
      from,
      targets,
      castTime,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async frostArmorAura(x: number, y: number, radius?: number): Promise<void> {
    await playFrostArmorVfx(this.layer, this.tweens, x, y, radius);
  }

  async frostArmorProc(x: number, y: number): Promise<void> {
    await playFrostArmorProcVfx(this.layer, this.tweens, x, y);
  }

  async beastBite(x: number, y: number, onHit?: () => void): Promise<void> {
    await playBeastBiteVfx(this.layer, this.tweens, x, y, onHit, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async clawSweep(
    origin: { x: number; y: number },
    targets: { x: number; y: number }[],
    cellSize = 124,
  ): Promise<void> {
    await playClawSweepVfx(
      this.layer,
      this.tweens,
      origin,
      targets,
      cellSize,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async pounce(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onImpact?: () => void,
  ): Promise<void> {
    await playPounceVfx(this.layer, this.tweens, from, to, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async packRoar(origin: { x: number; y: number }, targets: { x: number; y: number }[]): Promise<void> {
    await playPackRoarVfx(this.layer, this.tweens, origin, targets, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async beastHideAura(x: number, y: number, radius?: number): Promise<void> {
    await playBeastHideVfx(this.layer, this.tweens, x, y, radius);
  }

  async beastHideThorns(x: number, y: number): Promise<void> {
    await playBeastHideThornsVfx(this.layer, this.tweens, x, y);
  }

  async boarSpirit(
    cells: { x: number; y: number }[],
    onCellHit?: (index: number) => void,
  ): Promise<void> {
    await playBoarSpiritVfx(this.layer, this.tweens, cells, onCellHit, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async crystalCage(x: number, y: number, onSeal?: () => void): Promise<void> {
    await playCrystalCageVfx(
      this.layer,
      this.tweens,
      x,
      y,
      onSeal,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async frostBreath(
    from: { x: number; y: number },
    cells: { x: number; y: number }[],
    cellSize = 124,
  ): Promise<void> {
    await playFrostBreathVfx(
      this.layer,
      this.tweens,
      from,
      cells,
      cellSize,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async acidFlask(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onImpact?: () => void,
  ): Promise<void> {
    await playAcidFlaskVfx(this.layer, this.tweens, from, to, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async vitalityElixir(x: number, y: number, radius?: number): Promise<void> {
    await playVitalityElixirVfx(this.layer, this.tweens, x, y, radius, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async resinMire(x: number, y: number, cellSize = 124): Promise<void> {
    await playResinMireVfx(this.layer, this.tweens, x, y, cellSize, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async somnolentDust(
    origin: { x: number; y: number },
    targets: { x: number; y: number }[],
  ): Promise<void> {
    await playSomnolentDustVfx(this.layer, this.tweens, origin, targets, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async catalyst(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onImpact?: () => void,
  ): Promise<void> {
    await playCatalystVfx(this.layer, this.tweens, from, to, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async quicksilverShell(x: number, y: number, radius?: number): Promise<void> {
    await playQuicksilverShellVfx(this.layer, this.tweens, x, y, radius, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async saltWedge(
    origin: { x: number; y: number },
    cells: { x: number; y: number; full: boolean }[],
    cellSize = 124,
    onImpact?: () => void,
  ): Promise<void> {
    await playSaltWedgeVfx(
      this.layer,
      this.tweens,
      origin,
      cells,
      cellSize,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async brittleVial(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onImpact?: () => void,
  ): Promise<void> {
    await playBrittleVialVfx(this.layer, this.tweens, from, to, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async reagentBurst(
    x: number,
    y: number,
    boosted = false,
    onImpact?: () => void,
  ): Promise<void> {
    await playReagentBurstVfx(this.layer, this.tweens, x, y, boosted, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async reactionRingArm(
    anchor: { x: number; y: number },
    ringCells: { x: number; y: number }[],
    cellSize = 124,
  ): Promise<void> {
    await playReactionRingArmVfx(this.layer, this.tweens, anchor, ringCells, cellSize, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async reactionRingDetonate(
    anchor: { x: number; y: number },
    ringCells: { x: number; y: number }[],
    cellSize = 124,
    onDetonate?: () => void,
  ): Promise<void> {
    await playReactionRingDetonateVfx(
      this.layer,
      this.tweens,
      anchor,
      ringCells,
      cellSize,
      onDetonate,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async manaWard(x: number, y: number, radius?: number): Promise<void> {
    await playManaWardVfx(this.layer, this.tweens, x, y, radius, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async skewBreach(
    origin: { x: number; y: number },
    cells: { x: number; y: number; full: boolean }[],
    cellSize = 124,
  ): Promise<void> {
    await playSkewBreachVfx(this.layer, this.tweens, origin, cells, cellSize, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async spaceCollapse(
    origin: { x: number; y: number },
    targets: { x: number; y: number }[],
  ): Promise<void> {
    await playSpaceCollapseVfx(this.layer, this.tweens, origin, targets, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async unstableCharge(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onImpact?: () => void,
  ): Promise<void> {
    await playUnstableChargeVfx(this.layer, this.tweens, from, to, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async spatialShift(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onHit?: () => void,
  ): Promise<void> {
    await playSpatialShiftVfx(this.layer, this.tweens, from, to, onHit, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async riftStar(
    anchor: { x: number; y: number },
    rays: { x: number; y: number }[],
    cellSize = 124,
  ): Promise<void> {
    await playRiftStarVfx(this.layer, this.tweens, anchor, rays, cellSize, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async manaOverheat(x: number, y: number, radius?: number): Promise<void> {
    await playManaOverheatVfx(this.layer, this.tweens, x, y, radius, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async chargedRingArm(
    anchor: { x: number; y: number },
    ringCells: { x: number; y: number }[],
    cellSize = 124,
  ): Promise<void> {
    await playChargedRingArmVfx(this.layer, this.tweens, anchor, ringCells, cellSize, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async chargedRingDetonate(
    anchor: { x: number; y: number },
    ringCells: { x: number; y: number }[],
    cellSize = 124,
    onDetonate?: () => void,
  ): Promise<void> {
    await playChargedRingDetonateVfx(
      this.layer,
      this.tweens,
      anchor,
      ringCells,
      cellSize,
      onDetonate,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async riftSeal(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onSeal?: () => void,
  ): Promise<void> {
    await playRiftSealVfx(this.layer, this.tweens, from, to, onSeal, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async airVeil(cells: { x: number; y: number }[], cellSize = 124): Promise<void> {
    await playAirVeilVfx(this.layer, this.tweens, cells, cellSize, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async windCloak(x: number, y: number, radius?: number): Promise<void> {
    await playWindCloakVfx(this.layer, this.tweens, x, y, radius, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async windCloakProc(x: number, y: number): Promise<void> {
    await playWindCloakProcVfx(this.layer, this.tweens, x, y, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async windPillar(
    cells: { x: number; y: number; full: boolean }[],
    cellSize = 124,
  ): Promise<void> {
    await playWindPillarVfx(this.layer, this.tweens, cells, cellSize, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async windDraw(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onHit?: () => void,
  ): Promise<void> {
    await playWindDrawVfx(this.layer, this.tweens, from, to, onHit, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async dustStorm(
    origin: { x: number; y: number },
    targets: { x: number; y: number }[],
  ): Promise<void> {
    await playDustStormVfx(this.layer, this.tweens, origin, targets, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async rendingWound(x: number, y: number, onHit?: () => void): Promise<void> {
    await playRendingWoundVfx(this.layer, this.tweens, x, y, onHit, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async frenzy(x: number, y: number, radius?: number): Promise<void> {
    await playFrenzyVfx(this.layer, this.tweens, x, y, radius, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async wolfSpirit(
    from: { x: number; y: number },
    to: { x: number; y: number },
  ): Promise<void> {
    await playWolfSpiritVfx(this.layer, this.tweens, from, to, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async harryingArm(
    anchor: { x: number; y: number },
    corners: { x: number; y: number }[],
    cellSize = 124,
  ): Promise<void> {
    await playHarryingArmVfx(this.layer, this.tweens, anchor, corners, cellSize, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async harryingDetonate(
    anchor: { x: number; y: number },
    corners: { x: number; y: number }[],
    cellSize = 124,
    onDetonate?: () => void,
  ): Promise<void> {
    await playHarryingDetonateVfx(
      this.layer,
      this.tweens,
      anchor,
      corners,
      cellSize,
      onDetonate,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async graniteShell(x: number, y: number, radius?: number): Promise<void> {
    await playGraniteShellVfx(this.layer, this.tweens, x, y, radius, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async stoneSpike(x: number, y: number, onImpact?: () => void): Promise<void> {
    await playStoneSpikeVfx(this.layer, this.tweens, x, y, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async faultLine(
    origin: { x: number; y: number },
    cells: { x: number; y: number; full: boolean }[],
    cellSize = 124,
    onImpact?: () => void,
  ): Promise<void> {
    await playFaultLineVfx(
      this.layer,
      this.tweens,
      origin,
      cells,
      cellSize,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async earthTremor(
    from: { x: number; y: number },
    targets: { x: number; y: number }[],
    onImpact?: () => void,
  ): Promise<void> {
    await playEarthTremorVfx(this.layer, this.tweens, from, targets, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async chargedFissureArm(
    anchor: { x: number; y: number },
    ringCells: { x: number; y: number }[],
    cellSize = 124,
  ): Promise<void> {
    await playChargedFissureArmVfx(
      this.layer,
      this.tweens,
      anchor,
      ringCells,
      cellSize,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async chargedFissureDetonate(
    anchor: { x: number; y: number },
    ringCells: { x: number; y: number }[],
    cellSize = 124,
    onDetonate?: () => void,
  ): Promise<void> {
    await playChargedFissureDetonateVfx(
      this.layer,
      this.tweens,
      anchor,
      ringCells,
      cellSize,
      onDetonate,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async crumble(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onImpact?: () => void,
  ): Promise<void> {
    await playCrumbleVfx(this.layer, this.tweens, from, to, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async stoneStance(x: number, y: number, radius?: number): Promise<void> {
    await playStoneStanceVfx(this.layer, this.tweens, x, y, radius, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async stoneRampart(
    origin: { x: number; y: number },
    cells: { x: number; y: number; full: boolean }[],
    cellSize = 124,
    onImpact?: () => void,
  ): Promise<void> {
    await playStoneRampartVfx(
      this.layer,
      this.tweens,
      origin,
      cells,
      cellSize,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async rockfallArm(
    anchor: { x: number; y: number },
    cells: { x: number; y: number }[],
    cellSize = 124,
  ): Promise<void> {
    await playRockfallArmVfx(this.layer, this.tweens, anchor, cells, cellSize, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async rockfallDetonate(
    anchor: { x: number; y: number },
    cells: { x: number; y: number }[],
    cellSize = 124,
    onDetonate?: () => void,
  ): Promise<void> {
    await playRockfallDetonateVfx(
      this.layer,
      this.tweens,
      anchor,
      cells,
      cellSize,
      onDetonate,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async stonePillar(
    cells: { x: number; y: number; full: boolean }[],
    cellSize = 124,
  ): Promise<void> {
    await playStonePillarVfx(this.layer, this.tweens, cells, cellSize, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  /**
   * Автоатака. onHit - в момент попадания (удар / конец полёта).
   * onCasterLunge(t) только для melee: 0 дома, 1 на пике рывка к цели.
   */
  async autoAttackBolt(
    from: { x: number; y: number },
    to: { x: number; y: number },
    melee: boolean,
    onHit?: () => void,
    onCasterLunge?: (t: number) => void,
  ): Promise<void> {
    if (melee) {
      await playMeleeStrikeVfx(
        this.layer,
        this.tweens,
        from,
        to,
        onCasterLunge,
        onHit,
        (amp, dur) => this.screenShake(amp, dur),
      );
      return;
    }
    await this.projectile(from, to, 0xd4c4a0, {
      size: 5,
      duration: 0.28,
      trail: true,
      onArrive: () => {
        onHit?.();
        void this.flashCircle(to.x, to.y, 0xd4c4a0, 14, 0.18);
      },
    });
  }

  floatingText(
    x: number,
    y: number,
    text: string,
    color: number,
    opts?: { crit?: boolean },
  ): void {
    const crit = opts?.crit ?? false;
    const label = new Text({
      text,
      style: {
        fontFamily: "Exo 2, sans-serif",
        fontSize: crit ? 36 : 22,
        fontWeight: "800",
        fill: color,
        stroke: { color: 0x000000, width: crit ? 5 : 3 },
      },
    });
    label.anchor.set(0.5);
    label.position.set(x, y);
    this.layer.addChild(label);

    if (crit) {
      // Ударный поп: крупный старт → резкий settle, быстрый подъём.
      label.scale.set(2.25);
      void this.tweens
        .to(
          0.62,
          (t) => {
            const punchT = Math.min(1, t / 0.16);
            const punch = easeOutCubic(punchT);
            label.scale.set(2.25 + (1.22 - 2.25) * punch);
            label.y = y - 62 * easeOutCubic(t);
            label.alpha = t < 0.48 ? 1 : 1 - (t - 0.48) / 0.52;
          },
          { ease: (t) => t },
        )
        .then(() => label.destroy());
      return;
    }

    void this.tweens
      .to(0.8, (t) => {
        label.y = y - 40 * t;
        label.alpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
        label.scale.set(1 + (1 - t) * 0.15);
      })
      .then(() => label.destroy());
  }

  async phantomShot(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onImpact?: () => void,
  ): Promise<void> {
    await playPhantomShotVfx(this.layer, this.tweens, from, to, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async imageReflectAura(x: number, y: number, radius?: number): Promise<void> {
    await playImageReflectVfx(this.layer, this.tweens, x, y, radius);
  }

  async imageReflectProc(x: number, y: number): Promise<void> {
    await playImageReflectProcVfx(this.layer, this.tweens, x, y);
  }

  async etherBreach(
    anchor: { x: number; y: number },
    cells: { x: number; y: number }[],
    cellSize = 124,
    onBurst?: () => void,
  ): Promise<void> {
    await playEtherBreachVfx(this.layer, this.tweens, anchor, cells, cellSize, onBurst, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async mirageRipple(
    origin: { x: number; y: number },
    targets: { x: number; y: number }[],
    onImpact?: () => void,
  ): Promise<void> {
    await playMirageRippleVfx(this.layer, this.tweens, origin, targets, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async blindside(
    from: { x: number; y: number },
    primary: { x: number; y: number },
    secondary: { x: number; y: number } | null,
    onPrimary?: () => void,
    onSecondary?: () => void,
  ): Promise<void> {
    await playBlindsideVfx(
      this.layer,
      this.tweens,
      from,
      primary,
      secondary,
      onPrimary,
      onSecondary,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async mirageSeal(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onSeal?: () => void,
  ): Promise<void> {
    await playMirageSealVfx(this.layer, this.tweens, from, to, onSeal, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async guiseShatter(
    from: { x: number; y: number },
    to: { x: number; y: number },
    empowered: boolean,
    onImpact?: () => void,
  ): Promise<void> {
    await playGuiseShatterVfx(
      this.layer,
      this.tweens,
      from,
      to,
      empowered,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async lieHalo(
    anchor: { x: number; y: number },
    ringCells: { x: number; y: number }[],
    cellSize = 124,
    onImpact?: () => void,
  ): Promise<void> {
    await playLieHaloVfx(
      this.layer,
      this.tweens,
      anchor,
      ringCells,
      cellSize,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async deceitVeil(x: number, y: number, radius?: number): Promise<void> {
    await playDeceitVeilVfx(this.layer, this.tweens, x, y, radius);
  }

  async phantomChoir(
    origin: { x: number; y: number },
    targets: { x: number; y: number }[],
    onImpact?: () => void,
  ): Promise<void> {
    await playPhantomChoirVfx(this.layer, this.tweens, origin, targets, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async frostBrand(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onSeal?: () => void,
  ): Promise<void> {
    await playFrostBrandVfx(this.layer, this.tweens, from, to, onSeal, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async iceShard(
    from: { x: number; y: number },
    to: { x: number; y: number },
    empowered: boolean,
    onImpact?: () => void,
  ): Promise<void> {
    await playIceShardVfx(
      this.layer,
      this.tweens,
      from,
      to,
      empowered,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async frostWreathArm(
    anchor: { x: number; y: number },
    ringCells: { x: number; y: number }[],
    cellSize = 124,
  ): Promise<void> {
    await playFrostWreathArmVfx(this.layer, this.tweens, anchor, ringCells, cellSize, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async frostWreathDetonate(
    anchor: { x: number; y: number },
    ringCells: { x: number; y: number }[],
    cellSize = 124,
    onDetonate?: () => void,
  ): Promise<void> {
    await playFrostWreathDetonateVfx(
      this.layer,
      this.tweens,
      anchor,
      ringCells,
      cellSize,
      onDetonate,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async bitterChill(
    origin: { x: number; y: number },
    targets: { x: number; y: number }[],
    onImpact?: () => void,
  ): Promise<void> {
    await playBitterChillVfx(this.layer, this.tweens, origin, targets, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async flameCarapace(x: number, y: number, radius?: number): Promise<void> {
    await playFlameCarapaceVfx(this.layer, this.tweens, x, y, radius, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async flameCarapaceThorns(x: number, y: number): Promise<void> {
    await playFlameCarapaceThornsVfx(this.layer, this.tweens, x, y);
  }

  async heatBrand(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onSeal?: () => void,
  ): Promise<void> {
    await playHeatBrandVfx(this.layer, this.tweens, from, to, onSeal, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async heatRupture(
    from: { x: number; y: number },
    to: { x: number; y: number },
    empowered: boolean,
    onImpact?: () => void,
  ): Promise<void> {
    await playHeatRuptureVfx(
      this.layer,
      this.tweens,
      from,
      to,
      empowered,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async coalTrail(
    cells: { x: number; y: number }[],
    cellSize = 124,
    onImpact?: () => void,
  ): Promise<void> {
    await playCoalTrailVfx(this.layer, this.tweens, cells, cellSize, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async ashRingArm(
    anchor: { x: number; y: number },
    ringCells: { x: number; y: number }[],
    cellSize = 124,
  ): Promise<void> {
    await playAshRingArmVfx(this.layer, this.tweens, anchor, ringCells, cellSize, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async ashRingDetonate(
    anchor: { x: number; y: number },
    ringCells: { x: number; y: number }[],
    cellSize = 124,
    onDetonate?: () => void,
  ): Promise<void> {
    await playAshRingDetonateVfx(
      this.layer,
      this.tweens,
      anchor,
      ringCells,
      cellSize,
      onDetonate,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async hellishHeat(
    origin: { x: number; y: number },
    targets: { x: number; y: number }[],
    onImpact?: () => void,
  ): Promise<void> {
    await playHellishHeatVfx(this.layer, this.tweens, origin, targets, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async twinHearth(
    anchor: { x: number; y: number },
    cells: { x: number; y: number }[],
    cellSize = 124,
    onImpact?: () => void,
  ): Promise<void> {
    await playTwinHearthVfx(
      this.layer,
      this.tweens,
      anchor,
      cells,
      cellSize,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async heatFallArm(cell: { x: number; y: number }, cellSize = 124): Promise<void> {
    await playHeatFallArmVfx(this.layer, this.tweens, cell, cellSize, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async heatFallDetonate(
    cell: { x: number; y: number },
    cellSize = 124,
    onDetonate?: () => void,
  ): Promise<void> {
    await playHeatFallDetonateVfx(
      this.layer,
      this.tweens,
      cell,
      cellSize,
      onDetonate,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async thunderStrike(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onImpact?: () => void,
  ): Promise<void> {
    await playThunderStrikeVfx(this.layer, this.tweens, from, to, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async overload(x: number, y: number, radius?: number): Promise<void> {
    await playOverloadVfx(this.layer, this.tweens, x, y, radius, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async arcSplit(
    anchor: { x: number; y: number },
    cells: { x: number; y: number; full: boolean }[],
    cellSize = 124,
    onImpact?: () => void,
  ): Promise<void> {
    await playArcSplitVfx(
      this.layer,
      this.tweens,
      anchor,
      cells,
      cellSize,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async chainLightning(
    from: { x: number; y: number },
    hops: { x: number; y: number }[],
    onHop?: (index: number) => void,
  ): Promise<void> {
    await playChainLightningVfx(this.layer, this.tweens, from, hops, onHop, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async thunderPillar(
    cells: { x: number; y: number; full: boolean }[],
    cellSize = 124,
    onImpact?: () => void,
  ): Promise<void> {
    await playThunderPillarVfx(this.layer, this.tweens, cells, cellSize, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async sparkArmorAura(x: number, y: number, radius?: number): Promise<void> {
    await playSparkArmorVfx(this.layer, this.tweens, x, y, radius);
  }

  async sparkArmorProc(x: number, y: number): Promise<void> {
    await playSparkArmorProcVfx(this.layer, this.tweens, x, y);
  }

  async skyNailArm(target: { x: number; y: number }): Promise<void> {
    await playSkyNailArmVfx(this.layer, this.tweens, target);
  }

  async skyNailStrike(
    target: { x: number; y: number },
    onImpact?: () => void,
  ): Promise<void> {
    await playSkyNailStrikeVfx(this.layer, this.tweens, target, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async shockDevour(
    from: { x: number; y: number },
    to: { x: number; y: number },
    empowered: boolean,
    onImpact?: () => void,
  ): Promise<void> {
    await playShockDevourVfx(
      this.layer,
      this.tweens,
      from,
      to,
      empowered,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async staticFieldArm(
    anchor: { x: number; y: number },
    corners: { x: number; y: number }[],
    cellSize = 124,
  ): Promise<void> {
    await playStaticFieldArmVfx(this.layer, this.tweens, anchor, corners, cellSize);
  }

  async staticFieldTick(at: { x: number; y: number }): Promise<void> {
    await playStaticFieldTickVfx(this.layer, this.tweens, at);
  }

  async deafeningPeal(
    origin: { x: number; y: number },
    targets: { x: number; y: number }[],
    onImpact?: () => void,
  ): Promise<void> {
    await playDeafeningPealVfx(this.layer, this.tweens, origin, targets, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async boneServant(
    from: { x: number; y: number },
    to: { x: number; y: number },
  ): Promise<void> {
    await playBoneServantVfx(this.layer, this.tweens, from, to, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async lifeSiphon(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onImpact?: () => void,
  ): Promise<void> {
    await playLifeSiphonVfx(this.layer, this.tweens, from, to, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async graveDust(
    anchor: { x: number; y: number },
    cells: { x: number; y: number }[],
    cellSize = 124,
    onImpact?: () => void,
  ): Promise<void> {
    await playGraveDustVfx(
      this.layer,
      this.tweens,
      anchor,
      cells,
      cellSize,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async graveWhisper(
    origin: { x: number; y: number },
    targets: { x: number; y: number }[],
    onImpact?: () => void,
  ): Promise<void> {
    await playGraveWhisperVfx(this.layer, this.tweens, origin, targets, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async devourMinion(
    fromMinion: { x: number; y: number },
    toHero: { x: number; y: number },
  ): Promise<void> {
    await playDevourMinionVfx(this.layer, this.tweens, fromMinion, toHero, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async taintBrand(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onSeal?: () => void,
  ): Promise<void> {
    await playTaintBrandVfx(this.layer, this.tweens, from, to, onSeal, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async ashPillarArm(
    cells: { x: number; y: number; full: boolean }[],
    cellSize = 124,
  ): Promise<void> {
    await playAshPillarArmVfx(this.layer, this.tweens, cells, cellSize, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async ashPillarDetonate(
    cells: { x: number; y: number; full: boolean }[],
    cellSize = 124,
    onDetonate?: () => void,
  ): Promise<void> {
    await playAshPillarDetonateVfx(
      this.layer,
      this.tweens,
      cells,
      cellSize,
      onDetonate,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async soulReaper(
    from: { x: number; y: number },
    to: { x: number; y: number },
    empowered: boolean,
    onImpact?: () => void,
  ): Promise<void> {
    await playSoulReaperVfx(
      this.layer,
      this.tweens,
      from,
      to,
      empowered,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async boneRetortAura(x: number, y: number, radius?: number): Promise<void> {
    await playBoneRetortVfx(this.layer, this.tweens, x, y, radius, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async boneRetortThorns(x: number, y: number): Promise<void> {
    await playBoneRetortThornsVfx(this.layer, this.tweens, x, y);
  }

  async rotCommand(
    hero: { x: number; y: number },
    minions: { x: number; y: number }[],
  ): Promise<void> {
    await playRotCommandVfx(this.layer, this.tweens, hero, minions, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async bloodTithe(x: number, y: number, radius?: number): Promise<void> {
    await playBloodTitheVfx(this.layer, this.tweens, x, y, radius, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async openVein(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onImpact?: () => void,
  ): Promise<void> {
    await playOpenVeinVfx(this.layer, this.tweens, from, to, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async crimsonSpray(
    origin: { x: number; y: number },
    cells: { x: number; y: number; full: boolean }[],
    cellSize = 124,
    onImpact?: () => void,
  ): Promise<void> {
    await playCrimsonSprayVfx(
      this.layer,
      this.tweens,
      origin,
      cells,
      cellSize,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async bloodPulse(
    origin: { x: number; y: number },
    targets: { x: number; y: number }[],
    onImpact?: () => void,
  ): Promise<void> {
    await playBloodPulseVfx(this.layer, this.tweens, origin, targets, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async scarletReap(
    from: { x: number; y: number },
    to: { x: number; y: number },
    empowered: boolean,
    onImpact?: () => void,
  ): Promise<void> {
    await playScarletReapVfx(
      this.layer,
      this.tweens,
      from,
      to,
      empowered,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async crimsonShell(x: number, y: number, radius?: number): Promise<void> {
    await playCrimsonShellVfx(this.layer, this.tweens, x, y, radius, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async bloodBrand(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onSeal?: () => void,
  ): Promise<void> {
    await playBloodBrandVfx(this.layer, this.tweens, from, to, onSeal, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async sanguineBurst(
    from: { x: number; y: number },
    to: { x: number; y: number },
    empowered: boolean,
    onImpact?: () => void,
  ): Promise<void> {
    await playSanguineBurstVfx(
      this.layer,
      this.tweens,
      from,
      to,
      empowered,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async scarletArcArm(
    anchor: { x: number; y: number },
    ringCells: { x: number; y: number }[],
    cellSize = 124,
  ): Promise<void> {
    await playScarletArcArmVfx(this.layer, this.tweens, anchor, ringCells, cellSize, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async scarletArcDetonate(
    anchor: { x: number; y: number },
    ringCells: { x: number; y: number }[],
    cellSize = 124,
    onDetonate?: () => void,
  ): Promise<void> {
    await playScarletArcDetonateVfx(
      this.layer,
      this.tweens,
      anchor,
      ringCells,
      cellSize,
      onDetonate,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async bloodRite(
    origin: { x: number; y: number },
    targets: { x: number; y: number }[],
    onImpact?: () => void,
  ): Promise<void> {
    await playBloodRiteVfx(this.layer, this.tweens, origin, targets, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async boltStrike(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onImpact?: () => void,
  ): Promise<void> {
    await playBoltStrikeVfx(this.layer, this.tweens, from, to, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async gearCarapace(x: number, y: number, radius?: number): Promise<void> {
    await playGearCarapaceVfx(this.layer, this.tweens, x, y, radius);
  }

  async assaultTurretPlace(at: { x: number; y: number }, cellSize = 124): Promise<void> {
    await playAssaultTurretPlaceVfx(this.layer, this.tweens, at, cellSize);
  }

  async assaultTurretShot(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onImpact?: () => void,
  ): Promise<void> {
    await playAssaultTurretShotVfx(this.layer, this.tweens, from, to, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async springTrapPlace(at: { x: number; y: number }): Promise<void> {
    await playSpringTrapPlaceVfx(this.layer, this.tweens, at);
  }

  async springTrapTrigger(
    at: { x: number; y: number },
    onImpact?: () => void,
  ): Promise<void> {
    await playSpringTrapTriggerVfx(this.layer, this.tweens, at, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async clockworkChargeArm(at: { x: number; y: number }): Promise<void> {
    await playClockworkChargeArmVfx(this.layer, this.tweens, at);
  }

  async clockworkChargeDetonate(
    at: { x: number; y: number },
    onImpact?: () => void,
  ): Promise<void> {
    await playClockworkChargeDetonateVfx(this.layer, this.tweens, at, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async syncSalvo(
    origin: { x: number; y: number },
    devices: { x: number; y: number }[],
    onPulse?: () => void,
  ): Promise<void> {
    await playSyncSalvoVfx(this.layer, this.tweens, origin, devices, onPulse, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async chamberFeed(x: number, y: number, radius?: number): Promise<void> {
    await playChamberFeedVfx(this.layer, this.tweens, x, y, radius);
  }

  async sawStrip(
    cells: { x: number; y: number }[],
    cellSize = 124,
    onReady?: () => void,
  ): Promise<void> {
    await playSawStripVfx(this.layer, this.tweens, cells, cellSize, onReady);
  }

  async magneticClamp(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onImpact?: () => void,
  ): Promise<void> {
    await playMagneticClampVfx(this.layer, this.tweens, from, to, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async empPulse(
    origin: { x: number; y: number },
    targets: { x: number; y: number }[],
    onImpact?: () => void,
  ): Promise<void> {
    await playEmpPulseVfx(this.layer, this.tweens, origin, targets, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async shadowMark(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onSeal?: () => void,
  ): Promise<void> {
    await playShadowMarkVfx(this.layer, this.tweens, from, to, onSeal, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async backstab(
    from: { x: number; y: number },
    to: { x: number; y: number },
    empowered: boolean,
    onImpact?: () => void,
  ): Promise<void> {
    await playBackstabVfx(
      this.layer,
      this.tweens,
      from,
      to,
      empowered,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async vanish(x: number, y: number, radius?: number): Promise<void> {
    await playVanishVfx(this.layer, this.tweens, x, y, radius);
  }

  async silentBlade(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onImpact?: () => void,
  ): Promise<void> {
    await playSilentBladeVfx(this.layer, this.tweens, from, to, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async shadowVeil(x: number, y: number, radius?: number): Promise<void> {
    await playShadowVeilVfx(this.layer, this.tweens, x, y, radius);
  }

  async daggerFan(
    anchor: { x: number; y: number },
    cells: { x: number; y: number }[],
    cellSize = 124,
    onImpact?: () => void,
  ): Promise<void> {
    await playDaggerFanVfx(
      this.layer,
      this.tweens,
      anchor,
      cells,
      cellSize,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async smokeScreen(
    anchor: { x: number; y: number },
    ringCells: { x: number; y: number }[],
    cellSize = 124,
    onImpact?: () => void,
  ): Promise<void> {
    await playSmokeScreenVfx(
      this.layer,
      this.tweens,
      anchor,
      ringCells,
      cellSize,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async bladeWhisper(
    origin: { x: number; y: number },
    targets: { x: number; y: number }[],
    onImpact?: () => void,
  ): Promise<void> {
    await playBladeWhisperVfx(this.layer, this.tweens, origin, targets, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async evilEye(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onImpact?: () => void,
  ): Promise<void> {
    await playEvilEyeVfx(this.layer, this.tweens, from, to, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async manaOffering(x: number, y: number, radius?: number): Promise<void> {
    await playManaOfferingVfx(this.layer, this.tweens, x, y, radius, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async briarSting(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onImpact?: () => void,
  ): Promise<void> {
    await playBriarStingVfx(this.layer, this.tweens, from, to, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async groveTotemPlace(at: { x: number; y: number }, cellSize = 124): Promise<void> {
    await playGroveTotemPlaceVfx(this.layer, this.tweens, at, cellSize);
  }

  async groveTotemPulse(
    origin: { x: number; y: number },
    cells: { x: number; y: number }[],
    onPulse?: () => void,
  ): Promise<void> {
    await playGroveTotemPulseVfx(this.layer, this.tweens, origin, cells, onPulse, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async livingPalisade(
    cells: { x: number; y: number }[],
    cellSize = 124,
    onImpact?: () => void,
  ): Promise<void> {
    await playLivingPalisadeVfx(this.layer, this.tweens, cells, cellSize, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async thornSwarm(
    origin: { x: number; y: number },
    targets: { x: number; y: number }[],
    onImpact?: () => void,
  ): Promise<void> {
    await playThornSwarmVfx(this.layer, this.tweens, origin, targets, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async briarGrowth(
    anchor: { x: number; y: number },
    cells: { x: number; y: number }[],
    cellSize = 124,
    onReady?: () => void,
  ): Promise<void> {
    await playBriarGrowthVfx(this.layer, this.tweens, anchor, cells, cellSize, onReady);
  }

  async groveGift(x: number, y: number, radius?: number): Promise<void> {
    await playGroveGiftVfx(this.layer, this.tweens, x, y, radius, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async groveWarden(
    from: { x: number; y: number },
    to: { x: number; y: number },
  ): Promise<void> {
    await playGroveWardenVfx(this.layer, this.tweens, from, to, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async rotSeal(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onSeal?: () => void,
  ): Promise<void> {
    await playRotSealVfx(this.layer, this.tweens, from, to, onSeal, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async curseRupture(
    from: { x: number; y: number },
    to: { x: number; y: number },
    empowered: boolean,
    onImpact?: () => void,
  ): Promise<void> {
    await playCurseRuptureVfx(
      this.layer,
      this.tweens,
      from,
      to,
      empowered,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async skewHex(
    origin: { x: number; y: number },
    cells: { x: number; y: number; full: boolean }[],
    cellSize = 124,
    onImpact?: () => void,
  ): Promise<void> {
    await playSkewHexVfx(this.layer, this.tweens, origin, cells, cellSize, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async twinBonds(
    from: { x: number; y: number },
    primary: { x: number; y: number },
    secondary: { x: number; y: number } | null,
    onImpact?: () => void,
  ): Promise<void> {
    await playTwinBondsVfx(
      this.layer,
      this.tweens,
      from,
      primary,
      secondary,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async blightWhisper(
    origin: { x: number; y: number },
    targets: { x: number; y: number }[],
    onImpact?: () => void,
  ): Promise<void> {
    await playBlightWhisperVfx(this.layer, this.tweens, origin, targets, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async hexFieldArm(
    anchor: { x: number; y: number },
    corners: { x: number; y: number }[],
    cellSize = 124,
  ): Promise<void> {
    await playHexFieldArmVfx(this.layer, this.tweens, anchor, corners, cellSize, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async hexFieldDetonate(
    anchor: { x: number; y: number },
    corners: { x: number; y: number }[],
    cellSize = 124,
    onImpact?: () => void,
  ): Promise<void> {
    await playHexFieldDetonateVfx(
      this.layer,
      this.tweens,
      anchor,
      corners,
      cellSize,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async plagueBand(
    from: { x: number; y: number },
    cells: { x: number; y: number; full: boolean }[],
    cellSize = 124,
    onImpact?: () => void,
  ): Promise<void> {
    await playPlagueBandVfx(this.layer, this.tweens, from, cells, cellSize, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async blightTransfer(
    from: { x: number; y: number },
    primary: { x: number; y: number },
    secondary: { x: number; y: number } | null,
    onPrimary?: () => void,
    onSecondary?: () => void,
  ): Promise<void> {
    await playBlightTransferVfx(
      this.layer,
      this.tweens,
      from,
      primary,
      secondary,
      onPrimary,
      onSecondary,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async trueShot(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onImpact?: () => void,
  ): Promise<void> {
    await playTrueShotVfx(this.layer, this.tweens, from, to, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async hunterMark(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onSeal?: () => void,
  ): Promise<void> {
    await playHunterMarkVfx(this.layer, this.tweens, from, to, onSeal, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async quarryBreak(
    from: { x: number; y: number },
    to: { x: number; y: number },
    empowered: boolean,
    onImpact?: () => void,
  ): Promise<void> {
    await playQuarryBreakVfx(
      this.layer,
      this.tweens,
      from,
      to,
      empowered,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async steelSnarePlace(at: { x: number; y: number }): Promise<void> {
    await playSteelSnarePlaceVfx(this.layer, this.tweens, at);
  }

  async steelSnareTrigger(
    at: { x: number; y: number },
    onImpact?: () => void,
  ): Promise<void> {
    await playSteelSnareTriggerVfx(this.layer, this.tweens, at, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async huntingHound(
    from: { x: number; y: number },
    to: { x: number; y: number },
  ): Promise<void> {
    await playHuntingHoundVfx(this.layer, this.tweens, from, to, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async skewHail(
    cells: { x: number; y: number }[],
    cellSize = 124,
    onImpact?: () => void,
  ): Promise<void> {
    await playSkewHailVfx(this.layer, this.tweens, cells, cellSize, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async driveCall(
    origin: { x: number; y: number },
    targets: { x: number; y: number }[],
    onImpact?: () => void,
  ): Promise<void> {
    await playDriveCallVfx(this.layer, this.tweens, origin, targets, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async hunterFervor(x: number, y: number, radius?: number): Promise<void> {
    await playHunterFervorVfx(this.layer, this.tweens, x, y, radius, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async silentNooseArm(
    anchor: { x: number; y: number },
    corners: { x: number; y: number }[],
    cellSize = 124,
  ): Promise<void> {
    await playSilentNooseArmVfx(this.layer, this.tweens, anchor, corners, cellSize, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async silentNooseDetonate(
    anchor: { x: number; y: number },
    corners: { x: number; y: number }[],
    cellSize = 124,
    onImpact?: () => void,
  ): Promise<void> {
    await playSilentNooseDetonateVfx(
      this.layer,
      this.tweens,
      anchor,
      corners,
      cellSize,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async counterShot(x: number, y: number, radius?: number): Promise<void> {
    await playCounterShotVfx(this.layer, this.tweens, x, y, radius, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async counterShotProc(x: number, y: number): Promise<void> {
    await playCounterShotProcVfx(this.layer, this.tweens, x, y, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async willStrike(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onImpact?: () => void,
  ): Promise<void> {
    await playWillStrikeVfx(this.layer, this.tweens, from, to, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async dominate(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onImpact?: () => void,
  ): Promise<void> {
    await playDominateVfx(this.layer, this.tweens, from, to, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async thoughtSilence(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onImpact?: () => void,
  ): Promise<void> {
    await playThoughtSilenceVfx(this.layer, this.tweens, from, to, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async willSeal(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onSeal?: () => void,
  ): Promise<void> {
    await playWillSealVfx(this.layer, this.tweens, from, to, onSeal, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async mindExchange(
    from: { x: number; y: number },
    a: { x: number; y: number },
    b: { x: number; y: number },
    onSwap?: () => void,
  ): Promise<void> {
    await playMindExchangeVfx(this.layer, this.tweens, from, a, b, onSwap, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async panicRing(
    anchor: { x: number; y: number },
    ringCells: { x: number; y: number }[],
    cellSize = 124,
    onImpact?: () => void,
  ): Promise<void> {
    await playPanicRingVfx(
      this.layer,
      this.tweens,
      anchor,
      ringCells,
      cellSize,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async attentionRift(
    cells: { x: number; y: number }[],
    cellSize = 124,
    onImpact?: () => void,
  ): Promise<void> {
    await playAttentionRiftVfx(this.layer, this.tweens, cells, cellSize, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async oblivionField(
    anchor: { x: number; y: number },
    cells: { x: number; y: number }[],
    cellSize = 124,
    onArm?: () => void,
  ): Promise<void> {
    await playOblivionFieldVfx(
      this.layer,
      this.tweens,
      anchor,
      cells,
      cellSize,
      onArm,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async mindWard(x: number, y: number, radius?: number): Promise<void> {
    await playMindWardVfx(this.layer, this.tweens, x, y, radius);
  }

  async terrorChorus(
    origin: { x: number; y: number },
    targets: { x: number; y: number }[],
    onImpact?: () => void,
  ): Promise<void> {
    await playTerrorChorusVfx(this.layer, this.tweens, origin, targets, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async dawnBarrier(x: number, y: number, radius?: number): Promise<void> {
    await playDawnBarrierVfx(this.layer, this.tweens, x, y, radius);
  }

  async sanctifyingRay(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onImpact?: () => void,
  ): Promise<void> {
    await playSanctifyingRayVfx(this.layer, this.tweens, from, to, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async haloRing(
    anchor: { x: number; y: number },
    ringCells: { x: number; y: number }[],
    cellSize = 124,
    onImpact?: () => void,
  ): Promise<void> {
    await playHaloRingVfx(
      this.layer,
      this.tweens,
      anchor,
      ringCells,
      cellSize,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async solarRequiem(
    origin: { x: number; y: number },
    targets: { x: number; y: number }[],
    onImpact?: () => void,
  ): Promise<void> {
    await playSolarRequiemVfx(this.layer, this.tweens, origin, targets, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async judgmentSeal(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onSeal?: () => void,
  ): Promise<void> {
    await playJudgmentSealVfx(this.layer, this.tweens, from, to, onSeal, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async healingLight(x: number, y: number, radius?: number): Promise<void> {
    await playHealingLightVfx(this.layer, this.tweens, x, y, radius, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async radiantPillar(
    cells: { x: number; y: number }[],
    cellSize = 124,
    onImpact?: () => void,
  ): Promise<void> {
    await playRadiantPillarVfx(this.layer, this.tweens, cells, cellSize, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async blightSmite(
    from: { x: number; y: number },
    to: { x: number; y: number },
    empowered: boolean,
    onImpact?: () => void,
  ): Promise<void> {
    await playBlightSmiteVfx(
      this.layer,
      this.tweens,
      from,
      to,
      empowered,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async martyrOath(x: number, y: number, radius?: number): Promise<void> {
    await playMartyrOathVfx(this.layer, this.tweens, x, y, radius);
  }

  async darkSpike(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onImpact?: () => void,
  ): Promise<void> {
    await playDarkSpikeVfx(this.layer, this.tweens, from, to, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async gloomSeal(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onSeal?: () => void,
  ): Promise<void> {
    await playGloomSealVfx(this.layer, this.tweens, from, to, onSeal, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async gloomRupture(
    from: { x: number; y: number },
    to: { x: number; y: number },
    empowered: boolean,
    onImpact?: () => void,
  ): Promise<void> {
    await playGloomRuptureVfx(
      this.layer,
      this.tweens,
      from,
      to,
      empowered,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async incorporeal(x: number, y: number, radius?: number): Promise<void> {
    await playIncorporealVfx(this.layer, this.tweens, x, y, radius);
  }

  async blackTerror(
    origin: { x: number; y: number },
    targets: { x: number; y: number }[],
    onImpact?: () => void,
  ): Promise<void> {
    await playBlackTerrorVfx(this.layer, this.tweens, origin, targets, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async gloomVeil(
    anchor: { x: number; y: number },
    ringCells: { x: number; y: number }[],
    cellSize = 124,
    onImpact?: () => void,
  ): Promise<void> {
    await playGloomVeilVfx(
      this.layer,
      this.tweens,
      anchor,
      ringCells,
      cellSize,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async eclipseWedge(
    anchor: { x: number; y: number },
    cells: { x: number; y: number; full: boolean }[],
    cellSize = 124,
    onImpact?: () => void,
  ): Promise<void> {
    await playEclipseWedgeVfx(
      this.layer,
      this.tweens,
      anchor,
      cells,
      cellSize,
      onImpact,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async umbralHarvest(
    from: { x: number; y: number },
    to: { x: number; y: number },
    onImpact?: () => void,
  ): Promise<void> {
    await playUmbralHarvestVfx(this.layer, this.tweens, from, to, onImpact, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async voidMireArm(
    cells: { x: number; y: number }[],
    cellSize = 124,
  ): Promise<void> {
    await playVoidMireArmVfx(this.layer, this.tweens, cells, cellSize, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  async voidMireDetonate(
    cells: { x: number; y: number }[],
    cellSize = 124,
    onDetonate?: () => void,
  ): Promise<void> {
    await playVoidMireDetonateVfx(
      this.layer,
      this.tweens,
      cells,
      cellSize,
      onDetonate,
      (amp, dur) => this.screenShake(amp, dur),
    );
  }

  async darkEcho(x: number, y: number, radius?: number): Promise<void> {
    await playDarkEchoAuraVfx(this.layer, this.tweens, x, y, radius);
  }

  async darkEchoProc(x: number, y: number): Promise<void> {
    await playDarkEchoProcVfx(this.layer, this.tweens, x, y, (amp, dur) =>
      this.screenShake(amp, dur),
    );
  }

  highlightCells(
    cells: { x: number; y: number; size: number }[],
    color: number,
    opts?: { fillAlpha?: number; strokeAlpha?: number; strokeWidth?: number },
  ): Graphics {
    const fillAlpha = opts?.fillAlpha ?? 0.28;
    const strokeAlpha = opts?.strokeAlpha ?? 0.85;
    const strokeWidth = opts?.strokeWidth ?? 2;
    const g = new Graphics();
    g.eventMode = "none";
    for (const c of cells) {
      g.roundRect(c.x - c.size / 2, c.y - c.size / 2, c.size, c.size, 6).fill({
        color,
        alpha: fillAlpha,
      });
      g.roundRect(c.x - c.size / 2, c.y - c.size / 2, c.size, c.size, 6).stroke({
        color,
        width: strokeWidth,
        alpha: strokeAlpha,
      });
    }
    return g;
  }

  /** Раскалённый пол клеток (превью зоны урона, напр. Дыхание дракона). */
  highlightHeatCells(cells: { x: number; y: number; size: number }[]): Graphics {
    const g = new Graphics();
    g.eventMode = "none";
    for (const c of cells) {
      const half = c.size / 2;
      g.roundRect(c.x - half, c.y - half, c.size, c.size, 10).fill({
        color: 0x3a0a04,
        alpha: 0.28,
      });
      g.roundRect(c.x - half + 3, c.y - half + 3, c.size - 6, c.size - 6, 8).fill({
        color: 0xff4010,
        alpha: 0.22,
      });
      g.ellipse(c.x, c.y + half * 0.18, half * 0.78, half * 0.52).fill({
        color: 0xffaa40,
        alpha: 0.2,
      });
      g.roundRect(c.x - half, c.y - half, c.size, c.size, 10).stroke({
        color: 0xffb048,
        width: 2.2,
        alpha: 0.75,
      });
      g.roundRect(c.x - half + 5, c.y - half + 5, c.size - 10, c.size - 10, 7).stroke({
        color: 0xff6020,
        width: 1.2,
        alpha: 0.35,
      });
      const inset = half * 0.78;
      for (const [sx, sy] of [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ] as const) {
        g.circle(c.x + sx * inset, c.y + sy * inset, 2.5).fill({
          color: 0xffcc66,
          alpha: 0.4,
        });
      }
    }
    return g;
  }
}
