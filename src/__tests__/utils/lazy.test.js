import { importWithRetry, isChunkLoadError, lazyWithRetry } from "../../utils/lazy.js";

describe("importWithRetry", () => {
  test("returns the module when the import works", async () => {
    await expect(importWithRetry(() => Promise.resolve({ default: 1 }))).resolves.toEqual({ default: 1 });
  });

  test("retries a failed import and then succeeds", async () => {
    const importer = jest.fn().mockRejectedValueOnce(new Error("network")).mockResolvedValueOnce({ default: 2 });
    await expect(importWithRetry(importer, 2, 1)).resolves.toEqual({ default: 2 });
    expect(importer).toHaveBeenCalledTimes(2);
  });

  test("gives up after the retries are used and throws the error", async () => {
    const importer = jest.fn().mockRejectedValue(new Error("still down"));
    await expect(importWithRetry(importer, 2, 1)).rejects.toThrow("still down");
    expect(importer).toHaveBeenCalledTimes(3);
  });
});

describe("lazyWithRetry", () => {
  test("gives the component a preload function that calls the importer", async () => {
    const importer = jest.fn().mockResolvedValue({ default: () => null });
    const Lazy = lazyWithRetry(importer);
    await Lazy.preload();
    expect(importer).toHaveBeenCalledTimes(1);
  });

  test("a failing preload never throws", async () => {
    const Lazy = lazyWithRetry(() => Promise.reject(new Error("x")));
    await expect(Lazy.preload()).resolves.toBeUndefined();
  });
});

describe("isChunkLoadError", () => {
  test.each([
    [new Error("Failed to fetch dynamically imported module: /a.js"), true],
    [Object.assign(new Error("boom"), { name: "ChunkLoadError" }), true],
    [new Error("Loading chunk 5 failed"), true],
    [new Error("Cannot read properties of undefined"), false],
    [null, false],
  ])("%p -> %p", (error, expected) => {
    expect(isChunkLoadError(error)).toBe(expected);
  });
});
