"use client";

import { useSyncExternalStore } from "react";

const changeEvent = "dsa-local-text-change";

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(changeEvent, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(changeEvent, listener);
  };
}

export function useLocalText(key: string, initialValue: string) {
  const value = useSyncExternalStore(
    subscribe,
    () => {
      try {
        return window.localStorage.getItem(key) ?? initialValue;
      } catch {
        return initialValue;
      }
    },
    () => initialValue,
  );

  function save(nextValue: string) {
    try {
      window.localStorage.setItem(key, nextValue);
      window.dispatchEvent(new Event(changeEvent));
      return true;
    } catch {
      return false;
    }
  }

  return [value, save] as const;
}
