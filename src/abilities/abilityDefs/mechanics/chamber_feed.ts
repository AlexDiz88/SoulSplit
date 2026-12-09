import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "chamber_feed",
  name: "Досылка",
  aspectId: "mechanics",
  status: "одобрено",
  icon: "chamber_feed.png",
  hook: "на себя: кулдауны всех способностей Механики сокращаются на 3 с",
  description:
    "Герой досылает затвор и сбрасывает защёлки. Способности Механики снова готовы раньше срока.",
  cooldown: 14,
  manaCost: 22,
  castTime: null,
  damage: 0,
  application: "на себя",
  zoneLabel: "нет",
  effect: "бафф",
  numbers: [
    "кулдауны всех способностей аспекта Механика сокращаются на 3 с",
    "не влияет на способности других аспектов",
  ],
  extra: "Сокращает и собственный кулдаун этой кнопки на 3 с после применения.",
  zone: null,
  combat: {
    aspect: "mechanics",
    glyph: "↻",
    targetMode: "ally",
    range: "any",
    reach: 0,
    effects: { chamberFeedReduceSec: 3 },
  },
};

export default def;
