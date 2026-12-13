import { AppShell } from "@/components/app-shell";
import {
  getMemberships,
  MembershipLoadError,
  type Membership,
} from "@/lib/player-leagues";
import { Suspense } from "react";

async function MembershipShell({ children }: { children: React.ReactNode }) {
  let leagues: Membership[] = [];
  let membershipUnavailable = false;

  try {
    leagues = await getMemberships();
  } catch (error) {
    if (!(error instanceof MembershipLoadError)) throw error;
    membershipUnavailable = true;
  }

  return (
    <AppShell leagues={leagues} membershipUnavailable={membershipUnavailable}>
      {children}
    </AppShell>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <p role="status" className="p-5 text-sm text-muted-foreground">
          Loading navigation…
        </p>
      }
    >
      <MembershipShell>{children}</MembershipShell>
    </Suspense>
  );
}
