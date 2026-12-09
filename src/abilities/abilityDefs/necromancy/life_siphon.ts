import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "life_siphon",
  name: "Вытягивание жизни",
  aspectId: "necromancy",
  status: "одобрено",
  icon: "life_siphon.png",
  hook:
    "канал 2.5 с: 5 тиков смерти по 8 (суммарно 40) + лечение 50% нанесённого, каждые 0.5 с",
  description:
    "Цепляет душу врага и не отпускает: жизнь струится по капле, пока канал держится. Каждый импульс бьёт смертью и подпитывает вас.",
  cooldown: 6,
  manaCost: 32,
  channelTime: 2.5,
  damage: 8,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон, лечение",
  numbers: [
    "канал 2.5 с, 5 импульсов",
    "каждые 0.5 с: 8 урона смерти по выбранному врагу",
    "за каждый импульс: лечение героя на 50% урона этого тика (округление вверх)",
    "суммарно за канал: 40 урона смерти при удержании на одной цели",
  ],
  extra:
    "Канал срывается при жёстком контроле на герое или если цель пропала из боя.",
  combat: {
    aspect: "necromancy",
    glyph: "✝",
    targetMode: "enemy",
    range: "ranged",
    reach: 4,
    damageChannel: "magical",
    attackRange: "ranged",
    effects: {
      channelStages: 5,
      channelStageInterval: 0.5,
      lifeSiphonHealRatio: 0.5,
    },
  },
};

export default def;
