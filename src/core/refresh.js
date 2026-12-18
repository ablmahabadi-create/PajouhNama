// Bridge for pages to request a re-render without importing main.js.
let refresher = null;
let chromeUpdater = null;
let nextRenderOpts = {};

export function setRefresher(fn) {
  refresher = fn;
}
export function refresh() {
  if (refresher) refresher();
}

// Pages can ask the next render to keep the current scroll position (filters,
// sorting, view changes) instead of jumping to the top of the page.
export function setNextRender(opts = {}) {
  nextRenderOpts = opts || {};
}
export function takeRenderOpts() {
  const opts = nextRenderOpts;
  nextRenderOpts = {};
  return opts;
}
export function setChromeUpdater(fn) {
  chromeUpdater = fn;
}
export function updateChrome() {
  if (chromeUpdater) chromeUpdater();
}
