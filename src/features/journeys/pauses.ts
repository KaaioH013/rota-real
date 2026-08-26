import type { PauseInterval } from "@/features/finance/calc";
import type { JourneyPauseRow } from "@/types/database";

export function toPauseIntervals(
  rows: Array<Pick<JourneyPauseRow, "started_at" | "ended_at">>,
): PauseInterval[] {
  return rows.map((row) => ({
    startedAt: row.started_at,
    endedAt: row.ended_at,
  }));
}

export function groupPausesByJourney(
  pauses: JourneyPauseRow[],
): Map<string, PauseInterval[]> {
  const map = new Map<string, PauseInterval[]>();
  for (const pause of pauses) {
    const list = map.get(pause.journey_id) ?? [];
    list.push({
      startedAt: pause.started_at,
      endedAt: pause.ended_at,
    });
    map.set(pause.journey_id, list);
  }
  return map;
}
