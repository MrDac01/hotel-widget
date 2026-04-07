import { watch } from 'vue'

export function useDepartureCitySync(departureCities, filters, setPage) {
  watch(
    departureCities,
    (cities) => {
      if (!cities.length) {
        filters.departureCity = ''
        return
      }

      if (!cities.includes(filters.departureCity)) {
        filters.departureCity = cities[0]
        setPage(1)
      }
    },
    { immediate: true }
  )
}

