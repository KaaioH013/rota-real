"use client";

import { useEffect, useState } from "react";
import {
  activeDurationMinutes,
  formatDuration,
  type PauseInterval,
} from "@/features/finance/calc";

export function JourneyTimer({
  startedAt,
  pauses = [],
  paused = false,
}: {
  startedAt: string;
  pauses?: PauseInterval[];
  paused?: boolean;
}) {
  const [nowIso, setNowIso] = useState(() => new Date().toISOString());

  useEffect(() => {
    if (paused) {
      return;
    }
    const timer = window.setInterval(() => {
      setNowIso(new Date().toISOString());
    }, 30_000);
    return () => window.clearInterval(timer);
  }, [paused]);

  return (
    <span className="tabular-nums">
      {formatDuration(
        activeDurationMinutes(startedAt, null, nowIso, pauses),
      )}
    </span>
  );
}
