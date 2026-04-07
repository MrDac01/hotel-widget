const DEFAULT_RUNTIME_CONFIG = {
  mode: 'client',
  dataSource: 'mock',
  cmsConfig: null,
}

function toMode(value) {
  return value === 'manager' ? 'manager' : 'client'
}

function toDataSource(value) {
  return value === 'api' ? 'api' : 'mock'
}

function parseJson(text) {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

function findCmsJsonScript() {
  const selectors = [
    'script#coral-hotel-widget-config[type="application/json"]',
    'script[data-coral-hotel-widget-config][type="application/json"]',
    'script[data-coral-hotel-widget][type="application/json"]',
  ]

  for (const selector of selectors) {
    const node = document.querySelector(selector)
    if (node?.textContent?.trim()) {
      return node
    }
  }

  return null
}

export function readCmsConfigFromPage() {
  if (typeof document === 'undefined') {
    return null
  }

  const scriptNode = findCmsJsonScript()
  if (!scriptNode) {
    return null
  }

  return parseJson(scriptNode.textContent)
}

export function resolveWidgetRuntimeConfig(input = {}) {
  const merged = {
    ...DEFAULT_RUNTIME_CONFIG,
    ...(input || {}),
  }

  return {
    mode: toMode(merged.mode),
    dataSource: toDataSource(merged.dataSource),
    cmsConfig: merged.cmsConfig && typeof merged.cmsConfig === 'object' ? merged.cmsConfig : null,
  }
}

export { DEFAULT_RUNTIME_CONFIG }

