import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "steel_snare",
  name: "Стальной капкан",
  aspectId: "hunt",
  status: "одобрено",
  icon: "steel_snare.png",
  hook: "зона: клик - капкан 10 с; при входе врага 28 физ + обездвиживание 1.5 с, капкан сгорает",
  description:
    "На клетке щёлкает охотничий капкан. Он молчит, пока враг не ступит на него - тогда челюсти смыкаются и держат добычу на месте.",
  cooldown: 8,
  manaCost: 28,
  castTime: null,
  damage: 28,
  application: "зона",
  zoneLabel: "клик: установка капкана на клетку",
  effect: "урон, контроль, зона-поле",
  numbers: [
    "на клетке клика появляется капкан на 10 с (клетка должна быть свободна от врага и другого вашего капкана)",
    "когда враг впервые оказывается на этой клетке: 28 физического урона, обездвиживание на месте 1.5 с, капкан исчезает",
    "повторная установка на ту же клетку обновляет срок",
  ],
  extra: "Капкан Охоты - ловушка на сетке врагов, не устройство Механики.",
  zone: {
    anchor: "клик",
    damage: "одинаковый",
    rows: [
      [".", ".", ".", "."],
      [".", ".", ".", "."],
      [".", ".", "X", "."],
      [".", ".", ".", "."],
    ],
    notes: ["X - точка клика: установка капкана, (dcol 0, drow 0)"],
  },
  combat: {
    aspect: "hunt",
    glyph: "⬡",
    targetMode: "zone",
    range: "any",
    reach: 4,
    damageChannel: "physical",
    attackRange: "ranged",
    effects: {
      trapDuration: 10,
      rootDuration: 1.5,
    },
  },
};

export default def;
