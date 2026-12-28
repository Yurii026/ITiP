'use strict';

/* исходные данные рекламных кампаний */
const CAMPAIGNS = [
  { id: 'CMP-101', name: 'Поиск: Брендовый трафик', channel: 'Яндекс Директ', budget: 150000, revenue: 630000, leads: 180, roi: 320 },
  { id: 'CMP-102', name: 'Ретаргетинг посетителей', channel: 'ВКонтакте', budget: 90000, revenue: 315000, leads: 95, roi: 250 },
  { id: 'CMP-103', name: 'Поиск: Общие запросы', channel: 'Яндекс Директ', budget: 210000, revenue: 630000, leads: 140, roi: 200 },
  { id: 'CMP-104', name: 'Посевы в IT-каналах', channel: 'Telegram Ads', budget: 80000, revenue: 144000, leads: 42, roi: 80 },
  { id: 'CMP-105', name: 'Таргет по интересам', channel: 'ВКонтакте', budget: 110000, revenue: 315000, leads: 88, roi: 186 },
  { id: 'CMP-106', name: 'Органика: Блог и кейсы', channel: 'SEO', budget: 60000, revenue: 372000, leads: 115, roi: 520 }
];

/* исходный журнал событий сквозной аналитики */
const EVENTS = [
  { time: '09:15', level: 'info', channel: 'Яндекс Директ', message: 'Запущена дневная синхронизация ставок' },
  { time: '09:42', level: 'warning', channel: 'ВКонтакте', message: 'Повышение стоимости клика на 18%' },
  { time: '10:10', level: 'info', channel: 'SEO', message: 'Зафиксировано 25 новых органических заявок' },
  { time: '10:35', level: 'error', channel: 'Telegram Ads', message: 'Сбой передачи UTM-метки в CRM' },
  { time: '11:05', level: 'warning', channel: 'Яндекс Директ', message: 'Израсходовано 80% дневного лимита' },
  { time: '11:40', level: 'error', channel: 'ВКонтакте', message: 'Ошибка вебхука при передаче лида #842' }
];

/* 1. валидация массива перед обработкой (some, every) и поиск (find, findIndex) */
function runValidationAndSearch(campaigns, events) {
  const isAllValid = campaigns.every((item) => item.budget > 0 && item.name.trim().length > 0);
  const hasLowRoi = campaigns.some((item) => item.roi < 100);

  /* демонстрация короткозамыкания some и every на большом массиве (100 000 элементов) */
  const largeArray = Array.from({ length: 100000 }, (_, idx) => idx + 1);
  let someIterations = 0;
  const foundEarly = largeArray.some((num) => {
    someIterations += 1;
    return num === 5;
  });

  /* поиск по составному условию: первое событие error после 10:00 */
  const targetError = events.find((ev) => ev.level === 'error' && ev.time > '10:00');
  const targetErrorIndex = events.findIndex((ev) => ev.level === 'error' && ev.time > '10:00');

  /* проверка возвращаемых значений при отсутствии совпадений */
  const missingEvent = events.find((ev) => ev.level === 'critical');
  const missingIndex = events.findIndex((ev) => ev.level === 'critical');

  return [
    `Валидация всех кампаний (every — бюджет > 0 и непустое имя): ${isAllValid}`,
    `Проверка наличия неэффективных кампаний с ROI < 100% (some): ${hasLowRoi}`,
    `Короткозамыкание some на массиве из 100 000 элементов: найдено=${foundEarly}, выполнено итераций=${someIterations}`,
    `Первое событие error после 10:00 (find): [${targetError.time}] ${targetError.channel} — ${targetError.message}`,
    `Индекс найденного события (findIndex): ${targetErrorIndex}`,
    `Результат при отсутствии совпадений: find=${missingEvent}, findIndex=${missingIndex}`
  ];
}

/* 2. агрегация, цепочки методов (filter + reduce, map + sort + join) и вложенная группировка (reduce) */
function analyzeMetrics(campaigns, events) {
  const totalBudget = campaigns.reduce((sum, item) => sum + item.budget, 0);
  const maxRevenueCampaign = campaigns.reduce(
    (maxItem, item) => (item.revenue > maxItem.revenue ? item : maxItem),
    campaigns[0] || { name: 'Нет данных', revenue: 0 }
  );

  /* цепочка filter + reduce: суммарная выручка только по окупившимся кампаниям (roi >= 200%) */
  const profitableRevenue = campaigns
    .filter((item) => item.roi >= 200)
    .reduce((sum, item) => sum + item.revenue, 0);

  /* цепочка map + sort + join: уникальный отсортированный список каналов */
  const uniqueChannels = [...new Set(campaigns.map((item) => item.channel))]
    .sort((a, b) => a.localeCompare(b, 'ru'))
    .join(' | ');

  /* вложенная группировка событий: сначала по уровню (level), внутри — по часам (HH:00) */
  const nestedEvents = events.reduce((acc, ev) => {
    const hourKey = `${ev.time.split(':')[0]}:00`;
    if (!acc[ev.level]) {
      acc[ev.level] = {};
    }
    if (!acc[ev.level][hourKey]) {
      acc[ev.level][hourKey] = [];
    }
    acc[ev.level][hourKey].push(ev);
    return acc;
  }, {});

  return {
    totalBudget,
    maxRevenueCampaign,
    profitableRevenue,
    uniqueChannels,
    nestedEvents
  };
}

/* 3. сортировка чисел, строк и объектов с несколькими компараторами (без мутации исходного массива) */
function sortCampaignsData(campaigns) {
  /* сортировка чисел по возрастанию */
  const sortedNumbers = [...campaigns.map((c) => c.budget)].sort((a, b) => a - b);

  /* сортировка строк с учётом русской локали */
  const sortedNames = [...campaigns.map((c) => c.name)].sort((a, b) => a.localeCompare(b, 'ru'));

  /* многоуровневая сортировка объектов: сначала по выручке (убывание), при равенстве — по бюджету (возрастание) */
  const multiSorted = [...campaigns].sort((a, b) => {
    if (b.revenue !== a.revenue) {
      return b.revenue - a.revenue;
    }
    return a.budget - b.budget;
  });

  return { sortedNumbers, sortedNames, multiSorted };
}

/* 4. преобразование массива объектов в csv-строку и обратно (join, split) */
function processCsvCycle(campaigns) {
  const header = 'ID;Кампания;Канал;Бюджет;Выручка;ROI';
  const rows = campaigns.map((c) => [c.id, c.name, c.channel, c.budget, c.revenue, c.roi].join(';'));
  const csvText = [header, ...rows].join('\n');

  /* обратный парсинг csv-строки в массив объектов с расчётом чистой прибыли */
  const parsedObjects = csvText
    .split('\n')
    .slice(1)
    .filter((line) => line.trim() !== '')
    .map((line) => {
      const [id, name, channel, budgetStr, revenueStr, roiStr] = line.split(';');
      const budget = Number(budgetStr);
      const revenue = Number(revenueStr);
      return {
        id,
        name,
        channel,
        budget,
        revenue,
        profit: revenue - budget,
        roi: Number(roiStr)
      };
    });

  return { csvText, parsedObjects };
}

/* вспомогательная функция создания html-таблицы */
function createTable(headers, rowsData) {
  const table = document.createElement('table');
  table.className = 'data-table';

  const thead = document.createElement('thead');
  const headRow = document.createElement('tr');
  headers.forEach((text) => {
    const th = document.createElement('th');
    th.textContent = text;
    headRow.appendChild(th);
  });
  thead.appendChild(headRow);
  table.appendChild(thead);

  const tbody = document.createElement('tbody');
  rowsData.forEach((row) => {
    const tr = document.createElement('tr');
    row.forEach((cell) => {
      const td = document.createElement('td');
      td.textContent = cell;
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);

  return table;
}

/* отрисовка результатов на странице */
function renderDashboard() {
  /* 1. вывод валидации и поиска */
  const validationList = document.getElementById('validation-list');
  const validationItems = runValidationAndSearch(CAMPAIGNS, EVENTS);
  validationItems.forEach((text) => {
    const li = document.createElement('li');
    li.className = 'panel__item';
    li.textContent = text;
    validationList.appendChild(li);
  });

  /* 2. вывод агрегации и вложенной группировки */
  const reduceContainer = document.getElementById('reduce-container');
  const metrics = analyzeMetrics(CAMPAIGNS, EVENTS);

  const summaryTable = createTable(
    ['Показатель', 'Значение'],
    [
      ['Общий маркетинговый бюджет (reduce)', `${metrics.totalBudget.toLocaleString('ru-RU')} ₽`],
      ['Лидер по выручке (reduce)', `${metrics.maxRevenueCampaign.name} (${metrics.maxRevenueCampaign.revenue.toLocaleString('ru-RU')} ₽)`],
      ['Выручка окупившихся кампаний ROI >= 200% (filter + reduce)', `${metrics.profitableRevenue.toLocaleString('ru-RU')} ₽`],
      ['Активные каналы по алфавиту (map + sort + join)', metrics.uniqueChannels]
    ]
  );
  reduceContainer.appendChild(summaryTable);

  const groupRows = [];
  Object.entries(metrics.nestedEvents).forEach(([level, hoursMap]) => {
    Object.entries(hoursMap).forEach(([hour, evList]) => {
      groupRows.push([level, hour, `${evList.length} шт.`, evList.map((e) => e.message).join('; ')]);
    });
  });

  const groupNote = document.createElement('p');
  groupNote.className = 'panel__note';
  groupNote.textContent = 'Вложенная группировка журнала событий (уровень важности → час):';
  reduceContainer.appendChild(groupNote);
  reduceContainer.appendChild(createTable(['Уровень', 'Час', 'Количество', 'Сообщения'], groupRows));

  /* 3. вывод многоуровневой сортировки */
  const sortContainer = document.getElementById('sort-container');
  const sortedData = sortCampaignsData(CAMPAIGNS);

  const sortNote = document.createElement('p');
  sortNote.className = 'panel__note';
  sortNote.textContent = `Сортировка бюджетов (числа): ${sortedData.sortedNumbers.join(' → ')} ₽. Сортировка объектов: выручка по убыванию, при равенстве (630 000 ₽) — бюджет по возрастанию:`;
  sortContainer.appendChild(sortNote);

  const sortRows = sortedData.multiSorted.map((c) => [
    c.id,
    c.name,
    c.channel,
    `${c.budget.toLocaleString('ru-RU')} ₽`,
    `${c.revenue.toLocaleString('ru-RU')} ₽`,
    `${c.roi}%`
  ]);
  sortContainer.appendChild(createTable(['ID', 'Кампания', 'Канал', 'Бюджет', 'Выручка', 'ROI'], sortRows));

  /* 4. вывод csv-цикла */
  const csvContainer = document.getElementById('csv-container');
  const csvResult = processCsvCycle(CAMPAIGNS);

  const pre = document.createElement('pre');
  pre.className = 'csv-preview';
  pre.textContent = csvResult.csvText;
  csvContainer.appendChild(pre);

  const csvRows = csvResult.parsedObjects.map((item) => [
    item.id,
    item.name,
    `${item.budget.toLocaleString('ru-RU')} ₽`,
    `${item.revenue.toLocaleString('ru-RU')} ₽`,
    `${item.profit.toLocaleString('ru-RU')} ₽`
  ]);
  csvContainer.appendChild(createTable(['ID', 'Кампания (из CSV)', 'Бюджет', 'Выручка', 'Чистая прибыль'], csvRows));
}

/* проверка граничных случаев (пустой массив и массив из 1 элемента) и немутируемости в консоли */
function runEdgeCaseTests() {
  console.group('Проверка граничных случаев и немутируемости (ЛР №9)');

  const emptyMetrics = analyzeMetrics([], []);
  console.log('1. Тест на пустом массиве []:', emptyMetrics);

  const singleMetrics = analyzeMetrics([CAMPAIGNS[0]], [EVENTS[0]]);
  console.log('2. Тест на массиве из 1 элемента:', singleMetrics);

  console.log('3. Исходный массив CAMPAIGNS после всех сортировок не мутирован (первый элемент):', CAMPAIGNS[0].id);
  console.groupEnd();
}

renderDashboard();
runEdgeCaseTests();
