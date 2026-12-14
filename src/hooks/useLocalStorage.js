import { useState, useEffect } from "react";
<<<<<<< HEAD
import { readJson, writeJson } from "../utils/storage.js";

// a simple hook that works just like useState, but it also
// remembers the value in localStorage so it survives a refresh.
// (the safe read/write helpers never crash if storage is full or blocked)
export function useLocalStorage(key, startingValue) {
  const [value, setValue] = useState(() => readJson(key, startingValue));

  useEffect(() => {
    writeJson(key, value);
=======

// a simple hook that works just like useState, but it also
// remembers the value in localStorage so it survives a refresh
export function useLocalStorage(key, startingValue) {
  const [value, setValue] = useState(() => {
    const saved = window.localStorage.getItem(key);

    if (saved === null) {
      return startingValue;
    }

    try {
      return JSON.parse(saved);
    } catch {
      return startingValue;
    }
  });

  useEffect(() => {
    window.localStorage.setItem(key, JSON.stringify(value));
>>>>>>> Nebula-OS/main
  }, [key, value]);

  return [value, setValue];
}
