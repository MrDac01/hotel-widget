import { Hotel } from '../../../domain/hotel/hotelModel'

function extractItems(response) {
  if (Array.isArray(response)) {
    return response
  }

  if (Array.isArray(response?.result)) {
    return response.result
  }

  if (Array.isArray(response?.result?.items)) {
    return response.result.items
  }

  if (Array.isArray(response?.items)) {
    return response.items
  }

  return []
}

function getText(value, fallback = '') {
  return typeof value === 'string' && value.trim() ? value.trim() : fallback
}

function getNumber(value, fallback = 0) {
  const numberValue = Number(value)
  return Number.isFinite(numberValue) ? numberValue : fallback
}

function dedupeById(items) {
  const map = new Map()

  for (const item of items) {
    if (!item?.id) {
      continue
    }

    if (!map.has(item.id)) {
      map.set(item.id, item)
    }
  }

  return Array.from(map.values())
}

function resolveCountryId(rawCountryName = '', rawRegion = '') {
  const value = `${rawCountryName} ${rawRegion}`.toLowerCase()
  if (value.includes('turkey') || value.includes('турц')) {
    return 'turkey'
  }

  if (value.includes('egypt') || value.includes('егип')) {
    return 'egypt'
  }

  return 'all'
}

function mapItemToHotel(item) {
  const hotelName = getText(item.hotelName || item.name || item.title, 'Hotel')
  const region = getText(item.region || item.regionName || item.locationName || item.countryName)
  const countryName = getText(item.countryName || item.country)

  return new Hotel({
    id: getText(item.id || item.hotelId || item.productId, `api-${hotelName}-${region}`),
    hotelName,
    countryId: resolveCountryId(countryName, region),
    region,
    stars: getNumber(item.stars || item.starCount, 0),
    starsText: getText(item.starsText),
    totalPrice: getNumber(item.totalPrice || item.price || item.amount, 0),
    hotelOnlyPrice: getNumber(item.hotelOnlyPrice || item.priceWithoutFlight, getNumber(item.totalPrice || item.price, 0)),
    cashback: getNumber(item.cashback || item.cashBack, 0),
    departureCity: getText(item.departureCity || item.departure || item.city, 'Москва'),
    departureDate: getText(item.departureDate || item.beginDate || item.startDate),
    nights: getNumber(item.nights || item.nightsCount || item.duration, 0),
    mealType: getText(item.mealType || item.meal || item.boardType, 'Без питания'),
    tourType: getText(item.tourType || item.productType, 'Стандартный'),
    isRecommended: Boolean(item.isRecommended),
    isExclusive: Boolean(item.isExclusive),
    imageUrl: getText(item.imageUrl || item.image),
    url: getText(item.url || item.link),
  })
}

export function mapPriceSearchResponseToHotels(response) {
  const items = extractItems(response)
  const hotels = items.map((item) => mapItemToHotel(item))
  return dedupeById(hotels)
}

