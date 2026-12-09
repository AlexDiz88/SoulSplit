import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "mana_overheat",
  name: "Перегрев маны",
  aspectId: "arcane",
  status: "одобрено",
  icon: "mana_overheat.png",
  hook: "на себя 6 с: урон способностей Аркана +30%, стоимость маны этих способностей +40%",
  description:
    "Герой разгоняет поток маны до предела. Пока перегрев держится, способности Аркана бьют сильнее, но каждая такая кнопка съедает заметно больше маны.",
  cooldown: 12,
  manaCost: 20,
  castTime: null,
  damage: 0,
  application: "на себя",
  zoneLabel: "нет",
  effect: "бафф",
  numbers: [
    "на 6 с: урон способностей Аркана повышен на 30%",
    "на 6 с: стоимость маны способностей Аркана повышена на 40%",
  ],
  extra: "Действует только на способности аспекта Аркан. Повторное применение обновляет срок.",
  combat: {
    aspect: "arcane",
    glyph: "♨",
    targetMode: "self",
    range: "any",
    reach: 0,
    effects: {
      manaOverheatDuration: 6,
      arcaneDamageAmp: 0.3,
      arcaneManaCostMult: 1.4,
    },
  },
};

export default def;
