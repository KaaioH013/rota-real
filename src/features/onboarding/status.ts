export type OnboardingSnapshot = {
  fullName: string;
  hasActiveVehicle: boolean;
  hasActivePlatform: boolean;
};

export function isOnboardingComplete(snapshot: OnboardingSnapshot): boolean {
  return (
    snapshot.fullName.trim().length >= 2 &&
    snapshot.hasActiveVehicle &&
    snapshot.hasActivePlatform
  );
}
