// Jest replacement for src/config/env.js (see jest.config.cjs).
module.exports = {
  env: {
    omdbKey: "test-key",
    omdbApiUrl: "https://omdb.test/",
    productsApiUrl: "https://products.test",
    appVersion: "test",
    isDev: false,
    isProd: false,
  },
};
