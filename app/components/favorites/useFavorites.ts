"use client";

import { useMemo, useSyncExternalStore } from "react";
import { FAVORITES_KEY, parseFavorites, toggleFavorite } from "@/lib/utils/favorites";

const listeners = new Set<() => void>();
/** Keeps the session working when localStorage is blocked. */
let memory: string | null = null;

function read(): string {
  try {
    return localStorage.getItem(FAVORITES_KEY) ?? memory ?? "";
  } catch {
    return memory ?? "";
  }
}

/** The attribute shows the home section; see `.favorites-section` in globals.css. */
function syncAttribute() {
  const root = document.documentElement;
  if (parseFavorites(read()).length > 0) root.dataset.favorites = "";
  else delete root.dataset.favorites;
}

function notify() {
  syncAttribute();
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  if (listeners.size === 0) window.addEventListener("storage", notify);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", notify);
  };
}

function toggle(path: string) {
  memory = JSON.stringify(toggleFavorite(parseFavorites(read()), path));
  try {
    localStorage.setItem(FAVORITES_KEY, memory);
  } catch {
    // Private mode or blocked storage: favorites last for this visit.
  }
  notify();
}

/**
 * Paths saved as favorites in this browser, in the order they were added.
 * `null` while rendering on the server, where they are unknown.
 */
export function useFavorites(): { favorites: string[] | null; toggle: (path: string) => void } {
  const raw = useSyncExternalStore<string | null>(subscribe, read, () => null);
  const favorites = useMemo(() => (raw === null ? null : parseFavorites(raw)), [raw]);
  return { favorites, toggle };
}
