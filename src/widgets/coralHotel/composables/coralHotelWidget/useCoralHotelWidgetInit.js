import { onMounted } from 'vue'
import { generateMockHotels } from '../../../../domain/hotel/mockHotels'

function toArray(value) {
  return Array.isArray(value) ? value : []
}

export function useCoralHotelWidgetInit({
  props,
  hotels,
  modeManager,
  filters,
  departureCities,
  runtimeConfig,
  requestArrivalLocationsByHotelNames,
  requestPriceSearchList,
  mapPriceSearchToHotels,
  isLoading,
  errorText,
}) {
  onMounted(async () => {
    if (runtimeConfig.mode === 'manager') {
      return
    }

    isLoading.value = true
    errorText.value = ''

    try {
      if (runtimeConfig.dataSource === 'api') {
        const cmsConfig = runtimeConfig.cmsConfig || {}
        const hotelNames = toArray(cmsConfig.hotelNames)

        const arrivalLocations = await requestArrivalLocationsByHotelNames(hotelNames)
        const response = await requestPriceSearchList({
          arrivalLocations,
          beginDates: toArray(cmsConfig.beginDates),
          nights: Number(cmsConfig.nights || 7),
          passengers: toArray(cmsConfig.passengers),
        })

        hotels.value = mapPriceSearchToHotels(response)
      }

      if (runtimeConfig.dataSource !== 'api' || hotels.value.length === 0) {
        hotels.value = generateMockHotels(props.totalCount)
      }
    } catch (error) {
      errorText.value = 'Не удалось загрузить данные из API, показаны mock-данные.'
      hotels.value = generateMockHotels(props.totalCount)
    } finally {
      modeManager.init(hotels.value)

      if (!filters.departureCity && departureCities.value.length) {
        filters.departureCity = departureCities.value[0]
      }

      isLoading.value = false
    }
  })
}

