import { useState, useEffect } from "react";
import { readJson, writeJson } from "../utils/storage.js";

// a simple hook that works just like useState, but it also
// remembers the value in localStorage so it survives a refresh.
// (the safe read/write helpers never crash if storage is full or blocked)
export function useLocalStorage(key, startingValue) {
  const [value, setValue] = useState(() => readJson(key, startingValue));

  useEffect(() => {
    writeJson(key, value);
  }, [key, value]);

  return [value, setValue];
}
