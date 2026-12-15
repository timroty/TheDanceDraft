"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useTransition } from "react";

export function SeasonScoreRefresh({ eligible }: { eligible: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const refreshing = useRef(false);

  useEffect(() => {
    if (pending) return;
    refreshing.current = false;
    if (!eligible) return;

    function refreshIfVisible() {
      if (document.visibilityState !== "visible" || refreshing.current) return;
      refreshing.current = true;
      startTransition(() => router.refresh());
    }

    const timer = document.visibilityState === "visible"
      ? window.setTimeout(refreshIfVisible, 120_000)
      : undefined;

    function visibilityChanged() {
      window.clearTimeout(timer);
      refreshIfVisible();
    }

    document.addEventListener("visibilitychange", visibilityChanged);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", visibilityChanged);
    };
  }, [eligible, pending, router]);

  return null;
}
