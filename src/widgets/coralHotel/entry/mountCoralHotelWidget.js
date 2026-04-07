import { createApp } from 'vue';
import CoralHotelWidget from '../CoralHotelWidget.vue';

export const WIDGET_ID = 'coral-hotel-widget-vue';

export function ensureWidgetRoot(rootId = WIDGET_ID) {
  let el = document.getElementById(rootId);

  if (el) {
    return el;
  }

  el = document.createElement('div');
  el.id = rootId;
  return el;
}

export function mountCoralHotelWidget(target, props = {}) {
  const app = createApp(CoralHotelWidget, props);
  app.mount(target);
  return app;
}

