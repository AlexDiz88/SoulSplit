import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "halo_ring",
  name: "Кольцо сияния",
  aspectId: "light",
  status: "одобрено",
  icon: "halo_ring.png",
  hook: "клик пустой, асимметричное кольцо: 24-30 урона света + ослепление -30% точности автоатак на 3 с",
  description:
    "Отмечает клетку и разжигает вокруг неё неровное сияние: враги на четырёх дугах получают удар светом и на миг теряют зрение.",
  cooldown: 7,
  manaCost: 34,
  damage: 30,
  application: "зона",
  zoneLabel: "клик без эффекта, асимметричное кольцо из 4 клеток",
  effect: "урон, дебафф",
  numbers: [
    "A и B: 30 урона света; C и D: 24 урона света",
    "ослепление на 3 с: точность автоатак снижена на 30%",
  ],
  zone: {
    anchor: "клик",
    damage: "разный",
    rows: [
      [".", "A", ".", "."],
      ["C", ".", ".", "B"],
      [".", ".", "+", "."],
      [".", "D", ".", "."],
    ],
    notes: [
      "`+` - точка клика, без эффекта",
      "A - 30 урона + ослепление, (dcol -1, drow -2)",
      "B - 30 урона + ослепление, (dcol +1, drow -1)",
      "C - 24 урона + ослепление, (dcol -2, drow -1)",
      "D - 24 урона + ослепление, (dcol -1, drow +1)",
    ],
  },
  combat: {
    aspect: "light",
    glyph: "◯",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: {
      blindDuration: 3,
      blindPotency: 0.3,
      haloRingSecondaryDamage: 24,
    },
  },
};

export default def;
