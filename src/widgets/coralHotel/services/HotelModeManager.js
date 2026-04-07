export class HotelModeManager {
  constructor(modeById) {
    this.modeById = modeById;
  }

  init(hotels) {
    for (const h of hotels) {
      if (!this.modeById[h.id]) {
        this.modeById[h.id] = 'flight';
      }
    }
  }

  setMode(hotelId, mode) {
    this.modeById[hotelId] = mode === 'only' ? 'only' : 'flight';
  }

  getMode(hotelId) {
    return this.modeById[hotelId] || 'flight';
  }

  getPrice(hotel) {
    const mode = this.getMode(hotel.id);
    return mode === 'only' ? hotel.hotelOnlyPrice : hotel.totalPrice;
  }
}

