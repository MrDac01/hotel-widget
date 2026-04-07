function buildArrivalLocationsPayload(text) {
  return { text: text ?? '' }
}

function buildPriceSearchPayload({
  arrivalLocations = [],
  beginDates = [],
  nights = 0,
  passengers = [
    { passengerType: 0, age: 20 },
    { passengerType: 0, age: 20 },
  ],
  pageNumber = 1,
  sortType = 0,
  imageSizes = [4],
  reservationType = 2,
} = {}) {
  return {
    searchCriterias: {
      reservationType,
      beginDates,
      nights: [{ value: nights }],
      imageSizes,
      roomCriterias: [{ passengers }],
      arrivalLocations,
      paging: {
        pageNumber,
        pageSize: arrivalLocations.length,
        sortType,
      },
    },
  }
}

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

function deleteDublicate(items) {
  const map = new Map()

  for (const item of items) {
    if (item?.id && !map.has(item.id)) {
      map.set(item.id, item)
    }
  }

  return Array.from(map.values())
}

export class CoralHotelApiService {
  constructor({ fetchImpl = fetch, baseUrl = '' } = {}) {
    this.fetchImpl = fetchImpl
    this.baseUrl = baseUrl
  }

  resolveUrl(path) {
    if (!path) {
      return this.baseUrl
    }

    if (/^https?:\/\//.test(path)) {
      return path
    }

    if (!this.baseUrl) {
      return path
    }

    return `${this.baseUrl}${path}`
  }

  async postJson(path, payload) {
    const response = await this.fetchImpl(this.resolveUrl(path), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      throw new Error(`API error ${response.status}`)
    }

    return response.json()
  }

  async listArrivalLocationsByName(hotelName) {
    return this.postJson(
      '/endpoints/OnlyHotelProduct/ListArrivalLocations',
      buildArrivalLocationsPayload(hotelName)
    )
  }

  async listArrivalLocationsByHotelNames(hotelNames = []) {
    const responses = await Promise.all(
      hotelNames.filter(Boolean).map((hotelName) => this.listArrivalLocationsByName(hotelName))
    )

    return deleteDublicate(responses.flatMap((response) => extractItems(response)))
  }

  async searchPriceList({ arrivalLocations = [], beginDates = [], nights = 0, passengers = [] } = {}) {
    const payload = buildPriceSearchPayload({
      arrivalLocations,
      beginDates,
      nights,
      passengers,
    })

    return this.postJson('/endpoints/OnlyHotelProduct/PriceSearchList', payload)
  }
}

