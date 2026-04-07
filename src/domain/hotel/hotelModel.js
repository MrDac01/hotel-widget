const COUNTRY_OPTIONS = [
  { id: 'all', label: 'Все отели' },
  { id: 'turkey', label: 'Турция' },
  { id: 'egypt', label: 'Египет' },
]

function toNumber(value, fallback = 0) {
  const numberValue = Number(value)
  return Number.isFinite(numberValue) ? numberValue : fallback
}

function toText(value, fallback = '') {
  return typeof value === 'string' && value.trim() ? value : fallback
}

function starsToText(stars) {
  const value = Math.max(0, Math.floor(toNumber(stars)))
  return '★'.repeat(value)
}

function normalizePrice(value, fallback = 0) {
  return toNumber(value, fallback)
}

export class Hotel {
  constructor(data = {}) {
    this.id = toText(data.id)
    this.hotelName = toText(data.hotelName)
    this.countryId = toText(data.countryId, 'all')
    this.region = toText(data.region)
    this.stars = toNumber(data.stars)
    this.starsText = toText(data.starsText, starsToText(this.stars))
    this.totalPrice = normalizePrice(data.totalPrice ?? data.price)
    this.hotelOnlyPrice = normalizePrice(data.hotelOnlyPrice, this.totalPrice)
    this.price = this.totalPrice
    this.cashback = normalizePrice(data.cashback)
    this.departureCity = toText(data.departureCity, 'Москва')
    this.departureDate = toText(data.departureDate)
    this.nights = toNumber(data.nights)
    this.mealType = toText(data.mealType, 'Без питания')
    this.tourType = toText(data.tourType, 'Стандартный')
    this.isRecommended = Boolean(data.isRecommended)
    this.isExclusive = Boolean(data.isExclusive)
    this.imageUrl = toText(data.imageUrl)
    this.url = toText(data.url)
  }

  static fromMock(data = {}) {
    return new Hotel({
      ...data,
      starsText: toText(data.starsText, starsToText(data.stars)),
      totalPrice: data.totalPrice ?? data.price,
      hotelOnlyPrice: data.hotelOnlyPrice ?? data.totalPrice ?? data.price,
    })
  }

  get cashbackLabel() {
    return Math.min(3000, this.cashback).toLocaleString('ru-RU')
  }

  getPrice(mode = 'flight') {
    return mode === 'only' ? this.hotelOnlyPrice : this.totalPrice
  }
}

export class HotelCollection {
  constructor(items = []) {
    this.items = items.map((item) => (item instanceof Hotel ? item : new Hotel(item)))
  }

  static from(items = []) {
    return new HotelCollection(items)
  }

  applyQuery(query = {}) {
    const { countryId = 'all', departureCity = '' } = query
    const filtered = this.items.filter((hotel) => {
      if (countryId !== 'all') {
        if (hotel.countryId !== countryId) {
          return false
        }
      }

      if (departureCity) {
        if (hotel.departureCity !== departureCity) {
          return false
        }
      }

      return true
    })

    return new HotelCollection(filtered)
  }

  sortByPrice(mode = 'flight') {
    const sorted = [...this.items].sort((left, right) => left.getPrice(mode) - right.getPrice(mode))
    return new HotelCollection(sorted)
  }

  paginate(page = 1, pageSize = 10) {
    const safePage = Math.max(1, toNumber(page, 1))
    const safePageSize = Math.max(1, toNumber(pageSize, 10))
    const startIndex = (safePage - 1) * safePageSize

    return this.items.slice(startIndex, startIndex + safePageSize)
  }

  getDepartureCities() {
    return Array.from(new Set(this.items.map((hotel) => hotel.departureCity).filter(Boolean))).sort((left, right) =>
      left.localeCompare(right, 'ru')
    )
  }
}

export function createHotelFilters() {
  return {
    countryId: 'all',
    departureCity: '',
    page: 1,
  }
}

export const HOTEL_COUNTRIES = COUNTRY_OPTIONS

