// UNSAFE RENDERING PROTECTION: pictures come from third-party APIs. Only
// http(s) addresses are allowed, so a "javascript:" or "data:" address
// can never end up inside an <img src>.
export function safeImageUrl(url) {
  if (typeof url !== "string") return "";
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : "";
  } catch {
    return "";
  }
}
