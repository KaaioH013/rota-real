export function canStartJourney(openJourneyCount: number): boolean {
  return openJourneyCount === 0;
}

export function assertSingleOpenJourney(openJourneyCount: number): boolean {
  return openJourneyCount <= 1;
}
