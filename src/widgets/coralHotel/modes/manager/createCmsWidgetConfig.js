function toArray(value) {
  return Array.isArray(value) ? value : []
}

export const MIN_NIGHTS = 1
export const MAX_NIGHTS = 30

function toStringList(value) {
  return toArray(value)
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter(Boolean)
}

function toPositiveInteger(value, fallback = 7) {
  const numberValue = Number(value)
  if (!Number.isFinite(numberValue)) {
    return fallback
  }

  return Math.max(1, Math.floor(numberValue))
}

function isIsoDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }

  const [yearText, monthText, dayText] = value.split('-')
  const year = Number(yearText)
  const month = Number(monthText)
  const day = Number(dayText)

  const date = new Date(Date.UTC(year, month - 1, day))
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  )
}

function normalizePassengers(passengers) {
  const normalized = toArray(passengers)
    .filter((item) => item && typeof item === 'object')
    .map((item) => ({
      passengerType: item.passengerType === 1 ? 1 : 0,
      age: toPositiveInteger(item.age, 20),
    }))

  if (normalized.length > 0) {
    return normalized
  }

  return [
    { passengerType: 0, age: 20 },
    { passengerType: 0, age: 20 },
  ]
}

export function validateManagerCmsInput(input = {}) {
  const hotelNames = toStringList(input.hotelNames)
  const beginDates = toStringList(input.beginDates)
  const nights = toPositiveInteger(input.nights, 7)

  const errors = {
    hotelNames: [],
    beginDates: [],
    nights: [],
  }

  if (hotelNames.length === 0) {
    errors.hotelNames.push('Добавьте минимум одно название отеля.')
  }

  if (beginDates.length === 0) {
    errors.beginDates.push('Добавьте минимум одну дату заезда в формате YYYY-MM-DD.')
  }

  const invalidDates = beginDates.filter((dateText) => !isIsoDate(dateText))
  if (invalidDates.length > 0) {
    errors.beginDates.push(`Некорректные даты: ${invalidDates.join(', ')}.`)
  }

  if (nights < MIN_NIGHTS || nights > MAX_NIGHTS) {
    errors.nights.push(`Количество ночей должно быть от ${MIN_NIGHTS} до ${MAX_NIGHTS}.`)
  }

  const isValid =
    errors.hotelNames.length === 0 && errors.beginDates.length === 0 && errors.nights.length === 0

  return {
    isValid,
    errors,
    normalized: {
      hotelNames,
      beginDates,
      nights,
      passengers: normalizePassengers(input.passengers),
    },
  }
}

export function createCmsWidgetConfig(input = {}) {
  const { normalized } = validateManagerCmsInput(input)

  return {
    mode: 'client',
    dataSource: 'api',
    cmsConfig: {
      hotelNames: normalized.hotelNames,
      beginDates: normalized.beginDates,
      nights: normalized.nights,
      passengers: normalized.passengers,
    },
  }
}

