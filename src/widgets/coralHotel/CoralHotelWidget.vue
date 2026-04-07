<template>
  <div id="coral-hotel-widget" class="coral-widget">
    <div v-if="isManagerMode">
      <h3>JSON для менеджеров</h3>
      <label>
        Названия отелей (каждое с новой строки)
        <textarea v-model="managerHotelNames" rows="6" />
      </label>
      <label>
        Даты заезда (ISO, каждая с новой строки)
        <textarea v-model="managerBeginDates" rows="4" />
      </label>
      <label>
        Ночей
        <input v-model.number="managerNights" type="number" :min="managerNightsMin" :max="managerNightsMax" />
      </label>
      <div>
        Формат даты: YYYY-MM-DD. Ночей: от {{ managerNightsMin }} до {{ managerNightsMax }}.
      </div>
      <div v-if="managerValidationMessages.length">
        <strong>Ошибки валидации:</strong>
        <ul>
          <li v-for="message in managerValidationMessages" :key="message">{{ message }}</li>
        </ul>
      </div>
      <div>
        <button type="button" :disabled="!isManagerFormValid" @click="buildManagerJson">Собрать JSON</button>
      </div>
      <pre v-if="managerJson">{{ managerJson }}</pre>
    </div>

    <div v-if="isLoading">Загрузка данных...</div>
    <div v-else-if="errorText">{{ errorText }}</div>

    <div v-if="!isManagerMode" class="coral-filters">
      <div class="filter-group">
        <strong>Фильтры</strong>
      </div>

      <div class="filter-tabs">
        <button
          v-for="country in countryTabs"
          :key="country.id"
          type="button"
          :disabled="filters.countryId === country.id"
          @click="selectCountry(country.id)"
          class="filter-btn"
        >
          {{ country.label }}
        </button>
      </div>

      <div class="filter-select">
        <label>
          Вылет
          <select :value="filters.departureCity" @change="onDepartureChange">
            <option v-for="city in departureCities" :key="city" :value="city">
              {{ city }}
            </option>
          </select>
        </label>
      </div>
    </div>

    <div v-if="!isManagerMode && !isLoading && pagedHotelRows.length === 0" class="empty-state">
      Ничего не найдено
    </div>

    <table v-else-if="!isManagerMode && !isLoading" class="coral-table">
      <thead>
        <tr>
          <th>Отель</th>
          <th>Детали</th>
          <th>Цена</th>
          <th>Действие</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="hotel in pagedHotelRows" :key="hotel.id" class="hotel-row">
          <td>
            <div class="hotel-name">{{ hotel.hotelName }}</div>
            <div class="hotel-badges">
              {{ hotel.starsText }}
              <span v-if="hotel.isRecommended">, Рекомендуемый</span>
              <span v-if="hotel.isExclusive">, Эксклюзив</span>
              <span v-if="hotel.isElite">, Элит</span>
            </div>
            <div class="hotel-region">{{ hotel.region }}</div>
          </td>
          <td>
            <div v-if="hotel.showDepartureInfo">✈️ из {{ hotel.departureCity }}</div>
            <div v-if="hotel.showDepartureInfo">📆 {{ hotel.departureDate }}</div>
            <div>🛌 {{ hotel.nights }} ночей</div>
            <div>🍽️ {{ hotel.mealType }}</div>
            <div class="radio-group">
              <label class="radio-label">
                <input
                  type="radio"
                  :name="`mode-${hotel.id}`"
                  :checked="hotel.isFlightMode"
                  @change="setHotelMode(hotel.id, 'flight')"
                />
                <span>Тип с перелетом</span>
              </label>
            </div>
            <div class="radio-group">
              <label class="radio-label">
                <input
                  type="radio"
                  :name="`mode-${hotel.id}`"
                  :checked="hotel.isOnlyMode"
                  @change="setHotelMode(hotel.id, 'only')"
                />
                <span>Только отель</span>
              </label>
            </div>
           </td>
          <td>
            <div class="price">
              Цена от: <b>{{ hotel.priceLabel }} ₽</b>
            </div>
            <div class="cashback">
              Кешбэк до <b>{{ hotel.cashbackLabel }} ₽</b>
            </div>
           </td>
          <td>
            <button type="button" :disabled="!hotel.canChoose" @click="chooseHotelByRow(hotel)" class="action-btn">
              Выбрать
            </button>
           </td>
         </tr>
      </tbody>
    </table>

    <div v-if="!isManagerMode && !isLoading && totalPages > 1" class="pagination">
      <button type="button" :disabled="filters.page <= 1" @click="prevPage" class="page-btn">‹</button>
      <button
        v-for="page in visiblePages"
        :key="page"
        type="button"
        :disabled="page === filters.page"
        @click="setPage(page)"
        class="page-btn"
        :class="{ active: page === filters.page }">
        {{ page }}
      </button>
      <button type="button" :disabled="filters.page >= totalPages" @click="nextPage" class="page-btn">›</button>
    </div>
  </div>
</template>

<style>
.coral-widget {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  color: #1a1a1a;
  background-color: #ffffff;
  line-height: 1.4;
  font-size: 14px;
}

.coral-filters {
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #eaeaea;
}

.filter-group {
  margin-bottom: 12px;
}

.filter-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.filter-btn {
  background: transparent;
  border: 1px solid #d1d1d1;
  padding: 6px 16px;
  font-size: 14px;
  cursor: pointer;
  border-radius: 20px;
  color: #333;
  transition: all 0.2s ease;
}

.filter-btn:hover:not(:disabled) {
  background-color: #f5f5f5;
  border-color: #999;
}

.filter-btn:disabled {
  background-color: #f0f0f0;
  border-color: #e0e0e0;
  color: #888;
  cursor: default;
}

.filter-select select {
  padding: 6px 12px;
  font-size: 14px;
  border: 1px solid #d1d1d1;
  border-radius: 6px;
  background-color: #fff;
  color: #333;
  cursor: pointer;
}

.filter-select select:focus {
  outline: none;
  border-color: #888;
}

.coral-table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 24px;
}

.coral-table th,
.coral-table td {
  padding: 14px 12px;
  text-align: left;
  vertical-align: top;
  border-bottom: 1px solid #efefef;
}

.coral-table th {
  font-weight: 600;
  color: #555;
  background-color: #fafafa;
  font-size: 13px;
  letter-spacing: 0.3px;
}

.hotel-row:hover {
  background-color: #fafafa;
}

.hotel-name {
  font-weight: 600;
  font-size: 15px;
  margin-bottom: 4px;
}

.hotel-badges {
  font-size: 12px;
  color: #666;
  margin-bottom: 4px;
}

.hotel-region {
  font-size: 12px;
  color: #888;
}

.radio-group {
  margin: 6px 0;
}

.radio-label {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  font-size: 13px;
  color: #444;
}

.radio-label input {
  margin: 0;
  cursor: pointer;
  accent-color: #333;
}

.price {
  font-size: 14px;
  margin-bottom: 4px;
}

.price b {
  font-weight: 700;
  color: #1a1a1a;
}

.cashback {
  font-size: 13px;
  color: #2c7a4d;
}

.cashback b {
  font-weight: 600;
  color: #1e5a3a;
}

.action-btn {
  background-color: transparent;
  border: 1px solid #d1d1d1;
  padding: 8px 20px;
  font-size: 14px;
  cursor: pointer;
  border-radius: 6px;
  color: #333;
  transition: all 0.2s ease;
}

.action-btn:hover:not(:disabled) {
  background-color: #f5f5f5;
  border-color: #999;
}

.action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 16px;
}

.page-btn {
  background: transparent;
  border: 1px solid #e0e0e0;
  padding: 6px 12px;
  font-size: 14px;
  cursor: pointer;
  border-radius: 4px;
  color: #444;
  transition: all 0.2s ease;
}

.page-btn:hover:not(:disabled) {
  background-color: #f5f5f5;
  border-color: #bbb;
}

.page-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.page-btn.active {
  background-color: #333;
  border-color: #333;
  color: white;
}

.empty-state {
  text-align: center;
  padding: 48px 20px;
  color: #999;
  font-size: 14px;
}

.coral-widget h3 {
  font-size: 18px;
  font-weight: 500;
  margin-bottom: 16px;
  color: #222;
}

.coral-widget label {
  display: block;
  margin-bottom: 12px;
  font-weight: 500;
  color: #333;
}

.coral-widget textarea,
.coral-widget input[type="number"] {
  width: 100%;
  max-width: 400px;
  padding: 8px 12px;
  border: 1px solid #d1d1d1;
  border-radius: 6px;
  font-size: 14px;
  font-family: monospace;
  margin-top: 6px;
}

.coral-widget button {
  background: transparent;
  border: 1px solid #d1d1d1;
  padding: 8px 16px;
  font-size: 14px;
  cursor: pointer;
  border-radius: 6px;
  color: #333;
  margin-right: 8px;
  margin-bottom: 8px;
}

.coral-widget button:hover:not(:disabled) {
  background-color: #f5f5f5;
}

.coral-widget pre {
  background: #f8f8f8;
  padding: 12px;
  border-radius: 8px;
  overflow-x: auto;
  font-size: 12px;
  border: 1px solid #eee;
}

@media (max-width: 768px) {
  .coral-widget {
    padding: 12px;
  }
  
  .coral-table th,
  .coral-table td {
    padding: 10px 8px;
  }
  
  .filter-tabs {
    gap: 6px;
  }
  
  .filter-btn {
    padding: 4px 12px;
    font-size: 13px;
  }
}
</style>

<script setup>
import { useCoralHotelWidget } from './composables/useCoralHotelWidget'

const props = defineProps({
  totalCount: {
    type: Number,
    default: 1000,
  },
  pageSize: {
    type: Number,
    default: 10,
  },
  runtimeConfig: {
    type: Object,
    default: () => ({}),
  },
})

const {
  countryTabs,
  filters,
  isManagerMode,
  isLoading,
  errorText,
  managerHotelNames,
  managerBeginDates,
  managerNights,
  managerNightsMin,
  managerNightsMax,
  managerJson,
  managerValidationMessages,
  isManagerFormValid,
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
} = useCoralHotelWidget(props)
</script>