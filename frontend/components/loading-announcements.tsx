"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

const LoadingAnnouncementContext = createContext<((message: string) => () => void) | null>(null);

export function LoadingAnnouncements({ children }: { children: ReactNode }) {
  const [announcements, setAnnouncements] = useState<{ message: string }[]>([]);

  const announce = useCallback((message: string) => {
    const announcement = { message };
    setAnnouncements((current) => [...current, announcement]);

    return () => {
      setAnnouncements((current) => current.filter((entry) => entry !== announcement));
    };
  }, []);

  return (
    <LoadingAnnouncementContext value={announce}>
      <p role="status" aria-atomic="true" className="sr-only">
        {[...new Set(announcements.map(({ message }) => message))].join(" ")}
      </p>
      {children}
    </LoadingAnnouncementContext>
  );
}

export function AnnouncedFallback({
  message,
  children,
}: {
  message: string;
  children: ReactNode;
}) {
  const announce = useContext(LoadingAnnouncementContext);

  useEffect(() => announce?.(message), [announce, message]);

  return children;
}
