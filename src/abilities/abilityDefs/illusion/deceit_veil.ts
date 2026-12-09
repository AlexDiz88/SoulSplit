import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "deceit_veil",
  name: "Завеса обмана",
  aspectId: "illusion",
  status: "одобрено",
  icon: "deceit_veil.png",
  hook: "на себя 5 с: точность автоатак по герою снижена на 35%",
  description:
    "Вокруг героя стелется тонкая завеса ложных контуров. Автоатаки врагов чаще целятся в пустоту рядом с ним.",
  cooldown: 8,
  manaCost: 28,
  castTime: null,
  damage: 0,
  application: "на себя",
  zoneLabel: "нет",
  effect: "бафф, защита",
  numbers: [
    "5 с: точность автоатак врагов по герою снижена на 35%",
    "не влияет на способности врагов",
  ],
  zone: null,
  combat: {
    aspect: "illusion",
    glyph: "〰",
    targetMode: "ally",
    range: "any",
    reach: 0,
    effects: { deceitVeilDuration: 5, deceitVeilPotency: 0.35 },
  },
};

export default def;
