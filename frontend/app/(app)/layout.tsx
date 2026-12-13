import { AppLoading } from "@/components/app-loading";
import { AppShell } from "@/components/app-shell";
import { LoadingAnnouncements } from "@/components/loading-announcements";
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
    <LoadingAnnouncements>
      <Suspense fallback={<AppLoading />}>
        <MembershipShell>{children}</MembershipShell>
      </Suspense>
    </LoadingAnnouncements>
  );
}
