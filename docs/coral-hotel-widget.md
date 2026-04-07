# Coral Hotel Widget: архитектура и поток данных

## 1) Зачем нужен этот документ

Документ описывает, как сейчас устроен виджет, откуда приходят данные, как они превращаются в строки таблицы, и как текущая реализация будет развиваться до полноценной API-интеграции.

Цель: чтобы любой разработчик мог быстро понять:
- где точка входа,
- где состояние,
- где бизнес-правила,
- где API,
- куда добавлять следующий функционал.

---

## 2) Текущая структура проекта (ключевые папки)

- `src/domain/hotel`
  - `hotelModel.js` — доменные сущности (`Hotel`, `HotelCollection`) и базовые фильтры.
  - `mockHotels.js` — генератор мок-данных.

- `src/widgets/coralHotel`
  - `CoralHotelWidget.vue` — только отображение таблицы и фильтров, без тяжелой логики.
  - `entry/` — точки монтирования виджета (`demo`/`monkey` сценарии).
  - `composables/` — оркестрация и модульная логика состояния.
  - `services/` — сервисные классы (`HotelModeManager`, `CoralHotelApiService`).

- `src/demo/main.js`
  - локальный запуск виджета на `localhost`.

---

## 3) Точки входа: откуда стартует виджет

### 3.1 Локальный demo режим

1. `index.html` подключает `src/demo/main.js`.
2. `src/demo/main.js`:
   - создает/находит root,
   - вызывает `mountCoralHotelWidget(...)` из `src/widgets/coralHotel/entry/mountCoralHotelWidget.js`.
3. Vue монтирует `src/widgets/coralHotel/CoralHotelWidget.vue`.

### 3.2 Tampermonkey (monkey) режим

1. `vite.config.js` в режиме `monkey` использует entry:
   - `src/widgets/coralHotel/entry/monkeyEntry.js`.
2. `monkeyEntry.js` вызывает `startCoralHotelWidgetVueWhenReady()`.
3. `startCoralHotelWidgetVueWhenReady()`:
   - ищет место на странице Coral,
   - вставляет root,
   - монтирует Vue-виджет.

---

## 4) Откуда сейчас берутся данные

Сейчас данные идут из mock-генератора:

1. `useCoralHotelWidget(...)` подключает `useCoralHotelWidgetInit(...)`.
2. `useCoralHotelWidgetInit(...)` (`src/widgets/coralHotel/composables/coralHotelWidget/useCoralHotelWidgetInit.js`) на `onMounted` вызывает:
   - `generateMockHotels(totalCount)` из `src/domain/hotel/mockHotels.js`.
3. Полученный список попадает в реактивный `hotels`.

Итог: API не обязателен для текущего рендера таблицы — UI стабильно работает на моках.

---

## 5) Полный поток данных до таблицы

Ниже фактическая цепочка данных в рантайме:

1. Источник данных:
   - `hotels` (реактивный список отелей).

2. Фильтры:
   - `filters` создается в `useHotelFilters()`.
   - поля: `countryId`, `departureCity`, `page`.

3. Производные вычисления:
   - `useCoralHotelDerivedState(...)`:
     - `HotelCollection.from(hotels)`
     - `applyQuery(filters)`
     - `sortByPrice()`
     - `paginate(page, pageSize)`
     - `mapHotelsToRows(...)`

4. Режим цены по отелю:
   - `HotelModeManager` хранит `modeById` (`flight`/`only`).
   - `mapHotelToRow(...)` формирует `priceLabel`, `isOnlyMode`, `showDepartureInfo`.

5. Отрисовка:
   - `CoralHotelWidget.vue` получает `pagedHotelRows` и просто рендерит.

---

## 6) За что отвечает каждая ключевая функция

## 6.1 Домен

### `src/domain/hotel/hotelModel.js`

- `Hotel`
  - нормализует данные одного отеля,
  - `getPrice(mode)` возвращает цену в нужном режиме,
  - `cashbackLabel` дает формат для UI.

- `HotelCollection`
  - `applyQuery(query)` — фильтрация по стране/городу вылета,
  - `sortByPrice(mode)` — сортировка,
  - `paginate(page, pageSize)` — нарезка страницы,
  - `getDepartureCities()` — список городов для селекта.

- `createHotelFilters()`
  - создает стартовое состояние фильтров.

### `src/domain/hotel/mockHotels.js`

- `generateMockHotels(totalCount)`
  - генерирует тестовый набор отелей, совместимый с доменной моделью `Hotel`.

## 6.2 ViewModel / composables

### `src/widgets/coralHotel/composables/useCoralHotelWidget.js`

Главный оркестратор фичи:
- собирает под-composable,
- связывает их между собой,
- отдает единый контракт для `CoralHotelWidget.vue`.

### `src/widgets/coralHotel/composables/utility/useHotelFilters.js`

- `filters`
- `selectCountry(...)`
- `onDepartureChange(...)`

### `src/widgets/coralHotel/composables/utility/useHotelPagination.js`

- `visiblePages`
- `setPage(...)`
- `prevPage()` / `nextPage()`
- watcher, который не дает выйти за пределы `totalPages`.

### `src/widgets/coralHotel/composables/utility/mapHotelToRow.js`

- `mapHotelToRow(...)` / `mapHotelsToRows(...)`
- превращает доменный объект `Hotel` в удобный объект строки таблицы.

### `src/widgets/coralHotel/composables/coralHotelWidget/useCoralHotelDerivedState.js`

- считает производные данные из `hotels + filters + pageSize + modeManager`:
  - `departureCities`,
  - `totalPages`,
  - `pagedHotelRows`.

### `src/widgets/coralHotel/composables/coralHotelWidget/useDepartureCitySync.js`

- синхронизирует выбранный город вылета с доступным списком городов.

### `src/widgets/coralHotel/composables/coralHotelWidget/useHotelSelectionModeActions.js`

- `setHotelMode(...)`
- `chooseHotelByRow(...)`

### `src/widgets/coralHotel/composables/coralHotelWidget/useCoralHotelWidgetInit.js`

- инициализация мок-данных,
- первичная инициализация режимов цен,
- выбор начального `departureCity`.

## 6.3 Services

### `src/widgets/coralHotel/services/HotelModeManager.js`

- хранит и управляет режимом отображения цены для каждого отеля (`flight` / `only`).

### `src/widgets/coralHotel/services/CoralHotelApiService.js`

- HTTP слой для будущих запросов:
  - `listArrivalLocationsByName(...)`
  - `listArrivalLocationsByHotelNames(...)`
  - `searchPriceList(...)`

---

## 7) Как заложен будущий API-пайплайн

В `useCoralHotelWidget` уже доступны два метода:

1. `requestArrivalLocationsByHotelNames(hotelNames)`
   - шаг 1: отправить набор имен отелей в `ListArrivalLocations`.

2. `requestPriceSearchList({ arrivalLocations, beginDates, nights, passengers })`
   - шаг 2: собрать «мега payload» и отправить в `PriceSearchList`.

Сейчас эти методы подключены, но UI по умолчанию работает на мок-данных. Это сделано намеренно: виджет можно безопасно дорабатывать без зависимости от доступности API.

---

## 8) Что будет разрабатываться дальше

Рекомендуемый порядок развития:

1. Добавить переключатель источника данных: `mock | api`.
2. Реализовать полноценный сценарий в `useCoralHotelWidget`:
   - получить `arrivalLocations` по именам,
   - сделать `PriceSearchList`,
   - преобразовать ответ в `Hotel[]`.
3. Добавить обработку ошибок API и состояния загрузки.
4. Добавить unit-тесты на:
   - `HotelCollection.applyQuery/sortByPrice/paginate`,
   - `mapHotelToRow`,
   - `CoralHotelApiService` (с mocked fetch).
5. При необходимости добавить типизацию API DTO (TS или JSDoc типы).

---

## 9) Почему текущая архитектура удобна

- SRP: каждая функция/файл отвечает за одну зону.
- Легко тестировать: форматтеры/мапперы/пагинация изолированы.
- Легко заменить источник данных: UI не зависит напрямую от конкретного API.
- Упрощенная поддержка: изменения в API не требуют переписывать шаблон компонента.

---

## 10) Новые режимы: manager и client

Теперь виджет поддерживает runtime-конфиг:

- `mode: "manager" | "client"`
- `dataSource: "mock" | "api"`
- `cmsConfig` — параметры для API-запросов.

### 10.1 Что делает manager

- В `manager` режиме показывается форма генерации JSON.
- На выходе получается готовый JSON-конфиг для вставки в CMS.
- В этом режиме отели не загружаются и таблица не рендерится.

### 10.2 Что делает client

- В `client` режиме рендерится таблица отелей.
- Если `dataSource: "mock"` — берутся локальные mock-данные.
- Если `dataSource: "api"` — запускается двухшаговый API-пайплайн:
  1. `ListArrivalLocations` по списку названий отелей.
  2. `PriceSearchList` по найденным `arrivalLocations`.

При ошибке API включается fallback на mock-данные, чтобы виджет оставался рабочим.

### 10.3 Как userscript получает конфиг из CMS

В `monkey` режиме скрипт ищет JSON на странице в одном из `script[type="application/json"]`:

- `#coral-hotel-widget-config`
- `[data-coral-hotel-widget-config]`
- `[data-coral-hotel-widget]`

После чтения JSON конфиг валидируется и передается в Vue как `runtimeConfig`.

