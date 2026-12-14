// JEST CONFIGURATION (explicit course requirement: Jest, not Vitest)
module.exports = {
  // jsdom gives us a fake browser (document, window, localStorage) inside Node
  testEnvironment: "jest-environment-jsdom",

  // runs after the test framework is installed: adds jest-dom matchers, polyfills
  setupFilesAfterEnv: ["<rootDir>/src/test/setupTests.js"],

  testMatch: ["<rootDir>/src/__tests__/**/*.test.{js,jsx}"],

  moduleNameMapper: {
    // CSS files mean nothing to Jest, so they are replaced by an empty module
    "\\.(css)$": "<rootDir>/src/__mocks__/styleMock.js",
    // images / fonts are replaced by a fake file name string
    "\\.(png|jpe?g|gif|svg|webp|ico|woff2?)$": "<rootDir>/src/__mocks__/fileMock.js",
    // `import.meta.env` is Vite-only syntax, so every file reads it through
    // src/config/env.js and Jest swaps that one file for a plain object.
    "^(\\.{1,2}/)+config/env\\.js$": "<rootDir>/src/__mocks__/env.js",
  },

  clearMocks: true,

  // ---- coverage -------------------------------------------------------
  collectCoverageFrom: [
    "src/**/*.{js,jsx}",
    "!src/main.jsx", // just mounts the app into index.html
    "!src/__tests__/**",
    "!src/__mocks__/**",
    "!src/test/**",
  ],
  coverageDirectory: "coverage",
  coverageReporters: ["text-summary", "text", "html", "lcov"],
  coverageThreshold: {
    // the business logic must be very well covered ...
    "./src/utils/": { statements: 90, branches: 80, functions: 90, lines: 90 },
    "./src/store/": { statements: 90, branches: 75, functions: 90, lines: 90 },
    "./src/hooks/": { statements: 85, branches: 75, functions: 85, lines: 85 },
    // ... and the project as a whole must reach 80% lines
    global: { statements: 80, branches: 70, functions: 75, lines: 80 },
  },
};
