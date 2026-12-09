import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "flame_carapace",
  name: "Пламенный панцирь",
  aspectId: "fire",
  status: "одобрено",
  icon: "flame_carapace.png",
  hook: "на себя: щит 58 на 6 с, входящий урон -15%, ответ 12 огня бьющему при ударе",
  description:
    "Жар затвердевает вокруг героя бронёй из пламени. Удары по панцирю слабее, а обидчик получает огненный ответ.",
  cooldown: 10,
  manaCost: 34,
  castTime: null,
  damage: 0,
  application: "на себя",
  zoneLabel: "нет",
  effect: "щит, бафф, защита",
  numbers: [
    "щит поглощает 58 урона, до 6 с",
    "входящий урон снижен на 15% на время панциря",
    "каждый удар по герою: ответ 12 урона огня бьющему",
  ],
  zone: null,
  combat: {
    aspect: "fire",
    glyph: "🜂",
    targetMode: "self",
    range: "any",
    reach: 0,
    effects: {
      shieldAmount: 58,
      shieldDuration: 6,
      damageTakenReduceDuration: 6,
      damageTakenReduceMult: 0.85,
      thornsFlat: 12,
    },
  },
};

export default def;
