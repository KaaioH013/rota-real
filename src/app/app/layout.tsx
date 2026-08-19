import { requireOnboardingComplete } from "@/features/onboarding/workspace";
import type { ReactNode } from "react";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: ReactNode }) {
  await requireOnboardingComplete();
  return children;
}
