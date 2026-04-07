import { computed, reactive, ref } from 'vue'
import { HOTEL_COUNTRIES } from '../../../domain/hotel/hotelModel'
import { HotelModeManager } from '../services/HotelModeManager'
import { resolveWidgetRuntimeConfig } from '../config/widgetRuntimeConfig'
import {
  MAX_NIGHTS,
  MIN_NIGHTS,
  createCmsWidgetConfig,
  validateManagerCmsInput,
} from '../modes/manager/createCmsWidgetConfig'
import { useHotelFilters } from './utility/useHotelFilters'
import { useHotelPagination } from './utility/useHotelPagination'
import { useCoralHotelApiActions } from './coralHotelWidget/useCoralHotelApiActions'
import { useHotelSelectionModeActions } from './coralHotelWidget/useHotelSelectionModeActions'
import { useDepartureCitySync } from './coralHotelWidget/useDepartureCitySync'
import { useCoralHotelWidgetInit } from './coralHotelWidget/useCoralHotelWidgetInit'
import { useCoralHotelDerivedState } from './coralHotelWidget/useCoralHotelDerivedState'

export function useCoralHotelWidget(props) {
  const runtimeConfig = resolveWidgetRuntimeConfig(props.runtimeConfig)
  const isManagerMode = computed(() => runtimeConfig.mode === 'manager')
  const countryTabs = HOTEL_COUNTRIES
  const hotels = ref([])
  const isLoading = ref(false)
  const errorText = ref('')
  const managerHotelNames = ref('')
  const managerBeginDates = ref('')
  const managerNights = ref(7)
  const managerJson = ref('')
  const managerNightsMin = MIN_NIGHTS
  const managerNightsMax = MAX_NIGHTS
  const { filters, selectCountry, onDepartureChange } = useHotelFilters()
  const modeById = reactive({})
  const modeManager = new HotelModeManager(modeById)
  const pageSize = computed(() => props.pageSize)

  const { requestArrivalLocationsByHotelNames, requestPriceSearchList, mapPriceSearchToHotels } =
    useCoralHotelApiActions()

  const { departureCities, totalPages, pagedHotelRows } = useCoralHotelDerivedState({
    hotels,
    filters,
    pageSize,
    modeManager,
  })
  const { visiblePages, setPage, prevPage, nextPage } = useHotelPagination(totalPages, filters)

  const { setHotelMode, chooseHotelByRow } = useHotelSelectionModeActions(modeManager)

  useDepartureCitySync(departureCities, filters, setPage)
  useCoralHotelWidgetInit({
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
  })

  function splitTextLines(value) {
    return value
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
  }

  const managerValidationState = computed(() => {
    return validateManagerCmsInput({
      hotelNames: splitTextLines(managerHotelNames.value),
      beginDates: splitTextLines(managerBeginDates.value),
      nights: managerNights.value,
    })
  })

  const managerValidationErrors = computed(() => managerValidationState.value.errors)
  const managerValidationMessages = computed(() => {
    return [
      ...managerValidationErrors.value.hotelNames,
      ...managerValidationErrors.value.beginDates,
      ...managerValidationErrors.value.nights,
    ]
  })
  const isManagerFormValid = computed(() => managerValidationState.value.isValid)

  function buildManagerJson() {
    if (!isManagerFormValid.value) {
      managerJson.value = ''
      return
    }

    const config = createCmsWidgetConfig({
      ...managerValidationState.value.normalized,
    })

    managerJson.value = JSON.stringify(config, null, 2)
  }

  return {
    countryTabs,
    filters,
    runtimeConfig,
    isManagerMode,
    isLoading,
    errorText,
    managerHotelNames,
    managerBeginDates,
    managerNights,
    managerNightsMin,
    managerNightsMax,
    managerJson,
    managerValidationErrors,
    managerValidationMessages,
    isManagerFormValid,
    modeManager,
    departureCities,
    totalPages,
    pagedHotelRows,
    visiblePages,
    selectCountry,
    onDepartureChange,
    setPage,
    prevPage,
    nextPage,
    setHotelMode,
    chooseHotelByRow,
    buildManagerJson,
    requestArrivalLocationsByHotelNames,
    requestPriceSearchList,
  }
}

