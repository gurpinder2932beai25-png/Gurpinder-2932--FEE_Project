import { fetchJson, fetchWithRetry, getFriendlyError, prettyCategory } from "../../utils/api.js";

// helper: a fake fetch() answer
const answer = (body, { ok = true, status = 200 } = {}) => Promise.resolve({ ok, status, json: () => Promise.resolve(body) });

beforeEach(() => {
  global.fetch = jest.fn();
});

describe("fetchJson", () => {
  test("returns the parsed JSON for a successful response", async () => {
    global.fetch.mockReturnValueOnce(answer({ hello: "world" }));
    await expect(fetchJson("https://x.test")).resolves.toEqual({ hello: "world" });
    expect(global.fetch).toHaveBeenCalledWith("https://x.test", expect.objectContaining({ signal: expect.any(Object) }));
  });

  test("throws an error that remembers the HTTP status when response.ok is false", async () => {
    global.fetch.mockReturnValueOnce(answer({}, { ok: false, status: 404 }));
    await expect(fetchJson("https://x.test")).rejects.toMatchObject({ status: 404, message: "Request failed with status 404" });
  });

  test("passes custom options (method, body) to fetch", async () => {
    global.fetch.mockReturnValueOnce(answer({}));
    await fetchJson("https://x.test", { method: "POST", body: "{}" });
    expect(global.fetch.mock.calls[0][1]).toMatchObject({ method: "POST", body: "{}" });
  });

  test("cancels a request that takes longer than 10 seconds", async () => {
    jest.useFakeTimers();
    global.fetch.mockImplementation(
      (url, { signal }) =>
        new Promise((resolve, reject) => {
          signal.addEventListener("abort", () => reject(Object.assign(new Error("aborted"), { name: "AbortError" })));
        })
    );

    const request = fetchJson("https://slow.test");
    const assertion = expect(request).rejects.toMatchObject({ name: "AbortError" });
    jest.advanceTimersByTime(10001);
    await assertion;
    jest.useRealTimers();
  });
});

describe("fetchWithRetry", () => {
  test("retries a server error (500) and then succeeds", async () => {
    global.fetch
      .mockReturnValueOnce(answer({}, { ok: false, status: 500 }))
      .mockReturnValueOnce(answer({ ok: 1 }));

    await expect(fetchWithRetry("https://x.test", undefined, 3, 1)).resolves.toEqual({ ok: 1 });
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });

  test("retries a network failure (TypeError)", async () => {
    global.fetch.mockRejectedValueOnce(new TypeError("Failed to fetch")).mockReturnValueOnce(answer({ ok: 1 }));
    await expect(fetchWithRetry("https://x.test", undefined, 3, 1)).resolves.toEqual({ ok: 1 });
  });

  test("does NOT retry a 4xx error", async () => {
    global.fetch.mockReturnValue(answer({}, { ok: false, status: 404 }));
    await expect(fetchWithRetry("https://x.test", undefined, 3, 1)).rejects.toMatchObject({ status: 404 });
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });

  test("gives up after maxTries and throws the last error", async () => {
    global.fetch.mockReturnValue(answer({}, { ok: false, status: 503 }));
    await expect(fetchWithRetry("https://x.test", undefined, 3, 1)).rejects.toMatchObject({ status: 503 });
    expect(global.fetch).toHaveBeenCalledTimes(3);
  });

  test("does not keep retrying while the browser is offline", async () => {
    jest.spyOn(window.navigator, "onLine", "get").mockReturnValue(false);
    global.fetch.mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(fetchWithRetry("https://x.test", undefined, 3, 1)).rejects.toBeInstanceOf(TypeError);
    expect(global.fetch).toHaveBeenCalledTimes(1);
    jest.restoreAllMocks();
  });
});

describe("getFriendlyError", () => {
  test.each([
    [{ status: 404 }, /404/],
    [{ status: 401 }, /API key/],
    [{ status: 403 }, /refused/],
    [{ status: 429 }, /Too many requests/],
    [{ status: 500 }, /server is having problems/],
    [{ name: "AbortError" }, /took too long/],
  ])("explains %p", (error, expected) => {
    expect(getFriendlyError(error)).toMatch(expected);
  });

  test("explains a network TypeError", () => {
    expect(getFriendlyError(new TypeError("Failed to fetch"))).toMatch(/Network problem/);
  });

  test("falls back to the error message, then to a generic sentence", () => {
    expect(getFriendlyError(new Error("Movie not found!"))).toBe("Movie not found!");
    expect(getFriendlyError({})).toBe("Something went wrong.");
  });

  test("says the user is offline when the browser reports it", () => {
    jest.spyOn(window.navigator, "onLine", "get").mockReturnValue(false);
    expect(getFriendlyError(new TypeError("x"))).toMatch(/offline/i);
    jest.restoreAllMocks();
  });
});

describe("prettyCategory", () => {
  test("turns a slug into a readable label", () => {
    expect(prettyCategory("mens-shirts")).toBe("Mens shirts");
    expect(prettyCategory("beauty")).toBe("Beauty");
  });
});
