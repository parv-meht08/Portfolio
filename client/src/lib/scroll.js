// Lets any component scroll the page without knowing whether Lenis is running
// (it is switched off for visitors who prefer reduced motion).
let lenis = null;

export function setLenis(instance) {
  lenis = instance;
}

export function scrollToTarget(target, { smooth = false } = {}) {
  if (lenis) {
    lenis.resize();
    lenis.scrollTo(target, { immediate: !smooth, force: true });
  } else if (typeof target === 'number') {
    window.scrollTo(0, target);
  } else {
    target.scrollIntoView();
  }
}
