import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "blood_tithe",
  name: "Дань крови",
  aspectId: "blood",
  status: "одобрено",
  icon: "blood_tithe.png",
  hook: "жертва 12% текущего HP: урон способностей Крови +25% и вампиризм 20% на 6 с",
  description:
    "Герой открывает жилу на ладони и вкладывает свою кровь в дело. Ближайшие удары школы Крови бьют сильнее, а часть урона возвращается здоровьем.",
  cooldown: 10,
  manaCost: 28,
  damage: 0,
  application: "на себя",
  zoneLabel: "нет",
  effect: "бафф",
  numbers: [
    "при активации: теряете 12% текущего здоровья",
    "урон способностей Крови повышен на 25% на 6 с",
    "вампиризм 20% на 6 с",
  ],
  combat: {
    aspect: "blood",
    glyph: "✝",
    targetMode: "self",
    range: "any",
    reach: 0,
    effects: {
      hpSacrificeFraction: 0.12,
      bloodTitheDuration: 6,
      bloodDamageAmp: 0.25,
      lifestealFraction: 0.2,
    },
  },
};

export default def;
