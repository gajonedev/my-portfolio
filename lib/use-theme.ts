"use client";

import { useSyncExternalStore } from "react";
import { readTheme, subscribeTheme, type Theme } from "./theme";

// The server always renders the night theme; the real one is read right after
// hydration. Anything visible must rely on CSS ([data-theme]), not on this.
const onServer = (): Theme => "dark";

export const useTheme = () =>
  useSyncExternalStore(subscribeTheme, readTheme, onServer);
