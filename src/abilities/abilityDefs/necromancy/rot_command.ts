import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "rot_command",
  name: "Приказ гнили",
  aspectId: "necromancy",
  status: "одобрено",
  icon: "rot_command.png",
  hook:
    "на себя 6 с: ваши прислужники +40% урона атаки; их удары вешают разложение 6/с на 3 с; без прислужника не срабатывает",
  description:
    "Шепчет прислужникам имя гнили. Костяные слуги бьют жёстче, а каждый их удар оставляет на враге тлеющую порчу плоти.",
  cooldown: 12,
  manaCost: 40,
  castTime: 1.5,
  damage: 0,
  application: "на себя",
  zoneLabel: "нет",
  effect: "бафф, дебафф",
  numbers: [
    "время каста 1.5 с",
    "на 6 с: урон атаки ваших прислужников в слотах повышен на 40%",
    "каждый удар прислужника по врагу: разложение 6 в секунду на 3 с (слот DoT Некромантии)",
  ],
  extra:
    "Без прислужника в слоте призыва кнопка не срабатывает. Действует на обоих слуг, если оба на поле.",
  combat: {
    aspect: "necromancy",
    glyph: "⌘",
    targetMode: "self",
    range: "any",
    reach: 0,
    effects: {
      castTime: 1.5,
      rotCommandDuration: 6,
      atkBuffDuration: 6,
      atkBuffPotency: 0.4,
      decayPerSec: 6,
      decayDuration: 3,
    },
  },
};

export default def;
