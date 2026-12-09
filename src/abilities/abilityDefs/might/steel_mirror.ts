import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "steel_mirror",
  name: "Зеркало стали",
  aspectId: "might",
  status: "черновик",
  icon: "steel_mirror.png",
  hook: "на себя: 6 с; первая способность врага по герою: её урон -40% и ответ 22 физич. кастеру",
  description:
    "Сталь тела становится зеркалом. Первая вражеская способность, попавшая в героя, слабеет и отдаёт боль обратно.",
  cooldown: 12,
  manaCost: 40,
  castTime: null,
  damage: 0,
  application: "на себя",
  zoneLabel: "нет",
  effect: "бафф, защита",
  numbers: [
    "на себя 6 с",
    "первая способность врага по герою: её урон снижен на 40%",
    "тот же удар: ответ 22 физического урона кастеру",
    "после срабатывания эффект зеркала снимается",
  ],
  extra: "Автоатаки зеркало не отражает.",
  zone: null,
};

export default def;
