"use client";

import { useEffect, useState } from "react";

/** True only after client mount — use so Motion `initial` doesn't SSR as invisible. */
export function useHydrated() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}
