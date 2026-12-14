// Runs before every test file.
import "@testing-library/jest-dom";
import { TextEncoder, TextDecoder } from "node:util";

// React Router 7 needs these two, jsdom does not ship them
globalThis.TextEncoder = TextEncoder;
globalThis.TextDecoder = TextDecoder;

// jsdom has no matchMedia / IntersectionObserver / scrollIntoView, so we give the
// components harmless versions. Individual tests can override them.
if (!window.matchMedia) {
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
  });
}
// a fake IntersectionObserver that never reports anything by itself; a test that
// needs "the bottom became visible" can call the callback it was given.
if (!window.IntersectionObserver) {
  window.IntersectionObserver = class {
    constructor(callback) {
      this.callback = callback;
    }
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}
window.HTMLElement.prototype.scrollIntoView = function () {};

// every test starts from an empty browser storage
beforeEach(() => {
  window.localStorage.clear();
});
