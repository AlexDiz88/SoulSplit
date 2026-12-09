import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "sync_salvo",
  name: "Синхронный залп",
  aspectId: "mechanics",
  status: "одобрено",
  icon: "sync_salvo.png",
  hook: "на себя: все ваши устройства на поле один раз срабатывают (турель/заряд/капкан по правилам)",
  description:
    "Герой даёт общий сигнал станкам. Все ваши устройства на поле разом отрабатывают один импульс.",
  cooldown: 10,
  manaCost: 34,
  castTime: null,
  damage: 0,
  application: "на себя",
  zoneLabel: "нет",
  effect: "урон",
  numbers: [
    "без прямого урона от самой кнопки",
    "каждое ваше устройство Механики на сетке один раз срабатывает:",
    "Штурмовая турель - один выстрел 14 механика по своей обычной цели",
    "Часовой заряд - досрочный срыв 42 механика на своей клетке",
    "Пружинный капкан - если на клетке есть враг: срабатывает как при входе; иначе капкан остаётся",
  ],
  extra: "Если устройств на поле нет - способность всё равно уходит в кулдаун без эффекта.",
  zone: null,
  combat: {
    aspect: "mechanics",
    glyph: "☰",
    targetMode: "ally",
    range: "any",
    reach: 0,
  },
};

export default def;
