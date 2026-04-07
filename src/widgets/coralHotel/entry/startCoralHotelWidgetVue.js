import { ensureWidgetRoot, mountCoralHotelWidget, WIDGET_ID } from './mountCoralHotelWidget';

function ensureRoot() {
  return ensureWidgetRoot(WIDGET_ID);
}

function mountAtPageBottom(rootEl) {
  const footer = document.querySelector('footer') || document.querySelector('div.footer');
  if (footer && footer.parentElement) {
    footer.insertAdjacentElement('afterend', rootEl);
    return;
  }
  document.body.appendChild(rootEl);
}

export function startCoralHotelWidgetVueWhenReady(options = {}) {
  if (window.__coralHotelWidgetVueStarted) return;
  window.__coralHotelWidgetVueStarted = true;

  const rootEl = ensureRoot();
  mountAtPageBottom(rootEl);
  mountCoralHotelWidget(rootEl, options.props || {});
}

