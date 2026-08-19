"use client";

import { useEffect, useState } from "react";
import { durationMinutes, formatDuration } from "@/features/finance/calc";

export function JourneyTimer({ startedAt }: { startedAt: string }) {
  const [nowIso, setNowIso] = useState(() => new Date().toISOString());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowIso(new Date().toISOString());
    }, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <span className="tabular-nums">
      {formatDuration(durationMinutes(startedAt, null, nowIso))}
    </span>
  );
}
