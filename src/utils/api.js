// every network request in the project goes through these helpers, so
// loading / error / retry behave the same everywhere.

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const REQUEST_TIMEOUT_MS = 10000;

// fetch() does NOT throw when the server answers 404 or 500, so we check
// response.ok ourselves and throw an error that remembers the status code.
// A request that never answers is cancelled after 10 seconds (AbortController),
// otherwise the user would stare at a loading spinner forever.
export async function fetchJson(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, { signal: controller.signal, ...options });

    if (!response.ok) {
      const error = new Error("Request failed with status " + response.status);
      error.status = response.status;
      throw error;
    }

    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

// RETRY: tries again when the network fails or the server has a problem
// (500+). It does NOT retry 4xx errors like 404, trying again won't help.
export async function fetchWithRetry(url, options, maxTries = 3, retryDelay = 600) {
  let lastError = null;

  for (let attempt = 1; attempt <= maxTries; attempt++) {
    try {
      return await fetchJson(url, options);
    } catch (error) {
      lastError = error;

      const isClientError = error.status && error.status < 500;
      const isOffline = typeof navigator !== "undefined" && navigator.onLine === false;
      if (isClientError || isOffline || attempt === maxTries) {
        break;
      }

      await wait(attempt * retryDelay);
    }
  }

  throw lastError;
}

// turns a technical error into a sentence a normal person understands
export function getFriendlyError(error) {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return "You are offline. Check your internet connection and try again.";
  }
  if (error.name === "AbortError") {
    return "The server took too long to answer. Please try again.";
  }
  if (error.status === 404) {
    return "We could not find that (error 404).";
  }
  if (error.status === 401) {
    return "The API key was not accepted (401). Check VITE_OMDB_KEY in your .env file and make sure you activated the key from the email.";
  }
  if (error.status === 403) {
    return "The server refused the request (403). You may have reached the request limit, try again later.";
  }
  if (error.status === 429) {
    return "Too many requests (429). Wait a moment and try again.";
  }
  if (error.status >= 500) {
    return "The server is having problems right now. Please try again in a moment.";
  }
  if (error instanceof TypeError) {
    return "Network problem. Check your internet connection and try again.";
  }
  return error.message || "Something went wrong.";
}

export function prettyCategory(slug) {
  const text = String(slug).replace(/-/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}
