// Bridge for pages to request a re-render without importing main.js.
let refresher = null;
let chromeUpdater = null;

export function setRefresher(fn) {
  refresher = fn;
}
export function refresh() {
  if (refresher) refresher();
}
export function setChromeUpdater(fn) {
  chromeUpdater = fn;
}
export function updateChrome() {
  if (chromeUpdater) chromeUpdater();
}
