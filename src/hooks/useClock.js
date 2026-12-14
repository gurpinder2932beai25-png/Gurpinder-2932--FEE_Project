import { useState, useEffect } from "react";

// LIVE CLOCK: returns the current Date and refreshes it every `intervalMs`.
// The timer is cleaned up when the component disappears.
export function useClock(intervalMs = 1000) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timerId = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(timerId);
  }, [intervalMs]);

  return now;
}
