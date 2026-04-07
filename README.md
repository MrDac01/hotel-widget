# widget-vue

Локальный demo-режим для проверки виджета отелей без `coral.ru/monkey`.

## Запуск локально

```bash
npm install
npm run dev
```

После запуска откройте адрес из Vite, обычно это:

```bash
http://localhost:5173/
```

## Сборка userscript-версии

```bash
npm run build:monkey
```

## Что изменилось

- `npm run dev` открывает локальную demo-страницу.
- Виджет больше не зависит от Coral-страницы для базовой проверки.
- Userscript-режим остался отдельной командой `build:monkey`.

## Режимы виджета

- `client` + `mock` (по умолчанию): `http://localhost:5173/`
- `manager`: `http://localhost:5173/?mode=manager`
- `client` + `api`: `http://localhost:5173/?source=api`

В `manager` режиме включена валидация:

- минимум 1 отель,
- минимум 1 дата в формате `YYYY-MM-DD`,
- `nights` только в диапазоне `1..30`.

## CMS JSON на странице

Userscript читает JSON из:

- `script#coral-hotel-widget-config[type="application/json"]`
- `script[data-coral-hotel-widget-config][type="application/json"]`

Пример:

```html
<script id="coral-hotel-widget-config" type="application/json">
{
  "mode": "client",
  "dataSource": "api",
  "cmsConfig": {
	"hotelNames": ["EFTALIA BLUE", "RIXOS PREMIUM"],
	"beginDates": ["2026-05-10", "2026-05-11"],
	"nights": 7,
	"passengers": [
	  { "passengerType": 0, "age": 20 },
	  { "passengerType": 0, "age": 20 }
	]
  }
}
</script>
```

