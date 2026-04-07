export function mapHotelToRow(hotel, modeManager, formatPriceFn) {
  const isOnlyMode = modeManager.getMode(hotel.id) === 'only'

  return {
    id: hotel.id,
    hotelName: hotel.hotelName,
    starsText: hotel.starsText,
    isRecommended: hotel.isRecommended,
    isExclusive: hotel.isExclusive,
    isElite: hotel.tourType === 'Элит',
    region: hotel.region,
    departureCity: hotel.departureCity,
    departureDate: hotel.departureDate,
    nights: hotel.nights,
    mealType: hotel.mealType,
    showDepartureInfo: !isOnlyMode,
    isFlightMode: !isOnlyMode,
    isOnlyMode,
    priceLabel: formatPriceFn(modeManager.getPrice(hotel)),
    cashbackLabel: hotel.cashbackLabel,
    canChoose: Boolean(hotel.url),
    sourceHotel: hotel,
  }
}

export function mapHotelsToRows(hotels, modeManager, formatPriceFn) {
  return hotels.map((hotel) => mapHotelToRow(hotel, modeManager, formatPriceFn))
}

