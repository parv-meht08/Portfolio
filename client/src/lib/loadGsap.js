// GSAP only drives scenes below the first screen, so it loads after the page
// is visible instead of holding it up.
let loaded = null;
let loading = null;

export const getGsap = () => loaded;

export function loadGsap() {
  loading ??= import('./gsap.js').then((module) => {
    loaded = module;
    return module;
  });
  return loading;
}
