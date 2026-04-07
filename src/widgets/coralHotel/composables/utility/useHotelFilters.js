import { reactive } from 'vue'
import { createHotelFilters } from '../../../../domain/hotel/hotelModel'

export function useHotelFilters() {
  const filters = reactive(createHotelFilters())

  function selectCountry(countryId) {
    filters.countryId = countryId
    filters.page = 1
  }

  function onDepartureChange(event) {
    filters.departureCity = event.target.value
    filters.page = 1
  }

  return {
    filters,
    selectCountry,
    onDepartureChange,
  }
}

