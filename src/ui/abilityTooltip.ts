import {
  getAbilityCatalogDef,
  type AbilityCatalogDef,
  type AbilityZoneDef,
} from "../abilities/abilityDefs";
import { isPassiveAbilityRef, type AbilityCard } from "../abilities/catalog";
import { ABILITIES, describeAbility } from "../abilities/definitions";
import type { AbilityDef, AbilityId } from "../types";
import "./abilityTooltip.css";

/** SVG маны - синий кристалл, в духе полоски маны. */
export function manaIconHtml(): string {
  return (
    '<span class="tt-res-icon tt-mana-icon" aria-hidden="true">' +
    '<svg viewBox="0 0 16 16" focusable="false">' +
    '<path d="M8 1.2 L13.2 8.2 C14.1 9.5 13.2 11.6 11.4 12.4 C10.3 12.9 9.1 13.1 8 13.1 C6.9 13.1 5.7 12.9 4.6 12.4 C2.8 11.6 1.9 9.5 2.8 8.2 Z" ' +
    'fill="#3f8ef0" stroke="#1a4a9a" stroke-width="0.9"/>' +
    '<path d="M8 1.2 L11.6 7.2 C12.2 8.1 11.6 9.5 10.4 10 C9.7 10.3 8.9 10.5 8 10.5 L8 1.2 Z" ' +
    'fill="#9ad4ff" opacity="0.55"/>' +
    '<path d="M6.2 4.2 C7.1 3.6 8.4 3.8 9 4.6" fill="none" stroke="#e8f6ff" stroke-width="1.1" stroke-linecap="round" opacity="0.8"/>' +
    "</svg></span>"
  );
}

/** SVG кулдауна - кольцо времени. */
export function cooldownIconHtml(): string {
  return (
    '<span class="tt-res-icon tt-cd-icon" aria-hidden="true">' +
    '<svg viewBox="0 0 16 16" focusable="false">' +
    '<circle cx="8" cy="8" r="6.2" fill="#1a1814" stroke="#c9a35a" stroke-width="1.15"/>' +
    '<circle cx="8" cy="8" r="4.6" fill="none" stroke="#6a5a38" stroke-width="0.7"/>' +
    '<path d="M8 3.6 V8 L11.1 10.1" fill="none" stroke="#e8c76a" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<circle cx="8" cy="8" r="0.85" fill="#f0d78a"/>' +
    "</svg></span>"
  );
}

/** SVG типа применения - прицел / метка цели. */
export function typeIconHtml(): string {
  return (
    '<span class="tt-res-icon tt-type-icon" aria-hidden="true">' +
    '<svg viewBox="0 0 16 16" focusable="false">' +
    '<circle cx="8" cy="8" r="6.1" fill="#14181a" stroke="#7ec8b0" stroke-width="1.15"/>' +
    '<circle cx="8" cy="8" r="3.35" fill="none" stroke="#4a8f7c" stroke-width="0.85"/>' +
    '<path d="M8 1.6 V3.4 M8 12.6 V14.4 M1.6 8 H3.4 M12.6 8 H14.4" fill="none" stroke="#a8ead4" stroke-width="1.2" stroke-linecap="round"/>' +
    '<circle cx="8" cy="8" r="1.05" fill="#c6f5e4"/>' +
    "</svg></span>"
  );
}

function formatSeconds(n: number): string {
  return Number.isInteger(n) ? String(n) : String(n);
}

function costChip(kind: string, iconHtml: string, value: string): string {
  return `<span class="tt-cost tt-cost-${kind}">${iconHtml}<b>${value}</b></span>`;
}

function metaChipsHtml(opts: {
  mana: number | null;
  cooldown: number | null;
  application?: string | null;
  castTime?: number | null;
  channelTime?: number | null;
  passive?: boolean;
}): string {
  const chips: string[] = [];
  if (!opts.passive) {
    if (opts.mana != null && opts.mana > 0) {
      chips.push(costChip("mana", manaIconHtml(), String(opts.mana)));
    }
    if (opts.cooldown != null && opts.cooldown > 0) {
      chips.push(costChip("cd", cooldownIconHtml(), `${formatSeconds(opts.cooldown)} с`));
    }
  }
  const app = opts.application?.trim();
  if (app) {
    chips.push(costChip("type", typeIconHtml(), app));
  }
  if (!opts.passive) {
    const cast = opts.castTime;
    if (cast != null && cast > 0) {
      chips.push(
        `<span class="tt-cost tt-cost-cast"><span class="tt-cost-label">Каст</span><b>${formatSeconds(cast)} с</b></span>`,
      );
    }
    const channel = opts.channelTime;
    if (channel != null && channel > 0) {
      chips.push(
        `<span class="tt-cost tt-cost-cast"><span class="tt-cost-label">Канал</span><b>${formatSeconds(channel)} с</b></span>`,
      );
    }
  }
  if (!chips.length) return "";
  return `<div class="tt-costs">${chips.join("")}</div>`;
}

function numbersHtml(lines: string[]): string {
  if (!lines.length) return "";
  const items = lines.map((line) => `<li>${line}</li>`).join("");
  return `<ul class="tt-numbers">${items}</ul>`;
}

function passiveLabelHtml(passive: boolean): string {
  return passive ? `<div class="tt-passive">Пассивное</div>` : "";
}

function channelSecondsFromCatalog(def: AbilityCatalogDef): number | null {
  if (def.channelTime != null && def.channelTime > 0) return def.channelTime;
  const stages = def.combat?.effects?.channelStages;
  const interval = def.combat?.effects?.channelStageInterval;
  if (stages && interval) return stages * interval;
  return null;
}

function zoneCellClass(token: string): string {
  if (token === "+") return "zone-cell aim-empty";
  if (token === "X") return "zone-cell hit aim";
  if (token === ".") return "zone-cell";
  return "zone-cell hit";
}

/** Компактная сетка зоны - только если у способности задан `zone`. */
function zoneHtml(zone: AbilityZoneDef | null | undefined, zoneLabel?: string): string {
  if (!zone?.rows?.length) return "";
  const colCount = Math.max(1, ...zone.rows.map((row) => row.length));
  const headerCells: string[] = ['<span class="zone-index"></span>'];
  for (let col = 0; col < colCount; col++) {
    headerCells.push(`<span class="zone-index">${col}</span>`);
  }
  const bodyRows: string[] = [];
  zone.rows.forEach((row, rowIndex) => {
    const cells = [`<span class="zone-index">${rowIndex}</span>`];
    for (let col = 0; col < colCount; col++) {
      const token = row[col] ?? ".";
      const text = token === "." ? "" : token;
      cells.push(`<span class="${zoneCellClass(token)}">${text}</span>`);
    }
    bodyRows.push(cells.join(""));
  });
  const label =
    zoneLabel && zoneLabel !== "нет"
      ? `<div class="tt-zone-label">${zoneLabel}</div>`
      : "";
  const metaParts = [
    zone.anchor ? `якорь: ${zone.anchor}` : "",
    zone.damage ? `урон: ${zone.damage}` : "",
  ].filter(Boolean);
  const meta = metaParts.length
    ? `<div class="tt-zone-meta">${metaParts.join(" · ")}</div>`
    : "";

  return `
    <div class="tt-zone">
      <div class="tt-zone-title">Зона</div>
      ${label}
      <div class="tt-zone-caption">дальний ряд</div>
      <div class="zone-board tt-zone-board" style="grid-template-columns: 14px repeat(${colCount}, var(--tt-zone-cell, 28px))">
        ${headerCells.join("")}
        ${bodyRows.join("")}
      </div>
      <div class="tt-zone-caption">ближний ряд · к герою</div>
      ${meta}
    </div>
  `;
}

/** HTML тела тултипа боевой способности (имя + мана/КД/тип + описание + числа + зона). */
export function abilityTooltipBodyHtml(def: AbilityDef): string {
  const catalog = getAbilityCatalogDef(def.id);
  const passive = def.targetMode === "passive";
  const mana = catalog ? catalog.manaCost : (def.manaCost ?? 0);
  const cooldown = catalog ? catalog.cooldown : def.cooldown;
  const castTime = catalog?.castTime ?? def.effects?.castTime ?? null;
  const channelTime = catalog ? channelSecondsFromCatalog(catalog) : null;
  const numbers = catalog?.numbers ?? [];
  const application = catalog?.application ?? null;
  const desc = describeAbility(def);

  return `
    <div class="tt-name">${def.name}</div>
    ${passiveLabelHtml(passive)}
    ${metaChipsHtml({ mana, cooldown, application, castTime, channelTime, passive })}
    <div class="tt-desc">${desc}</div>
    ${numbersHtml(numbers)}
    ${zoneHtml(catalog?.zone, catalog?.zoneLabel)}
  `;
}

/** HTML тела тултипа по карточке каталога (враги / ещё не в бою). */
export function abilityCardTooltipBodyHtml(card: AbilityCard): string {
  const passive = isPassiveAbilityRef(card.id);
  const catalog = getAbilityCatalogDef(card.id);
  const mana =
    catalog?.manaCost ??
    (card.mana === "нет" || card.mana === "-" ? null : Number(card.mana));
  const cooldown =
    catalog?.cooldown ??
    (card.cooldown === "нет"
      ? null
      : Number.parseFloat(card.cooldown.replace(/[^\d.]/g, "")) || null);
  const castTime = catalog?.castTime ?? null;
  const channelTime = catalog ? channelSecondsFromCatalog(catalog) : null;
  const application = catalog?.application ?? card.application;
  const zone = catalog?.zone ?? card.zone;

  return `
    <div class="tt-name">${card.name}</div>
    ${passiveLabelHtml(passive)}
    ${metaChipsHtml({
      mana: Number.isFinite(mana as number) ? (mana as number) : null,
      cooldown: Number.isFinite(cooldown as number) ? (cooldown as number) : null,
      application,
      castTime,
      channelTime,
      passive,
    })}
    <div class="tt-desc">${card.description || "-"}</div>
    ${numbersHtml(card.numbers)}
    ${zoneHtml(zone, catalog?.zoneLabel ?? card.zoneLabel)}
  `;
}

/** Заполнить хост тултипа по AbilityId (если есть в боевом реестре). */
export function fillAbilityTooltipHtml(id: AbilityId): string | null {
  const def = ABILITIES[id];
  if (!def) return null;
  return abilityTooltipBodyHtml(def);
}
