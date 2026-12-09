# Каталог способностей

**Источник правды:** `src/abilities/abilityDefs/{aspectId}/{id}.ts` (один файл на способность).

Сюда пишет скилл `create-ability` (строка-навигация). Карточки кластера `враги` также может добавлять `create-enemy`. Гримуар, тултипы и бой читают одни и те же `.ts` файлы. Боевой реестр `ABILITIES` собирается из дефов с блоком `combat`.

Новая способность - статус `"черновик"` (в бой не попадает, пока нет `combat` и реализации в `Battle.ts`). `"одобрено"` для героя + `combat` = доступна при создании персонажа. Генератор сам статусы одобренных способностей не меняет.

Канон эффектов и DoT: [../meta/EFFECTS_AND_DOTS.md](../meta/EFFECTS_AND_DOTS.md). Столбы аспектов: [../meta/ASPECTS.md](../meta/ASPECTS.md).

Лимита на число способностей при разработке нет. В бою у героя до **10** активных слотов (7+3 из двух аспектов).

Крючок - тип применения, есть ли урон, и решение. Для аспектов героя по крючку видно копию. У кластера `враги` похожие крючки допустимы.

| id | aspect_id | название | аспект | тип | крючок | статус | файл |
|---|---|---|---|---|---|---|---|
| ice_arrow | ice | Ледяная стрела | Лёд | цель | 38 урона + скорость атаки цели -35% на 3 с | одобрено | `src/abilities/abilityDefs/ice/ice_arrow.ts` |
| ice_shield | ice | Ледяной щит | Лёд | на себя | щит 55 на 6 с, без урона | одобрено | `src/abilities/abilityDefs/ice/ice_shield.ts` |
| crystal_rift | ice | Кристальный разлом | Лёд | зона | клик пустой, 36 льда на кресте + хрупкость: следующий удар по цели +35%, 4 с | отказ | `src/abilities/abilityDefs/ice/crystal_rift.ts` |
| avalanche | ice | Лавина | Лёд | все враги | каст 2.5 с, кд 14 с: 14 урона льда всем + хрупкость: следующий удар +35%, 4 с | одобрено | `src/abilities/abilityDefs/ice/avalanche.ts` |
| ice_shackles | ice | Ледяные оковы | Лёд | цель | без урона, цель заморожена на месте на 2.2 с | отказ | `src/abilities/abilityDefs/ice/ice_shackles.ts` |
| rime_cage | ice | Инеевая клеть | Лёд | зона | без урона, клик и крест: заморозка на месте на 1.8 с | отказ | `src/abilities/abilityDefs/ice/rime_cage.ts` |
| frost_armor | ice | Морозная броня | Лёд | на себя | на себя 6 с: каждый мили-удар по герою - скорость атаки бьющего -60% на 3 с | одобрено | `src/abilities/abilityDefs/ice/frost_armor.ts` |
| crystal_cage | ice | Кристальная клеть | Лёд | цель | цель: заморозка 3 с (блок атак/кастов/хода) + 8 льда/с; после - Охлаждение 5 с, скорость атаки и каста -75%; кд 12 с | одобрено | `src/abilities/abilityDefs/ice/crystal_cage.ts` |
| frost_breath | ice | Морозное дыхание | Лёд | зона | зона Т только с 1 ряда: 3 клетки вперёд + бока на 3-м; 12 льда + заморозка 1.5 с (блок всех действий); кд 6 с | одобрено | `src/abilities/abilityDefs/ice/frost_breath.ts` |
| frost_brand | ice | Клеймо стужи | Лёд | цель | цель: без урона, клеймо 6 с: усиливает Ледяной осколок / Морозный венец по цели | черновик | `src/abilities/abilityDefs/ice/frost_brand.ts` |
| ice_shard | ice | Ледяной осколок | Лёд | цель | цель: 26 льда; с Клеймом стужи 50 и снятие; иначе хрупкость: следующий удар +35%, 4 с | черновик | `src/abilities/abilityDefs/ice/ice_shard.ts` |
| frost_wreath | ice | Морозный венец | Лёд | зона | зона: клик пустой, кольцо 6 клеток; через 1.5 с 22 льда + скорость атаки -25% на 3 с; по клейму +10 | черновик | `src/abilities/abilityDefs/ice/frost_wreath.ts` |
| bitter_chill | ice | Стужа | Лёд | все враги | каст 2 с, кд 12 с: 12 льда всем + скорость атаки всех врагов -30% на 3 с | черновик | `src/abilities/abilityDefs/ice/bitter_chill.ts` |
| fireball | fire | Огненный шар | Огонь | цель | 42 урона + горение 8/с на 4 с | одобрено | `src/abilities/abilityDefs/fire/fireball.ts` |
| flame_cone | fire | Дыхание дракона | Огонь | зона | клик ряд 1: 40 в клик, 22 в до 3 клеток выше | одобрено | `src/abilities/abilityDefs/fire/flame_cone.ts` |
| flame_carapace | fire | Пламенный панцирь | Огонь | на себя | на себя: щит 58 на 6 с, входящий урон -15%, ответ 12 огня бьющему при ударе | черновик | `src/abilities/abilityDefs/fire/flame_carapace.ts` |
| heat_brand | fire | Клеймо жара | Огонь | цель | цель: без урона, клеймо 6 с: усиливает Срыв жара / Пепельное кольцо / Падение жара по цели | черновик | `src/abilities/abilityDefs/fire/heat_brand.ts` |
| heat_rupture | fire | Срыв жара | Огонь | цель | цель: 24 огня; с Клеймом жара 48 + горение 10/с 3 с и снятие; иначе горение 6/с 3 с | черновик | `src/abilities/abilityDefs/fire/heat_rupture.ts` |
| coal_trail | fire | Угольная тропа | Огонь | зона | зона: диагональ 3 клетки через клик; 18 огня сразу + поле горения 6/с на 4 с | черновик | `src/abilities/abilityDefs/fire/coal_trail.ts` |
| ash_ring | fire | Пепельное кольцо | Огонь | зона | зона: клик пустой, кольцо 4 клеток; через 1.5 с 22 огня; по клейму +10 | черновик | `src/abilities/abilityDefs/fire/ash_ring.ts` |
| hellish_heat | fire | Адский зной | Огонь | все враги | все враги: каст 2.5 с, кд 14 с: 14 огня всем; с горением +8 и обновление горения 8/с на 4 с | черновик | `src/abilities/abilityDefs/fire/hellish_heat.ts` |
| twin_hearth | fire | Двойной очаг | Огонь | зона | зона: клик пустой, два очага через клетку слева и справа; по 34 огня сразу | черновик | `src/abilities/abilityDefs/fire/twin_hearth.ts` |
| heat_fall | fire | Падение жара | Огонь | зона | зона: одна клетка клика; каст 2 с, через 1 с после каста 62 огня; по клейму +12 | черновик | `src/abilities/abilityDefs/fire/heat_fall.ts` |
| hammer_throw | light | Бросок молота | Свет | цель | 45 урона + стан 2.2 с, только ближний ряд | одобрено | `src/abilities/abilityDefs/light/hammer_throw.ts` |
| dawn_barrier | light | Барьер рассвета | Свет | на себя | щит 62 на 6 с + снимает один дебафф с героя, без урона по врагам | черновик | `src/abilities/abilityDefs/light/dawn_barrier.ts` |
| sanctifying_ray | light | Освящающий луч | Свет | цель | 38 урона света по цели; +20, если на цели любой дебафф (any_debuff) | черновик | `src/abilities/abilityDefs/light/sanctifying_ray.ts` |
| halo_ring | light | Кольцо сияния | Свет | зона | клик пустой, асимметричное кольцо: 24-30 урона света + ослепление -30% точности автоатак на 3 с | черновик | `src/abilities/abilityDefs/light/halo_ring.ts` |
| solar_requiem | light | Солнечный реквием | Свет | все враги | каст 2.5 с, кд 14 с: 15 урона света всем + ослепление -35% точности автоатак на 3 с | черновик | `src/abilities/abilityDefs/light/solar_requiem.ts` |
| judgment_seal | light | Печать суда | Свет | цель | без урона, печать на цели 6 с: следующая способность Света по ней +30% урона | черновик | `src/abilities/abilityDefs/light/judgment_seal.ts` |
| healing_light | light | Целительный свет | Свет | на себя | на себя: мгновенное лечение 52, без урона врагам | черновик | `src/abilities/abilityDefs/light/healing_light.ts` |
| radiant_pillar | light | Столб сияния | Свет | зона | зона: столбец 3 клетки через клик; 26 света + ослепление -30% точности автоатак на 3 с | черновик | `src/abilities/abilityDefs/light/radiant_pillar.ts` |
| blight_smite | light | Кара скверны | Свет | цель | цель: 28 света; +22, если аспект цели смерть или тьма | черновик | `src/abilities/abilityDefs/light/blight_smite.ts` |
| martyr_oath | light | Клятва мученика | Свет | на себя | на себя: 5 с лечение 12/с; входящий урон повышен на 15% (один пакет) | черновик | `src/abilities/abilityDefs/light/martyr_oath.ts` |
| titan_might | might | Мощь титана | Сила | на себя | урон атаки +35% на 5 с, без урона по врагам | одобрено | `src/abilities/abilityDefs/might/titan_might.ts` |
| demoralizing_shout | might | Деморализующий крик | Сила | все враги | без урона, урон атаки всех врагов -30% на 5 с | одобрено | `src/abilities/abilityDefs/might/demoralizing_shout.ts` |
| crushing_blow | might | Сокрушающий удар | Сила | цель | цель: 44 физич. + оглушение 1.8 с; только ближний ряд | черновик | `src/abilities/abilityDefs/might/crushing_blow.ts` |
| shoulder_charge | might | Рывок плечом | Сила | цель | цель: 30 физич. + сдвиг цели на 1 шаг ближе к герою | черновик | `src/abilities/abilityDefs/might/shoulder_charge.ts` |
| titan_stomp | might | Топот титана | Сила | зона | зона: ряд из 3 через клик; 24 физич. + оглушение 1.2 с в клике, по 18 на соседях | черновик | `src/abilities/abilityDefs/might/titan_stomp.ts` |
| wound_suppress | might | Подавление ран | Сила | цель | цель: 20 физич. + получаемое лечение цели снижено на 50% на 6 с | черновик | `src/abilities/abilityDefs/might/wound_suppress.ts` |
| iron_bastion | might | Глухой бастион | Сила | на себя | на себя: 6 с входящий урон -25%, шанс блока повышен на 25% | черновик | `src/abilities/abilityDefs/might/iron_bastion.ts` |
| steel_mirror | might | Зеркало стали | Сила | на себя | на себя: 6 с; первая способность врага по герою: урон -40% и ответ 22 физич. | черновик | `src/abilities/abilityDefs/might/steel_mirror.ts` |
| stunning_roar | might | Оглушающий рёв | Сила | все враги | все враги: каст 2.5 с, кд 14 с: 14 физич. всем + оглушение 1.2 с | черновик | `src/abilities/abilityDefs/might/stunning_roar.ts` |
| line_break | might | Раскол строя | Сила | зона | зона: диагональ 3 клетки через клик; 32 физич. + скорость атаки -25% на 3 с | черновик | `src/abilities/abilityDefs/might/line_break.ts` |
| sever_artery | stealth | Вскрыть артерию | Скрытность | цель | 18 урона + кровотечение 12/с на 5 с | одобрено | `src/abilities/abilityDefs/stealth/sever_artery.ts` |
| shadow_strike | stealth | Теневой удар | Скрытность | цель | 55 урона + неуязвимость на время удара | одобрено | `src/abilities/abilityDefs/stealth/shadow_strike.ts` |
| shadow_mark | stealth | Метка тени | Скрытность | цель | цель: без урона, метка 6 с: усиливает Удар в спину / Тихий клинок / Веер кинжалов по цели | черновик | `src/abilities/abilityDefs/stealth/shadow_mark.ts` |
| backstab | stealth | Удар в спину | Скрытность | цель | цель: 32 физич.; с Меткой тени 58, снятие метки и гарантированный крит удара | черновик | `src/abilities/abilityDefs/stealth/backstab.ts` |
| vanish | stealth | Исчезновение | Скрытность | на себя | на себя: невидимость 2.5 с; следующий удар Скрытности или автоатака +40% урона | черновик | `src/abilities/abilityDefs/stealth/vanish.ts` |
| silent_blade | stealth | Тихий клинок | Скрытность | цель | цель: 24 физич. + молчание 2.5 с; по Метке тени +10 | черновик | `src/abilities/abilityDefs/stealth/silent_blade.ts` |
| shadow_veil | stealth | Теневая завеса | Скрытность | на себя | на себя: 5 с уклонение от физических атак повышено на 35% | черновик | `src/abilities/abilityDefs/stealth/shadow_veil.ts` |
| dagger_fan | stealth | Веер кинжалов | Скрытность | зона | зона: клик пустой, два кинжала слева и справа; по 30 физич.; по метке +8 | черновик | `src/abilities/abilityDefs/stealth/dagger_fan.ts` |
| smoke_screen | stealth | Дымовая завеса | Скрытность | зона | зона: клик пустой, кольцо 4 клеток; без урона, точность автоатак -35% на 4 с | черновик | `src/abilities/abilityDefs/stealth/smoke_screen.ts` |
| blade_whisper | stealth | Шёпот клинков | Скрытность | все враги | все враги: каст 2 с, кд 12 с: 12 физич. всем + скорость атаки -25% на 3 с | черновик | `src/abilities/abilityDefs/stealth/blade_whisper.ts` |
| wind_gust | air | Порыв ветра | Воздух | цель | 44 урона воздуха + отброс на 1 клетку дальше от героя | одобрено | `src/abilities/abilityDefs/air/wind_gust.ts` |
| wind_speed | air | Скорость ветра | Воздух | на себя | без урона, скорость атаки +25% на 5 с | одобрено | `src/abilities/abilityDefs/air/wind_speed.ts` |
| squall | air | Шквал | Воздух | зона | клик пустой, 34 урона воздуха на 4 клетках крестом | одобрено | `src/abilities/abilityDefs/air/squall.ts` |
| dust_veil | air | Пыльная пелена | Воздух | все враги | без урона, скорость атаки всех врагов -30% на 4 с | отказ | `src/abilities/abilityDefs/air/dust_veil.ts` |
| air_veil | air | Воздушная завеса | Воздух | зона | без урона, скорость атаки -35% на 5 с на клике и 3 соседних | под вопросом | `src/abilities/abilityDefs/air/air_veil.ts` |
| tornado | air | Смерч | Воздух | зона | 10/с воздуха на клетке, 3 стоянки по 3 с, сам прыгает на случайного соседа | одобрено | `src/abilities/abilityDefs/air/tornado.ts` |
| wind_cloak | air | Плащ ветра | Воздух | на себя | на себя 6 с: первый удар по герою отбрасывает бьющего на 1 шаг дальше и скорость атаки -25% на 3 с | черновик | `src/abilities/abilityDefs/air/wind_cloak.ts` |
| wind_pillar | air | Ветряной столб | Воздух | зона | зона: столбец через клик 36/24/24/24 воздуха | черновик | `src/abilities/abilityDefs/air/wind_pillar.ts` |
| wind_draw | air | Притяжение | Воздух | цель | цель: 36 воздуха + сдвиг на 1 шаг ближе к герою (если место свободно) | черновик | `src/abilities/abilityDefs/air/wind_draw.ts` |
| dust_storm | air | Пыльная буря | Воздух | все враги | каст 2.5 с, кд 14 с: 14 воздуха всем + скорость атаки всех врагов -30% на 3 с | черновик | `src/abilities/abilityDefs/air/dust_storm.ts` |
| dark_arrow | enemies | Стрела тьмы | враги | герой | 44 урона по герою после подготовки 2 с; пока готовит, автоатаки нет и шкала стоит; после каста кулдаун автоатаки с нуля; каст срывают только молчание/контрзаклинание или сдвиг с клетки | одобрено | `src/abilities/abilityDefs/enemies/dark_arrow.ts` |
| order | enemies | Приказ | враги | союзник | без урона, урон атаки союзника +20% на 5 с | одобрено | `src/abilities/abilityDefs/enemies/order.ts` |
| behind_backs | enemies | За спинами | враги | пассив | без урона, вне 1 ряда входящий урон -50% | одобрено | `src/abilities/abilityDefs/enemies/behind_backs.ts` |
| living_bones | enemies | Живые кости | враги | на себя | призыв защитника (ряд 1) и лучника (2-3), кд 30 с, старт на полном кд | одобрено | `src/abilities/abilityDefs/enemies/living_bones.ts` |
| rejuvenation | nature | Омоложение | Природа | на себя | без урона, регенерация 10/с на 5 с | одобрено | `src/abilities/abilityDefs/nature/rejuvenation.ts` |
| root_grasp | nature | Хватка корней | Природа | цель | без мгновенного урона, удержание 5 с (блок перемещения, каст ок), 8/с природы на 5 с, скорость атаки -50% на 5 с | одобрено | `src/abilities/abilityDefs/nature/root_grasp.ts` |
| poison_bush | nature | Ядовитый куст | Природа | зона | клик пустой, яд 8/с на 4 с на 4 диагоналях | одобрено | `src/abilities/abilityDefs/nature/poison_bush.ts` |
| briar_sting | nature | Укол терновника | Природа | цель | цель: 36 природы + яд 7/с на 4 с | черновик | `src/abilities/abilityDefs/nature/briar_sting.ts` |
| grove_totem | nature | Тотем рощи | Природа | зона | зона: тотем на клетке клика 6 с; каждые 1.5 с 12 природы на клике и 4 ортогоналях | черновик | `src/abilities/abilityDefs/nature/grove_totem.ts` |
| living_palisade | nature | Живой частокол | Природа | зона | зона: столбец 3 клетки через клик; без урона, удержание на клетке 2.2 с | черновик | `src/abilities/abilityDefs/nature/living_palisade.ts` |
| thorn_swarm | nature | Рой шипов | Природа | все враги | все враги: каст 2.5 с, кд 14 с: 13 природы всем; с ядом +8 и удержание 1.5 с | черновик | `src/abilities/abilityDefs/nature/thorn_swarm.ts` |
| briar_growth | nature | Колючая поросль | Природа | зона | зона: клик пустой, шахматный узор 4 клеток; поле 6 природы/с на 4 с + скорость атаки -25% на 3 с | черновик | `src/abilities/abilityDefs/nature/briar_growth.ts` |
| grove_gift | nature | Дар рощи | Природа | на себя | на себя: мгновенное лечение 48 + снимает один дебафф, без урона врагам | черновик | `src/abilities/abilityDefs/nature/grove_gift.ts` |
| grove_warden | nature | Страж поросли | Природа | на себя | на себя: призыв стража поросли в свободный слот слева/справа от героя, кд 14 с | черновик | `src/abilities/abilityDefs/nature/grove_warden.ts` |
| will_strike | mind | Удар воли | Разум | цель | цель: 30 разума + оглушение воли 1.5 с; по Печати воли +10 и оглушение 2.2 с | черновик | `src/abilities/abilityDefs/mind/will_strike.ts` |
| dominate | mind | Подчинение | Разум | цель | цель: без урона, очарование 4 с: цель бьёт ближайшего союзника; по Печати воли 5.5 с | черновик | `src/abilities/abilityDefs/mind/dominate.ts` |
| thought_silence | mind | Молчание мысли | Разум | цель | цель: без урона, молчание 3 с (блок способностей цели) | черновик | `src/abilities/abilityDefs/mind/thought_silence.ts` |
| will_seal | mind | Печать воли | Разум | цель | цель: без урона, печать 6 с: усиливает Удар воли / Подчинение / Хор ужаса по цели | черновик | `src/abilities/abilityDefs/mind/will_seal.ts` |
| mind_exchange | mind | Обмен сознаний | Разум | цель | цель: без урона, обмен клетками с самым дальним другим врагом; оба: скорость атаки -25% на 3 с | черновик | `src/abilities/abilityDefs/mind/mind_exchange.ts` |
| panic_ring | mind | Кольцо паники | Разум | зона | зона: клик пустой, кольцо 4 клеток; без урона, страх 2.5 с + скорость атаки -25% на 3 с | черновик | `src/abilities/abilityDefs/mind/panic_ring.ts` |
| attention_rift | mind | Раскол внимания | Разум | зона | зона: диагональ 3 клетки через клик; 18 разума + точность автоатак -35% на 4 с | черновик | `src/abilities/abilityDefs/mind/attention_rift.ts` |
| oblivion_field | mind | Поле забытья | Разум | зона | зона: клик пустой, шахматный узор 4 клеток; поле 5 с: молчание, пока враг на клетке | черновик | `src/abilities/abilityDefs/mind/oblivion_field.ts` |
| mind_ward | mind | Щит рассудка | Разум | на себя | на себя: щит 55 на 6 с; первый контроль по герою короче на 50% | черновик | `src/abilities/abilityDefs/mind/mind_ward.ts` |
| terror_chorus | mind | Хор ужаса | Разум | все враги | все враги: каст 2.5 с, кд 14 с: 12 разума всем + страх 2 с; по Печати воли +8 и страх 3 с | черновик | `src/abilities/abilityDefs/mind/terror_chorus.ts` |
| thunder_strike | lightning | Громовой удар | Молния | цель | 40 урона молнии + 1 стак шока (любая Молния +15%/стак, до 3), 5 с | черновик | `src/abilities/abilityDefs/lightning/thunder_strike.ts` |
| overload | lightning | Перегрузка | Молния | на себя | без урона, следующая молния с уроном +50%, 6 с, один каст | черновик | `src/abilities/abilityDefs/lightning/overload.ts` |
| arc_split | lightning | Дуговой раскол | Молния | зона | 40/28/28 + 1 стак шока на каждую цель; раскол вдаль, на 4-м ряду - к герою | черновик | `src/abilities/abilityDefs/lightning/arc_split.ts` |
| storm_front | lightning | Грозовой фронт | Молния | все враги | 24 урона всем + 1 стак шока на каждого (любая Молния +15%/стак, до 3) | отказ | `src/abilities/abilityDefs/lightning/storm_front.ts` |
| chain_lightning | lightning | Цепная молния | Молния | цель | база 36, до 4 целей, прыжок манхэттен 1, урон 100/75/50/25% | черновик | `src/abilities/abilityDefs/lightning/chain_lightning.ts` |
| thunder_pillar | lightning | Громовой столб | Молния | зона | зона: столбец через клик 36/24/24/24 молнии + 1 стак шока на каждую цель | черновик | `src/abilities/abilityDefs/lightning/thunder_pillar.ts` |
| spark_armor | lightning | Искровая броня | Молния | на себя | на себя 6 с: каждый мили-удар по герою - 14 молнии бьющему + 1 стак шока | черновик | `src/abilities/abilityDefs/lightning/spark_armor.ts` |
| sky_nail | lightning | Небесный гвоздь | Молния | цель | цель: каст 1.5 с; через 1.2 с после каста 48 молнии по клетке цели на момент каста + 1 шок | черновик | `src/abilities/abilityDefs/lightning/sky_nail.ts` |
| shock_devour | lightning | Пожиратель шока | Молния | цель | цель: 22 молнии; снимает все стаки шока и +18 урона за каждый снятый стак | черновик | `src/abilities/abilityDefs/lightning/shock_devour.ts` |
| static_field | lightning | Статическое поле | Молния | зона | зона: клик пустой, 4 угла; поле 4 с: 7 молнии/с; при первом тике по врагу +1 шок | черновик | `src/abilities/abilityDefs/lightning/static_field.ts` |
| deafening_peal | lightning | Глухой раскат | Молния | все враги | каст 2.5 с, кд 14 с: 10 молнии всем + прерывание каста + оглушение 1.2 с | черновик | `src/abilities/abilityDefs/lightning/deafening_peal.ts` |
| phantom_shot | illusion | Призрачный выстрел | Иллюзии | цель | 38 эфир + следующая автоатака врага промах | черновик | `src/abilities/abilityDefs/illusion/phantom_shot.ts` |
| image_reflect | illusion | Отражение образа | Иллюзии | на себя | 5 с, первый удар по герою без урона и без эффектов, 1 раз | черновик | `src/abilities/abilityDefs/illusion/image_reflect.ts` |
| ether_breach | illusion | Эфирный разлом | Иллюзии | зона | клик пустой, 34 эфир на кресте вокруг | черновик | `src/abilities/abilityDefs/illusion/ether_breach.ts` |
| mirage_ripple | illusion | Зыбь миражей | Иллюзии | все враги | 22 эфир всем + скорость атаки -25% на 4 с | черновик | `src/abilities/abilityDefs/illusion/mirage_ripple.ts` |
| blindside | illusion | Удар вслепую | Иллюзии | цель | 36 эфир по цели + 22 эфир одному соседу манхэттен 1 | черновик | `src/abilities/abilityDefs/illusion/blindside.ts` |
| mirage_seal | illusion | Печать миража | Иллюзии | цель | цель: без урона, печать 6 с: усиливает Срыв облика / Ореол лжи по цели | черновик | `src/abilities/abilityDefs/illusion/mirage_seal.ts` |
| guise_shatter | illusion | Срыв облика | Иллюзии | цель | цель: 26 эфир; с Печатью миража 50 и снятие метки | черновик | `src/abilities/abilityDefs/illusion/guise_shatter.ts` |
| lie_halo | illusion | Ореол лжи | Иллюзии | зона | зона: клик пустой, кольцо 6 клеток 22 эфир + точность автоатак -30% на 3 с; по печати +10 | черновик | `src/abilities/abilityDefs/illusion/lie_halo.ts` |
| deceit_veil | illusion | Завеса обмана | Иллюзии | на себя | на себя 5 с: точность автоатак по герою снижена на 35% | черновик | `src/abilities/abilityDefs/illusion/deceit_veil.ts` |
| phantom_choir | illusion | Хор призраков | Иллюзии | все враги | каст 2.5 с, кд 14 с: 14 эфир всем + следующая автоатака каждого промах | черновик | `src/abilities/abilityDefs/illusion/phantom_choir.ts` |
| beast_bite | beast | Укус зверя | Дух Зверя | цель | 42 физ + метка добычи: входящий урон цели +25%, 6 с | одобрено | `src/abilities/abilityDefs/beast/beast_bite.ts` |
| beast_hide | beast | Шкура зверя | Дух Зверя | на себя | 5 с: входящий урон -35%, возврат 10% урона до снижения, кд 16 с | одобрено | `src/abilities/abilityDefs/beast/beast_hide.ts` |
| claw_sweep | beast | Взмах когтей | Дух Зверя | зона | клик: 40 в клике, 26 на двух соседях по горизонтали, кд 8 с | одобрено | `src/abilities/abilityDefs/beast/claw_sweep.ts` |
| pack_roar | beast | Рев стаи | Дух Зверя | все враги | 20 физ всем + урон атаки врагов -25% на 3 с | одобрено | `src/abilities/abilityDefs/beast/pack_roar.ts` |
| pounce | beast | Прыжок на добычу | Дух Зверя | цель | 40 физ + оглушение 1.5 с при любом дебаффе (вкл. DoT) | одобрено | `src/abilities/abilityDefs/beast/pounce.ts` |
| boar_spirit | beast | Дух вепря | Дух Зверя | зона | столбец 1-4: база 36 физ, -15% урона за каждую задетую цель | одобрено | `src/abilities/abilityDefs/beast/boar_spirit.ts` |
| rending_wound | beast | Рваная рана | Дух Зверя | цель | 28 физ + кровотечение 8/с на 5 с (DoT Духа Зверя, слот школы) | черновик | `src/abilities/abilityDefs/beast/rending_wound.ts` |
| frenzy | beast | Бешенство | Дух Зверя | на себя | на себя 5 с: скорость атаки +35%, входящий урон +15% (tradeoff) | черновик | `src/abilities/abilityDefs/beast/frenzy.ts` |
| wolf_spirit | beast | Дух волка | Дух Зверя | на себя | призыв духа волка в свободный слот слева/справа от героя, кд 14 с | черновик | `src/abilities/abilityDefs/beast/wolf_spirit.ts` |
| harrying | beast | Травля | Дух Зверя | зона | зона: углы вокруг пустого клика; через 1.5 с 24 физ + скорость атаки -25% на 3 с; по цели с меткой добычи +10 | черновик | `src/abilities/abilityDefs/beast/harrying.ts` |
| arcane_missiles | arcane | Чародейские стрелы | Аркан | цель | канал 3 с: 3 снаряда аркана по 26 урона, раз в 1 с по цели | одобрено | `src/abilities/abilityDefs/arcane/arcane_missiles.ts` |
| mana_ward | arcane | Манащит | Аркан | на себя | щит 58 на 6 с + восстановление маны 4/с на 6 с, без урона по врагам | одобрено | `src/abilities/abilityDefs/arcane/mana_ward.ts` |
| skew_breach | arcane | Косой разрыв | Аркан | зона | зона: диагональный клин от клика 40/28/28 аркана; по цели с Печатью разрыва +25% урона | одобрено | `src/abilities/abilityDefs/arcane/skew_breach.ts` |
| space_collapse | arcane | Коллапс пространства | Аркан | все враги | каст 2.5 с, кд 14 с: 14 аркана всем + сдвиг на 1 клетку ближе к герою | одобрено | `src/abilities/abilityDefs/arcane/space_collapse.ts` |
| unstable_charge | arcane | Нестабильный заряд | Аркан | цель | цель: 22 аркана + нестабильный урон 8/с на 5 с (DoT Аркана, слот школы) | одобрено | `src/abilities/abilityDefs/arcane/unstable_charge.ts` |
| spatial_shift | arcane | Пространственный сдвиг | Аркан | цель | цель: 36 аркана + телепорт на 1 шаг ближе к герою (если место свободно) | одобрено | `src/abilities/abilityDefs/arcane/spatial_shift.ts` |
| rift_star | arcane | Звезда разлома | Аркан | зона | зона: клик пустой, 4 луча вокруг 26 аркана + прерывание каста на поражённых | одобрено | `src/abilities/abilityDefs/arcane/rift_star.ts` |
| mana_overheat | arcane | Перегрев маны | Аркан | на себя | на себя 6 с: урон способностей Аркана +30%, стоимость маны этих способностей +40% | одобрено | `src/abilities/abilityDefs/arcane/mana_overheat.ts` |
| charged_ring | arcane | Заряженное кольцо | Аркан | зона | зона: клик пустой, кольцо 6 клеток; через 1.8 с 22 аркана; по цели с Печатью разрыва +12 | одобрено | `src/abilities/abilityDefs/arcane/charged_ring.ts` |
| rift_seal | arcane | Печать разрыва | Аркан | цель | цель: без урона, печать 6 с: усиливает Косой разрыв / Заряженное кольцо по цели | одобрено | `src/abilities/abilityDefs/arcane/rift_seal.ts` |
| acid_flask | alchemy | Кислотная склянка | Алхимия | цель | 38 кислота + 8/с кислота 4 с | одобрено | `src/abilities/abilityDefs/alchemy/acid_flask.ts` |
| vitality_elixir | alchemy | Эликсир оживления | Алхимия | на себя | регенерация 10/с на 5 с | одобрено | `src/abilities/abilityDefs/alchemy/vitality_elixir.ts` |
| resin_mire | alchemy | Смоляная заводь | Алхимия | зона | заводь на клике 5 с: скорость атаки на клетке -35% | одобрено | `src/abilities/abilityDefs/alchemy/resin_mire.ts` |
| somnolent_dust | alchemy | Дремотная пыль | Алхимия | все враги | без урона, урон атаки всех врагов -25% на 4 с | одобрено | `src/abilities/abilityDefs/alchemy/somnolent_dust.ts` |
| catalyst | alchemy | Катализ | Алхимия | цель | 24 кислота; при любом DoT (any_dot) +22 и длительность этого DoT +2 с | одобрено | `src/abilities/abilityDefs/alchemy/catalyst.ts` |
| quicksilver_shell | alchemy | Ртутный панцирь | Алхимия | на себя | щит 58 на 6 с, без урона по врагам | одобрено | `src/abilities/abilityDefs/alchemy/quicksilver_shell.ts` |
| salt_wedge | alchemy | Соляной клин | Алхимия | зона | зона: диагональный клин 34/22/22 кислоты + скорость атаки -25% на 3 с | одобрено | `src/abilities/abilityDefs/alchemy/salt_wedge.ts` |
| brittle_vial | alchemy | Хрупкая колба | Алхимия | цель | цель: 26 кислоты + метка Реагент 6 с (для Взрыва реагента / Кольца реакции) | одобрено | `src/abilities/abilityDefs/alchemy/brittle_vial.ts` |
| reagent_burst | alchemy | Взрыв реагента | Алхимия | цель | цель: 24 кислоты; с Реагентом 48 и снятие метки; иначе при any_dot 40 | одобрено | `src/abilities/abilityDefs/alchemy/reagent_burst.ts` |
| reaction_ring | alchemy | Кольцо реакции | Алхимия | зона | зона: клик пустой, кольцо 6 клеток; через 1.6 с 20 кислоты; по цели с Реагентом +14 и снятие метки | одобрено | `src/abilities/abilityDefs/alchemy/reaction_ring.ts` |
| granite_shell | earth | Гранитная оболочка | Земля | на себя | щит 60 на 6 с + входящий урон героя -25% на 6 с, без урона | черновик | `src/abilities/abilityDefs/earth/granite_shell.ts` |
| stone_spike | earth | Каменный шип | Земля | цель | 42 урона земли + скорость атаки цели -30% на 4 с | черновик | `src/abilities/abilityDefs/earth/stone_spike.ts` |
| fault_line | earth | Линия разлома | Земля | зона | клик + диагональный клин 38/28/28 + рыхлость 5 с: Земля +25% по цели на клетке | черновик | `src/abilities/abilityDefs/earth/fault_line.ts` |
| earth_tremor | earth | Сотрясение | Земля | все враги | каст 2.5 с, кд 14 с: 15 урона земли всем + оглушение 1.4 с | черновик | `src/abilities/abilityDefs/earth/earth_tremor.ts` |
| charged_fissure | earth | Заряженный разлом | Земля | зона | клик пустой, ореол 6 клеток: задержка 1.5 с, 7/с земли 4 с + скорость атаки -20% | черновик | `src/abilities/abilityDefs/earth/charged_fissure.ts` |
| crumble | earth | Осыпание | Земля | цель | 22 урона земли + рыхлость 6 с: способности Земли по цели +25% урона | черновик | `src/abilities/abilityDefs/earth/crumble.ts` |
| stone_stance | earth | Каменная стойка | Земля | на себя | на себя 6 с: урон атаки +30%, скорость атаки -25% (tradeoff) | черновик | `src/abilities/abilityDefs/earth/stone_stance.ts` |
| stone_rampart | earth | Каменный вал | Земля | зона | зона: ряд из 3 клеток, 40 в клике + оглушение 1.2 с, по 28 на соседях | черновик | `src/abilities/abilityDefs/earth/stone_rampart.ts` |
| rockfall | earth | Обвал | Земля | зона | зона: две пачки по 2 клетки с пропуском через пустой клик; через 1.8 с по 30 земли; по рыхлости +12 | черновик | `src/abilities/abilityDefs/earth/rockfall.ts` |
| stone_pillar | earth | Каменный столб | Земля | зона | зона: столбец через клик, каст 1.5 с: 36 в клике, по 24 на трёх клетках столбца | черновик | `src/abilities/abilityDefs/earth/stone_pillar.ts` |
| bone_servant | necromancy | Костяной слуга | Некромантия | на себя | призыв костяного прислужника в слот слева/справа от героя, кд 14 с, до 2 слотов | черновик | `src/abilities/abilityDefs/necromancy/bone_servant.ts` |
| life_siphon | necromancy | Вытягивание жизни | Некромантия | цель | канал 2.5 с: 5×8 смерти каждые 0.5 с + лечение героя 50% за тик | черновик | `src/abilities/abilityDefs/necromancy/life_siphon.ts` |
| grave_dust | necromancy | Погребальная пыль | Некромантия | зона | клик пустой, шахматный узор: разложение 8/с на 4 с на четырёх клетках вокруг | черновик | `src/abilities/abilityDefs/necromancy/grave_dust.ts` |
| grave_whisper | necromancy | Шёпот могилы | Некромантия | все враги | каст 2.5 с, кд 14 с: 14 урона смерти всем + урон атаки всех врагов -30% на 4 с | черновик | `src/abilities/abilityDefs/necromancy/grave_whisper.ts` |
| devour_minion | necromancy | Пожирание слуги | Некромантия | на себя | поглощает вашего прислужника: лечение 45 + щит 40 на 5 с, без урона врагам | черновик | `src/abilities/abilityDefs/necromancy/devour_minion.ts` |
| taint_brand | necromancy | Клеймо тлена | Некромантия | цель | цель: без урона, клеймо 6 с: усиливает Жнеца душ / Столб праха по цели; при смерти цели лечение 25 | черновик | `src/abilities/abilityDefs/necromancy/taint_brand.ts` |
| ash_pillar | necromancy | Столб праха | Некромантия | зона | зона: столбец через клик; через 1.8 с 28/18/18/18 смерти; по Клейму тлена +12 и снятие | черновик | `src/abilities/abilityDefs/necromancy/ash_pillar.ts` |
| soul_reaper | necromancy | Жнец душ | Некромантия | цель | цель: 28 смерти; с Клеймом тлена 54 + разложение 8/с 3 с и снятие; иначе при HP цели ≤35% - 48 | черновик | `src/abilities/abilityDefs/necromancy/soul_reaper.ts` |
| bone_retort | necromancy | Костяной отпор | Некромантия | на себя | на себя 5 с: щит 55; каждый удар по герою - атакующий получает 14 смерти | черновик | `src/abilities/abilityDefs/necromancy/bone_retort.ts` |
| rot_command | necromancy | Приказ гнили | Некромантия | на себя | каст 1.5 с: прислужники +40% урона атаки 6 с, удары вешают разложение 6/с 3 с | черновик | `src/abilities/abilityDefs/necromancy/rot_command.ts` |
| blood_tithe | blood | Дань крови | Кровь | на себя | жертва 12% текущего HP: урон Крови +25% и вампиризм 20% на 6 с | черновик | `src/abilities/abilityDefs/blood/blood_tithe.ts` |
| open_vein | blood | Вскрытие жилы | Кровь | цель | 36 урона крови + кровотечение 10/с на 5 с | черновик | `src/abilities/abilityDefs/blood/open_vein.ts` |
| crimson_spray | blood | Багровый веер | Кровь | зона | клик + клин к герою 38/26/26 + кровотечение 8/с 3 с | черновик | `src/abilities/abilityDefs/blood/crimson_spray.ts` |
| blood_pulse | blood | Пульс крови | Кровь | все враги | каст 2.5 с, кд 14 с: 13 урона крови всем + кровотечение 6/с 3 с | черновик | `src/abilities/abilityDefs/blood/blood_pulse.ts` |
| scarlet_reap | blood | Жатва алого | Кровь | цель | каст 1.8 с, жертва 8% HP: 52 крови; при кровотечении +50% урона и лечение 30 | черновик | `src/abilities/abilityDefs/blood/scarlet_reap.ts` |
| crimson_shell | blood | Багровая оболочка | Кровь | на себя | на себя: жертва 10% текущего HP, щит 58 на 5 с | черновик | `src/abilities/abilityDefs/blood/crimson_shell.ts` |
| blood_brand | blood | Метка крови | Кровь | цель | цель: без урона, метка 6 с: усиливает Кровавый срыв / Алую дугу | черновик | `src/abilities/abilityDefs/blood/blood_brand.ts` |
| sanguine_burst | blood | Кровавый срыв | Кровь | цель | цель: 24 крови; с Меткой крови 50 + лечение 25 и снятие; иначе при кровотечении 36 | черновик | `src/abilities/abilityDefs/blood/sanguine_burst.ts` |
| scarlet_arc | blood | Алая дуга | Кровь | зона | зона: клик пустой, кольцо 6 клеток; через 1.6 с 22 крови; по Метке крови +12 | черновик | `src/abilities/abilityDefs/blood/scarlet_arc.ts` |
| blood_rite | blood | Ритуал крови | Кровь | все враги | каст 2 с, кд 12 с: 10 крови всем; лечение 10 за каждого поражённого с кровотечением | черновик | `src/abilities/abilityDefs/blood/blood_rite.ts` |
| evil_eye | witchcraft | Сглаз | Колдовство | цель | цель: 38 порча + урон атаки цели снижен на 30% на 4 с | черновик | `src/abilities/abilityDefs/witchcraft/evil_eye.ts` |
| mana_offering | witchcraft | Жертва маны | Колдовство | на себя | на себя: дополнительно 30 маны, лечение 45, без урона врагам | черновик | `src/abilities/abilityDefs/witchcraft/mana_offering.ts` |
| rot_seal | witchcraft | Гнилая печать | Колдовство | цель | цель: без урона, печать 6 с: усиливает Срыв порчи / Перенос порчи / Чумную полосу | черновик | `src/abilities/abilityDefs/witchcraft/rot_seal.ts` |
| curse_rupture | witchcraft | Срыв порчи | Колдовство | цель | цель: 26 порча; с Гнилой печатью 52 и снятие; иначе при any_debuff 36 | черновик | `src/abilities/abilityDefs/witchcraft/curse_rupture.ts` |
| skew_hex | witchcraft | Косое проклятие | Колдовство | зона | зона: диагональный клин от клика 36/24/24 порчи + скорость атаки -25% на 3 с | черновик | `src/abilities/abilityDefs/witchcraft/skew_hex.ts` |
| twin_bonds | witchcraft | Узы двоих | Колдовство | цель | цель: 20 порча + связь с соседом 5 с: 40% входящего урона зеркалится на связанного | черновик | `src/abilities/abilityDefs/witchcraft/twin_bonds.ts` |
| blight_whisper | witchcraft | Шепот порчи | Колдовство | все враги | каст 2.5 с, кд 14 с: 14 порча всем + урон атаки всех врагов -25% на 4 с | черновик | `src/abilities/abilityDefs/witchcraft/blight_whisper.ts` |
| hex_field | witchcraft | Поле сглаза | Колдовство | зона | зона: углы вокруг пустого клика; через 1.5 с 22 порча + точность автоатак -30% на 3 с | черновик | `src/abilities/abilityDefs/witchcraft/hex_field.ts` |
| plague_band | witchcraft | Чумная полоса | Колдовство | зона | зона: ряд из 3 30/20/20 порчи + порча 6/с на 3 с; по Гнилой печати +10 | черновик | `src/abilities/abilityDefs/witchcraft/plague_band.ts` |
| blight_transfer | witchcraft | Перенос порчи | Колдовство | цель | цель: 28 порча; с Гнилой печатью - снять и перенести на соседа манхэттен ≤2 с +18 | черновик | `src/abilities/abilityDefs/witchcraft/blight_transfer.ts` |
| bolt_strike | mechanics | Болтовой удар | Механика | цель | цель: 38 механика; если на клетке цели ваше устройство - дополнительно 16 | черновик | `src/abilities/abilityDefs/mechanics/bolt_strike.ts` |
| gear_carapace | mechanics | Шестерённый панцирь | Механика | на себя | на себя: щит 55 на 5 с + входящий физический урон снижен на 25% на 5 с | черновик | `src/abilities/abilityDefs/mechanics/gear_carapace.ts` |
| assault_turret | mechanics | Штурмовая турель | Механика | зона | зона: клик пустой - турель 6 с; каждые 1.5 с 14 механика по ближайшему врагу манхэттен ≤2 | черновик | `src/abilities/abilityDefs/mechanics/assault_turret.ts` |
| spring_trap | mechanics | Пружинный капкан | Механика | зона | зона: клик - мина 10 с; при входе врага 32 механика + оглушение 1.2 с, мина сгорает | черновик | `src/abilities/abilityDefs/mechanics/spring_trap.ts` |
| clockwork_charge | mechanics | Часовой заряд | Механика | зона | зона: клик - заряд; через 2 с 42 механика только на клетке клика | черновик | `src/abilities/abilityDefs/mechanics/clockwork_charge.ts` |
| sync_salvo | mechanics | Синхронный залп | Механика | на себя | на себя: все ваши устройства на поле один раз срабатывают | черновик | `src/abilities/abilityDefs/mechanics/sync_salvo.ts` |
| chamber_feed | mechanics | Досылка | Механика | на себя | на себя: кулдауны всех способностей Механики сокращаются на 3 с | черновик | `src/abilities/abilityDefs/mechanics/chamber_feed.ts` |
| saw_strip | mechanics | Пильная полоса | Механика | зона | зона: ряд из 3 через клик - поле 4 с: 7 механика/с | черновик | `src/abilities/abilityDefs/mechanics/saw_strip.ts` |
| magnetic_clamp | mechanics | Магнитная клешня | Механика | цель | цель: 24 механика + цель не может сменить клетку на 2.5 с | черновик | `src/abilities/abilityDefs/mechanics/magnetic_clamp.ts` |
| emp_pulse | mechanics | Импульс разряда | Механика | все враги | каст 2.5 с, кд 14 с: 12 механика всем + прерывание каста + точность -25% на 3 с | черновик | `src/abilities/abilityDefs/mechanics/emp_pulse.ts` |
| true_shot | hunt | Верный выстрел | Охота | цель | цель: 42 физ | черновик | `src/abilities/abilityDefs/hunt/true_shot.ts` |
| hunter_mark | hunt | Метка охотника | Охота | цель | цель: без урона, метка 6 с: усиливает Срыв добычи / Косой град / Тихую петлю по цели | черновик | `src/abilities/abilityDefs/hunt/hunter_mark.ts` |
| quarry_break | hunt | Срыв добычи | Охота | цель | цель: 26 физ; с Меткой охотника 52 и снятие метки | черновик | `src/abilities/abilityDefs/hunt/quarry_break.ts` |
| steel_snare | hunt | Стальной капкан | Охота | зона | зона: клик - капкан 10 с; при входе врага 28 физ + обездвиживание 1.5 с, капкан сгорает | черновик | `src/abilities/abilityDefs/hunt/steel_snare.ts` |
| hunting_hound | hunt | Гончая | Охота | на себя | на себя: призыв гончей в свободный слот (приоритет слева); автоатака 14 физ каждые 1.6 с | черновик | `src/abilities/abilityDefs/hunt/hunting_hound.ts` |
| skew_hail | hunt | Косой град | Охота | зона | зона: диагональ 3 клетки через клик; 22 физ; по Метке охотника +8 | черновик | `src/abilities/abilityDefs/hunt/skew_hail.ts` |
| drive_call | hunt | Загон | Охота | все враги | все враги: каст 2.5 с, кд 14 с: 14 физ всем + скорость атаки всех врагов -25% на 3 с | черновик | `src/abilities/abilityDefs/hunt/drive_call.ts` |
| hunter_fervor | hunt | Охотничий жар | Охота | на себя | на себя: урон атаки повышен на 30% на 5 с, без урона по врагам | черновик | `src/abilities/abilityDefs/hunt/hunter_fervor.ts` |
| silent_noose | hunt | Тихая петля | Охота | зона | зона: клик пустой, 4 угла вокруг; через 2 с 24 физ + скорость атаки -25% на 3 с; по метке +8 | черновик | `src/abilities/abilityDefs/hunt/silent_noose.ts` |
| counter_shot | hunt | Ответный выстрел | Охота | на себя | на себя: 6 с; первый удар по герою - ответ 28 физ по бьющему, затем эффект спадает | черновик | `src/abilities/abilityDefs/hunt/counter_shot.ts` |
| dark_spike | dark | Шип тьмы | Тьма | цель | цель: 40 тьмы | черновик | `src/abilities/abilityDefs/dark/dark_spike.ts` |
| gloom_seal | dark | Печать мрака | Тьма | цель | цель: без урона, печать 6 с: усиливает Срыв мрака / Клин затмения / Трясину пустоты по цели | черновик | `src/abilities/abilityDefs/dark/gloom_seal.ts` |
| gloom_rupture | dark | Срыв мрака | Тьма | цель | цель: 26 тьмы; с Печатью мрака 52 и снятие печати | черновик | `src/abilities/abilityDefs/dark/gloom_rupture.ts` |
| incorporeal | dark | Бестелесность | Тьма | на себя | на себя: входящий урон снижен на 35% на 5 с, без урона по врагам | черновик | `src/abilities/abilityDefs/dark/incorporeal.ts` |
| black_terror | dark | Чёрный ужас | Тьма | все враги | все враги: каст 2.5 с, кд 14 с: 14 тьмы всем + урон атаки всех врагов -30% на 4 с | черновик | `src/abilities/abilityDefs/dark/black_terror.ts` |
| gloom_veil | dark | Пелена мрака | Тьма | зона | зона: клик пустой, кольцо 4 клеток; без урона, скорость атаки -35% на 4 с | черновик | `src/abilities/abilityDefs/dark/gloom_veil.ts` |
| eclipse_wedge | dark | Клин затмения | Тьма | зона | зона: клин 3 клетки от клика вдаль; 28/18/18 тьмы; по Печати мрака +8 | черновик | `src/abilities/abilityDefs/dark/eclipse_wedge.ts` |
| umbral_harvest | dark | Теневая жатва | Тьма | цель | цель: 30 тьмы + лечение героя 15 | черновик | `src/abilities/abilityDefs/dark/umbral_harvest.ts` |
| void_mire | dark | Трясина пустоты | Тьма | зона | зона: столбец 3 клетки через клик; через 1.5 с 22 тьмы + обездвиживание 1.2 с; по печати +8 | черновик | `src/abilities/abilityDefs/dark/void_mire.ts` |
| dark_echo | dark | Отзвук тьмы | Тьма | на себя | на себя: 6 с; первый удар по герою - ответ 26 тьмы бьющему + скорость атаки -25% на 3 с, затем эффект спадает | черновик | `src/abilities/abilityDefs/dark/dark_echo.ts` |

