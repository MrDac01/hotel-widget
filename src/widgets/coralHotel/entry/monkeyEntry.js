import { startCoralHotelWidgetVueWhenReady } from './startCoralHotelWidgetVue';
import { readCmsConfigFromPage, resolveWidgetRuntimeConfig } from '../config/widgetRuntimeConfig';

console.log('виджет работает');

setTimeout(() => {
  const runtimeConfig = resolveWidgetRuntimeConfig(readCmsConfigFromPage() || {});
  startCoralHotelWidgetVueWhenReady({
    props: {
      runtimeConfig,
    },
  });
}, 0);

