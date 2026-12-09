import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "vanish",
  name: "Исчезновение",
  aspectId: "stealth",
  status: "одобрено",
  icon: "vanish.png",
  hook: "на себя: невидимость 2.5 с; следующий удар Скрытности или автоатака +40% урона",
  description:
    "Герой растворяется в тени. Пока он скрыт, враги его не выбирают целью; первый удар после выхода бьёт заметно сильнее.",
  cooldown: 12,
  manaCost: 36,
  castTime: null,
  damage: 0,
  application: "на себя",
  zoneLabel: "нет",
  effect: "бафф, неуязвимость",
  numbers: [
    "невидимость 2.5 с: враги не выбирают героя целью автоатакой",
    "следующий удар Скрытности или автоатака героя: урон повышен на 40%, затем бонус снимается",
    "без прямого урона по врагам при применении",
  ],
  extra: "Получение урона по площади может сорвать невидимость досрочно.",
  zone: null,
  combat: {
    aspect: "stealth",
    glyph: "☁",
    targetMode: "self",
    range: "any",
    reach: 0,
    effects: {
      vanishDuration: 2.5,
      shadowAmpDuration: 12,
      shadowAmpPotency: 0.4,
    },
  },
};

export default def;
