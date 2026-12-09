import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "arc_split",
  name: "Дуговой раскол",
  aspectId: "lightning",
  status: "одобрено",
  icon: "arc_split.png",
  hook: "40/28/28 + 1 стак шока на каждую цель; раскол вдаль, на 4-м ряду - к герою",
  description:
    "Разряд бьёт выбранную клетку и расходится расколом: две дуги уходят в стороны на соседний ряд. Куда именно - зависит от ряда клика. Все поражённые враги получают шок.",
  cooldown: 6.5,
  manaCost: 32,
  damage: 40,
  application: "зона",
  zoneLabel: "1-4",
  effect: "урон, дебафф",
  numbers: [
    "40 урона молнии в точке клика",
    "28 урона молнии на каждой из двух клеток раскола",
    "1 стак шока на 5 с на каждом враге, задетом уроном этой способности",
  ],
  extra:
    "шок: +15% урона от любых способностей аспекта Молния по этой цели за каждый стак, до 3 стаков; повторное наложение шока добавляет стак и обновляет длительность до 5 с. Раскол: клик не на 4-м ряду - две клетки (dcol -1, drow -1) и (dcol +1, drow -1); клик на 4-м (дальнем) ряду - (dcol -1, drow +1) и (dcol +1, drow +1). Клетки за краем сетки не бьют.",
  zone: {
    anchor: "клик",
    damage: "разный",
    rows: [
      [".", "A", "X", "A"],
      [".", ".", ".", "."],
      [".", ".", ".", "."],
      [".", ".", ".", "."],
    ],
    notes: [
      "`X` - точка клика, 40 урона, (dcol 0, drow 0)",
      "A - 28 урона; смещения см. **Доп**",
    ],
  },
  combat: {
    aspect: "lightning",
    glyph: "⋉",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: {
      zoneSecondaryRatio: 28 / 40,
      shockDuration: 5,
      shockStacksAdd: 1,
      shockMaxStacks: 3,
      shockDamageAmpPerStack: 0.15,
    },
  },
};

export default def;
