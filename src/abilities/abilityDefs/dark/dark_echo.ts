import type { AbilityCatalogDef } from "../types";
import { attackSpeedReduceToSlowPotency } from "../../attackSpeed";

const def: AbilityCatalogDef = {
  id: "dark_echo",
  name: "Отзвук тьмы",
  aspectId: "dark",
  status: "одобрено",
  icon: "dark_echo.png",
  hook: "на себя: 6 с; первый удар по герою - ответ 26 тьмы бьющему + скорость атаки -25% на 3 с, затем эффект спадает",
  description:
    "Тень вокруг героя ждёт удара. Первый, кто заденет плоть, получает ответный отзвук тьмы и бьёт медленнее.",
  cooldown: 11,
  manaCost: 28,
  castTime: null,
  damage: 26,
  application: "на себя",
  zoneLabel: "нет",
  effect: "бафф, урон, дебафф",
  numbers: [
    "на себя 6 с: готовность отзвука тьмы",
    "первый удар по герою за это время: 26 урона тьмы бьющему, скорость атаки бьющего снижена на 25% на 3 с, готовность снимается",
    "если за 6 с удара не было - эффект просто истекает",
  ],
  zone: null,
  combat: {
    aspect: "dark",
    glyph: "♪",
    targetMode: "ally",
    range: "any",
    reach: 0,
    damageChannel: "magical",
    attackRange: "melee",
    effects: {
      darkEchoDuration: 6,
      slowDuration: 3,
      slowPotency: attackSpeedReduceToSlowPotency(0.25),
    },
  },
};

export default def;
