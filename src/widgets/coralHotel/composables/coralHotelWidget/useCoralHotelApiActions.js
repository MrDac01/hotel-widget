import { CoralHotelApiService } from '../../services/CoralHotelApiService'
import { mapPriceSearchResponseToHotels } from '../../services/CoralHotelApiMapper'

export function useCoralHotelApiActions(apiService = new CoralHotelApiService()) {

  async function requestArrivalLocationsByHotelNames(hotelNames) {
    return apiService.listArrivalLocationsByHotelNames(hotelNames)
  }

  async function requestPriceSearchList({ arrivalLocations, beginDates, nights, passengers }) {
    return apiService.searchPriceList({
      arrivalLocations,
      beginDates,
      nights,
      passengers,
    })
  }

  function mapPriceSearchToHotels(response) {
    return mapPriceSearchResponseToHotels(response)
  }

  return {
    requestArrivalLocationsByHotelNames,
    requestPriceSearchList,
    mapPriceSearchToHotels,
  }
}

