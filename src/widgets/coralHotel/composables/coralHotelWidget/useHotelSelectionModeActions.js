export function useHotelSelectionModeActions(modeManager) {
  function chooseHotel(hotel) {
    if (hotel.url) {
      window.open(hotel.url, '_blank', 'noopener,noreferrer')
    }
  }

  function setHotelMode(hotelId, mode) {
    modeManager.setMode(hotelId, mode)
  }

  function chooseHotelByRow(row) {
    chooseHotel(row.sourceHotel)
  }

  return {
    setHotelMode,
    chooseHotelByRow,
  }
}

