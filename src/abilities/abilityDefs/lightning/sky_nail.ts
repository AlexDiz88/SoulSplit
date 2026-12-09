import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "sky_nail",
  name: "Небесный гвоздь",
  aspectId: "lightning",
  status: "одобрено",
  icon: "sky_nail.png",
  hook: "цель: каст 1.5 с; через 1.2 с после каста 48 молнии по клетке цели на момент каста + 1 шок",
  description:
    "Герой метит небо над врагом. После короткого каста с неба падает гвоздь разряда в ту клетку, где цель стояла в момент подтверждения.",
  cooldown: 8,
  manaCost: 36,
  castTime: 1.5,
  damage: 48,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон, дебафф",
  numbers: [
    "время каста 1.5 с",
    "задержка после каста 1.2 с",
    "48 урона молнии по врагу на клетке, зафиксированной в момент окончания каста",
    "1 стак шока на 5 с, если удар попал во врага",
    "если к срыву клетка пуста - урон не проходит",
  ],
  extra:
    "Цель выбирается при старте каста; клетка удара фиксируется в момент завершения каста. шок: +15%/стак, до 3.",
  zone: null,
  combat: {
    aspect: "lightning",
    glyph: "⬇",
    targetMode: "enemy",
    range: "ranged",
    reach: 4,
    effects: {
      castTime: 1.5,
      skyNailDelay: 1.2,
      shockDuration: 5,
      shockStacksAdd: 1,
      shockMaxStacks: 3,
      shockDamageAmpPerStack: 0.15,
    },
  },
};

export default def;
