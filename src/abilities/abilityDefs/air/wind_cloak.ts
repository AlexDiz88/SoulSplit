import type { AbilityCatalogDef } from "../types";
import { attackSpeedReduceToSlowPotency } from "../../attackSpeed";

const def: AbilityCatalogDef = {
  id: "wind_cloak",
  name: "Плащ ветра",
  aspectId: "air",
  status: "одобрено",
  icon: "wind_cloak.png",
  hook: "на себя 6 с: первый удар по герою отбрасывает бьющего на 1 шаг дальше и скорость атаки -25% на 3 с",
  description:
    "Вокруг героя вспыхивает плащ сжатого воздуха. Первый удар по вам срывает порыв: враг отлетает назад и бьёт реже.",
  cooldown: 12,
  manaCost: 30,
  castTime: null,
  damage: 0,
  application: "на себя",
  zoneLabel: "нет",
  effect: "бафф, контроль",
  numbers: [
    "длится 6 с или до первого срабатывания",
    "первый удар по герою: бьющий перемещается на 1 шаг дальше от героя, если место свободно",
    "скорость атаки бьющего снижена на 25% на 3 с",
  ],
  extra:
    "Срабатывает один раз. Если место для отброса занято или за краем поля, дебафф скорости всё равно накладывается.",
  combat: {
    aspect: "air",
    glyph: "🌬",
    targetMode: "self",
    range: "any",
    reach: 0,
    effects: {
      windCloakDuration: 6,
      slowDuration: 3,
      slowPotency: attackSpeedReduceToSlowPotency(0.25),
    },
  },
};

export default def;
