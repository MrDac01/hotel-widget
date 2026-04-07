import { computed } from 'vue'
import { HotelCollection } from '../../../../domain/hotel/hotelModel'
import { formatPrice } from '../utility/formatPrice'
import { mapHotelsToRows } from '../utility/mapHotelToRow'

export function useCoralHotelDerivedState({ hotels, filters, pageSize, modeManager }) {
  const hotelCollection = computed(() => HotelCollection.from(hotels.value))

  const filteredHotels = computed(() => {
    return hotelCollection.value.applyQuery(filters).sortByPrice()
  })

  const departureCities = computed(() => {
    return hotelCollection.value.getDepartureCities()
  })

  const totalPages = computed(() => {
    return Math.max(1, Math.ceil(filteredHotels.value.length / pageSize.value))
  })

  const pagedHotels = computed(() => {
    return filteredHotels.value.paginate(filters.page, pageSize.value)
  })

  const pagedHotelRows = computed(() => {
    return mapHotelsToRows(pagedHotels.value, modeManager, formatPrice)
  })

  return {
    departureCities,
    totalPages,
    pagedHotelRows,
  }
}

