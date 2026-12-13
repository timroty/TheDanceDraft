"use client";

import { NavMenu } from "@/components/nav-menu";
import { Button } from "@/components/ui/button";
import type { Membership } from "@/lib/player-leagues";
import { cn } from "@/lib/utils";
import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { Dialog } from "radix-ui";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const desktopQuery = "(min-width: 1024px)";
const seasonPath = /^\/leagues\/[^/]+\/seasons\/[^/]+(?:\/settings)?\/?$/;

function subscribeToDesktop(onChange: () => void) {
  const media = window.matchMedia(desktopQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function getDesktopSnapshot() {
  return window.matchMedia(desktopQuery).matches;
}

function getServerSnapshot() {
  return false;
}

export function AppShell({
  leagues,
  children,
  membershipUnavailable,
}: {
  leagues: Membership[];
  children: React.ReactNode;
  membershipUnavailable?: boolean;
}) {
  const pathname = usePathname();
  const isSeason = seasonPath.test(pathname);
  const isDesktop = useSyncExternalStore(
    subscribeToDesktop,
    getDesktopSnapshot,
    getServerSnapshot,
  );
  const sidebarRef = useRef<HTMLElement>(null);
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open =
    openPath !== null && openPath === pathname && (isSeason || !isDesktop);
  // Dismiss on a new path or when the desktop sidebar takes over.
  if (openPath !== null && !open) setOpenPath(null);

  useEffect(() => {
    if (!open) return;

    const dismiss = () => setOpenPath(null);
    // History can change without changing the pathname, for example at an anchor.
    window.addEventListener("popstate", dismiss);
    return () => window.removeEventListener("popstate", dismiss);
  }, [open]);

  return (
    <div className="flex min-h-dvh">
      {!isSeason && (
        <aside
          ref={sidebarRef}
          className="sticky top-0 hidden h-dvh w-64 shrink-0 border-r bg-background min-[1024px]:block"
        >
          <NavMenu
            leagues={leagues}
            membershipUnavailable={membershipUnavailable}
          />
        </aside>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <Dialog.Root
          open={open}
          onOpenChange={(nextOpen) => setOpenPath(nextOpen ? pathname : null)}
        >
          <header
            className={cn(
              "flex items-center border-b px-3 py-1",
              !isSeason && "min-[1024px]:hidden",
            )}
          >
            <Dialog.Trigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-11"
                aria-label="Open navigation menu"
              >
                <Menu aria-hidden="true" />
              </Button>
            </Dialog.Trigger>
          </header>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50" />
            <Dialog.Content
              aria-describedby={undefined}
              className="fixed inset-y-0 left-0 z-50 w-72 max-w-[calc(100%-3rem)] border-r bg-background shadow-lg"
              onCloseAutoFocus={(event) => {
                const sidebarWordmark = sidebarRef.current?.querySelector("a");
                if (sidebarWordmark?.getClientRects().length) {
                  event.preventDefault();
                  sidebarWordmark.focus();
                }
              }}
            >
              <Dialog.Title className="sr-only">Navigation</Dialog.Title>
              <Dialog.Close asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-3 top-3 size-11"
                  aria-label="Close navigation menu"
                >
                  <X aria-hidden="true" />
                </Button>
              </Dialog.Close>
              <NavMenu
                leagues={leagues}
                membershipUnavailable={membershipUnavailable}
                onNavigate={() => setOpenPath(null)}
              />
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
        <main
          className={cn(
            "mx-auto flex w-full min-w-0 flex-1 flex-col gap-20 p-5",
            !isSeason && "max-w-7xl",
          )}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
