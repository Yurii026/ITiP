# Лабораторная работа № 6. CSS Grid Layout

## 1. Титульная информация
* **Учебное заведение:** ФГАОУ ВО «Северо-Кавказский федеральный университет» (СКФУ), Институт информационных технологий и кибербезопасности, Центр образовательных программ уровня ТОП ИТ, Кафедра программной инженерии
* **Дисциплина:** Информационные технологии и программирование
* **Номер и тема лабораторной работы:** Лабораторная работа № 6. CSS Grid Layout
* **Выполнил:** студент группы ПИЖ-б-о-26-1 Ташулин Юрий Вячеславович
* **Проверила:** К.ф.-м.н. Новикова Е.Н.
* **Вариант:** Вариант 14 (Продвинутый уровень) — Панель сквозной маркетинговой аналитики: каналы, бюджет, конверсия, ROI
* **Город и год:** г. Ставрополь, 2026 г.

---

## 2. Цель работы
Освоить построение двумерных макетов веб-страниц средствами CSS Grid Layout, изучить синтаксис и свойства грид-контейнера (`display: grid`, `grid-template-columns`, `grid-template-rows`, `grid-template-areas`, `gap`, `justify-content`, `align-content`) и грид-элементов (`grid-column`, `grid-row`, `grid-area`, `justify-self`, `align-self`), научиться применять функции `repeat()`, `minmax()`, `fit-content()` и параметры `auto-fill`/`auto-fit` для создания адаптивных сеток, а также реализовать область именованных линий и именованных областей (`grid-template-areas`). Научиться сочетать Grid с изученным ранее Flexbox для вложенной разметки. Закрепить навыки оформления кода в соответствии со стилевыми стандартами, работы с инструментами разработчика (Grid Inspector) и размещения проекта в удалённом репозитории (GitVerse, GitFlic, GitHub).

---

## 3. Задание (Вариант 14, продвинутый уровень)
Создать полноценный интерфейс аналитической панели для предметной области **«Панель сквозной маркетинговой аналитики: каналы, бюджет, конверсия, ROI»** на CSS Grid:
* Каркас из 8 именованных областей через `grid-template-areas` и собственные именованные линии (`[sidebar-start]`, `[content-start]`, `[mid-line]`, `[summary-start]`, `[grid-end]`).
* Плотная упаковка виджетов разного размера с помощью `grid-auto-flow: dense` и виджетов-«кирпичей» через `grid-column: span 2` и `grid-row: span 2`.
* Адаптивные сетки с функциями `repeat()`, `minmax(160px, 1fr)`, `minmax(min-content, max-content)` и `fit-content(180px)`.
* Сочетание CSS Grid для макро-каркаса и Flexbox для внутреннего выравнивания компонентов.

---

## 4. Архитектура сетки и обоснование выбора Grid и Flexbox

### Схема треков и именованных линий каркаса `.dash`
Сетка главного контейнера состоит из **4 столбцов** и **5 строк**:
* **Столбцы:** `[sidebar-start] var(--sidebar-width) [content-start] minmax(160px, 1fr) [mid-line] minmax(160px, 1fr) [summary-start] minmax(min-content, max-content) [grid-end]`.
  * Первый трек фиксирован (`240px`) для навигации.
  * Второй и третий треки делят основную рабочую зону пополам (`minmax(160px, 1fr)`), позволяя разместить рядом два нижних блока (`budget` и `events`).
  * Четвёртый трек автоматически подстраивается под ширину сводки (`minmax(min-content, max-content)`).
* **Строки:** `[header-start] auto [kpi-start] auto [widgets-start] 1fr [bottom-start] auto [footer-start] auto [grid-end]`.

### Карта именованных областей (`grid-template-areas`)
```text
"header  header  header  header"
"sidebar kpi     kpi     summary"
"sidebar widgets widgets summary"
"sidebar budget  events  summary"
"footer  footer  footer  footer"
```

### Обоснование сочетания Grid и Flexbox

| Блок / компонент | Использованная технология | Обоснование выбора |
| :--- | :--- | :--- |
| `.dash` (главный каркас) | **CSS Grid** | Двумерная раскладка: одновременное управление 4 колонками и 5 строками через `grid-template-areas` |
| `.kpi-grid` (карточки метрик) | **CSS Grid** | Автоматическое построение колонок через `repeat(auto-fit, minmax(160px, 1fr))` без медиазапросов |
| `.widget-grid` (аналитика каналов) | **CSS Grid** | Двумерная плотная упаковка (`grid-auto-flow: dense`) разноразмерных блоков (`span 2`) |
| `.summary-list__item` (строка сводки) | **CSS Grid** | Точное выравнивание колонок ключа и значения (`min-content max-content`) |
| `.dash__header` и `.widget__top` | **Flexbox** | Одномерное распределение заголовка слева и статусного бейджа справа (`justify-content: space-between`) |
| `.kpi-card` и `.dash-nav` | **Flexbox** | Вертикальное выравнивание содержимого внутри карточки и навигации (`flex-direction: column`) |

---

## 5. Реализация: фрагменты кода и таблица свойств Grid

### Фрагмент HTML-разметки каркаса (`index.html`)
```html
<div class="dash">
  <header class="dash__header">...</header>
  <aside class="dash__sidebar">...</aside>
  <section class="dash__kpi" id="kpi">
    <div class="kpi-grid">
      <article class="kpi-card">...</article>
    </div>
  </section>
  <section class="dash__widgets" id="widgets">
    <div class="widget-grid">
      <article class="widget widget--wide">...</article>
      <article class="widget widget--tall">...</article>
    </div>
  </section>
  <aside class="dash__summary">...</aside>
  <section class="dash__budget" id="funnel">...</section>
  <section class="dash__events" id="events">...</section>
  <footer class="dash__footer">...</footer>
</div>
```

### Фрагмент CSS-сетки (`css/styles.css`)
```css
:root {
  --gap-main: 14px;
  --sidebar-width: 240px;
}

.dash {
  display: grid;
  grid-template-columns:
    [sidebar-start] var(--sidebar-width)
    [content-start] minmax(160px, 1fr)
    [mid-line] minmax(160px, 1fr)
    [summary-start] minmax(min-content, max-content)
    [grid-end];
  grid-template-areas:
    "header  header  header  header"
    "sidebar kpi     kpi     summary"
    "sidebar widgets widgets summary"
    "sidebar budget  events  summary"
    "footer  footer  footer  footer";
  gap: var(--gap-main);
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: var(--gap-inner);
}

.widget-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  grid-auto-flow: dense;
  gap: var(--gap-inner);
}
```

### Таблица использованных свойств и функций CSS Grid

| Свойство / функция | Значение | Селектор | Назначение |
| :--- | :--- | :--- | :--- |
| `display` | `grid` | `.dash`, `.kpi-grid`, `.widget-grid`, `.fit-box` | Активация двумерной сетки Grid |
| `grid-template-columns` | именованные линии, `fr`, `minmax()` | `.dash`, `.kpi-grid`, `.summary-list__item` | Определение ширины столбцов сетки |
| `grid-template-rows` | именованные линии, `auto`, `1fr` | `.dash` | Определение высоты строк каркаса |
| `grid-template-areas` | карта из 8 областей | `.dash` | Визуальное распределение областей интерфейса |
| `grid-area` | `header`, `sidebar`, `kpi`, `widgets`, `summary`, `budget`, `events`, `footer` | `.dash__*` | Привязка элементов к областям карты |
| `grid-column` | `span 2` | `.widget--wide` | Растягивание виджета-«кирпича» на 2 столбца |
| `grid-row` | `span 2` | `.widget--tall` | Растягивание высокого виджета на 2 строки |
| `grid-auto-flow` | `dense` | `.widget-grid` | Автоматическое заполнение пустых ячеек сетки |
| `repeat()` | `auto-fit` | `.kpi-grid`, `.widget-grid` | Автоматическая генерация адаптивных колонок |
| `minmax()` | `minmax(160px, 1fr)`, `minmax(min-content, max-content)` | `.dash`, `.kpi-grid` | Задание границ масштабирования треков |
| `fit-content()` | `fit-content(180px)` | `.fit-box` | Ограничение ширины ячейки по контенту до 180px |

---

## 6. Скриншоты результата и Grid Inspector

### Общий вид страницы с включённым Grid Inspector
В инструментах разработчика (`F12 -> Elements -> кнопка grid` у `.dash`) отображены линии сетки, номера линий и границы именованных областей (`header`, `sidebar`, `kpi`, `widgets`, `summary`, `budget`, `events`, `footer`).

![Общий вид страницы и Grid Inspector](img/grid-inspector.png)

---

## 7. Результаты эксперимента `auto-fit` / `auto-fill`
Для проверки поведения функций `auto-fit` и `auto-fill` в блоке `.kpi-grid` были временно оставлены **2 карточки KPI** из четырёх:
1. **При `grid-template-columns: repeat(auto-fit, minmax(160px, 1fr))`:** браузер схлопнул пустые треки справа до нулевой ширины и растянул две оставшиеся карточки равномерно на всю ширину контейнера (по 50% каждая).
2. **При `grid-template-columns: repeat(auto-fill, minmax(160px, 1fr))`:** браузер сохранил пустые зарезервированные колонки справа, а две карточки сохранили минимальную ширину и прижались к левому краю.

![Эксперимент с auto-fit (2 карточки растянуты)](img/auto-fit.png)

![Эксперимент с auto-fill (справа остаются пустые треки)](img/auto-fill.png)

---

## 8. Соблюдение стилевых стандартов
* **Структура проекта:** `lab5-css-grid/index.html`, `lab5-css-grid/css/styles.css`, `lab5-css-grid/README.md`, `lab5-css-grid/img/`.
* **CSS-переменные:** все повторяющиеся размеры отступов (`--gap-main`, `--gap-inner`), ширина сайдбара (`--sidebar-width`) и цветовая палитра вынесены в `:root`.
* **Методология БЭМ:** классы оформлены в `kebab-case` по схеме `блок__элемент--модификатор` (`.dash__header`, `.kpi-card--alert`, `.widget--wide`).
* **Форматирование:** одно объявление на строку, пробел после двоеточия, логические комментарии перед каждым разделом стилей.

---

## 9. Вывод
Освоили построение двумерных макетов веб-страниц средствами CSS Grid Layout, применили именованные области (`grid-template-areas`), собственные именованные линии, плотную упаковку виджетов (`grid-auto-flow: dense`, `span 2`) и функции `repeat()`, `minmax()`, `fit-content()`. На практике проверили различие между `auto-fit` и `auto-fill` в Grid Inspector, а также эффективно объединили CSS Grid для макро-каркаса с Flexbox для внутреннего выравнивания компонентов.

---

## Приложение. Ответы на контрольные вопросы
1. **Отличие CSS Grid от Flexbox:** Grid — двумерная система (управляет одновременно строками и столбцами, подходит для каркаса страницы и сложных сеток), а Flexbox — одномерная (работает вдоль одной оси, применяется внутри отдельных компонентов).
2. **Элементы сеточной модели:** линия (`grid line` — разделительная черта, нумеруется с `1` с начала и с `-1` с конца), трек (`track` — строка или столбец между двумя линиями), ячейка (`cell` — пересечение строки и столбца), область (`area` — прямоугольное объединение ячеек).
3. **`grid-column: 2 / 4` и `grid-column: 2 / span 2`:** обе записи заставляют элемент занять 2 столбца начиная со 2-й линии, но `2 / 4` привязана к конкретной конечной линии `4`, а `2 / span 2` задаёт протяжённость в 2 трека независимо от номера конечной линии.
4. **Свойства грид-контейнера:** `grid-template-columns`, `grid-template-rows`, `grid-template-areas`, `gap`, `justify-items`/`align-items` (выравнивают содержимое внутри каждой ячейки), `justify-content`/`align-content` (выравнивают всю сетку целиком внутри контейнера, если треки меньше его размеров).
5. **Единица `fr`:** доля свободного пространства контейнера. `1fr` рассчитывается как `minmax(auto, 1fr)` после вычитания фиксированных треков и промежутков `gap`.
6. **Функция `minmax(min, max)`:** задаёт минимальный и максимальный предел размера трека. Пример адаптивной сетки: `grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));`.
7. **Разница `auto-fill` и `auto-fit`:** когда карточек меньше, чем помещается в ряд, `auto-fit` схлопывает пустые колонки и растягивает карточки на всю ширину, а `auto-fill` оставляет пустые треки справа.
8. **Макет через `grid-template-areas`:** строки сетки описываются строками в кавычках с именами областей. Область обязана быть прямоугольной (не Г-образной), иначе браузер проигнорирует правило.
9. **Именованные линии:** имена в квадратных скобках (`[sidebar-start]`) позволяют привязывать элементы к логическим границам макета без ручного подсчёта номеров линий при изменении числа колонок.
10. **`grid-auto-flow: dense`:** включает алгоритм плотной упаковки, при котором мелкие элементы автоматически заполняют пустые «дыры», возникшие перед крупными элементами (`span 2`).
11. **Проверка через Grid Inspector:** в DevTools (`F12 -> Elements`) нажать бейдж `grid` рядом с контейнером и во вкладке **Layout** включить отображение номеров линий и имён областей.
12. **Стилевые стандарты и подсветка кода:** одно объявление на строку, пробел после двоеточия, БЭМ-именование, переменные в `:root`, а в отчёте код оформляется в блоках с указанием языка (`html`, `css`) для синтаксической подсветки.
