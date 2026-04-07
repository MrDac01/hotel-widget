import { mountCoralHotelWidget, ensureWidgetRoot } from '../widgets/coralHotel/entry/mountCoralHotelWidget';
import { resolveWidgetRuntimeConfig } from '../widgets/coralHotel/config/widgetRuntimeConfig';

const query = new URLSearchParams(window.location.search);
const runtimeConfig = resolveWidgetRuntimeConfig({
  mode: query.get('mode') || 'client',
  dataSource: query.get('source') || 'mock',
});

const appRoot = document.getElementById('app');
const widgetRoot = ensureWidgetRoot();

if (appRoot) {
  appRoot.innerHTML = `
    <main style="padding: 24px; font-family: Arial, sans-serif;">
      <div id="demo-widget-slot"></div>
    </main>
  `;

  const slot = document.getElementById('demo-widget-slot');
  if (slot) {
    slot.appendChild(widgetRoot);
    mountCoralHotelWidget(widgetRoot, { totalCount: 100, pageSize: 8, runtimeConfig });
  }
}

