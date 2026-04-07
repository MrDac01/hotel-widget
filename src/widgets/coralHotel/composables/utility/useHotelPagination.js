import { computed, watch } from 'vue'

export function useHotelPagination(totalPages, filters) {
  const visiblePages = computed(() => {
    const maxButtons = 6
    const total = totalPages.value
    let start = Math.max(1, filters.page - 2)
    let end = Math.min(total, start + maxButtons - 1)
    start = Math.max(1, end - maxButtons + 1)

    const pages = []
    for (let page = start; page <= end; page += 1) {
      pages.push(page)
    }

    return pages
  })

  function setPage(page) {
    filters.page = Math.max(1, Number(page) || 1)
  }

  function prevPage() {
    setPage(filters.page - 1)
  }

  function nextPage() {
    setPage(filters.page + 1)
  }

  watch(totalPages, (pages) => {
    if (filters.page > pages) {
      setPage(pages)
    }
  })

  return {
    visiblePages,
    setPage,
    prevPage,
    nextPage,
  }
}

