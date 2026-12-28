'use strict';

/* хранилище кэша в виде Map с поддержкой времени жизни (TTL) */
const metricsCache = new Map();
const CACHE_TTL_MS = 10000;

/* данные каналов сквозной маркетинговой аналитики */
const CHANNELS_DB = {
  1: { id: 1, name: 'Яндекс Директ', budget: 380000, revenue: 1558000, roi: 310 },
  2: { id: 2, name: 'ВКонтакте', budget: 210000, revenue: 567000, roi: 170 },
  3: { id: 3, name: 'SEO и органика', budget: 120000, revenue: 624000, roi: 420 }
};

let activeAbortController = null;

/**
 * проверяет состояние сетевого подключения (реальное и имитируемое)
 * @returns {boolean} true, если сеть недоступна
 */
function isOffline() {
  const offlineCheckbox = document.getElementById('offline-mode');
  return !navigator.onLine || (offlineCheckbox && offlineCheckbox.checked);
}

/**
 * выводит строку в указанный блок интерфейса
 * @param {string} elementId идентификатор контейнера вывода
 * @param {string} message текст сообщения
 * @param {'normal'|'error'|'warning'} state визуальный статус блока
 */
function logMessage(elementId, message, state = 'normal') {
  const el = document.getElementById(elementId);
  el.textContent += `${message}\n`;
  el.classList.remove('output--error', 'output--warning');
  if (state === 'error') {
    el.classList.add('output--error');
  } else if (state === 'warning') {
    el.classList.add('output--warning');
  }
}

/**
 * очищает контейнер вывода перед новым запуском
 * @param {string} elementId идентификатор контейнера вывода
 */
function clearOutput(elementId) {
  const el = document.getElementById(elementId);
  el.textContent = '';
  el.classList.remove('output--error', 'output--warning');
}

/**
 * имитирует асинхронный сетевой запрос метрик маркетингового канала
 * @param {number} channelId идентификатор канала
 * @param {number} delay задержка ответа в миллисекундах
 * @param {AbortSignal} [signal] сигнал для отмены запроса
 * @returns {Promise<object>} промис с данными канала
 */
function fetchChannelMetrics(channelId, delay = 600, signal = null) {
  return new Promise((resolve, reject) => {
    if (signal && signal.aborted) {
      reject(new Error('Запрос отменён пользователем (AbortController)'));
      return;
    }

    const timerId = setTimeout(() => {
      if (isOffline()) {
        reject(new Error('Нет подключения к сети (ERR_INTERNET_DISCONNECTED)'));
        return;
      }
      const channel = CHANNELS_DB[channelId];
      if (!channel) {
        reject(new Error(`Канал с ID=${channelId} не найден в системе аналитики`));
        return;
      }
      resolve({ ...channel, loadedAt: new Date().toLocaleTimeString() });
    }, delay);

    if (signal) {
      signal.addEventListener('abort', () => {
        clearTimeout(timerId);
        reject(new Error('Операция прервана сигналом AbortController'));
      });
    }
  });
}

/**
 * 1. демонстрация цепочки промисов then / catch / finally
 * @param {number} channelId идентификатор канала
 */
function runPromiseChain(channelId) {
  const btnOk = document.getElementById('btn-chain-ok');
  const btnErr = document.getElementById('btn-chain-err');
  btnOk.disabled = true;
  btnErr.disabled = true;
  clearOutput('output-chain');
  logMessage('output-chain', `Отправка запроса для канала ID=${channelId}...`);

  fetchChannelMetrics(channelId, 600)
    .then((data) => {
      logMessage('output-chain', `Шаг 1 (then): получены данные "${data.name}", выручка = ${data.revenue} ₽`);
      return data.revenue - data.budget;
    })
    .then((netProfit) => {
      logMessage('output-chain', `Шаг 2 (then): чистая прибыль канала = ${netProfit} ₽`);
    })
    .catch((error) => {
      logMessage('output-chain', `Перехвачена ошибка (catch): ${error.message}`, 'error');
    })
    .finally(() => {
      logMessage('output-chain', 'Блок finally: запрос завершён, кнопки разблокированы.');
      btnOk.disabled = false;
      btnErr.disabled = false;
    });
}

/**
 * 2. загрузка с кэшированием в Map и проверкой времени жизни (TTL)
 * @param {number} channelId идентификатор канала
 */
async function loadChannelWithCache(channelId) {
  const btn = document.getElementById('btn-cache');
  btn.disabled = true;
  clearOutput('output-cache');

  try {
    const start = performance.now();
    const cached = metricsCache.get(channelId);
    const now = Date.now();

    if (cached && now - cached.timestamp < CACHE_TTL_MS) {
      const elapsed = Math.round(performance.now() - start);
      const ttlLeft = Math.ceil((CACHE_TTL_MS - (now - cached.timestamp)) / 1000);
      logMessage('output-cache', `[КЭШ HIT за ${elapsed} мс] Канал: ${cached.data.name}, ROI: ${cached.data.roi}% (осталось жизни кэша: ${ttlLeft} с)`);
      return;
    }

    logMessage('output-cache', 'Кэш пуст или устарел (MISS). Выполняется сетевой запрос...');
    const data = await fetchChannelMetrics(channelId, 700);
    metricsCache.set(channelId, { data, timestamp: Date.now() });
    const elapsed = Math.round(performance.now() - start);
    logMessage('output-cache', `[СЕТЬ за ${elapsed} мс] Загружено: ${data.name}, бюджет ${data.budget} ₽, выручка ${data.revenue} ₽. Сохранено в Map.`);
  } catch (error) {
    logMessage('output-cache', `Ошибка загрузки: ${error.message}`, 'error');
  } finally {
    btn.disabled = false;
  }
}

/**
 * 3. замер разницы между последовательным await и параллельным Promise.all
 */
async function compareSequentialAndParallel() {
  const btn = document.getElementById('btn-compare');
  btn.disabled = true;
  clearOutput('output-compare');

  try {
    logMessage('output-compare', '1) Запуск 3 запросов последовательно через await...');
    const seqStart = performance.now();
    const c1 = await fetchChannelMetrics(1, 500);
    const c2 = await fetchChannelMetrics(2, 500);
    const c3 = await fetchChannelMetrics(3, 500);
    const seqTime = Math.round(performance.now() - seqStart);
    logMessage('output-compare', `Последовательно завершено за ${seqTime} мс (каждый запрос ждал предыдущий).`);

    logMessage('output-compare', '2) Запуск тех же 3 запросов параллельно через Promise.all...');
    const parStart = performance.now();
    const results = await Promise.all([
      fetchChannelMetrics(1, 500),
      fetchChannelMetrics(2, 500),
      fetchChannelMetrics(3, 500)
    ]);
    const parTime = Math.round(performance.now() - parStart);
    const totalRevenue = results.reduce((sum, item) => sum + item.revenue, 0);
    logMessage('output-compare', `Параллельно (Promise.all) завершено за ${parTime} мс! Общая выручка: ${totalRevenue.toLocaleString('ru-RU')} ₽.`);
  } catch (error) {
    logMessage('output-compare', `Ошибка при выполнении: ${error.message}`, 'error');
  } finally {
    btn.disabled = false;
  }
}

/**
 * 4. ограничивает время выполнения промиса с помощью Promise.race
 * @param {Promise<any>} promise исходный промис
 * @param {number} timeoutMs лимит времени в миллисекундах
 * @returns {Promise<any>} результат самого быстрого промиса
 */
function withTimeout(promise, timeoutMs) {
  const timeoutPromise = new Promise((_, reject) => {
    setTimeout(() => {
      reject(new Error(`Превышен таймаут ожидания (${timeoutMs} мс)`));
    }, timeoutMs);
  });
  return Promise.race([promise, timeoutPromise]);
}

/**
 * 5. выполняет асинхронную операцию с повторными попытками и экспоненциальной задержкой
 * @param {Function} taskFn функция, возвращающая промис
 * @param {number} maxRetries максимальное число повторов
 * @param {number} baseDelay начальная задержка в мс
 * @returns {Promise<any>} результат успешной попытки
 */
async function fetchWithRetry(taskFn, maxRetries = 3, baseDelay = 300) {
  let attempt = 0;
  while (attempt <= maxRetries) {
    try {
      return await taskFn(attempt);
    } catch (error) {
      if (attempt === maxRetries || isOffline()) {
        throw error;
      }
      const waitMs = baseDelay * Math.pow(2, attempt);
      logMessage('output-settled', `Попытка #${attempt + 1} не удалась (${error.message}). Повтор через ${waitMs} мс...`, 'warning');
      await new Promise((res) => setTimeout(res, waitMs));
      attempt += 1;
    }
  }
}

/**
 * сравнение Promise.all и Promise.allSettled для мягкой деградации интерфейса
 */
async function compareAllAndAllSettled() {
  const btn = document.getElementById('btn-settled');
  btn.disabled = true;
  clearOutput('output-settled');

  const requests = () => [
    fetchChannelMetrics(1, 400),
    fetchChannelMetrics(999, 400),
    fetchChannelMetrics(3, 400)
  ];

  /* сначала проверяем Promise.all (падает целиком при одной ошибке) */
  try {
    await Promise.all(requests());
  } catch (error) {
    logMessage('output-settled', `[Promise.all] Отклонён полностью из-за одной ошибки: ${error.message}`, 'warning');
  }

  /* теперь используем Promise.allSettled для мягкой деградации */
  logMessage('output-settled', '[Promise.allSettled] Загрузка всех источников независимо от сбоев...');
  const settledResults = await Promise.allSettled(requests());

  settledResults.forEach((res, idx) => {
    if (res.status === 'fulfilled') {
      logMessage('output-settled', `Источник #${idx + 1} [OK]: ${res.value.name} — выручка ${res.value.revenue} ₽`);
    } else {
      logMessage('output-settled', `Источник #${idx + 1} [ДЕГРАДАЦИЯ]: данные недоступны (${res.reason.message})`);
    }
  });

  btn.disabled = false;
}

/* привязка обработчиков событий к кнопкам интерфейса */
document.getElementById('btn-chain-ok').addEventListener('click', () => runPromiseChain(1));
document.getElementById('btn-chain-err').addEventListener('click', () => runPromiseChain(-1));

document.getElementById('btn-cache').addEventListener('click', () => loadChannelWithCache(1));
document.getElementById('btn-cache-clear').addEventListener('click', () => {
  metricsCache.clear();
  clearOutput('output-cache');
  logMessage('output-cache', 'Кэш Map успешно очищен.');
});

document.getElementById('btn-compare').addEventListener('click', compareSequentialAndParallel);

document.getElementById('btn-race').addEventListener('click', async () => {
  const btn = document.getElementById('btn-race');
  btn.disabled = true;
  clearOutput('output-race');
  logMessage('output-race', 'Запуск Promise.race: лимит 400 мс, задержка сервера 900 мс...');
  try {
    const data = await withTimeout(fetchChannelMetrics(2, 900), 400);
    logMessage('output-race', `Успех: ${data.name}`);
  } catch (error) {
    logMessage('output-race', `Сработал Promise.race: ${error.message}`, 'error');
  } finally {
    btn.disabled = false;
  }
});

document.getElementById('btn-abort-start').addEventListener('click', async () => {
  const btnStart = document.getElementById('btn-abort-start');
  const btnCancel = document.getElementById('btn-abort-cancel');
  btnStart.disabled = true;
  btnCancel.disabled = false;
  clearOutput('output-race');

  activeAbortController = new AbortController();
  logMessage('output-race', 'Запущен долгий запрос (2000 мс). Нажмите «Отменить запрос» для прерывания...');

  try {
    const data = await fetchChannelMetrics(3, 2000, activeAbortController.signal);
    logMessage('output-race', `Отчёт успешно сформирован: ${data.name} (${data.revenue} ₽)`);
  } catch (error) {
    logMessage('output-race', `Запрос прерван: ${error.message}`, 'error');
  } finally {
    btnStart.disabled = false;
    btnCancel.disabled = true;
    activeAbortController = null;
  }
});

document.getElementById('btn-abort-cancel').addEventListener('click', () => {
  if (activeAbortController) {
    activeAbortController.abort();
  }
});

document.getElementById('btn-retry').addEventListener('click', async () => {
  const btn = document.getElementById('btn-retry');
  btn.disabled = true;
  clearOutput('output-settled');
  logMessage('output-settled', 'Запрос к нестабильному шлюзу (первые 2 попытки завершатся ошибкой)...');

  let flakyCounter = 0;
  try {
    const data = await fetchWithRetry(async () => {
      flakyCounter += 1;
      if (flakyCounter < 3) {
        throw new Error('Временный сбой шлюза 502 Bad Gateway');
      }
      return fetchChannelMetrics(2, 300);
    }, 3, 300);
    logMessage('output-settled', `Успешно получено с попытки #${flakyCounter}: ${data.name}, ROI = ${data.roi}%`);
  } catch (error) {
    logMessage('output-settled', `Все попытки исчерпаны: ${error.message}`, 'error');
  } finally {
    btn.disabled = false;
  }
});

document.getElementById('btn-settled').addEventListener('click', compareAllAndAllSettled);
